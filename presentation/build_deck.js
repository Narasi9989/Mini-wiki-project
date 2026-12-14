// Builds the Mini Wiki deck. Run: node build_deck.js <output.pptx>
// Needs: pptxgenjs, react, react-dom, react-icons, sharp (npm install pptxgenjs react react-dom react-icons sharp)
const pptxgen = require("pptxgenjs");
const React = require("react");
const ReactDOMServer = require("react-dom/server");
const sharp = require("sharp");
const Lu = require("react-icons/lu");
const { applyTheme } = require("./apply_theme.js");

const OUT = process.argv[2] || "Mini_Wiki_Presentation.pptx";
const NAMES = ["C. Narasimha", "Tharunteja", "Sonal Pandey"];

const THEME = {
  name: "Mini Wiki Navy",
  headFontFace: "Segoe UI",
  bodyFontFace: "Segoe UI",
  colors: {
    dk1: "1E293B", // ink
    lt1: "FFFFFF",
    dk2: "13254A", // deep navy
    lt2: "EEF3FC", // pale blue tint
    accent1: "2563EB", // clear blue
    accent2: "9DB8F2", // light blue (on navy)
    accent3: "D5DEEC", // hairline border
    accent4: "15803D", // green
    accent5: "B45309", // amber
    accent6: "64748B", // muted slate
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
    { placeholder: { options: { name: "title", type: "title", x: 0.7, y: 1.55, w: 6.4, h: 1.0, fontSize: 54, bold: true, color: WHITE, align: "left", valign: "middle", margin: 0 }, text: "" } },
    { placeholder: { options: { name: "body", type: "body", x: 0.7, y: 2.6, w: 6.2, h: 0.8, fontSize: 20, color: TINT, align: "left", valign: "top", margin: 0 }, text: "" } },
  ],
});
pres.defineSlideMaster({
  title: "CLOSING",
  background: { color: NAVY },
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: 0.5, y: 1.2, w: 9.0, h: 1.0, fontSize: 54, bold: true, color: WHITE, align: "center", valign: "middle", margin: 0 }, text: "" } },
    { placeholder: { options: { name: "body", type: "body", x: 0.5, y: 2.25, w: 9.0, h: 0.5, fontSize: 20, color: TINT, align: "center", valign: "top", margin: 0 }, text: "" } },
  ],
});
pres.defineSlideMaster({
  title: "CONTENT",
  background: { color: WHITE },
  objects: [
    { placeholder: { options: { name: "kicker", type: "body", x: 0.5, y: 0.3, w: 9.0, h: 0.26, fontSize: 10, bold: true, color: BLUE, align: "left", valign: "middle", margin: 0 }, text: "" } },
    { placeholder: { options: { name: "title", type: "title", x: 0.5, y: 0.55, w: 9.0, h: 0.55, fontSize: 26, bold: true, color: NAVY, align: "left", valign: "middle", margin: 0 }, text: "" } },
    { text: { text: "Mini Wiki", options: { x: 0.5, y: 5.27, w: 3, h: 0.22, fontSize: 9, color: MUTED, margin: 0 } } },
  ],
  slideNumber: { x: 9.0, y: 5.27, w: 0.5, h: 0.22, fontSize: 9, color: MUTED, align: "right", margin: 0 },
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
  slide.addText(t, Object.assign({ x, y, w, h, isTextBox: true, fontSize: 12, color: INK, valign: "top", margin: 0, objectName: id(o.name || "text") }, o));
}
function rrect(slide, x, y, w, h, o = {}) {
  slide.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, rectRadius: o.r || 0.08, fill: { color: o.fill || WHITE }, line: { color: o.line || BORDER, width: o.lw || 1, dashType: o.dash || "solid" }, objectName: id(o.name || "card") });
}
function label(slide, t, x, y, w, h, o = {}) { // shape with text
  const shape = o.shape || pres.shapes.ROUNDED_RECTANGLE;
  const geo = shape === pres.shapes.ROUNDED_RECTANGLE ? { shape, rectRadius: o.r || 0.08 } : { shape }; // radius on an ellipse makes PowerPoint refuse the file
  slide.addText(t, {
    ...geo, x, y, w, h,
    fill: { color: o.fill || WHITE }, line: { color: o.line || BORDER, width: o.lw || 1, dashType: o.dash || "solid" },
    fontSize: o.fontSize || 11, bold: o.bold !== undefined ? o.bold : true, color: o.color || INK,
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
function bullets(items, o = {}) {
  return items.map((t, i) => ({ text: t, options: { bullet: { indent: 12 }, fontSize: o.fontSize || 12, color: o.color || INK, paraSpaceAfter: o.space !== undefined ? o.space : 5, breakLine: i < items.length - 1 } }));
}
function content(kicker, title, section) {
  const s = pres.addSlide({ masterName: "CONTENT", sectionTitle: section });
  s.addText(kicker.toUpperCase(), { placeholder: "kicker" });
  s.addText(title, { placeholder: "title" });
  return s;
}
function subtitle(s, t) { text(s, t, 0.5, 1.12, 9.0, 0.28, { fontSize: 12, color: MUTED, name: "subtitle" }); }

function sequence(s, actors, msgs) {
  const xs = actors.map((_, i) => 1.1 + i * 1.95);
  const top = 1.55, hh = 0.38, end = 5.1;
  actors.forEach((a, i) => {
    label(s, a, xs[i] - 0.7, top, 1.4, hh, { fill: NAVY, line: NAVY, color: WHITE, fontSize: 11, r: 0.5, name: "actor" });
    arrow(s, xs[i], top + hh, xs[i], end, { color: BORDER, width: 1, dash: "dash", noHead: true, name: "lifeline" });
  });
  const y0 = top + hh + 0.34, step = (end - 0.08 - y0) / Math.max(msgs.length - 1, 1);
  msgs.forEach((m, i) => {
    const y = y0 + i * step, x1 = xs[m.from], x2 = xs[m.to];
    arrow(s, x1, y, x2, y, { color: m.ret ? MUTED : BLUE, width: m.ret ? 1 : 1.5, dash: m.ret ? "dash" : "solid", name: m.ret ? "reply" : "call" });
    text(s, m.t, Math.min(x1, x2) + 0.05, y - 0.23, Math.abs(x2 - x1) - 0.1, 0.21, { fontSize: 10, align: "center", valign: "bottom", name: "message" });
  });
}

async function main() {
  await loadIcons([
    ["LuBookOpen", "FFFFFF"], ["LuMonitor", H.accent1], ["LuDatabase", H.accent1], ["LuServer", H.accent1], ["LuCpu", H.accent6],
    ["LuUserCog", H.accent1], ["LuPencil", H.accent1], ["LuEye", H.accent1], ["LuTriangleAlert", H.accent1], ["LuCircleCheck", H.accent1],
    ["LuFileText", H.accent1], ["LuHistory", H.accent1], ["LuFolder", H.accent1], ["LuMessageSquare", H.accent1], ["LuSearch", H.accent1],
    ["LuRadio", H.accent1], ["LuChartBar", H.accent1], ["LuSparkles", H.accent1], ["LuSettings", H.accent1],
    ["LuCircleCheck", H.accent4], ["LuTriangleAlert", H.accent5], ["LuUsers", H.accent1], ["LuKey", H.accent1], ["LuWorkflow", H.accent1],
    ["LuShieldCheck", H.accent1], ["LuLock", H.accent1], ["LuGitBranch", H.accent1], ["LuRefreshCw", H.accent1], ["LuHeartPulse", H.accent1],
    ["LuLayoutTemplate", H.accent1], ["LuGitCompare", H.accent1],
  ]);

  // 1. Cover ----------------------------------------------------------
  pres.addSection({ title: "Introduction" });
  let s = pres.addSlide({ masterName: "COVER", sectionTitle: "Introduction" });
  text(s, "PROJECT PRESENTATION", 0.7, 1.25, 5, 0.3, { fontSize: 11, bold: true, color: LIGHT, charSpacing: 3, name: "cover-kicker" });
  s.addText("Mini Wiki", { placeholder: "title" });
  s.addText("A shared place to create, organize, and find team knowledge", { placeholder: "body" });
  text(s, "Presented by", 0.7, 3.85, 4, 0.28, { fontSize: 11, color: LIGHT, name: "presented-by" });
  text(s, NAMES.join("   ·   "), 0.7, 4.15, 6.5, 0.4, { fontSize: 17, bold: true, color: WHITE, name: "presenters" });
  icon(s, "LuBookOpen", 7.35, 1.55, 1.9, { bg: BLUE, fg: "FFFFFF", alt: "Open book icon" });
  s.addNotes("Good morning. We are presenting Mini Wiki, an application that helps a team keep useful information in one place. We'll explain what users can do, how the main parts work together, and how we divided the project work.");

  // 2. Why Mini Wiki ---------------------------------------------------
  s = content("Introduction", "Why Mini Wiki", "Introduction");
  const blocks = [
    ["LuTriangleAlert", "The problem", "Team knowledge is spread across chats, files and people's heads. It is hard to find and hard to trust."],
    ["LuCircleCheck", "Our solution", "One wiki where the team writes, reviews and updates articles, and everyone can search them."],
  ];
  blocks.forEach(([ic, h, d], i) => {
    const y = 1.45 + i * 1.75;
    rrect(s, 0.5, y, 4.3, 1.55, { fill: TINT, line: TINT, name: "intro-card" });
    icon(s, ic, 0.72, y + 0.25, 0.55, { bg: WHITE });
    text(s, h, 1.45, y + 0.25, 3.2, 0.35, { fontSize: 15, bold: true, color: NAVY });
    text(s, d, 1.45, y + 0.62, 3.2, 0.85, { fontSize: 12 });
  });
  text(s, "Three roles", 5.2, 1.45, 4.3, 0.32, { fontSize: 15, bold: true, color: NAVY });
  const roles = [
    ["LuUserCog", "Admin", "Everything an Editor can do, plus users, settings, archive, delete and Trash"],
    ["LuPencil", "Editor", "Writes, edits and reviews articles; manages own collections"],
    ["LuEye", "Viewer", "Reads, searches, bookmarks and comments on published articles"],
  ];
  roles.forEach(([ic, r, d], i) => {
    const y = 1.9 + i * 1.03;
    rrect(s, 5.2, y, 4.3, 0.9, { name: "role-card" });
    icon(s, ic, 5.38, y + 0.2, 0.5);
    text(s, r, 6.05, y + 0.1, 3.3, 0.3, { fontSize: 13, bold: true, color: NAVY });
    text(s, d, 6.05, y + 0.39, 3.35, 0.48, { fontSize: 11, color: INK });
  });
  s.addNotes("Teams lose time looking for answers that live in old chats or in someone's head. Mini Wiki puts that knowledge in one place.\n\nThere are three roles. Viewers read, search and comment. Editors write and keep articles up to date and can review. Admins can do everything, plus manage users and settings. The backend checks the role on every request, not just the screen.");

  // 3. Agenda ----------------------------------------------------------
  pres.addSection({ title: "Agenda and checklist" });
  s = content("Overview", "Agenda", "Agenda and checklist");
  const agenda = [
    ["01", "Checklist", "What is done and what is limited"],
    ["02", "Architecture", "High-level view, class diagram, sequence diagrams, assumptions"],
    ["03", "Detailed Design", "Backend design, database design"],
    ["04", "Non Functional Aspects", "Security, transaction management, resilience"],
    ["05", "Design Decisions", "Alternatives and trade-offs, innovation and creativity"],
    ["06", "Team", "Proposed presentation split"],
  ];
  agenda.forEach(([num, h, d], i) => {
    const x = 0.5 + (i % 3) * 3.05, y = 1.4 + Math.floor(i / 3) * 1.9;
    rrect(s, x, y, 2.85, 1.7, { name: "agenda-card" });
    text(s, num, x + 0.25, y + 0.2, 1, 0.42, { fontSize: 22, bold: true, color: BLUE });
    text(s, h, x + 0.25, y + 0.68, 2.4, 0.32, { fontSize: 14, bold: true, color: NAVY });
    text(s, d, x + 0.25, y + 1.0, 2.45, 0.6, { fontSize: 11, color: MUTED });
  });
  s.addNotes("We will follow this order: a checklist of what is done, the architecture, the detailed design, the non-functional aspects, our design decisions, and how we split the presentation.");

  // 4. Checklist -------------------------------------------------------
  s = content("Checklist", "What We Delivered", "Agenda and checklist");
  text(s, "Features in the application", 0.5, 1.3, 5.6, 0.3, { fontSize: 13, bold: true, color: NAVY });
  const feats = [
    ["LuFileText", "Articles with status workflow"], ["LuCircleCheck", "Reviews and approvals"],
    ["LuHistory", "Version history and restore"], ["LuFolder", "Collections, categories, tags"],
    ["LuMessageSquare", "Comments, @mentions, alerts"], ["LuSearch", "Search: words, meaning, hybrid"],
    ["LuRadio", "Live presence and updates"], ["LuChartBar", "Analytics and knowledge health"],
    ["LuSparkles", "AI assistant (optional)"], ["LuSettings", "Admin panel, users, Trash"],
  ];
  feats.forEach(([ic, t], i) => {
    const x = 0.5 + (i % 2) * 2.85, y = 1.72 + Math.floor(i / 2) * 0.66;
    rrect(s, x, y, 2.7, 0.54, { name: "feature-tile" });
    icon(s, ic, x + 0.1, y + 0.08, 0.38);
    text(s, t, x + 0.56, y + 0.05, 2.08, 0.44, { fontSize: 11, valign: "middle" });
  });
  rrect(s, 6.4, 1.3, 3.1, 3.75, { fill: TINT, line: TINT, name: "status-panel" });
  text(s, "Status", 6.65, 1.45, 2.6, 0.3, { fontSize: 13, bold: true, color: NAVY });
  const stat = [
    [true, "React frontend, FastAPI backend, SQLite database"],
    [true, "142 backend tests passed on our latest run"],
    [false, "Runs locally; not deployed to the cloud"],
    [false, "No automated frontend tests (build passes)"],
    [false, "AI works only where Ollama is installed"],
  ];
  stat.forEach(([ok, t], i) => {
    const y = 1.9 + i * 0.62;
    slide_icon_plain(s, ok ? "LuCircleCheck" : "LuTriangleAlert", ok ? H.accent4 : H.accent5, 6.65, y + 0.02, 0.26);
    text(s, t, 7.05, y, 2.3, 0.55, { fontSize: 11 });
  });
  s.addNotes("These are the features in the application today. The main pages are Home, the article page and editor, collections, search, dashboard, saved and recent, notifications, activity, the review queue, analytics, knowledge health, Ask AI, the admin panel, users and Trash.\n\nStatus: it runs locally on one computer and is not deployed to the cloud. The backend has 142 automated tests, which all passed on our latest run (re-run before the meeting). The frontend has no automated tests. AI is optional and needs Ollama installed on the same computer.");

  // 5. Architecture ----------------------------------------------------
  pres.addSection({ title: "Architecture" });
  s = content("Architecture", "High-Level Architecture", "Architecture");
  subtitle(s, "One React frontend  ·  one FastAPI backend organised into modules  ·  one SQLite database");
  // browser
  rrect(s, 0.5, 1.7, 1.85, 1.75, { name: "browser" });
  icon(s, "LuMonitor", 1.15, 1.85, 0.55);
  text(s, "Web UI", 0.55, 2.47, 1.75, 0.3, { fontSize: 13, bold: true, color: NAVY, align: "center" });
  text(s, "React + Vite, in the browser", 0.6, 2.78, 1.65, 0.5, { fontSize: 10, color: MUTED, align: "center" });
  arrow(s, 2.35, 2.25, 3.1, 2.25, { both: true });
  text(s, "REST /api\n(JWT)", 2.3, 1.78, 0.85, 0.4, { fontSize: 9, color: MUTED, align: "center" });
  arrow(s, 2.35, 2.95, 3.1, 2.95, { both: true, dash: "dash" });
  text(s, "WebSocket /api/live", 2.3, 3.0, 0.85, 0.4, { fontSize: 9, color: MUTED, align: "center" });
  // backend container
  rrect(s, 3.1, 1.5, 4.3, 2.35, { fill: TINT, line: BLUE, lw: 1.25, name: "backend" });
  text(s, "FastAPI backend (one program)", 3.25, 1.57, 4.0, 0.28, { fontSize: 12, bold: true, color: NAVY });
  label(s, "API layer: routers check token and role", 3.25, 1.9, 4.0, 0.34, { fontSize: 10, bold: false });
  const mods = ["Auth & Users", "Articles & Versions", "Reviews & Comments", "Search & Knowledge", "AI Assistant", "Live hub"];
  mods.forEach((m, i) => label(s, m, 3.25 + (i % 3) * 1.35, 2.35 + Math.floor(i / 3) * 0.7, 1.25, 0.58, { fontSize: 10, name: "module" }));
  // db + ollama
  arrow(s, 7.4, 2.3, 8.0, 2.3, { both: true });
  rrect(s, 8.0, 1.7, 1.5, 1.2, { name: "database" });
  icon(s, "LuDatabase", 8.5, 1.78, 0.48);
  text(s, "SQLite", 8.05, 2.3, 1.4, 0.26, { fontSize: 12, bold: true, color: NAVY, align: "center" });
  text(s, "one file", 8.05, 2.56, 1.4, 0.24, { fontSize: 10, color: MUTED, align: "center" });
  arrow(s, 7.4, 3.45, 8.0, 3.45, { dash: "dash", color: MUTED });
  label(s, "Ollama (optional)\nlocal AI", 8.0, 3.1, 1.5, 0.72, { dash: "dash", fontSize: 10, bold: false, color: INK });
  // workflow
  text(s, "Article workflow", 0.5, 4.08, 3, 0.26, { fontSize: 11, bold: true, color: NAVY });
  const wf = [["Draft", 0.5, 1.3], ["In review", 2.2, 1.4], ["Published", 4.0, 1.45], ["Needs update", 5.85, 1.6], ["Archived", 7.85, 1.3]];
  wf.forEach(([t, x, w], i) => {
    label(s, t, x, 4.4, w, 0.4, { r: 0.5, fontSize: 11, fill: i === 2 ? BLUE : WHITE, line: i === 2 ? BLUE : BLUE, color: i === 2 ? WHITE : NAVY, name: "status-pill" });
    if (i < wf.length - 1) arrow(s, x + w + 0.05, 4.6, wf[i + 1][1] - 0.05, 4.6);
  });
  text(s, "A reviewer can request changes (back to Draft). Publishing without review is allowed unless an Admin requires it.", 0.5, 4.88, 9, 0.26, { fontSize: 10, color: MUTED });
  s.addNotes("The browser runs the React app. It talks to the backend in two ways: normal requests under /api with a login token, and one live WebSocket connection for instant updates.\n\nThe backend is one FastAPI program. First the API layer checks who you are and what your role allows. Then the request goes to the module for that area. These are modules inside one program, not separate microservices. All of them use one SQLite database file. AI is optional and talks to Ollama on the same computer.\n\nAt the bottom is the life of an article: draft, in review, published, and later needs update or archived.");

  // 6. Class diagram ---------------------------------------------------
  s = content("Architecture", "Class Diagram (Core Domain)", "Architecture");
  subtitle(s, "Four core classes  ·  roles: Admin, Editor, Viewer");
  function cls(x, y, w, name, attrs) {
    const hh = 0.34, rh = 0.2, bh = attrs.length * rh + 0.14;
    s.addText(name, { shape: pres.shapes.RECTANGLE, x, y, w, h: hh, fill: { color: NAVY }, line: { color: NAVY, width: 1 }, fontSize: 12, bold: true, color: WHITE, align: "center", valign: "middle", margin: 2, objectName: id("class-name") });
    s.addText(attrs.map((a, i) => ({ text: a, options: { breakLine: i < attrs.length - 1 } })), { shape: pres.shapes.RECTANGLE, x, y: y + hh, w, h: bh, fill: { color: WHITE }, line: { color: BORDER, width: 1 }, fontSize: 10, color: INK, align: "left", valign: "top", margin: [4, 6, 2, 6], objectName: id("class-attrs") });
  }
  cls(0.5, 1.6, 2.2, "User", ["+ id: int", "+ name: String", "+ email: String", "+ password_hash: String", "+ role: Role", "   {ADMIN, EDITOR, VIEWER}"]);
  cls(3.35, 1.6, 2.85, "Article", ["+ id: int", "+ title: String", "+ content: Text (Markdown)", "+ status: Status", "   {DRAFT, IN_REVIEW, PUBLISHED,", "    NEEDS_UPDATE, ARCHIVED}", "+ category_id: int", "+ created_by: int (User)", "+ is_deleted: bool (Trash)"]);
  cls(6.85, 1.6, 2.65, "ArticleVersion", ["+ id: int", "+ article_id: int", "+ version_no: int", "+ title / content snapshot", "+ updated_by: int (User)"]);
  cls(6.85, 3.15, 2.65, "Review", ["+ id: int", "+ article_id: int", "+ requested_by, reviewer_id", "+ status {PENDING, APPROVED,", "   CHANGES_REQUESTED, CANCELLED}"]);
  [[2.7, 2.0, 3.35], [6.2, 2.0, 6.85], [6.2, 3.55, 6.85]].forEach(([x1, y, x2]) => {
    arrow(s, x1, y, x2, y, { noHead: true, color: INK, width: 1 });
    text(s, "1", x1 + 0.05, y - 0.24, 0.2, 0.2, { fontSize: 10 });
    text(s, "0..*", x2 - 0.42, y - 0.24, 0.4, 0.2, { fontSize: 10, align: "right" });
  });
  rrect(s, 0.5, 4.5, 6.0, 0.62, { fill: TINT, line: TINT, name: "class-note" });
  text(s, "Every save keeps the old text as an ArticleVersion. A Review records who decided, when and why. Also in the model: Category, Tag, Collection, Comment, Notification, Bookmark, ActivityLog.", 0.65, 4.55, 5.75, 0.55, { fontSize: 10, valign: "middle" });
  s.addNotes("A User has one of three fixed roles. An Article is written in Markdown and has a status. Deleting an article moves it to the Trash, and an Admin can restore it.\n\nEvery save stores the previous text as an ArticleVersion, which is how history, compare and restore work. A Review links an article to a reviewer and records the decision, so it is also an audit trail.");

  // 7-9. Sequence diagrams ---------------------------------------------
  s = content("Architecture", "Sequence: Save an Article", "Architecture");
  subtitle(s, "The backend checks the role and the version, then saves the old version and the new text together");
  sequence(s, ["Editor", "Web UI", "API (router)", "ArticleService", "SQLite DB"], [
    { from: 0, to: 1, t: "1) Edit text, click Save" },
    { from: 1, to: 2, t: "2) PUT /articles/{id} + JWT" },
    { from: 2, to: 3, t: "3) role OK, update article" },
    { from: 3, to: 4, t: "4) version check, then save" },
    { from: 4, to: 3, t: "5) commit done", ret: true },
    { from: 3, to: 2, t: "6) updated article", ret: true },
    { from: 2, to: 1, t: "7) 200 OK or 409 conflict", ret: true },
    { from: 1, to: 0, t: "8) Show saved or conflict", ret: true },
  ]);
  s.addNotes("When an Editor clicks Save, the browser sends the new text and the version they started from. The backend checks the role; a Viewer is refused. Then it checks whether someone else saved first. If so, it returns a conflict and the Editor keeps their text. Otherwise it stores the old version, updates the article, logs the activity and sends notifications, all in one database transaction. People viewing the article then see a 'newer version saved' message.");

  s = content("Architecture", "Sequence: Approve or Request Changes", "Architecture");
  subtitle(s, "The reviewer works through the queue; when every review is approved, the article is published automatically");
  sequence(s, ["Reviewer", "Web UI", "API (router)", "ReviewService", "SQLite DB"], [
    { from: 0, to: 1, t: "1) Open review queue" },
    { from: 1, to: 2, t: "2) GET /api/reviews" },
    { from: 2, to: 3, t: "3) load my reviews" },
    { from: 3, to: 4, t: "4) SELECT reviews" },
    { from: 4, to: 3, t: "5) list", ret: true },
    { from: 2, to: 1, t: "6) 200 OK", ret: true },
    { from: 1, to: 0, t: "7) Show queue", ret: true },
    { from: 0, to: 1, t: "8) Approve or request changes" },
    { from: 1, to: 2, t: "9) POST /reviews/{id}/approve" },
    { from: 2, to: 3, t: "10) check role, still pending" },
    { from: 3, to: 4, t: "11) save; if last, publish" },
  ]);
  s.addNotes("The reviewer opens the review queue and picks a request. Approve publishes the article automatically when it was the last pending review. Request changes needs a note and sends the article back to draft. The backend checks that this person may decide and that the review is still pending. One honest detail: the decision and the automatic publish are saved in two separate steps today.");

  s = content("Architecture", "Sequence: Find an Article", "Architecture");
  subtitle(s, "GET /api/search with words, a mode (full-text, meaning or hybrid) and filters");
  sequence(s, ["Viewer", "Web UI", "API (router)", "SearchService", "SQLite DB"], [
    { from: 0, to: 1, t: "1) Type words + filters" },
    { from: 1, to: 2, t: "2) GET /api/search?q=..." },
    { from: 2, to: 3, t: "3) search(params, user)" },
    { from: 3, to: 4, t: "4) read articles" },
    { from: 4, to: 3, t: "5) rows", ret: true },
    { from: 3, to: 2, t: "6) ranked results", ret: true },
    { from: 2, to: 1, t: "7) 200 OK + filter counts", ret: true },
    { from: 1, to: 0, t: "8) Show results", ret: true },
  ]);
  s.addNotes("The user types words and can filter by tags, category, status, author, collection or recent updates. A Viewer only ever sees published articles, even in the counts. Full-text search ranks by the words; meaning search uses Ollama and falls back to a simpler method if that model is missing; hybrid mixes both.");

  // 10. Assumptions ----------------------------------------------------
  s = content("Architecture", "Assumptions", "Architecture");
  const asm = [
    ["LuUsers", "Users and roles", ["Users are seeded or added by an Admin", "Three fixed roles"]],
    ["LuKey", "Sign-in", ["Email and password with JWT tokens", "No SSO; no email server"]],
    ["LuDatabase", "Data and storage", ["One SQLite database file", "Runs on one machine"]],
    ["LuWorkflow", "Workflow", ["One review round, 1 to 5 reviewers", "Review before publish is an Admin setting"]],
    ["LuRadio", "Collaboration", ["The first save wins; no co-typing", "Live hub runs in one backend process"]],
    ["LuSparkles", "AI and reporting", ["AI is optional, local, off by default", "Built-in analytics; no export"]],
  ];
  asm.forEach(([ic, h, items], i) => {
    const x = 0.5 + (i % 3) * 3.05, y = 1.35 + Math.floor(i / 3) * 1.92;
    rrect(s, x, y, 2.85, 1.75, { name: "assumption-card" });
    icon(s, ic, x + 0.2, y + 0.2, 0.46);
    text(s, h, x + 0.8, y + 0.26, 1.95, 0.34, { fontSize: 13, bold: true, color: NAVY });
    s.addText(bullets(items, { fontSize: 11, space: 4 }), { x: x + 0.2, y: y + 0.8, w: 2.5, h: 0.88, valign: "top", margin: 0, isTextBox: true, objectName: id("assumption-points") });
  });
  s.addNotes("These are the limits we designed for. Users are created by the seed data or by an Admin; there is no invitation email. Sign-in is email and password, with no single sign-on, and password reset links go to the server log. All data is in one SQLite file on one machine. Reviews have one round with no escalation. Two people cannot type in the same article at once; the first save wins. AI is optional and local.");

  // 11. Backend design -------------------------------------------------
  pres.addSection({ title: "Detailed design" });
  s = content("Detailed design", "Backend Design", "Detailed design");
  const layers = [["Routers", "receive the request, check token and role"], ["Services", "apply the business rules"], ["Repositories", "read and write the data"], ["SQLAlchemy + SQLite", "one database file"]];
  layers.forEach(([h, d], i) => {
    const y = 1.35 + i * 0.95;
    rrect(s, 0.5, y, 2.6, 0.72, { fill: i === 0 ? NAVY : TINT, line: i === 0 ? NAVY : TINT, name: "layer" });
    text(s, h, 0.65, y + 0.08, 2.3, 0.28, { fontSize: 12, bold: true, color: i === 0 ? WHITE : NAVY });
    text(s, d, 0.65, y + 0.36, 2.35, 0.32, { fontSize: 10, color: i === 0 ? TINT : INK });
    if (i < 3) arrow(s, 1.8, y + 0.74, 1.8, y + 0.93, { width: 1.25 });
  });
  const hdr = (t) => ({ text: t, options: { bold: true, color: WHITE, fill: { color: NAVY }, fontSize: 11 } });
  const row = (a, b, c) => [{ text: a, options: { bold: true, color: NAVY } }, b, { text: c, options: { fontFace: "Consolas", fontSize: 9.5, color: INK } }];
  s.addTable([
    [hdr("Module"), hdr("What it does"), hdr("Main API calls")],
    row("Auth & Users", "Sign-in, tokens, password reset, user admin", "POST /auth/login\nGET /users"),
    row("Articles & Versions", "Create, edit, Trash, history, compare, restore", "PUT /articles/{id}\nGET /articles/{id}/versions"),
    row("Reviews & Collaboration", "Reviews, comments, @mentions, notifications", "POST /reviews/{id}/approve"),
    row("Search & Knowledge", "Search, related, health, analytics, templates", "GET /search\nGET /knowledge-health/report"),
    row("AI Assistant", "Ask, summarise, writing help, suggest tags", "POST /ai/ask"),
    row("Live updates", "Presence and change signals", "WS /api/live"),
  ], { x: 3.4, y: 1.35, w: 6.1, colW: [1.55, 2.3, 2.25], fontSize: 10, color: INK, border: { type: "solid", color: H.accent3, pt: 0.75 }, valign: "middle", margin: [3, 5, 3, 5], rowH: 0.36, objectName: id("module-table") });
  s.addNotes("Every request goes through the same layers. Routers are the front desk: they check the login token and the role. Services hold the rules, such as 'a Viewer cannot see drafts'. Repositories read and write the database.\n\nThe table lists the modules inside the one backend and a few of their main API calls. Roles are checked on every route, and an automated test tries every write call as a Viewer, an Editor and a signed-out user.");

  // 12. Database design ------------------------------------------------
  s = content("Detailed design", "Database Design", "Detailed design");
  text(s, "Schema approach", 0.5, 1.35, 3.6, 0.3, { fontSize: 13, bold: true, color: NAVY });
  s.addText(bullets(["One SQLite file with tables per area", "Tables defined as SQLAlchemy models", "Small versioned migrations run at start-up", "Simple to run and back up; easy joins for search and analytics"], { fontSize: 11 }), { x: 0.5, y: 1.72, w: 3.6, h: 1.6, valign: "top", margin: 0, isTextBox: true, objectName: id("db-points") });
  text(s, "Other tables", 0.5, 3.45, 3.6, 0.3, { fontSize: 13, bold: true, color: NAVY });
  text(s, "bookmarks, article views, search logs, workspace settings, search embeddings, AI usage log, health reports, login tokens (stored hashed)", 0.5, 3.8, 3.6, 1.0, { fontSize: 11, color: MUTED });
  rrect(s, 4.45, 1.35, 5.05, 3.8, { fill: TINT, line: TINT, name: "er-frame" });
  const er = {
    users: [6.3, 1.5, "users", "id, email, role"], categories: [4.6, 2.4, "categories", "id, name"],
    articles: [6.3, 2.4, "articles", "status, category_id, created_by"], versions: [8.0, 2.4, "article_versions", "article_id, version_no"],
    tags: [4.6, 3.4, "tags", "via article_tags"], reviews: [6.3, 3.4, "reviews", "article_id, reviewer_id"],
    comments: [8.0, 3.4, "comments", "article_id, parent_id"], collections: [4.6, 4.35, "collections", "via collection_articles"],
    notifications: [6.3, 4.35, "notifications", "user_id, article_id"], activity: [8.0, 4.35, "activity_logs", "actor_id, article_id"],
  };
  const EW = 1.35, EH = 0.66;
  const E = (k, side) => { const [x, y] = er[k]; return { l: [x, y + EH / 2], r: [x + EW, y + EH / 2], t: [x + EW / 2, y], b: [x + EW / 2, y + EH] }[side]; };
  const link = (a, as, b, bs) => { const p = E(a, as), q = E(b, bs); arrow(s, p[0], p[1], q[0], q[1], { noHead: true, width: 1, color: BLUE, name: "relation" }); };
  link("users", "b", "articles", "t"); link("categories", "r", "articles", "l"); link("articles", "r", "versions", "l"); link("articles", "b", "reviews", "t");
  arrow(s, 7.55, 3.06, 8.0, 3.6, { noHead: true, width: 1, name: "relation" });
  arrow(s, 6.4, 3.06, 5.95, 3.6, { noHead: true, width: 1, name: "relation" });
  arrow(s, 6.35, 3.06, 5.95, 4.6, { noHead: true, width: 1, name: "relation" });
  Object.entries(er).forEach(([k, [x, y, nme, f]]) => {
    const main = k === "articles";
    s.addText([{ text: nme, options: { bold: true, fontSize: 10, breakLine: true, color: main ? WHITE : NAVY } }, { text: f, options: { fontSize: 8.5, color: main ? TINT : MUTED } }], { shape: pres.shapes.ROUNDED_RECTANGLE, rectRadius: 0.06, x, y, w: EW, h: EH, fill: { color: main ? NAVY : WHITE }, line: { color: main ? NAVY : BORDER, width: 0.75 }, align: "center", valign: "middle", margin: 2, objectName: id("entity-" + k) });
  });
  s.addNotes("We use one database: SQLite, a single file. Articles are at the centre. Each article has an optional category, many tags, many versions, reviews, comments, notifications and activity records, and can be in several collections. Users link to almost everything. This is simple to run and enough for a team; a larger setup would move to PostgreSQL.");

  // 13-14. Non functional ---------------------------------------------
  pres.addSection({ title: "Non functional aspects" });
  function nf(title, cols, notes) {
    const sl = content("Non functional aspects", title, "Non functional aspects");
    cols.forEach((c, i) => {
      const x = 0.5 + i * 4.6, w = 4.4;
      icon(sl, c.icon, x, 1.35, 0.5);
      text(sl, c.h, x + 0.65, 1.42, w - 0.65, 0.36, { fontSize: 15, bold: true, color: NAVY });
      sl.addText(bullets(c.items, { fontSize: 12, space: 6 }), { x, y: 2.0, w, h: 1.75, valign: "top", margin: 0, isTextBox: true, objectName: id("nf-points") });
      rrect(sl, x, 3.9, w, 1.2, { fill: TINT, line: TINT, name: "why-box" });
      text(sl, "Why it matters", x + 0.2, 3.98, w - 0.4, 0.28, { fontSize: 11, bold: true, color: BLUE });
      text(sl, c.why, x + 0.2, 4.27, w - 0.4, 0.78, { fontSize: 11 });
    });
    sl.addNotes(notes);
  }
  nf("Security and Access Control", [
    { icon: "LuShieldCheck", h: "Security", items: ["Roles checked in the backend on every request", "Passwords and tokens stored only as hashes", "Backend listens on this computer only (127.0.0.1); AI stays local"], why: "Viewers must never see drafts, not even in search counts. Hiding a button is only a convenience; the API refuses the action." },
    { icon: "LuKey", h: "Authentication and authorization", items: ["Access token (8 h) and refresh token (14 days)", "Refresh tokens are revoked on logout", "Live connection sends the token as a message, not in the URL"], why: "An automated test calls every write action as Viewer, Editor and signed-out user, and fails if anything slips through." },
  ], "Security: the backend checks the role on every request. Passwords and tokens are stored as hashes. The backend only listens on this computer by default, and AI runs locally.\n\nSign-in gives an access token for 8 hours and a refresh token for 14 days. Known gaps we will mention: self-registration still lets a new user choose any role, the secret key must be set in backend/.env, and there is no HTTPS in the local setup.");
  nf("Transactions and Resilience", [
    { icon: "LuGitBranch", h: "Transaction management", items: ["A save is one transaction: old version, update, activity, notifications", "Status changes follow the workflow", "A stale save is refused (409); nothing is overwritten"], why: "Losing someone's edit is the worst failure for a wiki. If someone saved first, your text stays in the form so you can compare." },
    { icon: "LuRefreshCw", h: "Resilience", items: ["Live connection reconnects; a banner shows the state", "Data is saved before any live signal is sent", "AI is limited to 10 requests per minute per user"], why: "The wiki keeps working when a side feature is down. Without Ollama, AI shows a clear message and meaning search falls back." },
  ], "Each save is one database transaction, and a save based on an old version is refused with a conflict instead of overwriting someone else's work. One honest detail: approving the last review and the automatic publish are two separate steps today.\n\nIf the live connection drops, a banner shows 'Reconnecting' and the page refreshes its data when it returns. If Ollama is not running, the rest of the wiki works normally.");

  // 15. Design decisions -----------------------------------------------
  pres.addSection({ title: "Design decisions" });
  s = content("Design decisions", "Design Decisions and Trade-offs", "Design decisions");
  const dh = (t) => ({ text: t, options: { bold: true, color: WHITE, fill: { color: NAVY } } });
  const dr = (a, b, c, d) => [{ text: a, options: { bold: true, color: NAVY } }, { text: b, options: { bold: true, color: BLUE } }, c, { text: d, options: { color: MUTED } }];
  s.addTable([
    [dh("Decision"), dh("We chose"), dh("Why"), dh("Trade-off")],
    dr("Architecture", "Modular monolith", "Simple to build, run and demo; one database", "Whole backend scales as one unit"),
    dr("Database", "SQLite", "No database server needed; enough for a team", "Larger use needs PostgreSQL"),
    dr("Editing together", "Version check + conflict", "Nobody's work is silently overwritten", "No live co-typing"),
    dr("Live updates", "WebSocket signals", "Instant updates with little traffic", "One process; more servers need Redis"),
    dr("AI", "Local Ollama", "Wiki text stays on the computer", "Needs Ollama and a model installed"),
  ], { x: 0.5, y: 1.35, w: 9.0, colW: [1.6, 2.1, 2.9, 2.4], fontSize: 11, color: INK, border: { type: "solid", color: H.accent3, pt: 0.75 }, valign: "middle", margin: [4, 6, 4, 6], rowH: 0.48, objectName: id("decision-table") });
  rrect(s, 0.5, 4.45, 9.0, 0.62, { fill: TINT, line: TINT, name: "decision-note" });
  text(s, "Not microservices: one backend is easier for a three-person team to run. The clear module boundaries keep a later split possible.", 0.7, 4.5, 8.6, 0.52, { fontSize: 11, valign: "middle" });
  s.addNotes("Each row is one design choice and what it costs. We built one backend split into modules instead of microservices, because it is simpler to run and one database makes search and analytics easy. SQLite needs no server. Instead of live co-typing we use a version check, so nobody's work is overwritten. WebSocket signals give instant updates but live in one process. Local Ollama keeps wiki text on the computer.\n\nAdjust the wording if your team weighed these options differently.");

  // 16. Innovation -----------------------------------------------------
  s = content("Design decisions", "Innovation and Creativity", "Design decisions");
  const inn = [
    ["LuSparkles", "Ask the Wiki", "Answers from articles you may read, with links to the sources"],
    ["LuHeartPulse", "Knowledge health score", "Score out of 100: stale pages, broken links, duplicates, missing tags"],
    ["LuRadio", "Live presence, safe saves", "See who is viewing or editing; conflicts never overwrite"],
    ["LuSearch", "Hybrid search", "Word ranking plus meaning search, with filters and suggestions"],
    ["LuLayoutTemplate", "Templates + AI drafting", "Runbook, SOP, Troubleshooting, Onboarding, Architecture"],
    ["LuGitCompare", "Compare and restore", "Side-by-side versions; a restore adds a new version"],
  ];
  inn.forEach(([ic, h, d], i) => {
    const x = 0.5 + (i % 3) * 3.05, y = 1.35 + Math.floor(i / 3) * 1.92;
    rrect(s, x, y, 2.85, 1.75, { name: "idea-card" });
    icon(s, ic, x + 0.2, y + 0.2, 0.5);
    text(s, h, x + 0.2, y + 0.82, 2.5, 0.3, { fontSize: 13, bold: true, color: NAVY });
    text(s, d, x + 0.2, y + 1.13, 2.5, 0.55, { fontSize: 11 });
  });
  s.addNotes("Six things that go beyond a basic wiki, all in the project. Ask the Wiki answers questions only from articles you may read and links to the sources; it needs Ollama. Knowledge health gives a score and lists problems. Live presence shows who is viewing or editing. Hybrid search mixes word and meaning search. Five templates help start an article. Version compare and restore means nothing is lost.");

  // 17. Team split -----------------------------------------------------
  pres.addSection({ title: "Team and close" });
  s = content("Team", "Proposed Presentation Split", "Team and close");
  const team = [
    [NAMES[0], "CN", "Introduction and frontend", ["Purpose, roles and pages", "React screens and navigation", "Article page and editor"]],
    [NAMES[1], "T", "Backend and data", ["FastAPI modules and API", "Sign-in, tokens, role checks", "Database, reviews, versions"]],
    [NAMES[2], "SP", "Collaboration, search and AI", ["Live updates and conflicts", "Search, analytics, health", "AI with Ollama"]],
  ];
  team.forEach(([nm, ini, area, items], i) => {
    const x = 0.5 + i * 3.05;
    rrect(s, x, 1.35, 2.85, 3.75, { name: "presenter-card" });
    label(s, ini, x + 0.25, 1.55, 0.62, 0.62, { shape: pres.shapes.OVAL, fill: NAVY, line: NAVY, color: WHITE, fontSize: 14, margin: 0, name: "initials" });
    text(s, nm, x + 1.02, 1.6, 1.75, 0.3, { fontSize: 14, bold: true, color: NAVY });
    text(s, area, x + 1.02, 1.9, 1.75, 0.45, { fontSize: 10, color: BLUE, bold: true });
    s.addText(bullets(items, { fontSize: 11, space: 4 }), { x: x + 0.25, y: 2.5, w: 2.45, h: 1.15, valign: "top", margin: 0, isTextBox: true, objectName: id("presenter-topics") });
    rrect(s, x + 0.2, 3.85, 2.45, 1.05, { fill: TINT, line: TINT, name: "contribution-box" });
    s.addText([{ text: "Actual contribution:", options: { bold: true, fontSize: 10, color: NAVY, breakLine: true } }, { text: "[add here]", options: { fontSize: 10, italic: true, color: MUTED } }], { x: x + 0.32, y: 3.92, w: 2.2, h: 0.9, valign: "top", margin: 0, isTextBox: true, objectName: id("contribution-line") });
  });
  s.addNotes("This is a proposed split for presenting, based on the areas of the project. It is not a record of who built what. Before the meeting, each of us replaces '[add here]' with what we actually built or changed, and adjusts the topics if needed.");

  // 18. Thank you ------------------------------------------------------
  s = pres.addSlide({ masterName: "CLOSING", sectionTitle: "Team and close" });
  s.addText("Thank You", { placeholder: "title" });
  s.addText("Questions and discussion", { placeholder: "body" });
  [["CN", NAMES[0]], ["T", NAMES[1]], ["SP", NAMES[2]]].forEach(([ini, nm], i) => {
    const cx = 2.0 + i * 3.0;
    label(s, ini, cx - 0.4, 3.3, 0.8, 0.8, { shape: pres.shapes.OVAL, fill: BLUE, line: BLUE, color: WHITE, fontSize: 16, margin: 0, name: "initials" });
    text(s, nm, cx - 1.3, 4.22, 2.6, 0.35, { fontSize: 15, bold: true, color: WHITE, align: "center", name: "presenter-name" });
  });
  s.addNotes("Thank you for listening. We are happy to take questions, and we can show a short demo of creating, reviewing and searching an article.");

  await pres.writeFile({ fileName: OUT });
  await applyTheme(OUT, THEME);
  console.log("wrote", OUT);
}

function slide_icon_plain(s, name, hex, x, y, d) {
  s.addImage({ data: ICONS[name + hex], x, y, w: d, h: d, altText: name === "LuCircleCheck" ? "Done" : "Limitation", objectName: id("status-icon") });
}

main().catch((e) => { console.error(e); process.exit(1); });
