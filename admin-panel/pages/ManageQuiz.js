import React, { useEffect, useMemo, useState } from "react";

const API_BASE = import.meta.env.VITE_API_URL
    ? `${import.meta.env.VITE_API_URL}/quiz`
    : "/api/quiz";

const sampleQuizzes = [
    {
        _id: "demo-1",
        courseId: "react-101",
        question: "Which hook is used to manage local state in a React function component?",
        options: ["useFetch", "useState", "useRoute", "useClass"],
        answer: "useState",
    },
    {
        _id: "demo-2",
        courseId: "node-201",
        question: "Which package is commonly used to build REST APIs in Node.js?",
        options: ["NumPy", "Express", "Pandas", "Django"],
        answer: "Express",
    },
    {
        _id: "demo-3",
        courseId: "mongo-301",
        question: "MongoDB stores data primarily in which format?",
        options: ["Tables", "Documents", "Graphs", "Arrays only"],
        answer: "Documents",
    },
];

const createEmptyForm = () => ({
    courseId: "",
    question: "",
    options: ["", "", "", ""],
    answer: "",
});

export default function ManageQuiz() {
    const [quizzes, setQuizzes] = useState(sampleQuizzes);
    const [form, setForm] = useState(createEmptyForm);
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedCourse, setSelectedCourse] = useState("all");
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [message, setMessage] = useState("");
    const [usingFallbackData, setUsingFallbackData] = useState(false);

    const fetchQuizzes = async (courseId = "all") => {
        setLoading(true);

        try {
            const endpoint = courseId !== "all"
                ? `${API_BASE}/${encodeURIComponent(courseId)}`
                : API_BASE;

            const response = await fetch(endpoint);
            if (!response.ok) {
                throw new Error("Unable to fetch quiz data.");
            }

            const data = await response.json();
            setQuizzes(Array.isArray(data) ? data : []);
            setUsingFallbackData(false);
            setMessage("");
        } catch (error) {
            setQuizzes(sampleQuizzes);
            setUsingFallbackData(true);
            setMessage("Backend unavailable. Showing demo quiz data.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchQuizzes();
    }, []);

    const courseOptions = useMemo(() => {
        const ids = quizzes.map((quiz) => quiz.courseId).filter(Boolean);
        return ["all", ...new Set(ids)];
    }, [quizzes]);

    const filteredQuizzes = useMemo(() => {
        const query = searchTerm.trim().toLowerCase();

        return quizzes.filter((quiz) => {
            const matchesCourse = selectedCourse === "all" || quiz.courseId === selectedCourse;
            const searchableContent = [quiz.question, quiz.courseId, quiz.answer, ...(quiz.options || [])]
                .join(" ")
                .toLowerCase();

            return matchesCourse && searchableContent.includes(query);
        });
    }, [quizzes, searchTerm, selectedCourse]);

    const handleOptionChange = (index, value) => {
        setForm((current) => {
            const updatedOptions = current.options.map((option, optionIndex) =>
                optionIndex === index ? value : option
            );

            return {
                ...current,
                options: updatedOptions,
                answer: updatedOptions.includes(current.answer) ? current.answer : "",
            };
        });
    };

    const handleAddQuiz = async (event) => {
        event.preventDefault();

        const payload = {
            courseId: form.courseId.trim(),
            question: form.question.trim(),
            options: form.options.map((option) => option.trim()),
            answer: form.answer.trim(),
        };

        if (!payload.courseId || !payload.question || payload.options.some((option) => !option) || !payload.answer) {
            setMessage("Please complete all quiz fields before submitting.");
            return;
        }

        if (!payload.options.includes(payload.answer)) {
            setMessage("The correct answer must exactly match one of the options.");
            return;
        }

        setSubmitting(true);
        setMessage("");

        try {
            const response = await fetch(API_BASE, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(payload),
            });

            if (!response.ok) {
                throw new Error("Unable to create quiz.");
            }

            const createdQuiz = await response.json();
            setQuizzes((current) => [createdQuiz, ...current]);
            setUsingFallbackData(false);
            setMessage("Quiz added successfully.");
        } catch (error) {
            const localQuiz = {
                _id: `local-${Date.now()}`,
                ...payload,
            };

            setQuizzes((current) => [localQuiz, ...current]);
            setUsingFallbackData(true);
            setMessage("Backend unavailable, so the quiz was added locally.");
        } finally {
            setSubmitting(false);
            setForm(createEmptyForm());
        }
    };

    const handleDeleteQuiz = async (quizId) => {
        const confirmed = window.confirm("Delete this quiz question?");
        if (!confirmed) return;

        try {
            const response = await fetch(`${API_BASE}/${quizId}`, {
                method: "DELETE",
            });

            if (!response.ok) {
                throw new Error("Unable to delete quiz.");
            }

            setMessage("Quiz deleted successfully.");
        } catch (error) {
            setUsingFallbackData(true);
            setMessage("Quiz removed from the page. Start the backend to sync database changes.");
        } finally {
            setQuizzes((current) => current.filter((quiz) => quiz._id !== quizId));
        }
    };

    const totalCourses = courseOptions.filter((courseId) => courseId !== "all").length;

    return (
        <div style={styles.container}>
            <header style={styles.header}>
                <div>
                    <h1 style={styles.pageTitle}>Manage Quizzes</h1>
                    <p style={styles.subtitle}>Create, review, and organize quiz questions for every course.</p>
                </div>
                <button style={styles.refreshButton} onClick={() => fetchQuizzes(selectedCourse)} disabled={loading}>
                    {loading ? "Loading..." : "Refresh"}
                </button>
            </header>

            {(message || usingFallbackData) && (
                <div
                    style={{
                        ...styles.notice,
                        backgroundColor: usingFallbackData ? "#fff7ed" : "#ecfeff",
                        borderColor: usingFallbackData ? "#fdba74" : "#67e8f9",
                        color: usingFallbackData ? "#9a3412" : "#155e75",
                    }}
                >
                    {message || "Using synced quiz data."}
                </div>
            )}

            <section style={styles.statsGrid}>
                <div style={styles.statCard}>
                    <span style={styles.statLabel}>Total Quizzes</span>
                    <strong style={styles.statValue}>{quizzes.length}</strong>
                </div>
                <div style={styles.statCard}>
                    <span style={styles.statLabel}>Filtered Results</span>
                    <strong style={styles.statValue}>{filteredQuizzes.length}</strong>
                </div>
                <div style={styles.statCard}>
                    <span style={styles.statLabel}>Courses Covered</span>
                    <strong style={styles.statValue}>{totalCourses}</strong>
                </div>
            </section>

            <div style={styles.mainGrid}>
                <section style={styles.card}>
                    <h2 style={styles.cardTitle}>Add New Quiz</h2>
                    <form onSubmit={handleAddQuiz} style={styles.form}>
                        <div style={styles.inputGroup}>
                            <label style={styles.label}>Course ID</label>
                            <input
                                style={styles.input}
                                placeholder="e.g. react-101"
                                value={form.courseId}
                                onChange={(event) => setForm({ ...form, courseId: event.target.value })}
                            />
                        </div>

                        <div style={styles.inputGroup}>
                            <label style={styles.label}>Question</label>
                            <textarea
                                style={styles.textarea}
                                placeholder="Enter the quiz question"
                                rows={4}
                                value={form.question}
                                onChange={(event) => setForm({ ...form, question: event.target.value })}
                            />
                        </div>

                        <div style={styles.inputGroup}>
                            <label style={styles.label}>Options</label>
                            <div style={styles.optionGrid}>
                                {form.options.map((option, index) => (
                                    <input
                                        key={index}
                                        style={styles.input}
                                        placeholder={`Option ${index + 1}`}
                                        value={option}
                                        onChange={(event) => handleOptionChange(index, event.target.value)}
                                    />
                                ))}
                            </div>
                        </div>

                        <div style={styles.inputGroup}>
                            <label style={styles.label}>Correct Answer</label>
                            <select
                                style={styles.select}
                                value={form.answer}
                                onChange={(event) => setForm({ ...form, answer: event.target.value })}
                            >
                                <option value="">Select the correct option</option>
                                {form.options
                                    .filter((option) => option.trim())
                                    .map((option, index) => (
                                        <option key={`${option}-${index}`} value={option.trim()}>
                                            {option.trim()}
                                        </option>
                                    ))}
                            </select>
                        </div>

                        <button type="submit" style={styles.addButton} disabled={submitting}>
                            {submitting ? "Saving..." : "➕ Add Quiz"}
                        </button>
                    </form>
                </section>

                <section style={styles.card}>
                    <div style={styles.listHeader}>
                        <h2 style={styles.cardTitle}>Quiz Directory</h2>
                        <div style={styles.filtersRow}>
                            <input
                                style={styles.searchInput}
                                placeholder="🔍 Search questions..."
                                value={searchTerm}
                                onChange={(event) => setSearchTerm(event.target.value)}
                            />
                            <select
                                style={styles.filterSelect}
                                value={selectedCourse}
                                onChange={(event) => setSelectedCourse(event.target.value)}
                            >
                                {courseOptions.map((courseId) => (
                                    <option key={courseId} value={courseId}>
                                        {courseId === "all" ? "All Courses" : courseId}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div style={styles.quizList}>
                        {loading ? (
                            <p style={styles.emptyState}>Loading quiz data...</p>
                        ) : filteredQuizzes.length === 0 ? (
                            <p style={styles.emptyState}>No quiz questions match your search.</p>
                        ) : (
                            filteredQuizzes.map((quiz) => (
                                <div key={quiz._id} style={styles.quizItem}>
                                    <div style={styles.quizInfo}>
                                        <div style={styles.tagRow}>
                                            <span style={styles.courseBadge}>{quiz.courseId}</span>
                                            <span style={styles.answerBadge}>Answer: {quiz.answer}</span>
                                        </div>
                                        <h3 style={styles.questionText}>{quiz.question}</h3>
                                        <ul style={styles.optionList}>
                                            {(quiz.options || []).map((option, index) => (
                                                <li key={`${quiz._id}-${index}`} style={styles.optionItem}>
                                                    {String.fromCharCode(65 + index)}. {option}
                                                </li>
                                            ))}
                                        </ul>
                                    </div>

                                    <button
                                        onClick={() => handleDeleteQuiz(quiz._id)}
                                        style={styles.deleteButton}
                                        title="Delete quiz"
                                    >
                                        🗑️
                                    </button>
                                </div>
                            ))
                        )}
                    </div>
                </section>
            </div>
        </div>
    );
}

const styles = {
    container: {
        padding: "2rem",
        fontFamily: "'Inter', sans-serif",
        backgroundColor: "#f9fafb",
        minHeight: "100vh",
        color: "#111827",
    },
    header: {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        gap: "1rem",
        marginBottom: "1rem",
        flexWrap: "wrap",
    },
    pageTitle: {
        fontSize: "2rem",
        fontWeight: "bold",
        margin: "0 0 0.4rem 0",
        color: "#1f2937",
    },
    subtitle: {
        fontSize: "1rem",
        color: "#6b7280",
        margin: 0,
    },
    refreshButton: {
        padding: "0.7rem 1rem",
        backgroundColor: "#4f46e5",
        color: "#fff",
        border: "none",
        borderRadius: "0.5rem",
        cursor: "pointer",
        fontWeight: "600",
    },
    notice: {
        padding: "0.9rem 1rem",
        borderRadius: "0.75rem",
        border: "1px solid",
        marginBottom: "1.5rem",
        fontSize: "0.95rem",
        fontWeight: "500",
    },
    statsGrid: {
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
        gap: "1rem",
        marginBottom: "1.5rem",
    },
    statCard: {
        backgroundColor: "#fff",
        padding: "1rem 1.25rem",
        borderRadius: "0.75rem",
        boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.08)",
        display: "flex",
        flexDirection: "column",
        gap: "0.35rem",
    },
    statLabel: {
        fontSize: "0.85rem",
        color: "#6b7280",
        fontWeight: "600",
    },
    statValue: {
        fontSize: "1.7rem",
        color: "#111827",
    },
    mainGrid: {
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(360px, 1fr))",
        gap: "1.5rem",
    },
    card: {
        backgroundColor: "#fff",
        padding: "1.5rem",
        borderRadius: "0.75rem",
        boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
        display: "flex",
        flexDirection: "column",
    },
    cardTitle: {
        fontSize: "1.25rem",
        fontWeight: "bold",
        marginBottom: "1rem",
        color: "#374151",
        borderBottom: "1px solid #e5e7eb",
        paddingBottom: "0.75rem",
    },
    form: {
        display: "flex",
        flexDirection: "column",
        gap: "1rem",
    },
    inputGroup: {
        display: "flex",
        flexDirection: "column",
        gap: "0.5rem",
    },
    label: {
        fontSize: "0.9rem",
        fontWeight: "600",
        color: "#4b5563",
    },
    input: {
        padding: "0.75rem",
        borderRadius: "0.5rem",
        border: "1px solid #d1d5db",
        fontSize: "0.95rem",
        outline: "none",
    },
    textarea: {
        padding: "0.75rem",
        borderRadius: "0.5rem",
        border: "1px solid #d1d5db",
        fontSize: "0.95rem",
        outline: "none",
        resize: "vertical",
        minHeight: "110px",
    },
    select: {
        padding: "0.75rem",
        borderRadius: "0.5rem",
        border: "1px solid #d1d5db",
        fontSize: "0.95rem",
        backgroundColor: "#fff",
        outline: "none",
    },
    optionGrid: {
        display: "grid",
        gridTemplateColumns: "1fr 1fr",
        gap: "0.75rem",
    },
    addButton: {
        marginTop: "0.5rem",
        padding: "0.8rem",
        backgroundColor: "#4f46e5",
        color: "#fff",
        border: "none",
        borderRadius: "0.5rem",
        fontSize: "1rem",
        fontWeight: "600",
        cursor: "pointer",
    },
    listHeader: {
        display: "flex",
        flexDirection: "column",
        gap: "1rem",
        marginBottom: "1rem",
    },
    filtersRow: {
        display: "flex",
        gap: "0.75rem",
        flexWrap: "wrap",
    },
    searchInput: {
        flex: 1,
        minWidth: "200px",
        padding: "0.7rem 1rem",
        borderRadius: "2rem",
        border: "1px solid #d1d5db",
        fontSize: "0.9rem",
        outline: "none",
    },
    filterSelect: {
        padding: "0.7rem 0.9rem",
        borderRadius: "0.75rem",
        border: "1px solid #d1d5db",
        backgroundColor: "#fff",
        fontSize: "0.9rem",
        outline: "none",
    },
    quizList: {
        display: "flex",
        flexDirection: "column",
        gap: "1rem",
    },
    quizItem: {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "flex-start",
        gap: "1rem",
        padding: "1rem",
        backgroundColor: "#f9fafb",
        borderRadius: "0.75rem",
        border: "1px solid #e5e7eb",
    },
    quizInfo: {
        flex: 1,
    },
    tagRow: {
        display: "flex",
        gap: "0.5rem",
        flexWrap: "wrap",
        marginBottom: "0.75rem",
    },
    courseBadge: {
        backgroundColor: "#e0e7ff",
        color: "#3730a3",
        padding: "0.25rem 0.65rem",
        borderRadius: "999px",
        fontSize: "0.75rem",
        fontWeight: "600",
    },
    answerBadge: {
        backgroundColor: "#dcfce7",
        color: "#166534",
        padding: "0.25rem 0.65rem",
        borderRadius: "999px",
        fontSize: "0.75rem",
        fontWeight: "600",
    },
    questionText: {
        margin: "0 0 0.75rem 0",
        fontSize: "1rem",
        color: "#111827",
    },
    optionList: {
        margin: 0,
        paddingLeft: "1rem",
        color: "#4b5563",
        display: "grid",
        gap: "0.35rem",
    },
    optionItem: {
        lineHeight: 1.5,
    },
    deleteButton: {
        backgroundColor: "#fee2e2",
        border: "none",
        borderRadius: "0.5rem",
        cursor: "pointer",
        fontSize: "1.1rem",
        padding: "0.55rem 0.7rem",
    },
    emptyState: {
        textAlign: "center",
        color: "#6b7280",
        fontStyle: "italic",
        padding: "2rem 0",
    },
};
