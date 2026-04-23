const mongoose = require("mongoose");

const QuizSchema = new mongoose.Schema({
    courseId: String,
    question: String,
    options: [String],
    answer: String
});

module.exports = mongoose.model("Quiz", QuizSchema);