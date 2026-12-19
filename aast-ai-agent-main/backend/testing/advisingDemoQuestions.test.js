// The 8 advising demo questions (docs/ADVISING_DEMO_QUESTIONS.md), asked in
// order in one guest conversation, must give these answers.
import assert from "node:assert/strict";
import { buildAdvisingAnswer } from "../services/advisingService.js";

const cases = [
  ["Should I take Deep Learning next semester?", "231000101", /Deep Learning \(AI 401\) for Spring 2027: Not recommended/, /Machine Learning \(AI 301\) is D/],
  ["What courses should I take next semester based on my grades?", "231000101", /Retake:\*\* Machine Learning/, /Hold off on these/],
  ["Should I take Natural Language Processing next semester?", "231000101", /Natural Language Processing \(AI 403\) for Spring 2027: Not recommended/, /at least C\+/],
  ["Should I take Operating Systems next semester?", "231000101", /Operating Systems \(CS 341\) for Spring 2027: OK, but be careful/, /Computer Organization/],
  ["I am student 231000102, should I take Deep Learning next semester?", "231000102", /Deep Learning \(AI 401\) for Spring 2027: Recommended/, /A in Machine Learning/],
  ["What courses should I take next semester? My ID is 231000102", "231000102", /limit is 21, honours load/, /Recommended:\*\* Computer Vision/],
  ["Advise me based on my grades, my student ID is 231000103", "231000103", /limit is 12, academic warning/, /Retake:\*\* Probability and Statistics/],
  ["Should I take Database Systems next semester? My ID is 231000103", "231000103", /Database Systems \(CS 311\) for Spring 2027: Not recommended/, /Data Structures \(CS 202\) is D/]
];

let remembered = null;
for (const [query, student, verdict, detail] of cases) {
  const result = buildAdvisingAnswer({ query, authStudentId: null, rememberedStudentId: remembered });
  assert.ok(result, `no advising answer for: ${query}`);
  assert.equal(result.studentId, student, query);
  assert.match(result.answer, verdict, query);
  assert.match(result.answer, detail, query);
  remembered = result.studentId;
}
console.log(`advisingDemoQuestions.test.js passed ${cases.length} demo questions`);
