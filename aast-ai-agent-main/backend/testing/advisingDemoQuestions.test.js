// The 8 advising demo questions (docs/ADVISING_DEMO_QUESTIONS.md): three short
// conversations as a guest would have them. Each conversation starts fresh.
import assert from "node:assert/strict";
import { buildAdvisingAnswer } from "../services/advisingService.js";

const conversations = [
  [
    ["I got a D in machine learning last term and honestly I'm worried. Is it a bad idea to register deep learning next semester?", "231000101",
      /Deep Learning \(AI 401\) for Spring 2027: Not recommended/, /Machine Learning \(AI 301\) is D/],
    ["ok so what do you think I should register instead?", "231000101",
      /Suggested plan for Spring 2027/, /GPA goes from 2\.3 to about 2\.48/],
    ["do I need to retake machine learning?", "231000101",
      /Yes, retake Machine Learning/, /unlocks Deep Learning/],
    ["how many credit hours can I register next semester?", "231000101",
      /up to 18 credit hours/, /A plan that fits/]
  ],
  [
    ["Hi, my ID is 231000102. I did well in ML, am I ready for deep learning and computer vision together?", "231000102",
      /Deep Learning \(AI 401\): Recommended/, /Computer Vision \(AI 402\): Recommended/],
    ["I'm thinking of taking natural language processing too, is that too much for me?", "231000102",
      /Natural Language Processing \(AI 403\) for Spring 2027: Recommended/, /A in Machine Learning/]
  ],
  [
    ["My ID is 231000103, I failed statistics and my GPA dropped a lot. What should I focus on next semester?", "231000103",
      /limit is 12, academic warning/, /Retake:\*\* Probability and Statistics/],
    ["what about database systems?", "231000103",
      /Database Systems \(CS 311\) for Spring 2027: Not recommended/, /Data Structures \(CS 202\) is D/]
  ]
];

let count = 0;
for (const turns of conversations) {
  let remembered = null;
  let inAdvising = false;
  for (const [query, student, verdict, detail] of turns) {
    const result = buildAdvisingAnswer({ query, rememberedStudentId: remembered, inAdvisingConversation: inAdvising });
    assert.ok(result, `no advising answer for: ${query}`);
    assert.equal(result.studentId, student, query);
    assert.match(result.answer, verdict, query);
    assert.match(result.answer, detail, query);
    remembered = result.studentId;
    inAdvising = true;
    count++;
  }
}
// A course name alone is only advising inside an advising conversation.
assert.equal(buildAdvisingAnswer({ query: "what about database systems?" }), null);
console.log(`advisingDemoQuestions.test.js passed ${count} demo questions`);
