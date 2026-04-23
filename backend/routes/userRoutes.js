const express = require("express");
const router = express.Router();
const controller = require("../controllers/userController");

router.get("/", controller.getUsers);
router.post("/register", controller.register);
router.post("/login", controller.login);
router.patch("/:id/status", controller.updateUserStatus);
router.patch("/:id/profile", controller.updateUserProfile);
router.delete("/:id", controller.deleteUser);

module.exports = router;