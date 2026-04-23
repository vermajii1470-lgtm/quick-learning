const axios = require("axios");

const GEMINI_URL =
  "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent";

// ── Helper: call Gemini REST API ────────────────────────
async function askGemini(prompt) {
  const res = await axios.post(
    `${GEMINI_URL}?key=${process.env.GOOGLE_API_KEY}`,
    { contents: [{ parts: [{ text: prompt }] }] },
    { headers: { "Content-Type": "application/json" }, timeout: 30000 }
  );
  return res.data.candidates[0].content.parts[0].text;
}

// ── Helper: call Groq REST API (for Chat/Search) ───────
async function askGroq(prompt) {
  const res = await axios.post(
    "https://api.groq.com/openai/v1/chat/completions",
    {
      model: "llama3-8b-8192", // Fast, accurate model for chat
      messages: [{ role: "user", content: prompt }]
    },
    { 
      headers: { 
        "Content-Type": "application/json",
        "Authorization": `Bearer ${process.env.GROQ_API_KEY}`
      }, 
      timeout: 30000 
    }
  );
  return res.data.choices[0].message.content;
}

// ── Helper: strip markdown fences and parse JSON ────────
function parseJSON(text) {
  const clean = text.replace(/```json|```/g, "").trim();
  return JSON.parse(clean);
}

// ── GET /api/ai/recommend/:userId ────────────────────────
exports.getRecommendations = async (req, res) => {
  try {
    const { userId } = req.params;
    const { completedCourses = "none", interests = "general programming" } = req.query;

    const prompt = `You are an expert e-learning advisor for QuickLearn AI platform.
Student ID: ${userId} | Completed: ${completedCourses} | Interests: ${interests}

Recommend exactly 5 personalized courses. Reply ONLY with a valid JSON array, no markdown:
[{"title":"...","category":"...","difficulty":"Beginner|Intermediate|Advanced","reason":"...","estimatedHours":10}]`;

    const text = await askGemini(prompt);
    const recommendations = parseJSON(text);
    res.json({ userId, recommendations });
  } catch (error) {
    if (error.response && error.response.status === 429) {
      return res.json({
        userId,
        recommendations: [
          {
            title: "Introduction to Full Stack Web Development",
            category: "Web Development",
            difficulty: "Beginner",
            reason: "A great starting point for building complete applications.",
            estimatedHours: 20
          },
          {
            title: "Advanced Data Structures in Python",
            category: "Computer Science",
            difficulty: "Intermediate",
            reason: "Based on your interest in programming fundamentals.",
            estimatedHours: 15
          }
        ],
        note: "Fallback data due to AI rate limits"
      });
    }
    res.status(500).json({ message: "AI recommendation failed", error: error.message });
  }
};

// ── POST /api/ai/quiz/generate ───────────────────────────
exports.generateQuiz = async (req, res) => {
  try {
    const { topic = "JavaScript", difficulty = "Intermediate", count = 5 } = req.body;

    const prompt = `Generate exactly ${count} multiple-choice quiz questions about "${topic}" at ${difficulty} level.
Reply ONLY with a valid JSON array, no markdown:
[{"question":"...","options":["A","B","C","D"],"correctAnswer":0,"explanation":"..."}]`;

    const text = await askGemini(prompt);
    const questions = parseJSON(text);
    res.json({ topic, difficulty, questions });
  } catch (error) {
    res.status(500).json({ message: "Quiz generation failed", error: error.message });
  }
};

// ── POST /api/ai/chat (Powered by Groq Searching API) ────
exports.chat = async (req, res) => {
  try {
    const { message, context = "" } = req.body;
    if (!message) return res.status(400).json({ message: "message is required" });

    const prompt = `You are QuickLearn AI, a concise and helpful learning assistant.
${context ? `Context: ${context}\n` : ""}Student: ${message}
Give a helpful educational answer in 2-4 sentences.`;

    const reply = await askGroq(prompt);
    res.json({ reply: reply.trim() });
  } catch (error) {
    res.status(500).json({ message: "AI chat failed", error: error.message });
  }
};

// ── POST /api/ai/course/summary ──────────────────────────
exports.courseSummary = async (req, res) => {
  try {
    const { title, description = "" } = req.body;
    if (!title) return res.status(400).json({ message: "title is required" });

    const prompt = `Summarize the course "${title}" (${description}) into a learning overview.
Reply ONLY with valid JSON, no markdown:
{"overview":"...","keyTopics":["..."],"prerequisites":["..."],"learningOutcomes":["..."],"estimatedHours":20}`;

    const text = await askGemini(prompt);
    const summary = parseJSON(text);
    res.json({ title, summary });
  } catch (error) {
    res.status(500).json({ message: "Course summary failed", error: error.message });
  }
};
