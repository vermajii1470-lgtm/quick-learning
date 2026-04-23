const express = require("express");
const router = express.Router();
const controller = require("../controllers/courseController");

router.get("/", controller.getCourses);
router.post("/", controller.addCourse);
router.patch("/:id/status", controller.updateCourseStatus);
router.delete("/:id", controller.deleteCourse);

module.exports = router;