// Generates the custom SVG cards for the GitHub profile README.
const fs = require("fs");
const path = require("path");
const OUT = process.argv[2];
fs.mkdirSync(OUT, { recursive: true });

const FONT = "'Segoe UI', Inter, -apple-system, BlinkMacSystemFont, Helvetica, Arial, sans-serif";
const MONO = "'Cascadia Code', 'JetBrains Mono', 'SF Mono', Consolas, Menlo, monospace";
const C = {
  bg: "#0A0F1F", bg2: "#0F1730", border: "#1E2A47", text: "#F1F5F9", muted: "#94A3B8", dim: "#64748B",
  accent: "#60A5FA", accent2: "#A5C8FD", soft: "#CBD5E1", pillLine: "#2A3A5E",
};
// One accent colour: every former colour maps to it.
C.cyan = C.indigo = C.pink = C.green = C.amber = C.accent;
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// Rough text width so pills and chips fit their labels.
function textWidth(s, size, mono = false) {
  if (mono) return s.length * size * 0.62;
  let w = 0;
  for (const ch of s) {
    if (" iljtfr.,'|:;!·".includes(ch)) w += 0.3;
    else if (/[A-Z0-9]/.test(ch)) w += 0.64;
    else if ("mw".includes(ch)) w += 0.82;
    else w += 0.53;
  }
  return w * size;
}

const defs = (extra = "") => `
  <defs>
    <linearGradient id="accent" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="${C.accent}"/><stop offset="1" stop-color="${C.accent2}"/>
    </linearGradient>
    <linearGradient id="card" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${C.bg2}"/><stop offset="1" stop-color="${C.bg}"/>
    </linearGradient>
    <pattern id="dots" width="24" height="24" patternUnits="userSpaceOnUse">
      <circle cx="2" cy="2" r="1" fill="#ffffff" opacity="0.06"/>
    </pattern>
    ${extra}
  </defs>`;

const style = (extra = "") => `
  <style>
    .t{font-family:${FONT};}
    .m{font-family:${MONO};}
    ${extra}
    @media (prefers-reduced-motion: reduce){*{animation:none!important;}}
  </style>`;

const frame = (w, h) => `
  <rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="22" fill="url(#card)" stroke="${C.border}" stroke-width="2"/>
  <rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="22" fill="url(#dots)"/>`;

const svg = (w, h, body, extraDefs = "", extraStyle = "") =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img">
${defs(extraDefs)}${style(extraStyle)}${frame(w, h)}
${body}
</svg>
`;

function sectionTitle(num, title, sub) {
  return `
  <text x="48" y="62" class="m" font-size="14" fill="${C.cyan}" letter-spacing="2">${num}</text>
  <text x="${48 + textWidth(num, 14, true) + 14}" y="64" class="t" font-size="28" font-weight="700" fill="${C.text}">${esc(title)}</text>
  ${sub ? `<text x="48" y="96" class="t" font-size="16" fill="${C.muted}">${esc(sub)}</text>` : ""}
  <rect x="48" y="${sub ? 114 : 82}" width="72" height="4" rx="2" fill="url(#accent)"/>`;
}

function pill(x, y, label, color = C.indigo, size = 13) {
  const w = textWidth(label, size) + 26;
  return {
    w,
    s: `<g><rect x="${x}" y="${y}" width="${w.toFixed(1)}" height="${size + 15}" rx="${(size + 15) / 2}" fill="#ffffff" fill-opacity="0.04" stroke="${C.pillLine}"/>
      <text x="${(x + w / 2).toFixed(1)}" y="${y + size + 5}" text-anchor="middle" class="t" font-size="${size}" font-weight="600" fill="${C.soft}">${esc(label)}</text></g>`,
  };
}

function pillRows(x, y, labels, color, size, maxX) {
  let cx = x, cy = y, out = "";
  for (const l of labels) {
    let p = pill(cx, cy, l, color, size);
    if (cx + p.w > maxX && cx !== x) { cx = x; cy += size + 25; p = pill(cx, cy, l, color, size); }
    out += p.s; cx += p.w + 10;
  }
  return { s: out, bottom: cy + size + 15 };
}

// ---------- Banner ----------
function header() {
  const W = 1200, H = 440;
  const layers = [
    [880, [150, 230, 310]],
    [990, [110, 190, 270, 350]],
    [1100, [170, 290]],
  ];
  let lines = "", nodes = "", k = 0;
  for (let i = 0; i < layers.length - 1; i++) {
    const [x1, ys1] = layers[i], [x2, ys2] = layers[i + 1];
    for (const a of ys1) for (const b of ys2)
      lines += `<line x1="${x1}" y1="${a}" x2="${x2}" y2="${b}" class="edge" style="animation-delay:${(k++ % 7) * 0.4}s"/>`;
  }
  k = 0;
  for (const [x, ys] of layers) for (const y of ys) {
    nodes += `<circle cx="${x}" cy="${y}" r="14" fill="${C.bg}" stroke="url(#accent)" stroke-width="3"/>
      <circle cx="${x}" cy="${y}" r="6" fill="${[C.cyan, C.indigo, C.pink][k % 3]}" class="pulse" style="animation-delay:${(k++ * 0.35).toFixed(2)}s"/>`;
  }
  let cx = 64, chips = "";
  for (const [l, c] of [["LLM Reliability", C.cyan], ["RAG", C.indigo], ["Reinforcement Learning", C.pink], ["Agentic AI", C.green]]) {
    const p = pill(cx, 352, l, c, 14); chips += p.s; cx += p.w + 12;
  }
  const body = `
  <circle cx="250" cy="90" r="160" fill="${C.indigo}" opacity="0.09" filter="url(#blur)" class="orb1"/>
  <circle cx="980" cy="360" r="170" fill="${C.pink}" opacity="0.09" filter="url(#blur)" class="orb2"/>
  <circle cx="700" cy="60" r="120" fill="${C.cyan}" opacity="0.09" filter="url(#blur)" class="orb1"/>
  <g>${lines}</g><g>${nodes}</g>
  <text x="64" y="92" class="m" font-size="16" fill="${C.cyan}">~/soumyajit $ whoami<tspan class="cursor">▌</tspan></text>
  <text x="62" y="170" class="t" font-size="68" font-weight="800" fill="${C.text}" letter-spacing="-1">Soumyajit Jalua</text>
  <rect x="64" y="192" width="140" height="5" rx="2.5" fill="url(#accent)"/>
  <text x="64" y="240" class="t" font-size="25" font-weight="600" fill="url(#accent)">AI &amp; ML Researcher  ·  Assistant Professor (CSE)</text>
  <text x="64" y="284" class="t" font-size="18" fill="${C.muted}">I make large language models more reliable, grounded and efficient,</text>
  <text x="64" y="312" class="t" font-size="18" fill="${C.muted}">and I teach AI, ML and NLP to the next generation of engineers.</text>
  ${chips}`;
  const extraDefs = `<filter id="blur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="50"/></filter>`;
  const extraStyle = `
    .edge{stroke:${C.indigo};stroke-opacity:.22;stroke-width:1.5;stroke-dasharray:6 8;animation:flow 3s linear infinite;}
    @keyframes flow{to{stroke-dashoffset:-56;}}
    .pulse{transform-box:fill-box;transform-origin:center;animation:pulse 2.6s ease-in-out infinite;}
    @keyframes pulse{0%,100%{opacity:.55;transform:scale(.8);}50%{opacity:1;transform:scale(1.15);}}
    .orb1{animation:drift 12s ease-in-out infinite alternate;}
    .orb2{animation:drift 15s ease-in-out infinite alternate-reverse;}
    @keyframes drift{to{transform:translate(40px,25px);}}
    .cursor{animation:blink 1.1s steps(1) infinite;}
    @keyframes blink{50%{opacity:0;}}`;
  return svg(W, H, body, extraDefs, extraStyle);
}

// ---------- Highlights ----------
function highlights() {
  const W = 1200, H = 176;
  const tiles = [
    ["2", "Patents Granted", "India  ·  United Kingdom", C.cyan],
    ["Scopus", "Paper at ICDAI 2026", "Hallucination reduction in LLMs", C.indigo],
    ["Best Paper", "Award", "International conference", C.pink],
    ["AIR 2741", "IIT JAM 2023", "out of 73,360 candidates", C.amber],
  ];
  const tw = 270, gap = 18, x0 = (W - (tw * 4 + gap * 3)) / 2;
  let body = "";
  tiles.forEach(([big, label, sub, col], i) => {
    const x = x0 + i * (tw + gap);
    body += `
    <rect x="${x}" y="24" width="${tw}" height="128" rx="16" fill="#ffffff" fill-opacity="0.025" stroke="${C.border}"/>
    <rect x="${x}" y="24" width="4" height="128" rx="2" fill="${col}"/>
    <text x="${x + 26}" y="72" class="t" font-size="34" font-weight="800" fill="${col}">${esc(big)}</text>
    <text x="${x + 26}" y="104" class="t" font-size="16" font-weight="600" fill="${C.text}">${esc(label)}</text>
    <text x="${x + 26}" y="129" class="t" font-size="14" fill="${C.muted}">${esc(sub)}</text>`;
  });
  return svg(W, H, body);
}

// ---------- Research ----------
function research() {
  const W = 1200, H = 400;
  const cards = [
    ["Hallucination Reduction", ["Cache-aware prompting and", "decoding strategies that keep", "LLM answers factual."], C.cyan, "01"],
    ["Alignment with RL", ["Reinforcement learning so", "LLMs reason well without", "direct human feedback."], C.indigo, "02"],
    ["Grounded Retrieval", ["Retrieval-augmented generation", "(RAG) that grounds answers", "in real documents."], C.pink, "03"],
    ["Efficient Inference", ["Running models fast under", "tight memory and latency", "limits, down to edge devices."], C.green, "04"],
  ];
  const cw = 262, gap = 18, x0 = 48, y = 150;
  let body = sectionTitle("01", "Research Focus", "Reliable and efficient AI: large language models, reinforcement learning and the mathematics behind ML.");
  cards.forEach(([t, lines, col, n], i) => {
    const x = x0 + i * (cw + gap);
    body += `
    <rect x="${x}" y="${y}" width="${cw}" height="210" rx="16" fill="#ffffff" fill-opacity="0.025" stroke="${C.border}"/>
    <rect x="${x + 22}" y="${y + 22}" width="44" height="44" rx="12" fill="${col}" fill-opacity="0.14" stroke="${col}" stroke-opacity="0.5"/>
    <text x="${x + 44}" y="${y + 50}" text-anchor="middle" class="m" font-size="15" font-weight="700" fill="${col}">${n}</text>
    <text x="${x + 22}" y="${y + 100}" class="t" font-size="19" font-weight="700" fill="${C.text}">${esc(t)}</text>
    ${lines.map((l, j) => `<text x="${x + 22}" y="${y + 132 + j * 23}" class="t" font-size="15" fill="${C.muted}">${esc(l)}</text>`).join("")}`;
  });
  return svg(W, H, body);
}

// ---------- Journey ----------
function journey() {
  const items = [
    ["Jan 2026 – Present", "Assistant Professor", "Swami Vivekananda University", "Teaching AI, ML, DSA and NLP  ·  guiding student research projects", C.cyan, true],
    ["Jul 2025 – Dec 2025", "Assistant Professor, CSE", "Saroj International University", "Taught AI, ML, DSA, NLP and data analysis  ·  curriculum and mentoring", C.indigo],
    ["Jun 2024 – Mar 2025", "Generative AI Engineer", "Logical Analytics", "OCR + LLM data extraction (80% faster)  ·  fine-tuned models to 96% accuracy  ·  Flutter app", C.pink],
    ["2023 – 2025", "M.Sc. Artificial Intelligence & ML", "IIIT Lucknow  ·  CGPA 7.94", "Thesis: Adaptive Multi-Style Fusion for IoT-Driven Interior Design", C.green],
    ["2020 – 2023", "B.Sc. Mathematics (Honours)", "Panskura Banamali College  ·  CGPA 8.1", "Cracked IIT JAM 2023 with All India Rank 2741", C.amber],
  ];
  const W = 1200, step = 96, y0 = 160, H = y0 + items.length * step + 10;
  const lx = 268;
  let body = sectionTitle("02", "Journey", "From mathematics to AI research, industry and the classroom.");
  body += `<rect x="${lx - 1.5}" y="${y0 - 10}" width="3" height="${(items.length - 1) * step + 20}" rx="1.5" fill="url(#vgrad)"/>`;
  items.forEach(([date, role, org, detail, col, now], i) => {
    const y = y0 + i * step;
    body += `
    <text x="${lx - 30}" y="${y + 6}" text-anchor="end" class="m" font-size="14" fill="${C.muted}">${esc(date)}</text>
    ${now ? `<circle cx="${lx}" cy="${y}" r="15" fill="${col}" opacity="0.25" class="ring"/>` : ""}
    <circle cx="${lx}" cy="${y}" r="9" fill="${C.bg}" stroke="${col}" stroke-width="3"/>
    <circle cx="${lx}" cy="${y}" r="3.5" fill="${col}"/>
    <text x="${lx + 34}" y="${y + 7}" class="t" font-size="21" font-weight="700" fill="${C.text}">${esc(role)}</text>
    ${now ? pill(lx + 46 + textWidth(role, 21), y - 11, "NOW", C.green, 11).s : ""}
    <text x="${lx + 34}" y="${y + 33}" class="t" font-size="16" font-weight="600" fill="${C.soft}">${esc(org)}</text>
    <text x="${lx + 34}" y="${y + 57}" class="t" font-size="14.5" fill="${C.muted}">${esc(detail)}</text>`;
  });
  const extraDefs = `<linearGradient id="vgrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${C.accent}"/><stop offset="1" stop-color="${C.pillLine}"/></linearGradient>`;
  const extraStyle = `.ring{transform-box:fill-box;transform-origin:center;animation:ring 2s ease-out infinite;}
    @keyframes ring{0%{transform:scale(.6);opacity:.6;}100%{transform:scale(1.8);opacity:0;}}`;
  return svg(W, H, body, extraDefs, extraStyle);
}

// ---------- Publications ----------
function publications() {
  const rows = [
    ["PAPER", C.cyan, "Cache-Aware Prompting and Decoding Strategies for Reducing Hallucinations in LLMs", "ICDAI (Scopus-indexed)  ·  Conference article  ·  first author", "2026"],
    ["PATENT", C.pink, "An IoT-Based Medical Report Authentication Device", "The Patent Office, Government of India  ·  No. 511258-001", "Granted Jul 2026"],
    ["PATENT", C.pink, "A Smart Computer Device with Integrated Multimedia Security and Watermark Verification", "United Kingdom patent  ·  App. No. 6529183", "Granted Jul 2026"],
    ["IN PREP", C.dim, "LLM Reasoning Without Direct Human Feedback", "Working paper  ·  with Dr. Pabitra Pal", "2026"],
  ];
  const W = 1200, y0 = 150, step = 92, H = y0 + rows.length * step + 16;
  let body = sectionTitle("03", "Publications & Patents", "Research that has been published, granted or is on the way.");
  rows.forEach(([tag, col, title, meta, when], i) => {
    const y = y0 + i * step;
    const tagW = 104;
    body += `
    <rect x="48" y="${y}" width="${W - 96}" height="${step - 14}" rx="14" fill="#ffffff" fill-opacity="0.025" stroke="${C.border}"/>
    <rect x="70" y="${y + 24}" width="${tagW}" height="30" rx="15" fill="${col}" fill-opacity="0.12" stroke="${col}" stroke-opacity="0.5"/>
    <text x="${70 + tagW / 2}" y="${y + 44}" text-anchor="middle" class="m" font-size="12.5" font-weight="700" fill="${col}" letter-spacing="1">${tag}</text>
    <text x="198" y="${y + 34}" class="t" font-size="17.5" font-weight="700" fill="${C.text}">${esc(title)}</text>
    <text x="198" y="${y + 59}" class="t" font-size="14.5" fill="${C.muted}">${esc(meta)}</text>
    <text x="${W - 72}" y="${y + 46}" text-anchor="end" class="t" font-size="14.5" font-weight="600" fill="${col}">${esc(when)}</text>`;
  });
  return svg(W, H, body);
}

// ---------- Project cards ----------
const projects = [
  ["deep-research", "AGENTIC AI", "Deep Research Agent", ["Multi-agent system that breaks a hard question", "into steps, searches the web and writes a report."], ["LangGraph", "LangChain", "Tavily", "Streamlit"], C.cyan, "GitHub"],
  ["rag-gpt", "RAG", "RAG-GPT", ["Chat with your PDFs and docs: pre-built indexes,", "live uploads and one-click summaries."], ["LangChain", "ChromaDB", "GPT", "Gradio"], C.indigo, "GitHub"],
  ["chess", "AI AGENTS", "AI Chess Arena", ["Chess platform where AI agents analyse the", "position in real time and coach your endgame."], ["React", "Node.js", "Groq", "WebSockets"], C.pink, "Live demo"],
  ["cve", "NLP  ·  SECURITY", "CVE Analysis System", ["Search security vulnerabilities and get AI-written", "risk insights with interactive CVSS dashboards."], ["Python", "MongoDB", "Groq", "Plotly"], C.green, "Live demo"],
  ["bart", "FINE-TUNING", "BART Spam Classifier", ["Fine-tuned BART transformer for SMS spam", "detection: 98% accuracy and 96% F1-score."], ["Transformers", "PyTorch", "Hugging Face"], C.amber, "GitHub"],
  ["documind", "RAG  ·  DEEPSEEK", "DocuMind AI", ["Ask questions about any PDF and get answers", "grounded in the document, powered by DeepSeek R1."], ["DeepSeek R1", "RAG", "Streamlit", "Python"], C.cyan, "GitHub"],
];
function projectCard([, cat, title, desc, stack, col, cta]) {
  const W = 600, H = 260;
  const ctaText = cta === "Live demo" ? "Live demo  →" : "View code  →";
  const body = `
  <g clip-path="url(#cardclip)"><rect x="0" y="0" width="${W}" height="7" fill="${col}"/></g>
  <circle cx="${W - 60}" cy="60" r="90" fill="${col}" opacity="0.09" filter="url(#blur)"/>
  <text x="32" y="52" class="m" font-size="13" font-weight="700" fill="${col}" letter-spacing="2">${esc(cat)}</text>
  <text x="32" y="94" class="t" font-size="28" font-weight="800" fill="${C.text}">${esc(title)}</text>
  ${desc.map((l, j) => `<text x="32" y="${128 + j * 24}" class="t" font-size="15.5" fill="${C.muted}">${esc(l)}</text>`).join("")}
  ${pillRows(32, 196, stack, col, 12.5, 420).s}
  <text x="${W - 32}" y="216" text-anchor="end" class="t" font-size="14" font-weight="700" fill="${C.text}">${ctaText}</text>`;
  return svg(W, H, body, `<filter id="blur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="40"/></filter><clipPath id="cardclip"><rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="22"/></clipPath>`);
}

// ---------- Toolkit ----------
function toolkit() {
  const groups = [
    ["LANGUAGES", ["Python", "JavaScript", "SQL", "C", "HTML / CSS", "Dart"], C.cyan],
    ["AI & ML", ["PyTorch", "TensorFlow", "Scikit-learn", "Hugging Face", "LangChain", "LangGraph", "RAG", "XGBoost", "OpenCV"], C.indigo],
    ["MLOPS & CLOUD", ["FastAPI", "Flask", "Docker", "MLflow", "AWS (EC2, S3, Lambda)", "CI/CD for ML", "Git"], C.pink],
    ["DATA", ["PySpark", "PostgreSQL", "MongoDB", "Pandas", "Power BI", "Hadoop", "ETL pipelines"], C.green],
    ["APPS", ["React", "Node.js", "Flutter", "Streamlit", "Gradio"], C.amber],
  ];
  let y = 158, body = sectionTitle("05", "Toolkit", "What I use to research, build and ship.");
  for (const [g, items, col] of groups) {
    body += `<text x="48" y="${y + 20}" class="m" font-size="13" font-weight="700" fill="${col}" letter-spacing="1.5">${esc(g)}</text>`;
    const r = pillRows(230, y, items, col, 14, 1150);
    body += r.s;
    y = r.bottom + 22;
  }
  const H = y + 12;
  return svg(1200, H, body);
}

// ---------- Section title (for projects) ----------
function projectsTitle() {
  return svg(1200, 150, sectionTitle("04", "Featured Projects", "Click any card to open the code or the live demo."));
}

// ---------- Footer ----------
function footer() {
  const W = 1200, H = 230;
  const body = `
  <circle cx="200" cy="200" r="160" fill="${C.indigo}" opacity="0.09" filter="url(#blur)" class="orb1"/>
  <circle cx="1000" cy="40" r="150" fill="${C.pink}" opacity="0.09" filter="url(#blur)" class="orb2"/>
  <text x="600" y="98" text-anchor="middle" class="t" font-size="38" font-weight="800" fill="${C.text}">Let's build <tspan fill="url(#accent)">reliable AI</tspan> together.</text>
  <text x="600" y="140" text-anchor="middle" class="t" font-size="17" fill="${C.muted}">Open to research collaborations, guest lectures and applied AI projects.</text>
  <text x="600" y="184" text-anchor="middle" class="m" font-size="15" fill="${C.cyan}">soumyajitjalua@gmail.com</text>`;
  const extraDefs = `<filter id="blur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="50"/></filter>`;
  const extraStyle = `.orb1{animation:drift 12s ease-in-out infinite alternate;}.orb2{animation:drift 15s ease-in-out infinite alternate-reverse;}
    @keyframes drift{to{transform:translate(50px,-20px);}}`;
  return svg(W, H, body, extraDefs, extraStyle);
}

const files = {
  "header.svg": header(),
  "highlights.svg": highlights(),
  "research.svg": research(),
  "journey.svg": journey(),
  "publications.svg": publications(),
  "projects-title.svg": projectsTitle(),
  "toolkit.svg": toolkit(),
  "footer.svg": footer(),
};
for (const p of projects) files[`project-${p[0]}.svg`] = projectCard(p);
for (const [n, s] of Object.entries(files)) fs.writeFileSync(path.join(OUT, n), s);
console.log(Object.keys(files).join("\n"));
