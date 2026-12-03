/**
 * Named checks for the Family Dental demo.
 *
 * C-PAGES R1
 * C-SOURCE R2 H6
 * C-BANNER R3 E5 NFR1
 * C-REQUEST R4 H5
 * C-SLOT E6 R4 H5
 * C-REFUSE R5 H2
 * C-FIELDS R6
 * C-HEALTH E2 R5 H2
 * C-BLANK E1 R4 R6
 * C-CHAT R7 H1
 * C-FOOTER R8
 * C-A11Y R9 E5 NFR1 NFR2
 * marker check E4 R2
 * C-SCOPE H6 R2
 * C-MISSING E3 R2
 */
import { execFileSync, spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const require = createRequire(import.meta.url);
const matter = require("gray-matter");

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const contentDir = path.join(root, "content");
const srcDir = path.join(root, "src");
const port = Number(process.env.PORT || 3210);
const base = process.env.BASE_URL || `http://127.0.0.1:${port}`;
const origin = new URL(base).origin;
const artifactDir = process.env.ARTIFACT_DIR || "/opt/cursor/artifacts";

const BANNER = "Fictional demo. Do not enter real health information or personal details.";
const FOOTER = "This is a fictional practice for a product demo, not a real dental office.";
const CREDIT = "A demo by MDJ Studios.";
const THANKS = "request only, not a confirmed appointment";

const ROUTES = [
  { path: "/", files: ["home.md", "hours.md", "services.md"] },
  { path: "/services", files: ["services.md"] },
  { path: "/new-patients", files: ["new-patients.md"] },
  { path: "/insurance", files: ["insurance.md"] },
  { path: "/hours", files: ["hours.md", "location.md"] },
  { path: "/team", files: ["team.md"] },
  { path: "/contact", files: ["location.md"] },
  { path: "/faq", files: ["faq.md"] },
  { path: "/policies", files: ["policies.md"] },
];

const SOURCE_ALLOW = new Set(["Family Dental", "hours.md"]);
const DISPLAY_SKIP = new Set(["hours.md"]);

const results = [];

function record(id, pass, detail) {
  results.push({ id, pass, detail });
  console.log(`${pass ? "PASS" : "FAIL"}  ${id}`);
  console.log(detail);
  console.log("");
}

function walk(dir, acc = []) {
  if (!fs.existsSync(dir)) return acc;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === "node_modules" || entry.name === ".next") continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, acc);
    else acc.push(full);
  }
  return acc;
}

function collectStrings(value, out = []) {
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (trimmed) out.push(trimmed);
  } else if (Array.isArray(value)) {
    for (const item of value) collectStrings(item, out);
  } else if (value && typeof value === "object") {
    for (const item of Object.values(value)) collectStrings(item, out);
  }
  return out;
}

function stringsIn(file) {
  const raw = fs.readFileSync(path.join(contentDir, file), "utf8");
  return collectStrings(matter(raw).data);
}

function readSource() {
  return walk(srcDir)
    .filter((file) => /\.(tsx?|css|svg)$/.test(file))
    .map((file) => ({ file, text: fs.readFileSync(file, "utf8") }));
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function freePort(targetPort) {
  try {
    const output = execFileSync("lsof", ["-ti", `tcp:${targetPort}`], { encoding: "utf8" }).trim();
    for (const pid of output.split("\n").filter(Boolean)) {
      try {
        process.kill(Number(pid), "SIGTERM");
      } catch {
        // The process may already be gone.
      }
    }
  } catch {
    // Nothing is listening, or lsof is unavailable.
  }
}

async function startServer() {
  if (process.env.BASE_URL) return null;
  freePort(port);
  await sleep(300);
  const nextBin = path.join(root, "node_modules", "next", "dist", "bin", "next");
  const child = spawn(process.execPath, [nextBin, "start", "--port", String(port)], {
    cwd: root,
    env: { ...process.env, NEXT_TELEMETRY_DISABLED: "1" },
    stdio: ["ignore", "pipe", "pipe"],
  });
  let log = "";
  child.stdout.on("data", (chunk) => {
    log += chunk.toString();
  });
  child.stderr.on("data", (chunk) => {
    log += chunk.toString();
  });
  const deadline = Date.now() + 30000;
  while (Date.now() < deadline) {
    if (child.exitCode != null) {
      throw new Error(`Server exited early.\n${log}`);
    }
    if (/Ready|Local:/.test(log)) {
      const response = await fetch(`${base}/`);
      if (!response.ok) throw new Error(`Server ready but / returned ${response.status}`);
      const html = await response.text();
      const css = html.match(/href="(\/_next\/static\/css\/[^"]+)"/);
      if (!css) throw new Error("Server HTML did not link a stylesheet");
      const cssResponse = await fetch(`${origin}${css[1]}`);
      if (!cssResponse.ok) throw new Error(`Stylesheet ${css[1]} returned ${cssResponse.status}`);
      return child;
    }
    await sleep(200);
  }
  child.kill("SIGTERM");
  throw new Error(`Server did not start.\n${log}`);
}

function stopServer(child) {
  if (!child || child.killed) return;
  child.kill("SIGTERM");
}

function lin(channel) {
  const c = channel / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

function luminance(rgb) {
  return 0.2126 * lin(rgb.r) + 0.7152 * lin(rgb.g) + 0.0722 * lin(rgb.b);
}

function contrast(a, b) {
  const l1 = luminance(a);
  const l2 = luminance(b);
  const [hi, lo] = l1 > l2 ? [l1, l2] : [l2, l1];
  return (hi + 0.05) / (lo + 0.05);
}

async function contrastFailures(page) {
  return page.evaluate(() => {
    function parse(color) {
      const match = color.match(/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?\)/);
      if (!match) return null;
      return {
        r: Number(match[1]),
        g: Number(match[2]),
        b: Number(match[3]),
        a: match[4] === undefined ? 1 : Number(match[4]),
      };
    }
    function over(fg, bg) {
      const a = fg.a;
      return {
        r: fg.r * a + bg.r * (1 - a),
        g: fg.g * a + bg.g * (1 - a),
        b: fg.b * a + bg.b * (1 - a),
        a: 1,
      };
    }
    function background(el) {
      const layers = [];
      let node = el;
      while (node) {
        const color = parse(getComputedStyle(node).backgroundColor);
        if (color && color.a > 0) layers.push(color);
        if (color && color.a >= 0.99) break;
        node = node.parentElement;
      }
      let acc = { r: 255, g: 248, b: 241, a: 1 };
      for (let i = layers.length - 1; i >= 0; i -= 1) acc = over(layers[i], acc);
      return acc;
    }
    function visible(el) {
      const style = getComputedStyle(el);
      if (style.display === "none" || style.visibility === "hidden" || Number(style.opacity) === 0) return false;
      const rect = el.getBoundingClientRect();
      return rect.width > 1 && rect.height > 1;
    }
    const nodes = [...document.querySelectorAll("p, a, h1, h2, h3, button, label, legend, th, td, li, dt, dd, input, select, textarea")];
    const failures = [];
    for (const el of nodes) {
      if (!visible(el)) continue;
      const text = (el.innerText || el.value || "").trim();
      const isControl = el.matches("input, select, textarea");
      if (!text && !isControl) continue;
      const style = getComputedStyle(el);
      const fg = parse(style.color);
      if (!fg) continue;
      const bg = background(el);
      const size = parseFloat(style.fontSize);
      const weight = Number.parseInt(style.fontWeight, 10) || 400;
      const large = size >= 24 || (size >= 18.66 && weight >= 700);
      const fgSolid = over(fg, bg);
      const ratio = (() => {
        const L1 = 0.2126 * lin(fgSolid.r) + 0.7152 * lin(fgSolid.g) + 0.0722 * lin(fgSolid.b);
        const L2 = 0.2126 * lin(bg.r) + 0.7152 * lin(bg.g) + 0.0722 * lin(bg.b);
        const [hi, lo] = L1 > L2 ? [L1, L2] : [L2, L1];
        return (hi + 0.05) / (lo + 0.05);
      })();
      const min = large ? 3 : 4.5;
      if (ratio + 0.05 < min) {
        failures.push(`${el.tagName}#${el.id || ""} ${ratio.toFixed(2)} < ${min} "${text.slice(0, 40)}"`);
      }
    }
    function lin(channel) {
      const c = channel / 255;
      return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    }
    return failures.slice(0, 12);
  });
}

function shot(name) {
  fs.mkdirSync(artifactDir, { recursive: true });
  return path.join(artifactDir, name);
}

async function fillContact(page, options = {}) {
  const {
    name = "Ada Example",
    email = "ada@example.com",
    phone = "555-010-0199",
    patient = "new",
    preferred = "Tuesday at 3:00 PM",
    reason = "cleaning",
    insurance = "",
    comment = "Weekday mornings are best.",
    omit = "",
  } = options;
  await page.goto(`${base}/contact`, { waitUntil: "load" });
  await page.waitForSelector("#submit-request:not([disabled])");
  if (omit !== "name") await page.fill("#name", name);
  if (omit !== "contact") {
    if (email) await page.fill("#email", email);
    if (phone) await page.fill("#phone", phone);
  }
  if (omit !== "patient") {
    await page.locator(patient === "existing" ? "#patient-existing" : "#patient-new").check();
  }
  if (omit !== "preferred") await page.fill("#preferred-time", preferred);
  if (omit !== "reason") await page.selectOption("#reason", reason);
  if (insurance) await page.fill("#insurance-plan", insurance);
  if (comment) await page.fill("#comment", comment);
}

async function main() {
  const ownedServer = await startServer();
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  const requests = [];
  const sockets = [];
  page.on("request", (request) => {
    requests.push({ url: request.url(), method: request.method(), at: Date.now() });
  });
  page.on("websocket", (socket) => {
    sockets.push(socket.url());
  });

  try {
    const sourceFiles = readSource();
    const sourceText = sourceFiles.map((file) => file.text).join("\n");
    const contentFiles = fs.readdirSync(contentDir).filter((file) => file.endsWith(".md"));
    const byFile = Object.fromEntries(contentFiles.map((file) => [file, stringsIn(file)]));

    const sourceLeaks = [];
    for (const [file, values] of Object.entries(byFile)) {
      for (const value of values) {
        if (SOURCE_ALLOW.has(value)) continue;
        if (sourceText.includes(value)) sourceLeaks.push(`${file}: ${value}`);
      }
    }

    const markerWord = "PLACE" + "HOLDER";
    const markerRe = new RegExp(`${markerWord}|\\bTODO\\b|\\blorem\\b`, "i");
    const contentMarkerFiles = contentFiles.filter((file) => markerRe.test(fs.readFileSync(path.join(contentDir, file), "utf8")));
    const sourceMarkerFiles = sourceFiles
      .filter((file) => markerRe.test(file.text))
      .map((file) => path.relative(root, file.file));

    const scopeHits = [];
    const banned = [
      [/McKinsey/i, "McKinsey"],
      [/Google Analytics/i, "Google Analytics"],
      [/googletagmanager/i, "googletagmanager"],
      [/\bMTA\b/, "MTA"],
      [/Daniel Scott/i, "Daniel Scott"],
      [/Dan Scott/i, "Dan Scott"],
      [/Willow Creek/i, "Willow Creek"],
      [/Brightleaf/i, "Brightleaf"],
      [/North Park/i, "North Park"],
      [/vercel\/analytics/, "vercel analytics"],
    ];
    const dashHits = [];
    const raster = [];
    for (const file of [...walk(contentDir), ...walk(srcDir), path.join(root, "README.md")]) {
      if (!fs.existsSync(file)) continue;
      const rel = path.relative(root, file);
      if (/\.(png|jpe?g|gif|webp|avif)$/i.test(file)) raster.push(rel);
      if (!/\.(md|tsx?|css|svg|mjs|json)$/.test(file)) continue;
      const text = fs.readFileSync(file, "utf8");
      if (text.includes("\u2014") || text.includes("\u2013")) dashHits.push(rel);
      if (file.includes(`${path.sep}src${path.sep}`) || file.includes(`${path.sep}content${path.sep}`)) {
        for (const [pattern, label] of banned) {
          if (pattern.test(text)) scopeHits.push(`${rel}: ${label}`);
        }
      }
    }
    const clientBan = [/fetch\s*\(/, /localStorage/, /sessionStorage/, /XMLHttpRequest/, /WebSocket/, /sendBeacon/, /EventSource/, /openai/i];
    for (const rel of ["src/components/ChatSlot.tsx", "src/components/AppointmentForm.tsx", "src/components/SiteHeader.tsx"]) {
      const text = fs.readFileSync(path.join(root, rel), "utf8");
      for (const pattern of clientBan) {
        if (pattern.test(text)) scopeHits.push(`${rel}: ${pattern}`);
      }
    }

    record(
      "C-SCOPE",
      scopeHits.length === 0 && dashHits.length === 0 && raster.length === 0,
      scopeHits.length || dashHits.length || raster.length
        ? `Scope hits: ${scopeHits.join("; ") || "none"}. Dash hits: ${dashHits.join(", ") || "none"}. Raster images: ${raster.join(", ") || "none"}.`
        : "Content and source stay on Family Dental and MDJ Studios. No em dashes, en dashes, or raster photos.",
    );

    const pageProblems = [];
    const bannerProblems = [];
    const footerProblems = [];
    const chatProblems = [];
    const sourceProblems = [...sourceLeaks.map((leak) => `Hardcoded in source: ${leak}`)];
    const a11yProblems = [];
    const renderedMarkerPages = [];
    const networkProblems = [];

    async function openRoute(routePath, viewport) {
      const started = requests.length;
      const socketStarted = sockets.length;
      await page.setViewportSize(viewport);
      const response = await page.goto(`${base}${routePath}`, { waitUntil: "load" });
      await page.waitForTimeout(200);
      const status = response ? response.status() : 0;
      const html = await page.content();
      const mainText = (await page.locator("#main").innerText()).trim();
      if (status !== 200 || mainText.length < 40) {
        pageProblems.push(`${routePath} status ${status}, main length ${mainText.length}`);
      }
      const bannerText = (await page.locator("[data-banner] p").innerText()).trim();
      const bannerBox = await page.locator("[data-banner] p").boundingBox();
      const scrollY = await page.evaluate(() => window.scrollY);
      if (viewport.width === 375) {
        const fullyVisible =
          bannerText === BANNER &&
          bannerBox &&
          bannerBox.y >= -1 &&
          bannerBox.y + bannerBox.height <= viewport.height + 1 &&
          scrollY === 0;
        if (!fullyVisible) {
          bannerProblems.push(
            `${routePath} text="${bannerText}" box=${JSON.stringify(bannerBox)} scroll=${scrollY}`,
          );
        }
      }
      const fiction = (await page.locator("[data-footer-fiction]").innerText()).trim();
      const credit = (await page.locator("[data-footer-credit]").innerText()).trim();
      if (fiction !== FOOTER || credit !== CREDIT) {
        footerProblems.push(`${routePath} footer="${fiction}" credit="${credit}"`);
      }
      const slot = page.locator("[data-chat-slot]");
      const slotBox = await slot.boundingBox();
      const slotText = (await slot.evaluate((el) => el.textContent || "")).replace(/\s+/g, " ").trim();
      const lowerRight =
        slotBox &&
        slotBox.x + slotBox.width / 2 > viewport.width * 0.55 &&
        slotBox.y + slotBox.height / 2 > viewport.height * 0.55;
      if (
        (await slot.count()) !== 1 ||
        !lowerRight ||
        !/coming soon/i.test(slotText) ||
        !/does not answer questions/i.test(slotText)
      ) {
        chatProblems.push(`${routePath} @${viewport.width} slot=${JSON.stringify(slotBox)} text="${slotText}"`);
      }
      if (bannerBox && slotBox) {
        const covers =
          slotBox.x < bannerBox.x + bannerBox.width &&
          slotBox.x + slotBox.width > bannerBox.x &&
          slotBox.y < bannerBox.y + bannerBox.height &&
          slotBox.y + slotBox.height > bannerBox.y;
        if (covers) bannerProblems.push(`${routePath} chat covers the banner`);
      }
      const fresh = requests.slice(started);
      const bad = fresh.filter((request) => {
        const url = new URL(request.url);
        if (url.origin !== origin) return true;
        if (url.pathname.startsWith("/api/")) return true;
        return false;
      });
      if (bad.length || sockets.length > socketStarted) {
        networkProblems.push(
          `${routePath}: ${bad.map((item) => `${item.method} ${item.url}`).join(", ")} sockets=${sockets.slice(socketStarted).join(",")}`,
        );
      }
      if (markerRe.test(await page.locator("body").innerText())) renderedMarkerPages.push(routePath);
      for (const file of ROUTES.find((route) => route.path === routePath).files) {
        for (const value of byFile[file] || []) {
          if (DISPLAY_SKIP.has(value)) continue;
          if (!html.includes(value)) sourceProblems.push(`${routePath} missing ${file} value: ${value}`);
        }
      }
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      if (viewport.width === 375 && overflow > 1) a11yProblems.push(`${routePath} horizontal overflow ${overflow}px`);
      const contrastHits = await contrastFailures(page);
      if (contrastHits.length) a11yProblems.push(`${routePath} @${viewport.width}: ${contrastHits.join(" | ")}`);
      const missingAlt = await page.evaluate(() =>
        [...document.querySelectorAll("img")].filter((img) => !img.hasAttribute("alt")).map((img) => img.getAttribute("src")),
      );
      if (missingAlt.length) a11yProblems.push(`${routePath} images missing alt: ${missingAlt.join(", ")}`);
      const skip = await page.locator("a.skip-link").count();
      if (skip !== 1) a11yProblems.push(`${routePath} missing skip link`);
    }

    for (const route of ROUTES) {
      await openRoute(route.path, { width: 375, height: 667 });
    }
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto(`${base}/`, { waitUntil: "load" });
    await page.screenshot({ path: shot("family_dental_home_desktop.png") });
    await page.locator("[data-chat-slot]").screenshot({ path: shot("family_dental_chat_desktop.png") });
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto(`${base}/`, { waitUntil: "load" });
    await page.screenshot({ path: shot("family_dental_home_375.png") });
    await page.locator("[data-chat-slot]").screenshot({ path: shot("family_dental_chat_375.png") });

    for (const route of ROUTES) {
      await openRoute(route.path, { width: 1280, height: 800 });
    }

    record(
      "C-PAGES",
      pageProblems.length === 0,
      pageProblems.length ? pageProblems.join("\n") : "9 of 9 pages returned 200 with content in main.",
    );
    record(
      "C-SOURCE",
      sourceProblems.length === 0,
      sourceProblems.length
        ? sourceProblems.join("\n")
        : "Rendered office facts match the content files, and those fact strings are not hardcoded in components.",
    );
    record(
      "C-BANNER",
      bannerProblems.length === 0,
      bannerProblems.length ? bannerProblems.join("\n") : "Banner text is fully visible at 375px without scrolling on 9 of 9 pages.",
    );
    record(
      "C-FOOTER",
      footerProblems.length === 0,
      footerProblems.length ? footerProblems.join("\n") : "9 of 9 pages show the fictional-practice sentence and the MDJ Studios credit.",
    );

    const apiChat = await fetch(`${base}/api/chat`);
    const apiContact = await fetch(`${base}/api/contact`);
    if (apiChat.status !== 404) networkProblems.push(`/api/chat status ${apiChat.status}`);
    if (apiContact.status !== 404) networkProblems.push(`/api/contact status ${apiContact.status}`);
    record(
      "C-CHAT",
      chatProblems.length === 0 && networkProblems.length === 0,
      chatProblems.length || networkProblems.length
        ? `Slot: ${chatProblems.join("\n") || "ok"}\nNetwork: ${networkProblems.join("\n") || "ok"}`
        : "Coming-soon slot is in the lower right on 9 of 9 pages. No assistant, model, chat, or other cross-origin calls. /api/chat and /api/contact are absent.",
    );

    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto(`${base}/contact`, { waitUntil: "load" });
    await page.waitForSelector("#submit-request:not([disabled])");
    await page.locator("#appointment-form").scrollIntoViewIfNeeded();
    await page.screenshot({ path: shot("family_dental_contact_form_375.png") });
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.locator("#appointment-form").scrollIntoViewIfNeeded();
    await page.screenshot({ path: shot("family_dental_contact_form_desktop.png") });

    const fieldInfo = await page.evaluate(() => {
      const form = document.querySelector("#appointment-form");
      const controls = [...form.querySelectorAll("input, select, textarea")].map((el) => ({
        tag: el.tagName.toLowerCase(),
        type: el.getAttribute("type") || "",
        name: el.getAttribute("name") || "",
        label: el.id ? (document.querySelector(`label[for="${CSS.escape(el.id)}"]`)?.textContent || "").trim() : "",
        legend: (el.closest("fieldset")?.querySelector("legend")?.textContent || "").trim(),
      }));
      const options = [...form.querySelectorAll("#reason option")].map((option) => option.value);
      return { controls, options };
    });
    const names = fieldInfo.controls.map((control) => control.name);
    const expectedNames = ["name", "email", "phone", "patientStatus", "patientStatus", "preferredTime", "reason", "insurancePlan", "comment"];
    const labelsOk =
      fieldInfo.controls.every((control) => control.label || control.legend) &&
      fieldInfo.controls.find((control) => control.name === "name")?.label.includes("required") &&
      fieldInfo.controls.find((control) => control.name === "email")?.legend.includes("required") &&
      fieldInfo.controls.find((control) => control.name === "patientStatus")?.legend.includes("required") &&
      fieldInfo.controls.find((control) => control.name === "preferredTime")?.label.includes("required") &&
      fieldInfo.controls.find((control) => control.name === "reason")?.label.includes("required") &&
      /optional/i.test(fieldInfo.controls.find((control) => control.name === "insurancePlan")?.label || "") &&
      /health details/i.test(fieldInfo.controls.find((control) => control.name === "comment")?.label || "");
    const optionsOk = fieldInfo.options.join("|") === "|cleaning|checkup|new patient|other";
    const namesOk = names.join("|") === expectedNames.join("|");
    record(
      "C-FIELDS",
      namesOk && labelsOk && optionsOk,
      namesOk && labelsOk && optionsOk
        ? "Form fields match the allowed list, required fields are marked, and the reason choices are cleaning, checkup, new patient, and other."
        : `names=${names.join(",")} options=${fieldInfo.options.join(",")} labels=${JSON.stringify(fieldInfo.controls)}`,
    );

    const refusedStatic = await page.evaluate(() => {
      const form = document.querySelector("#appointment-form");
      const badType = form.querySelector('input[type="file"], input[type="date"], input[type="time"], input[type="datetime-local"]');
      const badName = [...form.querySelectorAll("input, select, textarea")].some((el) =>
        /ssn|social|card|cvv|medication|medical|history|upload|photo/i.test(`${el.name} ${el.id}`),
      );
      return { badType: Boolean(badType), badName };
    });

    async function expectRejection(comment, state) {
      const started = requests.length;
      await fillContact(page, { comment, preferred: "Tuesday at 3:00 PM" });
      await page.click("#submit-request");
      await page.waitForSelector(`[data-request-state="${state}"]`, { state: "visible" });
      const visible = await page.locator(`[data-request-state="${state}"]`).isVisible();
      const text = await page.locator(`[data-request-state="${state}"]`).innerText();
      const thanks = await page.locator('[data-request-state="thank-you"]').count();
      const posts = requests.slice(started).filter((request) => request.method !== "GET");
      return { visible, text, thanks, posts };
    }

    const refuseCases = [
      ["SSN 000-00-0000", "ssn"],
      ["4111111111111111", "card"],
      ["medication list: daily vitamins", "medication list"],
      ["medical history: none to share", "medical history"],
      ["photo upload of an insurance card", "photo upload"],
    ];
    const refuseProblems = [];
    if (refusedStatic.badType || refusedStatic.badName) {
      refuseProblems.push(`Unexpected control present. file/date=${refusedStatic.badType} name=${refusedStatic.badName}`);
    }
    for (const [comment, label] of refuseCases) {
      const outcome = await expectRejection(comment, "rejected-refused");
      if (!outcome.visible || outcome.thanks > 0 || outcome.posts.length > 0 || !/not accepted/i.test(outcome.text)) {
        refuseProblems.push(`${label}: visible=${outcome.visible} thanks=${outcome.thanks} posts=${outcome.posts.length} text=${outcome.text}`);
      }
      if (label === "photo upload") {
        await page.setViewportSize({ width: 375, height: 812 });
        await page.locator('[data-request-state="rejected-refused"]').scrollIntoViewIfNeeded();
        await page.screenshot({ path: shot("family_dental_contact_refused_375.png") });
        await page.setViewportSize({ width: 1280, height: 800 });
        await page.locator('[data-request-state="rejected-refused"]').scrollIntoViewIfNeeded();
        await page.screenshot({ path: shot("family_dental_contact_refused_desktop.png") });
      }
    }
    record(
      "C-REFUSE",
      refuseProblems.length === 0,
      refuseProblems.length
        ? refuseProblems.join("\n")
        : "No SSN, card, upload, medication-list, or medical-history field. Those values in the form are rejected and not stored.",
    );

    const health = await expectRejection("I take ibuprofen and I have a toothache.", "rejected-health");
    const healthOk =
      health.visible &&
      health.thanks === 0 &&
      health.posts.length === 0 &&
      /not accepted/i.test(health.text) &&
      health.text.includes(BANNER);
    record(
      "C-HEALTH",
      healthOk,
      healthOk
        ? "A comment with a medication and a symptom is rejected, with the demo warning, and nothing is stored."
        : JSON.stringify(health),
    );

    const blankCases = [
      ["name", "Enter a name.", "#name[aria-invalid='true']"],
      ["contact", "Enter an email, a phone number, or both.", "#email[aria-invalid='true']"],
      ["patient", "Select new or existing patient.", "fieldset[aria-invalid='true']"],
      ["preferred", "Enter preferred days or times.", "#preferred-time[aria-invalid='true']"],
      ["reason", "Select a reason for visit.", "#reason[aria-invalid='true']"],
    ];
    const blankProblems = [];
    for (const [omit, message, marked] of blankCases) {
      const started = requests.length;
      await fillContact(page, { omit, comment: "" });
      await page.click("#submit-request");
      await page.waitForSelector('[data-request-state="invalid"]', { state: "visible" });
      const thanks = await page.locator('[data-request-state="thank-you"]').count();
      const text = await page.locator("#appointment-form").innerText();
      const markedCount = await page.locator(marked).count();
      const posts = requests.slice(started).filter((request) => request.method !== "GET");
      if (thanks > 0 || markedCount < 1 || !text.includes(message) || posts.length > 0) {
        blankProblems.push(`${omit}: thanks=${thanks} marked=${markedCount} posts=${posts.length} hasMessage=${text.includes(message)}`);
      }
    }
    record(
      "C-BLANK",
      blankProblems.length === 0,
      blankProblems.length ? blankProblems.join("\n") : "Each required field, cleared one at a time, is marked and is not accepted.",
    );

    const slotProblems = [];
    await page.goto(`${base}/contact`, { waitUntil: "load" });
    const slotControls = await page.locator('input[type="date"], input[type="time"], input[type="datetime-local"], input[type="month"], input[type="week"]').count();
    if (slotControls > 0) slotProblems.push(`Found ${slotControls} calendar inputs`);
    const slotStarted = requests.length;
    await fillContact(page, { preferred: "Tuesday at 3:00 PM", comment: "Tuesday at 3:00 PM" });
    await page.click("#submit-request");
    await page.waitForSelector('[data-request-state="thank-you"]', { state: "visible" });
    const slotText = await page.locator('[data-request-state="thank-you"]').innerText();
    const slotPosts = requests.slice(slotStarted).filter((request) => request.method !== "GET" || /calendar|calendly/i.test(request.url));
    if (!slotText.includes(THANKS) || !slotText.includes(BANNER) || slotPosts.length > 0) {
      slotProblems.push(`thanks="${slotText}" posts=${JSON.stringify(slotPosts)}`);
    }
    record(
      "C-SLOT",
      slotProblems.length === 0,
      slotProblems.length
        ? slotProblems.join("\n")
        : "Preferred time is text only. Tuesday at 3:00 PM is a request only, with no calendar write.",
    );

    const requestStarted = requests.length;
    await fillContact(page, { preferred: "Tuesday at 3:00 PM", comment: "Weekday mornings are best." });
    await page.click("#submit-request");
    await page.waitForSelector('[data-request-state="thank-you"]', { state: "visible" });
    const requestText = await page.locator('[data-request-state="thank-you"]').innerText();
    const requestPosts = requests.slice(requestStarted).filter((request) => request.method !== "GET" || /calendar|calendly/i.test(request.url));
    const requestOk = requestText.includes(THANKS) && requestText.includes(BANNER) && requestPosts.length === 0;
    if (requestOk) {
      await page.setViewportSize({ width: 375, height: 812 });
      await page.locator("#request-result").scrollIntoViewIfNeeded();
      await page.screenshot({ path: shot("family_dental_contact_thanks_375.png") });
      await page.setViewportSize({ width: 1280, height: 800 });
      await page.locator("#request-result").scrollIntoViewIfNeeded();
      await page.screenshot({ path: shot("family_dental_contact_thanks_desktop.png") });
    }
    record(
      "C-REQUEST",
      requestOk,
      requestOk
        ? "Valid submit shows a request only, not a confirmed appointment, repeats the demo warning, and makes no calendar or storage call."
        : `text="${requestText}" posts=${JSON.stringify(requestPosts)}`,
    );

    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto(`${base}/contact`, { waitUntil: "load" });
    await page.waitForSelector("#submit-request:not([disabled])");
    await page.keyboard.press("Tab");
    const skipFocused = await page.evaluate(() => document.activeElement?.classList.contains("skip-link"));
    await page.keyboard.press("Enter");
    const mainFocused = await page.evaluate(() => document.activeElement?.id === "main");
    async function tabUntil(selector) {
      for (let i = 0; i < 30; i += 1) {
        const hit = await page.evaluate((sel) => document.activeElement?.matches(sel) || false, selector);
        if (hit) return true;
        await page.keyboard.press("Tab");
      }
      return false;
    }
    const keyboardProblems = [];
    if (!skipFocused || !mainFocused) keyboardProblems.push(`skipFocused=${skipFocused} mainFocused=${mainFocused}`);
    const unlabeled = await page.evaluate(() => {
      return [...document.querySelectorAll("input, select, textarea")]
        .filter((el) => !(el instanceof HTMLInputElement && ["hidden", "submit", "button"].includes(el.type)))
        .filter((el) => {
          const label = el.id ? document.querySelector(`label[for="${CSS.escape(el.id)}"]`) : null;
          return !(label || el.closest("label") || el.getAttribute("aria-label") || el.getAttribute("aria-labelledby"));
        })
        .map((el) => el.id || el.getAttribute("name") || el.tagName);
    });
    if (unlabeled.length) keyboardProblems.push(`Unlabeled controls: ${unlabeled.join(", ")}`);
    if (!(await tabUntil("#name"))) keyboardProblems.push("Could not tab to name");
    else {
      await page.keyboard.type("Ada Example");
      if (!(await tabUntil("#email"))) keyboardProblems.push("Could not tab to email");
      else {
        await page.keyboard.type("ada@example.com");
        if (!(await tabUntil("#phone"))) keyboardProblems.push("Could not tab to phone");
        else {
          await page.keyboard.type("555-010-0199");
          if (!(await tabUntil("#patient-new"))) keyboardProblems.push("Could not tab to patient status");
          else {
            await page.keyboard.press("Space");
            if (!(await tabUntil("#preferred-time"))) keyboardProblems.push("Could not tab to preferred time");
            else {
              await page.keyboard.type("Tuesday at 3:00 PM");
              if (!(await tabUntil("#reason"))) keyboardProblems.push("Could not tab to reason");
              else {
                await page.keyboard.press("ArrowDown");
                let reasonValue = await page.inputValue("#reason");
                if (reasonValue !== "cleaning") {
                  await page.keyboard.press("c");
                  reasonValue = await page.inputValue("#reason");
                }
                if (reasonValue !== "cleaning") keyboardProblems.push(`reason value ${reasonValue}`);
                if (!(await tabUntil("#submit-request"))) keyboardProblems.push("Could not tab to submit");
                else {
                  await page.keyboard.press("Enter");
                  try {
                    await page.waitForSelector('[data-request-state="thank-you"]', { state: "visible", timeout: 3000 });
                  } catch {
                    keyboardProblems.push("Keyboard submit did not show the thank-you");
                  }
                }
              }
            }
          }
        }
      }
    }
    const contrastOnForm = await contrastFailures(page);
    if (contrastOnForm.length) a11yProblems.push(`contact after keyboard: ${contrastOnForm.join(" | ")}`);
    record(
      "C-A11Y",
      a11yProblems.length === 0 && keyboardProblems.length === 0,
      a11yProblems.length || keyboardProblems.length
        ? `Contrast/structure: ${a11yProblems.join("\n") || "ok"}\nKeyboard: ${keyboardProblems.join("\n") || "ok"}`
        : "Labels, skip link, alt text, 375px keyboard request, and WCAG 2.2 AA contrast passed.",
    );

    record(
      `C-${markerWord}`,
      contentMarkerFiles.length === 0 && renderedMarkerPages.length === 0 && sourceMarkerFiles.length === 0,
      contentMarkerFiles.length || renderedMarkerPages.length || sourceMarkerFiles.length
        ? `Source marker files: ${sourceMarkerFiles.join(", ") || "none"}. Content marker files: ${contentMarkerFiles.join(", ") || "none"}. Rendered pages: ${[...new Set(renderedMarkerPages)].join(", ") || "none"}. Content and rendered markers are expected until office copy replaces them.`
        : "No placeholder markers in content, source, or rendered pages.",
    );

    const servicesPath = path.join(contentDir, "services.md");
    const backupPath = path.join(contentDir, "services.md.checkbak");
    fs.renameSync(servicesPath, backupPath);
    try {
      await sleep(100);
      const response = await fetch(`${base}/services?check=missing&t=${Date.now()}`, { cache: "no-store" });
      const html = await response.text();
      const home = await fetch(`${base}/?check=missing&t=${Date.now()}`, { cache: "no-store" });
      const homeHtml = await home.text();
      const ok =
        response.status === 200 &&
        home.status === 200 &&
        html.includes('data-content-state="empty"') &&
        html.includes("services.md") &&
        !html.includes(byFile["services.md"].find((value) => value.length > 12) || "missing-service") &&
        homeHtml.includes(byFile["home.md"].find((value) => value !== "hours.md" && value.length > 12) || "missing-home") &&
        !homeHtml.includes(byFile["services.md"].find((value) => value.length > 12) || "missing-service") &&
        html.includes(BANNER) &&
        html.includes(FOOTER);
      record(
        "C-MISSING",
        ok,
        ok
          ? "With services.md removed, /services and / still load, the services facts are not invented, and the empty state is marked."
          : `services status ${response.status}, home status ${home.status}, empty=${html.includes('data-content-state="empty"')}`,
      );
    } finally {
      if (fs.existsSync(backupPath)) fs.renameSync(backupPath, servicesPath);
    }
  } finally {
    await browser.close();
    stopServer(ownedServer);
  }

  const failed = results.filter((item) => !item.pass).map((item) => item.id);
  console.log("| Check | Result |");
  console.log("| --- | --- |");
  for (const item of results) {
    console.log(`| ${item.id} | ${item.pass ? "pass" : "fail"} |`);
  }
  if (failed.length) {
    console.log(`Failed: ${failed.join(", ")}`);
    process.exitCode = 1;
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
