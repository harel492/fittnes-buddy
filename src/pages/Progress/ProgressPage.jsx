import { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import { progressAPI, goalsAPI } from "../../services/apiClient";
import "./ProgressPage.css";

const ProgressPage = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });
  // const [activeTimeFilter, setActiveTimeFilter] = useState("week"); // For future filtering feature

  const [progressData, setProgressData] = useState([]);
  const [goals, setGoals] = useState([]);
  const [showAddForm, setShowAddForm] = useState(false);

  const [newProgress, setNewProgress] = useState({
    type: "weight",
    value: "",
    unit: "kg",
    notes: "",
    date: new Date().toISOString().split("T")[0],
  });

  const progressTypes = [
    { value: "weight", label: "Weight", icon: "fas fa-weight", unit: "kg" },
    {
      value: "body_fat",
      label: "Body Fat",
      icon: "fas fa-percentage",
      unit: "%",
    },
    {
      value: "muscle_mass",
      label: "Muscle Mass",
      icon: "fas fa-dumbbell",
      unit: "kg",
    },
    {
      value: "measurements",
      label: "Measurements",
      icon: "fas fa-ruler",
      unit: "cm",
    },
    {
      value: "endurance",
      label: "Endurance",
      icon: "fas fa-running",
      unit: "minutes",
    },
    {
      value: "strength",
      label: "Strength",
      icon: "fas fa-fist-raised",
      unit: "kg",
    },
    {
      value: "flexibility",
      label: "Flexibility",
      icon: "fas fa-child",
      unit: "seconds",
    },
  ];

  // Load data on component mount
  useEffect(() => {
    loadData();
  }, [user]);

  const loadData = async () => {
    try {
      setLoading(true);

      // Load progress data and goals in parallel
      const [progressResponse, goalsResponse] = await Promise.all([
        progressAPI.getProgress(),
        goalsAPI.getGoals(),
      ]);

      setProgressData(progressResponse.data.data || []);
      setGoals(goalsResponse.data.data || []);
    } catch (error) {
      console.error("Error loading data:", error);
      setMessage({
        type: "error",
        text: "Failed to load progress data",
      });
    } finally {
      setLoading(false);
    }
  };

  const showMessage = (type, text) => {
    setMessage({ type, text });
    setTimeout(() => {
      setMessage({ type: "", text: "" });
    }, 4000);
  };

  const handleAddProgress = async (e) => {
    e.preventDefault();

    if (!newProgress.value || !newProgress.type) {
      showMessage("error", "Please fill in all required fields");
      return;
    }

    try {
      setSaving(true);

      const progressEntry = {
        type: newProgress.type,
        value: parseFloat(newProgress.value),
        unit:
          progressTypes.find((t) => t.value === newProgress.type)?.unit ||
          newProgress.unit,
        notes: newProgress.notes.trim(),
        date: newProgress.date,
      };

      const response = await progressAPI.createProgress(progressEntry);

      // Add to local state
      setProgressData((prev) => [response.data.data, ...prev]);

      // Reset form
      setNewProgress({
        type: "weight",
        value: "",
        unit: "kg",
        notes: "",
        date: new Date().toISOString().split("T")[0],
      });

      setShowAddForm(false);
      showMessage("success", "Progress entry added successfully!");
    } catch (error) {
      console.error("Error adding progress:", error);
      showMessage(
        "error",
        error.response?.data?.error?.message || "Failed to add progress entry"
      );
    } finally {
      setSaving(false);
    }
  };

  const deleteProgress = async (progressId) => {
    if (
      !window.confirm("Are you sure you want to delete this progress entry?")
    ) {
      return;
    }

    try {
      await progressAPI.deleteProgress(progressId);
      setProgressData((prev) => prev.filter((p) => p._id !== progressId));
      showMessage("success", "Progress entry deleted successfully");
    } catch (error) {
      console.error("Error deleting progress:", error);
      showMessage("error", "Failed to delete progress entry");
    }
  };

  const getLatestValueByType = (type) => {
    const entries = progressData.filter((p) => p.type === type);
    if (entries.length === 0) return null;

    const latest = entries.reduce((latest, current) => {
      return new Date(current.date) > new Date(latest.date) ? current : latest;
    });

    return latest;
  };

  const getChangeByType = (type, days = 30) => {
    const entries = progressData
      .filter((p) => p.type === type)
      .sort((a, b) => new Date(a.date) - new Date(b.date));

    if (entries.length < 2) return null;

    const endDate = new Date();
    const startDate = new Date(endDate.getTime() - days * 24 * 60 * 60 * 1000);

    const recentEntries = entries.filter(
      (e) => new Date(e.date) >= startDate && new Date(e.date) <= endDate
    );

    if (recentEntries.length < 2) return null;

    const first = recentEntries[0];
    const last = recentEntries[recentEntries.length - 1];
    const change = last.value - first.value;
    const percentage = ((change / first.value) * 100).toFixed(1);

    return { change, percentage, isPositive: change >= 0 };
  };

  const overviewStats = [
    {
      icon: "fas fa-weight",
      type: "weight",
      label: "Current Weight",
      unit: "kg",
    },
    {
      icon: "fas fa-percentage",
      type: "body_fat",
      label: "Body Fat",
      unit: "%",
    },
    {
      icon: "fas fa-dumbbell",
      type: "muscle_mass",
      label: "Muscle Mass",
      unit: "kg",
    },
    {
      icon: "fas fa-running",
      type: "endurance",
      label: "Endurance",
      unit: "min",
    },
  ];

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const getProgressIcon = (type) => {
    return (
      progressTypes.find((t) => t.value === type)?.icon || "fas fa-chart-line"
    );
  };

  if (loading) {
    return (
      <div className="progress-page">
        <div className="container">
          <div className="loading-container">
            <div className="loading-spinner"></div>
            <p>Loading your progress...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="progress-page">
      <div className="container">
        <div className="progress-header">
          <h1 className="page-title fade-in">📊 Progress Tracking</h1>
          <p className="page-subtitle fade-in">
            Monitor your fitness journey and celebrate your achievements
          </p>
        </div>

        {message.text && (
          <div className={`message ${message.type}`}>
            <i
              className={`fas ${
                message.type === "success"
                  ? "fa-check-circle"
                  : "fa-exclamation-triangle"
              }`}
            ></i>
            {message.text}
          </div>
        )}

        {/* Overview Stats */}
        <div className="progress-overview">
          <h2 className="section-title">
            <i className="fas fa-chart-line"></i>
            Overview
          </h2>
          <div className="stats-grid">
            {overviewStats.map((stat) => {
              const latest = getLatestValueByType(stat.type);
              const change = getChangeByType(stat.type);

              return (
                <div key={stat.type} className="stat-card card">
                  <div className="stat-icon">
                    <i className={stat.icon}></i>
                  </div>
                  <div className="stat-info">
                    <h3>
                      {latest ? `${latest.value} ${stat.unit}` : "No data"}
                    </h3>
                    <p>{stat.label}</p>
                    {change && (
                      <div
                        className={`stat-change ${
                          change.isPositive ? "positive" : "negative"
                        }`}
                      >
                        <i
                          className={`fas ${
                            change.isPositive ? "fa-arrow-up" : "fa-arrow-down"
                          }`}
                        ></i>
                        {Math.abs(change.change).toFixed(1)} {stat.unit} (
                        {change.percentage}%)
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Add Progress Section */}
        <div className="add-progress-section">
          <div className="section-header">
            <h2 className="section-title">
              <i className="fas fa-plus"></i>
              Track Progress
            </h2>
            <button
              className="btn btn-primary"
              onClick={() => setShowAddForm(!showAddForm)}
            >
              <i className="fas fa-plus"></i>
              Add Entry
            </button>
          </div>

          {showAddForm && (
            <div className="add-form-container card fade-in">
              <form onSubmit={handleAddProgress} className="add-form">
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Progress Type *</label>
                    <select
                      className="form-control"
                      value={newProgress.type}
                      onChange={(e) => {
                        const selectedType = progressTypes.find(
                          (t) => t.value === e.target.value
                        );
                        setNewProgress({
                          ...newProgress,
                          type: e.target.value,
                          unit: selectedType?.unit || "kg",
                        });
                      }}
                    >
                      {progressTypes.map((type) => (
                        <option key={type.value} value={type.value}>
                          {type.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Value *</label>
                    <div className="input-group">
                      <input
                        type="number"
                        className="form-control"
                        value={newProgress.value}
                        onChange={(e) =>
                          setNewProgress({
                            ...newProgress,
                            value: e.target.value,
                          })
                        }
                        placeholder="Enter value"
                        step="0.1"
                        required
                      />
                      <span className="input-addon">
                        {
                          progressTypes.find(
                            (t) => t.value === newProgress.type
                          )?.unit
                        }
                      </span>
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Date *</label>
                    <input
                      type="date"
                      className="form-control"
                      value={newProgress.date}
                      onChange={(e) =>
                        setNewProgress({ ...newProgress, date: e.target.value })
                      }
                      max={new Date().toISOString().split("T")[0]}
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Notes (Optional)</label>
                  <textarea
                    className="form-control"
                    value={newProgress.notes}
                    onChange={(e) =>
                      setNewProgress({ ...newProgress, notes: e.target.value })
                    }
                    placeholder="Add any notes about this entry..."
                    rows="2"
                  />
                </div>

                <div className="form-actions">
                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={() => setShowAddForm(false)}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={saving}
                  >
                    <i
                      className={`fas ${
                        saving ? "fa-spinner fa-spin" : "fa-save"
                      }`}
                    ></i>
                    {saving ? "Saving..." : "Add Entry"}
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>

        {/* Progress History */}
        <div className="progress-history">
          <h2 className="section-title">
            <i className="fas fa-history"></i>
            Progress History
          </h2>

          {progressData.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">
                <i className="fas fa-chart-line"></i>
              </div>
              <h3>No Progress Data Yet</h3>
              <p>Start tracking your progress by adding your first entry!</p>
              <button
                className="btn btn-primary"
                onClick={() => setShowAddForm(true)}
              >
                <i className="fas fa-plus"></i>
                Add First Entry
              </button>
            </div>
          ) : (
            <div className="progress-timeline">
              {progressData
                .sort((a, b) => new Date(b.date) - new Date(a.date))
                .map((entry) => (
                  <div key={entry._id} className="timeline-item card">
                    <div className="timeline-icon">
                      <i className={getProgressIcon(entry.type)}></i>
                    </div>
                    <div className="timeline-content">
                      <div className="timeline-header">
                        <h4 className="timeline-title">
                          {progressTypes.find((t) => t.value === entry.type)
                            ?.label || entry.type}
                        </h4>
                        <div className="timeline-actions">
                          <span className="timeline-date">
                            {formatDate(entry.date)}
                          </span>
                          <button
                            className="btn btn-danger btn-sm"
                            onClick={() => deleteProgress(entry._id)}
                            title="Delete entry"
                          >
                            <i className="fas fa-trash"></i>
                          </button>
                        </div>
                      </div>
                      <div className="timeline-value">
                        <span className="value">
                          {entry.value} {entry.unit}
                        </span>
                        {entry.notes && <p className="notes">{entry.notes}</p>}
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          )}
        </div>

        {/* Current Goals Summary */}
        {goals.length > 0 && (
          <div className="goals-summary">
            <h2 className="section-title">
              <i className="fas fa-target"></i>
              Active Goals
            </h2>
            <div className="goals-grid">
              {goals
                .filter((goal) => goal && goal.status === "active")
                .slice(0, 3)
                .map((goal) => (
                  <div key={goal._id} className="goal-summary-card card">
                    <div className="goal-info">
                      <h4>{goal.title}</h4>
                      <div className="goal-progress">
                        <div className="progress-bar">
                          <div
                            className="progress-fill"
                            style={{
                              width: `${Math.min(
                                (goal.current / goal.target) * 100,
                                100
                              )}%`,
                            }}
                          ></div>
                        </div>
                        <span className="progress-text">
                          {goal.current || 0} / {goal.target} {goal.unit}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
            </div>
            {goals.filter((goal) => goal && goal.status === "active").length >
              3 && (
              <div className="goals-link">
                <p>
                  <i className="fas fa-info-circle"></i>
                  View all your goals on the <a href="/goals">Goals page</a>
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ProgressPage;
