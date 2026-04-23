import React, { useEffect, useState } from "react";

const API_ROOT = import.meta.env.VITE_API_URL || "/api";

const fallbackStats = {
  users: 0,
  courses: 0,
  quizzes: 0,
  activeUsers: 0,
  draftCourses: 0,
};

export default function AdminDashboard() {
  const [stats, setStats] = useState(fallbackStats);
  const [loading, setLoading] = useState(true);
  const [usingFallbackData, setUsingFallbackData] = useState(false);
  const [message, setMessage] = useState("");
  const [lastUpdated, setLastUpdated] = useState("");

  const loadStats = async () => {
    setLoading(true);

    try {
      const [usersResponse, coursesResponse, quizzesResponse] = await Promise.all([
        fetch(`${API_ROOT}/users`),
        fetch(`${API_ROOT}/courses`),
        fetch(`${API_ROOT}/quiz`),
      ]);

      if (!usersResponse.ok || !coursesResponse.ok || !quizzesResponse.ok) {
        throw new Error("Unable to load one or more admin endpoints.");
      }

      const [users, courses, quizzes] = await Promise.all([
        usersResponse.json(),
        coursesResponse.json(),
        quizzesResponse.json(),
      ]);

      const safeUsers = Array.isArray(users) ? users : [];
      const safeCourses = Array.isArray(courses) ? courses : [];
      const safeQuizzes = Array.isArray(quizzes) ? quizzes : [];

      setStats({
        users: safeUsers.length,
        courses: safeCourses.length,
        quizzes: safeQuizzes.length,
        activeUsers: safeUsers.filter((user) => user.status === "Active").length,
        draftCourses: safeCourses.filter((course) => course.status === "Draft").length,
      });
      setUsingFallbackData(false);
      setMessage("");
    } catch (error) {
      setStats(fallbackStats);
      setUsingFallbackData(true);
      setMessage("Backend data is unavailable. Start the server to see live admin metrics.");
    } finally {
      setLoading(false);
      setLastUpdated(new Date().toLocaleTimeString());
    }
  };

  useEffect(() => {
    loadStats();
  }, []);

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <div>
          <h1 style={styles.title}>Admin Dashboard</h1>
          <p style={styles.subtitle}>Monitor users, courses, and quizzes from your live QuickLearn data.</p>
        </div>
        <button onClick={loadStats} style={styles.refreshButton} disabled={loading}>
          {loading ? "Refreshing..." : "Refresh Data"}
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
          {message || `Last synced at ${lastUpdated}`}
        </div>
      )}

      <section style={styles.statsGrid}>
        <StatCard title="Total Users" value={loading ? "..." : stats.users} icon="👥" color="#4f46e5" />
        <StatCard title="Active Users" value={loading ? "..." : stats.activeUsers} icon="🟢" color="#10b981" />
        <StatCard title="Total Courses" value={loading ? "..." : stats.courses} icon="📚" color="#f59e0b" />
        <StatCard title="Draft Courses" value={loading ? "..." : stats.draftCourses} icon="🗂️" color="#0ea5e9" />
        <StatCard title="Total Quizzes" value={loading ? "..." : stats.quizzes} icon="📝" color="#8b5cf6" />
      </section>

      <div style={styles.bottomGrid}>
        <section style={styles.card}>
          <h2 style={styles.cardTitle}>Quick Admin Checklist</h2>
          <ul style={styles.list}>
            <li style={styles.listItem}>✅ Review new registrations in the user management page.</li>
            <li style={styles.listItem}>✅ Publish draft courses when content is ready.</li>
            <li style={styles.listItem}>✅ Keep quizzes updated for every active course.</li>
            <li style={styles.listItem}>✅ Refresh this dashboard after backend or database updates.</li>
          </ul>
        </section>

        <section style={styles.card}>
          <h2 style={styles.cardTitle}>System Status</h2>
          <div style={styles.activityList}>
            <p style={styles.activityItem}>Backend source: <strong>{usingFallbackData ? "Demo mode" : "Live API"}</strong></p>
            <p style={styles.activityItem}>Last updated: <strong>{lastUpdated || "Waiting..."}</strong></p>
            <p style={styles.activityItem}>Best next step: <strong>Add courses, quizzes, and users to populate the platform.</strong></p>
          </div>
        </section>
      </div>
    </div>
  );
}

function StatCard({ title, value, icon, color }) {
  return (
    <div style={{ ...styles.statCard, borderTop: `4px solid ${color}` }}>
      <div style={styles.statHeader}>
        <span style={styles.statTitle}>{title}</span>
        <span style={{ fontSize: "1.5rem" }}>{icon}</span>
      </div>
      <div style={styles.statValue}>{value}</div>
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
    marginBottom: "1.5rem",
    gap: "1rem",
    flexWrap: "wrap",
  },
  title: {
    fontSize: "2rem",
    fontWeight: "bold",
    margin: 0,
    color: "#1f2937",
  },
  subtitle: {
    margin: "0.5rem 0 0",
    color: "#6b7280",
  },
  refreshButton: {
    padding: "0.65rem 1rem",
    backgroundColor: "#4f46e5",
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
    gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
    gap: "1rem",
    marginBottom: "2rem",
  },
  statCard: {
    backgroundColor: "#fff",
    padding: "1.25rem",
    borderRadius: "0.75rem",
    boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
    display: "flex",
    flexDirection: "column",
  },
  statHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "0.85rem",
  },
  statTitle: {
    fontSize: "0.875rem",
    color: "#6b7280",
    fontWeight: "600",
    textTransform: "uppercase",
  },
  statValue: {
    fontSize: "2rem",
    fontWeight: "bold",
    color: "#111827",
  },
  bottomGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
    gap: "1.5rem",
  },
  card: {
    backgroundColor: "#fff",
    padding: "1.5rem",
    borderRadius: "0.75rem",
    boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
  },
  cardTitle: {
    fontSize: "1.2rem",
    fontWeight: "bold",
    marginBottom: "1rem",
    color: "#374151",
  },
  list: {
    listStyleType: "none",
    padding: 0,
    margin: 0,
  },
  listItem: {
    marginBottom: "0.75rem",
    fontSize: "0.98rem",
    color: "#4b5563",
    lineHeight: "1.5",
  },
  activityList: {
    display: "flex",
    flexDirection: "column",
    gap: "0.75rem",
  },
  activityItem: {
    margin: 0,
    padding: "0.75rem",
    backgroundColor: "#f3f4f6",
    borderRadius: "0.5rem",
    fontSize: "0.9rem",
    color: "#374151",
  },
};