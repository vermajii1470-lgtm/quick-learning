import React, { useEffect, useMemo, useState } from "react";

const API_BASE = import.meta.env.VITE_API_URL
    ? `${import.meta.env.VITE_API_URL}/courses`
    : "/api/courses";

const sampleCourses = [
    {
        _id: "demo-course-1",
        title: "React for Beginners",
        description: "Build your first component-driven interface.",
        category: "Frontend",
        difficulty: "Beginner",
        status: "Active",
    },
    {
        _id: "demo-course-2",
        title: "Advanced Node.js",
        description: "Design scalable APIs and background jobs.",
        category: "Backend",
        difficulty: "Advanced",
        status: "Draft",
    },
    {
        _id: "demo-course-3",
        title: "UI/UX Design Masterclass",
        description: "Create polished flows and user-friendly layouts.",
        category: "Design",
        difficulty: "Intermediate",
        status: "Archived",
    },
];

const createEmptyForm = () => ({
    title: "",
    description: "",
    category: "Frontend",
    difficulty: "Beginner",
    status: "Draft",
});

const normalizeCourse = (course, index = 0) => ({
    _id: course._id || `local-course-${Date.now()}-${index}`,
    title: course.title || "Untitled Course",
    description: course.description || "No description added yet.",
    category: course.category || "General",
    difficulty: course.difficulty || "Beginner",
    status: course.status || "Draft",
});

export default function ManageCourses() {
    const [courses, setCourses] = useState(sampleCourses.map(normalizeCourse));
    const [form, setForm] = useState(createEmptyForm);
    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [usingFallbackData, setUsingFallbackData] = useState(false);
    const [message, setMessage] = useState("");

    const fetchCourses = async () => {
        setLoading(true);

        try {
            const response = await fetch(API_BASE);
            if (!response.ok) {
                throw new Error("Unable to fetch courses.");
            }

            const data = await response.json();
            setCourses(Array.isArray(data) ? data.map(normalizeCourse) : []);
            setUsingFallbackData(false);
            setMessage("");
        } catch (error) {
            setCourses(sampleCourses.map(normalizeCourse));
            setUsingFallbackData(true);
            setMessage("Backend unavailable. Showing demo course data.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCourses();
    }, []);

    const filteredCourses = useMemo(() => {
        const query = searchTerm.trim().toLowerCase();

        return courses.filter((course) => {
            const matchesStatus = statusFilter === "all" || course.status === statusFilter;
            const matchesSearch = [course.title, course.category, course.description, course.difficulty]
                .join(" ")
                .toLowerCase()
                .includes(query);

            return matchesStatus && matchesSearch;
        });
    }, [courses, searchTerm, statusFilter]);

    const stats = useMemo(() => ({
        total: courses.length,
        active: courses.filter((course) => course.status === "Active").length,
        draft: courses.filter((course) => course.status === "Draft").length,
        categories: new Set(courses.map((course) => course.category).filter(Boolean)).size,
    }), [courses]);

    const handleAddCourse = async (event) => {
        event.preventDefault();

        const payload = {
            title: form.title.trim(),
            description: form.description.trim(),
            category: form.category,
            difficulty: form.difficulty,
            status: form.status,
        };

        if (!payload.title) {
            setMessage("Please enter a course title.");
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
                const errorData = await response.json().catch(() => ({}));
                throw new Error(errorData.message || "Unable to create course.");
            }

            const createdCourse = normalizeCourse(await response.json());
            setCourses((current) => [createdCourse, ...current]);
            setUsingFallbackData(false);
            setMessage("Course added successfully.");
        } catch (error) {
            const localCourse = normalizeCourse({
                _id: `local-course-${Date.now()}`,
                ...payload,
            });

            setCourses((current) => [localCourse, ...current]);
            setUsingFallbackData(true);
            setMessage(error.message || "Backend unavailable, so the course was added locally.");
        } finally {
            setSubmitting(false);
            setForm(createEmptyForm());
        }
    };

    const handleDeleteCourse = async (courseId) => {
        const confirmed = window.confirm("Delete this course from the platform?");
        if (!confirmed) return;

        try {
            const response = await fetch(`${API_BASE}/${courseId}`, {
                method: "DELETE",
            });

            if (!response.ok) {
                throw new Error("Unable to delete course.");
            }

            setUsingFallbackData(false);
            setMessage("Course deleted successfully.");
        } catch (error) {
            setUsingFallbackData(true);
            setMessage("Course removed from the page. Start the backend to sync database changes.");
        } finally {
            setCourses((current) => current.filter((course) => course._id !== courseId));
        }
    };

    const handleToggleStatus = async (course) => {
        const nextStatus = course.status === "Active" ? "Draft" : "Active";

        try {
            const response = await fetch(`${API_BASE}/${course._id}/status`, {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ status: nextStatus }),
            });

            if (!response.ok) {
                throw new Error("Unable to update course status.");
            }

            const updatedCourse = normalizeCourse(await response.json());
            setCourses((current) =>
                current.map((item) => (item._id === course._id ? updatedCourse : item))
            );
            setUsingFallbackData(false);
            setMessage(`Course marked as ${nextStatus}.`);
        } catch (error) {
            setCourses((current) =>
                current.map((item) =>
                    item._id === course._id ? { ...item, status: nextStatus } : item
                )
            );
            setUsingFallbackData(true);
            setMessage(`Status changed locally to ${nextStatus}.`);
        }
    };

    return (
        <div style={styles.container}>
            <header style={styles.header}>
                <div>
                    <h1 style={styles.pageTitle}>Manage Courses</h1>
                    <p style={styles.subtitle}>Create, organize, and publish learning content for students.</p>
                </div>
                <button style={styles.refreshButton} onClick={fetchCourses} disabled={loading}>
                    {loading ? "Loading..." : "Refresh"}
                </button>
            </header>

            {(message || usingFallbackData) && (
                <div
                    style={{
                        ...styles.notice,
                        backgroundColor: usingFallbackData ? "#fff7ed" : "#27abccff",
                        borderColor: usingFallbackData ? "#fdba74" : "#67e8f9",
                        color: usingFallbackData ? "#9a3412" : "#c6b907ff",
                    }}
                >
                    {message || "Using synced course data."}
                </div>
            )}

            <section style={styles.statsGrid}>
                <div style={styles.statCard}>
                    <span style={styles.statLabel}>Total Courses</span>
                    <strong style={styles.statValue}>{stats.total}</strong>
                </div>
                <div style={styles.statCard}>
                    <span style={styles.statLabel}>Active</span>
                    <strong style={styles.statValue}>{stats.active}</strong>
                </div>
                <div style={styles.statCard}>
                    <span style={styles.statLabel}>Drafts</span>
                    <strong style={styles.statValue}>{stats.draft}</strong>
                </div>
                <div style={styles.statCard}>
                    <span style={styles.statLabel}>Categories</span>
                    <strong style={styles.statValue}>{stats.categories}</strong>
                </div>
            </section>

            <div style={styles.mainGrid}>
                <section style={styles.card}>
                    <h2 style={styles.cardTitle}>Add New Course</h2>
                    <form onSubmit={handleAddCourse} style={styles.form}>
                        <div style={styles.inputGroup}>
                            <label style={styles.label}>Course Title</label>
                            <input
                                style={styles.input}
                                placeholder="e.g. Intro to Python"
                                value={form.title}
                                onChange={(event) => setForm({ ...form, title: event.target.value })}
                            />
                        </div>

                        <div style={styles.inputGroup}>
                            <label style={styles.label}>Description</label>
                            <textarea
                                style={styles.textarea}
                                rows={4}
                                placeholder="Write a short overview of the course"
                                value={form.description}
                                onChange={(event) => setForm({ ...form, description: event.target.value })}
                            />
                        </div>

                        <div style={styles.inputGroup}>
                            <label style={styles.label}>Category</label>
                            <select
                                style={styles.select}
                                value={form.category}
                                onChange={(event) => setForm({ ...form, category: event.target.value })}
                            >
                                <option value="Frontend">Frontend Development</option>
                                <option value="Backend">Backend Development</option>
                                <option value="Design">UI/UX Design</option>
                                <option value="Marketing">Marketing</option>
                                <option value="Data Science">Data Science</option>
                            </select>
                        </div>

                        <div style={styles.inputGroup}>
                            <label style={styles.label}>Difficulty</label>
                            <select
                                style={styles.select}
                                value={form.difficulty}
                                onChange={(event) => setForm({ ...form, difficulty: event.target.value })}
                            >
                                <option value="Beginner">Beginner</option>
                                <option value="Intermediate">Intermediate</option>
                                <option value="Advanced">Advanced</option>
                            </select>
                        </div>

                        <div style={styles.inputGroup}>
                            <label style={styles.label}>Initial Status</label>
                            <select
                                style={styles.select}
                                value={form.status}
                                onChange={(event) => setForm({ ...form, status: event.target.value })}
                            >
                                <option value="Draft">Draft</option>
                                <option value="Active">Active</option>
                                <option value="Archived">Archived</option>
                            </select>
                        </div>

                        <button type="submit" style={styles.addButton} disabled={submitting}>
                            {submitting ? "Saving..." : "➕ Add Course"}
                        </button>
                    </form>
                </section>

                <section style={styles.card}>
                    <div style={styles.listHeader}>
                        <h2 style={styles.cardTitle}>Course Directory</h2>
                        <div style={styles.filterRow}>
                            <input
                                style={styles.searchInput}
                                placeholder="🔍 Search courses..."
                                value={searchTerm}
                                onChange={(event) => setSearchTerm(event.target.value)}
                            />
                            <select
                                style={styles.filterSelect}
                                value={statusFilter}
                                onChange={(event) => setStatusFilter(event.target.value)}
                            >
                                <option value="all">All Statuses</option>
                                <option value="Active">Active</option>
                                <option value="Draft">Draft</option>
                                <option value="Archived">Archived</option>
                            </select>
                        </div>
                    </div>

                    <div style={styles.courseList}>
                        {loading ? (
                            <p style={styles.emptyState}>Loading course data...</p>
                        ) : filteredCourses.length === 0 ? (
                            <p style={styles.emptyState}>No courses found.</p>
                        ) : (
                            filteredCourses.map((course) => (
                                <div key={course._id} style={styles.courseItem}>
                                    <div style={styles.courseInfo}>
                                        <h3 style={styles.courseTitle}>{course.title}</h3>
                                        <p style={styles.courseDescription}>{course.description}</p>
                                        <div style={styles.metaRow}>
                                            <span style={styles.courseCategory}>{course.category}</span>
                                            <span style={styles.courseDifficulty}>{course.difficulty}</span>
                                        </div>
                                    </div>

                                    <div style={styles.courseActions}>
                                        <button
                                            onClick={() => handleToggleStatus(course)}
                                            style={{
                                                ...styles.statusBadge,
                                                backgroundColor:
                                                    course.status === "Active"
                                                        ? "#d1fae5"
                                                        : course.status === "Archived"
                                                            ? "#fee2e2"
                                                            : "#f3f4f6",
                                                color:
                                                    course.status === "Active"
                                                        ? "#065f46"
                                                        : course.status === "Archived"
                                                            ? "#991b1b"
                                                            : "#4b5563",
                                            }}
                                        >
                                            {course.status}
                                        </button>
                                        <button
                                            onClick={() => handleDeleteCourse(course._id)}
                                            style={styles.deleteButton}
                                            title="Delete Course"
                                        >
                                            🗑️
                                        </button>
                                    </div>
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
        marginBottom: "1.5rem",
        flexWrap: "wrap",
    },
    pageTitle: {
        fontSize: "2rem",
        fontWeight: "bold",
        margin: "0 0 0.5rem 0",
        color: "#1f2937",
    },
    subtitle: {
        fontSize: "1rem",
        color: "#6b7280",
        margin: 0,
    },
    refreshButton: {
        padding: "0.75rem 1rem",
        backgroundColor: "#111827",
        color: "#fff",
        border: "none",
        borderRadius: "0.5rem",
        cursor: "pointer",
        fontWeight: "600",
    },
    notice: {
        border: "1px solid",
        borderRadius: "0.75rem",
        padding: "0.85rem 1rem",
        marginBottom: "1rem",
    },
    statsGrid: {
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
        gap: "1rem",
        marginBottom: "1.5rem",
    },
    statCard: {
        backgroundColor: "#fff",
        padding: "1rem",
        borderRadius: "0.75rem",
        boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
        display: "grid",
        gap: "0.35rem",
    },
    statLabel: {
        fontSize: "0.85rem",
        color: "#6b7280",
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
        fontSize: "0.875rem",
        fontWeight: "600",
        color: "#4b5563",
    },
    input: {
        padding: "0.75rem",
        borderRadius: "0.5rem",
        border: "1px solid #d1d5db",
        fontSize: "1rem",
        outline: "none",
    },
    textarea: {
        padding: "0.75rem",
        borderRadius: "0.5rem",
        border: "1px solid #d1d5db",
        fontSize: "1rem",
        outline: "none",
        resize: "vertical",
    },
    select: {
        padding: "0.75rem",
        borderRadius: "0.5rem",
        border: "1px solid #d1d5db",
        fontSize: "1rem",
        backgroundColor: "#fff",
    },
    addButton: {
        marginTop: "0.5rem",
        padding: "0.85rem",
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
    filterRow: {
        display: "flex",
        gap: "0.75rem",
        flexWrap: "wrap",
    },
    searchInput: {
        flex: 1,
        minWidth: "220px",
        padding: "0.7rem 0.9rem",
        borderRadius: "0.75rem",
        border: "1px solid #d1d5db",
    },
    filterSelect: {
        minWidth: "160px",
        padding: "0.7rem 0.9rem",
        borderRadius: "0.75rem",
        border: "1px solid #d1d5db",
        backgroundColor: "#fff",
    },
    courseList: {
        display: "flex",
        flexDirection: "column",
        gap: "1rem",
    },
    courseItem: {
        display: "flex",
        justifyContent: "space-between",
        gap: "1rem",
        alignItems: "flex-start",
        padding: "1rem",
        backgroundColor: "#f9fafb",
        borderRadius: "0.75rem",
        border: "1px solid #e5e7eb",
    },
    courseInfo: {
        display: "grid",
        gap: "0.4rem",
    },
    courseTitle: {
        margin: 0,
        fontSize: "1rem",
        fontWeight: "700",
        color: "#111827",
    },
    courseDescription: {
        margin: 0,
        color: "#4b5563",
        lineHeight: 1.5,
    },
    metaRow: {
        display: "flex",
        gap: "0.5rem",
        flexWrap: "wrap",
    },
    courseCategory: {
        fontSize: "0.75rem",
        color: "#6b7280",
        backgroundColor: "#e5e7eb",
        padding: "0.2rem 0.55rem",
        borderRadius: "999px",
    },
    courseDifficulty: {
        fontSize: "0.75rem",
        color: "#1d4ed8",
        backgroundColor: "#dbeafe",
        padding: "0.2rem 0.55rem",
        borderRadius: "999px",
    },
    courseActions: {
        display: "flex",
        alignItems: "center",
        gap: "0.75rem",
        flexShrink: 0,
    },
    statusBadge: {
        padding: "0.3rem 0.8rem",
        borderRadius: "999px",
        fontSize: "0.75rem",
        fontWeight: "600",
        border: "none",
        cursor: "pointer",
    },
    deleteButton: {
        background: "none",
        border: "none",
        cursor: "pointer",
        fontSize: "1.15rem",
    },
    emptyState: {
        textAlign: "center",
        color: "#6b7280",
        fontStyle: "italic",
        padding: "2rem 0",
    },
};