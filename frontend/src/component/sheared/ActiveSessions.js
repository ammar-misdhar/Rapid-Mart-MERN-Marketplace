import { useEffect, useState } from "react";
import { apiFetch } from "../../utils/api";
import { toast } from "react-toastify";

/**
 * Displays all active browser/device sessions for the logged-in user
 * and allows revoking individual devices or logging out all other devices.
 */
export default function ActiveSessions() {
    const [sessions, setSessions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [revokingId, setRevokingId] = useState(null);

    // Fetch active device sessions from MongoDB via backend
    const loadSessions = async () => {
        setLoading(true);
        try {
            const res = await apiFetch("/api/auth/sessions", { method: "GET" });
            if (res.ok) {
                const data = await res.json();
                setSessions(Array.isArray(data) ? data : []);
            } else {
                toast.error("Failed to load active sessions");
            }
        } catch (err) {
            console.error("Error loading active sessions:", err);
            toast.error("Error loading active sessions");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadSessions();
    }, []);

    // Revoke a single device session by ID
    const handleRevokeSession = async (sessionId) => {
        setRevokingId(sessionId);
        try {
            const res = await apiFetch(`/api/auth/sessions/${sessionId}`, { method: "DELETE" });
            if (res.ok) {
                toast.success("Device session revoked");
                setSessions((prev) => prev.filter((item) => item._id !== sessionId));
            } else {
                toast.error("Could not revoke device");
            }
        } catch (err) {
            console.error("Error revoking session:", err);
            toast.error("Server error");
        } finally {
            setRevokingId(null);
        }
    };

    // Revoke all other logged-in devices while keeping this device active
    const handleRevokeOtherDevices = async () => {
        setRevokingId("others");
        try {
            const res = await apiFetch("/api/auth/logout-others", { method: "POST" });
            if (res.ok) {
                toast.success("Logged out from all other devices");
                setSessions((prev) => prev.filter((item) => item.isCurrent));
            } else {
                toast.error("Could not log out other devices");
            }
        } catch (err) {
            console.error("Error logging out other devices:", err);
            toast.error("Server error");
        } finally {
            setRevokingId(null);
        }
    };

    const otherSessionsCount = sessions.filter((s) => !s.isCurrent).length;

    return (
        <div>
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
                <div>
                    <h4 className="mb-1">Active Sessions</h4>
                    <p className="text-muted small mb-0">
                        Manage devices currently signed in to your account.
                    </p>
                </div>

                {otherSessionsCount > 0 && (
                    <button
                        type="button"
                        className="btn btn-outline-danger btn-sm fw-semibold"
                        disabled={revokingId === "others"}
                        onClick={handleRevokeOtherDevices}
                    >
                        {revokingId === "others" ? "Logging out..." : "Log out all other devices"}
                    </button>
                )}
            </div>

            {loading ? (
                <div className="text-center py-4 text-muted">
                    <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                    Loading active devices...
                </div>
            ) : sessions.length === 0 ? (
                <div className="text-center py-4 text-muted">
                    No active sessions found.
                </div>
            ) : (
                <div className="d-flex flex-column gap-2">
                    {sessions.map((session) => (
                        <div
                            key={session._id}
                            className="border rounded-3 p-3 d-flex justify-content-between align-items-center gap-3 bg-light"
                        >
                            <div className="min-w-0">
                                <div className="d-flex align-items-center gap-2 flex-wrap">
                                    <span className="fw-semibold text-dark">
                                        {session.deviceInfo || "Unknown Device"}
                                    </span>
                                    {session.isCurrent && (
                                        <span className="badge bg-success-subtle text-success border border-success-subtle">
                                            This device
                                        </span>
                                    )}
                                </div>
                                <small className="text-muted d-block">
                                    Last active: {new Date(session.lastActiveAt).toLocaleString()}
                                </small>
                            </div>

                            {!session.isCurrent && (
                                <button
                                    type="button"
                                    className="btn btn-sm btn-outline-danger flex-shrink-0"
                                    disabled={revokingId === session._id}
                                    onClick={() => handleRevokeSession(session._id)}
                                >
                                    {revokingId === session._id ? "Revoking..." : "Revoke"}
                                </button>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
