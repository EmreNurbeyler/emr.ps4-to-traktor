const FULL = { maxWidth: "infinity", maxHeight: "infinity" };
const DAY = 86400000;
const dayAt = (year, month, day) => Date.UTC(year, month - 1, day) / DAY;
const FORMATS = new Map(), formatOf = (locale, options) => { const key = locale + JSON.stringify(options); if (!FORMATS.has(key)) FORMATS.set(key, new Intl.DateTimeFormat(locale, options)); return FORMATS.get(key); };
const dayOf = (when, zone) => {
  if (typeof when === "string" && /^\d{4}-\d{2}-\d{2}([T ][\d:.]+)?$/.test(when)) return dayAt(+when.slice(0, 4), +when.slice(5, 7), +when.slice(8, 10));
  if (typeof when === "number" && Math.abs(when) < 1e7) return when;
  const date = new Date(typeof when === "number" && when >= 1e9 && when < 4e9 ? when * 1000 : when ?? NaN), p = {};
  if (isNaN(date)) return NaN;
  for (const { type, value } of formatOf("en-US", { timeZone: zone, year: "numeric", month: "numeric", day: "numeric" }).formatToParts(date)) p[type] = +value;
  return dayAt(p.year, p.month, p.day);
};
const midnights = (now, n = 3) => Array.from({ length: n }, (_, i) => { const d = new Date(now); return { at: new Date(d.getFullYear(), d.getMonth(), d.getDate() + i + 1).getTime() + 1000, state: {} }; });
const dice = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o }), pill = (label, color, { icon, font = 15, ...o }) => HStack({ spacing: 6, clip: "capsule", ...o }, icon ? Icon(icon, { font: 17, weight: "semibold", color }) : null, t(label, font, "semibold", { color, padding: { trailing: icon ? 4 : 0 } }));
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    main: (label, action, args, o = {}) => Button({ action, args }, pill(label, ground, { height: 40, padding: { horizontal: 16 }, background: ink, ...o })),
    quiet: (label, action, args, o = {}) => Button({ action, args }, pill(label, ink, { height: 32, padding: { horizontal: 12 }, border: { color: { color: ink, opacity: 0.2 }, width: 1 }, ...o })),
    round: (icon, label, action, args, o = {}) => Button({ action, args }, Icon(icon, { label, font: 17, color: gray, width: 32, height: 32, ...o })),
    root: { containerBackground: { linear: [ground, ground] }, tint: accent, color: ink, lineGap: 3, padding: 4, ...FULL } }; };

const P = (light, dark) => ({ light, dark });
const { t, second, quiet, accent, root } = system({ ground: P("#FFC79B", "#3C1E01"), well: P("#FFB06E", "#512A01"), ink: P("#321800", "#FEEFE3"), gray: P("#321800BF", "#FEEFE3B8"), accent: P("#6B3900", "#FFB578"), muted: P("#321800B8", "#FEEFE39E") });
// the layers of the word, each one a step deeper
const STRATA = [P("#FFB06E", "#512A01"), P("#F79C52", "#63350A"), P("#EC8A3C", "#774314")];
const LEFT = { maxWidth: "infinity", frameAlign: "leading" };
// the four origins of the big widget's buttons
const LANGS = ["Turkish", "Arabic", "Persian", "French"];

// word, meaning, parts [piece, language, gloss], the story, its origins
const WORDS = [
  ["kütüphane", "library", [["kütüb", "Arabic", "books"], ["hane", "Persian", "house"]], "A “house of books”. Kütüb is the plural of kitap, from the Arabic root k-t-b, “to write”.", ["Arabic", "Persian"]],
  ["pazartesi", "Monday", [["pazar", "Persian", "market"], ["erte", "Turkish", "the next day"], ["-si", "Turkish", "its"]], "“The day after market”: Sunday was market day, so Monday became pazar ertesi.", ["Persian", "Turkish"]],
  ["gözlük", "glasses", [["göz", "Turkish", "eye"], ["-lük", "Turkish", "a thing for"]], "“A thing for the eyes”. The same suffix makes tuzluk, salt cellar, out of tuz, salt.", ["Turkish"]],
  ["merhaba", "hello", [["r-ḥ-b", "Arabic", "to be wide"], ["marḥaban", "Arabic", "to a wide place"]], "Short for “you have come to a roomy place”: be at ease, you are welcome.", ["Arabic"]],
  ["ayakkabı", "shoe", [["ayak", "Turkish", "foot"], ["kap", "Turkish", "container"], ["-ı", "Turkish", "its"]], "Literally “the foot's container”: the vessel that the foot goes into.", ["Turkish"]],
  ["yoğurt", "yogurt", [["yoğur-", "Turkish", "to knead"], ["-t", "Turkish", "makes a noun"]], "From the verb for kneading and thickening milk. English and most of Europe borrowed it.", ["Turkish"]],
  ["hastane", "hospital", [["hasta", "Persian", "wounded, sick"], ["hane", "Persian", "house"]], "“House of the sick”. Persian khasta meant wounded or weary; Turkish kept “ill”.", ["Persian"]],
  ["dondurma", "ice cream", [["don-", "Turkish", "to freeze"], ["-dur-", "Turkish", "to make"], ["-ma", "Turkish", "-ing"]], "“Something made to freeze”: the verb don- made causative, then turned into a noun.", ["Turkish"]],
  ["kahve", "coffee", [["qahwa", "Arabic", "wine, then coffee"], ["kahve", "Ottoman", "coffee"]], "From Istanbul the word went west: Italian caffè, French café, English coffee.", ["Arabic"]],
  ["gökyüzü", "sky", [["gök", "Turkish", "heaven"], ["yüz", "Turkish", "face"], ["-ü", "Turkish", "its"]], "“The face of the heavens”. Gök also means blue, as in gök mavisi, sky blue.", ["Turkish"]],
  ["bilgisayar", "computer", [["bilgi", "Turkish", "knowledge"], ["say-", "Turkish", "to count"], ["-ar", "Turkish", "-er"]], "A modern coinage, “the knowledge counter”, made to replace the loanword kompüter.", ["Turkish"]],
  ["bahçe", "garden", [["bāgh", "Persian", "garden"], ["-çe", "Persian", "little"]], "“A little garden”. Bağ, a vineyard, comes from the same Persian bāgh.", ["Persian"]],
  ["cumartesi", "Saturday", [["cuma", "Arabic", "gathering"], ["erte", "Turkish", "the next day"], ["-si", "Turkish", "its"]], "Friday, cuma, is the day of gathering for prayer; Saturday is “the day after” it.", ["Arabic", "Turkish"]],
  ["teşekkür", "thanks", [["š-k-r", "Arabic", "to thank"], ["tashakkur", "Arabic", "giving thanks"]], "Arabic tashakkur, “giving thanks”. Teşekkür ederim means “I do the thanking”.", ["Arabic"]],
  ["pembe", "pink", [["penbe", "Persian", "cotton"], ["pembe", "Turkish", "cotton-coloured"]], "Pink was once “cotton-coloured”. Pamuk, cotton, comes from the same Persian word.", ["Persian"]],
  ["otobüs", "bus", [["omnibus", "Latin", "for all"], ["autobus", "French", "motor bus"]], "Through French autobus: a self-moving omnibus, the carriage “for all”.", ["French"]],
  ["kardeş", "sibling", [["karın", "Turkish", "womb"], ["-daş", "Turkish", "sharing"]], "Karındaş, “one who shares the womb”, worn down to kardeş. The same -daş makes arkadaş.", ["Turkish"]],
  ["kitap", "book", [["k-t-b", "Arabic", "to write"], ["kitāb", "Arabic", "book"]], "The root k-t-b also gives kâtip, a clerk, and mektup, a letter: all about writing.", ["Arabic"]],
  ["kalem", "pen", [["kalamos", "Greek", "reed"], ["qalam", "Arabic", "reed pen"]], "First a reed cut to write with. Arabic took it from Greek kalamos; now it is any pen.", ["Arabic"]],
  ["hayvan", "animal", [["ḥ-y-y", "Arabic", "to live"], ["ḥayawān", "Arabic", "living being"]], "Literally “a living thing”. The same root gives hayat, life.", ["Arabic"]],
  ["dünya", "world", [["d-n-w", "Arabic", "to be near"], ["dunyā", "Arabic", "the nearer one"]], "“The nearer one”: this world, as against the world to come, ahiret.", ["Arabic"]],
  ["hafta", "week", [["haft", "Persian", "seven"], ["-a", "Persian", "a group of"]], "A group of seven days. Haft is kin to Greek hepta and Latin septem.", ["Persian"]],
  ["şeker", "sugar", [["śarkarā", "Sanskrit", "grit"], ["shakar", "Persian", "sugar"]], "Sanskrit śarkarā meant gravel, for sugar's grains. Via Arabic sukkar it became sugar.", ["Persian"]],
  ["çarşı", "market", [["chār", "Persian", "four"], ["sū", "Persian", "side, way"]], "“Four ways”: a market where streets meet from all sides, as in Kapalıçarşı.", ["Persian"]],
  ["çay", "tea", [["chá", "Chinese", "tea"], ["chāy", "Persian", "tea"]], "Chinese chá came overland as Persian chāy. By sea it came as tea, from Min Chinese te.", ["Persian"]],
  ["şoför", "driver", [["chauffer", "French", "to heat"], ["-eur", "French", "one who"]], "The first chauffeurs stoked the boilers of steam cars. Car drivers kept the name.", ["French"]],
  ["bisiklet", "bicycle", [["bi-", "Latin", "two"], ["kyklos", "Greek", "wheel"], ["-ette", "French", "little"]], "French bicyclette, “a little two-wheel”, built from Latin, Greek and French parts.", ["French"]],
  ["kravat", "tie", [["Hrvat", "Croatian", "a Croat"], ["cravate", "French", "neckcloth"]], "Croat soldiers in 1600s France wore knotted scarves, and Paris named the scarf after them.", ["French"]],
  ["abajur", "lampshade", [["abattre", "French", "to lower"], ["jour", "French", "daylight"]], "Abat-jour was first a slanted window that throws light down, then a lamp's shade.", ["French"]],
  ["tirbuşon", "corkscrew", [["tirer", "French", "to pull"], ["bouchon", "French", "cork"]], "French tire-bouchon, “pull-cork”, spelled in Turkish just as it sounds.", ["French"]],
  ["fermuar", "zip", [["fermer", "French", "to close"], ["fermoir", "French", "clasp"]], "A French fermoir is a clasp, as on a bag or a book. Turkish gave the word to the zip.", ["French"]],
  ["asansör", "lift", [["ascension", "French", "a rising"], ["-eur", "French", "one who"]], "French ascenseur, “one that rises”, from Latin ascendere, to climb.", ["French"]],
  // Turkish
  ["buzdolabı", "fridge", [["buz", "Turkish", "ice"], ["dolap", "Persian", "cupboard"], ["-ı", "Turkish", "its"]], "An “ice cupboard”. Dolap is Persian dūlāb, which first meant a water wheel.", ["Turkish", "Persian"]],
  ["öğretmen", "teacher", [["öğret-", "Turkish", "to teach"], ["-men", "Turkish", "one who"]], "Coined in the 1930s language reform for “one who teaches”, in place of muallim.", ["Turkish"]],
  ["okul", "school", [["oku-", "Turkish", "to read"], ["-l", "Turkish", "makes a noun"]], "A 1930s coinage from oku-, to read, shaped to echo French école.", ["Turkish"]],
  ["uçak", "plane", [["uç-", "Turkish", "to fly"], ["-ak", "Turkish", "a thing that"]], "“The flier”: coined in the 1930s from uç-, to fly, in place of tayyare.", ["Turkish"]],
  ["kahvaltı", "breakfast", [["kahve", "Arabic", "coffee"], ["altı", "Turkish", "under"]], "Kahve altı, “under the coffee”: the food that lines the stomach before coffee.", ["Turkish", "Arabic"]],
  ["yemek", "food, meal", [["ye-", "Turkish", "to eat"], ["-mek", "Turkish", "-ing"]], "Simply the verb “to eat”, which also became the word for food and a meal.", ["Turkish"]],
  ["içecek", "drink", [["iç-", "Turkish", "to drink"], ["-ecek", "Turkish", "to be"]], "“What is to be drunk”: the future form of iç-, to drink, used as a noun.", ["Turkish"]],
  ["doğum günü", "birthday", [["doğ-", "Turkish", "to be born"], ["-um", "Turkish", "-ing"], ["gün", "Turkish", "day"]], "“Day of being born”. Doğu, east, where the sun is born, comes from doğ- too.", ["Turkish"]],
  ["batı", "west", [["bat-", "Turkish", "to sink, set"], ["-ı", "Turkish", "makes a noun"]], "Where the sun sinks, bat-. Doğu, east, is where it is born, doğ-.", ["Turkish"]],
  ["yolcu", "traveller", [["yol", "Turkish", "road"], ["-cu", "Turkish", "one who"]], "“A road person”. The same suffix makes sütçü, milkman, and kitapçı, bookseller.", ["Turkish"]],
  ["ağabey", "elder brother", [["ağa", "Turkish", "elder, lord"], ["bey", "Turkish", "sir"]], "Two titles of respect in one word, said abi in everyday speech.", ["Turkish"]],
  ["sevgili", "beloved", [["sev-", "Turkish", "to love"], ["-gi", "Turkish", "makes a noun"], ["-li", "Turkish", "with"]], "“One with love”: sevgi, love, from sev-, plus -li, having.", ["Turkish"]],
  ["bilmece", "riddle", [["bil-", "Turkish", "to know"], ["-mece", "Turkish", "a game of"]], "A “knowing game”. The same -mece is in bulmaca, crossword, from bul-, to find.", ["Turkish"]],
  ["dolma", "stuffed dish", [["dol-", "Turkish", "to fill"], ["-ma", "Turkish", "-ed"]], "“Filled”: vegetables stuffed with rice. Sarma, from sar-, to wrap, is its cousin.", ["Turkish"]],
  // Arabic
  ["mektup", "letter", [["k-t-b", "Arabic", "to write"], ["maktūb", "Arabic", "written"]], "“A thing written”. Kitap, book, and kâtip, clerk, grow from the same root.", ["Arabic"]],
  ["mutfak", "kitchen", [["ṭ-b-kh", "Arabic", "to cook"], ["maṭbakh", "Arabic", "cooking place"]], "The prefix ma- makes places: maṭbakh is where the cooking is done.", ["Arabic"]],
  ["selam", "greeting", [["s-l-m", "Arabic", "to be safe"], ["salām", "Arabic", "peace"]], "Peace, as a greeting. The root s-l-m also gives İslam and Müslüman.", ["Arabic"]],
  ["hesap", "bill, sum", [["ḥ-s-b", "Arabic", "to count"], ["ḥisāb", "Arabic", "reckoning"]], "A reckoning. Hesap lütfen asks for the bill; muhasebe, accounting, shares the root.", ["Arabic"]],
  ["sabah", "morning", [["ṣ-b-ḥ", "Arabic", "to dawn"], ["ṣabāḥ", "Arabic", "morning"]], "Arabic for morning. Sabahlar hayrolsun, “may mornings be good”, is an old greeting.", ["Arabic"]],
  ["fikir", "idea", [["f-k-r", "Arabic", "to think"], ["fikr", "Arabic", "thought"]], "Arabic fikr, thought. Düşünce is the Turkish word built from düşün-, to think.", ["Arabic"]],
  ["kelime", "word", [["k-l-m", "Arabic", "to speak"], ["kalima", "Arabic", "a word"]], "One spoken thing. Kelam, speech, comes from the same root.", ["Arabic"]],
  ["tarih", "history, date", [["ʾ-r-kh", "Arabic", "to date"], ["taʾrīkh", "Arabic", "dating"]], "First the act of dating events; it grew to mean history itself.", ["Arabic"]],
  ["sabun", "soap", [["sapo", "Latin", "soap"], ["ṣābūn", "Arabic", "soap"]], "Latin sapo reached Arabic as ṣābūn and Turkish as sabun: the same word as soap.", ["Arabic"]],
  ["acaba", "I wonder", [["ʿ-j-b", "Arabic", "to marvel"], ["ʿajaban", "Arabic", "how strange"]], "An Arabic “how strange!” that Turkish turned into “I wonder”. Acayip is its cousin.", ["Arabic"]],
  ["nazar", "evil eye", [["n-ẓ-r", "Arabic", "to look"], ["naẓar", "Arabic", "a look"]], "Just “a look”. The blue nazar boncuğu guards against the envious one.", ["Arabic"]],
  ["kalp", "heart", [["q-l-b", "Arabic", "to turn over"], ["qalb", "Arabic", "heart"]], "From a root for turning over, as the heart turns and beats.", ["Arabic"]],
  ["kalabalık", "crowd", [["kalaba", "Arabic", "a crowd"], ["-lık", "Turkish", "-ness"]], "Arabic qalaba, a throng, with the Turkish -lık added.", ["Arabic", "Turkish"]],
  // Persian
  ["karpuz", "watermelon", [["khar", "Persian", "donkey, big"], ["buza", "Persian", "melon"]], "“Donkey melon”: khar names things big and coarse. Russian arbuz is the same word.", ["Persian"]],
  ["padişah", "sultan", [["pād", "Persian", "master"], ["shāh", "Persian", "king"]], "“Master king”, the title of the Ottoman sultans. Şahane, splendid, is “kingly”.", ["Persian"]],
  ["hoş geldin", "welcome", [["khosh", "Persian", "pleasant"], ["gel-", "Turkish", "to come"], ["-din", "Turkish", "you did"]], "“You came pleasantly”: Persian hoş, nice, with the Turkish verb gel-, to come.", ["Persian", "Turkish"]],
  ["aferin", "well done", [["āfarīdan", "Persian", "to create"], ["āfarīn", "Persian", "praise"]], "Persian āfarīn, praise and blessing; now what a teacher says for a good answer.", ["Persian"]],
  ["kervansaray", "caravan inn", [["kārwān", "Persian", "caravan"], ["sarāy", "Persian", "palace, inn"]], "A “caravan palace”: an inn on the trade roads. English took both halves.", ["Persian"]],
  ["ateşkes", "ceasefire", [["ātash", "Persian", "fire"], ["kes-", "Turkish", "to cut"]], "“Fire, cut”: Persian ateş, fire, with the Turkish verb kes-, to stop.", ["Persian", "Turkish"]],
  ["çeşme", "fountain", [["chashm", "Persian", "eye"], ["chashma", "Persian", "spring"]], "A spring is an eye of the earth in Persian; Turkish çeşme is a fountain.", ["Persian"]],
  ["pehlivan", "wrestler", [["Pahlav", "Persian", "Parthia"], ["pahlavān", "Persian", "hero"]], "First a Parthian hero; now the oil wrestlers of Kırkpınar.", ["Persian"]],
  ["pazarlık", "haggling", [["bāzār", "Persian", "market"], ["-lık", "Turkish", "the act of"]], "The art of the market: what you do in the çarşı before you pay.", ["Persian", "Turkish"]],
  ["tezgâh", "counter", [["dast", "Persian", "hand"], ["gāh", "Persian", "place"]], "Dastgāh, “the place of the hands”: a workbench, a loom, a shop counter.", ["Persian"]],
  // French
  ["kuaför", "hairdresser", [["coiffe", "French", "headdress"], ["-eur", "French", "one who"]], "French coiffeur, the one who dresses the coiffe, the hair.", ["French"]],
  ["pantolon", "trousers", [["Pantalone", "Italian", "a stage role"], ["pantalon", "French", "trousers"]], "Named after Pantalone, a comic old man of Italian theatre in long tight hose.", ["French"]],
  ["döviz", "currency", [["deviser", "French", "to divide"], ["devise", "French", "motto, bill"]], "French devise, a motto, then a bill of exchange: money of another country.", ["French"]],
  ["kuzen", "cousin", [["consobrinus", "Latin", "aunt's child"], ["cousin", "French", "cousin"]], "Latin consobrinus, child of a mother's sister, worn down by French to cousin.", ["French"]],
  ["jeton", "token", [["jeter", "French", "to throw"], ["jeton", "French", "counter"]], "Counters cast onto a reckoning board; Turkish kept it for phone and metro tokens.", ["French"]],
  ["pardösü", "overcoat", [["par", "French", "by, over"], ["dessus", "French", "on top"]], "French pardessus, “over the top”: the coat worn over everything else.", ["French"]],
  ["bulvar", "boulevard", [["bolwerk", "Dutch", "rampart"], ["boulevard", "French", "wide street"]], "Paris laid wide streets where its ramparts, Dutch bolwerk, had stood.", ["French"]],
  ["lise", "high school", [["Lykeion", "Greek", "a school"], ["lycée", "French", "high school"]], "Aristotle taught at the Lykeion in Athens; France named its schools after it.", ["French"]],
  ["vapur", "ferry", [["vapor", "Latin", "steam"], ["vapeur", "French", "steam"]], "Short for bateau à vapeur, steamboat. Istanbul's ferries kept the name.", ["French"]],
  ["kartpostal", "postcard", [["carte", "French", "card"], ["postale", "French", "of the post"]], "French carte postale, run together into one Turkish word.", ["French"]],
  ["randevu", "appointment", [["rendez", "French", "present"], ["vous", "French", "yourselves"]], "French rendez-vous, “present yourselves”: a meeting set ahead.", ["French"]],
  ["şarküteri", "deli", [["chair", "French", "flesh"], ["cuite", "French", "cooked"]], "French charcuterie, the shop of chair cuite, cooked meat.", ["French"]],
  ["telefon", "phone", [["tēle", "Greek", "far"], ["phōnē", "Greek", "voice"]], "“Far voice”, built from Greek in the 1800s; Turkish took it from French.", ["French"]],
];
const N = WORDS.length;
const pool = lang => WORDS.map((w, i) => i).filter(i => !lang || WORDS[i][4].includes(lang));
// a fixed shuffle of all words: each day takes the next, and all come before any repeats
const ORDER = (() => { const r = dice(1453), a = WORDS.map((w, i) => i); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; })();
const daily = day => ORDER[((day % N) + N) % N];
const pick = day => WORDS[daily(day)];
const today = ctx => dayOf(ctx.now, ctx.timeZone);
const shown = ctx => { const s = ctx.state, d = today(ctx); return s.day === d && WORDS[s.cur] ? s.cur : daily(d); };
const current = ctx => WORDS[shown(ctx)];
// a new word, from all words or from one origin: never one already seen, until all of them were
const move = (ctx, lang) => {
  const s = ctx.state, d = today(ctx), now = shown(ctx);
  let seen = (Array.isArray(s.seen) ? s.seen : []).filter(i => WORDS[i]);
  if (!seen.includes(now)) seen.push(now);
  const all = pool(lang);
  let left = all.filter(i => !seen.includes(i));
  if (!left.length) { seen = seen.filter(i => !all.includes(i)).concat(now); left = all.filter(i => i !== now); }
  if (!left.length) return;
  const next = left[Math.floor(Math.random() * left.length)];
  seen.push(next);
  s.seen = seen.slice(-N); s.day = d; s.cur = next;
};
const joined = w => w[2].map(p => p[0].replace(/^-|-$/g, "")).join(" + ");

// one layer of the strata: piece and gloss, its language at the right
const layer = (p, i, h, big) => ZStack({ align: "leading", height: h, maxWidth: "infinity", background: STRATA[i] },
  big ? HStack({ spacing: 12, padding: { horizontal: 20 } }, t(p[0], 15, "semibold"), second(p[2], 15, { ...LEFT }), second(p[1], 15))
      : VStack({ align: "leading", spacing: 6, padding: { leading: 16, trailing: 20 }, ...LEFT },
          HStack({ spacing: 6 }, t(p[0], 13, "semibold", { ...LEFT }), second(p[1], 13)), second(p[2], 13, { ...LEFT })));
const strata = (w, h, big) => VStack({ spacing: 0, maxWidth: "infinity" }, w[2].map((p, i) => layer(p, i, h / w[2].length, big)));

// the words of the days before: yesterday's, or a few
const past = (d, n, pad, bottom = pad) => VStack({ align: "leading", spacing: 12, padding: { horizontal: pad, bottom }, ...LEFT },
  second(n === 1 ? "Yesterday" : "Earlier days", 15),
  Array.from({ length: n }, (_, k) => pick(d - k - 1)).map(o => HStack({ spacing: 8, ...LEFT },
    t(o[0] + " · " + o[1], 13, "semibold", { ...LEFT }), second(joined(o), 13))));

// the new word button in four parts, one for each origin
const origins = o => HStack({ spacing: 8, maxWidth: "infinity", ...o },
  LANGS.map(l => quiet(l, "origin", { lang: l }, { maxWidth: "infinity", padding: { horizontal: 2 } })));

widget = {
  layout: 2,
  initialState: { day: null, cur: null, seen: [] },
  refreshMinutes: 720,
  timeline(ctx) { return midnights(ctx.now); },
  actions: {
    another(ctx) { move(ctx, null); },
    origin(ctx, args) { move(ctx, LANGS.includes(args?.lang) ? args.lang : null); },
  },
  leftOut: { small: ["origin"], medium: ["origin"], large: ["another"], extraLarge: ["another"] },
  lockScreen: {
    circular: ctx => VStack({ spacing: 0 }, Icon("book-open", { font: 17 }), Text(current(ctx)[0], { font: 13, weight: "semibold", lineLimit: 1, minScale: 0.6 })),
    rectangular: ctx => { const w = current(ctx); return VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" },
      Text("Word origin", { font: 15, weight: "semibold", lineLimit: 1 }), Text(w[0] + " · " + w[1], { font: 15, lineLimit: 1, minScale: 0.6 }), Text(joined(w), { font: 15, color: "secondary", lineLimit: 1, minScale: 0.6 })); },
    inline: ctx => { const w = current(ctx); return Text((w[0] + " · " + w[1]).slice(0, 24)); },
  },
  extraWide: ctx => widget.render(ctx),
  render(ctx) {
    const f = ctx.family, w = current(ctx), W = ctx.width, H = ctx.height;
    if (f === "small") return VStack({ ...root, align: "leading", spacing: 4 },
      second("Word origin", 15),
      t(w[0], 17, "bold", { color: accent, accentable: true, ...LEFT }),
      second(w[1], 15, { ...LEFT }),
      t(joined(w), 13, "semibold", { ...LEFT, minScale: 0.8 }),
      Spacer({ minLength: 0 }),
      VStack({ margin: { horizontal: -4, bottom: -4 } }, quiet("Another word", "another", undefined, { maxWidth: "infinity" })));
    const wordSize = w[0].length > 8 ? 20 : 28;
    if (f === "medium") return HStack({ ...root, fullBleed: true, padding: 0, spacing: 0 },
      VStack({ align: "leading", spacing: 4, width: W / 2, maxHeight: "infinity", padding: { leading: 20, trailing: 8, top: 20, bottom: 16 } },
        second("Word origin", 15),
        t(w[0], wordSize, "bold", { color: accent, accentable: true, ...LEFT }),
        second(w[1], 15, { ...LEFT }),
        Spacer({ minLength: 4 }),
        VStack({ margin: { leading: -4 } }, quiet("Another word", "another"))),
      strata(w, H, false));
    if (f === "extraWide") return HStack({ ...root, fullBleed: true, padding: 0, spacing: 0 },
      VStack({ align: "leading", spacing: 6, width: W / 2, maxHeight: "infinity", padding: 20 },
        second("Turkish word origin", 15, { ...LEFT }),
        t(w[0], 34, "bold", { color: accent, accentable: true, ...LEFT }),
        second(w[1], 17, { ...LEFT }),
        t(w[3], 15, "regular", { lineLimit: 4, ...LEFT, padding: { top: 6 } }),
        Spacer({ minLength: 8 }),
        past(today(ctx), 1, 0),
        Spacer({ minLength: 8 }),
        origins({ margin: { horizontal: -4, bottom: -4 } })),
      strata(w, H, true));
    const xl = f === "extraLarge", d = today(ctx);
    return VStack({ ...root, fullBleed: true, padding: 0, spacing: 0, align: "leading" },
      VStack({ align: "leading", spacing: 2, padding: { horizontal: 20, top: 16 }, ...LEFT },
        second("Turkish word origin", 15, { ...LEFT }),
        t(w[0], 34, "bold", { color: accent, accentable: true, ...LEFT }),
        second(w[1], 17, { ...LEFT })),
      Spacer({ minLength: 10, maxHeight: 10 }),
      strata(w, xl ? 120 : 96, true),
      Spacer({ minLength: 10, maxHeight: 10 }),
      t(w[3], 15, "regular", { lineLimit: 4, padding: { horizontal: 20 }, ...LEFT, layoutPriority: 1 }),
      Spacer({ minLength: 8 }),
      xl ? past(d, 4, 20, 16) : null,
      origins({ padding: { horizontal: 16, bottom: 16 } }));
  },
};
