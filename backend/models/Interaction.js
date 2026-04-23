const mongoose = require("mongoose");

const IntersectionSchema = new mongoose.Schema({
    userId: String,
    courseId: String,
    score: Number,
    timespent: Number
});

module.exports = mongoose.model("InteractionSchema");
