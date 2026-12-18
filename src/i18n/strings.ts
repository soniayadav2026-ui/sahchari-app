// All words shown or spoken in Sahchari. English comes from the approved canvas design.
// HINDI IS A DRAFT: a native Hindi speaker must check every line before real users see it.
// Medical wording must be checked by a doctor before real use.

const en = {
  appName: 'Sahchari',
  draftHindi: '',
  demoBadge: 'Demo · fictional data',
  simulated: 'Simulated · example only',
  example: 'Example',
  notDx: 'This is not a diagnosis.',
  promise: 'Your health records stay on this phone.',
  next: 'Next', back: 'Back', close: 'Close', save: 'Save', cancel: 'Cancel', edit: 'Edit', done: 'Done',
  yes: 'Yes', no: 'No', notSure: 'Not sure', skip: 'Skip for now', remove: 'Remove', add: 'Add',
  skipAnim: 'Skip animation',

  // Tab bar
  tabHome: 'Home', tabSpeak: 'Speak', tabProgress: 'My progress', tabStages: 'Stages', tabProfile: 'My profile',

  // Voice
  listening: 'Listening…', heard: 'I heard', voiceUnsupported: 'Voice input isn’t available in this browser. Please tap instead.',
  voicePrivacy: 'Your browser turns speech into text. Some browsers send the sound to their own servers to do this.', voicePrivacyViewer: 'Inside Claude, Claude’s own speech-to-text service turns your words into text. Sahchari receives only the words, never the sound.',
  micDenied: 'Microphone permission was not given. You can tap instead, or allow the microphone in your browser settings.',
  hearIt: 'Hear this',

  // 1 Language
  chooseLang: 'Choose your language', speakerHint: 'Tap the speaker to hear each choice.',
  talkOrTap: 'Talk or tap?', voiceOn: 'Voice on', voiceOff: 'Tap only',
  greeting: 'Hi, I’m Sahchari. I’m happy to meet you. Let’s look after your health together.',
  start: 'Let’s start', haveAccount: 'I already have an account. Sign in',
  capChoose: 'Choose your language. English or Hindi?',
  capTalk: 'Should I always speak to you? Then choose Voice on. To use taps only, choose Tap only.',

  // 2 Sign up
  signUp: 'Sign up', signUpH: 'Create your account',
  google: 'Continue with Google', orUse: 'or use your email or phone',
  orPhone: 'or use your phone number', phoneLbl: 'Phone number (+91)', phonePh: '98765 43210',
  badPhone: 'Please enter a 10-digit mobile number.',
  demoAuthNote: 'Demo: Google and phone sign-in are shown as a preview and open the demo account. The test code is 123456. No SMS is sent.',
  demoCodeHint: 'Demo: type 123456. No SMS was sent.',
  bioH: 'Unlock with fingerprint or face?', bioSub: 'Next time, open Sahchari with your fingerprint or face. Your PIN always works too. Your fingerprint stays on this phone; Sahchari never sees it.',
  bioOn: 'Turn on', bioLater: 'Not now', bioFail: 'That didn’t work. Try again, or use your PIN.', bioUnlock: 'Unlock with fingerprint or face',
  kInstall: 'Add Sahchari to home screen', installAdd: 'Add', installedToast: 'Sahchari is on your home screen.',
  kBio: 'Fingerprint or face unlock', bioOnToast: 'Fingerprint or face unlock is on.', bioOffToast: 'Fingerprint or face unlock is off.',
  bioPretend: 'Demo: this is a pretend check. On a real phone, the phone itself checks your fingerprint or face.',
  capBio: 'Would you like to unlock with your fingerprint or face? Your PIN always works too.',
  emailOrPhone: 'Email or phone number', emailPh: 'you@example.com or 98765 43210',
  age18: 'I am 18 or older', under18: 'Sahchari is for women aged 18 and over.',
  sendCode: 'Send code', phoneOff: 'Codes by SMS are coming soon. Please use Google for now.',
  badContact: 'Please enter a valid email address or a 10-digit phone number.',
  codeH: 'Enter the code', codeSentTo: 'We sent a code to', wrongCode: 'That code didn’t match. Try again, or resend it.',
  resend: 'Resend code', checkCode: 'Check code', codeResent: 'A new code is on its way.',
  aboutH: 'About you', aboutSub: 'Your name and age band are needed. Doctors are optional.',
  name: 'Your name or a nickname', ageBand: 'Age band', doctors: 'Your doctors (optional)', doctorsPh: 'Doctor or clinic name',
  needName: 'Please add a name or nickname.', needAge: 'Please choose your age band.',
  pinH: 'Set a 4-digit PIN', pinSub: 'This locks Sahchari on a shared phone. It is not a password.',
  pinAgain: 'Enter the PIN again', pinMismatch: 'The PINs don’t match. Try again.', del: 'Delete',
  pinOf: (n: number) => `${n} of 4 numbers entered`,
  capSignup: 'Continue with Google, or type your phone number.',
  capCode: 'We’ve sent you a code. Type the code.',
  capAbout: 'What should I call you? Then tap your age band.',
  capPin: 'Tap four numbers for your PIN. Please don’t say it aloud.',

  // Auth states
  authLoading: 'Signing you in…', authError: 'Sign-in didn’t work. Please try again.',
  sessionExpired: 'You were signed out for safety. Please sign in again.',
  demoSignIn: 'Use demo account (fictional data)', demoNote: 'Demo mode: no real account is created. Data stays in this browser.',
  authNotConfigured: 'Real sign-in isn’t set up in this version. Use the demo account to try Sahchari.',

  // Lock
  lockH: 'Enter your PIN', lockSub: 'Sahchari is locked on this phone.', lockWrong: 'That PIN didn’t match.',
  forgotPin: 'Forgot your PIN? Sign in again',

  // 3 Home
  histH: 'My medical history', histSub: 'Add old prescriptions and the medicines you take. They build your health history, so you can follow your treatment over time.',
  histCount: (n: number) => (n === 0 ? 'Nothing added yet' : n === 1 ? '1 record saved' : `${n} records saved`), histOngoing: 'Ongoing treatment', histCamera: 'Camera', histGallery: 'Gallery', seeAll: 'See all',
  lastVisitH: 'Latest doctor visit', lastVisitNone: 'No doctor visit yet. Tap to get ready for one.', lastVisitOpen: 'See the summary', lastVisitPending: 'Summary not ready yet. Tap to continue.',
  todoH: 'To do', todoNone: 'Nothing pending. Well done!', todoResume: 'Continue where you left off', todoRx: 'Add your prescription', todoSummary: 'Check your visit summary',
  todoRem: (n: number) => (n === 1 ? '1 reminder is due' : `${n} reminders are due`),
  hello: (n: string) => `Namaste, ${n}`, exploreBody: 'Your Body Has a Story',
  door1: 'Is this normal?', door2: 'I’m seeing a doctor',
  door1Sub: 'Check what’s usual', door2Sub: 'Get ready for your visit',
  resumeH: 'Pick up where you left off', resume: 'Continue',
  nextRem: 'Next reminder', noRem: 'No reminders yet', progressCard: 'My health progress',
  tileVisit: 'Last visit', tileVisitNone: 'Get ready', tileTodo: 'To do', tileTodoNone: 'All done', tileRem: 'Reminders', tileRemNone: 'None yet', tileProgress: 'My progress', tileRx: 'Add prescription', tileSummary: 'Visit summary', tileResume: 'Continue', tileDue: (n: number) => `${n} due`,
  directNav: 'Skip the scene: go straight to a door',
  capHome: 'Do you want to check if something is normal, or are you seeing a doctor? Say check, or doctor.',
  sceneHome: 'A small home with two doors. One opens to a garden path, the other to a path to a clinic.',

  // Stages
  stagesH: 'Your journey', stagesSub: 'Go to any step. You don’t have to go in order.', stageDone: 'Done', stageNow: 'You are here',

  // 4 Life stage
  lifeTitle: 'Life stage', lifeQ: 'Are you still getting periods?', lifeYes: 'Yes', lifeStopped: 'Stopped more than a year ago',
  ageQ: 'Your age', startCheck: 'Start the check', capLife: 'Are you still getting periods? Say yes, stopped, or not sure.',

  // 5 Check
  periodCheck: 'Period check', menoCheck: 'Menopause check', qOf: (a: number, b: number) => `Question ${a} of ${b}`,
  qPads: 'How full is the pad when you change it?', hPads: 'Tap a picture, or say its number.',
  pads: ['Light', 'Half', 'Almost full', 'Soaked through'],
  qChange: 'How often do you change your pad on heavy days?', change: ['Every 6+ hours', 'Every 3–4 hours', 'Every 1–2 hours', 'Every hour or less'],
  qDays: 'How many days do you bleed?', hDays: 'Tap the number of days.',
  qClots: 'Biggest clot size?', hClots: 'Compared with a coin.', clots: ['No clots', 'Smaller than a coin', 'About a coin', 'Bigger than a coin'],
  qPain: 'How bad is the pain?', hPain: 'Tap a face.', pain: ['None', 'A little', 'Some', 'A lot', 'Worst'],
  qMeno1: 'Any bleeding after 12 months without a period?', hMeno1: 'Even a small amount, or only once.',
  qMeno2: 'Hot flushes or night sweats that disturb your sleep?', hMeno2: 'Most nights, for the last month.',
  seeResult: 'See my result', picNote: 'Pictures still to be tested with women [TBD]',
  capQ: 'Tap your answer, or say it.', capMisheard: 'Let’s use the buttons. Please tap your answer.',
  demoRules: 'Demo rules only. Not clinically reviewed.',

  // 6 Result
  resultTitle: 'Your result', whereH: 'Where to go:', usualH: 'Within the usual range', worthH: 'Worth getting checked', urgentH: 'Please see a doctor soon',
  usualSigns: 'Your answers did not match any warning sign.', signsMatched: 'Signs that matched', weChecked: 'What we checked',
  whereWorth: 'a gynaecologist', whereUrgent: 'a gynaecologist or a district hospital',
  sourceUsual: 'Checked against: ICMR, Indian Menopause Society, NHS', sourceWorth: 'From: ICMR heavy menstrual bleeding workflow, NHS heavy periods', sourceUrgent: 'From: NHS, Indian Menopause Society, ICMR',
  sigChange: 'You change your pad every 1–2 hours or more often', sigSoaked: 'Your pad is soaked through', sigDays: 'Your period lasts more than 7 days',
  sigClots: 'Clots bigger than a coin', sigPain: 'Pain that stops your daily work', sigMeno: 'Bleeding after 12 months without a period',
  backHome: 'Back to Home', sendCard: 'Send a card to someone you trust', prepareVisit: 'Get ready for the visit',
  capUsual: 'Your answers are within the usual range. This is not a diagnosis.',
  capWorth: 'This is worth getting checked. It is not a diagnosis. Send a card to someone you trust?',
  capUrgent: 'Please see a doctor soon. This is not a diagnosis.',

  // 7 Share
  shareTitle: 'Share card', sendTo: 'Send to', who: ['Mother', 'Mother-in-law', 'Sister', 'Partner', 'Daughter or son', 'Friend'],
  cardLang: 'Card language', voiceNote: 'Add a voice note', recordNote: 'Record a voice note', stopNote: 'Stop', noteSaved: 'Voice note added',
  previewH: 'What will be shared', shareBtn: 'Share card', downloadBtn: 'Save card as a picture',
  cardTitleWorth: 'Worth getting checked by a doctor', cardTitleUrgent: 'Please see a doctor soon',
  cardIntro: (n: string) => `${n}’s answers match these warning signs from NHS (UK health service) guidelines:`,
  cardBody: 'Heavy or painful periods are common, but this level is not something to just live with. It can have treatable causes.',
  cardHelps: 'What helps: a visit to a doctor. A symptom summary is ready to show them.',
  cardFoot: 'Based on NHS guidance. This is not a diagnosis.',
  sharedH: (w: string) => `Card shared with your ${w}`, downloadedH: 'Card saved as a picture', copiedH: 'Card text copied',
  kText: 'Text size', textSizes: { m: 'Standard', l: 'Large', xl: 'Extra large' }, muteVoice: 'Mute voice assistant', unmuteVoice: 'Turn voice assistant on', voiceMutedToast: 'Voice assistant muted. Tap the speaker to turn it on.', voiceOnToast: 'Voice assistant is on.', kRead: 'Read screens aloud', kMic: 'Speak button', voiceH: 'Voice assistant', voiceSub: 'You decide when Sahchari speaks and listens. The microphone never turns on by itself.', onLbl: 'On', offLbl: 'Off', stopReading: 'Stop reading', shareFailed: 'The card could not be sent or saved here. Try again in your phone’s browser.', shareCancelled: 'Sharing was cancelled. Nothing was sent.',
  sharedBody: 'You chose where to send it. Sahchari can’t see whether it was opened.',
  toKit: 'Next: my visit kit', capShare: 'Who should get this card? Tap a name.',

  // 8 Visit kit
  kitTitle: 'Visit kit', oneSummary: 'ONE-PAGE SUMMARY', noCheck: 'No check yet. Add what’s bothering you below.',
  concernPh: 'What’s bothering you? (for example: heavy periods)', myQs: 'My questions for the doctor', addQ: 'Add a question', qPh: 'Type your question',
  visitDate: 'Visit date', saveVisit: 'Save my visit', visitSaved: 'Visit saved. A reminder is set.',
  capKit: 'Here is your summary. Add a question, or say save.',

  // 9 At the visit
  atVisitTitle: 'At the visit', forDoctor: 'FOR THE DOCTOR', startRec: 'Start recording', noRecBtn: 'Continue without recording',
  capVisit: 'Show this summary to your doctor. When you’re ready, say record.',

  // 10 Record
  recTitle: 'Record', askH: 'Has the doctor agreed to recording?', askSub: 'Please ask first. Nothing is recorded until you tap Yes.',
  consentBox: 'The doctor said yes to recording', recording: 'Recording', paused: 'Paused', pause: 'Pause', resumeRec: 'Resume', stop: 'Stop',
  savedTo: 'Saved to this visit, on your phone only.', recUnsupported: 'Recording isn’t supported in this browser. You can continue without recording.',
  noH: 'No problem.', noBody: 'We’ll skip recording. A few short questions will help you note what the doctor said.',
  capAsk: 'Has the doctor agreed to recording? Say yes, or no.', capRec: 'Recording. I’m not listening now. Tap Stop when you’re done.',
  preparing: 'Preparing your visit summary…',

  // 10 Transcript
  trTitle: 'What was said', play: 'Play the recording', doctor: 'Doctor', you: 'You', trCheck: 'Some words may be wrong. Please check them against the recording.',
  trSim: 'Simulated transcript: the conversation below is a made-up example. It does not come from your recording.',
  liveH: 'Live transcript', liveOn: 'Show live words', liveOff: 'Stop live words', liveEmpty: 'Words will appear here as people speak.',
  liveAskH: 'Show the words live?', liveAskBody: 'To show the words, your browser’s speech service turns the sound into text. It may send the sound to its own servers (for example Google). The recording itself stays on this phone. Ask the doctor first.',
  liveAgree: 'Yes, show live words', liveNo: 'Not now', liveNote: 'Words may have mistakes, and who is speaking is not marked.',
  liveFail: 'Live words can’t run here. Your recording is still being saved.', liveDenied: 'Live words need the microphone. Your recording is still being saved.',
  liveSaved: 'Live words from your visit', livePaused: 'Live words are paused.',
  backSummary: 'Back to my summary',
  turns: ['What brings you in today?', 'My periods are heavy. I change my pad every 1–2 hours.', 'Let’s do a blood test by Tuesday, 22 December.', 'Do I need any medicine?', 'Take one iron tablet a day, for 3 months.', 'When should I come back?', 'On Friday, 15 January. Come sooner if the bleeding gets heavier.'],

  // 11 After
  beforeLeaveH: 'Before you leave, ask the doctor', beforeLeaveSub: 'These questions from your list weren’t answered.',
  asked: 'Asked', saveForLater: 'Save for next visit', quickH: 'Quick check', quickSub: 'One thing wasn’t clear in the recording. Which is right?',
  quickQ: 'How long should you take the iron tablets?', quickOpts: ['3 months', '3 weeks', 'Not sure'],
  summaryH: 'Your visit summary', summarySub: 'Sahchari wrote this from the recording. Tap a line to fix it.',
  sCause: 'Cause', sMed: 'Medicine', sTests: 'Tests', sNext: 'Next visit', sWarn: 'Come back sooner if', sNoCause: 'The doctor did not say in this recording.',
  safety: 'Sahchari only writes down what the doctor said. It does not give medical advice.',
  rxTitle: 'Upload medical records', rxH: 'Add your prescription', rxSub: 'Take a photo of the prescription the doctor gave you, or choose one from your gallery. Sahchari reads it and adds it to your care plan.',
  rxGallery: 'Choose from gallery', rxPhotoAlt: 'Your prescription', rxChange: 'Choose a different photo', rxReadH: 'What Sahchari read', rxLine: 'Line',
  rxSimNote: 'Simulated reading: real reading of the photo is not set up yet. These are example lines. Please check each one against your prescription, correct it, or remove it.',
  rxVisit: 'Next visit', rxRemove: 'Remove', rxAddLine: 'Add a line', rxMakePlan: 'Make my care plan', rxLater: 'I don’t have it now',
  rxPrivate: 'The photo is saved in My records, on this phone only.', rxAdded: 'Added to your care plan', rxEvent: 'Prescription added',
  nextRx: 'Next: add my prescription',
  capRx: 'Take a photo of your prescription, or choose one from your gallery.', capRxCheck: 'Please check each line. Change anything that is wrong, then make your care plan.',
  seePlan: 'See my plan', seeTranscript: 'See full transcript', summarySaved: 'Summary saved',
  noRecTitle: 'After the visit', noRecSub: 'About 60 seconds · 5 questions',
  nq: ['Did the doctor say what is causing it?', 'Did the doctor give you any medicine?', 'Do you need any tests?', 'When is your next visit?', 'Did the doctor say when to come back sooner?'],
  notePh: 'Add a note (optional)', answersSaved: 'Answers saved',
  capBefore: 'Before you leave, ask the doctor these questions.', capQuick: 'Which is right? Tap your answer.', capSummary: 'Here is your visit summary. Tap a line to fix it.',

  // 12 Plan
  planTitle: 'My plan', planTests: 'Tests', planMeds: 'Medicines', planVisits: 'Follow-up visits', addItem: 'Add to plan', itemPh: 'What is it?', whenPh: 'When?',
  reminderOn: 'Reminder on', reminderOff: 'Reminder off', planEmpty: 'Nothing in your plan yet. Add a test, medicine or visit.',
  toReminders: 'See my reminders', addDoc: 'Add a document', capPlan: 'Here is your plan. Reminders are set for each date.',

  // 13 Reminders
  remTitle: 'Reminders', due: 'Due', snoozed: 'Snoozed', doneLbl: 'Done', snooze: 'Snooze 1 hour', markDone: 'Done',
  notifyAsk: 'Allow notifications so reminders can pop up while Sahchari is open.', notifyBtn: 'Allow notifications',
  notifyLimit: 'In this prototype, reminders pop up only while Sahchari is open in the browser.',
  toProgress: 'See my progress', remEmpty: 'No reminders yet. Add items to your plan to get reminders.',

  // 14 Progress
  progTitle: 'My health progress', month: 'Month', quarter: 'Quarter', timeline: 'Timeline', milestones: 'Milestones',
  progEmpty: 'Your progress will show after your first check or visit.', allDone: 'All steps done', gardenAlt: 'Your garden grows a little with each step you complete.',

  // Milestones
  m_first: 'You took the first step', m_understand: 'You understand your concerns better', m_prepared: 'You are prepared for your appointment',
  m_plan: 'Your care plan is ready', m_visit: 'You have completed your visit journey',
  milestoneNew: 'New milestone',

  // 15 Complete
  completeH: 'Your plan is done.', shareSummary: 'Share my visit summary', capComplete: 'Your plan is done. Would you like to share your visit summary?',

  // 16 Document
  docTitle: 'Add a document', takePhoto: 'Take a photo', upload: 'Upload a file', docPreview: 'Your document',
  readH: 'Items read from your photo', pleaseCheck: 'Please check each item. Sahchari only reads; it does not explain results.',
  extractSim: 'Simulated reading: real document reading is not set up. These are example values; please correct them.',
  kDate: 'Date', kDoc: 'Doctor or hospital', kMed: 'Medicine', kTest: 'Test', saveRecords: 'Save to my records', docSaved: 'Saved to your records',
  myRecords: 'My records', recordsEmpty: 'No documents saved yet.',

  // 17 Profile
  profileTitle: 'My profile', signedWith: 'Signed in with', kName: 'Name', kAge: 'Age band', kDocs: 'Doctors', kLang: 'Language', kVoice: 'Voice',
  voiceOnV: 'On', voiceOffV: 'Tap only', changePin: 'Change my PIN', signOut: 'Sign out', saveChanges: 'Save changes', saved: 'Saved',
  kSub: 'Subscription', trial: 'Free trial', monthly: 'Monthly plan', yearly: 'Yearly plan', subscribed: 'Subscribed',
  endsOn: 'Ends', expires: 'Expires', daysLeft: (n: number) => `${n} days left`,
  choosePlan: 'Choose a plan', planPriceNote: 'Prices and renewal are not decided yet. No payment is taken in this prototype.',
  selectPlan: 'Choose this plan (test only)', planSwitched: 'Plan changed for testing. No payment was taken.',
  anaTitle: 'Help us improve Sahchari?', anaBody: 'Share which screens you open, so we can see where people get stuck. We never send your answers, notes, recordings, photos or name.', anaChange: 'You can change this any time in My profile.', anaYes: 'Yes, share usage', anaNo: 'No, thanks', anaRow: 'Share anonymous usage', anaOnToast: 'Thank you. Usage sharing is on.', anaOffToast: 'Usage sharing is off. Nothing more will be sent.',
  signOutH: 'Sign out of Sahchari?', signOutBody: 'Your health records stay on this phone, locked. To come back, sign in with the same account.',
  yesSignOut: 'Yes, sign out', staySignedIn: 'Stay signed in',
  testing: 'Testing tools', resetDemo: 'Reset demo data', resetConfirm: 'This deletes all Sahchari data in this browser for this account. Continue?',
  loadScenario: 'Load a test scenario',

  // 18 Sign in
  signInTitle: 'Sign in', signInH: 'Welcome back', newHere: 'New here? Sign up', welcomeBack: (n: string) => `Welcome back, ${n}`,
}

type Strings = typeof en

const hi: Strings = {
  appName: 'सहचरी',
  draftHindi: 'हिंदी ड्राफ़्ट',
  demoBadge: 'डेमो · काल्पनिक जानकारी',
  simulated: 'नकली उदाहरण · सिर्फ़ दिखाने के लिए',
  example: 'उदाहरण',
  notDx: 'यह निदान नहीं है।',
  promise: 'आपके सेहत के रिकॉर्ड इसी फ़ोन में रहते हैं।',
  next: 'आगे', back: 'पीछे', close: 'बंद करें', save: 'सेव करें', cancel: 'रद्द करें', edit: 'बदलें', done: 'हो गया',
  yes: 'हाँ', no: 'नहीं', notSure: 'पता नहीं', skip: 'अभी नहीं', remove: 'हटाएँ', add: 'जोड़ें',
  skipAnim: 'एनिमेशन छोड़ें',

  tabHome: 'होम', tabSpeak: 'बोलें', tabProgress: 'मेरी प्रगति', tabStages: 'चरण', tabProfile: 'मेरी प्रोफ़ाइल',

  listening: 'सुन रही हूँ…', heard: 'मैंने सुना', voiceUnsupported: 'इस ब्राउज़र में बोलकर जवाब देना उपलब्ध नहीं है। कृपया टैप करें।',
  voicePrivacy: 'आपका ब्राउज़र आवाज़ को लिखे शब्दों में बदलता है। कुछ ब्राउज़र इसके लिए आवाज़ अपने सर्वर पर भेजते हैं।', voicePrivacyViewer: 'Claude के अंदर, Claude की अपनी सेवा आपकी आवाज़ को शब्दों में बदलती है। सहचरी को सिर्फ़ शब्द मिलते हैं, आवाज़ नहीं।',
  micDenied: 'माइक्रोफ़ोन की अनुमति नहीं मिली। आप टैप कर सकती हैं, या ब्राउज़र सेटिंग में माइक्रोफ़ोन चालू करें।',
  hearIt: 'सुनें',

  chooseLang: 'अपनी भाषा चुनें', speakerHint: 'हर विकल्प सुनने के लिए स्पीकर पर टैप करें।',
  talkOrTap: 'बोलें या टैप करें?', voiceOn: 'आवाज़ चालू', voiceOff: 'सिर्फ़ टैप',
  greeting: 'नमस्ते, मैं सहचरी हूँ। आपसे मिलकर ख़ुशी हुई। आइए, साथ मिलकर आपकी सेहत का ध्यान रखें।',
  start: 'शुरू करें', haveAccount: 'मेरा पहले से खाता है। साइन इन करें',
  capChoose: 'अपनी भाषा चुनें। इंग्लिश या हिंदी?',
  capTalk: 'क्या मैं हमेशा बोलकर आपका साथ दूँ? तो ‘आवाज़ चालू’ चुनें। सिर्फ़ टैप से चलाना हो, तो ‘सिर्फ़ टैप’ चुनें।',

  signUp: 'साइन अप', signUpH: 'अपना खाता बनाएँ',
  google: 'Google से आगे बढ़ें', orUse: 'या अपना ईमेल या फ़ोन इस्तेमाल करें',
  orPhone: 'या अपना फ़ोन नंबर इस्तेमाल करें', phoneLbl: 'फ़ोन नंबर (+91)', phonePh: '98765 43210',
  badPhone: 'कृपया 10 अंकों का मोबाइल नंबर डालें।',
  demoAuthNote: 'डेमो: Google और फ़ोन से साइन इन सिर्फ़ झलक है और डेमो खाता खोलता है। टेस्ट कोड 123456 है। कोई SMS नहीं भेजा जाता।',
  demoCodeHint: 'डेमो: 123456 टाइप करें। कोई SMS नहीं भेजा गया।',
  bioH: 'फ़िंगरप्रिंट या चेहरे से खोलें?', bioSub: 'अगली बार सहचरी को फ़िंगरप्रिंट या चेहरे से खोलें। आपका PIN भी हमेशा काम करेगा। आपका फ़िंगरप्रिंट इसी फ़ोन में रहता है; सहचरी उसे कभी नहीं देखती।',
  bioOn: 'चालू करें', bioLater: 'अभी नहीं', bioFail: 'यह काम नहीं किया। फिर कोशिश करें, या PIN इस्तेमाल करें।', bioUnlock: 'फ़िंगरप्रिंट या चेहरे से खोलें',
  kInstall: 'सहचरी को होम स्क्रीन पर जोड़ें', installAdd: 'जोड़ें', installedToast: 'सहचरी अब आपकी होम स्क्रीन पर है।',
  kBio: 'फ़िंगरप्रिंट या चेहरे से खोलना', bioOnToast: 'फ़िंगरप्रिंट या चेहरे से खोलना चालू है।', bioOffToast: 'फ़िंगरप्रिंट या चेहरे से खोलना बंद है।',
  bioPretend: 'डेमो: यह नकली जाँच है। असली फ़ोन पर, फ़ोन ख़ुद आपका फ़िंगरप्रिंट या चेहरा जाँचता है।',
  capBio: 'क्या आप फ़िंगरप्रिंट या चेहरे से खोलना चाहेंगी? आपका PIN भी हमेशा काम करेगा।',
  emailOrPhone: 'ईमेल या फ़ोन नंबर', emailPh: 'you@example.com या 98765 43210',
  age18: 'मेरी उम्र 18 साल या उससे ज़्यादा है', under18: 'सहचरी 18 साल और उससे बड़ी महिलाओं के लिए है।',
  sendCode: 'कोड भेजें', phoneOff: 'SMS से कोड जल्द आ रहा है। अभी के लिए Google इस्तेमाल करें।',
  badContact: 'कृपया सही ईमेल या 10 अंकों का फ़ोन नंबर डालें।',
  codeH: 'कोड डालें', codeSentTo: 'हमने कोड भेजा है', wrongCode: 'कोड मेल नहीं खाया। फिर से कोशिश करें, या दोबारा भेजें।',
  resend: 'कोड दोबारा भेजें', checkCode: 'कोड जाँचें', codeResent: 'नया कोड भेजा जा रहा है।',
  aboutH: 'आपके बारे में', aboutSub: 'नाम और उम्र ज़रूरी हैं। डॉक्टर वैकल्पिक हैं।',
  name: 'आपका नाम या घर का नाम', ageBand: 'उम्र', doctors: 'आपके डॉक्टर (वैकल्पिक)', doctorsPh: 'डॉक्टर या क्लिनिक का नाम',
  needName: 'कृपया नाम या घर का नाम लिखें।', needAge: 'कृपया अपनी उम्र चुनें।',
  pinH: '4 अंकों का PIN बनाएँ', pinSub: 'यह शेयर किए गए फ़ोन पर सहचरी को लॉक करता है। यह पासवर्ड नहीं है।',
  pinAgain: 'PIN फिर से डालें', pinMismatch: 'PIN मेल नहीं खाए। फिर से कोशिश करें।', del: 'मिटाएँ',
  pinOf: (n: number) => `4 में से ${n} अंक डाले गए`,
  capSignup: 'Google से आगे बढ़ें, या अपना फ़ोन नंबर लिखें।',
  capCode: 'हमने आपको कोड भेजा है। कोड लिखें।',
  capAbout: 'मैं आपको किस नाम से बुलाऊँ? फिर अपनी उम्र चुनें।',
  capPin: 'PIN के लिए चार अंक टैप करें। कृपया इसे ज़ोर से न बोलें।',

  authLoading: 'साइन इन हो रहा है…', authError: 'साइन इन नहीं हो पाया। कृपया फिर से कोशिश करें।',
  sessionExpired: 'सुरक्षा के लिए आपको साइन आउट कर दिया गया। कृपया फिर से साइन इन करें।',
  demoSignIn: 'डेमो खाता इस्तेमाल करें (काल्पनिक जानकारी)', demoNote: 'डेमो मोड: कोई असली खाता नहीं बनता। जानकारी इसी ब्राउज़र में रहती है।',
  authNotConfigured: 'इस वर्ज़न में असली साइन इन चालू नहीं है। सहचरी आज़माने के लिए डेमो खाता इस्तेमाल करें।',

  lockH: 'अपना PIN डालें', lockSub: 'इस फ़ोन पर सहचरी लॉक है।', lockWrong: 'PIN मेल नहीं खाया।',
  forgotPin: 'PIN भूल गईं? फिर से साइन इन करें',

  histH: 'मेरा मेडिकल इतिहास', histSub: 'पुराने पर्चे और जो दवाएँ आप ले रही हैं, उन्हें जोड़ें। इनसे आपका सेहत का इतिहास बनता है, ताकि आप समय के साथ अपना इलाज देख सकें।',
  histCount: (n: number) => (n === 0 ? 'अभी कुछ नहीं जोड़ा' : `${n} रिकॉर्ड सेव हैं`), histOngoing: 'चल रहा इलाज', histCamera: 'कैमरा', histGallery: 'गैलरी', seeAll: 'सब देखें',
  lastVisitH: 'डॉक्टर से पिछली मुलाक़ात', lastVisitNone: 'अभी कोई मुलाक़ात नहीं। तैयारी के लिए टैप करें।', lastVisitOpen: 'सार देखें', lastVisitPending: 'सार अभी तैयार नहीं। जारी रखने के लिए टैप करें।',
  todoH: 'करने के काम', todoNone: 'कुछ बाक़ी नहीं। शाबाश!', todoResume: 'जहाँ छोड़ा था, वहीं से जारी रखें', todoRx: 'अपना पर्चा जोड़ें', todoSummary: 'अपनी मुलाक़ात का सार देखें',
  todoRem: (n: number) => (n === 1 ? '1 रिमाइंडर बाक़ी है' : `${n} रिमाइंडर बाक़ी हैं`),
  hello: (n: string) => `नमस्ते, ${n}`, exploreBody: 'आपके शरीर की एक कहानी है',
  door1: 'क्या यह सामान्य है?', door2: 'मैं डॉक्टर को दिखा रही हूँ',
  door1Sub: 'जानें क्या सामान्य है', door2Sub: 'डॉक्टर से मिलने की तैयारी',
  resumeH: 'जहाँ छोड़ा था, वहीं से शुरू करें', resume: 'जारी रखें',
  nextRem: 'अगला रिमाइंडर', noRem: 'अभी कोई रिमाइंडर नहीं', progressCard: 'मेरी सेहत की प्रगति',
  tileVisit: 'पिछली मुलाक़ात', tileVisitNone: 'तैयारी करें', tileTodo: 'करने के काम', tileTodoNone: 'सब हो गया', tileRem: 'रिमाइंडर', tileRemNone: 'अभी नहीं', tileProgress: 'मेरी प्रगति', tileRx: 'पर्चा जोड़ें', tileSummary: 'मुलाक़ात का सार', tileResume: 'जारी रखें', tileDue: (n: number) => `${n} बाक़ी`,
  directNav: 'दृश्य छोड़ें: सीधे दरवाज़े पर जाएँ',
  capHome: 'क्या आप जाँचना चाहती हैं कि कुछ सामान्य है या नहीं, या आप डॉक्टर को दिखा रही हैं? जाँच बोलें, या डॉक्टर।',
  sceneHome: 'दो दरवाज़ों वाला छोटा घर। एक बग़ीचे के रास्ते पर खुलता है, दूसरा क्लिनिक के रास्ते पर।',

  stagesH: 'आपकी यात्रा', stagesSub: 'किसी भी चरण पर जाएँ। क्रम से जाना ज़रूरी नहीं।', stageDone: 'पूरा', stageNow: 'आप यहाँ हैं',

  lifeTitle: 'जीवन का चरण', lifeQ: 'क्या आपको अभी भी पीरियड आते हैं?', lifeYes: 'हाँ', lifeStopped: 'एक साल से ज़्यादा पहले बंद हो गए',
  ageQ: 'आपकी उम्र', startCheck: 'जाँच शुरू करें', capLife: 'क्या आपको अभी भी पीरियड आते हैं? हाँ, बंद, या पता नहीं बोलें।',

  periodCheck: 'पीरियड जाँच', menoCheck: 'मेनोपॉज़ जाँच', qOf: (a: number, b: number) => `${b} में से सवाल ${a}`,
  qPads: 'बदलते समय पैड कितना भरा होता है?', hPads: 'तस्वीर पर टैप करें, या उसका नंबर बोलें।',
  pads: ['हल्का', 'आधा', 'लगभग पूरा', 'पूरा भीगा हुआ'],
  qChange: 'ज़्यादा ख़ून वाले दिनों में आप पैड कितनी बार बदलती हैं?', change: ['हर 6+ घंटे', 'हर 3–4 घंटे', 'हर 1–2 घंटे', 'हर घंटे या उससे जल्दी'],
  qDays: 'आपको कितने दिन ख़ून आता है?', hDays: 'दिनों की संख्या पर टैप करें।',
  qClots: 'सबसे बड़ा थक्का कितना बड़ा?', hClots: 'सिक्के से तुलना करें।', clots: ['कोई थक्का नहीं', 'सिक्के से छोटा', 'लगभग सिक्के जितना', 'सिक्के से बड़ा'],
  qPain: 'दर्द कितना है?', hPain: 'एक चेहरे पर टैप करें।', pain: ['बिल्कुल नहीं', 'थोड़ा', 'कुछ', 'बहुत', 'सबसे ज़्यादा'],
  qMeno1: 'क्या 12 महीने पीरियड न आने के बाद ख़ून आया है?', hMeno1: 'थोड़ा सा भी, या सिर्फ़ एक बार।',
  qMeno2: 'क्या गर्मी लगना या रात में पसीना आपकी नींद ख़राब करता है?', hMeno2: 'पिछले महीने ज़्यादातर रातों में।',
  seeResult: 'मेरा नतीजा देखें', picNote: 'तस्वीरों को महिलाओं के साथ जाँचना बाकी है [TBD]',
  capQ: 'अपना जवाब टैप करें, या बोलें।', capMisheard: 'चलिए बटन इस्तेमाल करते हैं। कृपया अपना जवाब टैप करें।',
  demoRules: 'सिर्फ़ डेमो नियम। डॉक्टर से जाँचे नहीं गए।',

  resultTitle: 'आपका नतीजा', whereH: 'कहाँ जाएँ:', usualH: 'सामान्य सीमा में', worthH: 'जाँच करवाना ठीक रहेगा', urgentH: 'कृपया जल्दी डॉक्टर को दिखाएँ',
  usualSigns: 'आपके जवाब किसी चेतावनी संकेत से मेल नहीं खाए।', signsMatched: 'मेल खाने वाले संकेत', weChecked: 'हमने क्या जाँचा',
  whereWorth: 'स्त्री रोग विशेषज्ञ', whereUrgent: 'स्त्री रोग विशेषज्ञ या ज़िला अस्पताल',
  sourceUsual: 'इनसे जाँचा गया: ICMR, इंडियन मेनोपॉज़ सोसाइटी, NHS', sourceWorth: 'स्रोत: ICMR भारी पीरियड वर्कफ़्लो, NHS भारी पीरियड', sourceUrgent: 'स्रोत: NHS, इंडियन मेनोपॉज़ सोसाइटी, ICMR',
  sigChange: 'आप हर 1–2 घंटे या उससे जल्दी पैड बदलती हैं', sigSoaked: 'आपका पैड पूरा भीग जाता है', sigDays: 'आपका पीरियड 7 दिन से ज़्यादा चलता है',
  sigClots: 'सिक्के से बड़े थक्के', sigPain: 'दर्द जो रोज़ का काम रोक देता है', sigMeno: '12 महीने पीरियड न आने के बाद ख़ून आना',
  backHome: 'होम पर वापस', sendCard: 'किसी भरोसेमंद को कार्ड भेजें', prepareVisit: 'डॉक्टर से मिलने की तैयारी',
  capUsual: 'आपके जवाब सामान्य सीमा में हैं। यह निदान नहीं है।',
  capWorth: 'जाँच करवाना ठीक रहेगा। यह निदान नहीं है। किसी भरोसेमंद को कार्ड भेजें?',
  capUrgent: 'कृपया जल्दी डॉक्टर को दिखाएँ। यह निदान नहीं है।',

  shareTitle: 'कार्ड भेजें', sendTo: 'किसे भेजें', who: ['माँ', 'सास', 'बहन', 'पति / साथी', 'बेटी या बेटा', 'सहेली'],
  cardLang: 'कार्ड की भाषा', voiceNote: 'वॉइस नोट जोड़ें', recordNote: 'वॉइस नोट रिकॉर्ड करें', stopNote: 'रोकें', noteSaved: 'वॉइस नोट जुड़ गया',
  previewH: 'क्या भेजा जाएगा', shareBtn: 'कार्ड भेजें', downloadBtn: 'कार्ड को तस्वीर के रूप में सेव करें',
  cardTitleWorth: 'डॉक्टर से जाँच करवाना ठीक रहेगा', cardTitleUrgent: 'कृपया जल्दी डॉक्टर को दिखाएँ',
  cardIntro: (n: string) => `${n} के जवाब NHS (ब्रिटेन की स्वास्थ्य सेवा) के इन चेतावनी संकेतों से मेल खाते हैं:`,
  cardBody: 'भारी या दर्द वाले पीरियड आम हैं, पर इस हद तक इन्हें सहते रहना ठीक नहीं। इनके इलाज योग्य कारण हो सकते हैं।',
  cardHelps: 'क्या मदद करेगा: डॉक्टर से मिलना। दिखाने के लिए लक्षणों का सार तैयार है।',
  cardFoot: 'NHS की सलाह पर आधारित। यह निदान नहीं है।',
  sharedH: (w: string) => `कार्ड आपकी ${w} के साथ शेयर किया गया`, downloadedH: 'कार्ड तस्वीर के रूप में सेव हुआ', copiedH: 'कार्ड का टेक्स्ट कॉपी हुआ',
  kText: 'अक्षरों का आकार', textSizes: { m: 'सामान्य', l: 'बड़ा', xl: 'बहुत बड़ा' }, muteVoice: 'आवाज़ सहायक बंद करें', unmuteVoice: 'आवाज़ सहायक चालू करें', voiceMutedToast: 'आवाज़ सहायक बंद है। चालू करने के लिए स्पीकर पर टैप करें।', voiceOnToast: 'आवाज़ सहायक चालू है।', kRead: 'स्क्रीन पढ़कर सुनाएँ', kMic: 'बोलें बटन', voiceH: 'आवाज़ सहायक', voiceSub: 'आप तय करें कि सहचरी कब बोले और कब सुने। माइक अपने-आप कभी चालू नहीं होता।', onLbl: 'चालू', offLbl: 'बंद', stopReading: 'पढ़ना रोकें', shareFailed: 'कार्ड यहाँ से भेजा या सेव नहीं हो सका। फ़ोन के ब्राउज़र में खोलकर फिर से कोशिश करें।', shareCancelled: 'शेयर रद्द हुआ। कुछ नहीं भेजा गया।',
  sharedBody: 'आपने चुना कि कहाँ भेजना है। सहचरी नहीं देख सकती कि कार्ड खोला गया या नहीं।',
  toKit: 'आगे: मेरी विज़िट किट', capShare: 'यह कार्ड किसे मिले? एक नाम पर टैप करें।',

  kitTitle: 'विज़िट किट', oneSummary: 'एक पेज का सार', noCheck: 'अभी कोई जाँच नहीं। नीचे लिखें कि क्या परेशान कर रहा है।',
  concernPh: 'क्या परेशान कर रहा है? (जैसे: भारी पीरियड)', myQs: 'डॉक्टर से मेरे सवाल', addQ: 'सवाल जोड़ें', qPh: 'अपना सवाल लिखें',
  visitDate: 'विज़िट की तारीख़', saveVisit: 'मेरी विज़िट सेव करें', visitSaved: 'विज़िट सेव हुई। रिमाइंडर लग गया।',
  capKit: 'यह आपका सार है। सवाल जोड़ें, या सेव बोलें।',

  atVisitTitle: 'विज़िट के समय', forDoctor: 'डॉक्टर के लिए', startRec: 'रिकॉर्डिंग शुरू करें', noRecBtn: 'बिना रिकॉर्डिंग के आगे बढ़ें',
  capVisit: 'यह सार अपने डॉक्टर को दिखाएँ। तैयार हों तो रिकॉर्ड बोलें।',

  recTitle: 'रिकॉर्ड', askH: 'क्या डॉक्टर रिकॉर्डिंग के लिए मान गए हैं?', askSub: 'कृपया पहले पूछें। हाँ टैप करने तक कुछ रिकॉर्ड नहीं होगा।',
  consentBox: 'डॉक्टर ने रिकॉर्डिंग के लिए हाँ कहा', recording: 'रिकॉर्डिंग', paused: 'रुकी हुई', pause: 'रोकें', resumeRec: 'फिर शुरू करें', stop: 'बंद करें',
  savedTo: 'इस विज़िट में सेव, सिर्फ़ आपके फ़ोन पर।', recUnsupported: 'इस ब्राउज़र में रिकॉर्डिंग नहीं हो सकती। आप बिना रिकॉर्डिंग के आगे बढ़ सकती हैं।',
  noH: 'कोई बात नहीं।', noBody: 'हम रिकॉर्डिंग छोड़ देंगे। कुछ छोटे सवाल डॉक्टर की बात लिखने में मदद करेंगे।',
  capAsk: 'क्या डॉक्टर रिकॉर्डिंग के लिए मान गए हैं? हाँ या नहीं बोलें।', capRec: 'रिकॉर्डिंग हो रही है। मैं अभी नहीं सुन रही। हो जाए तो बंद करें टैप करें।',
  preparing: 'आपकी विज़िट का सार तैयार हो रहा है…',

  trTitle: 'क्या बात हुई', play: 'रिकॉर्डिंग चलाएँ', doctor: 'डॉक्टर', you: 'आप', trCheck: 'कुछ शब्द ग़लत हो सकते हैं। कृपया रिकॉर्डिंग से मिलाकर देखें।',
  trSim: 'नकली ट्रांसक्रिप्ट: नीचे की बातचीत एक बनाया हुआ उदाहरण है। यह आपकी रिकॉर्डिंग से नहीं है।',
  liveH: 'लाइव ट्रांसक्रिप्ट', liveOn: 'बोले गए शब्द दिखाएँ', liveOff: 'शब्द दिखाना बंद करें', liveEmpty: 'लोग जो बोलेंगे, वह यहाँ लिखा आएगा।',
  liveAskH: 'शब्द साथ-साथ दिखाएँ?', liveAskBody: 'शब्द दिखाने के लिए आपके ब्राउज़र की बोली सेवा आवाज़ को लिखाई में बदलती है। वह आवाज़ अपने सर्वर (जैसे Google) पर भेज सकती है। रिकॉर्डिंग इसी फ़ोन पर रहती है। पहले डॉक्टर से पूछ लें।',
  liveAgree: 'हाँ, शब्द दिखाएँ', liveNo: 'अभी नहीं', liveNote: 'शब्दों में गलती हो सकती है, और कौन बोल रहा है यह नहीं दिखता।',
  liveFail: 'यहाँ शब्द साथ-साथ नहीं दिख सकते। आपकी रिकॉर्डिंग फिर भी सेव हो रही है।', liveDenied: 'शब्द दिखाने के लिए माइक चाहिए। आपकी रिकॉर्डिंग फिर भी सेव हो रही है।',
  liveSaved: 'आपकी मुलाक़ात के बोले गए शब्द', livePaused: 'शब्द दिखाना रुका है।',
  backSummary: 'मेरे सार पर वापस',
  turns: ['आज आप किस वजह से आई हैं?', 'मेरे पीरियड बहुत भारी हैं। मैं हर 1–2 घंटे में पैड बदलती हूँ।', 'मंगलवार, 22 दिसंबर तक ख़ून की जाँच करवा लें।', 'क्या मुझे कोई दवा लेनी है?', 'रोज़ एक आयरन की गोली, 3 महीने तक।', 'मुझे दोबारा कब आना है?', 'शुक्रवार, 15 जनवरी को। अगर ख़ून ज़्यादा हो तो पहले आ जाएँ।'],

  beforeLeaveH: 'जाने से पहले डॉक्टर से पूछें', beforeLeaveSub: 'आपकी सूची के इन सवालों का जवाब नहीं मिला।',
  asked: 'पूछ लिया', saveForLater: 'अगली विज़िट के लिए रखें', quickH: 'छोटी जाँच', quickSub: 'रिकॉर्डिंग में एक बात साफ़ नहीं थी। क्या सही है?',
  quickQ: 'आयरन की गोलियाँ कितने समय तक लेनी हैं?', quickOpts: ['3 महीने', '3 हफ़्ते', 'पता नहीं'],
  summaryH: 'आपकी विज़िट का सार', summarySub: 'सहचरी ने यह रिकॉर्डिंग से लिखा है। ठीक करने के लिए लाइन पर टैप करें।',
  sCause: 'कारण', sMed: 'दवा', sTests: 'जाँच', sNext: 'अगली विज़िट', sWarn: 'पहले आएँ अगर', sNoCause: 'इस रिकॉर्डिंग में डॉक्टर ने नहीं बताया।',
  safety: 'सहचरी सिर्फ़ वही लिखती है जो डॉक्टर ने कहा। यह मेडिकल सलाह नहीं देती।',
  rxTitle: 'मेडिकल रिकॉर्ड अपलोड करें', rxH: 'अपना पर्चा जोड़ें', rxSub: 'डॉक्टर के दिए पर्चे की फ़ोटो लें, या गैलरी से चुनें। सहचरी उसे पढ़कर आपकी देखभाल योजना में जोड़ती है।',
  rxGallery: 'गैलरी से चुनें', rxPhotoAlt: 'आपका पर्चा', rxChange: 'दूसरी फ़ोटो चुनें', rxReadH: 'सहचरी ने क्या पढ़ा', rxLine: 'पंक्ति',
  rxSimNote: 'नकली पढ़ाई: फ़ोटो को असल में पढ़ना अभी चालू नहीं है। ये उदाहरण पंक्तियाँ हैं। हर पंक्ति को अपने पर्चे से मिलाएँ, ठीक करें, या हटा दें।',
  rxVisit: 'अगली विज़िट', rxRemove: 'हटाएँ', rxAddLine: 'पंक्ति जोड़ें', rxMakePlan: 'मेरी देखभाल योजना बनाएँ', rxLater: 'अभी मेरे पास नहीं है',
  rxPrivate: 'फ़ोटो ‘मेरे रिकॉर्ड’ में, सिर्फ़ इसी फ़ोन पर सेव होती है।', rxAdded: 'आपकी देखभाल योजना में जुड़ गया', rxEvent: 'पर्चा जोड़ा',
  nextRx: 'आगे: मेरा पर्चा जोड़ें',
  capRx: 'अपने पर्चे की फ़ोटो लें, या गैलरी से चुनें।', capRxCheck: 'हर पंक्ति जाँच लें। जो गलत हो उसे बदलें, फिर अपनी देखभाल योजना बनाएँ।',
  seePlan: 'मेरी योजना देखें', seeTranscript: 'पूरी बातचीत देखें', summarySaved: 'सार सेव हुआ',
  noRecTitle: 'विज़िट के बाद', noRecSub: 'लगभग 60 सेकंड · 5 सवाल',
  nq: ['क्या डॉक्टर ने बताया कि इसकी वजह क्या है?', 'क्या डॉक्टर ने कोई दवा दी?', 'क्या कोई जाँच करवानी है?', 'अगली विज़िट कब है?', 'क्या डॉक्टर ने बताया कि कब पहले आना है?'],
  notePh: 'नोट जोड़ें (वैकल्पिक)', answersSaved: 'जवाब सेव हुए',
  capBefore: 'जाने से पहले डॉक्टर से ये सवाल पूछें।', capQuick: 'क्या सही है? अपना जवाब टैप करें।', capSummary: 'यह आपकी विज़िट का सार है। ठीक करने के लिए लाइन पर टैप करें।',

  planTitle: 'मेरी योजना', planTests: 'जाँच', planMeds: 'दवाएँ', planVisits: 'अगली विज़िट', addItem: 'योजना में जोड़ें', itemPh: 'यह क्या है?', whenPh: 'कब?',
  reminderOn: 'रिमाइंडर चालू', reminderOff: 'रिमाइंडर बंद', planEmpty: 'आपकी योजना में अभी कुछ नहीं। जाँच, दवा या विज़िट जोड़ें।',
  toReminders: 'मेरे रिमाइंडर देखें', addDoc: 'दस्तावेज़ जोड़ें', capPlan: 'यह आपकी योजना है। हर तारीख़ के लिए रिमाइंडर लगे हैं।',

  remTitle: 'रिमाइंडर', due: 'बाकी', snoozed: 'बाद में', doneLbl: 'हो गया', snooze: '1 घंटे बाद याद दिलाएँ', markDone: 'हो गया',
  notifyAsk: 'सूचनाएँ चालू करें ताकि सहचरी खुली होने पर रिमाइंडर दिखें।', notifyBtn: 'सूचनाएँ चालू करें',
  notifyLimit: 'इस प्रोटोटाइप में रिमाइंडर सिर्फ़ तब दिखते हैं जब सहचरी ब्राउज़र में खुली हो।',
  toProgress: 'मेरी प्रगति देखें', remEmpty: 'अभी कोई रिमाइंडर नहीं। रिमाइंडर के लिए योजना में चीज़ें जोड़ें।',

  progTitle: 'मेरी सेहत की प्रगति', month: 'महीना', quarter: 'तिमाही', timeline: 'टाइमलाइन', milestones: 'उपलब्धियाँ',
  progEmpty: 'पहली जाँच या विज़िट के बाद आपकी प्रगति यहाँ दिखेगी।', allDone: 'सभी चरण पूरे', gardenAlt: 'हर पूरे चरण के साथ आपका बग़ीचा थोड़ा बढ़ता है।',

  m_first: 'आपने पहला क़दम उठाया', m_understand: 'आप अपनी परेशानी बेहतर समझती हैं', m_prepared: 'आप डॉक्टर से मिलने के लिए तैयार हैं',
  m_plan: 'आपकी देखभाल योजना तैयार है', m_visit: 'आपने अपनी विज़िट की यात्रा पूरी की',
  milestoneNew: 'नई उपलब्धि',

  completeH: 'आपकी योजना पूरी हुई।', shareSummary: 'विज़िट का सार शेयर करें', capComplete: 'आपकी योजना पूरी हुई। क्या आप विज़िट का सार शेयर करना चाहेंगी?',

  docTitle: 'दस्तावेज़ जोड़ें', takePhoto: 'फ़ोटो लें', upload: 'फ़ाइल अपलोड करें', docPreview: 'आपका दस्तावेज़',
  readH: 'आपकी फ़ोटो से पढ़ी गई बातें', pleaseCheck: 'कृपया हर बात जाँचें। सहचरी सिर्फ़ पढ़ती है; नतीजे नहीं समझाती।',
  extractSim: 'नकली पढ़ाई: असली दस्तावेज़ पढ़ना चालू नहीं है। ये उदाहरण हैं; कृपया इन्हें ठीक करें।',
  kDate: 'तारीख़', kDoc: 'डॉक्टर या अस्पताल', kMed: 'दवा', kTest: 'जाँच', saveRecords: 'मेरे रिकॉर्ड में सेव करें', docSaved: 'आपके रिकॉर्ड में सेव हुआ',
  myRecords: 'मेरे रिकॉर्ड', recordsEmpty: 'अभी कोई दस्तावेज़ सेव नहीं।',

  profileTitle: 'मेरी प्रोफ़ाइल', signedWith: 'साइन इन', kName: 'नाम', kAge: 'उम्र', kDocs: 'डॉक्टर', kLang: 'भाषा', kVoice: 'आवाज़',
  voiceOnV: 'चालू', voiceOffV: 'सिर्फ़ टैप', changePin: 'मेरा PIN बदलें', signOut: 'साइन आउट', saveChanges: 'बदलाव सेव करें', saved: 'सेव हुआ',
  kSub: 'सब्सक्रिप्शन', trial: 'मुफ़्त ट्रायल', monthly: 'मासिक प्लान', yearly: 'सालाना प्लान', subscribed: 'सब्सक्राइब्ड',
  endsOn: 'ख़त्म', expires: 'ख़त्म होगा', daysLeft: (n: number) => `${n} दिन बाकी`,
  choosePlan: 'प्लान चुनें', planPriceNote: 'क़ीमत और रिन्यूअल अभी तय नहीं हैं। इस प्रोटोटाइप में कोई भुगतान नहीं लिया जाता।',
  selectPlan: 'यह प्लान चुनें (सिर्फ़ टेस्ट)', planSwitched: 'टेस्ट के लिए प्लान बदला गया। कोई भुगतान नहीं लिया गया।',
  anaTitle: 'सहचरी को बेहतर बनाने में मदद करें?', anaBody: 'आप कौन-सी स्क्रीन खोलती हैं, यह भेजें, ताकि हम देख सकें कि लोग कहाँ अटकते हैं। हम आपके जवाब, नोट्स, रिकॉर्डिंग, फ़ोटो या नाम कभी नहीं भेजते।', anaChange: 'आप इसे कभी भी “मेरी प्रोफ़ाइल” में बदल सकती हैं।', anaYes: 'हाँ, जानकारी भेजें', anaNo: 'नहीं, धन्यवाद', anaRow: 'बिना नाम के इस्तेमाल की जानकारी भेजें', anaOnToast: 'धन्यवाद। इस्तेमाल की जानकारी भेजना चालू है।', anaOffToast: 'इस्तेमाल की जानकारी भेजना बंद है। अब कुछ नहीं भेजा जाएगा।',
  signOutH: 'सहचरी से साइन आउट करें?', signOutBody: 'आपके सेहत के रिकॉर्ड इसी फ़ोन में, लॉक होकर रहेंगे। वापस आने के लिए उसी खाते से साइन इन करें।',
  yesSignOut: 'हाँ, साइन आउट करें', staySignedIn: 'साइन इन रहें',
  testing: 'टेस्टिंग टूल', resetDemo: 'डेमो डेटा रीसेट करें', resetConfirm: 'इससे इस ब्राउज़र में इस खाते का सारा सहचरी डेटा मिट जाएगा। जारी रखें?',
  loadScenario: 'टेस्ट स्थिति लोड करें',

  signInTitle: 'साइन इन', signInH: 'फिर से स्वागत है', newHere: 'नई हैं? साइन अप करें', welcomeBack: (n: string) => `फिर से स्वागत है, ${n}`,
}

export const STRINGS = { en, hi }
export type Lang = keyof typeof STRINGS
export type T = Strings
