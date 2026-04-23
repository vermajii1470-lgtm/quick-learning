const express = require("express");
const router = express.Router();
const controller = require("../controllers/quizController");

router.get("/", controller.getAllQuizzes);
router.get("/:courseId", controller.getQuiz);
router.post("/", controller.addQuiz);
router.delete("/:id", controller.deleteQuiz);

module.exports = router;