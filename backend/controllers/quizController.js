const Quiz = require("../models/Quiz");

exports.getAllQuizzes = async (req, res) => {
    try {
        const filter = req.query.courseId ? { courseId: req.query.courseId } : {};
        const quizzes = await Quiz.find(filter).sort({ _id: -1 });
        res.json(quizzes);
    } catch (error) {
        res.status(500).json({ message: "Failed to fetch quizzes", error: error.message });
    }
};

exports.getQuiz = async (req, res) => {
    try {
        const quiz = await Quiz.find({ courseId: req.params.courseId }).sort({ _id: -1 });
        res.json(quiz);
    } catch (error) {
        res.status(500).json({ message: "Failed to fetch quizzes", error: error.message });
    }
};

exports.addQuiz = async (req, res) => {
    try {
        const { courseId, question, options, answer } = req.body;

        if (!courseId || !question || !Array.isArray(options) || options.length < 2 || !answer) {
            return res.status(400).json({
                message: "courseId, question, options, and answer are required",
            });
        }

        const quiz = new Quiz({ courseId, question, options, answer });
        await quiz.save();
        res.status(201).json(quiz);
    } catch (error) {
        res.status(500).json({ message: "Failed to create quiz", error: error.message });
    }
};

exports.deleteQuiz = async (req, res) => {
    try {
        const deletedQuiz = await Quiz.findByIdAndDelete(req.params.id);

        if (!deletedQuiz) {
            return res.status(404).json({ message: "Quiz not found" });
        }

        res.json({ message: "Quiz deleted successfully" });
    } catch (error) {
        res.status(500).json({ message: "Failed to delete quiz", error: error.message });
    }
};