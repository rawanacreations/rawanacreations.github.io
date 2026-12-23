// Rawana Robot: the chat helper at the bottom right.
// Everything runs in the visitor's browser: no server, no key, nothing is sent anywhere.
// It only knows what is written in FACTS and ANSWERS below. Prices live in FACTS.
// Texts are always [Sinhala, English, romanised Sinhala].
(() => {
  const LANGS = ['si', 'en', 'sg'];
  const WA = 'https://wa.me/94764206801';

  /* ---------- What the robot knows ---------- */

  const FACTS = {
    combo: 5000,
    web: [
      ['Starter', 15000, ['Page 1ක website එකක්', '1 page website', 'Page 1 website ekak']],
      ['Business', 35000, ['Pages 5ක website එකක්', '5 page website', 'Pages 5 website ekak']],
      ['Premium', 65000, ['Pages 10ක් + 3D motion design', '10 pages + 3D motion design', 'Pages 10 + 3D motion design']],
    ],
    month: [
      ['Basic', 15000, ['Posters 8ක්, page එක බලාගන්නවා', '8 posters, we look after your page', 'Posters 8, page eka balagannawa']],
      ['Growth', 30000, ['Posters 12ක්, videos 2ක්, Facebook ads', '12 posters, 2 videos, Facebook ads', 'Posters 12, videos 2, Facebook ads']],
      ['Pro', 50000, ['Posters 16ක්, videos 4ක්, Facebook ads, website එක බලාගන්නවා', '16 posters, 4 videos, Facebook ads, website care', 'Posters 16, videos 4, Facebook ads, website eka balagannawa']],
    ],
  };
  const COMBO = ['Post Design + Facebook Boosting', FACTS.combo, ['දෙකම එකට', 'Both in one', 'Dekama ekata']];
  const FREE_YEAR = ['Website packages තුනටම පළමු අවුරුද්දේ domain සහ hosting නොමිලේ.', 'Domain and hosting are free for the first year with all three.', 'Website packages thunatama palamu awurudde domain saha hosting nomile.'];
  const AD_FEE = ['Facebook එකට යන ad ගාස්තුව වෙනමයි.', 'The ad fee that goes to Facebook is separate.', 'Facebook ekata yana ad gasthuwa wenamai.'];
  const ONE_PRICE = ['තනි එකක ගාණ මා ළඟ නෑ. ඒක WhatsApp එකෙන් අහගන්න.', "I don't have the price of a single one. Please ask on WhatsApp.", 'Thani ekaka gana ma laga na. Eka WhatsApp eken ahaganna.'];

  const link = {
    posters: { t: ['අපි හදපු posters බලන්න', 'See our posters', 'Api hadapu posters balanna'], href: '#work' },
    reels: { t: ['Reels බලන්න', 'Watch our reels', 'Reels balanna'], href: '#reels' },
    call: { t: ['Call: 070 538 2155', 'Call: 070 538 2155', 'Call: 070 538 2155'], href: 'tel:+94705382155' },
    mail: { t: ['rawanacreations@outlook.com', 'rawanacreations@outlook.com', 'rawanacreations@outlook.com'], href: 'mailto:rawanacreations@outlook.com' },
  };
  // A WhatsApp button whose message is already typed. Without a topic it carries the visitor's own question.
  const wa = topic => ({ wa: true, topic, t: ['WhatsApp එකෙන් අහන්න', 'Ask on WhatsApp', 'WhatsApp eken ahanna'] });
  const about = x => [`මට ${x} ගැන දැනගන්න ඕන.`, `I would like to know about: ${x}`, `Mata ${x} gana danaganna ona.`];

  const single = (name, si, en, sg, see) => ({
    p: [[si, en, sg], ONE_PRICE], plans: [COMBO], links: [wa(name), see], next: ['month', 'web', 'order'],
  });

  const ANSWERS = {
    greet: {
      p: [['ආයුබෝවන්! මම Rawana Robot. Posters, reels, websites, ගාණ... ඕන දෙයක් අහන්න.', "Hello! I'm the Rawana Robot. Ask me about posters, reels, websites or prices.", 'Ayubowan! Mama Rawana Robot. Posters, reels, websites, prices... ona deyak ahanna.']],
      next: ['prices', 'web', 'month', 'services', 'contact'],
    },
    xmas: {
      p: [['ඔයාටත් පවුලේ අයටත් සුබ නත්තලක්!', 'Merry Christmas to you and your family!', 'Oyatath pawle ayatath suba naththalak!']],
      next: ['services', 'prices', 'samples'],
    },
    fine: {
      p: [['මම හොඳින් ඉන්නවා, ස්තූතියි ඇහුවට! ඔයාට මොනවද හදාගන්න ඕන?', "I'm doing well, thanks for asking! What would you like made?", 'Mama hondin innawa, sthuthi ahuwata! Oyata monawada hadaganna ona?']],
      next: ['services', 'prices', 'samples'],
    },
    thanks: {
      p: [['ඔයාටත් ස්තූතියි! තව මොනවා හරි දැනගන්න ඕන නම් අහන්න.', 'You are welcome! Ask me anything else you need.', 'Oyatath sthuthi! Thawa monawa hari danaganna ona nam ahanna.']],
      next: ['prices', 'samples', 'contact'],
    },
    bye: { p: [['හොඳයි, ආයෙත් එන්න!', 'Goodbye, come back any time!', 'Hondai, ayeth enna!']], links: [wa()] },
    robot: {
      p: [['මම මනුස්සයෙක් නෙවෙයි, මේ site එකේ ඉන්න පුංචි robot කෙනෙක්. මම දන්නේ Rawana Creations වැඩ සහ ගාණ ගැන. අපේ කෙනෙක් එක්ක කතා කරන්න ඕන නම් WhatsApp කරන්න.', "I'm not a person, just the little robot on this site. I know about Rawana Creations' work and prices. To talk to one of us, use WhatsApp.", 'Mama manussayek neweyi, me site eke inna punchi robot kenek. Mama danne Rawana Creations weda saha prices gana. Ape kenek ekka katha karanna ona nam WhatsApp karanna.']],
      links: [wa(), link.call], next: ['services', 'prices'],
    },
    services: {
      p: [['Class, ආයතන සහ business වලට අපි මේවා හදනවා:', 'We make these for classes, institutes and businesses:', 'Class, ayathana saha business walata api mewa hadanawa:']],
      list: [
        ['Posters සහ Time Tables', 'Posters and timetables', 'Posters saha Time Tables'],
        ['Reels සහ කෙටි videos', 'Reels and short videos', 'Reels saha keti videos'],
        ['Notice designs', 'Notice designs', 'Notice designs'],
        ['Facebook Boosting', 'Facebook boosting', 'Facebook Boosting'],
        ['Websites', 'Websites', 'Websites'],
        ['මාසෙම page එක බලාගන්න packages', 'Monthly packages that look after your page', 'Masema page eka balaganna packages'],
      ],
      links: [link.posters, link.reels], next: ['prices', 'web', 'month', 'order'],
    },
    prices: {
      p: [['මම දන්න packages ඔක්කොම මේ. වෙන දෙයක ගාණක් ඕන නම් WhatsApp එකෙන් අහන්න.', 'These are all the packages I know. For the price of anything else, ask on WhatsApp.', 'Mama danna packages okkoma me. Wena deyaka ganak ona nam WhatsApp eken ahanna.']],
      plans: [COMBO,
        { h: ['Websites (එක පාරක් ගෙවන)', 'Websites (one payment)', 'Websites (eka parak gewana)'] }, ...FACTS.web,
        { h: ['මාසික packages (මාසෙකට)', 'Monthly packages (per month)', 'Masika packages (masekata)'] }, ...FACTS.month],
      after: [FREE_YEAR, AD_FEE], links: [wa('Packages')], next: ['web', 'month', 'order'],
    },
    web: {
      p: [['Website packages තුනක් තියෙනවා:', 'There are three website packages:', 'Website packages thunak thiyenawa:']],
      plans: FACTS.web, after: [FREE_YEAR], links: [wa('Website packages')], next: ['month', 'order', 'contact'],
    },
    month: {
      p: [['මාසෙම posts, page එක, ads අපි බලාගන්නවා. මේ මාසෙකට ගාණ:', 'We look after your posts, page and ads all month. Prices per month:', 'Masema posts, page eka, ads api balagannawa. Me masekata gana:']],
      plans: FACTS.month, after: [AD_FEE], links: [wa('Monthly packages')], next: ['web', 'samples', 'order'],
    },
    boost: {
      p: [['Post එකක් හදලා Facebook එකේ boost කරලා දෙන package එකක් තියෙනවා:', 'There is a package where we design a post and boost it on Facebook:', 'Post ekak hadala Facebook eke boost karala dena package ekak thiyenawa:']],
      plans: [COMBO],
      after: [['Facebook එකට යන ad ගාස්තුව මේකට ඇතුළත්ද කියලා WhatsApp එකෙන් අහගන්න. මාසික Growth සහ Pro packages වලත් Facebook ads තියෙනවා.', "Please check on WhatsApp whether Facebook's own ad fee is included. The monthly Growth and Pro packages have Facebook ads too.", 'Facebook ekata yana ad gasthuwa mekata athulathda kiyala WhatsApp eken ahaganna. Masika Growth saha Pro packages walath Facebook ads thiyenawa.']],
      links: [wa('Post Design + Facebook Boosting')], next: ['month', 'samples', 'order'],
    },
    poster: single('Poster Design', 'ඔව්, posters හදනවා. නව පන්ති, seminar, offer: බැලූ ගමන් තේරෙන විදියට.', 'Yes, we design posters: new classes, seminars, offers, made to be understood at a glance.', 'Ow, posters hadanawa. Nawa panthi, seminar, offer: baluwa gaman therena widihata.', link.posters),
    table: single('Time Table', 'ඔව්, Time Tables හදනවා. දවස, වෙලාව, ස්ථානය එක බැල්මෙන් හොයාගන්න පුළුවන් විදියට.', 'Yes, we design timetables: day, time and place, found in one look.', 'Ow, Time Tables hadanawa. Dawasa, welawa, sthanaya eka balmen hoyaganna puluwan widihata.', link.posters),
    notice: single('Notice Design', 'ඔව්, notices හදනවා. පන්ති වෙනස්කම්, නිවාඩු, විශේෂ දැනුම්දීම් ඔයාගේ brand එකේ පාටින්ම.', 'Yes, we design notices: class changes, holidays and announcements in your brand colours.', 'Ow, notices hadanawa. Panthi wenaskam, niwadu, wishesha danumdeem oyage brand eke patinma.', link.posters),
    reel: {
      p: [['ඔව්, අකුරු, 3D සහ sound එක්ක කෙටි videos හදනවා. මාසික Growth එකේ videos 2ක්, Pro එකේ videos 4ක් තියෙනවා.', 'Yes, we make short videos with type, 3D and sound. The monthly Growth package has 2 videos and Pro has 4.', 'Ow, akuru, 3D saha sound ekka keti videos hadanawa. Masika Growth eke videos 2, Pro eke videos 4 thiyenawa.'], ONE_PRICE],
      plans: FACTS.month.slice(1), after: [AD_FEE], links: [wa('Reels / Videos'), link.reels], next: ['month', 'order'],
    },
    free: { p: [FREE_YEAR, ['නොමිලේ දෙන දේවල් ගැන මම දන්නේ ඒක විතරයි.', 'That is the only free offer I know of.', 'Nomile dena dewal gana mama danne eka witharai.']], links: [wa()], next: ['web', 'prices'] },
    order: {
      p: [['ලේසියි. ඔයාට ඕන දේ WhatsApp එකෙන් අපිට කියන්න, එතනින් කතා කරලා පටන් ගමු. Call කරන්නත් පුළුවන්.', 'Easy. Tell us what you need on WhatsApp and we will start from there. You can also call.', 'Lesi. Oyata ona de WhatsApp eken apita kiyanna, ethanin katha karala patan gamu. Call karannath puluwan.']],
      links: [{ ...wa('Order'), t: ['WhatsApp එකෙන් order කරන්න', 'Order on WhatsApp', 'WhatsApp eken order karanna'] }, link.call], next: ['prices', 'samples'],
    },
    contact: {
      p: [['අපිව මෙහෙම හම්බවෙන්න පුළුවන්:', 'Here is how to reach us:', 'Apiwa mehema hambawenna puluwan:']],
      links: [{ ...wa(''), t: ['WhatsApp: 076 420 6801', 'WhatsApp: 076 420 6801', 'WhatsApp: 076 420 6801'] }, link.call, link.mail], next: ['prices', 'services'],
    },
    samples: {
      p: [['අපි හදපු posters සහ reels මේ site එකේම තියෙනවා. බලන්න:', 'Our posters and reels are right here on this site:', 'Api hadapu posters saha reels me site ekema thiyenawa. Balanna:']],
      links: [link.posters, link.reels], next: ['prices', 'order'],
    },
    webSamples: {
      p: [['මේ site එකේ තියෙන්නේ posters සහ reels විතරයි. හදපු websites බලන්න ඕන නම් WhatsApp එකෙන් අහන්න.', 'This site only shows our posters and reels. To see websites we made, ask on WhatsApp.', 'Me site eke thiyenne posters saha reels witharai. Hadapu websites balanna ona nam WhatsApp eken ahanna.']],
      links: [wa('Website samples')], next: ['web', 'order'],
    },
    other: {
      p: [['ඒක මගේ services list එකේ නෑ, ඒ නිසා පුළුවන් කියලා මට කියන්න බෑ. WhatsApp එකෙන් අහලා බලන්න.', "That isn't on my list of services, so I can't promise it. Please ask on WhatsApp.", 'Eka mage services list eke na, e nisa puluwan kiyala mata kiyanna ba. WhatsApp eken ahala balanna.']],
      links: [wa(), link.call], next: ['services', 'prices'],
    },
    unsure: {
      p: [['ඒ ගැන හරියටම මම දන්නේ නෑ, වැරදි දෙයක් කියන්නත් කැමති නෑ. මේ ප්‍රශ්නෙම WhatsApp එකෙන් අහන්න, අපේ කෙනෙක් උත්තර දෙයි.', "I don't know that for certain, and I don't want to tell you something wrong. Send this same question on WhatsApp and one of us will answer.", 'E gana hariyatama mama danne na, waradi deyak kiyannath kamathi na. Me prashnema WhatsApp eken ahanna, ape kenek uththara dei.']],
      links: [wa(), link.call], next: ['prices', 'services', 'contact'],
    },
    tongue: {
      p: [['හරි, දැන් ඉඳන් සිංහලෙන් කතා කරමු. මොනවද දැනගන්න ඕන?', "Sure, let's talk in English. What would you like to know?", 'Hari, den indan Singlish walin katha karamu. Monawada danaganna ona?']],
      next: ['prices', 'services', 'contact'],
    },
    lost: {
      p: [['ඒක මට තේරුණේ නෑ, නැත්නම් මම දන්නේ නැති දෙයක්. WhatsApp එකෙන් අහන්න, නැත්නම් මේවායින් එකක් තෝරන්න.', "I didn't understand that, or it is something I don't know. Ask on WhatsApp, or pick one of these.", 'Eka mata therune na, nathnam mama danne nathi deyak. WhatsApp eken ahanna, nathnam mewayin ekak thoranna.']],
      links: [wa(), link.call], next: ['prices', 'services', 'samples', 'contact'],
    },
  };
  [['web', 'Website'], ['month', 'Monthly']].forEach(([group, label]) => FACTS[group].forEach(plan => {
    ANSWERS[plan[0]] = {
      p: [], plans: [plan], after: [group === 'web' ? FREE_YEAR : plan[0] === 'Basic' ? ['මේක මාසෙකට ගාණ.', 'This is the price per month.', 'Meka masekata gana.'] : ['මේක මාසෙකට ගාණ. Facebook එකට යන ad ගාස්තුව වෙනමයි.', 'This is the price per month. The ad fee that goes to Facebook is separate.', 'Meka masekata gana. Facebook ekata yana ad gasthuwa wenamai.']],
      links: [wa(`${label} ${plan[0]} package`)], next: [group, 'order'],
    };
  }));
  ANSWERS.combo = { p: [], plans: [COMBO], links: [wa(COMBO[0])], next: ['boost', 'month', 'order'] };

  const CHIPS = {
    prices: ['Packages සහ ගාණ', 'Packages and prices', 'Packages saha gana'],
    web: ['Website එකක්', 'Websites', 'Website ekak'],
    month: ['මාසික packages', 'Monthly packages', 'Masika packages'],
    boost: ['Facebook Boosting', 'Facebook boosting', 'Facebook Boosting'],
    services: ['මොනවද හදන්නේ?', 'What do you make?', 'Monawada hadanne?'],
    samples: ['හදපු වැඩ බලන්න', 'See your work', 'Hadapu weda balanna'],
    order: ['Order කරන්නේ කොහොමද?', 'How do I order?', 'Order karanne kohomada?'],
    contact: ['Contact විස්තර', 'Contact details', 'Contact details'],
  };

  /* ---------- Understanding ---------- */

  // Spelling varies a lot, so both the question and the word lists are flattened the same way.
  const flat = s => s.normalize('NFC').toLowerCase().replace(/[\u200b-\u200d]/g, '')
    .replace(/(\d)[,.](?=\d{3})/g, '$1').replace(/(\d{2,})\s?k\b/g, '$1000')
    .replace(/['’]/g, '').replace(/[^\p{L}\p{M}\p{N}*]+/gu, ' ')
    .replace(/th/g, 't').replace(/dh/g, 'd').replace(/sh/g, 's').replace(/ch/g, 'c').replace(/w/g, 'v').replace(/ee/g, 'i').replace(/oo/g, 'u').replace(/([a-z])\1+/g, '$1')
    .replace(/ණ/g, 'න').replace(/ළ/g, 'ල').replace(/[ශෂ]/g, 'ස').replace(/ඛ/g, 'ක').replace(/ධ/g, 'ද').replace(/භ/g, 'බ').replace(/ථ/g, 'ත')
    .replace(/ෑ/g, 'ැ').replace(/ී/g, 'ි').replace(/ූ/g, 'ු').replace(/ේ/g, 'ෙ').replace(/ෝ/g, 'ො').replace(/ඕ/g, 'ඔ').replace(/ඒ/g, 'එ').trim();
  const words = list => list.split(',').map(flat);

  // A star means "starts with". Sinhala words always match by their beginning.
  const WORDS = {
    web: 'web*,website*,site eka*,site ekak*,domain*,hosting,online shop,how many pages,pages kiyak,වෙබ,සයිට්,ඩොමේන්',
    month: 'month*,masa*,mase*,masi*,social media,manage*,page eka,page ekak,page care,මාස,මාසි,පේජ් එක',
    table: 'timetable*,time table*,kalasatahan*,කාලසටහන,ටයිම් ටේබල්,ටයිම්ටේබල්',
    reel: 'reel*,video*,vidiyo*,animation*,3d,tiktok,රීල්,වීඩියෝ,විඩියෝ',
    notice: 'notice*,notis*,danumdi*,announcement*,නොටිස්,දැනුම්දී',
    boost: 'boost*,ad,ads,advert*,facebook*,fb,promot*,බූස්ට්,ෆේස්බුක්,දැන්වීම්,දැන්වීම,ඇඩ්',
    poster: 'poster*,post,posts,පෝස්ටර්,පෝස්ට්,පොස්ට්',
    other: 'logo*,banner*,flyer*,flier*,business card*,visiting card*,leaflet*,t shirt*,tshirt*,mobile app*,app,apps,sticker*,invitation*,wedding*,album*,photo*,print*,mug*,ලෝගෝ,බැනර්,ප්‍රින්ට්,මුද්‍රණ,ෆොටෝ',
    price: 'price*,cost*,how much,rate,rates,charge*,kiyada,kiyd,kiyak,ganan*,ganak,mila,budget,fee,fees,salli,kocara yan*,kocara ven*,කොච්චර යන,කොච්චර වෙන,quotation*,package*,pakej*,plan,plans,ගාණ,ගාන,කීයද,කීයක්,මිල,වියදම,සල්ලි,පැකේජ්,පැකේජ',
    order: 'order*,buy*,purchase*,hire*,book,booking,start,patan*,ganne kohomada,ganna kohomada,get started,ඕඩර්,ඇණවුම්,පටන්,ගන්නේ කොහොමද,ගන්න කොහොමද',
    contact: 'contact*,phone*,call*,number*,nambar*,namber*,whatsapp*,watsap*,email*,mail*,kata kar*,talk to*,speak*,complain*,human*,manager,owner,නම්බර්,අංකය,කතා කර,කෝල්,වට්ස්,ඊමේල්,දුරකථන',
    samples: 'sample*,example*,portfolio,previous work*,your work,past work*,show me,hadapu*,karapu*,gallery,හදපු,කරපු,සාම්පල්',
    free: 'free,nomile*,නොමිලේ',
    time: 'how long,how many days,how fast,days,davas*,davasin,kocara kal*,when,kavada*,deadline*,urgent*,ikman*,hadisi*,deliver*,today,tomorrow,ada,heta,කොච්චර කල්,කොච්චර කාල,දවස්,දවසින්,දවසකින්,කවදා,ඉක්ම,හදිසි,අදම,හෙට',
    pay: 'pay,paying,payment*,advance*,bank*,card,cash,instal*,koko,gevan*,geval*,geven*,ගෙව,බෑන්ක්,බැංකු',
    discount: 'discount*,any offer*,special offer*,offer eka*,cheap*,adu kar*,aduven*,adu ven*,vatam*,අඩු,වට්ටම්',
    place: 'where,office*,address*,location*,located,visit*,koheda*,kohed,kohe,lipinaya*,කොහෙද,කොහේ,ලිපින,ඔෆිස්',
    hours: 'open,opening,hours,velava*,close,වෙලාව,කීයට',
    change: 'revision*,change*,edit*,venas*,refund*,guarantee*,warranty,වෙනස්,සංශෝධන',
    renew: 'renew*,after one year,after a year,after the first year,second year,next year,avurudata pase,avurudakata pase,devani avurud*,දෙවෙනි අවුරු,දෙවන අවුරු,අවුරුද්දට පස්සේ,අවුරුද්දකට පස්සේ,ඊළඟ අවුරු',
    services: 'service*,what do you do,what can you do,what do you make,what do you offer,help*,design*,seva*,sevav*,monavada*,mokada karan*,mokada hadan*,mona vage*,සේවා,මොනවද,මොනවාද,මොනව,ඩිසයින්,මොකද කරන්නේ',
    forwho: 'class*,panti*,institute*,shop*,salon*,business*,kade*,පන්ති,ආයතන,කඩේ,ක්ලාස්,ව්‍යාපාර',
    robot: 'robot*,bot,ai,are you human,are you real,real person,are you a person,are you a human,who are you,your name,oya kavuda,kavuda oya,kauda,oyage nama,රොබෝ,කවුද,ඔයාගේ නම',
    greet: 'hi,hii,helo*,hey,hai,halo,good morning,good evening,good afternoon,ayubovan*,ආයුබෝවන්,හායි,හෙලෝ,සුභ උදෑ',
    fine: 'how are you,kohomada,kohomada ithin,කොහොමද',
    xmas: 'christmas*,xmas*,natal*,nattal*,නත්තල්,නත්තල',
    thanks: 'thank*,tnx,thx,ty,istuti*,stuti*,stutiyi,bohoma stuti,ස්තූති,ස්තුති,බොහොම ස්තූති,තෑන්ක්',
    bye: 'bye*,good night,gihin en*,yanava,බායි,ගිහින් එන්න',
    Starter: 'starter*', Business: 'business package*,business plan*,business website*,business eka', Premium: 'premium*',
    Basic: 'basic*', Growth: 'growth*', Pro: 'pro,pro package*', combo: '5000',
  };
  const RULES = Object.entries(WORDS).map(([id, list]) => [id, words(list)]);
  const BY_PRICE = { 15000: ['Starter', 'Basic'], 30000: ['Growth'], 35000: ['Business'], 50000: ['Pro'], 65000: ['Premium'] };
  const sinhala = s => /[\u0d80-\u0dff]/.test(s);

  // One letter wrong still counts, for words of five letters or more.
  const near = (a, b) => {
    if (a === b || Math.abs(a.length - b.length) > 1) return a === b;
    let i = 0; while (i < a.length && a[i] === b[i]) i++;
    let x = a.length, y = b.length; while (x > i && y > i && a[x - 1] === b[y - 1]) { x--; y--; }
    return x - i <= 1 && y - i <= 1;
  };

  function hitsIn(text) {
    const line = ` ${flat(text).replace(/\*/g, ' ')} `, tokens = line.split(' ').filter(Boolean), found = new Set();
    for (const [id, list] of RULES) for (const w of list) {
      const open = w.endsWith('*') || sinhala(w), key = w.replace('*', '');
      if (line.includes(open ? ` ${key}` : ` ${key} `)) { found.add(id); break; }
    }
    tokens.forEach(t => (BY_PRICE[t] || []).forEach(p => found.add(p)));
    if (!found.size) for (const [id, list] of RULES) for (const w of list) {
      const key = w.replace('*', '');
      if (key.length > 4 && !key.includes(' ') && tokens.some(t => t.length > 4 && !SG.has(t) && !EN.has(t) && near(t, key))) { found.add(id); break; }
    }
    return { found, tokens };
  }

  const PLANS = ['Starter', 'Business', 'Premium', 'Basic', 'Growth', 'Pro', 'combo'];
  const TOPICS = ['web', 'month', 'table', 'reel', 'notice', 'boost', 'poster'];
  const UNSURE = ['time', 'pay', 'discount', 'place', 'hours', 'change', 'renew'];
  let topic = null; // what the visitor asked about last

  function think(text) {
    const { found, tokens } = hitsIn(text), has = id => found.has(id);
    const unsure = UNSURE.some(has), plans = PLANS.filter(has);
    let topics = TOPICS.filter(has);
    if (has('month')) topics = topics.filter(t => t === 'month' || t === 'web'); // posts and ads are part of it
    if (topics.includes('poster') && topics.includes('boost')) topics = ['boost'];
    topics = topics.slice(0, 2);
    // "How much?" on its own is about the last thing we talked about.
    const follow = !topics.length && !plans.length && !has('other') && tokens.length < 4 && has('price') && !/pa[ck]|plan/.test(flat(text)) && topic;
    if (follow) topics = [topic];
    if (topics.length) topic = topics[0];

    if (has('other')) return topics.length ? ['other', ...topics.slice(0, 1)] : ['other'];
    if (has('samples') && !has('price')) return [topics[0] === 'web' ? 'webSamples' : 'samples'];
    if (has('free') && !has('price') && !has('renew')) return ['free'];
    if (unsure && !(has('boost') && has('pay'))) {
      const known = plans.length ? plans.slice(0, 1) : topics.slice(0, 1);
      if (!has('price') && !plans.length) return ['unsure'];
      return [...(known.length ? known : ['prices']), 'unsure'];
    }
    if (plans.length) return plans.slice(0, 2);
    if (topics.length) return has('order') && !has('price') ? ['order'] : topics;
    return [['xmas', 'robot', 'contact', 'order', 'price', 'free', 'services', 'thanks', 'forwho', 'greet', 'bye', 'fine']
      .find(has) || 'lost'].map(id => ({ price: 'prices', forwho: 'services' })[id] || id);
  }

  const SG = new Set(words('mata,mage,mama,oya,oyala,oyata,oyage,oyalage,api,apita,ape,eka,ekak,eke,ekata,eken,ekaka,ona,onada,one da,kiyada,kiyd,kiyak,kohomada,kohoma,koheda,kohe,mokada,mokak,monavada,monava,mona,puluvan,puluvanda,tiyenava,tiyenavada,tiyene,tiyanava,karana,karane,karanava,hadana,hadane,hadapu,hadala,dena,dene,denava,gana,gane,ganava,na,nada,kiyana,kiyala,kiyane,kavada,kocara,kal,davas,davasak,ganan,ayubovan,istuti,stuti,stutiyi,macan,mcn,maci,mali,aiya,aya,aka,nangi,balana,vage,hari,ne,tava,den,dana,danagana,danagan,pase,kata,vena,nam,ada,heta,saha,kenek,kauda,kavuda,mila,masekata,masayakata,avurudata,adu,yanava,yanavada,bohoma,gihin,apiva,laga,ova,ov'));
  const EN = new Set(words('the,is,are,what,whats,how,much,do,does,you,your,i,im,can,could,want,need,for,my,a,an,of,to,and,where,when,which,have,make,it,please,who,thanks,thank,there,long,tell,about,with,we,us,like,get,many,will,would,offer,any,take,in,this,that,good'));
  function languageOf(text, now) {
    if (sinhala(text)) return 'si';
    const t = flat(text).split(' ');
    const sg = t.filter(w => SG.has(w) || w.length > 5 && /(nava|navada|yata|anda|enda)$/.test(w)).length, en = t.filter(w => EN.has(w)).length;
    return sg && sg >= en ? 'sg' : en ? 'en' : now;
  }

  /* ---------- The robot itself ---------- */

  const drawing = (id, peek) => `<svg class="rb" viewBox="${peek ? '4 0 112 88' : '0 0 120 136'}" aria-hidden="true">
    <defs>
      <linearGradient id="${id}g" x1=".2" y1="0" x2=".7" y2="1"><stop stop-color="#ffd892"/><stop offset=".4" stop-color="#ffab3d"/><stop offset="1" stop-color="#b75f13"/></linearGradient>
      <linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#133a29"/><stop offset="1" stop-color="#04100a"/></linearGradient>
      <linearGradient id="${id}l" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#c3ec6a"/><stop offset="1" stop-color="#4c9a3c"/></linearGradient>
    </defs>
    ${peek ? '' : `<g class="rb-body"><path d="M37 92c-3 22 6 36 23 36s26-14 23-36z" fill="url(#${id}g)"/><path d="M53 98v18l16-9z" fill="#fff8e6"/></g>
    <rect class="rb-left" x="21" y="90" width="13" height="27" rx="6.500" fill="#c06a1a"/>
    <g class="rb-arm"><rect x="86" y="68" width="13" height="30" rx="6.500" fill="#d97b20"/></g>`}
    <g class="rb-head">
      <g class="rb-leaf"><path d="M60 26V13" stroke="#4c9a3c" stroke-width="3.500" stroke-linecap="round"/><path d="M60 15C58 4 47 1 38 4c3 9 12 14 22 11z" fill="url(#${id}l)"/><path d="M60 15c0-8 8-13 17-12 0 8-8 14-17 12z" fill="#7cc04a"/></g>
      <rect x="9" y="44" width="14" height="22" rx="7" fill="#9c4f10"/><rect x="97" y="44" width="14" height="22" rx="7" fill="#9c4f10"/>
      <rect x="16" y="23" width="88" height="64" rx="27" fill="url(#${id}g)"/>
      <path d="M31 34c5-5 11-6 18-6" stroke="#fff3d6" stroke-width="4" stroke-linecap="round" fill="none" opacity=".8"/>
      <rect x="26" y="35" width="68" height="42" rx="18" fill="url(#${id}s)"/>
      <g class="rb-eyes"><g class="rb-blink"><rect x="41" y="44" width="11" height="17" rx="5.500" fill="#fff3c4"/><rect x="68" y="44" width="11" height="17" rx="5.500" fill="#fff3c4"/></g></g>
      <path class="rb-mouth" d="M53 66c4 5 10 5 14 0" stroke="#ffab3d" stroke-width="3.500" stroke-linecap="round" fill="none"/>
      <g class="rb-hat"><path d="M31 27C34 9 52-3 70 1c14 3 25 11 29 22l-8 3c-4-5-8-7-12-7l3 9z" fill="#d8322c"/><path d="M70 1c14 3 25 11 29 22l-8 3c-4-5-8-7-12-7C78 11 75 5 70 1z" fill="#a81f22"/><rect x="25" y="21" width="63" height="13" rx="6.500" fill="#fff8ea"/><circle cx="97" cy="27" r="8" fill="#fff8ea"/></g>
    </g></svg>`;

  const make = (tag, cls, text) => { const el = document.createElement(tag); if (cls) el.className = cls; if (text !== undefined) el.textContent = text; return el; };
  const box = make('div', 'bot-box');
  box.innerHTML = `
    <p class="bot-say" hidden></p>
    <button class="bot-open" type="button" aria-expanded="false" aria-controls="bot">${drawing('ra')}</button>
    <div id="bot" role="dialog" aria-labelledby="bot-name" hidden>
      <span class="bot-peek">${drawing('rb', true)}<i></i><i></i></span>
      <div class="bot-top"><p><b id="bot-name">Rawana Robot</b><small></small></p><button class="bot-x" type="button"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 4l12 12M16 4L4 16"/></svg></button></div>
      <div class="bot-lang" role="group"><button type="button" lang="si">සිංහල</button><button type="button" lang="en">English</button><button type="button" lang="si-Latn">Singlish</button></div>
      <div class="bot-log" role="log" tabindex="0"></div>
      <form class="bot-ask"><input type="text" maxlength="300" autocomplete="off" enterkeyhint="send"><button type="submit"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 3v14l13-7z"/></svg></button></form>
    </div>`;
  document.body.append(box);
  const $ = s => box.querySelector(s);
  const opener = $('.bot-open'), panel = $('#bot'), log = $('.bot-log'), form = $('.bot-ask'), input = form.firstElementChild, say = $('.bot-say');
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const xmas = document.documentElement.classList.contains('xmas');
  if (xmas) ANSWERS.greet.p.unshift(['සුබ නත්තලක්!', 'Merry Christmas!', 'Suba naththalak!']);
  const phone = matchMedia('(max-width:760px),(max-aspect-ratio:2/3)');

  /* ---------- The conversation ---------- */

  let lang = window.lang === 'en' ? 'en' : 'si', messages = [], waiting = 0;
  try { const old = JSON.parse(sessionStorage.getItem('robot')); if (old) { messages = old.messages; lang = old.lang; topic = old.topic; } } catch {}
  const pick = (t, l) => t[LANGS.indexOf(l)];
  const code = l => l === 'sg' ? 'si-Latn' : l;
  const save = () => { try { sessionStorage.setItem('robot', JSON.stringify({ messages, lang, topic })); } catch {} };

  // Yaldevi draws the long o sign wrongly, so words with it use another font.
  function write(el, text) {
    text.split(/(\s+)/).forEach(w => el.append(/[\u0ddd]/.test(w) ? make('span', 'o', w) : w));
    return el;
  }

  function planRow(plan, l) {
    if (plan.h) return write(make('li', 'bot-h'), pick(plan.h, l));
    const row = make('li'); row.append(make('b', '', plan[0]), make('strong', '', (l === 'si' ? 'රු. ' : 'Rs. ') + plan[1].toLocaleString('en-US')), write(make('span'), pick(plan[2], l)));
    return row;
  }

  function draw(m, last) {
    if (m.me) { const el = make('div', 'bot-me'); el.append(write(make('p'), m.me)); return el; }
    const el = make('div', 'bot-it'), l = m.lang, links = new Map(); let next = [];
    el.lang = code(l);
    m.ids.forEach(id => {
      const a = ANSWERS[id]; if (!a) return;
      (a.p || []).forEach(t => el.append(write(make('p'), pick(t, l))));
      if (a.list) { const ul = make('ul', 'bot-list'); a.list.forEach(t => ul.append(write(make('li'), pick(t, l)))); el.append(ul); }
      if (a.plans) { const ul = make('ul', 'bot-plans'); a.plans.forEach(p => ul.append(planRow(p, l))); el.append(ul); }
      (a.after || []).forEach(t => el.append(write(make('p'), pick(t, l))));
      (a.links || []).forEach(x => { const key = x.wa ? 'wa' : x.href; if (!links.has(key) || x.wa && !x.topic) links.set(key, x); });
      next.push(...(a.next || []));
    });
    if (links.size) {
      const row = make('div', 'bot-links');
      links.forEach(x => {
        const a = write(make('a', x.wa ? 'main' : ''), pick(x.t, l));
        const text = x.wa && (x.topic ? pick(about(x.topic), l) : x.topic === undefined && m.q);
        a.href = x.wa ? WA + (text ? '?text=' + encodeURIComponent(text) : '') : x.href;
        if (x.wa) { a.target = '_blank'; a.rel = 'noopener'; }
        if (x.href?.startsWith('#')) a.onclick = () => { if (phone.matches) close(false); };
        row.append(a);
      });
      el.append(row);
    }
    next = [...new Set(next)].filter(id => !m.ids.includes(id)).slice(0, 5);
    if (last && next.length) {
      const row = make('div', 'bot-next');
      next.forEach(id => { const b = write(make('button'), pick(CHIPS[id], l)); b.type = 'button'; b.onclick = () => ask(pick(CHIPS[id], l), [id]); row.append(b); });
      el.append(row);
    }
    return el;
  }

  function show() {
    log.replaceChildren(...messages.map((m, i) => draw(m, i === messages.length - 1)));
    if (waiting) { const d = make('div', 'bot-it bot-dots'); d.innerHTML = '<i></i><i></i><i></i>'; log.append(d); }
  }
  // A long answer is read from its first line, so bring the question to the top.
  function follow() {
    const all = [...log.children], from = all.findLast(x => x.classList.contains('bot-me')) || all[0];
    log.scrollTo({ top: from ? from.offsetTop - log.offsetTop - 12 : 0, behavior: still ? 'instant' : 'smooth' });
  }

  function labels() {
    const t = (...x) => pick(x, lang);
    panel.lang = code(lang);
    $('.bot-top small').textContent = t('අහන්න, මම උදව් කරන්නම්', 'Ask me, I can help', 'Ahanna, mama udaw karannam');
    input.placeholder = t('මෙතන type කරන්න', 'Type your question', 'Methana type karanna');
    input.setAttribute('aria-label', t('ඔයාගේ ප්‍රශ්නය', 'Your question', 'Oyage prashnaya'));
    form.lastElementChild.setAttribute('aria-label', t('යවන්න', 'Send', 'Yawanna'));
    $('.bot-x').setAttribute('aria-label', t('Chat එක වහන්න', 'Close chat', 'Chat eka wahanna'));
    opener.setAttribute('aria-label', t('Robot එක්ක chat කරන්න', 'Chat with the robot', 'Robot ekka chat karanna'));
    $('.bot-lang').setAttribute('aria-label', t('භාෂාව', 'Language', 'Bhashawa'));
    log.setAttribute('aria-label', t('කතාබහ', 'Conversation', 'Kathabaha'));
    say.replaceChildren(); write(say, xmas ? t('සුබ නත්තලක්!', 'Merry Christmas!', 'Suba naththalak!') : t('මොනවද දැනගන්න ඕන?', 'Need any help?', 'Monawada danaganna ona?'));
    [...$('.bot-lang').children].forEach((b, i) => b.setAttribute('aria-pressed', String(LANGS[i] === lang)));
  }

  function speak(l) { // the visitor chose a language: say everything again in it
    lang = l; messages.forEach(m => { if (m.ids) m.lang = l; });
    labels(); show(); save();
  }

  function ask(text, ids) {
    text = text.trim(); if (!text || waiting) return;
    if (!ids) { const l = languageOf(text, lang); if (l !== lang) { lang = l; labels(); } }
    else if (TOPICS.includes(ids[0])) topic = ids[0];
    let answer = ids || think(text);
    if (answer[0] === 'lost') { // "Sinhala please", "in English"
      const l = /sinhala|සිංහල/i.test(text) ? 'si' : /english|ඉංග්/i.test(text) ? 'en' : '';
      if (l) { lang = l; labels(); answer = ['tongue']; }
    }
    messages.push({ me: text }); if (messages.length > 60) messages.splice(0, 2);
    waiting = 1; box.classList.add('think'); show(); follow();
    setTimeout(() => {
      waiting = 0; messages.push({ ids: answer, lang, q: text });
      box.classList.remove('think'); box.classList.add('talk'); setTimeout(() => box.classList.remove('talk'), 1400);
      show(); follow(); save();
      if (ids && !phone.matches) input.focus({ preventScroll: true });
    }, still ? 150 : 650);
  }

  function open() {
    if (!messages.length) messages.push({ ids: ['greet'], lang });
    say.hidden = true; panel.hidden = false; box.classList.add('open'); opener.setAttribute('aria-expanded', 'true');
    show(); log.scrollTop = log.scrollHeight; if (messages.length > 1) follow();
    // On a phone the keyboard would cover the greeting, so wait for a tap.
    (phone.matches ? $('.bot-x') : input).focus({ preventScroll: true });
  }
  function close(back = true) {
    panel.hidden = true; box.classList.remove('open'); opener.setAttribute('aria-expanded', 'false');
    if (back) opener.focus({ preventScroll: true });
  }

  opener.onclick = open;
  $('.bot-x').onclick = () => close();
  panel.addEventListener('keydown', e => { if (e.key === 'Escape') { e.stopPropagation(); close(); } });
  form.onsubmit = e => { e.preventDefault(); if (waiting) return; const v = input.value; input.value = ''; ask(v); };
  [...$('.bot-lang').children].forEach((b, i) => { b.onclick = () => speak(LANGS[i]); });
  addEventListener('langchange', () => speak(window.lang));

  // Keep the panel above the phone keyboard.
  const view = window.visualViewport;
  if (view) {
    const normal = view.scale;
    const fit = () => {
      const zoomed = view.scale > normal * 1.05, h = zoomed ? innerHeight : view.height;
      box.style.setProperty('--h', h + 'px');
      box.style.setProperty('--b', (zoomed ? 0 : Math.max(0, innerHeight - view.height - view.offsetTop)) + 'px');
      box.classList.toggle('short', h < 520 * (parseFloat(getComputedStyle(input).fontSize) / 17 || 1));
    };
    view.addEventListener('resize', fit); view.addEventListener('scroll', fit); fit();
  }

  // The eyes follow the mouse.
  if (!still && matchMedia('(hover:hover)').matches) addEventListener('pointermove', e => {
    const r = (panel.hidden ? opener : $('.bot-peek')).getBoundingClientRect(), x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2, d = Math.hypot(x, y) || 1, far = Math.min(1, d / 160);
    box.style.setProperty('--ex', (x / d * 6 * far).toFixed(1) + 'px'); box.style.setProperty('--ey', (y / d * 4 * far).toFixed(1) + 'px');
  }, { passive: true });

  labels();
  // Say hello once per visit.
  let greeted = messages.length > 0;
  try { greeted ||= sessionStorage.getItem('robot-hello'); } catch {}
  if (!greeted) setTimeout(() => {
    if (!panel.hidden) return;
    say.hidden = false; try { sessionStorage.setItem('robot-hello', '1'); } catch {}
    setTimeout(() => { say.hidden = true; }, 7000);
  }, 5000);
})();
