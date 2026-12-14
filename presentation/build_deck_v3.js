// Builds Mini Wiki deck v3 (with real app screenshots). Run: node build_deck_v3.js <output.pptx>
// Screenshots live in ./screenshots (captured from the app running locally with demo data).
// Needs: pptxgenjs, react, react-dom, react-icons, sharp (npm install pptxgenjs react react-dom react-icons sharp)
const pptxgen = require("pptxgenjs");
const React = require("react");
const ReactDOMServer = require("react-dom/server");
const sharp = require("sharp");
const Lu = require("react-icons/lu");
const { applyTheme } = require("./apply_theme.js");

const OUT = process.argv[2] || "Mini_Wiki_Presentation_v3.pptx";
const fs = require("fs");
const path = require("path");
const SHOT = (n) => "image/jpeg;base64," + fs.readFileSync(path.join(__dirname, "screenshots", n + "_c.jpg")).toString("base64");
const NAMES = ["C. Narasimha", "Tharunteja", "Sonal Pandey"];
const TEST_RESULT = { count: 142, date: "12 Dec 2026", time: "8.8 s" }; // latest confirmed pytest run

const THEME = {
  name: "Mini Wiki Navy",
  headFontFace: "Segoe UI",
  bodyFontFace: "Segoe UI",
  colors: {
    dk1: "1E293B", lt1: "FFFFFF", dk2: "13254A", lt2: "EEF3FC",
    accent1: "2563EB", accent2: "9DB8F2", accent3: "C9D5E8", accent4: "15803D", accent5: "B45309", accent6: "556274",
    hlink: "2563EB", folHlink: "13254A",
  },
};
const H = THEME.colors;

const pres = new pptxgen();
pres.layout = "LAYOUT_16x9"; // 10 x 5.625 in
pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
pres.title = "Mini Wiki";
pres.author = NAMES.join(", ");
const C = pres.SchemeColor;
const INK = C.text1, NAVY = C.text2, WHITE = C.background1, TINT = C.background2;
const BLUE = C.accent1, LIGHT = C.accent2, BORDER = C.accent3, GREEN = C.accent4, AMBER = C.accent5, MUTED = C.accent6;

// ---------- Layouts ----------
pres.defineSlideMaster({
  title: "COVER",
  background: { color: NAVY },
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: 0.7, y: 1.35, w: 4.4, h: 1.0, fontSize: 54, bold: true, color: WHITE, align: "left", valign: "middle", margin: 0 }, text: "" } },
    { placeholder: { options: { name: "body", type: "body", x: 0.7, y: 2.4, w: 4.3, h: 1.15, fontSize: 20, color: TINT, align: "left", valign: "top", margin: 0 }, text: "" } },
  ],
});
pres.defineSlideMaster({
  title: "DIVIDER",
  background: { color: NAVY },
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: 0.7, y: 1.3, w: 8.6, h: 0.9, fontSize: 40, bold: true, color: WHITE, align: "left", valign: "middle", margin: 0 }, text: "" } },
    { placeholder: { options: { name: "body", type: "body", x: 0.7, y: 2.2, w: 8.6, h: 0.5, fontSize: 18, color: TINT, align: "left", valign: "top", margin: 0 }, text: "" } },
  ],
  slideNumber: { x: 9.0, y: 5.27, w: 0.5, h: 0.22, fontSize: 10, color: LIGHT, align: "right", margin: 0 },
});
pres.defineSlideMaster({
  title: "CLOSING",
  background: { color: NAVY },
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: 0.5, y: 1.1, w: 9.0, h: 1.0, fontSize: 54, bold: true, color: WHITE, align: "center", valign: "middle", margin: 0 }, text: "" } },
    { placeholder: { options: { name: "body", type: "body", x: 0.5, y: 2.15, w: 9.0, h: 0.5, fontSize: 20, color: TINT, align: "center", valign: "top", margin: 0 }, text: "" } },
  ],
});
pres.defineSlideMaster({
  title: "CONTENT",
  background: { color: WHITE },
  objects: [
    { placeholder: { options: { name: "kicker", type: "body", x: 0.5, y: 0.28, w: 9.0, h: 0.26, fontSize: 11, bold: true, color: BLUE, align: "left", valign: "middle", margin: 0 }, text: "" } },
    { placeholder: { options: { name: "title", type: "title", x: 0.5, y: 0.54, w: 9.0, h: 0.6, fontSize: 28, bold: true, color: NAVY, align: "left", valign: "middle", margin: 0 }, text: "" } },
    { text: { text: "Mini Wiki", options: { x: 0.5, y: 5.27, w: 3, h: 0.22, fontSize: 10, color: MUTED, margin: 0 } } },
  ],
  slideNumber: { x: 9.0, y: 5.27, w: 0.5, h: 0.22, fontSize: 10, color: MUTED, align: "right", margin: 0 },
});

// ---------- Icons ----------
const ICONS = {};
async function loadIcons(list) {
  for (const [name, hex] of list) {
    const svg = ReactDOMServer.renderToStaticMarkup(React.createElement(Lu[name], { color: "#" + hex, size: 256, strokeWidth: 2 }));
    const png = await sharp(Buffer.from(svg)).png().toBuffer();
    ICONS[name + hex] = "image/png;base64," + png.toString("base64");
  }
}

// ---------- Helpers ----------
let n = 0;
const id = (s) => `${s}-${++n}`;

function text(slide, t, x, y, w, h, o = {}) {
  slide.addText(t, Object.assign({ x, y, w, h, isTextBox: true, fontSize: 14, color: INK, valign: "top", margin: 0, objectName: id(o.name || "text") }, o));
}
function rrect(slide, x, y, w, h, o = {}) {
  slide.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, rectRadius: o.r || 0.08, fill: { color: o.fill || WHITE }, line: { color: o.line || BORDER, width: o.lw || 1, dashType: o.dash || "solid" }, objectName: id(o.name || "card") });
}
function label(slide, t, x, y, w, h, o = {}) {
  const shape = o.shape || pres.shapes.ROUNDED_RECTANGLE;
  const geo = shape === pres.shapes.ROUNDED_RECTANGLE ? { shape, rectRadius: o.r || 0.08 } : { shape }; // radius on an ellipse makes PowerPoint refuse the file
  slide.addText(t, {
    ...geo, x, y, w, h,
    fill: { color: o.fill || WHITE }, line: { color: o.line || BORDER, width: o.lw || 1, dashType: o.dash || "solid" },
    fontSize: o.fontSize || 12, bold: o.bold !== undefined ? o.bold : true, color: o.color || INK,
    align: o.align || "center", valign: o.valign || "middle", margin: o.margin !== undefined ? o.margin : 3, objectName: id(o.name || "label"),
  });
}
function arrow(slide, x1, y1, x2, y2, o = {}) {
  slide.addShape(pres.shapes.LINE, {
    x: Math.min(x1, x2), y: Math.min(y1, y2), w: Math.abs(x2 - x1), h: Math.abs(y2 - y1), flipH: x2 < x1, flipV: y2 < y1,
    line: { color: o.color || BLUE, width: o.width || 1.5, dashType: o.dash || "solid", endArrowType: o.noHead ? undefined : "triangle", beginArrowType: o.both ? "triangle" : undefined },
    objectName: id(o.name || "arrow"),
  });
}
function icon(slide, name, x, y, d, o = {}) {
  const bg = o.bg || TINT, fg = o.fg || H.accent1;
  slide.addShape(pres.shapes.OVAL, { x, y, w: d, h: d, fill: { color: bg }, line: { color: bg }, objectName: id("icon-circle") });
  const s = d * 0.54;
  slide.addImage({ data: ICONS[name + fg], x: x + (d - s) / 2, y: y + (d - s) / 2, w: s, h: s, altText: o.alt || name.replace(/^Lu/, "") + " icon", objectName: id("icon") });
}
function shot(slide, name, x, y, w, h, alt) {
  slide.addImage({ data: SHOT(name), x, y, w, h, altText: alt, objectName: id("screenshot-" + name) });
  slide.addShape(pres.shapes.RECTANGLE, { x, y, w, h, fill: { color: WHITE, transparency: 100 }, line: { color: BORDER, width: 1 }, objectName: id("screenshot-frame") });
}
function plainIcon(s, name, hex, x, y, d, alt) {
  s.addImage({ data: ICONS[name + hex], x, y, w: d, h: d, altText: alt, objectName: id("status-icon") });
}
function bullets(items, o = {}) {
  return items.map((t, i) => ({ text: t, options: { bullet: { indent: 14 }, fontSize: o.fontSize || 14, color: o.color || INK, paraSpaceAfter: o.space !== undefined ? o.space : 6, breakLine: i < items.length - 1 } }));
}
function content(kicker, title, section) {
  const s = pres.addSlide({ masterName: "CONTENT", sectionTitle: section });
  s.addText(kicker.toUpperCase(), { placeholder: "kicker" });
  s.addText(title, { placeholder: "title" });
  return s;
}
function subtitle(s, t) { text(s, t, 0.5, 1.14, 9.0, 0.3, { fontSize: 13, color: MUTED, name: "subtitle" }); }

function sequence(s, actors, msgs) {
  const xs = actors.map((_, i) => 1.25 + i * 1.875);
  const top = 1.58, hh = 0.42, end = 5.1;
  actors.forEach((a, i) => {
    label(s, a, xs[i] - 0.75, top, 1.5, hh, { fill: NAVY, line: NAVY, color: WHITE, fontSize: 12, r: 0.5, name: "actor" });
    arrow(s, xs[i], top + hh, xs[i], end, { color: BORDER, width: 1, dash: "dash", noHead: true, name: "lifeline" });
  });
  const y0 = top + hh + 0.4, step = (end - 0.08 - y0) / Math.max(msgs.length - 1, 1);
  msgs.forEach((m, i) => {
    const y = y0 + i * step, x1 = xs[m.from], x2 = xs[m.to];
    arrow(s, x1, y, x2, y, { color: m.ret ? MUTED : BLUE, width: m.ret ? 1.25 : 1.75, dash: m.ret ? "dash" : "solid", name: m.ret ? "reply" : "call" });
    text(s, m.t, Math.min(x1, x2) + 0.04, y - 0.27, Math.abs(x2 - x1) - 0.08, 0.25, { fontSize: 12, align: "center", valign: "bottom", name: "message" });
  });
}

async function main() {
  await loadIcons([
    ["LuBookOpen", "FFFFFF"], ["LuMonitor", H.accent1], ["LuDatabase", H.accent1], ["LuCpu", H.accent1],
    ["LuUserCog", H.accent1], ["LuPencil", H.accent1], ["LuEye", H.accent1], ["LuTriangleAlert", H.accent1], ["LuCircleCheck", H.accent1],
    ["LuHistory", H.accent1], ["LuMessageSquare", H.accent1], ["LuSearch", H.accent1], ["LuRadio", H.accent1], ["LuSparkles", H.accent1],
    ["LuCircleCheck", H.accent4], ["LuTriangleAlert", H.accent5], ["LuUsers", H.accent1], ["LuKey", H.accent1], ["LuWorkflow", H.accent1],
    ["LuShieldCheck", H.accent1], ["LuLock", H.accent1], ["LuGitCompare", H.accent1], ["LuListChecks", H.accent1], ["LuFlaskConical", H.accent1],
    ["LuHardDrive", H.accent1], ["LuCloud", H.accent1], ["LuFileText", H.accent1],
  ]);

  // 1. Cover ---------------------------------------------------------------
  pres.addSection({ title: "Introduction" });
  let s = pres.addSlide({ masterName: "COVER", sectionTitle: "Introduction" });
  text(s, "PROJECT PRESENTATION", 0.7, 1.05, 5, 0.3, { fontSize: 12, bold: true, color: LIGHT, charSpacing: 3, name: "cover-kicker" });
  s.addText("Mini Wiki", { placeholder: "title" });
  s.addText("A shared place to create, organize, and find team knowledge", { placeholder: "body" });
  text(s, "Presented by", 0.7, 3.75, 4, 0.3, { fontSize: 13, color: LIGHT, name: "presented-by" });
  text(s, NAMES.join("   ·   "), 0.7, 4.07, 7.0, 0.45, { fontSize: 19, bold: true, color: WHITE, name: "presenters" });
  shot(s, "dashboard", 5.3, 1.3, 4.3, 4.3 / 1.779, "Mini Wiki dashboard screenshot");
  text(s, "The running app, with demo data", 5.3, 1.3 + 4.3 / 1.779 + 0.08, 4.3, 0.26, { fontSize: 11, color: LIGHT, name: "cover-caption" });
  s.addNotes("Good morning. We are presenting Mini Wiki, an application that helps a team keep useful information in one place. We'll explain what users can do, how the main parts work together, and how we divided the project work.");

  // 2. Purpose and what you will learn ------------------------------------
  s = content("Introduction", "Why Mini Wiki, and What You Will See", "Introduction");
  [["LuTriangleAlert", "The problem", "Team knowledge sits in chats, files and people's heads. It is hard to find and hard to trust."],
   ["LuCircleCheck", "Our answer", "One wiki where the team writes, reviews and updates articles, and everyone can search them."]].forEach(([ic, h, d], i) => {
    const y = 1.4 + i * 1.88;
    rrect(s, 0.5, y, 4.3, 1.7, { fill: TINT, line: TINT, name: "intro-card" });
    icon(s, ic, 0.72, y + 0.24, 0.6, { bg: WHITE });
    text(s, h, 1.5, y + 0.26, 3.15, 0.38, { fontSize: 17, bold: true, color: NAVY });
    text(s, d, 1.5, y + 0.68, 3.15, 0.95, { fontSize: 14 });
  });
  text(s, "In the next few minutes", 5.2, 1.4, 4.3, 0.36, { fontSize: 17, bold: true, color: NAVY });
  ["What it does, with a quick look", "How it is built", "How an article gets published", "How data and access are protected", "Test results, limits and trade-offs"].forEach((t, i) => {
    const y = 1.92 + i * 0.64;
    label(s, String(i + 1), 5.2, y, 0.44, 0.44, { shape: pres.shapes.OVAL, fill: BLUE, line: BLUE, color: WHITE, fontSize: 13, margin: 0, name: "step-number" });
    text(s, t, 5.82, y, 3.7, 0.44, { fontSize: 15, valign: "middle", name: "learn-item" });
  });
  s.addNotes("Teams lose time looking for answers in old chats or asking the same person again. Mini Wiki puts that knowledge in one place that everyone can search.\n\nOn the right is what we will cover: what it does, how it is built, the publishing workflow, security, and finally our test results, known limits and design trade-offs. Detailed diagrams are in the appendix for questions.");

  // 3. What it does --------------------------------------------------------
  s = content("Overview", "What Mini Wiki Does", "Introduction");
  const feats = [
    ["LuHistory", "Versioned articles", "Every save kept; restore any"],
    ["LuListChecks", "Review workflow", "Approve or ask for changes"],
    ["LuSearch", "Smart search", "By words, by meaning, or both"],
    ["LuMessageSquare", "Comments and alerts", "Threads, @mentions, notifications"],
    ["LuRadio", "Live updates", "See who is viewing or editing"],
    ["LuSparkles", "Ask the Wiki (AI)", "Answers that link to sources"],
  ];
  feats.forEach(([ic, h, d], i) => {
    const x = 0.5 + (i % 2) * 2.9, y = 1.38 + Math.floor(i / 2) * 1.22;
    rrect(s, x, y, 2.75, 1.08, { name: "feature-tile" });
    icon(s, ic, x + 0.16, y + 0.17, 0.46);
    text(s, h, x + 0.74, y + 0.18, 1.95, 0.4, { fontSize: 14, bold: true, color: NAVY, valign: "middle" });
    text(s, d, x + 0.16, y + 0.68, 2.55, 0.3, { fontSize: 12, color: INK });
  });
  rrect(s, 6.4, 1.38, 3.1, 3.52, { fill: TINT, line: TINT, name: "roles-panel" });
  text(s, "Three roles", 6.62, 1.52, 2.7, 0.36, { fontSize: 16, bold: true, color: NAVY });
  [["LuUserCog", "Admin", "Editor rights, plus users, settings and Trash"],
   ["LuPencil", "Editor", "Writes, edits and reviews articles"],
   ["LuEye", "Viewer", "Reads, searches and comments"]].forEach(([ic, r, d], i) => {
    const y = 2.02 + i * 0.95;
    icon(s, ic, 6.62, y + 0.05, 0.46, { bg: WHITE });
    text(s, r, 7.22, y, 2.15, 0.3, { fontSize: 14, bold: true, color: NAVY });
    text(s, d, 7.22, y + 0.31, 2.2, 0.55, { fontSize: 12 });
  });
  s.addNotes("These are the main things a user can do. Articles keep every version. Reviewers approve or send back. Search works by words or meaning. People can comment and mention each other, and they see live who else is on a page. Ask the Wiki answers questions from articles and links the sources.\n\nThere are also collections, templates, analytics, admin settings and a Trash.\n\nThere are three roles. The backend checks the role on every request.");

  // 4. Product tour ---------------------------------------------------------
  s = content("Overview", "A Quick Look at Mini Wiki", "Introduction");
  const BW = 6.0, BH = BW / 1.779, SW = 2.7, SH = SW / 1.777;
  shot(s, "dashboard", 0.5, 1.38, BW, BH, "Dashboard screenshot");
  text(s, [{ text: "Dashboard  ", options: { bold: true, color: NAVY } }, { text: "status counts, reviews waiting, latest changes" }], 0.5, 1.38 + BH + 0.08, BW, 0.3, { fontSize: 12, name: "caption" });
  shot(s, "article", 6.8, 1.38, SW, SH, "Article page screenshot");
  text(s, [{ text: "Article  ", options: { bold: true, color: NAVY } }, { text: "contents, related pages" }], 6.8, 1.38 + SH + 0.05, SW, 0.28, { fontSize: 12, name: "caption" });
  shot(s, "search", 6.8, 3.33, SW, SH, "Search results screenshot");
  text(s, [{ text: "Search  ", options: { bold: true, color: NAVY } }, { text: "ranked, with filters" }], 6.8, 3.33 + SH + 0.05, SW, 0.28, { fontSize: 12, name: "caption" });
  s.addNotes("These are real screens from Mini Wiki running on our computer with the demo data.\n\nThe dashboard shows article counts by status, reviews waiting for you, and the latest changes. The article page has a contents list, related articles and details such as author and status. Search ranks results and lets you filter by category and tags.\n\nIf there is time at the end, we can show this live.");

  // 5. Architecture --------------------------------------------------------
  pres.addSection({ title: "How it works" });
  s = content("Architecture", "One Frontend, One Backend, One Database", "How it works");
  rrect(s, 0.5, 1.45, 1.95, 2.0, { name: "browser" });
  icon(s, "LuMonitor", 1.18, 1.6, 0.6);
  text(s, "Web app", 0.55, 2.28, 1.85, 0.34, { fontSize: 15, bold: true, color: NAVY, align: "center" });
  text(s, "React + Vite, in the browser", 0.6, 2.64, 1.75, 0.6, { fontSize: 12, color: MUTED, align: "center" });
  text(s, "Web requests", 2.45, 1.72, 0.75, 0.42, { fontSize: 11, color: MUTED, align: "center", valign: "bottom" });
  arrow(s, 2.5, 2.2, 3.15, 2.2, { both: true });
  arrow(s, 2.5, 2.75, 3.15, 2.75, { both: true, dash: "dash" });
  text(s, "Live updates", 2.45, 2.8, 0.75, 0.42, { fontSize: 11, color: MUTED, align: "center" });
  rrect(s, 3.15, 1.4, 4.2, 2.6, { fill: TINT, line: BLUE, lw: 1.25, name: "backend" });
  text(s, "FastAPI backend: one program", 3.3, 1.48, 3.9, 0.32, { fontSize: 14, bold: true, color: NAVY });
  label(s, "Checks sign-in and role on every request", 3.3, 1.86, 3.9, 0.4, { fontSize: 12, bold: false, fill: WHITE });
  ["Sign-in & users", "Articles & versions", "Reviews & comments", "Search", "AI assistant", "Live updates"].forEach((m, i) =>
    label(s, m, 3.3 + (i % 3) * 1.32, 2.4 + Math.floor(i / 3) * 0.78, 1.24, 0.66, { fontSize: 12, name: "module" }));
  arrow(s, 7.35, 2.0, 7.9, 2.0, { both: true });
  rrect(s, 7.9, 1.4, 1.6, 1.2, { name: "database" });
  icon(s, "LuDatabase", 8.45, 1.48, 0.5);
  text(s, "SQLite", 7.95, 2.0, 1.5, 0.3, { fontSize: 14, bold: true, color: NAVY, align: "center" });
  text(s, "one file", 7.95, 2.3, 1.5, 0.26, { fontSize: 12, color: MUTED, align: "center" });
  arrow(s, 7.35, 3.3, 7.9, 3.3, { dash: "dash", color: MUTED });
  rrect(s, 7.9, 2.8, 1.6, 1.2, { dash: "dash", line: MUTED, name: "ai-provider" });
  text(s, "Ollama", 7.95, 2.9, 1.5, 0.3, { fontSize: 14, bold: true, color: NAVY, align: "center" });
  text(s, "local AI model (optional)", 7.95, 3.22, 1.5, 0.6, { fontSize: 12, color: MUTED, align: "center" });
  rrect(s, 0.5, 4.25, 9.0, 0.82, { fill: TINT, line: TINT, name: "arch-note" });
  text(s, [
    { text: "Modules, not microservices. ", options: { bold: true, color: NAVY } },
    { text: "All modules run in one backend process and share one database. That keeps the project simple to run, test and demo." },
  ], 0.72, 4.3, 8.6, 0.72, { fontSize: 14, valign: "middle", name: "arch-note-text" });
  s.addNotes("The browser runs the React app. It talks to the backend in two ways: normal web requests under /api, carrying a sign-in token, and one WebSocket connection at /api/live for live updates.\n\nThe backend is one FastAPI program. Every request first passes the sign-in and role check, then goes to the module for that area. These are modules in one program, not separate microservices. They all use one SQLite database file.\n\nAI is optional. In our setup it talks to Ollama running on the same computer.");

  // 5. Workflow ------------------------------------------------------------
  s = content("Workflow", "How an Article Gets Published", "How it works");
  const wf = ["Draft", "In review", "Published", "Needs update", "Archived"];
  wf.forEach((t, i) => {
    const x = 0.5 + i * 1.875;
    label(s, t, x, 1.45, 1.5, 0.5, { r: 0.5, fontSize: 14, fill: i === 2 ? BLUE : WHITE, line: BLUE, color: i === 2 ? WHITE : NAVY, name: "status-pill" });
    if (i < wf.length - 1) arrow(s, x + 1.54, 1.7, x + 1.835, 1.7);
  });
  const IH = 1.42;
  [["LuListChecks", "Review before publishing", ["Author picks 1 to 5 reviewers", "All approve: published automatically", "Request changes: back to Draft with a note"], "reviews", 2.732, "Review queue screenshot"],
   ["LuShieldCheck", "Safe saves and history", ["Each save checks the version it started from", "If someone saved first: refused, text kept", "Old versions kept; compare and restore"], "versions", 2.573, "Version compare screenshot"],
  ].forEach(([ic, h, items, img, ratio, alt], i) => {
    const x = 0.5 + i * 4.7;
    icon(s, ic, x, 2.12, 0.44);
    text(s, h, x + 0.56, 2.12, 3.7, 0.44, { fontSize: 16, bold: true, color: NAVY, valign: "middle" });
    s.addText(bullets(items, { fontSize: 13, space: 5 }), { x, y: 2.68, w: 4.3, h: 0.85, valign: "top", margin: 0, isTextBox: true, objectName: id("workflow-points") });
    shot(s, img, x, 3.66, IH * ratio, IH, alt);
  });
  s.addNotes("This is the life of an article: draft, in review, published, and later needs update or archived.\n\nReview: the author picks one to five reviewers. When all approve, the article publishes automatically. A reviewer can request changes, which sends it back to draft with a note. An Admin setting can require review before Editors publish.\n\nSafe saves: if someone else saved first, the backend refuses the save with a conflict, and your text stays on screen.\n\nHistory: every save keeps the old text, so we can compare and restore.");

  // 6. Security ------------------------------------------------------------
  s = content("Security", "Security and Data Safety", "How it works");
  const secCols = [
    ["LuKey", "Sign-in and tokens", [
      ["Passwords are stored hashed (PBKDF2), never as plain text"],
      ["Refresh and password-reset tokens are stored hashed"],
      ["Access tokens are signed tokens (JWT), valid 8 hours"],
      ["Refresh tokens last 14 days and are revoked on logout"],
    ]],
    ["LuShieldCheck", "Access and data", [
      ["The backend checks the role on every request"],
      ["Viewers never see drafts, not even in search counts"],
      ["A save is one database transaction"],
      ["A test tries every write action with each role"],
    ]],
  ];
  secCols.forEach(([ic, h, rows], c) => {
    const x = 0.5 + c * 4.65;
    rrect(s, x, 1.4, 4.35, 3.68, { fill: c === 0 ? TINT : WHITE, line: c === 0 ? TINT : BORDER, name: "security-panel" });
    icon(s, ic, x + 0.22, 1.56, 0.52, { bg: c === 0 ? WHITE : TINT });
    text(s, h, x + 0.88, 1.6, 3.3, 0.44, { fontSize: 16, bold: true, color: NAVY, valign: "middle" });
    rows.forEach(([t], i) => {
      const y = 2.28 + i * 0.68;
      plainIcon(s, "LuCircleCheck", H.accent4, x + 0.25, y + 0.04, 0.26, "Check");
      text(s, t, x + 0.66, y, 3.5, 0.6, { fontSize: 13 });
    });
  });
  s.addNotes("Passwords are hashed with PBKDF2. Refresh tokens and password-reset tokens are also stored only as hashes, so a copy of the database does not reveal them. Access tokens are different: they are signed JWT tokens that expire after 8 hours.\n\nThe role check happens in the backend, not only by hiding buttons. An automated test calls every write action as a Viewer, an Editor and a signed-out user.\n\nThe live connection sends the token as its first message, not in the URL. Known gaps are on the limitations slide.");

  // 7. Search and AI -------------------------------------------------------
  s = content("Search and AI", "Search and AI", "How it works");
  text(s, "Three search modes", 0.5, 1.4, 4.4, 0.38, { fontSize: 16, bold: true, color: NAVY });
  [["Words", "Ranks articles by matching words (BM25)"],
   ["Meaning", "Finds similar ideas using Ollama embeddings; falls back to a simpler method if missing"],
   ["Hybrid", "Mixes both rankings"]].forEach(([h, d], i) => {
    const y = 1.9 + [0, 0.78, 1.82][i];
    label(s, h, 0.5, y, 1.1, 0.42, { r: 0.5, fill: WHITE, line: BLUE, color: NAVY, fontSize: 13, name: "mode-pill" });
    text(s, d, 1.78, y + 0.02, 3.1, 0.9, { fontSize: 13 });
  });
  text(s, "Filters: tags, category, status, author, collection, date", 0.5, 4.45, 4.4, 0.55, { fontSize: 12, color: MUTED });
  rrect(s, 5.2, 1.4, 4.3, 3.68, { fill: TINT, line: TINT, name: "ai-panel" });
  icon(s, "LuSparkles", 5.42, 1.56, 0.52, { bg: WHITE });
  text(s, "AI in this presentation", 6.08, 1.6, 3.3, 0.44, { fontSize: 16, bold: true, color: NAVY, valign: "middle" });
  text(s, [
    { text: "Configured provider: ", options: { bold: true, color: NAVY } },
    { text: "Ollama, running locally (model qwen2.5:3b)" },
  ], 5.42, 2.2, 3.9, 0.62, { fontSize: 13 });
  text(s, [
    { text: "Also supported: ", options: { bold: true, color: NAVY } },
    { text: "Google Gemini or Anthropic Claude, chosen in settings" },
  ], 5.42, 2.9, 3.9, 0.62, { fontSize: 13 });
  rrect(s, 5.42, 3.65, 3.86, 1.25, { fill: WHITE, line: BORDER, name: "privacy-box" });
  plainIcon(s, "LuTriangleAlert", H.accent5, 5.58, 3.78, 0.28, "Note");
  text(s, "Wiki text stays on the computer only when Ollama runs locally. With Gemini or Claude, questions and article text go to that provider.", 5.98, 3.74, 3.2, 1.1, { fontSize: 12 });
  s.addNotes("Search has three modes. Words ranks by matching terms. Meaning uses Ollama embeddings (the nomic-embed-text model); if they are not available it falls back to TF-IDF similarity. Hybrid mixes both. Viewers only see published articles.\n\nFor AI, this presentation uses Ollama running on the same computer, with the qwen2.5:3b model. The backend can also be set to Gemini or Claude, but then article text is sent to that company's service, so information stays local only with Ollama. AI is optional, and limited to 10 requests per minute per user.");

  // 8. Quality and limitations --------------------------------------------
  pres.addSection({ title: "Results and decisions" });
  s = content("Results", "Test Results, Limits and Next Steps", "Results and decisions");
  rrect(s, 0.5, 1.4, 2.5, 3.6, { fill: TINT, line: TINT, name: "test-panel" });
  icon(s, "LuFlaskConical", 0.7, 1.56, 0.5, { bg: WHITE });
  text(s, "Backend tests", 1.3, 1.6, 1.65, 0.42, { fontSize: 15, bold: true, color: NAVY, valign: "middle" });
  text(s, String(TEST_RESULT.count), 0.7, 2.2, 2.2, 0.9, { fontSize: 56, bold: true, color: BLUE, name: "test-count" });
  text(s, "passed, 0 failed", 0.7, 3.12, 2.2, 0.34, { fontSize: 14, bold: true, color: NAVY });
  text(s, `pytest run on ${TEST_RESULT.date}`, 0.7, 3.5, 2.2, 0.55, { fontSize: 12 });
  text(s, "No automated frontend tests yet", 0.7, 4.25, 2.2, 0.6, { fontSize: 12, color: MUTED });
  const lh = (t) => ({ text: t, options: { bold: true, color: WHITE, fill: { color: NAVY } } });
  const lr = (a, b, strong) => [{ text: a, options: { bold: !!strong, color: INK } }, { text: b, options: { color: NAVY } }];
  s.addTable([
    [lh("Known limitation"), lh("Proposed next step")],
    lr("Sign-up accepts any role, even Admin", "Sign-up always creates a Viewer; Admins assign roles", true),
    lr("One machine, SQLite, no HTTPS", "PostgreSQL and HTTPS for a shared server"),
    lr("No email: reset links go to the log", "Connect an email (SMTP) service"),
    lr("Last approval and auto-publish: two saves", "Save both in one transaction"),
    lr("Live updates in one backend process", "Shared message channel for more servers"),
    lr("No automated frontend tests", "Add component and end-to-end tests"),
  ], { x: 3.25, y: 1.4, w: 6.25, colW: [3.0, 3.25], fontSize: 12, color: INK, border: { type: "solid", color: H.accent3, pt: 0.75 }, valign: "middle", margin: [3, 7, 3, 7], rowH: 0.5, objectName: id("limits-table") });
  s.addNotes(`We ran the full backend test suite with pytest on ${TEST_RESULT.date}: ${TEST_RESULT.count} tests passed and none failed, in about ${TEST_RESULT.time}. An earlier update quoted 136; ${TEST_RESULT.count} is the latest confirmed result. There are no automated frontend tests.\n\nThe most important limitation: the sign-up form lets a new user pick any role, including Admin, and the backend accepts it. Admins can change roles later, but Admin-only role assignment is not enforced. Fixing this means sign-up should always create a Viewer.\n\nThe rest come from running locally: one machine, no HTTPS, reset links in the log, and live updates in one process.\n\nThe right-hand column is our proposal for what to do next. None of it is built yet.`);

  // 9. Design decisions ----------------------------------------------------
  s = content("Design decisions", "Design Decisions and Trade-offs", "Results and decisions");
  const dh = (t) => ({ text: t, options: { bold: true, color: WHITE, fill: { color: NAVY } } });
  const dr = (a, b, c, d) => [{ text: a, options: { bold: true, color: NAVY } }, { text: b, options: { bold: true, color: BLUE } }, c, { text: d, options: { color: MUTED } }];
  s.addTable([
    [dh("Area"), dh("We chose"), dh("Why"), dh("Trade-off")],
    dr("Architecture", "One backend with modules", "Simple to build, run and demo", "Scales as one unit"),
    dr("Database", "SQLite", "No database server to install", "One machine; bigger use needs PostgreSQL"),
    dr("Editing", "Version check on save", "No one's work is overwritten", "No live co-typing"),
    dr("Live updates", "WebSocket signals", "Instant, with little traffic", "One process only"),
    dr("AI", "Ollama by default", "Wiki text can stay local", "Needs a model installed; slower"),
  ], { x: 0.5, y: 1.4, w: 9.0, colW: [1.55, 2.3, 2.45, 2.7], fontSize: 13, color: INK, border: { type: "solid", color: H.accent3, pt: 0.75 }, valign: "middle", margin: [4, 7, 4, 7], rowH: 0.6, objectName: id("decision-table") });
  s.addNotes("Each row is one choice and what it costs. One backend with modules is simpler for a three-person team, and the module boundaries keep a later split possible. SQLite needs no server but limits us to one machine. A version check replaces live co-typing so nobody's work is lost. WebSocket signals are instant but live in one process. Ollama keeps text local but needs a model installed.");

  // 10. Team split ---------------------------------------------------------
  pres.addSection({ title: "Team" });
  s = content("Team", "Proposed Presentation Split", "Team");
  subtitle(s, "Suggested speaking order. Please adjust this to match each person's actual work.");
  [[NAMES[0], "CN", "Slides 1 to 5", ["Why we built it and what it does", "Screens, roles and how it works"]],
   [NAMES[1], "T", "Slides 6 to 8", ["Article workflow", "Security, search and AI"]],
   [NAMES[2], "SP", "Slides 9 to 11", ["Results and limits", "Choices and team hand-off"]],
  ].forEach(([nm, ini, area, items], i) => {
    const x = 0.5 + i * 3.05;
    rrect(s, x, 1.6, 2.85, 3.48, { name: "presenter-card" });
    label(s, ini, x + 0.22, 1.8, 0.66, 0.66, { shape: pres.shapes.OVAL, fill: NAVY, line: NAVY, color: WHITE, fontSize: 15, margin: 0, name: "initials" });
    text(s, nm, x + 1.02, 1.82, 1.75, 0.34, { fontSize: 15, bold: true, color: NAVY });
    text(s, area, x + 1.02, 2.16, 1.75, 0.3, { fontSize: 13, color: BLUE, bold: true });
    s.addText(bullets(items, { fontSize: 13, space: 5 }), { x: x + 0.22, y: 2.68, w: 2.45, h: 0.75, valign: "top", margin: 0, isTextBox: true, objectName: id("presenter-topics") });
    rrect(s, x + 0.18, 3.6, 2.49, 1.3, { fill: TINT, line: TINT, name: "handoff-box" });
    text(s, "Key message", x + 0.32, 3.76, 2.25, 0.3, { fontSize: 13, bold: true, color: NAVY });
    text(s, ["Mini Wiki keeps team knowledge easy to find.", "Changes are reviewed and safely saved.", "We will show the results and next steps."][i], x + 0.32, 4.12, 2.25, 0.62, { fontSize: 12, color: INK });
  });
  s.addNotes("This is a suggested split for speaking. Please change the slide ownership to match the work each person actually completed. The appendix is for questions; the final Thank You slide is slide 20.");

  // Appendix ---------------------------------------------------------------
  pres.addSection({ title: "Appendix" });
  s = pres.addSlide({ masterName: "DIVIDER", sectionTitle: "Appendix" });
  s.addText("Appendix", { placeholder: "title" });
  s.addText("Detailed design, for questions", { placeholder: "body" });
  ["Backend layers and modules", "Class diagram", "Database design", "Sequence: save an article", "Sequence: review an article", "Sequence: search", "Assumptions"].forEach((t, i) => {
    const x = 0.7 + (i % 2) * 4.3, y = 3.0 + Math.floor(i / 2) * 0.5;
    text(s, `A${i + 1}   ${t}`, x, y, 4.1, 0.4, { fontSize: 15, color: WHITE, name: "appendix-item" });
  });
  s.addNotes("These slides hold the detail behind the main talk. Use them only if questions come up.");

  // A1. Backend layers -----------------------------------------------------
  s = content("Appendix A1", "Backend Layers and Modules", "Appendix");
  [["Routers", "Check token and role"], ["Services", "Apply the rules"], ["Repositories", "Read and write data"], ["SQLAlchemy + SQLite", "One database file"]].forEach(([h, d], i) => {
    const y = 1.4 + i * 0.94;
    rrect(s, 0.5, y, 2.6, 0.74, { fill: i === 0 ? NAVY : TINT, line: i === 0 ? NAVY : TINT, name: "layer" });
    text(s, h, 0.66, y + 0.07, 2.35, 0.32, { fontSize: 14, bold: true, color: i === 0 ? WHITE : NAVY });
    text(s, d, 0.66, y + 0.38, 2.35, 0.3, { fontSize: 12, color: i === 0 ? TINT : INK });
    if (i < 3) arrow(s, 1.8, y + 0.76, 1.8, y + 0.92, { width: 1.25 });
  });
  const mh = (t) => ({ text: t, options: { bold: true, color: WHITE, fill: { color: NAVY } } });
  const mr = (a, b) => [{ text: a, options: { bold: true, color: NAVY } }, b];
  s.addTable([
    [mh("Module"), mh("What it does")],
    mr("Sign-in & users", "Sign-in, tokens, password reset, user admin"),
    mr("Articles & versions", "Create, edit, Trash, history, compare, restore"),
    mr("Reviews & comments", "Reviews, comments, @mentions, notifications"),
    mr("Search & knowledge", "Search, related articles, analytics, templates"),
    mr("AI assistant", "Ask, summarise, writing help, tag ideas"),
    mr("Live updates", "Presence and change signals"),
  ], { x: 3.45, y: 1.4, w: 6.05, colW: [2.0, 4.05], fontSize: 13, color: INK, border: { type: "solid", color: H.accent3, pt: 0.75 }, valign: "middle", margin: [3, 7, 3, 7], rowH: 0.5, objectName: id("module-table") });
  s.addNotes("Every request goes through the same layers. Routers check the token and role, services hold the rules, repositories talk to the database.\n\nMain API paths, for reference:\nSign-in: POST /api/auth/login, POST /api/auth/refresh, GET /api/users\nArticles: PUT /api/articles/{id}, GET /api/articles/{id}/versions\nReviews: POST /api/reviews/{id}/approve\nSearch: GET /api/search\nAI: POST /api/ai/ask\nLive: WebSocket /api/live");

  // A2. Class diagram ------------------------------------------------------
  s = content("Appendix A2", "Class Diagram (Core Domain)", "Appendix");
  function cls(x, y, w, name, attrs) {
    const hh = 0.38, rh = 0.235, bh = attrs.length * rh + 0.16;
    s.addText(name, { shape: pres.shapes.RECTANGLE, x, y, w, h: hh, fill: { color: NAVY }, line: { color: NAVY, width: 1 }, fontSize: 14, bold: true, color: WHITE, align: "center", valign: "middle", margin: 2, objectName: id("class-name") });
    s.addText(attrs.map((a, i) => ({ text: a, options: { breakLine: i < attrs.length - 1 } })), { shape: pres.shapes.RECTANGLE, x, y: y + hh, w, h: bh, fill: { color: WHITE }, line: { color: BORDER, width: 1 }, fontSize: 12, color: INK, align: "left", valign: "top", margin: [4, 6, 2, 6], objectName: id("class-attrs") });
  }
  cls(0.5, 1.4, 2.25, "User", ["id", "name, email", "password_hash", "role: Admin, Editor,", "   or Viewer"]);
  cls(3.35, 1.4, 2.75, "Article", ["id, title", "content (Markdown)", "status", "category_id", "created_by → User", "is_deleted (Trash)"]);
  cls(6.75, 1.4, 2.75, "ArticleVersion", ["id, article_id", "version_no", "title and content copy", "updated_by → User"]);
  cls(6.75, 3.2, 2.75, "Review", ["id, article_id", "requested_by, reviewer", "status: pending, approved,", "   changes requested"]);
  [[2.75, 1.85, 3.35], [6.1, 1.85, 6.75], [6.1, 3.65, 6.75]].forEach(([x1, y, x2]) => {
    arrow(s, x1, y, x2, y, { noHead: true, color: INK, width: 1.25 });
    text(s, "1", x1 + 0.05, y - 0.27, 0.2, 0.24, { fontSize: 12 });
    text(s, "0..*", x2 - 0.47, y - 0.27, 0.45, 0.24, { fontSize: 12, align: "right" });
  });
  rrect(s, 0.5, 3.45, 5.6, 1.6, { fill: TINT, line: TINT, name: "class-note" });
  s.addText(bullets(["Status: Draft, In review, Published, Needs update, Archived", "Every save keeps the old text as an ArticleVersion", "Also: Category, Tag, Collection, Comment, Notification, Bookmark, ActivityLog"], { fontSize: 12, space: 5 }), { x: 0.7, y: 3.55, w: 5.25, h: 1.42, valign: "middle", margin: 0, isTextBox: true, objectName: id("class-points") });
  s.addNotes("A User has one of three roles. An Article is Markdown text with a status; deleting moves it to the Trash. Every save stores the previous text as an ArticleVersion, which gives history, compare and restore. A Review links an article to a reviewer and records the decision.");

  // A3. Database -----------------------------------------------------------
  s = content("Appendix A3", "Database Design", "Appendix");
  subtitle(s, "One SQLite file. Articles are at the centre; tables are SQLAlchemy models with small start-up migrations.");
  const EW = 1.95, EH = 0.74;
  const ents = [
    ["users", "id, email, role", 0.5, 1.6], ["categories", "id, name", 2.85, 1.6], ["tags", "via article_tags", 5.2, 1.6], ["collections", "via collection_articles", 7.55, 1.6],
    ["activity_logs", "actor_id, article_id", 0.5, 2.88],
    ["article_versions", "article_id, version_no", 0.5, 4.16], ["reviews", "article_id, reviewer_id", 2.85, 4.16], ["comments", "article_id, parent_id", 5.2, 4.16], ["notifications", "user_id, article_id", 7.55, 4.16],
  ];
  const AX = 3.8, AY = 2.86, AW = 2.4, AH = 0.8, acx = AX + AW / 2, acy = AY + AH / 2;
  ents.forEach(([, , x, y]) => arrow(s, x + EW / 2, y + EH / 2, acx, acy, { noHead: true, width: 1.25, color: BLUE, name: "relation" }));
  ents.forEach(([nme, f, x, y]) => {
    s.addText([{ text: nme, options: { bold: true, fontSize: 13, breakLine: true, color: NAVY } }, { text: f, options: { fontSize: 11, color: MUTED } }], { shape: pres.shapes.ROUNDED_RECTANGLE, rectRadius: 0.06, x, y, w: EW, h: EH, fill: { color: WHITE }, line: { color: BORDER, width: 1 }, align: "center", valign: "middle", margin: 2, objectName: id("entity-" + nme) });
  });
  s.addText([{ text: "articles", options: { bold: true, fontSize: 15, breakLine: true, color: WHITE } }, { text: "status, category_id, created_by", options: { fontSize: 11, color: TINT } }], { shape: pres.shapes.ROUNDED_RECTANGLE, rectRadius: 0.06, x: AX, y: AY, w: AW, h: AH, fill: { color: NAVY }, line: { color: NAVY, width: 1 }, align: "center", valign: "middle", margin: 2, objectName: id("entity-articles") });
  text(s, "Also: bookmarks, views, search logs, settings, embeddings, AI usage, login tokens (hashed)", 6.75, 2.86, 2.75, 0.85, { fontSize: 11, color: MUTED, valign: "middle", name: "other-tables" });
  s.addNotes("One SQLite database file. Articles are at the centre: each has an optional category, many tags, versions, reviews, comments, notifications and activity records, and can be in several collections. Users link to almost everything. This is simple to run; a larger setup would move to PostgreSQL.");

  // A4-A6. Sequences -------------------------------------------------------
  s = content("Appendix A4", "Sequence: Save an Article", "Appendix");
  subtitle(s, "Role and version are checked; the old version and the new text are saved together");
  sequence(s, ["Editor", "Web app", "API router", "Article service", "SQLite"], [
    { from: 0, to: 1, t: "Edit, click Save" },
    { from: 1, to: 2, t: "Save + token" },
    { from: 2, to: 3, t: "Role OK, update" },
    { from: 3, to: 4, t: "Check version, save" },
    { from: 4, to: 3, t: "Committed", ret: true },
    { from: 3, to: 2, t: "Updated article", ret: true },
    { from: 2, to: 1, t: "Saved, or conflict", ret: true },
    { from: 1, to: 0, t: "Show result", ret: true },
  ]);
  s.addNotes("The browser sends PUT /api/articles/{id} with the new text, the token and the version the editor started from. A Viewer gets 403. If someone saved first, the backend returns 409 and the editor keeps their text. Otherwise the old version, the update, the activity log and notifications are saved in one transaction.");

  s = content("Appendix A5", "Sequence: Review an Article", "Appendix");
  subtitle(s, "When the last review is approved, the article is published automatically");
  sequence(s, ["Reviewer", "Web app", "API router", "Review service", "SQLite"], [
    { from: 0, to: 1, t: "Open review queue" },
    { from: 1, to: 2, t: "Get my reviews" },
    { from: 2, to: 3, t: "List pending" },
    { from: 2, to: 1, t: "Review list", ret: true },
    { from: 0, to: 1, t: "Approve or ask changes" },
    { from: 1, to: 2, t: "Send decision" },
    { from: 2, to: 3, t: "Check role, pending" },
    { from: 3, to: 4, t: "Save; last one publishes" },
    { from: 2, to: 1, t: "Done", ret: true },
  ]);
  s.addNotes("Calls: GET /api/reviews, then POST /api/reviews/{id}/approve or /request-changes. The backend checks the person may decide and that the review is still pending. Request changes needs a note and returns the article to draft. The decision and the automatic publish are saved in two separate commits today.");

  s = content("Appendix A6", "Sequence: Search", "Appendix");
  subtitle(s, "Words, meaning or hybrid mode, with filters; Viewers only see published articles");
  sequence(s, ["Viewer", "Web app", "API router", "Search service", "SQLite"], [
    { from: 0, to: 1, t: "Type words, filters" },
    { from: 1, to: 2, t: "Search request" },
    { from: 2, to: 3, t: "Search for this user" },
    { from: 3, to: 4, t: "Read articles" },
    { from: 4, to: 3, t: "Rows", ret: true },
    { from: 3, to: 2, t: "Ranked results", ret: true },
    { from: 2, to: 1, t: "Results + counts", ret: true },
    { from: 1, to: 0, t: "Show results", ret: true },
  ]);
  s.addNotes("Call: GET /api/search?q=...&mode=fulltext|semantic|hybrid plus filters. Results and filter counts only include articles this user may see.");

  // A7. Assumptions --------------------------------------------------------
  s = content("Appendix A7", "Assumptions", "Appendix");
  [["LuUsers", "Users", ["People sign up, or an Admin adds them", "Three fixed roles"]],
   ["LuKey", "Sign-in", ["Email and password", "No single sign-on or email server"]],
   ["LuHardDrive", "Hosting", ["One machine, one SQLite file", "Not deployed to the cloud"]],
   ["LuWorkflow", "Workflow", ["One review round, 1 to 5 reviewers", "Review requirement is an Admin setting"]],
   ["LuRadio", "Collaboration", ["First save wins; no co-typing", "Live hub in one process"]],
   ["LuSparkles", "AI", ["Optional; Ollama locally here", "10 AI requests per minute per user"]],
  ].forEach(([ic, h, items], i) => {
    const x = 0.5 + (i % 3) * 3.05, y = 1.4 + Math.floor(i / 3) * 1.88;
    rrect(s, x, y, 2.85, 1.7, { name: "assumption-card" });
    icon(s, ic, x + 0.2, y + 0.18, 0.48);
    text(s, h, x + 0.82, y + 0.2, 1.9, 0.44, { fontSize: 15, bold: true, color: NAVY, valign: "middle" });
    s.addText(bullets(items, { fontSize: 12, space: 4 }), { x: x + 0.2, y: y + 0.8, w: 2.5, h: 0.85, valign: "top", margin: 0, isTextBox: true, objectName: id("assumption-points") });
  });
  s.addNotes("These are the limits we designed for: self sign-up or Admin-created users, email and password sign-in, one machine, one review round, first save wins, and optional local AI.");

  // Thank you --------------------------------------------------------------
  pres.addSection({ title: "Close" });
  s = pres.addSlide({ masterName: "CLOSING", sectionTitle: "Close" });
  s.addText("Thank You", { placeholder: "title" });
  s.addText("Questions and discussion", { placeholder: "body" });
  [["CN", NAMES[0]], ["T", NAMES[1]], ["SP", NAMES[2]]].forEach(([ini, nm], i) => {
    const cx = 2.0 + i * 3.0;
    label(s, ini, cx - 0.42, 3.2, 0.84, 0.84, { shape: pres.shapes.OVAL, fill: BLUE, line: BLUE, color: WHITE, fontSize: 17, margin: 0, name: "initials" });
    text(s, nm, cx - 1.3, 4.17, 2.6, 0.38, { fontSize: 17, bold: true, color: WHITE, align: "center", name: "presenter-name" });
  });
  s.addNotes("Thank you for listening. We are happy to take questions, and we can show a short demo of creating, reviewing and searching an article.");

  await pres.writeFile({ fileName: OUT });
  await applyTheme(OUT, THEME);
  console.log("wrote", OUT);
}

main().catch((e) => { console.error(e); process.exit(1); });
