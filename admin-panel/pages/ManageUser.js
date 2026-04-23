import React, { useEffect, useMemo, useState } from "react";

const API_BASE = import.meta.env.VITE_API_URL
    ? `${import.meta.env.VITE_API_URL}/users`
    : "/api/users";

const sampleUsers = [
    {
        _id: "demo-1",
        name: "Aarav Sharma",
        email: "aarav.sharma@example.com",
        role: "Student",
        status: "Active",
        progress: 82,
        joinedAt: "2026-03-10T09:30:00.000Z",
    },
    {
        _id: "demo-2",
        name: "Priya Nair",
        email: "priya.nair@example.com",
        role: "Admin",
        status: "Active",
        progress: 100,
        joinedAt: "2026-02-21T13:15:00.000Z",
    },
    {
        _id: "demo-3",
        name: "Rahul Verma",
        email: "rahul.verma@example.com",
        role: "Student",
        status: "Inactive",
        progress: 46,
        joinedAt: "2026-01-18T16:45:00.000Z",
    },
];

const createEmptyForm = () => ({
    name: "",
    email: "",
    password: "",
    role: "Student",
});

const normalizeUser = (user, index = 0) => ({
    _id: user._id || `local-${Date.now()}-${index}`,
    name: user.name || "Unnamed User",
    email: user.email || "no-email@example.com",
    role: user.role || "Student",
    status: user.status || "Active",
    progress: typeof user.progress === "number" ? user.progress : 0,
    joinedAt: user.joinedAt || user.createdAt || new Date().toISOString(),
});

const formatDate = (value) => {
    try {
        return new Date(value).toLocaleDateString();
    } catch {
        return "N/A";
    }
};

export default function ManageUser() {
    const [users, setUsers] = useState(sampleUsers);
    const [form, setForm] = useState(createEmptyForm);
    const [searchTerm, setSearchTerm] = useState("");
    const [roleFilter, setRoleFilter] = useState("all");
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [message, setMessage] = useState("");
    const [usingFallbackData, setUsingFallbackData] = useState(false);

    const fetchUsers = async () => {
        setLoading(true);

        try {
            const response = await fetch(API_BASE);
            if (!response.ok) {
                throw new Error("Unable to fetch users.");
            }

            const data = await response.json();
            setUsers(Array.isArray(data) ? data.map(normalizeUser) : []);
            setUsingFallbackData(false);
            setMessage("");
        } catch (error) {
            setUsers(sampleUsers.map(normalizeUser));
            setUsingFallbackData(true);
            setMessage("Backend unavailable. Showing demo user data.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    const filteredUsers = useMemo(() => {
        const query = searchTerm.trim().toLowerCase();

        return users.filter((user) => {
            const matchesRole = roleFilter === "all" || user.role === roleFilter;
            const matchesSearch = [user.name, user.email, user.role, user.status]
                .join(" ")
                .toLowerCase()
                .includes(query);

            return matchesRole && matchesSearch;
        });
    }, [users, searchTerm, roleFilter]);

    const stats = useMemo(() => {
        return {
            total: users.length,
            active: users.filter((user) => user.status === "Active").length,
            students: users.filter((user) => user.role === "Student").length,
            admins: users.filter((user) => user.role === "Admin").length,
        };
    }, [users]);

    const handleAddUser = async (event) => {
        event.preventDefault();

        const payload = {
            name: form.name.trim(),
            email: form.email.trim(),
            password: form.password.trim(),
            role: form.role,
        };

        if (!payload.name || !payload.email || !payload.password) {
            setMessage("Please complete all required user fields.");
            return;
        }

        setSubmitting(true);
        setMessage("");

        try {
            const response = await fetch(`${API_BASE}/register`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(payload),
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(errorData.message || "Unable to create user.");
            }

            const createdUser = normalizeUser(await response.json());
            setUsers((current) => [createdUser, ...current]);
            setUsingFallbackData(false);
            setMessage("User added successfully.");
        } catch (error) {
            const localUser = normalizeUser({
                _id: `local-${Date.now()}`,
                ...payload,
                status: "Active",
                progress: 0,
                joinedAt: new Date().toISOString(),
            });

            setUsers((current) => [localUser, ...current]);
            setUsingFallbackData(true);
            setMessage(error.message || "Backend unavailable, so the user was added locally.");
        } finally {
            setSubmitting(false);
            setForm(createEmptyForm());
        }
    };

    const handleDeleteUser = async (userId) => {
        const confirmed = window.confirm("Delete this user from the platform?");
        if (!confirmed) return;

        try {
            const response = await fetch(`${API_BASE}/${userId}`, {
                method: "DELETE",
            });

            if (!response.ok) {
                throw new Error("Unable to delete user.");
            }

            setMessage("User deleted successfully.");
            setUsingFallbackData(false);
        } catch (error) {
            setUsingFallbackData(true);
            setMessage("User removed from this page. Start the backend to sync database changes.");
        } finally {
            setUsers((current) => current.filter((user) => user._id !== userId));
        }
    };

    const handleToggleStatus = async (targetUser) => {
        const nextStatus = targetUser.status === "Active" ? "Inactive" : "Active";

        try {
            const response = await fetch(`${API_BASE}/${targetUser._id}/status`, {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({ status: nextStatus }),
            });

            if (!response.ok) {
                throw new Error("Unable to update user status.");
            }

            const updatedUser = normalizeUser(await response.json());
            setUsers((current) =>
                current.map((user) => (user._id === targetUser._id ? updatedUser : user))
            );
            setUsingFallbackData(false);
            setMessage(`User marked as ${nextStatus}.`);
        } catch (error) {
            setUsers((current) =>
                current.map((user) =>
                    user._id === targetUser._id ? { ...user, status: nextStatus } : user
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
                    <h1 style={styles.pageTitle}>Manage Users</h1>
                    <p style={styles.subtitle}>Add students, monitor activity, and control platform access.</p>
                </div>
                <button style={styles.refreshButton} onClick={fetchUsers} disabled={loading}>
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
                    {message || "Using synced user data."}
                </div>
            )}

            <section style={styles.statsGrid}>
                <div style={styles.statCard}>
                    <span style={styles.statLabel}>Total Users</span>
                    <strong style={styles.statValue}>{stats.total}</strong>
                </div>
                <div style={styles.statCard}>
                    <span style={styles.statLabel}>Active Users</span>
                    <strong style={styles.statValue}>{stats.active}</strong>
                </div>
                <div style={styles.statCard}>
                    <span style={styles.statLabel}>Students</span>
                    <strong style={styles.statValue}>{stats.students}</strong>
                </div>
                <div style={styles.statCard}>
                    <span style={styles.statLabel}>Admins</span>
                    <strong style={styles.statValue}>{stats.admins}</strong>
                </div>
            </section>

            <div style={styles.mainGrid}>
                <section style={styles.card}>
                    <h2 style={styles.cardTitle}>Add New User</h2>
                    <form onSubmit={handleAddUser} style={styles.form}>
                        <div style={styles.inputGroup}>
                            <label style={styles.label}>Full Name</label>
                            <input
                                style={styles.input}
                                placeholder="e.g. Neha Gupta"
                                value={form.name}
                                onChange={(event) => setForm({ ...form, name: event.target.value })}
                            />
                        </div>

                        <div style={styles.inputGroup}>
                            <label style={styles.label}>Email</label>
                            <input
                                style={styles.input}
                                type="email"
                                placeholder="e.g. neha@example.com"
                                value={form.email}
                                onChange={(event) => setForm({ ...form, email: event.target.value })}
                            />
                        </div>

                        <div style={styles.inputGroup}>
                            <label style={styles.label}>Password</label>
                            <input
                                style={styles.input}
                                type="password"
                                placeholder="Enter a temporary password"
                                value={form.password}
                                onChange={(event) => setForm({ ...form, password: event.target.value })}
                            />
                        </div>

                        <div style={styles.inputGroup}>
                            <label style={styles.label}>Role</label>
                            <select
                                style={styles.select}
                                value={form.role}
                                onChange={(event) => setForm({ ...form, role: event.target.value })}
                            >
                                <option value="Student">Student</option>
                                <option value="Admin">Admin</option>
                                <option value="Instructor">Instructor</option>
                            </select>
                        </div>

                        <button type="submit" style={styles.addButton} disabled={submitting}>
                            {submitting ? "Saving..." : "➕ Add User"}
                        </button>
                    </form>
                </section>

                <section style={styles.card}>
                    <div style={styles.listHeader}>
                        <h2 style={styles.cardTitle}>User Directory</h2>
                        <div style={styles.filtersRow}>
                            <input
                                style={styles.searchInput}
                                placeholder="🔍 Search users..."
                                value={searchTerm}
                                onChange={(event) => setSearchTerm(event.target.value)}
                            />
                            <select
                                style={styles.filterSelect}
                                value={roleFilter}
                                onChange={(event) => setRoleFilter(event.target.value)}
                            >
                                <option value="all">All Roles</option>
                                <option value="Student">Student</option>
                                <option value="Admin">Admin</option>
                                <option value="Instructor">Instructor</option>
                            </select>
                        </div>
                    </div>

                    <div style={styles.userList}>
                        {loading ? (
                            <p style={styles.emptyState}>Loading user data...</p>
                        ) : filteredUsers.length === 0 ? (
                            <p style={styles.emptyState}>No users match your search.</p>
                        ) : (
                            filteredUsers.map((user) => (
                                <div key={user._id} style={styles.userItem}>
                                    <div style={styles.userMain}>
                                        <div style={styles.avatar}>{user.name.charAt(0).toUpperCase()}</div>
                                        <div style={styles.userInfo}>
                                            <div style={styles.userHeaderRow}>
                                                <h3 style={styles.userName}>{user.name}</h3>
                                                <span style={styles.roleBadge}>{user.role}</span>
                                            </div>
                                            <p style={styles.userMeta}>{user.email}</p>
                                            <p style={styles.userMeta}>Joined: {formatDate(user.joinedAt)}</p>
                                            <div style={styles.progressRow}>
                                                <span style={styles.progressLabel}>Learning Progress</span>
                                                <span style={styles.progressPercent}>{user.progress}%</span>
                                            </div>
                                            <div style={styles.progressTrack}>
                                                <div style={{ ...styles.progressFill, width: `${user.progress}%` }} />
                                            </div>
                                        </div>
                                    </div>

                                    <div style={styles.userActions}>
                                        <button
                                            onClick={() => handleToggleStatus(user)}
                                            style={{
                                                ...styles.statusButton,
                                                backgroundColor: user.status === "Active" ? "#dcfce7" : "#f3f4f6",
                                                color: user.status === "Active" ? "#166534" : "#4b5563",
                                            }}
                                        >
                                            {user.status}
                                        </button>
                                        <button
                                            onClick={() => handleDeleteUser(user._id)}
                                            style={styles.deleteButton}
                                            title="Delete user"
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
        borderRadius: "0.75rem",
        padding: "1rem 1.2rem",
        boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
        display: "flex",
        flexDirection: "column",
        gap: "0.35rem",
    },
    statLabel: {
        fontSize: "0.85rem",
        color: "#6b7280",
        textTransform: "uppercase",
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
        gap: "0.45rem",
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
    select: {
        padding: "0.75rem",
        borderRadius: "0.5rem",
        border: "1px solid #d1d5db",
        fontSize: "1rem",
        outline: "none",
        backgroundColor: "#fff",
    },
    addButton: {
        marginTop: "0.3rem",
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
        justifyContent: "space-between",
        alignItems: "center",
        gap: "1rem",
        flexWrap: "wrap",
        marginBottom: "1rem",
    },
    filtersRow: {
        display: "flex",
        gap: "0.75rem",
        flexWrap: "wrap",
        width: "100%",
        maxWidth: "420px",
    },
    searchInput: {
        flex: 1,
        minWidth: "180px",
        padding: "0.6rem 0.9rem",
        borderRadius: "999px",
        border: "1px solid #d1d5db",
        outline: "none",
    },
    filterSelect: {
        padding: "0.6rem 0.9rem",
        borderRadius: "999px",
        border: "1px solid #d1d5db",
        backgroundColor: "#fff",
        outline: "none",
    },
    userList: {
        display: "flex",
        flexDirection: "column",
        gap: "1rem",
    },
    userItem: {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "flex-start",
        gap: "1rem",
        padding: "1rem",
        borderRadius: "0.75rem",
        border: "1px solid #e5e7eb",
        backgroundColor: "#f9fafb",
        flexWrap: "wrap",
    },
    userMain: {
        display: "flex",
        gap: "0.9rem",
        flex: 1,
        minWidth: "240px",
    },
    avatar: {
        width: "44px",
        height: "44px",
        borderRadius: "50%",
        backgroundColor: "#4f46e5",
        color: "#fff",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontWeight: "700",
        fontSize: "1rem",
        flexShrink: 0,
    },
    userInfo: {
        flex: 1,
    },
    userHeaderRow: {
        display: "flex",
        alignItems: "center",
        gap: "0.5rem",
        flexWrap: "wrap",
        marginBottom: "0.35rem",
    },
    userName: {
        margin: 0,
        fontSize: "1rem",
        fontWeight: "700",
        color: "#111827",
    },
    roleBadge: {
        backgroundColor: "#e0e7ff",
        color: "#3730a3",
        padding: "0.2rem 0.55rem",
        borderRadius: "999px",
        fontSize: "0.75rem",
        fontWeight: "600",
    },
    userMeta: {
        margin: "0 0 0.25rem 0",
        color: "#6b7280",
        fontSize: "0.9rem",
    },
    progressRow: {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        marginTop: "0.6rem",
        fontSize: "0.8rem",
        color: "#4b5563",
    },
    progressLabel: {
        fontWeight: "600",
    },
    progressPercent: {
        fontWeight: "700",
    },
    progressTrack: {
        height: "8px",
        width: "100%",
        borderRadius: "999px",
        backgroundColor: "#e5e7eb",
        marginTop: "0.35rem",
        overflow: "hidden",
    },
    progressFill: {
        height: "100%",
        borderRadius: "999px",
        background: "linear-gradient(90deg, #4f46e5, #06b6d4)",
    },
    userActions: {
        display: "flex",
        alignItems: "center",
        gap: "0.6rem",
    },
    statusButton: {
        border: "none",
        borderRadius: "999px",
        padding: "0.45rem 0.8rem",
        fontWeight: "600",
        cursor: "pointer",
    },
    deleteButton: {
        background: "none",
        border: "none",
        fontSize: "1.2rem",
        cursor: "pointer",
        opacity: 0.7,
    },
    emptyState: {
        textAlign: "center",
        color: "#6b7280",
        fontStyle: "italic",
        padding: "2rem 0",
    },
};
