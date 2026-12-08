// Headless Chrome via CDP (Node built-in WebSocket/fetch only).
// Usage:
//   node cdp-snap.mjs capture <previewBaseUrl> <devBaseUrl> <outDir>
//   node cdp-snap.mjs diff <dirA> <dirB> <outDir>
import { spawn } from "node:child_process";
import { mkdirSync, writeFileSync, readFileSync, readdirSync, rmSync, existsSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";

const CHROME = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const PORT = 9333 + Math.floor(Math.random() * 500);
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function launch() {
  const profile = join(tmpdir(), `cdp-snap-${Date.now()}`);
  const proc = spawn(CHROME, ["--headless=new", `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`, "--no-first-run", "--no-default-browser-check", "--hide-scrollbars", "--force-device-scale-factor=1", "--disable-gpu", "about:blank"], { stdio: "ignore" });
  for (let i = 0; i < 50; i++) {
    try { await fetch(`http://127.0.0.1:${PORT}/json/version`); break; } catch { await sleep(200); }
  }
  const targets = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json();
  const page = targets.find(t => t.type === "page");
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  let id = 0; const pending = new Map(); const listeners = [];
  ws.onmessage = ev => {
    const msg = JSON.parse(ev.data);
    if (msg.id && pending.has(msg.id)) { const { res, rej } = pending.get(msg.id); pending.delete(msg.id); msg.error ? rej(new Error(JSON.stringify(msg.error))) : res(msg.result); }
    else if (msg.method) listeners.forEach(l => l(msg));
  };
  const send = (method, params = {}) => new Promise((res, rej) => { const i = ++id; pending.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method, params })); });
  const close = () => { try { ws.close(); } catch {} proc.kill(); setTimeout(() => { try { rmSync(profile, { recursive: true, force: true }); } catch {} }, 1500); };
  return { send, on: l => listeners.push(l), close };
}

async function evaluate(cdp, expression) {
  const r = await cdp.send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
  if (r.exceptionDetails) throw new Error(`eval failed: ${expression.slice(0, 80)} :: ${JSON.stringify(r.exceptionDetails).slice(0, 300)}`);
  return r.result.value;
}
async function waitFor(cdp, expression, timeout = 20000) {
  const t0 = Date.now();
  while (Date.now() - t0 < timeout) { if (await evaluate(cdp, `!!(${expression})`)) return true; await sleep(150); }
  throw new Error(`timeout waiting for ${expression}`);
}
async function navigate(cdp, url) {
  await cdp.send("Page.navigate", { url });
  await sleep(300);
  await waitFor(cdp, `document.readyState === "complete"`);
}
async function viewport(cdp, width, height, mobile) {
  await cdp.send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile });
  await cdp.send("Emulation.setTouchEmulationEnabled", { enabled: mobile });
}
async function shot(cdp, file, fullPage) {
  await evaluate(cdp, "document.fonts.ready.then(() => true)");
  await sleep(400);
  const params = { format: "png" };
  if (fullPage) {
    const { cssContentSize } = await cdp.send("Page.getLayoutMetrics");
    params.captureBeyondViewport = true;
    params.clip = { x: 0, y: 0, width: Math.ceil(cssContentSize.width), height: Math.ceil(cssContentSize.height), scale: 1 };
  }
  // Wait for a stable frame: late web-font subsets can re-rasterize text after fonts.ready.
  let { data } = await cdp.send("Page.captureScreenshot", params);
  for (let tries = 0; tries < 10; tries++) {
    await sleep(700);
    const next = (await cdp.send("Page.captureScreenshot", params)).data;
    if (next === data) break;
    data = next;
    if (tries === 9) console.log(`WARN unstable frame: ${file}`);
  }
  writeFileSync(file, Buffer.from(data, "base64"));
}
// Scroll-driven reveal animations (animation-timeline: view()) only resolve for content that has
// been scrolled into view, so capture the page viewport by viewport like a visitor sees it.
async function shotScroll(cdp, prefix) {
  const { h, vh } = await evaluate(cdp, `({ h: document.documentElement.scrollHeight, vh: innerHeight })`);
  let n = 0;
  for (let y = 0; y < h; y += vh) {
    n++;
    await evaluate(cdp, `window.scrollTo({ top: ${y}, left: 0, behavior: "instant" }); true`);
    await shot(cdp, `${prefix}-${String(n).padStart(2, "0")}.png`, false);
  }
  await evaluate(cdp, `window.scrollTo({ top: 0, left: 0, behavior: "instant" }); true`);
}
const STYLE_DUMP =`(() => {
  const props = ["display","position","width","height","margin","padding","color","background-color","background-image","font-family","font-size","font-weight","line-height","letter-spacing","border","border-radius","box-shadow","opacity","transform","transition","animation-name","animation-duration","animation-timing-function","z-index","outline","filter","text-shadow"];
  return [...document.querySelectorAll("body *")].map((el, i) => {
    const cs = getComputedStyle(el);
    return { i, key: el.tagName.toLowerCase() + (el.className && typeof el.className === "string" ? "." + el.className.trim().split(/\\s+/).join(".") : ""), s: Object.fromEntries(props.map(p => [p, cs.getPropertyValue(p)])) };
  });
})()`;
async function dumpStyles(cdp, file) { writeFileSync(file, JSON.stringify(await evaluate(cdp, STYLE_DUMP))); }

async function prepare(cdp, base, { completed, motion }) {
  await cdp.send("Network.clearBrowserCookies");
  await navigate(cdp, base + "/__blank__");
  await evaluate(cdp, `localStorage.clear(); localStorage.setItem("gdgoc:motion-enabled", ${motion ? '"true"' : '"false"'}); localStorage.setItem("gdgoc:audio-enabled","false"); true`);
  if (completed) await cdp.send("Network.setCookie", { name: "gdgoc_game_completed", value: "true", url: base, path: "/" });
}
const click = (cdp, selector, text) => evaluate(cdp, `(() => { const el = [...document.querySelectorAll(${JSON.stringify(selector)})].find(e => ${text ? `e.textContent.includes(${JSON.stringify(text)})` : "true"}); if (!el) throw new Error("no element"); el.click(); return true; })()`);

// The live sheet returns HTTP 410, so serve deterministic fixtures from the repo's public/data
// in the same gviz format as src/test/sheets.ts (gvizText + flattenToRows).
const DATA = join(process.cwd(), "public", "data");
const readJson = p => JSON.parse(readFileSync(join(DATA, p), "utf8"));
function flatten(value, prefix = "") {
  if (value !== null && typeof value === "object") return Object.entries(value).flatMap(([k, v]) => flatten(v, prefix ? `${prefix}.${k}` : k));
  return [{ key: prefix, value: String(value) }];
}
function gviz(rows) {
  const header = [...new Set(rows.flatMap(r => Object.keys(r)))];
  const table = { cols: header.map((_, i) => ({ id: String.fromCharCode(65 + i), label: "", type: "string" })), rows: [header, ...rows.map(r => header.map(k => r[k] ?? null))].map(cells => ({ c: cells.map(v => v === null ? null : { v }) })) };
  return `/*O_o*/\ngoogle.visualization.Query.setResponse(${JSON.stringify({ version: "0.6", status: "ok", table })});`;
}
function sheetRows(name) {
  if (name === "club") return flatten(readJson("club.json"));
  if (name === "game") return flatten({ questions: readJson("game/questions.json"), story: readJson("game/story.json") });
  if (name === "calendar") return readdirSync(join(DATA, "calendar")).flatMap(f => {
    const m = readJson(`calendar/${f}`);
    return m.events.map((e, i) => ({ id: e.id.replace(/^event-/, ""), date: e.date, title: e.title, type: e.type, description: e.description ?? "", status: e.status ?? "", time_start: e.time ?? "", location: e.location ?? "", host: e.host ?? "", registrationUrl: e.registrationUrl ?? "", notice: i === 0 ? m.notice ?? "" : "" }));
  });
  return [];
}
async function interceptSheets(cdp) {
  await cdp.send("Fetch.enable", { patterns: [{ urlPattern: "*docs.google.com/spreadsheets*" }] });
  cdp.on(async m => {
    if (m.method !== "Fetch.requestPaused") return;
    const name = new URL(m.params.request.url).searchParams.get("sheet");
    const body = Buffer.from(gviz(sheetRows(name))).toString("base64");
    await cdp.send("Fetch.fulfillRequest", { requestId: m.params.requestId, responseCode: 200, responseHeaders: [{ name: "Content-Type", value: "text/plain; charset=utf-8" }, { name: "Access-Control-Allow-Origin", value: "*" }], body });
  });
}

async function capture(previewBase, devBase, out) {
  mkdirSync(out, { recursive: true });
  const cdp = await launch();
  await interceptSheets(cdp);
  const log = [];
  cdp.on(m => {
    if (m.method === "Runtime.exceptionThrown") log.push({ type: "exception", text: m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text });
    if (m.method === "Runtime.consoleAPICalled" && ["error", "warning", "assert"].includes(m.params.type)) log.push({ type: `console.${m.params.type}`, text: m.params.args.map(a => a.value ?? a.description).join(" ") });
    if (m.method === "Log.entryAdded" && ["error", "warning"].includes(m.params.entry.level)) log.push({ type: `log.${m.params.entry.level}`, text: `${m.params.entry.text} ${m.params.entry.url ?? ""}` });
  });
  await cdp.send("Page.enable"); await cdp.send("Runtime.enable"); await cdp.send("Log.enable"); await cdp.send("Network.enable");
  const scene = name => log.push({ type: "scene", text: name });
  try {
    for (const [label, w, h, mobile] of [["desktop", 1440, 900, false], ["mobile", 375, 812, true]]) {
      scene(`site-${label}`);
      await viewport(cdp, w, h, mobile);
      await prepare(cdp, previewBase, { completed: true, motion: false });
      await navigate(cdp, previewBase + "/");
      await waitFor(cdp, `document.querySelector(".club-hero") && document.querySelector(".calendar-agenda") && !document.querySelector(".calendar-grid.is-loading")`);
      await dumpStyles(cdp, join(out, `site-${label}.styles.json`));
      await shotScroll(cdp, join(out, `site-${label}`));

      scene(`game-${label}`);
      await prepare(cdp, previewBase, { completed: false, motion: false });
      await navigate(cdp, previewBase + "/");
      await waitFor(cdp, `document.querySelector(".opening-page .continue-button")`);
      await shotScroll(cdp, join(out, `game-1-opening-${label}`));
      await click(cdp, ".skip-button");
      await waitFor(cdp, `document.querySelector(".story-panel")`);
      await shotScroll(cdp, join(out, `game-2-story-${label}`));
      await click(cdp, ".cyber-button", "ACCEPT TASK");
      await waitFor(cdp, `document.querySelector(".module-layout")`);
      await shotScroll(cdp, join(out, `game-3-module-${label}`));
      await click(cdp, ".cyber-button", "OPEN MODULE");
      await waitFor(cdp, `document.querySelector(".answer-option")`);
      await shotScroll(cdp, join(out, `game-4-quiz-${label}`));
      await dumpStyles(cdp, join(out, `game-quiz-${label}.styles.json`));
      await click(cdp, ".answer-option");
      await waitFor(cdp, `document.querySelector(".feedback-panel")`);
      await shotScroll(cdp, join(out, `game-5-feedback-${label}`));
    }
    if (devBase) {
      scene("boot-preview-desktop");
      await viewport(cdp, 1440, 900, false);
      await prepare(cdp, devBase, { completed: true, motion: false });
      await navigate(cdp, devBase + "/?preview=boot");
      await waitFor(cdp, `document.querySelector(".boot-completion")`);
      const t0 = Date.now();
      await sleep(4200 - (Date.now() - t0));
      await shot(cdp, join(out, `boot-1-console-desktop.png`), false);
      await waitFor(cdp, `document.querySelector(".boot-completion--splash")`);
      await sleep(1500);
      await shot(cdp, join(out, `boot-2-splash-desktop.png`), false);
      await dumpStyles(cdp, join(out, `boot-splash-desktop.styles.json`));
    }
  } finally {
    writeFileSync(join(out, "console.json"), JSON.stringify(log, null, 2));
    cdp.close();
  }
  const problems = log.filter(l => l.type !== "scene");
  console.log(`captured -> ${out}; console problems: ${problems.length}`);
  problems.forEach(p => console.log(` - ${p.type}: ${p.text}`));
}

async function diff(a, b, out) {
  mkdirSync(out, { recursive: true });
  const report = [];
  // computed styles
  for (const f of readdirSync(a).filter(f => f.endsWith(".styles.json"))) {
    if (!existsSync(join(b, f))) { report.push(`${f}: missing in B`); continue; }
    const A = JSON.parse(readFileSync(join(a, f), "utf8")), B = JSON.parse(readFileSync(join(b, f), "utf8"));
    const diffs = [];
    if (A.length !== B.length) diffs.push(`element count ${A.length} -> ${B.length}`);
    for (let i = 0; i < Math.min(A.length, B.length); i++) {
      if (A[i].key !== B[i].key) { diffs.push(`#${i} key ${A[i].key} -> ${B[i].key}`); continue; }
      for (const p of Object.keys(A[i].s)) if (A[i].s[p] !== B[i].s[p]) diffs.push(`#${i} ${A[i].key} ${p}: ${A[i].s[p]} -> ${B[i].s[p]}`);
    }
    report.push(`${f}: ${A.length} elements, ${diffs.length} differences`);
    diffs.slice(0, 40).forEach(d => report.push(`   ${d}`));
  }
  // pixels (compare in a headless page canvas)
  const cdp = await launch();
  try {
    await cdp.send("Runtime.enable");
    for (const f of readdirSync(a).filter(f => f.endsWith(".png"))) {
      if (!existsSync(join(b, f))) { report.push(`${f}: missing in B`); continue; }
      const da = "data:image/png;base64," + readFileSync(join(a, f)).toString("base64");
      const db = "data:image/png;base64," + readFileSync(join(b, f)).toString("base64");
      const r = await evaluate(cdp, `(async () => {
        const load = src => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });
        const [ia, ib] = await Promise.all([load(${JSON.stringify(da)}), load(${JSON.stringify(db)})]);
        if (ia.width !== ib.width || ia.height !== ib.height) return { size: [ia.width, ia.height, ib.width, ib.height] };
        const c = document.createElement("canvas"); c.width = ia.width; c.height = ia.height; const x = c.getContext("2d", { willReadFrequently: true });
        x.drawImage(ia, 0, 0); const pa = x.getImageData(0, 0, c.width, c.height);
        x.clearRect(0, 0, c.width, c.height); x.drawImage(ib, 0, 0); const pb = x.getImageData(0, 0, c.width, c.height);
        const o = x.createImageData(c.width, c.height); let n = 0;
        for (let k = 0; k < pa.data.length; k += 4) {
          const d = Math.abs(pa.data[k]-pb.data[k]) + Math.abs(pa.data[k+1]-pb.data[k+1]) + Math.abs(pa.data[k+2]-pb.data[k+2]);
          if (d > 0) { n++; o.data[k] = 255; o.data[k+3] = 255; } else { o.data[k] = o.data[k+1] = o.data[k+2] = pa.data[k] / 4; o.data[k+3] = 255; }
        }
        x.putImageData(o, 0, 0);
        return { n, total: c.width * c.height, img: n ? c.toDataURL("image/png") : null };
      })()`);
      if (r.size) { report.push(`${f}: SIZE DIFFERS ${r.size.join("x")}`); continue; }
      report.push(`${f}: ${r.n} / ${r.total} pixels differ`);
      if (r.img) writeFileSync(join(out, f.replace(".png", ".diff.png")), Buffer.from(r.img.split(",")[1], "base64"));
    }
  } finally { cdp.close(); }
  writeFileSync(join(out, "diff-report.txt"), report.join("\n") + "\n");
  console.log(report.join("\n"));
}

async function interact(base, outFile) {
  const cdp = await launch();
  await interceptSheets(cdp);
  const errors = [];
  cdp.on(m => {
    if (m.method === "Runtime.exceptionThrown") errors.push(m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text);
    if (m.method === "Runtime.consoleAPICalled" && m.params.type === "error") errors.push(m.params.args.map(a => a.value ?? a.description).join(" "));
    if (m.method === "Log.entryAdded" && m.params.entry.level === "error") errors.push(m.params.entry.text);
  });
  await cdp.send("Page.enable"); await cdp.send("Runtime.enable"); await cdp.send("Log.enable"); await cdp.send("Network.enable");
  const results = [];
  const check = async (name, fn) => { try { const detail = await fn(); results.push({ name, ok: true, detail }); } catch (e) { results.push({ name, ok: false, detail: String(e.message ?? e) }); } };
  const assert = (cond, msg) => { if (!cond) throw new Error(msg); };
  try {
    for (const [label, w, h, mobile] of [["desktop", 1440, 900, false], ["mobile", 375, 812, true]]) {
      await viewport(cdp, w, h, mobile);
      await prepare(cdp, base, { completed: true, motion: false });
      await navigate(cdp, base + "/");
      await waitFor(cdp, `document.querySelector(".club-hero") && !document.querySelector(".calendar-grid.is-loading")`);
      await check(`${label}: no horizontal overflow on club site`, async () => {
        const r = await evaluate(cdp, `({ sw: document.documentElement.scrollWidth, iw: innerWidth })`);
        assert(r.sw <= r.iw, `scrollWidth ${r.sw} > innerWidth ${r.iw}`); return r;
      });
      await check(`${label}: nav visible and anchor navigation offsets sticky header`, async () => {
        const vis = await evaluate(cdp, `getComputedStyle(document.querySelector(".club-header nav")).display`);
        assert(vis !== "none", `nav display ${vis}`);
        await click(cdp, ".club-header nav a", "幹部成員");
        await sleep(400);
        const r = await evaluate(cdp, `({ hash: location.hash, y: scrollY, expected: Math.max(0, document.getElementById("members").getBoundingClientRect().top + scrollY - document.querySelector(".club-header").getBoundingClientRect().height - 12) })`);
        assert(r.hash === "#members", `hash ${r.hash}`); assert(Math.abs(r.y - r.expected) <= 2, `scrollY ${r.y} vs expected ${r.expected}`);
        return { navDisplay: vis, ...r };
      });
      await check(`${label}: officer term switch`, async () => {
        const before = await evaluate(cdp, `document.querySelector(".officer-card h3").textContent`);
        await click(cdp, ".term-switch button", "歷屆幹部");
        await sleep(200);
        const r = await evaluate(cdp, `({ pressed: document.querySelectorAll(".term-switch button")[1].getAttribute("aria-pressed"), first: document.querySelector(".officer-card h3").textContent })`);
        assert(r.pressed === "true", "aria-pressed not true"); assert(r.first !== before, "officer list did not change");
        await click(cdp, ".term-switch button", "現任幹部");
        return { before, after: r.first };
      });
      await check(`${label}: calendar next/previous month`, async () => {
        const m0 = await evaluate(cdp, `document.querySelector(".calendar-toolbar h3").textContent`);
        await click(cdp, `.calendar-toolbar button[aria-label="下一個月"]`);
        await waitFor(cdp, `!document.querySelector(".calendar-grid.is-loading")`);
        const m1 = await evaluate(cdp, `document.querySelector(".calendar-toolbar h3").textContent`);
        const agenda = await evaluate(cdp, `document.querySelectorAll(".agenda-item").length + " items / " + (document.querySelector(".agenda-state")?.textContent ?? "")`);
        await click(cdp, `.calendar-toolbar button[aria-label="上一個月"]`);
        const m2 = await evaluate(cdp, `document.querySelector(".calendar-toolbar h3").textContent`);
        assert(m0 !== m1 && m2 === m0, `${m0} -> ${m1} -> ${m2}`); return { m0, m1, m2, agenda };
      });
      await check(`${label}: motion toggle updates html[data-motion] and storage`, async () => {
        const a = await evaluate(cdp, `document.documentElement.dataset.motion`);
        await click(cdp, ".motion-toggle"); await sleep(100);
        const b = await evaluate(cdp, `({ m: document.documentElement.dataset.motion, s: localStorage.getItem("gdgoc:motion-enabled"), label: document.querySelector(".motion-toggle").getAttribute("aria-label") })`);
        await click(cdp, ".motion-toggle"); await sleep(100);
        const c = await evaluate(cdp, `document.documentElement.dataset.motion`);
        assert(a === "reduced" && b.m === "full" && b.s === "true" && c === "reduced", JSON.stringify({ a, b, c })); return { a, b, c };
      });
      await check(`${label}: sound toggle flips aria-pressed and storage`, async () => {
        await click(cdp, ".sound-toggle"); await sleep(100);
        const r = await evaluate(cdp, `({ p: document.querySelector(".sound-toggle").getAttribute("aria-pressed"), s: localStorage.getItem("gdgoc:audio-enabled") })`);
        await click(cdp, ".sound-toggle");
        assert(r.p === "true" && r.s === "true", JSON.stringify(r)); return r;
      });
      await check(`${label}: PLAY GAME opens game, BACK TO CLUB returns without changing cookie`, async () => {
        await evaluate(cdp, `scrollTo(0,0); true`);
        await click(cdp, ".header-game-button");
        await waitFor(cdp, `document.querySelector(".game-experience .game-scene")`);
        const inGame = await evaluate(cdp, `({ stage: !!document.querySelector(".club-site-stage"), noOverflow: document.documentElement.scrollWidth <= innerWidth })`);
        await click(cdp, ".game-exit");
        await waitFor(cdp, `document.querySelector(".club-site .club-hero")`);
        const r = await evaluate(cdp, `({ cookie: document.cookie, focused: document.activeElement?.className })`);
        assert(!inGame.stage, "club stage still mounted in game"); assert(inGame.noOverflow, "game overflows horizontally");
        assert(r.cookie.includes("gdgoc_game_completed=true"), "cookie changed"); assert(String(r.focused).includes("club-brand"), `focus on ${r.focused}`);
        return { inGame, ...r };
      });
    }
  } finally {
    cdp.close();
  }
  const report = { results, consoleErrors: errors };
  writeFileSync(outFile, JSON.stringify(report, null, 2));
  results.forEach(r => console.log(`${r.ok ? "PASS" : "FAIL"}  ${r.name}${r.ok ? "" : "  -> " + r.detail}`));
  console.log(`console errors: ${errors.length}`); errors.forEach(e => console.log(" - " + e));
}

const [mode, ...args] = process.argv.slice(2);
if (mode === "interact") await interact(...args);
else if (mode === "capture") await capture(...args);
else if (mode === "diff") await diff(...args);
else { console.error("usage: capture <previewBase> <devBase> <out> | diff <a> <b> <out>"); process.exit(2); }
process.exit(0);
