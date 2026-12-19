// Ask every candidate question against the running stack and record which
// ones the system really answers.
//
//   node evaluation/question-bank/run-question-bank.mjs [--base-url http://127.0.0.1:5173] [--runs 2] [--only KG,RAG]
//
// Standalone questions each get a new conversation. Questions sharing a
// "conversation" id are asked in order in one conversation. A question passes
// when, in every run, its route is one of "routes", every "required" string
// appears in the answer (case-insensitive; an inner array means any one), and
// no failure phrase appears. Writes results.json and results.md beside this file.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const arg = (name, fallback) => {
  const i = args.indexOf(name);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
};
const baseUrl = arg("--base-url", "http://127.0.0.1:5173").replace(/\/+$/, "");
const runs = Math.max(1, Number(arg("--runs", "2")) || 2);
const only = arg("--only", "") ? new Set(arg("--only", "").toUpperCase().split(",")) : null;
const timeoutMs = Number(arg("--timeout-ms", "60000"));

const FAILURE_PHRASES = [
  "fatal internal orchestrator error",
  "some advanced systems are temporarily unavailable",
  "couldn't find verified knowledge graph evidence",
  "i do not have enough verified",
  "i don't have enough verified",
  "insufficient verified academic evidence",
  "partial verified academic guidance is available"
];

const bank = JSON.parse(fs.readFileSync(path.join(here, "candidates.json"), "utf8")).questions
  .filter(q => !only || only.has(q.part.toUpperCase()));

async function post(url, body, token) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  const started = Date.now();
  try {
    const res = await fetch(baseUrl + url, {
      method: "POST",
      headers: { "content-type": "application/json", ...(token ? { authorization: `Bearer ${token}` } : {}) },
      body: JSON.stringify(body),
      signal: controller.signal
    });
    const json = await res.json().catch(() => ({}));
    return { status: res.status, json, ms: Date.now() - started };
  } finally {
    clearTimeout(timer);
  }
}

function check(q, response) {
  const answer = String(response.json?.answer || "");
  const lower = answer.toLowerCase();
  const route = String(response.json?.route || "").toUpperCase();
  const rawRoute = response.json?.metadata?.trace?.route_diagnostics?.final_route || null;
  const problems = [];
  if (response.status !== 200) problems.push(`HTTP ${response.status}`);
  if (!answer.trim()) problems.push("EMPTY_ANSWER");
  if (q.routes?.length && !q.routes.includes(route)) problems.push(`ROUTE ${route} not in ${q.routes.join("/")}`);
  for (const req of q.required || []) {
    const options = Array.isArray(req) ? req : [req];
    if (!options.some(o => lower.includes(String(o).toLowerCase()))) problems.push(`MISSING ${options.join(" | ")}`);
  }
  for (const phrase of FAILURE_PHRASES) if (lower.includes(phrase)) problems.push(`FAILURE_PHRASE "${phrase}"`);
  return { pass: problems.length === 0, problems, route, rawRoute, answer, ms: response.ms };
}

const results = new Map(bank.map(q => [q.id, { ...q, runs: [] }]));

for (let run = 1; run <= runs; run++) {
  console.log(`\n=== Run ${run}/${runs} against ${baseUrl} ===`);
  const guest = await post("/api/auth/guest", {});
  if (!guest.json?.token) throw new Error(`Guest login failed (HTTP ${guest.status}). Is the stack running at ${baseUrl}?`);
  const token = guest.json.token;
  const cids = new Map();
  for (const q of bank) {
    const cid = q.conversation ? cids.get(q.conversation) : undefined;
    let outcome;
    try {
      const response = await post("/api/chatbot/query", { query: q.query, ...(cid ? { cid } : {}) }, token);
      if (q.conversation && response.json?.cid) cids.set(q.conversation, response.json.cid);
      outcome = check(q, response);
    } catch (error) {
      outcome = { pass: false, problems: [`ERROR ${error.name === "AbortError" ? "timeout" : error.message}`], route: "", answer: "", ms: timeoutMs };
    }
    results.get(q.id).runs.push(outcome);
    console.log(`${outcome.pass ? "PASS" : "FAIL"} ${q.id} [${outcome.route}${outcome.rawRoute ? "/" + outcome.rawRoute : ""}] ${outcome.ms}ms ${outcome.pass ? "" : outcome.problems.join("; ")}`);
  }
}

const all = [...results.values()].map(r => ({ ...r, pass: r.runs.every(x => x.pass) }));
const parts = [...new Set(all.map(r => r.part))];
const summary = parts.map(p => {
  const rows = all.filter(r => r.part === p);
  return { part: p, passed: rows.filter(r => r.pass).length, total: rows.length };
});
fs.writeFileSync(path.join(here, "results.json"), JSON.stringify({ baseUrl, runs, at: new Date().toISOString(), summary, results: all }, null, 2));

const md = [`# Question bank results`, ``, `Base URL ${baseUrl}, ${runs} run(s), ${new Date().toISOString()}`, ``,
  `| Part | Passed |`, `|---|---|`, ...summary.map(s => `| ${s.part} | ${s.passed}/${s.total} |`), ``];
for (const r of all) {
  const last = r.runs[r.runs.length - 1];
  md.push(`## ${r.pass ? "PASS" : "FAIL"} ${r.id} (${r.part})`, ``, `**Q:** ${r.query}`, ``,
    `Route: ${r.runs.map(x => x.route + (x.rawRoute ? "/" + x.rawRoute : "")).join(", ")}; time: ${r.runs.map(x => x.ms + "ms").join(", ")}`,
    ...(r.pass ? [] : [``, `Problems: ${r.runs.map(x => x.problems.join("; ") || "ok").join(" || ")}`]),
    ``, "```", (last.answer || "").slice(0, 1500), "```", ``);
}
fs.writeFileSync(path.join(here, "results.md"), md.join("\n"));
console.log("\nSummary:");
for (const s of summary) console.log(`  ${s.part}: ${s.passed}/${s.total}`);
console.log(`\nWrote ${path.join(here, "results.md")}`);
