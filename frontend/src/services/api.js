import axios from "axios";

const API_BASE_URL = "http://localhost:5001/api";

const API = axios.create({
    baseURL: API_BASE_URL,
    timeout: 10000,
});

// Attach Token
API.interceptors.request.use((config) => {
    const user = JSON.parse(localStorage.getItem("user"));
    if (user && user.token) {
        config.headers.Authorization = `Bearer ${user.token}`;
    }
    return config;
});

// User API
export const loginUser = (data) => API.post("/users/login", data);
export const registerUser = (data) => API.post("/users/register", data);
export const updateUserProfile = (id, data) => API.patch(`/users/${id}/profile`, data);

// Course API
export const getCourses = () => API.get("/courses");

// Quiz API
export const getQuizzes = () => API.get("/quiz");
export const getQuizByCourse = (courseId) => API.get(`/quiz/${courseId}`);

// Recommendations & AI API
export const getRecommendations = (userId) => API.get(`/recommend/${userId}`);
export const askAITutor = (data) => API.post('/ai/chat', data);

// Health API
export const checkHealth = () => API.get("/health");

export default API;