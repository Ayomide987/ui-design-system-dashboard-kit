// Zero-dependency checks. Run: node tests/run-tests.mjs
import { readFileSync } from "node:fs";
import { Script } from "node:vm";
import { fileURLToPath } from "node:url";
import { join } from "node:path";

const root = fileURLToPath(new URL("..", import.meta.url));
const read = (p) => readFileSync(join(root, p), "utf8");
let pass = 0, fail = 0;
const check = (name, ok, detail = "") => {
  if (ok) { pass++; console.log(`PASS  ${name}${detail ? " — " + detail : ""}`); }
  else { fail++; console.log(`FAIL  ${name}${detail ? " — " + detail : ""}`); }
};

const tokensCss = read("css/tokens.css");
const componentsCss = read("css/components.css");
const index = read("index.html"), dashboard = read("dashboard.html");
const jsFiles = ["js/kit.js", "js/gallery.js", "js/dashboard.js"];

/* --- Token parsing --- */
function parseTokens(css, selectorPattern) {
  const m = css.match(selectorPattern);
  if (!m) return {};
  const out = {};
  for (const [, name, value] of m[1].matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g))
    out[name] = value.trim();
  return out;
}
const light = parseTokens(tokensCss, /:root\{([\s\S]*?)\n\}/);
const dark = parseTokens(tokensCss, /:root\[data-theme="dark"\]\{([\s\S]*?)\n\}/);
const colourTokens = Object.keys(light).filter(k => k.startsWith("--color-"));
check("light theme defines colour tokens", colourTokens.length >= 20, `${colourTokens.length} colour tokens`);
check("dark theme overrides every colour token",
  colourTokens.every(k => k in dark),
  `dark defines ${Object.keys(dark).filter(k => k.startsWith("--color-")).length}/${colourTokens.length}`);
for (const group of ["--text-", "--space-", "--radius-", "--shadow-", "--motion-"])
  check(`token group ${group}* exists`, Object.keys(light).some(k => k.startsWith(group)));
check("reduced-motion token override present", tokensCss.includes("prefers-reduced-motion"));
check("kit.js respects prefers-color-scheme + persists theme",
  read("js/kit.js").includes("prefers-color-scheme") && read("js/kit.js").includes("localStorage"));

/* --- Contrast (WCAG relative luminance, computed from hex) --- */
function luminance(hex) {
  const c = hex.replace("#", "");
  const [r, g, b] = [0, 2, 4].map(i => parseInt(c.slice(i, i + 2), 16) / 255)
    .map(v => v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
const ratio = (a, b) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};
const pairs = [
  ["--color-text", "--color-bg"], ["--color-text", "--color-surface"],
  ["--color-text-muted", "--color-bg"], ["--color-text-muted", "--color-surface"],
  ["--color-on-primary", "--color-primary"], ["--color-on-accent", "--color-accent"],
  ["--color-success", "--color-success-bg"], ["--color-warning", "--color-warning-bg"],
  ["--color-danger", "--color-danger-bg"], ["--color-info", "--color-info-bg"],
  ["--color-link", "--color-surface"], ["--color-link", "--color-bg"],
];
const contrastReport = [];
for (const [themeName, theme] of [["light", light], ["dark", dark]]) {
  for (const [fg, bg] of pairs) {
    const r = ratio(theme[fg], theme[bg]);
    contrastReport.push(`${themeName} ${fg} on ${bg}: ${r.toFixed(2)}:1`);
    check(`contrast AA ${themeName} ${fg} on ${bg}`, r >= 4.5, `${r.toFixed(2)}:1`);
  }
}

/* --- Every class used in HTML is defined in CSS --- */
const defined = new Set([...componentsCss.matchAll(/\.([a-zA-Z][\w-]*)/g)].map(m => m[1]));
for (const [name, html] of [["index.html", index], ["dashboard.html", dashboard]]) {
  const used = new Set();
  for (const [, cls] of html.matchAll(/class="([^"]+)"/g))
    cls.split(/\s+/).forEach(c => c && used.add(c));
  const missing = [...used].filter(c => !defined.has(c));
  check(`${name}: all ${used.size} classes defined in CSS`, missing.length === 0,
    missing.length ? "missing: " + missing.join(", ") : "none missing");
}

/* --- No external resources / zero dependencies --- */
for (const [name, content] of [["index.html", index], ["dashboard.html", dashboard],
    ["tokens.css", tokensCss], ["components.css", componentsCss],
    ...jsFiles.map(f => [f, read(f)])])
  check(`${name}: no external URLs`, !/https?:\/\//.test(content));

/* --- HTML accessibility basics --- */
for (const [name, html] of [["index.html", index], ["dashboard.html", dashboard]]) {
  check(`${name}: lang attribute`, /<html lang="en">/.test(html));
  check(`${name}: title present`, /<title>[^<]+<\/title>/.test(html));
  check(`${name}: skip link to #main`, html.includes('class="skip-link" href="#main"') && html.includes('id="main"'));
  check(`${name}: theme toggle has aria-pressed`, html.includes("data-theme-toggle") && html.includes("aria-pressed"));
  check(`${name}: modal is labelled dialog`, html.includes('role="dialog"') && html.includes("aria-modal=\"true\"") && html.includes("aria-labelledby"));
  check(`${name}: labelled fictional/lab data`, /fictional/i.test(html) && /lab/i.test(html));
}
check("index: tabs use tablist/tab/tabpanel roles",
  index.includes('role="tablist"') && index.includes('role="tab"') && index.includes('role="tabpanel"'));
check("index: form errors wired with aria-invalid + describedby",
  index.includes("aria-invalid") && index.includes("aria-describedby"));
check("index: progressbar role with values", index.includes('role="progressbar"') && index.includes("aria-valuenow"));
check("dashboard: chart has img role + data table alternative",
  dashboard.includes('role="img"') && dashboard.includes("chart-table") && dashboard.includes("aria-label"));
check("dashboard: sidebar nav labelled", dashboard.includes('aria-label="Dashboard"'));
check("tables use aria-sort + caption",
  index.includes("aria-sort") && dashboard.includes("aria-sort") && index.includes("<caption>"));

/* --- JS parses --- */
for (const f of jsFiles) {
  let ok = true; try { new Script(read(f)); } catch { ok = false; }
  check(`${f}: parses as valid JS`, ok);
}
check("kit.js: modal focus trap + Esc + focus restore",
  read("js/kit.js").includes("Escape") && read("js/kit.js").includes("opener.focus()"));

console.log("\nContrast report (computed):\n" + contrastReport.join("\n"));
console.log(`\n${pass} passed, ${fail} failed, ${pass + fail} total`);
process.exit(fail ? 1 : 0);
