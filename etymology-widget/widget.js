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
const system = ({ ground = { light: "#FFFFFF", dark: "#1F1F1F" }, well = { light: "#F4F4F4", dark: "#2C2C2C" }, ink = { light: "#1A1A1A", dark: "#EFEFEF" }, gray = { light: "#1A1A1AB3", dark: "#EFEFEFB3" }, accent = ink, muted = { light: "#1A1A1A9E", dark: "#EFEFEF8C" } } = {}) => {
  const t = (s, font, weight, o = {}) => Text(String(s), { font, weight, color: ink, lineLimit: 1, ...o }), pill = (label, color, { icon, font = 15, ...o }) => HStack({ spacing: 6, clip: "capsule", ...o }, icon ? Icon(icon, { font: 17, weight: "semibold", color }) : null, t(label, font, "semibold", { color, padding: { trailing: icon ? 4 : 0 } }));
  return { ground, well, ink, gray, accent, muted, t, second: (s, font = 15, o = {}) => t(s, font, "regular", { color: gray, ...o }),
    main: (label, action, args, o = {}) => Button({ action, args }, pill(label, ground, { height: 40, padding: { horizontal: 16 }, background: ink, ...o })),
    quiet: (label, action, args, o = {}) => Button({ action, args }, pill(label, ink, { height: 32, padding: { horizontal: 12 }, border: { color: { color: ink, opacity: 0.2 }, width: 1 }, ...o })),
    round: (icon, label, action, args, o = {}) => Button({ action, args }, Icon(icon, { label, font: 17, color: gray, width: 32, height: 32, ...o })),
    root: { containerBackground: { linear: [ground, ground] }, tint: accent, color: ink, lineGap: 3, padding: 4, ...FULL } }; };

const P = (light, dark) => ({ light, dark });
const { t, second, quiet, round, accent, root } = system({ ground: P("#FFC79B", "#3C1E01"), well: P("#FFB06E", "#512A01"), ink: P("#321800", "#FEEFE3"), gray: P("#321800BF", "#FEEFE3B8"), accent: P("#6B3900", "#FFB578"), muted: P("#321800B8", "#FEEFE39E") });
// the layers of the word, each one a step deeper
const STRATA = [P("#FFB06E", "#512A01"), P("#F79C52", "#63350A"), P("#EC8A3C", "#774314")];
const LEFT = { maxWidth: "infinity", frameAlign: "leading" };

// word, meaning, parts [piece, language, gloss], the story
const WORDS = [
  ["kütüphane", "library", [["kütüb", "Arabic", "books"], ["hane", "Persian", "house"]], "A “house of books”. Kütüb is the plural of kitap, from the Arabic root k-t-b, “to write”."],
  ["pazartesi", "Monday", [["pazar", "Persian", "market"], ["erte", "Turkish", "the next day"], ["-si", "Turkish", "its"]], "“The day after market”: Sunday was market day, so Monday became pazar ertesi."],
  ["gözlük", "glasses", [["göz", "Turkish", "eye"], ["-lük", "Turkish", "a thing for"]], "“A thing for the eyes”. The same suffix makes tuzluk, salt cellar, out of tuz, salt."],
  ["merhaba", "hello", [["r-ḥ-b", "Arabic", "to be wide"], ["marḥaban", "Arabic", "to a wide place"]], "Short for “you have come to a roomy place”: be at ease, you are welcome."],
  ["ayakkabı", "shoe", [["ayak", "Turkish", "foot"], ["kap", "Turkish", "container"], ["-ı", "Turkish", "its"]], "Literally “the foot's container”: the vessel that the foot goes into."],
  ["yoğurt", "yogurt", [["yoğur-", "Turkish", "to knead"], ["-t", "Turkish", "makes a noun"]], "From the verb for kneading and thickening milk. English and most of Europe borrowed it."],
  ["hastane", "hospital", [["hasta", "Persian", "wounded, sick"], ["hane", "Persian", "house"]], "“House of the sick”. Persian khasta meant wounded or weary; Turkish kept “ill”."],
  ["dondurma", "ice cream", [["don-", "Turkish", "to freeze"], ["-dur-", "Turkish", "to make"], ["-ma", "Turkish", "-ing"]], "“Something made to freeze”: the verb don- made causative, then turned into a noun."],
  ["kahve", "coffee", [["qahwa", "Arabic", "wine, then coffee"], ["kahve", "Ottoman", "coffee"]], "From Istanbul the word went west: Italian caffè, French café, English coffee."],
  ["gökyüzü", "sky", [["gök", "Turkish", "heaven"], ["yüz", "Turkish", "face"], ["-ü", "Turkish", "its"]], "“The face of the heavens”. Gök also means blue, as in gök mavisi, sky blue."],
  ["bilgisayar", "computer", [["bilgi", "Turkish", "knowledge"], ["say-", "Turkish", "to count"], ["-ar", "Turkish", "-er"]], "A modern coinage, “the knowledge counter”, made to replace the loanword kompüter."],
  ["bahçe", "garden", [["bāgh", "Persian", "garden"], ["-çe", "Persian", "little"]], "“A little garden”. Bağ, a vineyard, comes from the same Persian bāgh."],
  ["cumartesi", "Saturday", [["cuma", "Arabic", "gathering"], ["erte", "Turkish", "the next day"], ["-si", "Turkish", "its"]], "Friday, cuma, is the day of gathering for prayer; Saturday is “the day after” it."],
  ["teşekkür", "thanks", [["š-k-r", "Arabic", "to thank"], ["tashakkur", "Arabic", "giving thanks"]], "Arabic tashakkur, “giving thanks”. Teşekkür ederim means “I do the thanking”."],
  ["pembe", "pink", [["penbe", "Persian", "cotton"], ["pembe", "Turkish", "cotton-coloured"]], "Pink was once “cotton-coloured”. Pamuk, cotton, comes from the same Persian word."],
  ["otobüs", "bus", [["auto-", "Greek", "self"], ["(omni)bus", "Latin", "for all"]], "Through French autobus: a self-moving omnibus, the carriage “for all”."],
];
const N = WORDS.length;
const pick = (day, skip) => WORDS[(((day * 7 + skip) % N) + N) % N];
const today = ctx => dayOf(ctx.now, ctx.timeZone);
const current = ctx => { const d = today(ctx); return pick(d, ctx.state.on === d ? ctx.state.skip : 0); };
const joined = w => w[2].map(p => p[0].replace(/^-|-$/g, "")).join(" + ");

// one layer of the strata: piece and gloss, its language at the right
const layer = (p, i, h, big) => ZStack({ align: "leading", height: h, maxWidth: "infinity", background: STRATA[i] },
  big ? HStack({ spacing: 12, padding: { horizontal: 20 } }, t(p[0], 15, "semibold"), second(p[2], 15, { ...LEFT }), second(p[1], 15))
      : VStack({ align: "leading", spacing: 6, padding: { leading: 16, trailing: 20 }, ...LEFT },
          HStack({ spacing: 6 }, t(p[0], 13, "semibold", { ...LEFT }), second(p[1], 13)), second(p[2], 13, { ...LEFT })));
const strata = (w, h, big) => VStack({ spacing: 0, maxWidth: "infinity" }, w[2].map((p, i) => layer(p, i, h / w[2].length, big)));

// the words of the days before: yesterday's, or a few
const past = (d, n, pad) => VStack({ align: "leading", spacing: 12, padding: { horizontal: pad, bottom: pad }, ...LEFT },
  second(n === 1 ? "Yesterday" : "Earlier days", 15),
  Array.from({ length: n }, (_, k) => pick(d - k - 1, 0)).map(o => HStack({ spacing: 8, ...LEFT },
    t(o[0] + " · " + o[1], 13, "semibold", { ...LEFT }), second(joined(o), 13))));

widget = {
  layout: 2,
  initialState: { skip: 0, on: null },
  refreshMinutes: 720,
  timeline(ctx) { return midnights(ctx.now); },
  actions: {
    another(ctx) { const d = today(ctx); if (ctx.state.on !== d) { ctx.state.on = d; ctx.state.skip = 0; } ctx.state.skip += 1; },
  },
  lockScreen: {
    circular: ctx => VStack({ spacing: 0 }, Icon("book-open", { font: 17 }), Text(current(ctx)[0], { font: 13, weight: "semibold", lineLimit: 1, minScale: 0.6 })),
    rectangular: ctx => { const w = current(ctx); return VStack({ align: "leading", spacing: 0, maxWidth: "infinity", frameAlign: "leading" },
      Text("Word origin", { font: 15, weight: "semibold", lineLimit: 1 }), Text(w[0] + " · " + w[1], { font: 15, lineLimit: 1, minScale: 0.6 }), Text(joined(w), { font: 15, color: "secondary", lineLimit: 1, minScale: 0.6 })); },
    inline: ctx => { const w = current(ctx); return Text((w[0] + " · " + w[1]).slice(0, 24)); },
  },
  extraWide: ctx => widget.render(ctx),
  render(ctx) {
    const f = ctx.family, w = current(ctx), W = ctx.width, H = ctx.height;
    const next = round("shuffle", "Another word", "another", undefined, { frameAlign: "topTrailing" });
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
        ZStack({ align: "topTrailing", maxWidth: "infinity" }, second("Turkish word origin", 15, { ...LEFT, height: 32 }), VStack({ margin: { top: -4, trailing: -4 } }, next)),
        t(w[0], 34, "bold", { color: accent, accentable: true, ...LEFT }),
        second(w[1], 17, { ...LEFT }),
        Spacer({ minLength: 8, maxHeight: 8 }),
        t(w[3], 15, "regular", { lineLimit: 4, ...LEFT }),
        Spacer({ minLength: 12 }),
        past(today(ctx), 1, 0)),
      strata(w, H, true));
    const xl = f === "extraLarge", d = today(ctx);
    return VStack({ ...root, fullBleed: true, padding: 0, spacing: 0, align: "leading" },
      VStack({ align: "leading", spacing: 2, padding: { horizontal: 20, top: 16 }, ...LEFT },
        ZStack({ align: "topTrailing", maxWidth: "infinity" }, second("Turkish word origin", 15, { ...LEFT, height: 32 }), next),
        t(w[0], 34, "bold", { color: accent, accentable: true, ...LEFT }),
        second(w[1], 17, { ...LEFT })),
      Spacer({ minLength: 12, maxHeight: 12 }),
      strata(w, xl ? 144 : 120, true),
      Spacer({ minLength: 12, maxHeight: 12 }),
      t(w[3], 15, "regular", { lineLimit: 4, padding: { horizontal: 20 }, ...LEFT, layoutPriority: 1 }),
      Spacer({ minLength: 12 }),
      xl ? past(d, 4, 20) : null);
  },
};
