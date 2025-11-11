import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api";
import AdminPanel from "../components/AdminPanel";

function Dashboard() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionMessage, setActionMessage] = useState(null);
  const accountInfoRef = useRef(null);
  const adminPanelRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await API.get("/auth/me");
        const userData = res.data.user;
        setUser(userData);
        if (userData?.name) {
          localStorage.setItem("name", userData.name);
        }
      } catch (error) {
        console.error("Error fetching user:", error);
        navigate("/login");
      } finally {
        setLoading(false);
      }
    };
    fetchUser();
  }, [navigate]);

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading dashboard...</p>
      </div>
    );
  }

  const handleAction = (type) => {
    if (!user) return;

    const actions = {
      profile: {
        title: "Review your details",
        description: "Your account information card is highlighted below. Reach out to an admin if anything needs to be updated.",
        hint: "Tip: keeping your email current ensures you receive security alerts.",
        focus: () => accountInfoRef.current?.scrollIntoView({ behavior: "smooth", block: "center" }),
      },
      security: {
        title: "Security check",
        description: "Refresh your password regularly. Log out, then choose ‘Forgot password?’ on the login page to start a reset.",
        ctaLabel: "Go to login",
        ctaAction: () => navigate("/login"),
      },
      activity: {
        title: "Activity overview",
        description:
          user.role === "admin"
            ? "Open the user management table below to review the latest registrations and roles."
            : "Activity tracking is coming soon. For now, keep an eye on your email for sign-in notifications.",
        focus: () => {
          if (user.role === "admin") {
            adminPanelRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
          }
        },
      },
    };

    const selected = actions[type];
    if (!selected) return;
    selected.focus?.();
    setActionMessage({
      title: selected.title,
      description: selected.description,
      hint: selected.hint,
      ctaLabel: selected.ctaLabel,
      ctaAction: selected.ctaAction,
    });
  };

  return (
    <div className="dashboard-container">
      <main className="dashboard-main">
        <div className="dashboard-grid">
          <section className="dashboard-column">
            <div className="welcome-section">
              <h2>Welcome back!</h2>
              {user ? (
                <p>Welcome, <strong>{user.name}</strong> 👋</p>
              ) : (
                <p>You are successfully logged in to your account.</p>
              )}
            </div>

            <div className="user-info-card" ref={accountInfoRef}>
              <h3>Account Information</h3>
              <div className="info-grid">
                <div className="info-item">
                  <label>Name</label>
                  <span>{user?.name}</span>
                </div>
                <div className="info-item">
                  <label>Email</label>
                  <span>{user?.email}</span>
                </div>
                <div className="info-item">
                  <label>User ID</label>
                  <span className="user-id">{user?.id}</span>
                </div>
                <div className="info-item">
                  <label>Role</label>
                  <span className={`role-badge ${user?.role || 'user'}`}>
                    {user?.role ? user.role.charAt(0).toUpperCase() + user.role.slice(1) : 'User'}
                  </span>
                </div>
              </div>
            </div>
          </section>

          <section className="dashboard-column dashboard-column--right">
            {user?.role === 'admin' && (
              <div ref={adminPanelRef}>
                <AdminPanel />
              </div>
            )}

            <div className="quick-actions">
              <h3>Quick Actions</h3>
              <div className="quick-actions-grid">
                <button type="button" className="action-tile" onClick={() => handleAction("profile")}>
                  <span>Update Profile</span>
                  <small>Keep your account details current</small>
                </button>
                <button type="button" className="action-tile" onClick={() => handleAction("security")}>
                  <span>Security Check</span>
                  <small>Review password and MFA settings</small>
                </button>
                <button type="button" className="action-tile" onClick={() => handleAction("activity")}>
                  <span>Activity Log</span>
                  <small>See recent sign-ins and updates</small>
                </button>
              </div>
              {actionMessage && (
                <div className="action-feedback" role="status" aria-live="polite">
                  <div className="action-feedback-text">
                    <h4>{actionMessage.title}</h4>
                    <p>{actionMessage.description}</p>
                    {actionMessage.hint && <span className="action-feedback-hint">{actionMessage.hint}</span>}
                  </div>
                  <div className="action-feedback-actions">
                    {actionMessage.ctaLabel && (
                      <button
                        type="button"
                        className="action-feedback-button"
                        onClick={() => {
                          actionMessage.ctaAction?.();
                          setActionMessage(null);
                        }}
                      >
                        {actionMessage.ctaLabel}
                      </button>
                    )}
                    <button
                      type="button"
                      className="action-feedback-dismiss"
                      onClick={() => setActionMessage(null)}
                      aria-label="Dismiss notification"
                    >
                      Close
                    </button>
                  </div>
                </div>
              )}
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}

export default Dashboard;
