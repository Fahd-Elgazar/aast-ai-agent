import assert from "node:assert/strict";
import {
  adviseStudent,
  buildAdvisingAnswer,
  detectAdvisingIntent,
  getStudentRecord
} from "../services/advisingService.js";

// Record tool
const omar = getStudentRecord("231000101");
assert.equal(omar.name, "Omar Adel");
assert.equal(omar.gpa, 2.3);
assert.ok(omar.weak_courses.some(w => w.code === "IN221" && w.grade === "D"));
assert.equal(getStudentRecord("999999999"), null);

// Weak ML grade + low GPA -> do not take Deep Learning, take something else.
const dl = adviseStudent("231000101", { targetCourse: { code: "IN311" } });
assert.equal(dl.target.status, "not_recommended");
assert.ok(dl.target.reasons.some(r => r.includes("Machine Learning") && r.includes("D")));
assert.ok(dl.target.reasons.some(r => r.includes("GPA")));
assert.ok(dl.target.alternatives.length > 0);
assert.ok(!dl.target.alternatives.some(a => a.code === "IN311"));

// Strong student is cleared for Deep Learning.
assert.equal(adviseStudent("231000102", { targetCourse: { code: "IN311" } }).target.status, "recommended");

// Low-GPA student: retakes first, reduced credit load.
const weak = adviseStudent("231000103");
assert.equal(weak.credit_limit.max_credits, 12);
assert.ok(weak.plan_credits <= 12);
assert.equal(weak.plan[0].status, "retake");

// Intent: personal advising questions match...
for (const q of [
  "Should I take deep learning next semester?",
  "What courses should I take next semester?",
  "Advise me based on my grades",
  "Can you check my grades and tell me what to register?",
  "what should student 231000102 take next term"
]) assert.ok(detectAdvisingIntent(q), `expected advising intent: ${q}`);

// ...while policy, curriculum and admission questions do not.
for (const q of [
  "What is the prerequisite for Deep Learning?",
  "What must a student complete before taking IN221 Machine Learning?",
  "Who teaches Natural Language Processing?",
  "Which program includes Machine Learning, and what are its course code and credits?",
  "What should I take after Calculus I?",
  "If I transfer to the AI track, do my GPA requirements change?",
  "What happens if my GPA drops below 2.0?",
  "I have 90% in high school and love AI, what should I study?",
  "I passed Machine Learning, my GPA is 1.8. Can I register Deep Learning next term?",
  "Can I take Deep Learning without Machine Learning?"
]) assert.equal(detectAdvisingIntent(q), null, `unexpected advising intent: ${q}`);

// Chat answer: login identity wins over the demo default; query id wins over login.
const byLogin = buildAdvisingAnswer({ query: "What courses should I take next semester?", authStudentId: "231000103" });
assert.equal(byLogin.studentId, "231000103");
const byQuery = buildAdvisingAnswer({ query: "Should I take deep learning? my id is 231000102", authStudentId: "231000103" });
assert.equal(byQuery.studentId, "231000102");
const fallback = buildAdvisingAnswer({ query: "Should I take deep learning?", authStudentId: "GUEST" });
assert.equal(fallback.studentSource, "demo_default");
assert.match(fallback.answer, /Not recommended/);

console.log("studentAdvising.test.js passed");
