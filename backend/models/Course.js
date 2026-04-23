const mongoose = require("mongoose");

const CourseSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true,
        },
        description: {
            type: String,
            default: "",
            trim: true,
        },
        category: {
            type: String,
            default: "General",
            trim: true,
        },
        difficulty: {
            type: String,
            default: "Beginner",
            trim: true,
        },
        status: {
            type: String,
            default: "Draft",
            enum: ["Draft", "Active", "Archived"],
        },
    },
    {
        timestamps: true,
    }
);

module.exports = mongoose.model("Course", CourseSchema);