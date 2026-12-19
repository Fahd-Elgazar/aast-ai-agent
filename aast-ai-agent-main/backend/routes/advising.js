// REST access to the grade-based advising tool (demo student records).
// GET /api/advising/students/:id/record
// GET /api/advising/students/:id/advice?course=Deep%20Learning
import express from "express";
import { adviseStudent, findCourseInQuery, formatAdvice, getStudentRecord } from "../services/advisingService.js";

export default function createAdvisingRouter() {
  const router = express.Router();

  router.get("/students/:id/record", (req, res) => {
    const record = getStudentRecord(req.params.id);
    if (!record) return res.status(404).json({ error: "STUDENT_NOT_FOUND" });
    return res.json(record);
  });

  router.get("/students/:id/advice", (req, res) => {
    const course = req.query.course ? findCourseInQuery(String(req.query.course)) : null;
    const advice = adviseStudent(req.params.id, { targetCourse: course });
    if (!advice) return res.status(404).json({ error: "STUDENT_NOT_FOUND" });
    return res.json({ ...advice, answer: formatAdvice(advice) });
  });

  return router;
}
