const $ = (id) => document.getElementById(id),
  main = $('main'),
  dlg = $('dialog'),
  lang = $('lang');
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';'),
  rs = (n) => '₹' + Number(n).toLocaleString('en-IN'),
  dt = (n) =>
    new Date(n * 1000).toLocaleString('en-IN', {
      timeZone: 'Asia/Kolkata',
      dateStyle: 'medium',
      timeStyle: 'short',
    }) + ' IST',
  clock = () => Math.floor(Date.now() / 1000);
let D,
  alerts = {},
  timer,
  selected,
  photo = '',
  editing,
  nonce,
  local,
  stream,
  recording,
  controller,
  started = clock();
const languages = {
  en: [
    'Home',
    'Request aid',
    'My cases',
    'Alerts',
    'Officer',
    'Audit',
    'Help',
    'Report disaster damage. Track your request.',
    'Describe your loss by voice or text. Get a case number, check what evidence is missing and follow the officer’s decision.',
    'Describe what happened',
    'Submit request',
    'Save draft',
  ],
};
lang.value = localStorage.language === 'hi' ? 'hi' : 'en';
const L = languages.en;
const pages = ['home', 'request', 'cases', 'alerts', 'officer', 'audit', 'help'],
  btn = (a, t, css = 'secondary') =>
    '<button type="button" class="' + css + '" data-action="' + a + '">' + t + '</button>',
  href = (p, t, c = 'btn') => '<a class="' + c + '" href="#' + p + '">' + t + '</a>',
  tag = (t, w = false) => '<span class="tag ' + (w ? 'warn' : '') + '">' + esc(t) + '</span>',
  card = (t) => '<div class="card">' + t + '</div>',
  row = (a, b) => '<div class="row">' + a + b + '</div>',
  actions = (...a) => '<div class="actions">' + a.join('') + '</div>',
  heading = (t, b) => '<h1>' + t + '</h1><p>' + b + '</p>',
  field = (k, t, v = '', type = 'text', extra = 'required') =>
    '<label>' +
    t +
    '<input name="' +
    k +
    '" type="' +
    type +
    '" value="' +
    esc(v) +
    '" ' +
    extra +
    '></label>',
  options = (items, v) =>
    items
      .map(
        (i) =>
          '<option value="' +
          esc(i) +
          '" ' +
          (i == v ? 'selected' : '') +
          '>' +
          esc(i) +
          '</option>',
      )
      .join(''),
  formData = (f) => Object.fromEntries(new FormData(f)),
  pop = (t) => {
    $('notice').textContent = t;
    clearTimeout(timer);
    timer = setTimeout(() => ($('notice').textContent = ''), 4300);
  },
  goto = (p) => {
    if (location.hash == '#' + p) render();
    else location.hash = p;
  };
function modal(html) {
  dlg.innerHTML = html + actions(btn('close', 'Close'));
  dlg.showModal();
}
async function call(op, p = {}) {
  localStorage.demoSession ||= crypto.randomUUID();
  let r = await fetch('/api/' + op, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Sahaay': 'local',
      'X-Demo-Session': localStorage.demoSession,
    },
    body: JSON.stringify(p),
  });
  if (!r.ok) {
    let msg = (await r.json().catch(() => ({}))).detail || 'Request failed';
    throw Error(
      lang.value === 'hi' && !/[ऀ-ॿ]/.test(Hindi.translate(String(msg)))
        ? 'अनुरोध पूरा नहीं हुआ। जानकारी जाँचें और फिर कोशिश करें।'
        : msg,
    );
  }
  return r.json();
}
async function change(op, p = {}, dest) {
  D = await call(op, p);
  if (dest) goto(dest);
  else render();
  pop('Saved · ' + op);
}
function cache(key, value) {
  return new Promise((ok, bad) => {
    let r = indexedDB.open('sahaay', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('cache');
    r.onerror = () => bad(r.error);
    r.onsuccess = () => {
      let db = r.result,
        t = db.transaction('cache', 'readwrite'),
        s = t.objectStore('cache'),
        q = value === undefined ? s.get(key) : s.put(value, key);
      t.oncomplete = () => {
        ok(q.result);
        db.close();
      };
      t.onabort = () => bad(t.error);
    };
  });
}
function home() {
  const links = [
    ['alerts', L[3], 'Search NDMA Sachet notices by district and check when each warning expires.'],
    [
      'cases',
      'Recovery checklist',
      'See which documents to collect and what to do after a decision.',
    ],
    ['help', L[6], 'Ask about a simulated payment or find out how to appeal a refusal.'],
  ];
  return (
    '<section class="lead"><div class="intro"><small>India &nbsp; / &nbsp; Disaster relief desk</small><h1>' +
    L[7] +
    '</h1><p>' +
    L[8] +
    '</p>' +
    actions(href('request', L[1]), href('cases', L[2], 'btn secondary')) +
    '</div><figure><img src="/floodplain.jpg" alt="Aerial view of floodwater around homes"><figcaption>Flooded homes in Kashmir, India. Photograph from the project brief.</figcaption></figure></section><div class="resources">' +
    links
      .map(
        ([p, h, t]) =>
          '<a href="#' +
          p +
          '"><h2>' +
          h +
          '<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M3 12h17m-7-7 7 7-7 7"/></svg></h2><p>' +
          t +
          '</p></a>',
      )
      .join('') +
    '</div><div class="desk">' +
    row(
      '<b>Reviewing applications?</b>',
      href('officer', 'Officer desk', '') + ' &nbsp; / &nbsp; ' + href('audit', 'Fund audit', ''),
    ) +
    '</div>'
  );
}
function requestForm(c = {}) {
  photo = c.photo || '';
  nonce = c.nonce || crypto.randomUUID();
  editing = c.id;
  return (
    heading(
      editing ? 'Update ' + editing : L[1],
      'Use fictional information only. This prototype cannot contact emergency services.',
    ) +
    '<div class="split"><form id="report" class="card">' +
    row('<h2>What do you need?</h2>', editing ? '' : btn('sample', 'Fill example')) +
    '<label>' +
    L[9] +
    '<textarea name="text" required placeholder="Our fields flooded and we need ₹5,000 for food…">' +
    esc(c.text) +
    '</textarea></label>' +
    actions(btn('voice', 'Record voice note'), btn('draft', 'Suggest details')) +
    '<p class="hint" id="suggest">' +
    'Whisper · Speak in the selected language, then review the draft.' +
    '</p><div class="fields">' +
    field('name', 'Applicant name', c.name) +
    '<label>Recovery plan<select name="topic">' +
    options(['Farm', 'Shop', 'Housing', 'Essentials'], c.topic) +
    '</select></label>' +
    field('amount', 'Requested amount (₹)', c.amount, 'number', 'min=1 max=50000 required') +
    field(
      'upi',
      'Fictional UPI ID',
      c.upi || 'family@demo',
      'text',
      'required pattern="[a-zA-Z0-9._\\-]+@demo"',
    ) +
    '</div><hr><h3>Where did the loss happen?</h3><label>Relief campaign<select name="zone">' +
    options(
      D.campaigns.map((z) => z.name),
      c.zone,
    ) +
    '</select></label><div class="fields">' +
    field('lat', 'Affected latitude', c.lat, 'number', 'step=any min=-90 max=90 required') +
    field('lon', 'Affected longitude', c.lon, 'number', 'step=any min=-180 max=180 required') +
    '</div>' +
    actions(btn('centre', 'Use demo centre'), btn('gps', 'Capture current GPS')) +
    field('gps', 'Current location (optional, separate from damage)', c.gps, 'text', 'readonly') +
    field('deadline', 'Confirmed deadline, if known', c.deadline, 'date', '') +
    '<hr><label>Evidence photo (optional)<span class="filepick">Choose photo</span><input type="file" id="photo" class="fileinput" accept="image/jpeg,image/png"></label>' +
    actions(btn('road', 'Sample road'), btn('mirror', 'Mirrored copy'), btn('clear', 'Remove')) +
    '<div id="preview">' +
    (photo ? '<img src="' + photo + '">' : '') +
    '</div>' +
    actions(
      '<button>' + (editing ? 'Send correction / appeal' : L[10]) + '</button>',
      btn('save', L[11]),
    ) +
    '</form><aside>' +
    card(
      '<small>How it works</small><h2>One report, one case</h2><p>1. Confirm the details from your voice note or typed report.</p><p>2. The app checks the affected location and looks for similar photos.</p><p>3. A reviewer can request evidence or approve relief. Your checklist stays available.</p>' +
        href('alerts', 'Check official notices →', ''),
    ) +
    card(
      '<h3>Offline drafts</h3><p>Save on this device and submit after reconnecting. Drafts are not requests.</p>' +
        actions(btn('load', 'Restore draft'), btn('delete', 'Delete draft')),
    ) +
    card(
      '<h3>Evacuated?</h3><p>Enter the affected location even if you moved away. If documents are missing, ask for a field check.</p>' +
        href('help', 'Contact the demo desk', ''),
    ) +
    '</aside></div>'
  );
}
function caseList(off = false) {
  return (
    heading(
      off ? 'Officer desk' : L[2],
      off
        ? 'Review shared evidence, set up campaigns and handle support tickets.'
        : 'Fictional cases on this shared demo device. Select a case for its receipt and recovery plan.',
    ) +
    actions(
      href('request', 'New request'),
      off ? href('campaign', 'Create campaign', 'btn secondary') : '',
      off
        ? href('help', 'Tickets · ' + D.tickets.filter((t) => !t.reply).length, 'btn secondary')
        : '',
      btn('sync', 'Refresh'),
    ) +
    '<div class="space"><input id="search" placeholder="Search by name, status or reference" aria-label="Find a case"></div>' +
    D.cases
      .map(
        (c) =>
          '<div class="card case" data-action="case:' +
          c.id +
          '" tabindex="0">' +
          row(tag(c.status, c.flags.length), '<b>' + rs(c.amount) + '</b>') +
          '<h3>' +
          esc(c.name) +
          ' · ' +
          esc(c.topic) +
          '</h3>' +
          row(
            '<span>' + c.id + ' / ' + esc(c.zone) + '</span>',
            href((off ? 'review/' : 'case/') + c.id, off ? 'Review →' : 'Open →', ''),
          ) +
          '<div class="hint">' +
          dt(c.at) +
          (off ? ' · ' + c.flags.length + ' checks flagged' : '') +
          '</div></div>',
      )
      .join('') +
    (!D.cases.length
      ? card(
          '<h3>No requests yet</h3><p>Choose New request and Fill example to try the complete workflow.</p>',
        )
      : '') +
    (off
      ? '<h2 class="space">Relief campaigns</h2>' +
        D.campaigns
          .map((z) =>
            card(
              row('<b>' + esc(z.name) + '</b>', tag(z.radius + ' km')) +
                '<div>Centre ' +
                z.lat +
                ', ' +
                z.lon +
                ' · Cap ' +
                rs(z.limit) +
                ' · ' +
                (z.auto ? 'Sandbox auto rule up to ' + rs(z.auto) : 'Officer approval') +
                '</div>',
            ),
          )
          .join('')
      : '')
  );
}
function detail(c, off) {
  selected = c;
  let paid = c.payments.filter((p) => p.status == 'Paid'),
    amt = paid.reduce((s, p) => s + p.amount, 0);
  let info = card(
    row('<h2>' + esc(c.name) + '</h2>', tag(c.status)) +
      '<p>' +
      esc(c.text) +
      '</p>' +
      row('<b>' + rs(c.amount) + ' requested</b>', tag(c.topic)) +
      '<hr>' +
      esc(c.zone) +
      ' · ' +
      c.distance +
      ' km from centre<br>Loss: ' +
      c.lat +
      ', ' +
      c.lon +
      '<br>Current: ' +
      esc(c.gps || 'Not shared') +
      '<br>Destination: ' +
      esc(c.upi) +
      (c.photo ? '<img src="' + c.photo + '">' : '') +
      c.flags.map((f) => '<div class="note warn">' + esc(f) + '</div>').join('') +
      (c.flags.some((f) => f.startsWith('Similar')) ? btn('compare', 'Compare photos') : '') +
      (!off && ['Review', 'Appeal', 'Needs evidence', 'Declined'].includes(c.status)
        ? actions(
            href('edit/' + c.id, c.status == 'Declined' ? 'Correct and appeal' : 'Update evidence'),
          )
        : ''),
  );
  let pay = card(
    '<small>Test relief wallet · Demo only</small><div class="num">' +
      rs(amt) +
      '</div><p>Simulated aid received</p><code>' +
      c.wallet +
      '</code><p class="hint">Test wallet reference only. No cryptocurrency or real funds.</p>' +
      c.payments
        .map(
          (p, i) =>
            '<hr>' +
            row('<b>Instalment ' + (i + 1) + ' of ' + c.total + '</b>', tag(p.status)) +
            '<div>' +
            rs(p.amount) +
            ' · ' +
            p.ref +
            '</div>' +
            (p.status == 'Paid'
              ? actions(btn('proof:' + i, 'Verify receipt'), btn('receipt:' + i, 'Download'))
              : ''),
        )
        .join('') +
      (c.status == 'Scheduled' ? '<p>Next due ' + dt(c.due) + '</p>' : ''),
  );
  let tools = '';
  if (off) {
    tools = card(
      '<small>Simulation controls</small><h2>Officer review</h2>' +
        (['Review', 'Appeal', 'Budget review'].includes(c.status)
          ? '<label>Decision or evidence request<textarea id="reason" placeholder="Explain flagged evidence or request a field visit"></textarea></label><label>Weekly instalments<select id="count"><option>1</option><option>2</option><option>3</option></select></label>' +
            actions(
              btn('approve', 'Approve', ''),
              btn('evidence', 'Ask for evidence'),
              btn('decline', 'Decline', 'danger'),
            )
          : c.status == 'Pending'
            ? '<p>Budget reserved on chain. The same transfer remains pending until a simulated bank response.</p>' +
              actions(
                btn('success', 'Bank confirms', ''),
                btn('failure', 'Bank declines', 'danger'),
              )
            : c.status == 'Failed'
              ? btn('retry', 'Retry confirmed failure')
              : c.status == 'Scheduled'
                ? btn('next', 'Simulate next due date')
                : '<p>' + esc(c.status) + '</p>'),
    );
  }
  let plan = card(
    '<h3>Recovery plan · ' +
      c.done.length +
      '/' +
      c.tasks.length +
      '</h3>' +
      c.tasks
        .map(
          (t, i) =>
            '<label class="task"><input type="checkbox" data-step="' +
            i +
            '" ' +
            (c.done.includes(i) ? 'checked' : '') +
            '>' +
            esc(t) +
            '</label>',
        )
        .join('') +
      (c.deadline ? '<div class="note">Your deadline: ' + esc(c.deadline) + '</div>' : '') +
      actions(
        href('alerts', 'Local alerts', 'btn secondary'),
        '<a href="https://www.myscheme.gov.in/" target="_blank" rel="noopener">Explore myScheme ↗</a>',
      ),
  );
  return (
    heading(c.id, dt(c.at) + ' · ' + (off ? 'Officer view' : 'Applicant view')) +
    '<div class="split"><div>' +
    info +
    card(
      '<h3>Case history</h3><div>Request received</div>' +
        c.history.map((t) => '<div class="log">' + esc(t) + '</div>').join(''),
    ) +
    '</div><aside>' +
    tools +
    pay +
    plan +
    actions(
      href((off ? 'case/' : 'review/') + c.id, off ? 'Applicant view' : 'Officer view'),
      href('help', 'Ask for help', 'btn secondary'),
    ) +
    '</aside></div>'
  );
}

function campaign() {
  return (
    heading(
      'Create a relief campaign',
      'Define a circular relief zone. These are local training exercises.',
    ) +
    '<form id="campaign" class="card center">' +
    field('name', 'Campaign') +
    '<div class="fields">' +
    field('lat', 'Latitude', 30.93, 'number', 'step=any required') +
    field('lon', 'Longitude', 74.62, 'number', 'step=any required') +
    field('radius', 'Radius (km)', 45, 'number') +
    field('limit', 'Instalment cap (₹)', 10000, 'number') +
    field('auto', 'Auto-reserve below or equal (₹, 0 disables)', 0, 'number') +
    field('hours', 'Notice lifetime (hours)', 12, 'number') +
    '</div><label>Training notice<textarea name="note"></textarea></label><p>Only unflagged fictional requests qualify for automatic reservation. An officer must still confirm the mock payment.</p><button>Create campaign</button></form>'
  );
}
function audit() {
  let pays = D.cases.flatMap((c) => c.payments.map((p, i) => ({ ...p, id: c.id, i }))),
    sum = (t) => pays.filter((p) => p.status == t).reduce((a, b) => a + b.amount, 0);
  let durations = pays
      .filter((p) => p.confirmed)
      .map((p) => p.confirmed - D.cases.find((c) => c.id === p.id).at)
      .sort((a, b) => a - b),
    median = durations.length
      ? (durations[Math.floor(durations.length / 2)] +
          durations[Math.floor((durations.length - 1) / 2)]) /
        2
      : 0;
  let summary = card(
    '<h3>Campaign breakdown</h3>' +
      D.campaigns
        .map((z) => {
          let cases = D.cases.filter((c) => c.zone === z.name),
            sent = cases
              .flatMap((c) => c.payments)
              .filter((p) => p.status == 'Paid')
              .reduce((n, p) => n + p.amount, 0);
          return (
            '<div class="log">' +
            row(esc(z.name), cases.length + ' requests · ' + rs(sent) + ' paid') +
            '</div>'
          );
        })
        .join('') +
      '<p>Median time from submission to simulated confirmation: ' +
      (durations.length ? median + ' seconds' : 'No confirmations yet') +
      '</p><p>Unresolved payment attempts: ' +
      pays.filter((p) => p.status != 'Paid').length +
      ' · Open appeals: ' +
      D.cases.filter((c) => c.status == 'Appeal').length +
      '</p>',
  );
  return (
    heading(
      'Relief fund audit',
      'Test Ethereum network · Solidity contract · Simulated rupee settlement',
    ) +
    '<div class="grid">' +
    [
      ['Available budget', D.budget],
      ['Reserved, not paid', sum('Pending') + sum('Failed')],
      ['Confirmed aid', sum('Paid')],
    ]
      .map(([k, v]) => card('<small>' + k + '</small><div class="num">' + rs(v) + '</div>'))
      .join('') +
    '</div><div class="space">' +
    card(
      '<h3>Campaign fund · ₹5,00,000</h3><code>' +
        D.contract +
        '</code><p>Approval locks the instalment. A confirmed payment writes a receipt fingerprint. Verify it against the contract below.</p>' +
        tag(
          D.budget + pays.reduce((a, p) => a + p.amount, 0) == 500000
            ? 'Balanced'
            : 'Reconcile ledger',
        ),
    ) +
    '</div>' +
    pays
      .map((p) =>
        card(
          row('<b>' + p.ref + ' · ' + rs(p.amount) + '</b>', tag(p.status)) +
            '<div class="hint">Reservation</div><code>' +
            esc(p.tx || p.key) +
            '</code>' +
            (p.proof
              ? '<div class="hint">Receipt fingerprint</div><code>' +
                p.proof +
                '</code>' +
                actions(btn('audit:' + p.id + ':' + p.i, 'Check on chain'))
              : '<p>Awaiting confirmation</p>'),
        ),
      )
      .join('') +
    summary +
    card(
      '<h3>Activity</h3>' +
        D.logs.map(([n, t]) => '<div class="log">' + dt(n) + ' · ' + esc(t) + '</div>').join(''),
    )
  );
}
function help() {
  return (
    heading(
      'Support desk',
      'Describe the issue. The assistant suggests a team and creates a trackable ticket.',
    ) +
    '<div class="split"><form class="card" id="ticket"><label>What happened?<textarea name="note" required placeholder="My payment is pending…"></textarea></label><button>Get help</button></form><div>' +
    D.tickets
      .map((t) =>
        card(
          row('<b>' + t.id + '</b>', tag(t.topic + ' desk')) +
            '<p>' +
            esc(t.text) +
            '</p><div class="note">' +
            ({
              Payments: 'Check your existing receipt before requesting a retry.',
              Appeals: 'Open the declined case and select Correct and appeal.',
              Housing: 'Check the expiry of local shelter notices.',
              Farm: 'Keep your crop loss record with your case.',
              Shop: 'List damaged stock and attach proof of purchase.',
            }[t.topic] || 'Track the case using the case number on My cases.') +
            '</div>' +
            (t.reply
              ? 'Officer: ' + esc(t.reply)
              : '<form class="reply"><input type="hidden" name="id" value="' +
                t.id +
                '"><input name="note" required placeholder="Officer reply"><button>Reply as officer</button></form>'),
        ),
      )
      .join('') +
    '</div></div>'
  );
}
function alertsView() {
  let query = $('area')?.value.toLowerCase() || '',
    list = (alerts.alerts || []).filter(
      (t) =>
        t.start <= clock() &&
        clock() < t.end &&
        (t.area + ' ' + t.kind + ' ' + noticeLabel(t.area) + ' ' + noticeLabel(t.kind))
          .toLowerCase()
          .includes(query),
    );
  $('feed').innerHTML =
    '<p>' +
    esc(
      alerts.error ||
        (!alerts.time
          ? 'Checking source…'
          : 'Checked ' + dt(alerts.time) + ' · ' + list.length + ' matching alerts'),
    ) +
    '</p>' +
    list
      .slice(0, 40)
      .map((t) =>
        lang.value === 'hi'
          ? hindiAlert(t)
          : card(
              '<small>' +
                esc(t.source || 'Sachet') +
                '</small><h3>' +
                esc(t.kind) +
                '</h3><b>' +
                esc(t.area) +
                '</b><p>' +
                esc(t.msg) +
                '</p><div class="hint">' +
                dt(t.start) +
                ' to ' +
                dt(t.end) +
                '</div>' +
                btn('use:' + alerts.alerts.indexOf(t), 'Start demo campaign'),
            ),
      )
      .join('') +
    '<p>Missing an alert does not mean an area is safe. Confirm with the issuing authority.</p>';
}
async function alertPage() {
  main.innerHTML =
    heading(
      'Official alerts',
      'Read the source and time before acting. Check the official portal for complete coverage.',
    ) +
    actions(
      '<a class="btn" target="_blank" rel="noopener" href="https://sachet.ndma.gov.in/">NDMA Sachet ↗</a>',
      '<a target="_blank" rel="noopener" href="https://mausam.imd.gov.in/">India Meteorological Department ↗</a>',
      btn('refresh', 'Update'),
    ) +
    D.campaigns
      .filter((z) => z.notice && z.expiry > clock())
      .map(
        (z) =>
          '<div class="note">DEMO ONLY · ' +
          esc(z.name) +
          ' · ' +
          esc(z.notice) +
          ' · Expires ' +
          dt(z.expiry) +
          '</div>',
      )
      .join('') +
    '<div class="space"><input id="area" placeholder="Search district, state or hazard"></div><div id="feed"></div>';
  $('area').oninput = alertsView;
  alertsView();
  try {
    alerts = await (await fetch('/alerts')).json();
  } catch {
    alerts = { error: 'Offline · visit Sachet for current alerts' };
  }
  if ($('feed')) alertsView();
}
function render() {
  let [p, id] = location.hash.slice(1).split('/');
  p = p || 'home';
  let c = D.cases.find((x) => x.id === id);
  selected = c;
  $('nav').innerHTML = pages.map((v, i) => href(v, L[i], v == p ? 'active' : '')).join('');
  if (p == 'alerts') {
    alertPage();
    return;
  }
  main.innerHTML =
    {
      home,
      request: () => requestForm(),
      cases: () => caseList(),
      officer: () => caseList(true),
      campaign,
      audit,
      help,
      case: () => (c ? detail(c, false) : caseList()),
      review: () => (c ? detail(c, true) : caseList(true)),
      edit: () => (c ? requestForm(c) : caseList()),
    }[p]?.() || home();
  if ($('search'))
    $('search').oninput = () =>
      document
        .querySelectorAll('.case')
        .forEach(
          (x) =>
            (x.hidden = !x.textContent.toLowerCase().includes($('search').value.toLowerCase())),
        );
}
const bytes = async (blob) =>
  new Promise((res, rej) => {
    let r = new FileReader();
    r.onload = () => res(r.result);
    r.onerror = rej;
    r.readAsDataURL(blob);
  });
async function useImage(blob) {
  // Limit mobile uploads before base64 encoding and keep small sample files intact.
  if (blob && blob.size > 180000 && ['image/jpeg', 'image/png'].includes(blob.type)) {
    const image = await createImageBitmap(blob);
    const scale = Math.min(1, 1100 / Math.max(image.width, image.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(image.width * scale));
    canvas.height = Math.max(1, Math.round(image.height * scale));
    canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
    image.close();
    photo = canvas.toDataURL('image/jpeg', 0.8);
  } else photo = blob ? await bytes(blob) : '';
  $('preview').innerHTML = photo ? '<img src="' + photo + '">' : '';
}
async function suggest() {
  let f = $('report').elements,
    r = await call('draft', { text: f.text.value });
  if (r.amount) f.amount.value = r.amount;
  if (['Farm', 'Shop', 'Housing', 'Essentials'].includes(r.topic)) f.topic.value = r.topic;
  $('suggest').textContent =
    'Suggested: ' + r.topic + ' · Review the category, amount and locations before submitting.';
}
async function voice(button) {
  if (!recording) {
    stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    controller = new AudioContext();
    recording = new MediaRecorder(stream);
    let chunks = [];
    recording.ondataavailable = (e) => chunks.push(e.data);
    recording.onstop = async () => {
      try {
        let buffer = await controller.decodeAudioData(await new Blob(chunks).arrayBuffer()),
          ctx = new OfflineAudioContext(1, Math.ceil(buffer.duration * 16000), 16000),
          source = ctx.createBufferSource();
        source.buffer = buffer;
        source.connect(ctx.destination);
        source.start();
        let a = (await ctx.startRendering()).getChannelData(0),
          out = new DataView(new ArrayBuffer(44 + 2 * a.length));
        for (let [offset, word] of [
          [0, 'RIFF'],
          [8, 'WAVEfmt '],
          [36, 'data'],
        ])
          for (let i = 0; i < word.length; i++) out.setUint8(offset + i, word.charCodeAt(i));
        for (let [k, v] of [
          [4, 36 + 2 * a.length],
          [16, 16],
          [24, 16000],
          [28, 32000],
          [40, 2 * a.length],
        ])
          out.setUint32(k, v, true);
        for (let [k, v] of [
          [20, 1],
          [22, 1],
          [32, 2],
          [34, 16],
        ])
          out.setUint16(k, v, true);
        a.forEach((x, i) => out.setInt16(44 + 2 * i, Math.max(-1, Math.min(1, x)) * 32767, true));
        let r = await call('voice', {
          audio: (await bytes(new Blob([out]))).split(',')[1],
          lang: lang.value,
        });
        if ($('report')) {
          $('report').elements.text.value += ' ' + r.text;
          await suggest();
        }
      } catch (e) {
        pop(e.message);
      } finally {
        await controller.close();
        recording = null;
        button.disabled = false;
        button.textContent = 'Record voice note';
      }
    };
    recording.start();
    button.textContent = 'Stop & transcribe';
    let rec = recording;
    setTimeout(() => {
      if (recording === rec && rec.state == 'recording') voice(button);
    }, 45000);
  } else if (recording.state == 'recording') {
    recording.stop();
    stream.getTracks().forEach((t) => t.stop());
    button.disabled = true;
    button.textContent = 'Transcribing…';
  }
}
function reportData() {
  return { ...formData($('report')), photo, nonce, id: editing };
}
document.addEventListener(
  'invalid',
  (e) => {
    let f = e.target;
    if (lang.value !== 'hi' || !f.setCustomValidity) return;
    f.setCustomValidity(
      f.validity.valueMissing
        ? 'कृपया यह जानकारी भरें।'
        : f.name === 'upi'
          ? 'काल्पनिक यूपीआई पता भरें जिसके अंत में @demo हो।'
          : 'कृपया सही मान भरें।',
    );
    setTimeout(() => f.setCustomValidity(''), 0);
  },
  true,
);
document.onchange = async (e) => {
  if (e.target.id == 'photo' && e.target.files[0]) {
    if (e.target.files[0].size > 3800000) return pop('Choose an image below 3.8 MB');
    await useImage(e.target.files[0]);
  }
  if (e.target.dataset.step != null)
    await change('task', { id: selected.id, index: +e.target.dataset.step });
};
lang.onchange = () => {
  localStorage.language = lang.value;
  Hindi.refresh();
  if ($('feed')) alertsView();
  let f = $('report')?.elements;
  if (f) {
    for (const k of ['name', 'text']) {
      let vals = [
        'Gurpreet Singh',
        'Floodwater damaged my rice crop. Five of us left home. We need ₹5,000 for food and transport.',
      ];
      for (let v of vals)
        if ([v, Hindi.translate(v)].includes(f[k].value))
          f[k].value = lang.value === 'hi' ? Hindi.translate(v) : v;
    }
  }
  if ($('report'))
    pop(lang.value === 'hi' ? 'अब आवाज़ हिन्दी में दर्ज होगी।' : 'Voice language updated');
};
document.onsubmit = async (e) => {
  e.preventDefault();
  let f = e.target;
  try {
    f.classList.add('busy');
    if (f.id == 'report') {
      const day = f.elements.deadline.value;
      if (
        day &&
        (!Number.isFinite(Date.parse(day)) || new Date(day).toISOString().slice(0, 10) !== day)
      )
        throw Error(lang.value === 'hi' ? 'कृपया सही तिथि भरें।' : 'Enter a valid date.');
      await cache('draft', reportData());
      await change(editing ? 'correct' : 'create', reportData(), 'cases');
      await cache('draft', null);
    } else if (f.id == 'campaign') await change('campaign', formData(f), 'officer');
    else await change(f.id == 'ticket' ? 'ticket' : 'reply', formData(f));
  } catch (err) {
    pop(err.message);
  } finally {
    f.classList.remove('busy');
  }
};
document.onclick = async (e) => {
  let button = e.target.closest('[data-action]');
  if (!button || e.target.closest('a')) return;
  let [op, id, index] = button.dataset.action.split(':'),
    f = $('report')?.elements;
  try {
    button.classList.add('busy');
    if (op == 'case') goto((location.hash == '#officer' ? 'review/' : 'case/') + id);
    if (op == 'close') dlg.close();
    if (op == 'sync') {
      await change('state');
    }
    if (op == 'refresh') alertPage();
    if (op == 'use') {
      main.innerHTML = campaign();
      let a = alerts.alerts[id],
        fields = $('campaign').elements;
      fields.name.value = (
        lang.value === 'hi'
          ? noticeLabel(a.kind) + ' · ' + noticeLabel(a.area)
          : a.kind + ' · ' + a.area
      ).slice(0, 75);
      fields.lat.value = fields.lon.value = '';
      pop('Set the centre after checking the affected area.');
    }
    if (op == 'draft') await suggest();
    if (op == 'voice') await voice(button);
    if (op == 'sample') {
      f.name.value = lang.value === 'hi' ? 'गुरप्रीत सिंह' : 'Gurpreet Singh';
      f.upi.value = 'gurpreet@demo';
      f.lat.value = 30.93;
      f.lon.value = 74.62;
      f.text.value =
        lang.value === 'hi'
          ? 'बाढ़ से मेरी धान की फसल खराब हो गई। हम पाँचों को घर छोड़ना पड़ा। खाने और आने-जाने के लिए ₹5,000 चाहिए।'
          : 'Floodwater damaged my rice crop. Five of us left home. We need ₹5,000 for food and transport.';
      f.topic.value = 'Farm';
      f.amount.value = 5000;
      await useImage(await (await fetch('mirror.jpg')).blob());
    }
    if (op == 'centre') {
      let z = D.campaigns.find((x) => x.name === f.zone.value);
      f.lat.value = z.lat;
      f.lon.value = z.lon;
    }
    if (op == 'gps')
      navigator.geolocation.getCurrentPosition(
        (p) => (f.gps.value = p.coords.latitude.toFixed(4) + ', ' + p.coords.longitude.toFixed(4)),
        () => pop('Location unavailable. You can still apply.'),
      );
    if (['mirror', 'road', 'clear'].includes(op))
      await useImage(op == 'clear' ? null : await (await fetch(op + '.jpg')).blob());
    if (op == 'save' || op == 'delete') {
      await cache('draft', op == 'save' ? reportData() : null);
      pop(op == 'save' ? 'Draft saved on this device' : 'Draft removed');
    }
    if (op == 'load') {
      let d = await cache('draft');
      if (d) main.innerHTML = requestForm(d);
      else pop('No draft saved');
    }
    if (op == 'compare')
      modal(
        '<h2>Photo comparison</h2><div class="fields"><div>Submitted<img src="' +
          selected.photo +
          '"></div><div>Similar evidence' +
          (selected.flags.join().includes('road sample') ? '<img src="road.jpg">' : '') +
          D.cases
            .filter((x) => selected.flags.join().includes(x.id))
            .map((x) => '<img src="' + x.photo + '">')
            .join('') +
          '</div></div><p>Matching points indicate possible reuse, not fraud. Ask for context before deciding.</p>',
      );
    if (['approve', 'decline', 'evidence', 'success', 'failure', 'retry', 'next'].includes(op))
      await change(op, {
        id: selected.id,
        note: $('reason')?.value,
        count: +($('count')?.value || 1),
      });
    if (op == 'audit' || op == 'proof') {
      let r = await call('verify', { id: op == 'audit' ? id : selected.id, i: +(index ?? id) });
      modal(
        '<h2>' +
          (r.valid ? 'Receipt matches the blockchain' : 'Receipt mismatch') +
          '</h2><p>Simulated payment · ' +
          rs(r.amount) +
          '</p><code>' +
          r.proof +
          '</code><p>This checks the receipt against the test contract, not a bank account.</p>',
      );
    }
    if (op == 'receipt') {
      let a = document.createElement('a');
      a.href = URL.createObjectURL(
        new Blob([
          JSON.stringify(
            { simulation: true, contract: D.contract, ...selected.payments[id] },
            null,
            2,
          ),
        ]),
      );
      a.download = selected.id + '-receipt.json';
      a.click();
      URL.revokeObjectURL(a.href);
    }
  } catch (err) {
    pop(err.message);
  } finally {
    button.classList.remove('busy');
  }
};
onhashchange = () => {
  if (recording?.state == 'recording') {
    recording.onstop = null;
    recording.stop();
    stream.getTracks().forEach((t) => t.stop());
    recording = null;
    controller.close();
  }
  render();
  scrollTo(0, 0);
};
async function init() {
  try {
    D = await call('state');
    await cache('campaigns', D.campaigns);
    $('connection').textContent = 'Test ledger connected';
  } catch (e) {
    D = {
      campaigns: (await cache('campaigns')) || [],
      cases: [],
      tickets: [],
      logs: [],
      budget: 0,
    };
    $('connection').textContent = 'Offline · drafts only';
  }
  render();
}
window.addEventListener('online', () => {
  if (!$('report')) init();
});
window.addEventListener('offline', () => ($('connection').textContent = 'Offline · drafts only'));
if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js');
setInterval(() => {
  if ($('feed')) alertsView();
}, 30000);
init();

const localityNames = {
  'thunderstorm with lightning': 'गरज के साथ बिजली गिरने की चेतावनी',
  'moderate rain': 'मध्यम बारिश',
  'heavy rain': 'भारी बारिश',
  'dense fog': 'घना कोहरा',
  'very dense fog': 'बहुत घना कोहरा',
  'heavy snow': 'भारी बर्फ़बारी',
  'cold day conditions': 'दिन में कड़ाके की ठंड',
  'pre fire': 'आग लगने की आशंका',
  avalanche: 'हिमस्खलन',
  'heat wave': 'लू',
  'cold wave': 'शीतलहर',
  'very heavy rain': 'बहुत भारी बारिश',
  'flash flood': 'अचानक बाढ़',
  flood: 'बाढ़',
  lightning: 'बिजली गिरने की चेतावनी',
  cyclone: 'चक्रवात',
  earthquake: 'भूकंप',
  punjab: 'पंजाब',
  assam: 'असम',
  odisha: 'ओडिशा',
  'uttar pradesh': 'उत्तर प्रदेश',
  'jammu and kashmir': 'जम्मू और कश्मीर',
  uttarakhand: 'उत्तराखंड',
  ladakh: 'लद्दाख',
  'himachal pradesh': 'हिमाचल प्रदेश',
  rajasthan: 'राजस्थान',
  'tamil nadu': 'तमिलनाडु',
  'arunachal pradesh': 'अरुणाचल प्रदेश',
  maharashtra: 'महाराष्ट्र',
  gujarat: 'गुजरात',
  puducherry: 'पुदुच्चेरी',
  muzaffarpur: 'मुज़फ़्फ़रपुर',
  sitamarhi: 'सीतामढ़ी',
  madhubani: 'मधुबनी',
  almora: 'अल्मोड़ा',
  nainital: 'नैनीताल',
  champawat: 'चंपावत',
  kannauj: 'कन्नौज',
  hardoi: 'हरदोई',
  chengalpattu: 'चेंगलपट्टू',
  chennai: 'चेन्नई',
  cuddalore: 'कुड्डालोर',
  kancheepuram: 'कांचीपुरम',
  nagapattinam: 'नागपट्टिनम',
  ramanathapuram: 'रामनाथपुरम',
  thiruvallur: 'तिरुवल्लूर',
  viluppuram: 'विल्लुपुरम',
  pondicherry: 'पांडिचेरी',
  bikaner: 'बीकानेर',
  churu: 'चूरू',
  'didwana-kuchaman': 'डीडवाना-कुचामन',
  ganganagar: 'गंगानगर',
  hanumangarh: 'हनुमानगढ़',
  jhunjhunu: 'झुंझुनू',
  nagaur: 'नागौर',
  sikar: 'सीकर',
  reasi: 'रियासी',
  bandipora: 'बांदीपोरा',
  ganderbal: 'गांदरबल',
  kargil: 'कारगिल',
  'leh ladakh': 'लेह लद्दाख',
  patna: 'पटना',
  dehradun: 'देहरादून',
  jaipur: 'जयपुर',
  fsi: 'भारतीय वन सर्वेक्षण',
  sachet: 'सचेत',
  imd: 'भारत मौसम विज्ञान विभाग',
  sdma: 'राज्य आपदा प्रबंधन प्राधिकरण',
};
function noticeLabel(v) {
  let text = String(v || '')
    .toLowerCase()
    .trim();
  if (localityNames[text]) return localityNames[text];
  let m = text.match(/^(.+) districts? of (.+)$/);
  if (m) return noticeLabel(m[2]) + ' के ' + noticeLabel(m[1]) + ' ज़िले';
  if (text.startsWith('imd ')) return 'भारत मौसम विज्ञान विभाग, ' + noticeLabel(text.slice(4));
  if (text.endsWith(' sdma')) return noticeLabel(text.slice(0, -5)) + ' राज्य आपदा प्रबंधन प्राधिकरण';
  if (/,| and /.test(text))
    return text
      .split(/,| and /)
      .map(noticeLabel)
      .join(', ');
  return /[a-z]/.test(text) ? v : text;
}
function hindiAlert(t) {
  const local = (s, alt) => (/[a-z]/i.test(noticeLabel(s)) ? alt : esc(noticeLabel(s)));
  let msg = Hindi.translate(t.msg || '');
  const original =
    '<details><summary>जारी करने वाले प्राधिकरण की मूल सूचना देखें</summary><div data-original>' +
    [t.source, t.kind, t.area, t.msg].map(esc).join('<br>') +
    '</div></details>';
  return card(
    '<small>' +
      local(t.source, 'सचेत पोर्टल') +
      '</small><h3>' +
      local(t.kind, 'आपदा चेतावनी') +
      '</h3><b>' +
      local(t.area, 'प्रभावित क्षेत्र के लिए मूल सूचना देखें') +
      '</b><p>' +
      (/[a-z]/i.test(msg) || !/[ऀ-ॿ]/.test(msg)
        ? 'हिन्दी में पूरा संदेश उपलब्ध नहीं है। नीचे मूल सूचना पढ़ें।'
        : esc(msg)) +
      '</p>' +
      original +
      '<div class="hint">' +
      dt(t.start) +
      ' से ' +
      dt(t.end) +
      '</div>' +
      btn('use:' + alerts.alerts.indexOf(t), 'Start demo campaign'),
  );
}
