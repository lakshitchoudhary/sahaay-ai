// Display strings only. The API, typed fields and option values retain their original data.
const Hindi = (() => {
  const phrases = Object.fromEntries(
    `
Home|मुख्य पृष्ठ
Request aid|सहायता लें
My cases|मेरे आवेदन
Alerts|चेतावनियाँ
Officer|अधिकारी
Audit|लेखा-जाँच
Help|मदद
Report disaster damage. Track your request.|आपदा से हुए नुकसान की सूचना दें। आवेदन की स्थिति देखें।
Describe your loss by voice or text. Get a case number, check what evidence is missing and follow the officer’s decision.|बोलकर या लिखकर नुकसान बताएँ। आवेदन संख्या पाएँ, देखें कि कौन से प्रमाण बाकी हैं और अधिकारी का फ़ैसला जानें।
Describe what happened|बताइए क्या हुआ
Submit request|आवेदन भेजें
Save draft|मसौदा सहेजें
Sahaay AI|सहाय एआई
Sahaay AI   /   Team Aloo bhukara|सहाय एआई / टीम आलू बुखारा
Relief desk | Sahaay AI|राहत सहायता केंद्र | सहाय एआई
Main|मुख्य मेन्यू
Language|भाषा
English|अंग्रेज़ी
Connecting…|संपर्क हो रहा है…
Loading relief desk…|राहत केंद्र खुल रहा है…
Training demo. Use fictional details only. No real aid or payments.|यह केवल अभ्यास के लिए है। काल्पनिक जानकारी भरें। यहाँ वास्तविक सहायता या भुगतान नहीं मिलता।
Test ledger connected|अभ्यास का बहीखाता जुड़ा है
Offline · drafts only|इंटरनेट उपलब्ध नहीं है। केवल मसौदे सहेज सकते हैं।
Privacy Policy|गोपनीयता नीति
Terms & Conditions|नियम और शर्तें
Back to relief desk|राहत केंद्र पर लौटें
Training demo|स्थानीय अभ्यास
India / Disaster relief desk|भारत / आपदा राहत केंद्र
Flooded homes in Kashmir, India. Photograph from the project brief.|कश्मीर में बाढ़ से घिरे घर। तस्वीर परियोजना के विवरण से ली गई है।
Recovery checklist|पुनर्वास के ज़रूरी काम
Search NDMA Sachet notices by district and check when each warning expires.|सचेत पोर्टल पर ज़िले की चेतावनियाँ और उनकी समय सीमा देखें।
See which documents to collect and what to do after a decision.|जानें कि कौन से दस्तावेज़ जुटाने हैं और फ़ैसले के बाद क्या करना है।
Ask about a simulated payment or find out how to appeal a refusal.|अभ्यास के भुगतान की जानकारी लें या आवेदन अस्वीकार होने पर अपील का तरीका जानें।
Reviewing applications?|आवेदनों की जाँच कर रहे हैं?
Officer desk|अधिकारी कक्ष
Fund audit|निधि का लेखा-जोखा
Use fictional information only. This prototype cannot contact emergency services.|केवल काल्पनिक जानकारी भरें। यह ऐप आपातकालीन सेवाओं से संपर्क नहीं करता।
What do you need?|आपको किस तरह की मदद चाहिए?
Fill example|उदाहरण भरें
Our fields flooded and we need ₹5,000 for food…|हमारे खेतों में पानी भर गया है। खाने के लिए ₹5,000 चाहिए…
Record voice note|बोलकर दर्ज करें
Stop & transcribe|रोकें और लिखित रूप देखें
Transcribing…|आवाज़ को लिखित रूप दिया जा रहा है…
Suggest details|विवरण सुझाएँ
Whisper · Speak in the selected language, then review the draft.|चुनी हुई भाषा में बोलें और फिर मसौदा जाँचें। आवाज़ को लिखित रूप में बदलने के लिए सर्वर को भेजा जाएगा।
Applicant name|आवेदक का नाम
Recovery plan|पुनर्वास योजना
Farm|खेती
Shop|दुकान
Housing|आवास
Essentials|ज़रूरी सामान
Payments|भुगतान
Appeals|अपील
General|सामान्य सहायता
Requested amount (₹)|माँगी गई राशि (₹)
Fictional UPI ID|काल्पनिक यूपीआई आईडी
Where did the loss happen?|नुकसान कहाँ हुआ?
Relief campaign|राहत अभियान
Punjab floods|पंजाब में बाढ़
Assam floods|असम में बाढ़
Odisha cyclone|ओडिशा में चक्रवात
Affected latitude|प्रभावित स्थान का अक्षांश
Affected longitude|प्रभावित स्थान का देशांतर
Use demo centre|उदाहरण का स्थान भरें
Capture current GPS|वर्तमान स्थान दर्ज करें
Current location (optional, separate from damage)|वर्तमान स्थान (वैकल्पिक, नुकसान की जगह से अलग)
Confirmed deadline, if known|अंतिम तिथि, यदि तय हो
Evidence photo (optional)|प्रमाण के लिए तस्वीर (वैकल्पिक)
Choose photo|तस्वीर चुनें
Sample road|सड़क की तस्वीर
Mirrored copy|उलटी तस्वीर
Remove|हटाएँ
Send correction / appeal|सुधार या अपील भेजें
How it works|यह कैसे काम करता है
One report, one case|एक आवेदन, एक संदर्भ संख्या
1. Confirm the details from your voice note or typed report.|1. बोलकर या लिखकर दी गई जानकारी की जाँच करें।
2. The app checks the affected location and looks for similar photos.|2. ऐप प्रभावित स्थान की जाँच करता है और मिलती-जुलती तस्वीरें ढूँढता है।
3. A reviewer can request evidence or approve relief. Your checklist stays available.|3. अधिकारी प्रमाण माँग सकते हैं या राहत मंज़ूर कर सकते हैं। आपके ज़रूरी कामों की सूची उपलब्ध रहेगी।
Check official notices →|सरकारी सूचनाएँ देखें →
Offline drafts|इस उपकरण पर सहेजे गए मसौदे
Save on this device and submit after reconnecting. Drafts are not requests.|मसौदा सहेजें और दोबारा जुड़ने पर भेजें। केवल सहेजने से आवेदन जमा नहीं होगा।
Restore draft|मसौदा खोलें
Delete draft|मसौदा मिटाएँ
Evacuated?|क्या आपको जगह छोड़नी पड़ी?
Enter the affected location even if you moved away. If documents are missing, ask for a field check.|भले ही आप कहीं और चले गए हों, नुकसान की जगह दर्ज करें। दस्तावेज़ न हों तो मौके पर जाँच का अनुरोध करें।
Contact the demo desk|सहायता केंद्र से संपर्क करें
Gurpreet Singh|गुरप्रीत सिंह
Floodwater damaged my rice crop. Five of us left home. We need ₹5,000 for food and transport.|बाढ़ से मेरी धान की फसल खराब हो गई। हम पाँचों को घर छोड़ना पड़ा। खाने और आने-जाने के लिए ₹5,000 चाहिए।
Review shared evidence, set up campaigns and handle support tickets.|प्रमाण जाँचें, राहत अभियान बनाएँ और सहायता के अनुरोधों का जवाब दें।
Fictional cases on this shared demo device. Select a case for its receipt and recovery plan.|इस उपकरण पर सभी आवेदन काल्पनिक हैं। रसीद और पुनर्वास योजना के लिए आवेदन चुनें।
New request|नया आवेदन
Create campaign|अभियान बनाएँ
Tickets|सहायता अनुरोध
Refresh|फिर से देखें
Search by name, status or reference|नाम, स्थिति या संदर्भ संख्या से खोजें
Find a case|आवेदन खोजें
Review →|जाँच करें →
Open →|खोलें →
No requests yet|अभी कोई आवेदन नहीं है
Choose New request and Fill example to try the complete workflow.|प्रक्रिया समझने के लिए ‘नया आवेदन’ और फिर ‘उदाहरण भरें’ चुनें।
Relief campaigns|राहत अभियान
Officer approval|अधिकारी की मंज़ूरी
Review|जाँच जारी है
Declined|अस्वीकृत
Appeal|अपील
Needs evidence|प्रमाण चाहिए
Pending|लंबित
Paid|भुगतान पूरा
Scheduled|अगली किस्त तय है
Budget review|बजट की जाँच
Failed|भुगतान असफल
Not shared|साझा नहीं किया
Correct and appeal|सुधार करके अपील करें
Update evidence|प्रमाण बदलें
Compare photos|तस्वीरें मिलाएँ
Test relief wallet · Demo only|स्थानीय राहत खाता · केवल अभ्यास
Simulated aid received|अभ्यास में प्राप्त राहत राशि
Test wallet reference only. No cryptocurrency or real funds.|यह केवल स्थानीय खाते का संदर्भ है। इसमें कोई वास्तविक राशि या क्रिप्टो मुद्रा नहीं है।
Verify receipt|रसीद जाँचें
Download|डाउनलोड करें
Simulation controls|अभ्यास के विकल्प
Officer review|अधिकारी की जाँच
Decision or evidence request|फ़ैसला या प्रमाण की माँग
Explain flagged evidence or request a field visit|संदिग्ध प्रमाण पर स्पष्टीकरण दें या मौके पर जाँच का अनुरोध करें
Weekly instalments|साप्ताहिक किस्तें
Approve|मंज़ूर करें
Ask for evidence|प्रमाण माँगें
Decline|अस्वीकार करें
Budget reserved on chain. The same transfer remains pending until a simulated bank response.|ब्लॉकचेन पर राशि आरक्षित है। अभ्यास में बैंक का जवाब मिलने तक यही भुगतान लंबित रहेगा।
Bank confirms|बैंक ने पुष्टि की
Bank declines|बैंक ने भुगतान अस्वीकार किया
Retry confirmed failure|असफल भुगतान फिर से करें
Simulate next due date|अगली किस्त का अभ्यास करें
Local alerts|स्थानीय चेतावनियाँ
Explore myScheme ↗|मायस्कीम पर योजनाएँ देखें ↗
Officer view|अधिकारी का पृष्ठ
Applicant view|आवेदक का पृष्ठ
Case history|आवेदन का इतिहास
Request received|आवेदन मिला
Ask for help|मदद माँगें
Check current official notices|ताज़ा सरकारी सूचनाएँ जाँचें
Confirm the payment result|भुगतान की स्थिति की पुष्टि करें
List damaged crops and plots|क्षतिग्रस्त फसलों और खेतों की सूची बनाएँ
Ask the agriculture office for an inspection|कृषि कार्यालय से निरीक्षण का अनुरोध करें
Check the insurer’s filing deadline if covered|बीमा हो तो दावा करने की अंतिम तिथि जाँचें
List damaged stock and equipment|खराब माल और उपकरणों की सूची बनाएँ
Collect invoices or supplier statements|बिल या आपूर्तिकर्ता का विवरण जुटाएँ
Request an assessment and confirm reopening costs|नुकसान का आकलन करवाएँ और दुकान फिर खोलने का खर्च जानें
Confirm temporary accommodation with district staff|ज़िला प्रशासन से अस्थायी आवास की पुष्टि करें
Request a housing assessment|मकान के नुकसान की जाँच करवाएँ
Track repair assistance and any missing documents|मरम्मत सहायता और बाकी दस्तावेज़ों की स्थिति देखें
List food, water and transport needs|भोजन, पानी और यात्रा की ज़रूरतें लिखें
Confirm collection times with relief staff|राहत कर्मियों से सामान लेने का समय पूछें
Check whether more supplies are needed|जाँचें कि और सामान चाहिए या नहीं
Shared payout address|किसी दूसरे आवेदन में भी यही भुगतान पता है
No photo · offer field check|तस्वीर नहीं है · मौके पर जाँच का विकल्प दें
Too little detail|तस्वीर में पर्याप्त विवरण नहीं है
Above campaign limit|राशि अभियान की सीमा से अधिक है
Outside campaign boundary · check alternate evidence|अभियान क्षेत्र से बाहर · अन्य प्रमाण जाँचें
Sandbox low-value rule applied|अभ्यास में छोटी राशि के लिए स्वचालित नियम लागू हुआ
Field check complete. Shared road confirmed.|मौके पर जाँच पूरी हुई। साझा सड़क की पुष्टि हुई।
Create a relief campaign|राहत अभियान बनाएँ
Define a circular relief zone. These are local training exercises.|केंद्र और त्रिज्या से राहत क्षेत्र तय करें। यह केवल स्थानीय अभ्यास है।
Campaign|अभियान
Latitude|अक्षांश
Longitude|देशांतर
Radius (km)|त्रिज्या (किमी)
Instalment cap (₹)|प्रति किस्त अधिकतम राशि (₹)
Auto-reserve below or equal (₹, 0 disables)|इस राशि तक अपने आप आरक्षित करें (₹, बंद करने के लिए 0)
Notice lifetime (hours)|सूचना की वैधता (घंटे)
Training notice|अभ्यास की सूचना
Only unflagged fictional requests qualify for automatic reservation. An officer must still confirm the mock payment.|केवल बिना आपत्ति वाले काल्पनिक आवेदनों के लिए राशि अपने आप आरक्षित होगी। भुगतान की पुष्टि अधिकारी ही करेंगे।
Relief fund audit|राहत निधि की जाँच
Test Ethereum network · Solidity contract · Simulated rupee settlement|परीक्षण एथेरियम नेटवर्क · सॉलिडिटी अनुबंध · रुपये में भुगतान का अभ्यास
Available budget|उपलब्ध बजट
Reserved, not paid|आरक्षित, भुगतान बाकी
Confirmed aid|भुगतान की पुष्टि हो चुकी है
Campaign fund · ₹5,00,000|अभियान निधि · ₹5,00,000
Approval locks the instalment. A confirmed payment writes a receipt fingerprint. Verify it against the contract below.|मंज़ूरी मिलने पर किस्त की राशि आरक्षित हो जाती है। भुगतान की पुष्टि के बाद रसीद की डिजिटल पहचान दर्ज होती है। नीचे अनुबंध से मिलान करें।
Balanced|हिसाब सही है
Reconcile ledger|बहीखाते का मिलान करें
Reservation|आरक्षण
Receipt fingerprint|रसीद की डिजिटल पहचान
Check on chain|ब्लॉकचेन पर जाँचें
Awaiting confirmation|पुष्टि की प्रतीक्षा है
Campaign breakdown|अभियान के अनुसार विवरण
Activity|गतिविधियाँ
Support desk|सहायता केंद्र
Describe the issue. The assistant suggests a team and creates a trackable ticket.|अपनी समस्या लिखें। ऐप संबंधित विभाग को सुझाव देगा और आपको अनुरोध संख्या मिलेगी।
What happened?|क्या हुआ?
My payment is pending…|मेरा भुगतान लंबित है…
Get help|सहायता माँगें
Check your existing receipt before requesting a retry.|दोबारा भुगतान का अनुरोध करने से पहले अपनी रसीद जाँचें।
Open the declined case and select Correct and appeal.|अस्वीकृत आवेदन खोलें और ‘सुधार करके अपील करें’ चुनें।
Check the expiry of local shelter notices.|स्थानीय आश्रय की सूचनाओं की वैधता जाँचें।
Keep your crop loss record with your case.|फसल के नुकसान का विवरण आवेदन के साथ रखें।
List damaged stock and attach proof of purchase.|खराब माल की सूची बनाएँ और खरीद का प्रमाण लगाएँ।
Track the case using the case number on My cases.|‘मेरे आवेदन’ में संदर्भ संख्या से स्थिति देखें।
Officer reply|अधिकारी का जवाब
Reply as officer|अधिकारी के रूप में जवाब दें
Official alerts|सरकारी चेतावनियाँ
Read the source and time before acting. Check the official portal for complete coverage.|कदम उठाने से पहले स्रोत और समय जाँचें। पूरी जानकारी के लिए सरकारी पोर्टल देखें।
NDMA Sachet ↗|एनडीएमए सचेत ↗
India Meteorological Department ↗|भारत मौसम विज्ञान विभाग ↗
Update|ताज़ा करें
Search district, state or hazard|ज़िला, राज्य या आपदा खोजें
Checking source…|स्रोत की जाँच हो रही है…
Start demo campaign|अभ्यास अभियान शुरू करें
Missing an alert does not mean an area is safe. Confirm with the issuing authority.|चेतावनी न दिखने का अर्थ यह नहीं है कि क्षेत्र सुरक्षित है। संबंधित प्राधिकरण से पुष्टि करें।
Offline · visit Sachet for current alerts|इंटरनेट उपलब्ध नहीं है · ताज़ा चेतावनियों के लिए सचेत पोर्टल देखें
Feed unavailable. Check Sachet directly.|सूचनाएँ उपलब्ध नहीं हैं। सीधे सचेत पोर्टल पर जाँचें।
Close|बंद करें
Photo comparison|तस्वीरों का मिलान
Submitted|जमा की गई तस्वीर
Similar evidence|मिलते-जुलते प्रमाण
Matching points indicate possible reuse, not fraud. Ask for context before deciding.|मिलते हुए बिंदु तस्वीर के दोबारा इस्तेमाल का संकेत देते हैं। इससे धोखाधड़ी साबित नहीं होती। पड़ोसियों ने एक ही तस्वीर साझा की हो सकती है।
Receipt matches the blockchain|रसीद का ब्लॉकचेन से मिलान हुआ
Receipt mismatch|रसीद का मिलान नहीं हुआ
This checks the receipt against the test contract, not a bank account.|यह जाँच परीक्षण अनुबंध से रसीद का मिलान करती है। इससे बैंक खाते की पुष्टि नहीं होती।
Choose an image below 3.8 MB|3.8 एमबी से छोटी तस्वीर चुनें
Voice language updated|आवाज़ की भाषा बदल दी गई है
Set the centre after checking the affected area.|प्रभावित क्षेत्र जाँचकर केंद्र तय करें।
Location unavailable. You can still apply.|स्थान नहीं मिला। आप फिर भी आवेदन कर सकते हैं।
Draft saved on this device|मसौदा इस उपकरण पर सहेजा गया
Draft removed|मसौदा मिटा दिया गया
No draft saved|कोई मसौदा नहीं मिला
Record why the flagged evidence is acceptable|लिखें कि आपत्ति के बावजूद प्रमाण क्यों स्वीकार किया गया
A reason is required|कारण लिखना ज़रूरी है
Already reviewed|जाँच पहले ही हो चुकी है
Case already approved|आवेदन पहले ही मंज़ूर हो गया है
Use a unique campaign name|अभियान का अलग नाम चुनें
Value outside permitted range|मान तय सीमा से बाहर है
Exceeds campaign cap|राशि अभियान की सीमा से अधिक है
Request failed|अनुरोध पूरा नहीं हुआ
A reason is required|कृपया कारण लिखें
Image too large|तस्वीर का आकार बहुत बड़ा है
Use a smaller JPEG or PNG|जेपीईजी या पीएनजी की छोटी तस्वीर चुनें
Choose a JPEG or PNG photo|जेपीईजी या पीएनजी तस्वीर चुनें
Not scheduled|अगली किस्त तय नहीं है
Only confirmed failures can retry|केवल असफल भुगतान को दोबारा भेज सकते हैं
Payment not pending|भुगतान लंबित नहीं है
Invalid request or recording too large|अनुरोध सही नहीं है या रिकॉर्डिंग बहुत बड़ी है
Ledger stopped. Restart the app.|बहीखाता बंद है। ऐप फिर शुरू करें।
Select a valid category and campaign|सही श्रेणी और अभियान चुनें
Use a fictional @demo address|काल्पनिक पता भरें जिसके अंत में @demo हो
Describe your issue|अपनी समस्या लिखें
Enter a reply|जवाब लिखें
Invalid fields or reference. Check the form and try again.|जानकारी या संदर्भ संख्या सही नहीं है। जाँचकर फिर कोशिश करें।
Local service unavailable. Check the installation or type the report.|स्थानीय सेवा उपलब्ध नहीं है। जानकारी लिखकर दर्ज करें।
Failed to fetch|सेवा से संपर्क नहीं हो सका
Permission denied|अनुमति नहीं मिली
Requested device not found|माइक्रोफ़ोन नहीं मिला
`
      .trim()
      .split('\n')
      .map((line) => {
        const i = line.lastIndexOf('|');
        return [line.slice(0, i).replace(/\s+/g, ' ').trim(), line.slice(i + 1)];
      }),
  );

  const words = {
    am: 'पूर्वाह्न',
    pm: 'अपराह्न',
    'Gurpreet Singh': 'गुरप्रीत सिंह',
    'Median time from submission to simulated confirmation:': 'आवेदन से भुगतान की पुष्टि तक का मध्य समय:',
    'Unresolved payment attempts:': 'लंबित या असफल भुगतान:',
    'Open appeals:': 'लंबित अपीलें:',
    'No confirmations yet': 'अभी कोई पुष्टि नहीं हुई',
    'Scheduled instalment reserved': 'अगली किस्त आरक्षित हुई',
    'Sandbox auto rule up to': 'स्वचालित आरक्षण की सीमा',
    'km from centre': 'किमी केंद्र से दूर',
    'checks flagged': 'आपत्तियाँ',
    'Current:': 'वर्तमान स्थान:',
    'Loss:': 'नुकसान का स्थान:',
    'Destination:': 'भुगतान का पता:',
    'Officer:': 'अधिकारी:',
    'Similar image:': 'मिलती-जुलती तस्वीर:',
    'road sample': 'सड़क का उदाहरण',
    points: 'बिंदु',
    requested: 'का अनुरोध',
    'Suggested:': 'सुझाव:',
    'Review the category, amount and locations.': 'श्रेणी, राशि और स्थान जाँचें।',
    'Review the category, amount and locations before submitting.':
      'भेजने से पहले श्रेणी, राशि और स्थान जाँचें।',
    'Next due': 'अगली किस्त',
    'Your deadline:': 'आपकी अंतिम तिथि:',
    seconds: 'सेकंड',
    requests: 'आवेदन',
    paid: 'का भुगतान',
    Centre: 'केंद्र',
    Cap: 'सीमा',
    km: 'किमी',
    Opened: 'शुरू हुआ',
    'Simulated payment': 'अभ्यास का भुगतान',
    'DEMO ONLY': 'केवल अभ्यास',
    Expires: 'वैधता समाप्त',
    Checked: 'अंतिम जाँच',
    'matching alerts': 'संबंधित चेतावनियाँ',
    to: 'से',
    desk: 'विभाग',
    approve: 'मंज़ूर किया',
    success: 'भुगतान की पुष्टि हुई',
    correct: 'सुधार हुआ',
    evidence: 'प्रमाण माँगा',
    decline: 'अस्वीकार किया',
    retry: 'दोबारा कोशिश की',
    failure: 'भुगतान असफल',
    next: 'अगली किस्त',
    Update: 'सुधार करें',
    IST: 'भारतीय समय',
    AM: 'पूर्वाह्न',
    PM: 'अपराह्न',
    Jan: 'जनवरी',
    Feb: 'फ़रवरी',
    Mar: 'मार्च',
    Apr: 'अप्रैल',
    May: 'मई',
    Jun: 'जून',
    Jul: 'जुलाई',
    Aug: 'अगस्त',
    Sept: 'सितंबर',
    Sep: 'सितंबर',
    Oct: 'अक्टूबर',
    Nov: 'नवंबर',
    Dec: 'दिसंबर',
  };
  const parts = [
    'Sahaay AI',
    'Officer view',
    'Applicant view',
    'Recovery plan',
    'Not shared',
    'Request received',
    'Farm',
    'Housing',
    'Essentials',
    'Shop',
    'Payments',
    'General',
    'Appeals',
    'Punjab floods',
    'Assam floods',
    'Odisha cyclone',
    'Officer approval',
    'Field check complete. Shared road confirmed.',
  ];
  for (const k of parts) words[k] = phrases[k];
  const keys = Object.keys(words).sort((a, b) => b.length - a.length);
  function translate(t) {
    const key = t.trim().replace(/\s+/g, ' ');
    if (!/[a-z]/i.test(key)) return t;
    if (phrases[key]) return t.replace(t.trim(), phrases[key]);
    if (key.startsWith('Saved · ')) return 'जानकारी सहेजी गई';
    if (key.startsWith('Missing ')) return 'कृपया सभी ज़रूरी जानकारी भरें।';
    if (key.startsWith('Instalment '))
      return key.replace(/Instalment (\d+) of (\d+)/, 'किस्त $1, कुल $2');
    if (key.startsWith('Sahaay AI / Team')) return 'सहाय एआई / टीम आलू बुखारा';
    if (key.startsWith('India / Disaster')) return 'भारत / आपदा राहत केंद्र';
    if (key.startsWith('Tickets ·')) return key.replace('Tickets', 'सहायता अनुरोध');
    let out = t;
    for (const k of keys)
      if (out.includes(k))
        out = out.replace(
          new RegExp(
            '(?<![a-zA-Z])' + k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?![a-zA-Z])',
            'g',
          ),
          () => words[k],
        );
    return out;
  }
  const policy = document.querySelector('.policy');
  if (policy && localStorage.language === 'hi') {
    const privacy = location.pathname.endsWith('privacy.html');
    const lines = privacy
      ? [
          'यह नीति टीम आलू बुखारा के सहाय एआई के अभ्यास संस्करण पर लागू होती है। काल्पनिक जानकारी ही भरें। इस उपकरण पर कोई भी व्यक्ति जमा किए गए आवेदन और सहायता संदेश देख सकता है और अधिकारी का पृष्ठ खोल सकता है।',
          'आप कौन सी जानकारी देते हैं?',
          'ऐप आपके नाम, स्थान, विवरण, तस्वीर, काल्पनिक भुगतान पते, माँगी गई राशि और अंतिम तिथि से आवेदन बनाता है। सर्वर तस्वीरों की तुलना करता है, मिलती-जुलती रिपोर्टों की पहचान करता है और आवेदन का इतिहास, काम की प्रगति, सहायता अनुरोध और अभ्यास के भुगतान सहेजता है।',
          'माइक्रोफ़ोन और स्थान',
          'आवाज़ और वर्तमान स्थान देना वैकल्पिक है। ब्राउज़र रिकॉर्डिंग को ऐप के सर्वर पर भेजता है। व्हिस्पर उसे लिखित रूप में बदलता है। इसके बाद अस्थायी ऑडियो फ़ाइल मिटा दी जाती है। जमा करने से पहले आप विवरण बदल सकते हैं। आपका वर्तमान स्थान नुकसान की जगह से अलग दर्ज होता है।',
          'जानकारी कहाँ और कब तक रहती है?',
          'ब्राउज़र आपकी भाषा, वेबसाइट की फ़ाइलें, एक मसौदा और अभियान की जानकारी सहेजता है। आवेदन भेजते समय भी मसौदा सहेजा जाता है और सफलतापूर्वक जमा होने पर हटा दिया जाता है। ब्राउज़र की प्रतियाँ हटाने के लिए आवेदन में ‘मसौदा मिटाएँ’ चुनें या वेबसाइट का डेटा साफ़ करें।',
          'वेब संस्करण में वर्सेल के निजी भंडार में और कंप्यूटर वाले संस्करण में सर्वर पर आवेदन, तस्वीरें और भुगतान के रिकॉर्ड तब तक रहते हैं जब तक संचालक उन्हें हटा नहीं देता। स्थानीय ब्लॉकचेन पर पहचान संख्या, राशि और रसीद की डिजिटल पहचान रहती है। मसौदा मिटाने से जमा आवेदन या ब्लॉकचेन का रिकॉर्ड नहीं मिटता।',
          'बाहरी सेवाएँ',
          'सर्वर राष्ट्रीय आपदा प्रबंधन प्राधिकरण के सचेत पोर्टल से सार्वजनिक चेतावनियाँ लेता है। इसके लिए आपका आवेदन नहीं भेजा जाता। बाहरी वेबसाइटों की अपनी नीतियाँ हैं। इस ऐप में विज्ञापन या उपयोग की निगरानी करने वाली कोई बाहरी सेवा नहीं है।',
          'सवाल या जानकारी हटाने का अनुरोध',
          'इस उपकरण पर ऐप चलाने वाले व्यक्ति से संपर्क करें। अभ्यास के लिए <a href="/#help">मदद</a> पृष्ठ पर केवल काल्पनिक आवेदन संख्या दें। दूसरे उपयोगकर्ता भी सहायता अनुरोध पढ़ सकते हैं।',
        ]
      : [
          'टीम आलू बुखारा ने सहाय एआई को सीखने और मूल्यांकन के लिए बनाया है। आप काल्पनिक उदाहरणों से आवेदन, अधिकारी की जाँच और लेखा-जाँच का अभ्यास कर सकते हैं।',
          'आपातकालीन सहायता',
          'यह ऐप आपातकालीन सेवाओं से संपर्क नहीं कर सकता, सरकारी दावा जमा नहीं करता और वास्तविक राहत नहीं देता। आपात स्थिति में सीधे स्थानीय आपातकालीन सेवाओं से संपर्क करें। ताज़ा चेतावनियों की पुष्टि <a href="https://sachet.ndma.gov.in/">सचेत पोर्टल</a> और स्थानीय अधिकारियों से करें।',
          'अभ्यास के नियम',
          'केवल वही सामग्री अपलोड करें जिसके उपयोग की आपको अनुमति है। वास्तविक बैंक विवरण, पहचान या आपदा से जुड़ी निजी जानकारी न दें। किसी अधिकारी की पहचान का इस्तेमाल न करें। इस ऐप से किसी की राहत पात्रता का फ़ैसला न करें।',
          'भुगतान का अभ्यास',
          'सभी राशियाँ, खाते और रसीदें स्थानीय अभ्यास के लिए हैं। उनका कोई मौद्रिक मूल्य नहीं है। दिखाए गए किसी भी पते पर पैसे न भेजें। मंज़ूरी मिलने से मुआवज़े का अधिकार नहीं मिलता।',
          'सटीकता और उपलब्धता',
          'आवाज़ का लिखित रूप, श्रेणी और तस्वीरों का मिलान गलत हो सकता है। दो परिवार एक ही तस्वीर साझा कर सकते हैं। केवल मिलान से गड़बड़ी साबित नहीं होती। सूचनाएँ पुरानी या अनुपलब्ध हो सकती हैं। बिना इंटरनेट के सहेजे गए मसौदे भेजने तक इसी उपकरण पर रहते हैं। समय सीमा और पात्रता संबंधित अधिकारी से जाँचें।',
          'पहुँच और सवाल',
          'संचालक स्थानीय अभ्यास बंद कर सकता है या फिर से शुरू कर सकता है। कोई उदाहरण भरने से पहले <a href="/privacy.html">गोपनीयता नीति</a> पढ़ें। सवालों के लिए स्थानीय संचालक या <a href="/#help">सहायता केंद्र</a> से संपर्क करें।',
        ];
    policy.querySelectorAll('p,h2').forEach((el, i) => (el.innerHTML = lines[i]));
  }
  const original = new WeakMap();
  function update(node) {
    if (node.nodeType === 3) {
      if (
        !node.parentElement ||
        node.parentElement.closest('script,style,textarea,code,[data-original]')
      )
        return;
      let rec = original.get(node);
      if (!rec || node.data !== rec.shown) rec = { source: node.data };
      rec.shown = document.documentElement.lang === 'hi' ? translate(rec.source) : rec.source;
      original.set(node, rec);
      if (node.data !== rec.shown) node.data = rec.shown;
      return;
    }
    if (node.nodeType !== 1) return;
    if (node.matches('input[name=deadline]') && localStorage.language === 'hi') {
      node.type = 'text';
      node.placeholder = 'वर्ष-माह-दिन';
      node.pattern = '[0-9]{4}-[0-9]{2}-[0-9]{2}';
    }
    for (const a of ['placeholder', 'aria-label', 'alt']) {
      if (!node.hasAttribute(a)) continue;
      const k = 'source-' + a;
      if (!node.hasAttribute(k)) node.setAttribute(k, node.getAttribute(a));
      const v = node.getAttribute(k);
      node.setAttribute(a, document.documentElement.lang === 'hi' ? translate(v) : v);
    }
    for (const c of node.childNodes) update(c);
  }
  function refresh() {
    const hi = localStorage.language === 'hi';
    document.querySelectorAll('input[name=deadline]').forEach((el) => {
      el.type = hi ? 'text' : 'date';
      if (hi) {
        el.placeholder = 'वर्ष-माह-दिन';
        el.pattern = '[0-9]{4}-[0-9]{2}-[0-9]{2}';
      } else {
        el.removeAttribute('pattern');
        el.removeAttribute('placeholder');
      }
    });
    document.documentElement.lang = hi ? 'hi' : 'en';
    update(document.documentElement);
    if (hi)
      document.title = location.pathname.includes('privacy')
        ? 'गोपनीयता नीति | सहाय एआई'
        : location.pathname.includes('terms')
          ? 'नियम और शर्तें | सहाय एआई'
          : 'राहत केंद्र | सहाय एआई';
    else if (document.getElementById('lang')) document.title = 'Relief desk | Sahaay AI';
  }
  const watch = new MutationObserver((records) => {
    for (const m of records) {
      if (m.type === 'characterData') update(m.target);
      else for (const n of m.addedNodes) update(n);
    }
  });
  watch.observe(document.body, { childList: true, subtree: true, characterData: true });
  refresh();
  return { refresh, translate };
})();
