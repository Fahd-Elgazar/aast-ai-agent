// Grade-based course advising.
//
// Reads a student's transcript (demo records in data/advising/students.json),
// checks next semester's offerings (data/advising/offerings.json) against
// prerequisite grades, GPA thresholds and the credit-load policy, and returns
// a deterministic plan: what to take, what to avoid and why, and what to take
// instead. No LLM is involved, so the advice is reproducible and every reason
// points at a specific grade or rule.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const DATA_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "data", "advising");

let cache = null;

function readJson(fileName) {
  return JSON.parse(fs.readFileSync(path.join(DATA_DIR, fileName), "utf8"));
}

export function loadAdvisingData({ reload = false } = {}) {
  if (cache && !reload) return cache;
  const offerings = readJson("offerings.json");
  const students = readJson("students.json");
  const courseNames = { ...(students.course_names || {}) };
  for (const course of offerings.courses) courseNames[course.code] = course.name;
  cache = {
    term: offerings.term,
    scale: offerings.grade_scale,
    passingGrade: offerings.passing_grade || "D",
    loadPolicy: offerings.credit_load_policy || [],
    courses: offerings.courses,
    courseNames,
    defaultStudentId: students.default_demo_student_id || null,
    students: new Map(students.students.map(s => [String(s.student_id), s]))
  };
  return cache;
}

const points = (data, grade) => data.scale[String(grade || "").toUpperCase()] ?? null;
const courseLabel = (data, code) => `${data.courseNames[code] || code} (${code})`;
const round2 = n => Math.round(n * 100) / 100;

export function computeGpa(student, data = loadAdvisingData()) {
  // Latest attempt of each course counts (retakes replace the old grade).
  const latest = new Map();
  for (const entry of student.transcript || []) latest.set(entry.code, entry);
  const values = [...latest.values()].map(e => points(data, e.grade)).filter(v => v !== null);
  if (!values.length) return null;
  return round2(values.reduce((a, b) => a + b, 0) / values.length);
}

function latestGrades(student) {
  const map = new Map();
  for (const entry of student.transcript || []) map.set(entry.code, entry.grade);
  return map;
}

export function getStudentRecord(studentId, data = loadAdvisingData()) {
  const student = data.students.get(String(studentId || "").trim());
  if (!student) return null;
  const grades = latestGrades(student);
  const gpa = computeGpa(student, data);
  const weak = [...grades.entries()]
    .filter(([, g]) => points(data, g) !== null && points(data, g) < points(data, "C"))
    .map(([code, grade]) => ({ code, name: data.courseNames[code] || code, grade }));
  return {
    student_id: student.student_id,
    name: student.name,
    major: student.major,
    level: student.level,
    gpa,
    transcript: (student.transcript || []).map(e => ({ ...e, name: data.courseNames[e.code] || e.code })),
    weak_courses: weak,
    demo_record: true
  };
}

function creditLimit(gpa, data) {
  const policy = data.loadPolicy.find(p => (gpa ?? 0) < p.max_gpa_exclusive) || data.loadPolicy.at(-1);
  return policy ? { max_credits: policy.max_credits, label: policy.label } : { max_credits: 18, label: "regular load" };
}

function evaluateCourse(course, grades, gpa, data) {
  const taken = grades.get(course.code);
  const reasons = [];
  if (taken) {
    if (points(data, taken) >= points(data, "C")) {
      return { status: "completed", reasons: [`you already passed it with ${taken}`] };
    }
    return {
      status: "retake",
      reasons: [`you got ${taken} in it; retaking it raises your GPA and unlocks the courses that need it`]
    };
  }

  let status = "recommended";
  let strength = 0;
  for (const prereq of course.prerequisites || []) {
    const got = grades.get(prereq.code);
    const label = courseLabel(data, prereq.code);
    if (!got || points(data, got) < points(data, data.passingGrade)) {
      return { status: "not_eligible", reasons: [`you have not passed ${label} yet`] };
    }
    const gap = points(data, got) - points(data, prereq.min_grade);
    if (gap < 0) {
      status = "not_recommended";
      reasons.push(`your grade in ${label} is ${got}, and this course expects at least ${prereq.min_grade}`);
    } else if (gap < 0.5 && status === "recommended") {
      status = "caution";
      reasons.push(`your ${got} in ${label} only just meets the ${prereq.min_grade} it needs`);
    }
    strength += gap;
  }

  if (course.min_gpa && (gpa ?? 0) < course.min_gpa) {
    status = "not_recommended";
    reasons.push(`your GPA is ${gpa}, below the ${course.min_gpa} this course expects`);
  }
  if (status === "recommended") {
    const good = (course.prerequisites || [])
      .map(p => `${grades.get(p.code)} in ${data.courseNames[p.code] || p.code}`);
    reasons.push(good.length ? `you are well prepared (${good.join(", ")})` : "it has no prerequisites");
  }
  return { status, reasons, strength };
}

const MAX_PLAN_COURSES = 5;
const STATUS_ORDER = { retake: 0, recommended: 1, caution: 2 };

export function adviseStudent(studentId, { targetCourse = null } = {}, data = loadAdvisingData()) {
  const record = getStudentRecord(studentId, data);
  if (!record) return null;
  const grades = latestGrades(data.students.get(record.student_id));
  const load = creditLimit(record.gpa, data);

  const evaluations = data.courses.map(course => ({
    code: course.code,
    name: course.name,
    credits: course.credits,
    ...evaluateCourse(course, grades, record.gpa, data)
  }));

  // Build the plan: retakes first when the GPA is low, then strongest fits.
  const candidates = evaluations
    .filter(e => e.status in STATUS_ORDER)
    .sort((a, b) => STATUS_ORDER[a.status] - STATUS_ORDER[b.status] || (b.strength || 0) - (a.strength || 0));
  const plan = [];
  let credits = 0;
  for (const c of candidates) {
    if (plan.length >= MAX_PLAN_COURSES) break;
    if (credits + c.credits > load.max_credits) continue;
    plan.push(c);
    credits += c.credits;
  }

  let target = null;
  if (targetCourse) {
    const found = evaluations.find(e => e.code === targetCourse.code);
    if (found) {
      target = {
        ...found,
        alternatives: plan.filter(p => p.code !== found.code).slice(0, 3)
      };
    }
  }

  return {
    term: data.term,
    student: record,
    credit_limit: load,
    plan,
    plan_credits: credits,
    avoid: evaluations.filter(e => e.status === "not_recommended" || e.status === "not_eligible"),
    evaluations,
    target
  };
}

// ---------------------------------------------------------------------------
// Chat integration
// ---------------------------------------------------------------------------

const PERSONAL_RECORD_RE = /\b(my|mine)\s+(grades?|gpa|cgpa|transcript|marks|results|record|academic record|performance)\b/i;
const BASED_ON_RECORD_RE = /\b(based on|according to|given|from|with)\s+my\s+(grades?|gpa|cgpa|transcript|marks|results|record)\b/i;
const ACTION_RE = /\b(take|register|enrol+|apply|sign\s*up|recommend\w*|plan)\b|\bnext\s+(semester|term)\b/i;
const ADVISE_ME_RE = /\b(advise me|advice for me|my study plan|study plan for me)\b/i;
const WHAT_SHOULD_I_RE = /\b(what|which)\s+(courses?|subjects?|classes|modules)?\s*(should|do you recommend|can)\s+i\s+(take|register|enrol+|apply)\b/i;
const SHOULD_I_RE = /\bshould\s+i\s+(take|register|enrol+|apply|sign\s*up)\b/i;
// "What should I take after Calculus I?" is a curriculum-order question.
const WH_SHOULD_I_RE = /\b(what|which)\b[^.?!]*\bshould\s+i\b/i;
const NEXT_TERM_RE = /\bnext\s+(semester|term)\b/i;
// "my GPA is 1.8 ..." is a hypothetical the student describes; leave it to the
// policy pipeline instead of answering from the stored record.
const STATED_GPA_RE = /\b(gpa|cgpa)\s*(is|of|=|:)?\s*-?\d/i;
const STUDENT_ID_RE = /\b(\d{9})\b/;

export function isAdvisingEnabled() {
  return String(process.env.ADVISING_ENABLED ?? "true").toLowerCase() !== "false";
}

export function detectAdvisingIntent(query) {
  const text = String(query || "");
  if (!text.trim()) return null;
  if (STATED_GPA_RE.test(text)) return null;
  const idMatch = text.match(STUDENT_ID_RE);
  const action = ACTION_RE.test(text);
  const hit =
    BASED_ON_RECORD_RE.test(text) ||
    ADVISE_ME_RE.test(text) ||
    (SHOULD_I_RE.test(text) && !WH_SHOULD_I_RE.test(text)) ||
    (WHAT_SHOULD_I_RE.test(text) && NEXT_TERM_RE.test(text)) ||
    (PERSONAL_RECORD_RE.test(text) && action) ||
    (Boolean(idMatch) && action);
  if (!hit) return null;
  return {
    type: "STUDENT_ADVISING",
    studentId: idMatch ? idMatch[1] : null,
    targetCourse: findCourseInQuery(text)
  };
}

export function findCourseInQuery(query, data = loadAdvisingData()) {
  const text = ` ${String(query || "").toLowerCase().replace(/[^a-z0-9 ]+/g, " ")} `;
  let best = null;
  for (const course of data.courses) {
    const names = [course.name, course.code, ...(course.aliases || [])].map(n => n.toLowerCase());
    for (const name of names) {
      if (text.includes(` ${name} `) && (!best || name.length > best.len)) best = { code: course.code, name: course.name, len: name.length };
    }
  }
  return best ? { code: best.code, name: best.name } : null;
}

export function resolveAdvisingStudentId({ authStudentId, queryStudentId, rememberedStudentId } = {}, data = loadAdvisingData()) {
  for (const candidate of [queryStudentId, authStudentId, rememberedStudentId]) {
    if (candidate && data.students.has(String(candidate))) return { studentId: String(candidate), source: candidate === queryStudentId ? "query" : candidate === authStudentId ? "login" : "conversation" };
  }
  return data.defaultStudentId ? { studentId: data.defaultStudentId, source: "demo_default" } : null;
}

const STATUS_TEXT = {
  recommended: "Recommended",
  caution: "OK, but be careful",
  retake: "Retake",
  not_recommended: "Not recommended this semester",
  not_eligible: "Not eligible yet",
  completed: "Already completed"
};

// Markdown output: the chat UI renders answers with react-markdown, so
// paragraphs are separated by blank lines and lists use "- ".
export function formatAdvice(advice, { source = null } = {}) {
  const s = advice.student;
  const blocks = [];
  blocks.push(`**${s.name}** (${s.student_id}), ${s.major}, level ${s.level}. Current GPA: **${s.gpa} / 4.0**.`);
  if (source === "demo_default") {
    blocks.push("_You are not linked to a student record, so I am using the demo record. Mention a student ID such as 231000102 to switch._");
  }
  if (s.weak_courses.length) {
    blocks.push(`Weak grades on record: ${s.weak_courses.map(w => `${w.name} ${w.grade}`).join(", ")}.`);
  }

  if (advice.target) {
    const t = advice.target;
    blocks.push(`**${t.name} (${t.code}) for ${advice.term}: ${STATUS_TEXT[t.status]}.**`);
    blocks.push(`Why: ${t.reasons.join("; ")}.`);
    if (t.status !== "recommended" && t.status !== "completed" && t.alternatives.length) {
      const heading = t.status === "caution" ? "**Safer options:**" : "**Take these instead:**";
      blocks.push([heading, ...t.alternatives.map(alt => `- ${alt.name} (${alt.code}): ${alt.reasons.join("; ")}`)].join("\n"));
    }
    return blocks.join("\n\n");
  }

  blocks.push([
    `**Suggested plan for ${advice.term}** (${advice.plan_credits} credits; your limit is ${advice.credit_limit.max_credits}, ${advice.credit_limit.label}):`,
    ...advice.plan.map(c => `- **${STATUS_TEXT[c.status]}:** ${c.name} (${c.code}), because ${c.reasons.join("; ")}`)
  ].join("\n"));
  const avoid = advice.avoid.filter(a => a.status === "not_recommended");
  if (avoid.length) {
    blocks.push(["**Hold off on these for now:**", ...avoid.map(a => `- ${a.name} (${a.code}): ${a.reasons.join("; ")}`)].join("\n"));
  }
  return blocks.join("\n\n");
}

export function buildAdvisingAnswer({ query, authStudentId = null, rememberedStudentId = null } = {}) {
  const intent = detectAdvisingIntent(query);
  if (!intent) return null;
  const resolved = resolveAdvisingStudentId({
    authStudentId,
    queryStudentId: intent.studentId,
    rememberedStudentId
  });
  if (!resolved) return null;
  const advice = adviseStudent(resolved.studentId, { targetCourse: intent.targetCourse });
  if (!advice) return null;
  return {
    intent,
    studentId: resolved.studentId,
    studentSource: resolved.source,
    advice,
    answer: formatAdvice(advice, { source: resolved.source })
  };
}
