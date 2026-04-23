const express = require("express");
const router = express.Router();
const ai = require("../controllers/aiController");

// GET  /api/ai/recommend/:userId?completedCourses=...&interests=...
router.get("/recommend/:userId", ai.getRecommendations);

// POST /api/ai/quiz/generate   { topic, difficulty, count }
router.post("/quiz/generate", ai.generateQuiz);

// POST /api/ai/chat            { message, context }
router.post("/chat", ai.chat);

// POST /api/ai/course/summary  { title, description }
router.post("/course/summary", ai.courseSummary);

module.exports = router;
