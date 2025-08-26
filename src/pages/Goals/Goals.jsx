import { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import { goalsAPI } from "../../services/apiClient";
import "./Goals.css";

const GoalsPage = () => {
  const { user } = useAuth();
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });

  const [newGoal, setNewGoal] = useState({
    title: "",
    category: "Weight Loss",
    target: "",
    unit: "kg",
    deadline: "",
    description: "",
  });

  const categories = [
    { value: "Weight Loss", icon: "fas fa-weight", color: "#e74c3c" },
    { value: "Muscle Building", icon: "fas fa-dumbbell", color: "#3498db" },
    { value: "Cardio", icon: "fas fa-running", color: "#e67e22" },
    { value: "Health", icon: "fas fa-heart", color: "#e91e63" },
    { value: "Flexibility", icon: "fas fa-child", color: "#9b59b6" },
    { value: "Nutrition", icon: "fas fa-apple-alt", color: "#4caf50" },
  ];

  const units = [
    { value: "kg", label: "Kilograms" },
    { value: "lbs", label: "Pounds" },
    { value: "days", label: "Days" },
    { value: "reps", label: "Repetitions" },
    { value: "minutes", label: "Minutes" },
    { value: "hours", label: "Hours" },
    { value: "km", label: "Kilometers" },
    { value: "miles", label: "Miles" },
    { value: "sessions", label: "Sessions" },
  ];

  // Load goals on component mount
  useEffect(() => {
    loadGoals();
  }, [user]);

  const loadGoals = async () => {
    try {
      setLoading(true);
      const response = await goalsAPI.getGoals();
      setGoals(response.data.data || []);
    } catch (error) {
      console.error("Error loading goals:", error);
      setMessage({
        type: "error",
        text: "Failed to load goals. Please try again.",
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

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!newGoal.title.trim() || !newGoal.target || !newGoal.deadline) {
      showMessage("error", "Please fill in all required fields");
      return;
    }

    try {
      setSaving(true);

      const goalData = {
        title: newGoal.title.trim(),
        category: newGoal.category,
        target: parseInt(newGoal.target),
        unit: newGoal.unit,
        deadline: newGoal.deadline,
        description: newGoal.description.trim(),
      };

      const response = await goalsAPI.createGoal(goalData);

      // Add the new goal to the list
      setGoals((prev) => [response.data.data, ...prev]);

      // Reset form
      setNewGoal({
        title: "",
        category: "Weight Loss",
        target: "",
        unit: "kg",
        deadline: "",
        description: "",
      });

      setShowForm(false);
      showMessage("success", "Goal created successfully!");
    } catch (error) {
      console.error("Error creating goal:", error);
      showMessage(
        "error",
        error.response?.data?.error?.message || "Failed to create goal"
      );
    } finally {
      setSaving(false);
    }
  };

  const updateProgress = async (goalId, newProgress) => {
    try {
      const goal = goals.find((g) => g._id === goalId);
      if (!goal) return;

      const progressData = {
        current: Math.min(newProgress, goal.target),
      };

      await goalsAPI.updateProgress(goalId, progressData);

      // Update local state
      setGoals((prevGoals) =>
        prevGoals.map((g) =>
          g._id === goalId
            ? {
                ...g,
                current: progressData.progress,
                status:
                  progressData.progress >= g.target ? "completed" : "active",
              }
            : g
        )
      );

      if (progressData.progress >= goal.target) {
        showMessage(
          "success",
          `🎉 Congratulations! You completed "${goal.title}"!`
        );
      }
    } catch (error) {
      console.error("Error updating progress:", error);
      showMessage("error", "Failed to update progress");
    }
  };

  const deleteGoal = async (goalId) => {
    if (!window.confirm("Are you sure you want to delete this goal?")) {
      return;
    }

    try {
      await goalsAPI.deleteGoal(goalId);
      setGoals((prevGoals) => prevGoals.filter((goal) => goal._id !== goalId));
      showMessage("success", "Goal deleted successfully");
    } catch (error) {
      console.error("Error deleting goal:", error);
      showMessage("error", "Failed to delete goal");
    }
  };

  const getProgressPercentage = (current, target) => {
    if (!target || target === 0) return 0;
    return Math.min((current / target) * 100, 100);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "completed":
        return "#4caf50";
      case "active":
        return "#2196f3";
      case "paused":
        return "#ff9800";
      default:
        return "#9e9e9e";
    }
  };

  const getDaysRemaining = (deadline) => {
    const now = new Date();
    const deadlineDate = new Date(deadline);
    const diffTime = deadlineDate - now;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return Math.max(0, diffDays);
  };

  const formatDeadline = (deadline) => {
    const daysRemaining = getDaysRemaining(deadline);
    const date = new Date(deadline).toLocaleDateString();

    if (daysRemaining === 0) {
      return `${date} (Today!)`;
    } else if (daysRemaining === 1) {
      return `${date} (Tomorrow)`;
    } else if (daysRemaining <= 7) {
      return `${date} (${daysRemaining} days left)`;
    } else {
      return date;
    }
  };

  if (loading) {
    return (
      <div className="goals-page">
        <div className="container">
          <div className="loading-container">
            <div className="loading-spinner"></div>
            <p>Loading your goals...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="goals-page">
      <div className="container">
        <div className="goals-header">
          <h1 className="page-title fade-in">🎯 My Fitness Goals</h1>
          <p className="page-subtitle fade-in">
            Track your progress and achieve your fitness dreams
          </p>

          <div className="goals-stats">
            <div className="stat-card card">
              <div className="stat-icon">
                <i className="fas fa-trophy"></i>
              </div>
              <div className="stat-info">
                <h3>
                  {goals.filter((g) => g && g.status === "completed").length}
                </h3>
                <p>Goals Achieved</p>
              </div>
            </div>

            <div className="stat-card card">
              <div className="stat-icon">
                <i className="fas fa-fire"></i>
              </div>
              <div className="stat-info">
                <h3>
                  {goals.filter((g) => g && g.status === "active").length}
                </h3>
                <p>Active Goals</p>
              </div>
            </div>

            <div className="stat-card card">
              <div className="stat-icon">
                <i className="fas fa-chart-line"></i>
              </div>
              <div className="stat-info">
                <h3>
                  {goals.length > 0
                    ? Math.round(
                        goals.reduce(
                          (acc, goal) =>
                            acc +
                            getProgressPercentage(
                              goal.current || 0,
                              goal.target || 1
                            ),
                          0
                        ) / goals.length
                      ) || 0
                    : 0}
                  %
                </h3>
                <p>Overall Progress</p>
              </div>
            </div>
          </div>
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

        <div className="goals-actions">
          <button
            className="btn btn-primary btn-large"
            onClick={() => setShowForm(!showForm)}
          >
            <i className="fas fa-plus"></i>
            Add New Goal
          </button>
        </div>

        {showForm && (
          <div className="goal-form-container card fade-in">
            <div className="card-header">
              <h3 className="card-title">Create New Goal</h3>
              <button
                className="btn btn-outline btn-sm"
                onClick={() => setShowForm(false)}
              >
                <i className="fas fa-times"></i>
              </button>
            </div>

            <form onSubmit={handleSubmit} className="goal-form">
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Goal Title *</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="e.g., Lose 5kg in 3 months"
                    value={newGoal.title}
                    onChange={(e) =>
                      setNewGoal({ ...newGoal, title: e.target.value })
                    }
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Category</label>
                  <select
                    className="form-control"
                    value={newGoal.category}
                    onChange={(e) =>
                      setNewGoal({ ...newGoal, category: e.target.value })
                    }
                  >
                    {categories.map((cat) => (
                      <option key={cat.value} value={cat.value}>
                        {cat.value}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Target *</label>
                  <input
                    type="number"
                    className="form-control"
                    placeholder="Enter target value"
                    value={newGoal.target}
                    onChange={(e) =>
                      setNewGoal({ ...newGoal, target: e.target.value })
                    }
                    min="1"
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Unit</label>
                  <select
                    className="form-control"
                    value={newGoal.unit}
                    onChange={(e) =>
                      setNewGoal({ ...newGoal, unit: e.target.value })
                    }
                  >
                    {units.map((unit) => (
                      <option key={unit.value} value={unit.value}>
                        {unit.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Deadline *</label>
                  <input
                    type="date"
                    className="form-control"
                    value={newGoal.deadline}
                    onChange={(e) =>
                      setNewGoal({ ...newGoal, deadline: e.target.value })
                    }
                    min={new Date().toISOString().split("T")[0]}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Description (Optional)</label>
                <textarea
                  className="form-control"
                  placeholder="Describe your goal in more detail..."
                  value={newGoal.description}
                  onChange={(e) =>
                    setNewGoal({ ...newGoal, description: e.target.value })
                  }
                  rows="3"
                ></textarea>
              </div>

              <button
                type="submit"
                className="btn btn-primary"
                disabled={saving}
              >
                <i
                  className={`fas ${saving ? "fa-spinner fa-spin" : "fa-save"}`}
                ></i>
                {saving ? "Creating..." : "Create Goal"}
              </button>
            </form>
          </div>
        )}

        <div className="goals-grid">
          {goals.map((goal) => (
            <div key={goal._id} className="goal-card card">
              <div className="goal-header">
                <div
                  className="goal-icon"
                  style={{
                    background: `linear-gradient(45deg, ${
                      categories.find((c) => c.value === goal.category)
                        ?.color || "#4caf50"
                    }, ${
                      categories.find((c) => c.value === goal.category)
                        ?.color || "#45a049"
                    })`,
                  }}
                >
                  <i
                    className={
                      categories.find((c) => c.value === goal.category)?.icon ||
                      "fas fa-target"
                    }
                  ></i>
                </div>
                <div className="goal-info">
                  <h3 className="goal-title">{goal.title}</h3>
                  <span className="goal-category">{goal.category}</span>
                </div>
                <div
                  className="goal-status"
                  style={{ color: getStatusColor(goal.status) }}
                >
                  <i
                    className={
                      goal.status === "completed"
                        ? "fas fa-check-circle"
                        : goal.status === "paused"
                        ? "fas fa-pause-circle"
                        : "fas fa-clock"
                    }
                  ></i>
                </div>
              </div>

              {goal.description && (
                <div className="goal-description">
                  <p>{goal.description}</p>
                </div>
              )}

              <div className="goal-progress">
                <div className="progress-info">
                  <span className="progress-text">
                    {goal.current || 0} / {goal.target} {goal.unit}
                  </span>
                  <span className="progress-percentage">
                    {Math.round(
                      getProgressPercentage(goal.current || 0, goal.target)
                    )}
                    %
                  </span>
                </div>
                <div className="progress-bar">
                  <div
                    className="progress-fill"
                    style={{
                      width: `${getProgressPercentage(
                        goal.current || 0,
                        goal.target
                      )}%`,
                      background: getStatusColor(goal.status),
                    }}
                  ></div>
                </div>
              </div>

              <div className="goal-deadline">
                <i className="fas fa-calendar"></i>
                <span>Deadline: {formatDeadline(goal.deadline)}</span>
              </div>

              <div className="goal-actions">
                <div className="progress-update">
                  <input
                    type="number"
                    min="0"
                    max={goal.target}
                    value={goal.current || 0}
                    onChange={(e) =>
                      updateProgress(goal._id, parseInt(e.target.value) || 0)
                    }
                    className="progress-input"
                    disabled={goal.status === "completed"}
                    placeholder="0"
                  />
                  <span className="unit-label">{goal.unit}</span>
                </div>
                <button
                  className="btn btn-danger btn-sm"
                  onClick={() => deleteGoal(goal._id)}
                  title="Delete goal"
                >
                  <i className="fas fa-trash"></i>
                </button>
              </div>
            </div>
          ))}
        </div>

        {goals.length === 0 && (
          <div className="empty-state">
            <div className="empty-icon">
              <i className="fas fa-target"></i>
            </div>
            <h3>No Goals Yet</h3>
            <p>Start your fitness journey by creating your first goal!</p>
            <button
              className="btn btn-primary"
              onClick={() => setShowForm(true)}
            >
              <i className="fas fa-plus"></i>
              Create Your First Goal
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default GoalsPage;
