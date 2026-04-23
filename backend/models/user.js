const mongoose = require("mongoose");

const UserSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true,
        },
        email: {
            type: String,
            required: true,
            unique: true,
            trim: true,
        },
        password: {
            type: String,
            required: true,
        },
        role: {
            type: String,
            default: "Student",
        },
        status: {
            type: String,
            default: "Active",
        },
        progress: {
            type: Number,
            default: 0,
        },
        joinedAt: {
            type: Date,
            default: Date.now,
        },
        usageRole: {
            type: String, // 'student' or 'personal'
        },
        lastClass: {
            type: String,
        },
        currentClass: {
            type: String,
        },
        aptitudeScore: {
            type: Number,
        }
    },
    {
        timestamps: true,
    }
);

module.exports = mongoose.model("User", UserSchema);