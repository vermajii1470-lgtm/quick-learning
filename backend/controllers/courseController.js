const Course = require("../models/Course");

const ALLOWED_STATUSES = ["Draft", "Active", "Archived"];

exports.getCourses = async (req, res) => {
    try {
        const filter = req.query.status ? { status: req.query.status } : {};
        const courses = await Course.find(filter).sort({ createdAt: -1, _id: -1 });
        res.json(courses);
    } catch (error) {
        res.status(500).json({ message: "Failed to fetch courses", error: error.message });
    }
};

exports.addCourse = async (req, res) => {
    try {
        const {
            title,
            description = "",
            category = "General",
            difficulty = "Beginner",
            status = "Draft",
        } = req.body;

        if (!title || !title.trim()) {
            return res.status(400).json({ message: "Course title is required" });
        }

        const course = new Course({
            title: title.trim(),
            description: description.trim(),
            category: category.trim(),
            difficulty: difficulty.trim(),
            status: ALLOWED_STATUSES.includes(status) ? status : "Draft",
        });

        await course.save();
        res.status(201).json(course);
    } catch (error) {
        res.status(500).json({ message: "Failed to create course", error: error.message });
    }
};

exports.updateCourseStatus = async (req, res) => {
    try {
        const { status } = req.body;

        if (!ALLOWED_STATUSES.includes(status)) {
            return res.status(400).json({
                message: `Status must be one of: ${ALLOWED_STATUSES.join(", ")}`,
            });
        }

        const updatedCourse = await Course.findByIdAndUpdate(
            req.params.id,
            { status },
            { new: true, runValidators: true }
        );

        if (!updatedCourse) {
            return res.status(404).json({ message: "Course not found" });
        }

        res.json(updatedCourse);
    } catch (error) {
        res.status(500).json({ message: "Failed to update course status", error: error.message });
    }
};

exports.deleteCourse = async (req, res) => {
    try {
        const deletedCourse = await Course.findByIdAndDelete(req.params.id);

        if (!deletedCourse) {
            return res.status(404).json({ message: "Course not found" });
        }

        res.json({ message: "Course deleted successfully" });
    } catch (error) {
        res.status(500).json({ message: "Failed to delete course", error: error.message });
    }
};