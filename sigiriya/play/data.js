'use strict';
// The painted wall in the rock pocket, made by tools/fresco.py: metres along from the north end and up from 95 m; close = figures with a sharper picture
const FRESCO = { len: 22.6, up: 3.3, down: 1.7, y: 95, from: 174.2, see: [14.9, .9], close: [[14.3,-0.35,16.2,1.5,0,0.61965,0.23193,1],[2.55,-0.45,3.75,1.2,0.23193,0.66077,0.37842,1],[4,-0.5,5.85,1.15,0.37842,0.66077,0.60425,1],[0.78,-0.5,2.15,1.1,0.60425,0.67105,0.77148,1],[6.2,-0.65,8.05,0.95,0.77148,0.67105,0.99731,1],[10.85,-1.05,12.8,0.55,0,0.29071,0.23804,0.61965],[12.9,-0.1,14.3,1.45,0.23804,0.30099,0.40894,0.61965],[9.5,-0.25,10.95,1.25,0.40894,0.31127,0.58594,0.61965],[17.2,-0.55,19.2,0.95,0.58594,0.31127,0.83008,0.61965],[8,-0.05,9.35,1.4,0.83008,0.32155,0.99487,0.61965],[19.35,-0.4,20.75,1,0,0.00288,0.1709,0.29071],[20.7,-0.2,22,0.8,0.1709,0.08512,0.32959,0.29071]] };
// All positions are metres. X = east, N = north, origin 7.9570 N 80.7598 E. Heights: 0 = 200 m above sea level.
// Shapes of moats, ponds, tank, paths and the rock come from OpenStreetMap contributors (ODbL).

// Terrain heights every 100 m, X -1200..1200, N 1200..-1000, hex value = elevation - 180 m (SRTM terrain tiles).
const DEM = `100e0a0b0c0e0f110f0f11131928424834241e1a1814151618
0d0c0b0b0d101212100f13171f3e6d78512c221b1817181419
0b0b0a0b0c0f10111313161a28597e855833221b171a181619
0b0c0b0a0b0e11121416191a2b58747a4d2d211b1a1c1b1a19
0c0b0a090b0f0f10121316182238555638271e1e1a1b1b1b18
0e0c0b0b0b0c0c0f101113171d2533342c23201d1c1d1b1a18
0d0c0c0b0b0e1114151716181b20282927221f1e1d1d1b1a18
0d0c0c0c0c0f13161a1d1d1e2022242524211f1f201d1c1a17
100f0e0f1012161a1d1d1e1d202223232122221f1f1c191818
1918121014161a1d1e1f1f1f1e1f23232222221f1f1d1b191b
19181311141617191c1e1e1e1e1e1e22242320201e1d1b191b
1b19141314131415191e1e1e1e1e1e1e232520201e1d1c1c1d
1a1b1611151517161a1e1e1e1e1e1e1e2124211e1f1d1d1d1e
1d1b17121618191a1b1e1e1e1e1e1e1e23221e1c1d1f1e1f20
1c1b161314171a1d1d1e1e1e1e1e1e1e26211d1d1e1d1e1f20
1c1a171112181a1c1c201e1e1e1e1e1f2121201f1d1c1d2020
1a1714121115161919171a1c1c1b1a1d1d201f201f1c1f2121
1716141212141313171514181615161b20211f201f1f202122
1717171311121617181d211c17171b1e21201f201f20202122
1a1a1a151012141c1e2937251a1c2022211e1d1c1e20222123
19191a1511111419212f33221b1d1f20201f1d1c1d20222222
1b1b1a181211131419302d1b1a1b1e20201e1c1c1d20212122
1f1f1b1813111213141f1b1618181b1c1c1b1b1c1c1f202021`.split('\n');

const P = s => s.trim().split(/\s+/).map(q => q.split(',').map(Number));
const OSM = {
  moat: P('-677,-346 -674,-325 -719,-318 -609,457 -141,391 -138,409 -628,478 -744,-336'),
  moatNE: P('-98,398 -97,378 -88,372 -37,370 18,362 36,355 41,359 26,373'),
  moatS1: P('-523,-350 -413,-364 -417,-381 -452,-383 -535,-369'),
  moatS2: P('-119,-311 -100,-320 -122,-434 -251,-416 -384,-400 -384,-382 -232,-390 -146,-414'),
  moatS3: P('-398,-460 -398,-485 -307,-499 -302,-474'),
  moatS4: P('-421,-457 -424,-483 -478,-474 -473,-449'),
  tank: P('-66,-456 -40,-364 38,-338 155,-355 249,-420 279,-538 218,-607 150,-650 23,-683 -37,-656 -85,-581'),
  pondNW: P('-594,100 -599,68 -595,63 -566,58 -565,70 -554,74 -550,99 -588,105'),
  pondNE: P('-529,52 -499,48 -493,88 -537,94 -540,70 -529,67'),
  pondSE: P('-548,27 -552,-1 -507,-8 -500,35 -531,39 -533,25'),
  pondSW: P('-601,47 -607,9 -580,5 -574,46 -598,50'),
  octagon: P('-281,72 -279,59 -269,52 -257,53 -249,61 -250,75 -261,85 -274,83'),
  west1: P('-792,95 -785,117 -786,133 -782,148 -783,165 -799,175 -808,158 -815,143 -821,132 -819,119 -819,106 -810,99'),
  west2: P('-818,80 -787,73 -785,63 -790,48 -792,34 -799,17 -805,3 -817,7 -829,23 -834,33 -827,50 -823,68'),
  west3: P('-880,70 -884,61 -892,50 -894,35 -890,23 -881,20 -869,22 -860,27 -854,37 -857,50 -853,60 -851,73 -862,76 -868,72'),
  clearing: P('-653,150 -476,165 -376,160 -372,120 -349,99 -316,90 -300,92 -248,96 -226,92 -212,54 -191,40 -183,20 -170,2 -190,-33 -196,-60 -196,-95 -229,-90 -273,-84 -300,-88 -352,-60 -382,-70 -396,-105 -449,-107 -513,-100 -590,-62 -660,-52'),
  roads: [
    P('-424,-576 -402,-405 -377,-242 -353,-214 -338,-196 -289,-155 -273,-158 -259,-167'),
    P('-402,-405 -543,-382 -596,-382 -638,-366 -746,-355 -764,-336 -701,70 -641,477 -629,488 -476,472 -392,459 -206,428 -123,422 684,288'),
    P('-123,422 -120,466 -113,553 -95,635 -96,737'),
    P('1200,120 832,746 814,708 780,613 744,509 714,422 686,305 677,262 641,212 617,170 569,110 559,79 565,23 545,-37 512,-86 457,-166 395,-285 363,-318 314,-339 244,-335 134,-302 75,-289 1,-282 -39,-288 -60,-303 -67,-322 -88,-465 -96,-546 -106,-609'),
    P('-989,-756 -895,-652 -849,-618 -778,-590 -726,-592 -658,-610 -586,-581 -512,-576 -424,-576 -387,-589 -354,-593 -287,-587 -185,-589 -106,-609 -80,-635 -48,-710 37,-719 133,-721 244,-687 463,-656 531,-648 600,-612 668,-588 769,-602 828,-619 984,-634'),
    P('-1200,140 -923,106 -943,55 -955,-137 -974,-214'), P('-943,55 -860,80 -764,72 -701,70')]
};

// Water Garden axis: u runs from the west gate side toward the rock, v runs north. Origin at (-487, 40).
const uv = (u, v) => [-487 + u * .991 + v * .134, 40 - u * .134 + v * .991];
const toUV = (x, n) => { const a = x + 487, b = n - 40; return [a * .991 - b * .134, a * .134 + b * .991]; };

// view: [compass bearing the camera sits at, distance m, height angle, target lift m]
// lvl 1 shows from far, 2 from mid distance, 3 only close by.
const PLACES = [
  { id: 'gate', at: [-664, 64], h: 6, lvl: 2, view: [262, 62, 20, 2], si: 'බටහිර දොරටුව', en: 'West gate',
    t: ['රජ කාලේ මාලිගාවට ඇතුළු වුණු ලස්සනම දොරටුව මේකයි. දොරටු පහෙන් මේක රජ පවුලට වෙන් කරලා තිබුණා කියලා හිතනවා. අදත් ඔයා ටිකට් එක අරගෙන ඇතුළු වෙන්නේ මෙතනින්.', 'The grandest of five gates, thought to have been kept for the royal family. Visitors still walk in this way today.'] },
  { id: 'moat', at: [-700, -60], h: 5, lvl: 1, view: [215, 120, 24, 0], si: 'ඇතුළු දිය අගල', en: 'Inner moat',
    t: ['හතුරන්ව නවත්තන්න හාරපු අගල. පළල මීටර 23ක් විතර. මෙහි එහා පැත්තේ තිබුණු පිට අගල මීටර 52ක් විතර පළලයි, ඒක අද ගොඩක් දුරට වේලිලා.', 'Dug to stop attackers, about 23 m wide. An outer moat beyond it was about 52 m wide and is mostly dry today.'] },
  { id: 'rampart', at: [-622, 260], h: 9, lvl: 2, view: [285, 95, 22, 0], si: 'පවුර', en: 'Rampart',
    t: ['අගල හාරපු පස් ගොඩ ගහලා, ගඩොල් බැඳලා හදපු බැම්ම. පවුරු තුනකුයි අගල් දෙකකුයි එකට තමයි නගරය ආරක්ෂා කළේ.', 'An earth bank faced with brick. Three ramparts and two moats together guarded the city.'] },
  { id: 'mini', at: [-626, 26], h: 5, lvl: 2, view: [200, 70, 34, 0], si: 'කුඩා දිය උයන', en: 'Miniature water garden',
    t: ['පුංචි පොකුණු, වංගු ගහන දිය පාරවල්, පුංචි මණ්ඩප. ලොකු උයනේ පොඩි පිටපතක් වගේ. මේ කොටස පස්සේ කාලෙක, 10 සියවසෙන් පස්සේ අලුත් කරලා කියලා හිතනවා.', 'Small pools, winding channels and little pavilions, like the big garden made tiny. Parts of it may date from the 10th to 13th centuries.'] },
  { id: 'wg1', at: [-546, 48], h: 7, lvl: 1, view: [250, 125, 30, 0], si: 'පළමු දිය උයන', en: 'Water garden 1',
    t: ['L අකුරේ හැඩේ පොකුණු හතරක් මැද දූපතක්. පාර හතරක් හතර පැත්තෙන් දූපතට එනවා. ලෝකේ පරණම සැලසුම් කළ උයන්වලින් එකක්.', 'Four L-shaped ponds make an island in the middle, reached by a causeway on each side. It is among the oldest planned gardens still to be seen.'] },
  { id: 'long', at: uv(23, 0), h: 4, lvl: 3, view: [268, 40, 15, 2], si: 'දිග පොකුණු දෙක', en: 'The long pools',
    t: ['පාර දෙපැත්තේ දිග, ගැඹුරු පොකුණු දෙකක්. වතුර නිසල වෙලාවට සීගිරි ගල මේකේ පෙනෙනවා. ෆොටෝ ගන්න හොඳම තැනක්.', 'Two long, deep pools on each side of the path. When the water is still, the rock is mirrored in them.'] },
  { id: 'fountain', at: uv(50, 8), h: 4, lvl: 1, view: [236, 19, 16, .6], si: 'දිය මල්', en: 'Fountains', star: 1,
    t: ['අවුරුදු 1,500ක් පරණ දිය මල් හතරක්! පොම්ප නැහැ. ගිම්හාන මාලිගා වටේ අගල්වල වතුර මට්ටම දිය මලට වඩා ටිකක් උසයි. ඒ වතුර පොළව යට නළවලින් ඇවිත්, හිල් තියෙන හුණුගල් තහඩුවෙන් උඩට විදිනවා. ලොකු වැස්සකට අදත් මේවා වැඩ. (පේන්න ලේසි වෙන්න මෙතන ටිකක් උසට ඇඳලා.)', 'Four fountains, 1,500 years old, with no pump. The moats around the summer palaces sit slightly higher, so water runs down through buried conduits and bubbles up through a holed limestone plate. They still work after heavy rain. (Drawn a little taller here.)'] },
  { id: 'serp', at: uv(128, -9), h: 3, lvl: 3, view: [250, 38, 32, 0], si: 'ඇඹරෙන දිය පාර', en: 'Serpentine stream',
    t: ['සර්පයෙක් වගේ ඇඹරෙන නොගැඹුරු දිය පාරක්. වංගු නිසා වතුර හෙමින් ගලනවා, ලස්සනට සද්ද වෙනවා.', 'A shallow channel that winds like a snake. The bends slow the water down.'] },
  { id: 'summerS', at: uv(72, -85), h: 8, lvl: 2, view: [330, 105, 32, 0], si: 'ගිම්හාන මාලිගාව (දකුණ)', en: 'Summer palace, south',
    t: ['වතුරෙන් වට වුණු දූපතක් උඩ හදපු මාලිගාවක්. රස්නේ කාලෙට රජතුමා මෙහේ හිටියා කියලා කියනවා. වටේ අගල තමයි දිය මල්වලට වතුර දෙන්නේ.', 'A palace on an island ringed with water, said to be for the hot season. The ring moat also feeds the fountains.'] },
  { id: 'summerN', at: uv(72, 85), h: 8, lvl: 2, view: [205, 110, 34, 0], si: 'ගිම්හාන මාලිගාව (උතුර)', en: 'Summer palace, north',
    t: ['දකුණු මාලිගාවට හරියටම ගැළපෙන නිවුන් දූපත. මුළු දිය උයනම බටහිර නැගෙනහිර රේඛාවක් දෙපැත්තේ එක වගේ හදලා.', 'The twin of the southern island. The whole water garden mirrors itself along an east to west line.'] },
  { id: 'octagon', at: [-265, 68], h: 4, lvl: 2, view: [215, 62, 34, 0], si: 'අටපට්ටම් පොකුණ', en: 'Octagonal pond',
    t: ['තුන්වෙනි දිය උයනේ, ලොකු ගලක් යට තියෙන පැති අටක පොකුණ. මේ උයන අනිත් දෙකට වඩා උසින් තියෙනවා.', 'An eight-sided pond at the foot of a great boulder, in the third and highest water garden.'] },
  { id: 'inscr', at: [-238, 71], h: 13, lvl: 3, view: [195, 55, 22, 3], si: 'සෙල්ලිපි සහිත ගල', en: 'Inscription rock',
    t: ['මේ ගල යට ලෙන් තියෙනවා. ලෙන් හාමුදුරුවරුන්ට පූජා කළ අයගේ නම් ගලේ කොටලා. කාශ්‍යප රජුට කලින් ඉඳලම මෙතන ආරණ්‍යයක් තිබුණා.', 'Caves below this rock carry the names of people who gave them to monks. A monastery was here long before King Kashyapa.'] },
  { id: 'citadel', at: [-203, 1], h: 7, lvl: 2, view: [265, 60, 20, 2], si: 'ඇතුළු නුවර දොරටුව', en: 'Citadel wall and gate',
    t: ['ගලේ බෑවුම වටේ තියෙන උස පවුර. මෙතනින් එහාට ගල් උයන පටන් ගන්නවා.', 'A high wall rings the hill. Past this gate the boulder garden begins.'] },
  { id: 'dera', at: [-139, -10], h: 9, lvl: 3, view: [225, 42, 22, 2], si: 'දැරණියගල ලෙන', en: 'Deraniyagala cave',
    t: ['ලොකු ගලක් යට තියෙන ලෙනක්. මේකෙත් පරණ සිතුවම්වල සලකුණු තියෙනවා.', 'A shelter under a great boulder that also holds traces of old paintings.'] },
  { id: 'cobra', at: [-169, -80], h: 13, lvl: 2, view: [250, 34, 14, 5], si: 'නාග පෙණ ලෙන', en: 'Cobra Hood cave', star: 1,
    t: ['පෙණේ පුප්පපු නාගයෙක් වගේ ගලක්! ලෙනේ වහලේ පරණ සිතුවම් තියෙනවා. නාගුලි කියන ප්‍රධානියෙක් මේක හාමුදුරු කෙනෙක්ට පූජා කළා කියලා ක්‍රි.පූ. 2 සියවසේ සෙල්ලිපියක තියෙනවා.', 'A rock shaped like a cobra with its hood open. The ceiling has old painting, and a 2nd century BC inscription says a chief named Naguli gave the cave to a monk.'] },
  { id: 'audience', at: [-141, -108], h: 7, lvl: 2, view: [330, 34, 30, 1], si: 'රාජ සභා ගල', en: 'Audience Hall rock',
    t: ['ලොකු ගලක උඩ පැත්ත කපලා සමතලා කරපු සභාවක්. මීටර 5ක් දිග සිංහාසනේ එකම ගලෙන් නෙළලා.', 'The top of one huge boulder was cut flat to make a hall. The 5 m throne is carved from the same rock.'] },
  { id: 'cistern', at: [-157, -106], h: 7, lvl: 3, view: [300, 28, 34, 1], si: 'දිය ටැංකි ගල', en: 'Cistern Rock',
    t: ['ගල උඩ ලොකු ගල් පුවරුවලින් හදපු වතුර ටැංකියක්.', 'A boulder with a water tank of large granite slabs on top.'] },
  { id: 'arch', at: [-115, -49], h: 9, lvl: 2, view: [292, 26, 12, 2], si: 'ගල් ආරුක්කුව', en: 'Boulder arch 1',
    t: ['ලොකු ගල් දෙකක් එකට හේත්තු වෙලා. පාර යන්නේ ඒ දෙක මැද්දෙන්. මෙතන ඉඳලා තමයි ඇත්තටම නගින්න පටන් ගන්නේ.', 'Two great boulders lean together and the path runs between them. The real climb starts here.'] },
  { id: 'terrace', at: [-96, 4], h: 8, lvl: 2, view: [262, 95, 26, 0], si: 'හෙල්මළු උයන', en: 'Terraced gardens',
    t: ['ගල පාමුල පියගැට වගේ කපලා, ගඩොල් බැමි බැඳලා හදපු උයන. කඳු පල්ලමේ පස් හේදිලා යන්නේ නැහැ.', 'The slope at the foot of the rock is cut into steps held by brick walls, in rough rings around the rock.'] },
  { id: 'preach', at: [-129, 164], h: 8, lvl: 3, view: [250, 48, 24, 1], si: 'බණ කියන ගල', en: 'Preaching Rock',
    t: ['හාමුදුරුවරු බණ දේශනා කළා කියලා කියන, ගලේ කපපු වේදිකා තියෙන තැන.', 'A boulder with platforms cut into it, where monks are said to have preached.'] },
  { id: 'mirror', surf: [160, 79.6], h: 5, lvl: 1, view: [262, 46, 8, 0], si: 'කැටපත් පවුර', en: 'Mirror Wall', star: 1,
    t: ['මුහුණ පේන තරමට ඔප දාපු පවුරක්! උස මීටර 3ක් විතර. බිතු සිතුවම් බලන්න ආපු අය මේකේ කවි ලිව්වා. ඒ තමයි සීගිරි කුරුටු ගී.', 'Once polished so well it shone like a mirror, about 3 m high. Visitors who came to see the paintings scratched poems on it, the famous Sigiri graffiti.'] },
  { id: 'stairs', surf: [179, 86], h: 6, lvl: 3, view: [236, 30, 4, 0], si: 'වංගු පඩිපෙළ', en: 'Spiral stairs',
    t: ['සිතුවම් ළඟට නගින යකඩ පඩිපෙළවල් දෙක. එකකින් නගිනවා, අනිකෙන් බහිනවා. මේවා අලුත් කාලේ හදපු ඒවා.', 'Two modern iron staircases, one up and one down, to the paintings.'] },
  { id: 'fresco', surf: [186.5, 95.5], h: 6, lvl: 1, view: [228, 10, 2, 0], si: 'සීගිරි බිතු සිතුවම්', en: 'Frescoes', star: 1,
    t: ['වලාකුළු මැද්දෙන් මල් අරගෙන එන සීගිරි ළඳුන්. සෙල්ලිපිවල 500ක් ගැන කියනවා, අද ඉතුරු 19යි. (මේ ඇත්ත සිතුවම්වල ෆොටෝ, ගත්තේ Cherubino. ෆොටෝ එක බිත්තියකට ගළපලා තියෙන්නේ, ඒ නිසා අතර දුර ඇත්ත තැනට වඩා වෙනස් වෙන්න පුළුවන්.)', 'Women rising from clouds with flowers. Old verses speak of 500, and 19 remain. (These are photos of the real paintings, taken by Cherubino. They were joined into one wall for this map, so the gaps between them may differ from the real place.)'] },
  { id: 'bees', surf: [118, 121], h: 5, lvl: 3, view: [335, 46, 4, 0], si: 'බඹර වද', en: 'Giant honeybee nests',
    t: ['ගලේ එල්ලිලා තියෙන ලොකු බඹර වද. සද්ද නොකර යන්න කියලා බෝඩ් ගහලා තියෙන්නේ මේ නිසා!', 'Big wild honeybee nests hang from the cliff. This is why signs ask visitors to stay quiet.'] },
  { id: 'lion', at: [37, 69], y: 88, h: 9, lvl: 1, view: [4, 34, 13, 2], si: 'සිංහ පාද', en: "Lion's Paws", star: 1,
    t: ['ඉස්සර මෙතන ගලෙන් එළියට එන යෝධ සිංහයෙක් හිටියා. නගින්න ඕන වුණේ සිංහයාගේ කට ඇතුළෙන්! ඔළුව කඩා වැටිලා, අද ඉතුරු පාද දෙක විතරයි. "සීගිරිය" කියන නමත් ආවේ "සිංහ ගිරි" කියන එකෙන්.', 'A giant lion once came out of the rock here, and the stairs went up through its mouth. The head has fallen and only the paws remain. The name Sigiriya comes from Sinha-giri, Lion Rock.'] },
  { id: 'climb', surf: [70, 124], h: 5, lvl: 3, view: [25, 60, 8, 0], si: 'අන්තිම පඩිපෙළ', en: 'The last stairs',
    t: ['ගලේ උතුරු පැත්තේ යකඩ පඩිපෙළ. පහළ ඉඳලා උඩටම පඩි 1,200ක් විතර.', 'Iron stairs up the north face. The whole climb is about 1,200 steps.'] },
  { id: 'palace', at: [-6, 23], y: 161, h: 7, lvl: 1, view: [215, 85, 32, -4], si: 'රජ මාලිගාව', en: 'Sky palace', star: 1,
    t: ['පොළවේ ඉඳලා මීටර 180ක් විතර උඩ, ගල මුදුනේ මාලිගාවක්! කාශ්‍යප රජතුමා (ක්‍රි.ව. 477–495) හැදුවේ. මුදුන හෙක්ටයාර 1.5ක් විතර. අද ඉතුරු ගඩොල් අත්තිවාරම් විතරයි.', 'A palace on top of the rock, about 180 m above the plain, built by King Kashyapa (AD 477 to 495). The top covers about 1.5 hectares and only brick foundations are left.'] },
  { id: 'throne', at: [42.2, 0], y: 151, h: 3, lvl: 3, view: [80, 20, 24, 0], si: 'ගල් ආසනය', en: 'Stone seat',
    t: ['ගලෙන්ම කපපු ආසනයක්. මෙතන ඉඳලා නැගෙනහිර උයන් දිහා බලන්න පුළුවන්.', 'A seat cut from the rock itself, looking over the eastern gardens.'] },
  { id: 'pool', at: [7, -58], y: 143, h: 4, lvl: 1, view: [195, 62, 38, 0], si: 'ගල මුදුනේ පොකුණ', en: 'Summit pool',
    t: ['ගල හාරලා හදපු පොකුණ, මීටර 27ක් දිග, 21ක් පළල. මුදුනේ වතුර ගබඩා කළේ මෙතන.', 'Cut out of solid rock, 27 m by 21 m, and most likely used to store water.'] },
  { id: 'sgarden', at: [-7, -92], y: 139, h: 4, lvl: 2, view: [175, 70, 34, 0], si: 'මුදුනේ උයන්', en: 'Summit gardens',
    t: ['දකුණු පැත්තට පියගැට වගේ බහින උයන්. මෙතන ඉඳලා සීගිරි වැව පේනවා.', 'Garden terraces that step down to the south, with a view of the tank below.'] },
  { id: 'aligala', at: [212, 32], h: 13, lvl: 2, view: [60, 60, 20, 3], si: 'අලිගල ලෙන', en: 'Aligala shelter',
    t: ['සීගිරියේ පරණම කතාව මෙතන. අවුරුදු 5,000කට විතර කලින් මිනිස්සු මේ ලෙනේ ජීවත් වුණා.', 'The oldest story at the site. People lived in this shelter around 5,000 years ago.'] },
  { id: 'tank', at: [95, -500], h: 4, lvl: 1, view: [150, 420, 20, 0], si: 'සීගිරි වැව', en: 'Sigiriya tank',
    t: ['ගලට දකුණින් තියෙන, මිනිස්සු හදපු වැව. අගලට වතුර සම්බන්ධ වුණෙත් මේ වැවෙන්.', 'A man-made lake south of the rock. It was linked to the moats.'] },
  { id: 'pidu', at: [262, 1010], h: 26, lvl: 1, view: [18, 210, 15, 14], si: 'පිදුරංගල', en: 'Pidurangala',
    t: ['කිලෝමීටරයක් විතර උතුරින් තියෙන ගල. සීගිරිය හොඳටම පේන තැන. කාශ්‍යප රජු සීගිරිය ගත්තම හාමුදුරුවරු මෙහෙට ගියා කියලා කියනවා.', 'The rock about 1 km north, with the best view of Sigiriya. Monks are said to have moved here when Kashyapa took over Sigiriya.'] },
  { id: 'mapa', at: [-245, -735], h: 24, lvl: 1, view: [40, 260, 22, 0], si: 'මාපාගල', en: 'Mapagala',
    t: ['වැවට එහා පැත්තේ කන්දක තියෙන පරණ බලකොටුවක නටබුන්.', 'The remains of a fort on a hill beyond the tank.'] },
  { id: 'museum', at: [-880, 0], h: 10, lvl: 2, view: [240, 120, 24, 0], si: 'සීගිරි කෞතුකාගාරය', en: 'Museum',
    t: ['මුළු සීගිරියේම පොඩි ආකෘතියක් මෙතන බලන්න පුළුවන්. නගින්න කලින් යන්න හොඳයි.', 'Has a model of the whole site. Worth a stop before the climb.'] }
];

const ANIMALS = [
  { id: 'elephant', at: [268, -478], h: 4, view: [235, 27, 12, 1.4], si: 'වන අලි', en: 'Wild elephants',
    t: ['හවසට වැව් අයිනට එන අලි රංචුව. ලංකාවේ අලින්ගෙන් ගොඩක් අයට දළ නැහැ.', 'A herd at the edge of the tank. Most Sri Lankan elephants have no tusks.'] },
  { id: 'macaque', at: [31, 84.4], y: 85, h: 1.3, view: [350, 5.4, 12, .3], si: 'රිළව්', en: 'Toque macaques',
    t: ['ඔළුවේ කොණ්ඩේ තොප්පියක් වගේ. සීගිරියේ හැම තැනම ඉන්නවා. කෑම බෑග් එක බලාගන්න!', 'Hair like a little cap. They are all over Sigiriya, so mind your snacks.'] },
  { id: 'langur', at: [-120, 12], h: 1.4, on: 1, view: [225, 7.5, 12, .1], si: 'හැලි වඳුරෝ', en: 'Grey langurs',
    t: ['අළු ඇඟ, කළු මූණ, දිග වල්ගය. ගස් උඩ ඉඳලා කොළ කනවා.', 'Grey coat, black face and a long tail. Leaf eaters of the treetops.'] },
  { id: 'purple', at: [150, 92], h: 1.4, on: 1, view: [70, 7.5, 12, .1], si: 'කළු වඳුරා', en: 'Purple-faced langur',
    t: ['ලංකාවේ විතරක් ඉන්න වඳුරෙක්. දකින්න ටිකක් අමාරුයි, වඳ වෙන තර්ජනයක් තියෙනවා.', 'Lives only in Sri Lanka, shy and endangered.'] },
  { id: 'peacock', at: uv(140, 11), h: 3, view: [232, 8, 11, .8], si: 'මොණරු', en: 'Peafowl',
    t: ['පිල් විදහගෙන නටන මොණරෙක්. වැස්ස එන්න කලින් තමයි වැඩියෙන්ම නටන්නේ කියලා අපේ අය කියනවා.', 'A peacock with its train fanned out. Village talk says they dance before rain.'] },
  { id: 'croc', at: [-694, -20], h: 3, water: 1, view: [215, 11, 17, 0], si: 'හැල කිඹුලා', en: 'Mugger crocodile',
    t: ['අගලේ අදත් කිඹුල්ලු ඉන්නවා. රජ කාලේ ආරක්ෂාවට දැම්මා කියලා කතාවක් තියෙනවා.', 'Marsh crocodiles are still seen in the moat, mostly at night.'] },
  { id: 'monitor', at: uv(22, 14.2), h: 1.3, view: [335, 4.6, 20, 0], si: 'කබරගොයා', en: 'Water monitor',
    t: ['පොකුණු අයිනේ හෙමින් ඇවිදින ලොකු කටුස්සෙක් වගේ සතා. මිනිස්සුන්ට කරදරයක් නැහැ.', 'A big lizard that walks the edges of the pools. It leaves people alone.'] },
  { id: 'deer', at: [-470, 142], h: 3, view: [200, 12, 12, .8], si: 'තිත් මුවෝ', en: 'Spotted deer',
    t: ['උයන් අයිනේ තණකොළ කන මුව රංචුවක්.', 'A small herd feeding at the garden edge.'] },
  { id: 'egret', at: [-505, 78], h: 1.8, water: 1, view: [190, 9, 9, .4], si: 'කොක්කු', en: 'Egrets',
    t: ['පොකුණේ මාළු අල්ලන සුදු කොක්කු.', 'White egrets fishing in the ponds.'] },
  { id: 'eagle', fly: 1, h: 6, view: [250, 14, 6, 0], si: 'රාජාලියා', en: 'Serpent eagle',
    t: ['ගල උඩින් රවුම් ගහන සිළු සර්ප රාජාලියා.', 'Crested serpent eagles circle above the rock.'] },
  { id: 'hornbill', at: [-222, 52], h: 1.2, on: 1, view: [225, 5.5, 4, 0], si: 'පෝරු කෑදැත්තා', en: 'Malabar pied hornbill',
    t: ['හොට උඩ තව හොටක් වගේ තියෙන ලොකු කුරුල්ලා.', 'A large bird with a second "horn" on top of its bill.'] }
];

const TOUR = ['gate', 'wg1', 'long', 'fountain', 'octagon', 'arch', 'cobra', 'audience', 'terrace', 'mirror', 'fresco', 'lion', 'climb', 'palace', 'pool', 'sgarden'];

const SOURCES = [
  ['OpenStreetMap', 'https://www.openstreetmap.org/#map=17/7.9570/80.7580'],
  ['Central Cultural Fund, Sigiriya', 'https://sites.google.com/view/sigiriyaccf/home'],
  ['Wikipedia: Sigiriya', 'https://en.wikipedia.org/wiki/Sigiriya'],
  ['Newswire: how the fountains work (2025)', 'https://www.newswire.lk/2025/10/03/new-findings-on-how-sigiriyas-ancient-fountains-work/'],
  ['Trishan Soza: ramparts and moats', 'https://trishansoz.com/sigiriya/sigiriya-ramparts-moats.html'],
  ['Rough Guides: Sigiriya', 'https://www.roughguides.com/sri-lanka/cultural-triangle/sigiriya-around/'],
  ['Lonely Planet: summit', 'https://www.lonelyplanet.com/points-of-interest/summit/1395627'],
  ['Wild Sri Lanka: animals at Sigiriya', 'https://www.thewildlifediaries.com/things-to-do-in-sigiriya-for-nature-lovers/'],
  ['Pidurangala Vihara (Wikipedia)', 'https://en.wikipedia.org/wiki/Pidurangala_Vihara'],
  ['Birding trip report near Sigiriya, 2024', 'https://blueeyedbirding.blogspot.com/2024/04/sri-lanka-with-birds-wildlife-nature_0128780526.html'],
  ['Jetwing: birds around Sigiriya', 'https://www.jetwinghotels.com/islandinsider/top-five-things-to-do-in-sigiriya/'],
  ['Poly Haven: photo textures and plant models (CC0)', 'https://polyhaven.com/license'],
  ['Photos of the frescoes: Cherubino, Wikimedia Commons', 'https://commons.wikimedia.org/wiki/File:Sigiriya_frescos_05.JPG'],
  ['Licence of those photos: CC BY-SA 3.0', 'https://creativecommons.org/licenses/by-sa/3.0/'],
  ['Photo of the Cobra Hood painting: Prof Ranga Sai, Wikimedia Commons', 'https://commons.wikimedia.org/wiki/File:Frescoes_at_Sigiriya-at_cobra_cave,_Sri_lanka.jpg'],
  ['Licence of that photo: CC BY-SA 4.0', 'https://creativecommons.org/licenses/by-sa/4.0/'],
  ['Rock photo: psychoslave, Wikimedia Commons (CC BY-SA 4.0)', 'https://commons.wikimedia.org/wiki/File:Sri_Lanka_Photo030.jpg'],
  ['Rock photo: Maadhil, Wikimedia Commons (CC BY-SA 4.0)', 'https://commons.wikimedia.org/wiki/File:Historical_Sigiriya_Rock.jpg'],
  ['Rock photo: Andres Larin (Saaremees), Wikimedia Commons (CC BY-SA 4.0)', 'https://commons.wikimedia.org/wiki/File:Sigiriya_Fortress-Srilanka-Andres_Larin.jpg'],
  ['Rock photo: Balou46, Wikimedia Commons (CC BY-SA 3.0)', 'https://commons.wikimedia.org/wiki/File:LK-sigiriya-fels-01.jpg'],
  ['Rock photo: V. Epiney, Wikimedia Commons (CC BY-SA 2.0)', 'https://commons.wikimedia.org/wiki/File:Sigir%C3%AEya_Lion_Rock_(36231936082).jpg'],
  ['Rock photo: dronepicr (1), Wikimedia Commons (CC BY 2.0)', 'https://commons.wikimedia.org/wiki/File:Sigiriya_lion_rock_aerial_(29448590113).jpg'],
  ['Rock photo: dronepicr (2), Wikimedia Commons (CC BY 2.0)', 'https://commons.wikimedia.org/wiki/File:Sigiriya_lion_rock_Luftbild_(29781058870).jpg'],
  ['Rock photo: dronepicr (3), Wikimedia Commons (CC BY 2.0)', 'https://commons.wikimedia.org/wiki/File:Sigiriya_Luftbild_(29781064900).jpg'],
  ['Licences of the rock photos: CC BY-SA 4.0', 'https://creativecommons.org/licenses/by-sa/4.0/'],
  ['CC BY-SA 3.0', 'https://creativecommons.org/licenses/by-sa/3.0/'],
  ['CC BY-SA 2.0', 'https://creativecommons.org/licenses/by-sa/2.0/'],
  ['CC BY 2.0', 'https://creativecommons.org/licenses/by/2.0/'],
  ['Terrain heights: SRTM terrain tiles', 'https://registry.opendata.aws/terrain-tiles/']
];
