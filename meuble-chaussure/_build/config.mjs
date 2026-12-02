// =====================================================================
//  MEUBLE CHAUSSURE — data shared by every landing page (/m/ /p/ /c/ /l/*)
//  Edit here, then run:  node _build/build.mjs
//  The main page (/index.html) is NOT generated: change it by hand.
// =====================================================================

export const SITE = {
  // n8n workflow "MEUBLE CHAUSSURE — Orders" (same endpoint as the main page)
  ORDER_ENDPOINT: "https://riva12.app.n8n.cloud/webhook/meuble-order",
  PIXEL_ID: "1246005087204855", // Riva shop
  GA4_ID: "G-Q0P60S1T2Y",
  CLARITY_ID: "ysi4v9x8kb",
};

// EDIT: prices in DA — keep the same values in /index.html and in n8n "Prepare Order"
export const PRICE = {
  "2": { noir: 10900, blanc: 10900, beige: 10900 },
  "3": { noir: 14900, blanc: 14900, beige: 14900 },
  "4": { noir: 17400, blanc: 17900, beige: 17900 },
};
export const SIZE_NAME = { "2": "2 طوابق", "3": "3 طوابق", "4": "4 طوابق" };
// EDIT: size pre-selected in the order form (Dec 2026: "3", was "4"). Delivery stays «للدار».
export const DEFAULT_SIZE = "3";
export const COLOR_NAME = { noir: "أسود", blanc: "أبيض", beige: "بيج" };
export const COLOR_HEX = { noir: "#151515", blanc: "#ffffff", beige: "#e7d8c2" };

export const DEPTH_CM = "11.7";

// EDIT: size of each model in cm (h = height/length, w = width). "" = unknown → column hidden.
export const DIMS = {
  "2": { h: "", w: "" },
  "3": { h: "", w: "" },
  "4": { h: "", w: "" },
};

// EDIT: pairs of shoes each model holds. "" = unknown →
//   the pairs column, the "كم من زوج تدي؟" question and the LP-C family count stay hidden.
export const PAIRS = { "2": "", "3": "", "4": "" };

// EDIT: delivery price per wilaya in DA: [home, desk] — Noest Express, same values as n8n "Prepare Order"
export const DELIVERY = { "1": [1500, 1100], "2": [1000, 800], "3": [1000, 800], "4": [1000, 700], "5": [1000, 700], "6": [1000, 700], "7": [1000, 600], "8": [1200, 900], "9": [1000, 600], "10": [1000, 600], "11": [2000, 1500], "12": [1000, 800], "13": [1000, 800], "14": [1000, 800], "15": [800, 600], "16": [600, 500], "17": [1000, 800], "18": [1000, 600], "19": [1000, 600], "20": [1000, 700], "21": [1000, 600], "22": [1000, 800], "23": [1000, 800], "24": [1000, 800], "25": [1000, 800], "26": [1000, 800], "27": [1000, 800], "28": [1000, 600], "29": [1000, 800], "30": [1100, 900], "31": [800, 600], "32": [1200, 800], "33": [1900, 1500], "34": [1000, 800], "35": [1000, 600], "36": [1000, 800], "37": [1700, 1000], "38": [1000, 700], "39": [1100, 800], "40": [1000, 700], "41": [1000, 800], "42": [900, 500], "43": [1000, 800], "44": [900, 700], "45": [1200, 800], "46": [1000, 800], "47": [1100, 800], "48": [1000, 800], "49": [1500, 1000], "50": [1700, 1300], "51": [1100, 800], "52": [1300, 1000], "53": [1800, 1200], "54": [1300, 990], "55": [1100, 800], "56": [1800, 1300], "57": [1500, 1100], "58": [1300, 1000] };
export const DELIVERY_TIME = "24 حتى 48 ساعة";
export const WILAYAS_COUNT = 58;
export const MAX_QTY = 5;

// EDIT: true ONLY once Noest confirms the customer may open the box before paying.
//   true → LP-D badge «تشوفها قبل ما تخلص» + the FAQ «نقدر نشوفها قبل ما نخلص؟» appear.
export const SEE_BEFORE_PAY = false;

// EDIT: WhatsApp number, international format without "+" (e.g. "213555123456").
//   "" → every WhatsApp button stays hidden (LP-D questions, LP-B rawda bulk orders).
export const WHATSAPP = "";

// EDIT: real customer clips (C5). Put the file in /video/ (and an optional poster .webp in /img/).
//   tags = which LP-B concepts show this clip as "same identity" (dar, 3ers, hdia, chaqa, rawda).
//   Empty list → the "+500" block is shown instead.
//   only: true → shown ONLY on the LP-B pages named in tags (not on LP-A / LP-D). wilaya "" → no wilaya shown.
export const CUSTOMERS = [
  // { video: "c5-1.mp4", poster: "c5-1.webp", wilaya: "سطيف", tags: ["dar"] },
  { video: "c5-1.mp4", poster: "c5-1.webp", wilaya: "", tags: ["dar"] }, // Drive «FeedBack MB 1» (1.mp4), cropped to the customer footage
];
export const PROOF = { count: "+500", text: "جزائري جرّبوها وعجبتهم.", quote: "«روعة، ما يديش بلاصة كاع، وكاليتي فور»" };

// Creative slots: drop a file with this name in /video/ (or /img/ for .webp) and rebuild.
//   Missing file → the page uses the fallback written next to it in build.mjs.
export const SLOTS = {
  m_hero: "m-hero.mp4",      // LP-A top: tape measure behind the door, 10–15 s, no sound (C1)
  p_hero: "p-hero.mp4",      // LP-C top: UGC problem → drawers opening (C8–C11)
  strength: "c2.mp4",        // sturdiness: open/close again and again, press on a full drawer (C2), 10 s
  sizes_img: "c4.webp",      // size table creative (C4), optional
  count_img: "c11.webp",     // family count creative (C11), optional
  // LP-B: video/l-<concept>.mp4 + img/l-<concept>.webp, story: img/story-1.webp … story-3.webp
};

// v2 creative slots (LP-A, LP-C, LP-B dar). Missing file → the block uses its fallback or stays hidden;
//   `node _build/build.mjs` prints the list of files still missing.
export const SLOTS_V2 = {
  m_solid: "m-solid.mp4",     // LP-A ?a=solid top: the real sturdiness test, uncut (SOLID ad)
  p_drawer: "p-drawer.webp",  // LP-C mechanism: close-up of a tilted drawer with a shoe standing in it
  p_before: "p-before.webp",  // LP-C before/after: the SAME entrance, before…
  p_after: "p-after.webp",    //   …and after (both needed, otherwise the block stays hidden)
  // LP-B dar: img/l-dar.webp = hero (couple in an empty house, NO product)
  //           img/l-dar-1.webp, img/l-dar-2.webp = product in a clean entrance
};

// EDIT: real customer comments only (LP-A proof block). Empty list and no CUSTOMERS clips → block hidden.
//   { text: "…", name: "Amina", wilaya: "سطيف" }  — copy the words as the customer wrote them.
export const REVIEWS = [
];

// LP-C · «فوضى الدخلة» · problem aware · S3 · A1 + A2
export const LP_C = {
  title: "الصبابط مبعثرين في الدخلة؟ | خزانة صبابط رقيقة — الدفع عند الاستلام",
  h1: "الصبابط مبعثرين في الدخلة كل يوم؟",
  lead: "كل واحد ينحّي صباطو ويخلّيه قدام الباب… والدخلة تولّي فوضى.",
  cta: "نحب نرتّب الدخلة",
  problemTitle: "كل يوم نفس الحكاية",
  problem: ["تتعثر فيهم.", "الضيف يشوفهم أول حاجة.", "والرفوف العادية تاكل البلاصة."],
  mechTitle: "الأدراج مايلين: الصباط يتحط واقف وياكل بلاصة قليلة",
  mechDepth: "عمقها 11.7 سم برك",
  beforeAfterTitle: "نفس الدخلة، قبل وبعد",
};

// LP-A · «الآلية» · solution / product aware · S4
export const LP_A = {
  title: "11.7 سم برك، تدخل ورا الباب | خزانة صبابط — الدفع عند الاستلام",
  h1: "11.7 سم برك… تدخل ورا الباب",
  lead: "حطّ المترا وشوف: الباب يتسكّر فوقها.",
  dimsTitle: "واش يدخل عندي؟",
  dimsLine: "قيس البلاصة: تحتاج غير 12 سم عمق",
  steps: ["تضغط على الدرج", "الدرج يميل", "الصباط يتحط واقف"],
  reviewsTitle: "واش قالو الزبائن",
  // ?a=solid (SOLID ad): only the top changes
  solid: { h1: "مصنوعة باش تدوم", lead: "MDF متين، مفصلات حديد، ورجلين عاليين." },
};

// LP-A top video captions [seconds, text] — written for the temporary cut video/m-hero.mp4.
//   When you drop the real C1 (already subtitled), set this to [] so the text is not shown twice.
export const M_HERO_CAPTIONS = [
  [0, "عمقها 11.7 سم برك"],
  [2, "الأدراج مايلين: الصباط يتحط واقف"],
  [6, "تتحل بالضغط"],
  [7.5, "وتدخل ورا الباب"],
];

// LP-B "life moment" pages: /l/<slug>/
//   Rules from the table: no «فوضى» / «رتّب», headline never starts with «11.7 سم».
export const CONCEPTS = {
  // LP-B «الدار الجديدة» · identity · S5 · A3 — v2 layout (the product is NOT shown on the first screen)
  dar: {
    v2: true,
    title: "دخلت لدارك الجديدة؟ | خزانة صبابط رقيقة",
    h1: "دخلت لدارك الجديدة؟ ابدا من الباب.",
    lead: "المدخل هو أول حاجة يشوفها الضيف، وأول حاجة تشوفها انت كل ما ترجع.",
    storyTitle: "أول أيام في الدار الجديدة",
    story: ["الكراتن في كل بلاصة.", "الدار مازالت فارغة.", "والدخلة هي أول بلاصة تتعاودو فيها كل يوم."],
    revealTitle: "أول قطعة حطّها في الدخلة",
    colorsLine: "3 ألوان تمشي مع دارك الجديدة",
    mechLine: "11.7 سم: تدخل حتى في الكولوارات الضيقة",
  },
  "3ers": {
    title: "ليستة الجهاز ناقصة حاجة | خزانة صبابط رقيقة",
    h1: "ليستة الجهاز ناقصة حاجة.",
    lead: "الصالون، المطبخ، الطقم… وقليل اللي يفكّر في الدخلة. خزانة صبابط رقيقة تكمّل جهاز الدار الجديدة.",
  },
  hdia: {
    title: "هدية للدار الجديدة | خزانة صبابط رقيقة",
    h1: "هدية للدار الجديدة، يستعملوها كل يوم.",
    lead: "معزوم لعرس ولا لدار جديدة؟ هدية تبان وتنفع كل صباح. توصلك لعنوانك، تخلّص كي توصلك، وتهديها بيدك.",
    gift: true,
  },
  chaqa: {
    title: "شقتك الجديدة | خزانة صبابط رقيقة",
    h1: "شقتك الجديدة تستاهل دخلة نقية.",
    lead: "خزانة صبابط رقيقة تلقالها بلاصة حتى في كولوار قصير، وما تاكلش من بلاصة الشقة.",
  },
  rawda: {
    title: "صبابط الذراري في الروضة | خزانة صبابط رقيقة",
    h1: "كل صباح، صبابط الذراري عند باب الروضة.",
    lead: "خزانة صبابط رقيقة تتحط في الكولوار ولا في المدخل، وكل طفل يلقى صباطو كي يخرج.",
    bulk: true,
  },
};
