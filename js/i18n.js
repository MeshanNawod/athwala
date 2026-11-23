/* Athwala – English, Sinhala and Tamil text.
   Each line is  key: [English, සිංහල, தமிழ்]
   In HTML use data-i18n="key" (text) or data-i18n-ph="key" (placeholder).
   In code use t("key", {n: 5}) – {n} is replaced. */

const LANGS = [["en", "EN"], ["si", "සිං"], ["ta", "த"]];
const IDX = { en: 0, si: 1, ta: 2 };

const T = {
  "app.name": ["Athwala", "අත්වැල", "அத்வல"],
  "app.tag": ["Workers near you", "ළඟම ඉන්න වැඩකාරයෝ", "அருகிலுள்ள தொழிலாளர்கள்"],
  "nav.home": ["Find", "සොයන්න", "தேடு"],
  "nav.jobs": ["Jobs", "වැඩ", "வேலைகள்"],
  "nav.worker": ["My work", "මගේ වැඩ", "என் வேலை"],
  "nav.admin": ["Admin", "පාලක", "நிர்வாகம்"],
  "nav.account": ["Account", "ගිණුම", "கணக்கு"],
  "login": ["Log in", "ඇතුළු වන්න", "உள்நுழை"],
  "logout": ["Log out", "ඉවත් වන්න", "வெளியேறு"],
  "demo.banner": ["Demo mode: data stays in this browser. Add your Firebase keys in js/config.js to go live.", "ආදර්ශන මාදිලිය: දත්ත මේ බ්‍රවුසරයේ පමණි. සජීවී කිරීමට js/config.js හි Firebase යතුරු දාන්න.", "டெமோ முறை: தரவு இந்த உலாவியில் மட்டும். நேரலைக்கு js/config.js இல் Firebase விசைகளைச் சேர்க்கவும்."],
  "demo.reset": ["Reset demo", "ආදර්ශනය යළි සකසන්න", "டெமோவை மீட்டமை"],

  "hero.kicker": ["Sri Lanka · Local workers", "ශ්‍රී ලංකාව · ප්‍රදේශයේ වැඩකාරයෝ", "இலங்கை · உள்ளூர் தொழிலாளர்கள்"],
  "hero.t1": ["Find a worker near you,", "ඔබ ළඟම ඉන්න වැඩකාරයෙක්,", "உங்கள் அருகில் ஒரு தொழிலாளி,"],
  "hero.t2": ["right now.", "දැන්ම.", "இப்போதே."],
  "hero.sub": ["Pick the work, see who is ready on the map, and call them directly.", "වැඩේ තෝරන්න, සිතියමේ ලෑස්ති අය බලන්න, කෙලින්ම කතා කරන්න.", "வேலையைத் தேர்ந்தெடுத்து, வரைபடத்தில் தயாராக உள்ளவர்களைப் பார்த்து, நேரடியாக அழையுங்கள்."],
  "hero.gps": ["Use my location", "මගේ ස්ථානය ගන්න", "என் இருப்பிடம்"],
  "hero.join": ["Join as a worker", "වැඩකාරයෙක් ලෙස එකතු වන්න", "தொழிலாளியாக இணையுங்கள்"],

  "q.post": ["Post a job", "වැඩක් දාන්න", "வேலை பதிவிடு"],
  "q.post.s": ["Tell workers what you need", "ඕනේ දේ කියන්න", "தேவையைச் சொல்லுங்கள்"],
  "q.jobs": ["Jobs near me", "ළඟ තියෙන වැඩ", "அருகிலுள்ள வேலைகள்"],
  "q.jobs.s": ["For workers", "වැඩකාරයන්ට", "தொழிலாளர்களுக்கு"],
  "q.worker": ["Become a worker", "වැඩකාරයෙක් වන්න", "தொழிலாளி ஆகுங்கள்"],
  "q.worker.s": ["Free, get calls", "නොමිලේ, කෝල් ගන්න", "இலவசம், அழைப்புகள் பெறுங்கள்"],
  "q.ready": ["Ready now", "දැන් ලෑස්ති", "இப்போது தயார்"],
  "q.ready.s": ["{n} online", "{n} දෙනෙක් online", "{n} பேர் ஆன்லைன்"],

  "loc.finding": ["Finding your location…", "ඔබේ ස්ථානය සොයමින්…", "உங்கள் இருப்பிடத்தைத் தேடுகிறது…"],
  "loc.denied": ["Location is off. Tap the map to set where you are.", "ස්ථානය අක්‍රියයි. ඔබ ඉන්න තැන සිතියමේ ඔබන්න.", "இருப்பிடம் முடக்கப்பட்டுள்ளது. வரைபடத்தில் தட்டி அமைக்கவும்."],
  "loc.set": ["Location set", "ස්ථානය සැකසුවා", "இருப்பிடம் அமைக்கப்பட்டது"],
  "loc.you": ["You are here", "ඔබ මෙතන", "நீங்கள் இங்கே"],
  "loc.tapHint": ["Tip: tap the map to move your pin.", "ඉඟිය: පින් එක ගෙනියන්න සිතියමේ ඔබන්න.", "குறிப்பு: பின்னை நகர்த்த வரைபடத்தில் தட்டவும்."],

  "cats.kicker": ["Start here", "මෙතනින් පටන් ගන්න", "இங்கே தொடங்குங்கள்"],
  "cats.title": ["Choose the work", "වැඩේ තෝරන්න", "வேலையைத் தேர்ந்தெடுங்கள்"],
  "cats.all": ["All work", "සියලු වැඩ", "அனைத்து வேலைகளும்"],
  "cats.ready": ["{n} ready", "{n} ලෑස්ති", "{n} தயார்"],
  "cats.none": ["No one yet", "තවම නැහැ", "இன்னும் இல்லை"],

  "map.title": ["Workers around you", "ඔබ වටේ වැඩකාරයෝ", "உங்களைச் சுற்றியுள்ள தொழிலாளர்கள்"],
  "list.title": ["Nearest workers", "ළඟම ඉන්න අය", "அருகிலுள்ளவர்கள்"],
  "list.readyOnly": ["Ready now only", "ලෑස්ති අය විතරක්", "தயாரானவர்கள் மட்டும்"],
  "sort.near": ["Nearest", "ළඟම", "அருகில்"],
  "sort.rating": ["Top rated", "ඉහළම ශ්‍රේණිය", "உயர் மதிப்பீடு"],
  "sort.price": ["Lowest price", "අඩුම මිල", "குறைந்த விலை"],
  "list.empty.t": ["No workers found here yet", "තවම මෙතන වැඩකාරයෝ නැහැ", "இங்கு இன்னும் தொழிலாளர்கள் இல்லை"],
  "list.empty.p": ["Try another kind of work, or post a job so nearby workers can call you.", "වෙනත් වැඩක් බලන්න, නැත්නම් වැඩක් දාන්න. ළඟ ඉන්න අය ඔබට කතා කරයි.", "வேறு வேலையை முயற்சிக்கவும், அல்லது வேலையைப் பதிவிடவும். அருகிலுள்ளவர்கள் உங்களை அழைப்பார்கள்."],
  "list.count": ["{n} workers within {km} km", "කි.මී. {km} ඇතුළත {n} දෙනෙක්", "{km} கி.மீ.க்குள் {n} பேர்"],

  "km": ["km", "කි.මී.", "கி.மீ."],
  "ready": ["Ready now", "දැන් ලෑස්ති", "இப்போது தயார்"],
  "offline": ["Offline", "Offline", "ஆஃப்லைன்"],
  "verified": ["Verified", "තහවුරු කළ", "சரிபார்க்கப்பட்டது"],
  "demo": ["Sample", "උදාහරණ", "மாதிரி"],
  "unit.day": ["per day", "දවසකට", "ஒரு நாளுக்கு"],
  "unit.hour": ["per hour", "පැයකට", "ஒரு மணிக்கு"],
  "unit.job": ["per job", "වැඩකට", "ஒரு வேலைக்கு"],
  "unit.tree": ["per tree", "ගහකට", "ஒரு மரத்திற்கு"],
  "unit.acre": ["per acre", "අක්කරයකට", "ஒரு ஏக்கருக்கு"],
  "rate.ask": ["Price on call", "මිල කතා කරලා", "விலை அழைப்பில்"],
  "rs": ["Rs.", "රු.", "ரூ."],

  "w.call": ["Call", "කතා කරන්න", "அழை"],
  "w.whatsapp": ["WhatsApp", "WhatsApp", "WhatsApp"],
  "w.copy": ["Copy", "කොපි", "நகலெடு"],
  "w.copied": ["Number copied", "අංකය කොපි කළා", "எண் நகலெடுக்கப்பட்டது"],
  "w.copyFail": ["Select the number to copy it", "අංකය තෝරා කොපි කරන්න", "எண்ணைத் தேர்ந்தெடுத்து நகலெடுக்கவும்"],
  "w.directions": ["Directions", "මඟ පෙන්වීම", "வழிகாட்டு"],
  "w.exp": ["Experience", "අත්දැකීම්", "அனுபவம்"],
  "w.years": ["{n} yrs", "අවු. {n}", "{n} ஆண்டு"],
  "w.rating": ["Rating", "ශ්‍රේණිය", "மதிப்பீடு"],
  "w.reviews": ["{n} reviews", "සමාලෝචන {n}", "{n} மதிப்புரைகள்"],
  "w.noReviews": ["New", "අලුත්", "புதியவர்"],
  "w.distance": ["Distance", "දුර", "தூரம்"],
  "w.price": ["Price", "මිල", "விலை"],
  "w.travel": ["Travels up to {n} km", "කි.මී. {n} දක්වා එනවා", "{n} கி.மீ. வரை வருவார்"],
  "w.rate": ["Rate this worker", "මේ වැඩකාරයාට ශ්‍රේණිගත කරන්න", "இந்தத் தொழிலாளியை மதிப்பிடுங்கள்"],
  "w.ratePh": ["How was the work? (optional)", "වැඩේ කොහොමද? (අවශ්‍ය නැහැ)", "வேலை எப்படி? (விருப்பம்)"],
  "w.rateSend": ["Send rating", "ශ්‍රේණිය යවන්න", "மதிப்பீட்டை அனுப்பு"],
  "w.rated": ["Thanks for your rating", "ස්තුතියි!", "மதிப்பீட்டிற்கு நன்றி"],
  "w.loginToRate": ["Log in to rate", "ශ්‍රේණිගත කිරීමට ඇතුළු වන්න", "மதிப்பிட உள்நுழையவும்"],
  "w.report": ["Report", "වාර්තා කරන්න", "புகார்"],
  "w.reported": ["Report sent to admin", "පාලකට වාර්තා කළා", "நிர்வாகத்திற்கு அனுப்பப்பட்டது"],
  "w.callNote": ["If Call does not open, copy the number. Agree on the price before work starts.", "කතා කරන්න බොත්තම වැඩ නොකළොත් අංකය කොපි කරන්න. වැඩට කලින් මිල එකඟ කරගන්න.", "அழைப்பு திறக்காவிட்டால் எண்ணை நகலெடுக்கவும். வேலைக்கு முன் விலையை ஒப்புக்கொள்ளுங்கள்."],
  "w.recent": ["Recent reviews", "අලුත්ම සමාලෝචන", "சமீபத்திய மதிப்புரைகள்"],

  "jobs.title": ["Jobs near you", "ඔබ ළඟ තියෙන වැඩ", "உங்கள் அருகிலுள்ள வேலைகள்"],
  "jobs.sub": ["People post the work they need. Call them and agree the price.", "අය තමන්ට ඕනේ වැඩ දානවා. කතා කරලා මිල එකඟ කරගන්න.", "மக்கள் தேவையான வேலைகளைப் பதிவிடுகிறார்கள். அழைத்து விலையை ஒப்புக்கொள்ளுங்கள்."],
  "jobs.post": ["Post a job", "වැඩක් දාන්න", "வேலை பதிவிடு"],
  "jobs.cat": ["Kind of work", "වැඩ වර්ගය", "வேலை வகை"],
  "jobs.details": ["What needs doing", "කරන්න ඕනේ දේ", "என்ன செய்ய வேண்டும்"],
  "jobs.detailsPh": ["e.g. 15 coconut trees to pluck on Sunday morning", "උදා: ඉරිදා උදේ පොල් ගස් 15ක් කඩන්න", "எ.கா. ஞாயிறு காலை 15 தென்னை மரங்கள்"],
  "jobs.when": ["When", "කවදාද", "எப்போது"],
  "jobs.whenPh": ["Today, tomorrow, Sunday…", "අද, හෙට, ඉරිදා…", "இன்று, நாளை, ஞாயிறு…"],
  "jobs.name": ["Your name", "ඔබේ නම", "உங்கள் பெயர்"],
  "jobs.phone": ["Phone number", "දුරකථන අංකය", "தொலைபேசி எண்"],
  "jobs.where": ["Where", "කොහේද", "எங்கே"],
  "jobs.whereHint": ["Uses your map pin. Move it on the Find page or use GPS.", "සිතියමේ පින් එක ගන්නවා. GPS හෝ සොයන්න පිටුවෙන් වෙනස් කරන්න.", "உங்கள் வரைபடப் பின்னைப் பயன்படுத்துகிறது. GPS அல்லது தேடல் பக்கத்தில் மாற்றவும்."],
  "jobs.submit": ["Post job", "වැඩේ දාන්න", "பதிவிடு"],
  "jobs.posted": ["Job posted. Nearby workers can see it.", "වැඩේ දැම්මා. ළඟ ඉන්න අයට පේනවා.", "வேலை பதிவிடப்பட்டது. அருகிலுள்ளவர்கள் பார்க்கலாம்."],
  "jobs.mine": ["Your post", "ඔබේ දැන්වීම", "உங்கள் பதிவு"],
  "jobs.done": ["Mark done", "ඉවරයි", "முடிந்தது"],
  "jobs.closed": ["Done", "ඉවරයි", "முடிந்தது"],
  "jobs.empty.t": ["No jobs posted near you", "ඔබ ළඟ වැඩ දාලා නැහැ", "உங்கள் அருகில் வேலைகள் இல்லை"],
  "jobs.empty.p": ["New posts show up here as soon as someone adds one.", "අලුත් වැඩ දාපු ගමන් මෙතන පේනවා.", "புதிய பதிவுகள் உடனே இங்கே தோன்றும்."],
  "jobs.login": ["Log in to post a job", "වැඩක් දාන්න ඇතුළු වන්න", "வேலை பதிவிட உள்நுழையவும்"],
  "jobs.public": ["Your name and number are shown to workers. Delete the post when the work is done.", "ඔබේ නම සහ අංකය වැඩකාරයන්ට පේනවා. වැඩේ ඉවර වුණාම දැන්වීම මකන්න.", "உங்கள் பெயரும் எண்ணும் தொழிலாளர்களுக்குத் தெரியும். வேலை முடிந்ததும் பதிவை நீக்கவும்."],

  "wk.join": ["Join as a worker", "වැඩකාරයෙක් ලෙස එකතු වන්න", "தொழிலாளியாக இணையுங்கள்"],
  "wk.joinSub": ["Free. People near you find you on the map and call you directly.", "නොමිලේ. ළඟ ඉන්න අය සිතියමෙන් ඔබව හොයාගෙන කෙලින්ම කතා කරයි.", "இலவசம். அருகிலுள்ளவர்கள் வரைபடத்தில் உங்களைக் கண்டு நேரடியாக அழைப்பார்கள்."],
  "wk.on.t": ["You are online", "ඔබ දැන් online", "நீங்கள் ஆன்லைனில்"],
  "wk.on.p": ["Customers see you first, with a yellow pin on the map.", "ගනුදෙනුකරුවන්ට ඔබව මුලින්ම, කහ පින් එකකින් පේනවා.", "வாடிக்கையாளர்களுக்கு நீங்கள் முதலில், மஞ்சள் பின்னுடன் தெரிவீர்கள்."],
  "wk.off.t": ["You are offline", "ඔබ දැන් offline", "நீங்கள் ஆஃப்லைனில்"],
  "wk.off.p": ["You still show in lists, lower down. Go online when you can take work.", "ලැයිස්තුවේ පහළින් පේනවා. වැඩ ගන්න පුළුවන් නම් online වෙන්න.", "பட்டியலில் கீழே தெரிவீர்கள். வேலை எடுக்க முடிந்தால் ஆன்லைனில் வாருங்கள்."],
  "wk.goOn": ["Go online", "Online වෙන්න", "ஆன்லைன்"],
  "wk.goOff": ["Go offline", "Offline වෙන්න", "ஆஃப்லைன்"],
  "wk.profile": ["Your worker profile", "ඔබේ වැඩකාර පැතිකඩ", "உங்கள் சுயவிவரம்"],
  "wk.name": ["Name or business name", "නම හෝ ව්‍යාපාර නම", "பெயர் அல்லது வணிகப் பெயர்"],
  "wk.cats": ["Work you do", "ඔබ කරන වැඩ", "நீங்கள் செய்யும் வேலை"],
  "wk.catsHint": ["Pick one or more", "එකක් හෝ කිහිපයක් තෝරන්න", "ஒன்று அல்லது அதற்கு மேல்"],
  "wk.rate": ["Your price (Rs.)", "ඔබේ ගාස්තුව (රු.)", "உங்கள் கட்டணம் (ரூ.)"],
  "wk.unit": ["Charged", "ගාස්තුව", "கட்டணம்"],
  "wk.exp": ["Years of experience", "අත්දැකීම් අවුරුදු", "அனுபவ ஆண்டுகள்"],
  "wk.radius": ["How far you travel", "යන්න පුළුවන් දුර", "எவ்வளவு தூரம் வருவீர்கள்"],
  "wk.about": ["About your work", "ඔබේ වැඩ ගැන", "உங்கள் வேலை பற்றி"],
  "wk.aboutPh": ["e.g. I have a tractor. Paddy ploughing and transport.", "උදා: ට්‍රැක්ටර් එකක් තියෙනවා. කුඹුරු හාන්න, ප්‍රවාහනය.", "எ.கா. என்னிடம் டிராக்டர் உள்ளது. வயல் உழுதல், போக்குவரத்து."],
  "wk.location": ["Work location", "වැඩ කරන ස්ථානය", "வேலை இடம்"],
  "wk.locHint": ["Tap the map or use GPS. Customers see distance from this point.", "සිතියමේ ඔබන්න හෝ GPS. ගනුදෙනුකරුවන් දුර බලන්නේ මේ තැනින්.", "வரைபடத்தில் தட்டவும் அல்லது GPS. வாடிக்கையாளர்கள் இங்கிருந்து தூரத்தைப் பார்ப்பார்கள்."],
  "wk.gps": ["Use GPS", "GPS ගන්න", "GPS பயன்படுத்து"],
  "wk.save": ["Save profile", "සුරකින්න", "சேமி"],
  "wk.create": ["Join now", "දැන් එකතු වන්න", "இப்போது இணை"],
  "wk.saved": ["Profile saved", "සුරැකුවා", "சேமிக்கப்பட்டது"],
  "wk.welcome": ["Welcome! You are online now.", "සාදරයෙන් පිළිගන්නවා! ඔබ දැන් online.", "வரவேற்கிறோம்! நீங்கள் இப்போது ஆன்லைனில்."],
  "wk.delete": ["Delete profile", "පැතිකඩ මකන්න", "சுயவிவரத்தை நீக்கு"],
  "wk.deleteSure": ["Tap again to delete", "මකන්න නැවත ඔබන්න", "நீக்க மீண்டும் தட்டவும்"],
  "wk.deleted": ["Profile deleted", "පැතිකඩ මැකුවා", "சுயவிவரம் நீக்கப்பட்டது"],
  "wk.pending": ["Not verified yet. You still show to customers; the admin adds a Verified badge after checking.", "තවම තහවුරු කර නැහැ. ඔබ පේනවා; පාලක පරීක්ෂා කළාම 'තහවුරු කළ' ලාංඡනය එනවා.", "இன்னும் சரிபார்க்கப்படவில்லை. நீங்கள் தெரிவீர்கள்; நிர்வாகி சரிபார்த்த பின் பேட்ஜ் சேர்ப்பார்."],
  "wk.blocked": ["Your profile is hidden by the admin. Contact support.", "පාලක ඔබේ පැතිකඩ සඟවා ඇත. සහාය අමතන්න.", "நிர்வாகி உங்கள் சுயவிவரத்தை மறைத்துள்ளார். ஆதரவைத் தொடர்பு கொள்ளவும்."],
  "wk.needLogin": ["Log in or create an account to join as a worker.", "වැඩකාරයෙක් ලෙස එකතු වීමට ඇතුළු වන්න හෝ ගිණුමක් සාදන්න.", "தொழிலாளியாக இணைய உள்நுழையவும் அல்லது கணக்கு உருவாக்கவும்."],
  "wk.public": ["Your name, number and work location are shown to customers.", "ඔබේ නම, අංකය සහ ස්ථානය ගනුදෙනුකරුවන්ට පේනවා.", "உங்கள் பெயர், எண் மற்றும் இடம் வாடிக்கையாளர்களுக்குத் தெரியும்."],
  "wk.stats.rating": ["Your rating", "ඔබේ ශ්‍රේණිය", "உங்கள் மதிப்பீடு"],
  "wk.stats.jobs": ["Jobs near you", "ළඟ වැඩ", "அருகில் வேலைகள்"],
  "wk.stats.cats": ["Work types", "වැඩ වර්ග", "வேலை வகைகள்"],

  "auth.in": ["Welcome back", "නැවත සාදරයෙන්", "மீண்டும் வருக"],
  "auth.up": ["Create your account", "ගිණුමක් සාදන්න", "கணக்கை உருவாக்குங்கள்"],
  "auth.email": ["Email", "ඊමේල්", "மின்னஞ்சல்"],
  "auth.pass": ["Password", "මුරපදය", "கடவுச்சொல்"],
  "auth.passHint": ["At least 6 characters", "අකුරු 6කට වඩා", "குறைந்தது 6 எழுத்துகள்"],
  "auth.name": ["Your name", "ඔබේ නම", "உங்கள் பெயர்"],
  "auth.role": ["I want to", "මට ඕනේ", "நான்"],
  "auth.role.user": ["Find workers", "වැඩකාරයෝ හොයන්න", "தொழிலாளர்களைத் தேட"],
  "auth.role.worker": ["Get work", "වැඩ ගන්න", "வேலை பெற"],
  "auth.google": ["Continue with Google", "Google සමඟ ඉදිරියට", "Google மூலம் தொடரவும்"],
  "auth.forgot": ["Forgot password?", "මුරපදය අමතකද?", "கடவுச்சொல் மறந்ததா?"],
  "auth.resetSent": ["Password reset email sent", "මුරපද යළි සැකසුම් ඊමේල් යැව්වා", "கடவுச்சொல் மீட்டமைப்பு மின்னஞ்சல் அனுப்பப்பட்டது"],
  "auth.toUp": ["New here? Create an account", "අලුත්ද? ගිණුමක් සාදන්න", "புதியவரா? கணக்கு உருவாக்குங்கள்"],
  "auth.toIn": ["Have an account? Log in", "ගිණුමක් තියෙනවද? ඇතුළු වන්න", "கணக்கு உள்ளதா? உள்நுழையுங்கள்"],
  "auth.submitIn": ["Log in", "ඇතුළු වන්න", "உள்நுழை"],
  "auth.submitUp": ["Create account", "ගිණුම සාදන්න", "கணக்கை உருவாக்கு"],
  "auth.or": ["or", "හෝ", "அல்லது"],
  "auth.err": ["Email or password is wrong.", "ඊමේල් හෝ මුරපදය වැරදියි.", "மின்னஞ்சல் அல்லது கடவுச்சொல் தவறு."],
  "auth.errExists": ["An account with this email already exists. Log in instead.", "මේ ඊමේල් එකට ගිණුමක් තියෙනවා. ඇතුළු වන්න.", "இந்த மின்னஞ்சலுக்கு ஏற்கனவே கணக்கு உள்ளது. உள்நுழையவும்."],
  "auth.errWeak": ["Use a password with at least 6 characters.", "අකුරු 6කට වැඩි මුරපදයක් දාන්න.", "குறைந்தது 6 எழுத்துகள் கொண்ட கடவுச்சொல்லைப் பயன்படுத்தவும்."],
  "auth.demoHint": ["Demo: create any account, or log in as admin@athwala.lk with any password to see the admin panel.", "ආදර්ශනය: ඕනෑම ගිණුමක් සාදන්න, නැත්නම් admin@athwala.lk ලෙස ඕනෑම මුරපදයකින් ඇතුළු වී පාලක පුවරුව බලන්න.", "டெமோ: எந்தக் கணக்கையும் உருவாக்கவும், அல்லது admin@athwala.lk மூலம் எந்தக் கடவுச்சொல்லுடனும் உள்நுழைந்து நிர்வாகப் பலகையைப் பார்க்கவும்."],

  "ad.title": ["Admin panel", "පාලක පුවරුව", "நிர்வாகப் பலகை"],
  "ad.noAccess": ["This page is for admins only.", "මේ පිටුව පාලකයන්ට පමණි.", "இந்தப் பக்கம் நிர்வாகிகளுக்கு மட்டும்."],
  "ad.s.workers": ["Workers", "වැඩකාරයෝ", "தொழிலாளர்கள்"],
  "ad.s.online": ["Online now", "දැන් online", "இப்போது ஆன்லைன்"],
  "ad.s.users": ["Accounts", "ගිණුම්", "கணக்குகள்"],
  "ad.s.jobs": ["Open jobs", "විවෘත වැඩ", "திறந்த வேலைகள்"],
  "ad.s.pending": ["To verify", "තහවුරු කිරීමට", "சரிபார்க்க"],
  "ad.s.reports": ["Reports", "වාර්තා", "புகார்கள்"],
  "ad.tab.cats": ["Categories", "වර්ග", "வகைகள்"],
  "ad.tab.workers": ["Workers", "වැඩකාරයෝ", "தொழிலாளர்கள்"],
  "ad.tab.jobs": ["Jobs", "වැඩ", "வேலைகள்"],
  "ad.tab.users": ["Accounts", "ගිණුම්", "கணக்குகள்"],
  "ad.tab.reports": ["Reports", "වාර්තා", "புகார்கள்"],
  "ad.cat.new": ["New category", "අලුත් වර්ගයක්", "புதிய வகை"],
  "ad.cat.edit": ["Edit category", "වර්ගය වෙනස් කරන්න", "வகையைத் திருத்து"],
  "ad.cat.en": ["Name in English", "ඉංග්‍රීසි නම", "ஆங்கிலப் பெயர்"],
  "ad.cat.si": ["Name in Sinhala", "සිංහල නම", "சிங்களப் பெயர்"],
  "ad.cat.ta": ["Name in Tamil", "දෙමළ නම", "தமிழ்ப் பெயர்"],
  "ad.cat.icon": ["Icon", "අයිකනය", "ஐகான்"],
  "ad.cat.color": ["Colour", "වර්ණය", "நிறம்"],
  "ad.cat.add": ["Add category", "වර්ගය එකතු කරන්න", "வகையைச் சேர்"],
  "ad.cat.seed": ["Add the 14 starting categories", "මුල් වර්ග 14 එකතු කරන්න", "ஆரம்ப 14 வகைகளைச் சேர்"],
  "ad.cat.saved":["Category saved", "වර්ගය සුරැකුවා", "வகை சேமிக்கப்பட்டது"],
  "ad.cat.hidden": ["Hidden", "සඟවා ඇත", "மறைக்கப்பட்டது"],
  "ad.hide": ["Hide", "සඟවන්න", "மறை"],
  "ad.show": ["Show", "පෙන්වන්න", "காட்டு"],
  "ad.up": ["Move up", "ඉහළට", "மேலே"],
  "ad.verify": ["Verify", "තහවුරු කරන්න", "சரிபார்"],
  "ad.unverify": ["Remove badge", "ලාංඡනය ඉවත් කරන්න", "பேட்ஜை நீக்கு"],
  "ad.block": ["Hide", "සඟවන්න", "மறை"],
  "ad.unblock": ["Unhide", "පෙන්වන්න", "காட்டு"],
  "ad.blocked": ["Hidden", "සඟවා ඇත", "மறைக்கப்பட்டது"],
  "ad.makeAdmin": ["Make admin", "පාලක කරන්න", "நிர்வாகி ஆக்கு"],
  "ad.removeAdmin": ["Remove admin", "පාලක ඉවත් කරන්න", "நிர்வாகியை நீக்கு"],
  "ad.search": ["Search name, phone or email", "නම, අංකය හෝ ඊමේල් සොයන්න", "பெயர், எண் அல்லது மின்னஞ்சல் தேடு"],
  "ad.all": ["All", "සියල්ල", "அனைத்தும்"],
  "ad.pendingOnly": ["Not verified", "තහවුරු නොකළ", "சரிபார்க்கப்படாதவை"],
  "ad.role": ["Role", "භූමිකාව", "பங்கு"],
  "ad.role.user": ["Customer", "ගනුදෙනුකරු", "வாடிக்கையாளர்"],
  "ad.role.worker": ["Worker", "වැඩකාරයා", "தொழிலாளி"],
  "ad.role.admin": ["Admin", "පාලක", "நிர்வாகி"],
  "ad.empty": ["Nothing here yet", "තවම මෙතන කිසිවක් නැහැ", "இன்னும் எதுவும் இல்லை"],
  "ad.done": ["Done", "හරි", "முடிந்தது"],
  "ad.reportOn": ["Report on {name}", "{name} ගැන වාර්තාවක්", "{name} பற்றிய புகார்"],
  "ad.dismiss": ["Dismiss", "ඉවත් කරන්න", "நிராகரி"],

  "save": ["Save", "සුරකින්න", "சேமி"],
  "cancel": ["Cancel", "අවලංගු", "ரத்து"],
  "delete": ["Delete", "මකන්න", "நீக்கு"],
  "edit": ["Edit", "වෙනස් කරන්න", "திருத்து"],
  "close": ["Close", "වසන්න", "மூடு"],
  "deleted": ["Deleted", "මැකුවා", "நீக்கப்பட்டது"],
  "loading": ["Loading…", "පූරණය වෙමින්…", "ஏற்றுகிறது…"],
  "err.generic": ["That did not work. Check your connection and try again.", "එය සාර්ථක වුණේ නැහැ. සම්බන්ධතාවය බලා නැවත උත්සාහ කරන්න.", "அது வேலை செய்யவில்லை. இணைப்பைச் சரிபார்த்து மீண்டும் முயற்சிக்கவும்."],
  "err.phone": ["Enter a mobile number like 07X XXX XXXX.", "07X XXX XXXX වගේ ජංගම අංකයක් දාන්න.", "07X XXX XXXX போன்ற மொபைல் எண்ணை உள்ளிடவும்."],
  "err.name": ["Enter your name.", "ඔබේ නම දාන්න.", "உங்கள் பெயரை உள்ளிடவும்."],
  "err.cats": ["Pick at least one kind of work.", "අඩුම තරමින් එක වැඩක් තෝරන්න.", "குறைந்தது ஒரு வேலையைத் தேர்ந்தெடுக்கவும்."],
  "err.details": ["Say what work you need.", "ඕනේ වැඩේ ලියන්න.", "தேவையான வேலையை எழுதுங்கள்."],
  "err.loc": ["Set your location on the map first.", "මුලින්ම සිතියමේ ස්ථානය සකසන්න.", "முதலில் வரைபடத்தில் இடத்தை அமைக்கவும்."],
  "err.email": ["Enter a valid email.", "නිවැරදි ඊමේල් එකක් දාන්න.", "சரியான மின்னஞ்சலை உள்ளிடவும்."],

  "t.now": ["just now", "දැන්", "இப்போது"],
  "t.min": ["{n} min ago", "මිනිත්තු {n}කට පෙර", "{n} நிமி. முன்"],
  "t.hr": ["{n} h ago", "පැය {n}කට පෙර", "{n} மணி. முன்"],
  "t.day": ["{n} d ago", "දින {n}කට පෙර", "{n} நாள் முன்"]
};

let lang = "en";
try { lang = localStorage.getItem("athwala_lang") || "en"; } catch (e) { /* ignore */ }
if (!(lang in IDX)) lang = "en";
document.documentElement.lang = lang;

export const getLang = () => lang;
export const locale = () => ({ si: "si-LK", ta: "ta-LK" }[lang] || "en-LK");

export function t(key, vars) {
  const row = T[key];
  let s = row ? (row[IDX[lang]] || row[0]) : key;
  if (vars) for (const k in vars) s = s.split("{" + k + "}").join(vars[k]);
  return s;
}
/* Category names come from the database in three languages */
export const catName = c => (c && (c[lang] || c.en)) || "";

export function applyI18n(root = document) {
  root.querySelectorAll("[data-i18n]").forEach(el => { el.textContent = t(el.dataset.i18n); });
  root.querySelectorAll("[data-i18n-ph]").forEach(el => { el.placeholder = t(el.dataset.i18nPh); });
  root.querySelectorAll("[data-i18n-label]").forEach(el => { el.setAttribute("aria-label", t(el.dataset.i18nLabel)); });
}

export function setLang(l) {
  if (!(l in IDX) || l === lang) return;
  lang = l;
  try { localStorage.setItem("athwala_lang", l); } catch (e) { /* ignore */ }
  document.documentElement.lang = l;
  applyI18n();
  document.querySelectorAll(".lang button").forEach(b => b.setAttribute("aria-pressed", b.dataset.lang === l));
  window.dispatchEvent(new CustomEvent("langchange", { detail: l }));
}

export function langSwitch(host = document.querySelector("[data-lang-host]")) {
  if (!host) return;
  host.innerHTML = `<div class="lang" role="group" aria-label="Language">${LANGS.map(([k, l]) =>
    `<button type="button" data-lang="${k}" aria-pressed="${k === lang}">${l}</button>`).join("")}</div>`;
  host.addEventListener("click", e => { const b = e.target.closest("[data-lang]"); if (b) setLang(b.dataset.lang); });
}
