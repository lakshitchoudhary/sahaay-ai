# Technical guide and API reference

This document describes the Windows edition. See the [hosted architecture](HOSTING.md) for Vercel storage, transcription and contract execution.

[README](../README.md) · [High-level design](HLD.md) · [Low-level design](LLD.md)

## 1. Install and run

Use Windows x64, Python 3.14 with pip, and Node.js 24 with npm. These are the reference versions for this project. The optional Whisper runtime is Windows-specific. For the usual launch, follow the [README](../README.md). For an isolated installation, open PowerShell in the extracted Sahaay folder.

```powershell
python --version
node --version
npm.cmd --version
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements-desktop.txt
npm.cmd install --ignore-scripts --no-fund --no-audit
.\.venv\Scripts\python.exe app.py
```

Open http://127.0.0.1:8765/ after the startup message. Keep the server terminal open. The launcher checks a local runtime fallback on the original development computer. A new checkout should use its own environment. The npm install resolves dependency versions from [package.json](../package.json). The [Python requirements](../requirements-desktop.txt) include FastAPI, Uvicorn, NumPy, OpenCV, scikit-learn and Requests.

| Setting | Default | Behaviour |
|---|---|---|
| `SAHAAY_PORT` | `8765` | Set before running `app.py` directly. The convenience launcher looks for 8765. |
| Bind address | `127.0.0.1` | Loopback only. Use one server process per state directory. |
| Local EVM | Ganache, chain 1337 | Runs in the Node process. No external RPC or seed phrase required. |
| Starting balance | ₹5,00,000 | Applies when deploying a new contract. Shared across campaigns. |
| Model | `voice/tiny.bin` | Run by `voice/Release/whisper-cli.exe`. |
| Case store | `state/cases.db` | Created at runtime beside the source. |

## 2. API conventions

GET `/alerts` is separate from the JSON command endpoint. For all POSTs use `/api/<operation>`, `Content-Type: application/json` and `X-Sahaay: local`. This header is a request check, not authentication. A declared body over 9,000,000 bytes is rejected. API documentation screens are disabled. The Python source defines one dynamic route, so use the operation catalogue below.

Most successful POSTs return the whole current application snapshot. It includes `cases`, `campaigns`, `tickets`, `logs`, `budget` and `contract` plus ledger response fields. Treat the result as private. The latest case appears first on creation. Find it by nonce when repeating an existing submission.

### Basic smoke test in PowerShell

```powershell
$base = 'http://127.0.0.1:8765'
function Invoke-SahaayDemo {
    param([string]$Operation, [hashtable]$Payload)
    Invoke-RestMethod -Method Post -Uri "$base/api/$Operation" -Headers @{'X-Sahaay'='local'} -ContentType 'application/json' -Body ($Payload | ConvertTo-Json -Depth 8 -Compress)
}
Invoke-SahaayDemo draft @{text='Flood damage to my rice crop. I need 5000 rupees.'}
(Invoke-SahaayDemo state @{}).budget
(Invoke-RestMethod -Uri "$base/alerts").alerts.Count
```

`state` can reserve due instalments. Use a separate extracted copy for destructive or repeatable test runs. In the sample run, the draft suggested Housing for the rice crop report and extracted 5000 correctly. Select Farm manually before submission. This is why the form asks users to review suggestions.

### Reporting and case commands

| POST operation | JSON fields | Expected behaviour |
|---|---|---|
| `state` | `{}` | Refresh due instalments and return the snapshot. |
| `draft` | `text` | Returns `topic` and an integer amount or null. It creates no case. |
| `voice` | `audio` as raw base64 WAV, `lang` | Language is `en` or `hi`. Returns `text`. No data URL prefix. |
| `campaign` | `name, lat, lon, radius, limit, auto, hours` and optional `note` | Creates a unique named region. Radius 1–500 km, limit ₹1–50,000, auto threshold ₹0–5,000, training notice 1–72 hours. |
| `create` | Full report plus `nonce` | A new nonce creates a case and wallet. Repeating a nonce skips creation. |
| `correct` | Full report plus `id` | Replaces editable details. A correction after refusal becomes an appeal. |
| `evidence` | `id, note` | Requires a reason and moves to Needs evidence. |
| `decline` | `id, note` | Requires a reason and moves to Declined. |
| `approve` | `id, count` and `note` if flagged | Count is 1–3. Reserves one instalment. A flag requires an explanation. |
| `task` | `id, index` | Toggles the zero-based checklist index. A repeated toggle reverses the previous change. |
| `ticket` | `note` | Creates a classified support ticket. |
| `reply` | Ticket `id` and `note` | Sets the ticket’s latest reply. |

### Full report body

```json
{
  "nonce": "example-only-001",
  "name": "Demo Applicant",
  "zone": "Punjab floods",
  "text": "Water damaged our rice crop. We need 5000 rupees.",
  "topic": "Farm",
  "amount": 5000,
  "upi": "applicant@demo",
  "lat": 30.93,
  "lon": 74.62,
  "gps": "",
  "deadline": "",
  "photo": ""
}
```

Use a new nonce for a new case. Choose an existing campaign name and one of Farm, Shop, Housing or Essentials. Required coordinates describe the damage. Latitude is −90 to 90 and longitude −180 to 180. Optional `gps` is the current phone position. Optional `deadline` is a user-entered date. Use a whole amount of 1–50,000. Submit only invented payment aliases ending in `@demo`.

A photo is optional. Leaving it blank prompts a field check. Use a `data:image/jpeg;base64,` or `data:image/png;base64,` URL. The UI limits files to 3.8 MB. The backend accepts decoded image files below 4,000,000 bytes and fewer than 20 million pixels.

### Payment commands

| POST operation | Fields | Result |
|---|---|---|
| `success` | `id` | Confirms a Pending attempt, writes the proof and marks Paid or Scheduled. |
| `failure` | `id` | Marks Pending as Failed. Reservation stays in place. |
| `retry` | `id` | Reopens only a confirmed Failed attempt. Preserves the same key. |
| `next` | `id` | Advances a Scheduled case before its due date for demonstration. |
| `verify` | `id, i` and optional `receipt` string | Compares payment at zero-based index `i` with contract amount, fingerprint and event. Returns `valid` and ledger fields. |

The following sequence **changes demo state**. Run only in an isolated copy. It uses the helper above. A missing photo intentionally triggers review.

```powershell
$nonce = [guid]::NewGuid().ToString()
$body = @{
    nonce=$nonce
    name='Sample Farmer'
    zone='Punjab floods'
    text='Rice crop damaged'
    topic='Farm'
    amount=5000
    upi='farmer@demo'
    lat=30.93
    lon=74.62
}
$created = Invoke-SahaayDemo create $body
$case = $created.cases | Where-Object { $_.nonce -eq $nonce }
$approved = Invoke-SahaayDemo approve @{id=$case.id; count=1; note='Demo field check complete'}
$paid = Invoke-SahaayDemo success @{id=$case.id}
(Invoke-SahaayDemo verify @{id=$case.id; i=0}).valid
(Invoke-SahaayDemo verify @{id=$case.id; i=0; receipt='changed'}).valid
```

The two comparisons should return True then False. The second comparison leaves the stored receipt untouched. The [LLD](LLD.md) explains the exact serialised receipt.

## 3. Alert handling

```mermaid
flowchart TD
  A[Open Alerts or select Update] --> B[Request NDMA Sachet feed]
  B --> C{Readable response?}
  C -->|No| D[Show fallback and official portal link]
  C -->|Yes| E[Parse start and end in IST]
  E --> F{Active now?}
  F -->|No or invalid| G[Skip this notice]
  F -->|Yes| H[Return area, hazard, source and message]
  H --> I[Filter by search text and recheck expiry]
  I --> J[Show up to 40 results]
```

The server fetches [Sachet alert data](https://sachet.ndma.gov.in/cap_public_website/FetchAllAlertDetails) with a seven-second request timeout. GET `/alerts` returns an `alerts` array and a Unix `time`. Failure can return HTTP 200 with an empty array and `error`. Each item has `start, end, area, kind, msg, source`. The range includes the start, excludes the end and depends on the device clock.

The browser rechecks expiry every 30 seconds while the feed is visible. Select **Update** to fetch new alerts. Campaign training notices are local. Starting a campaign from an alert pre-fills the name, but an officer must set the centre. Always check the [official portal](https://sachet.ndma.gov.in/) for current instructions.

## 4. Verification and troubleshooting

### Isolated integration suite

Extract a **fresh second copy** in a separate directory with its own `state`. Install dependencies as above. Changing the port alone does not isolate data. Run the server in one terminal and the test in another, both in that second directory.

```powershell
$env:SAHAAY_PORT = '8766'
.\.venv\Scripts\python.exe app.py
```

```powershell
.\.venv\Scripts\python.exe test_flow.py
```

The suite writes fictional cases. It checks nonce reuse, corrections, refusal and appeal, repeated approval, pending retry rejection, a failed attempt, a successful retry, two instalments, budget accounting, altered receipt comparison, support routing and an automatic reservation. It does not validate a live bank or public chain.

### Reproduce the photo experiment

```powershell
Push-Location experiment
..\.venv\Scripts\python.exe trial.py
Pop-Location
```

This regenerates the variants and `scores.json` in that folder. Each row is `[source number, edit, first scores, two-orientation scores]`. Compare score at index `source number - 1` to the threshold of 20. The other four scores belong to different images.

| Edit | First pass | Both orientations |
|---|---:|---:|
| Crop | 5/5 | 5/5 |
| Resize | 5/5 | 5/5 |
| JPEG compression | 5/5 | 5/5 |
| Mirror | 0/5 | 5/5 |
| Total | 15/20 | 20/20 |

The saved run had zero flags across 80 nonmatching pairs. These comparisons reuse the same five photos. The result describes the sample, not likely performance in the field. [Raw scores](../experiment/scores.json).

### Common issues

| Symptom | Check |
|---|---|
| Local page cannot open | Wait for Uvicorn startup, check port 8765 and run `app.py` in a terminal to see the error. |
| Native uWS warning | Ganache may fall back to JavaScript. Confirm the server reaches startup complete. |
| Microphone unavailable | Check browser permission and the loopback URL. Type the report if recording is unavailable. |
| Wrong voice output | Select the correct language before recording and verify the amount, location and date manually. |
| Case or campaign missing | Confirm the server directory, browser origin and server receipt. An offline draft is device-local. |
| HTTP 400 | Read `detail`. Check header, size, JSON fields, campaign cap, current state and required decision reason. |
| HTTP 422 or 503 | Check JSON shape for 422. For 503 check the local executable, model and Node process. |
| Pending transfer | Check the mock bank journal and original reference. Do not create another approval to clear it. |
| Audit does not balance | Stop writes. Preserve the full state folder. Compare journal, SQLite payments and contract records for the same key. |

## 5. Maintain and share

Stop the app before copying data. Preserve the entire `state/` as one private unit if retaining the demo. For a clean session, launch a separate extraction after stopping the previous one. Clear site data or use a fresh browser profile if a previous draft remains. Never share the state directory, environment, installed dependencies or wallet files. The project ZIP includes source, test fixtures, dependency manifests, licence notices, model, demo assets and documentation.


