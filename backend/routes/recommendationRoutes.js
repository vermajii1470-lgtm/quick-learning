const express = require("express");
const axios = require("axios");

const router = express.Router();

router.get("/:userId", async (req, res) => {
    try {
        const response = await axios.get(
            `http://localhost:8000/recommend/${req.params.userId}`,
            { timeout: 5000 }
        );

        res.json(response.data);
    } catch (error) {
        const statusCode = error.response?.status || 503;
        res.status(statusCode).json({
            message: "Recommendation service unavailable",
            error: error.response?.data?.error || error.message,
        });
    }
});

module.exports = router;