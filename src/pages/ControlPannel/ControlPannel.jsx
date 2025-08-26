import { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import { workoutsAPI, progressAPI, goalsAPI } from "../../services/apiClient";
import { useNavigate } from "react-router-dom";
import "./ControlPannel.css";

const ControlPanelPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("dashboard");
  const [loading, setLoading] = useState(true);
  const [dashboardData, setDashboardData] = useState({
    recentWorkouts: [],
    todayStats: {
      caloriesBurned: 0,
      workoutTime: 0,
      goalsAchieved: 0,
    },
    recentProgress: [],
  });

  const [notifications, setNotifications] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const [language, setLanguage] = useState("en");
  const [units, setUnits] = useState("metric");

  const [userProfile, setUserProfile] = useState({
    name: user?.name || "",
    email: user?.email || "",
    age: user?.age || "",
    height: user?.height || "",
    weight: user?.weight || "",
    activityLevel: user?.activityLevel || "moderate",
    goal: user?.fitnessGoal || "weight_loss",
  });

  // Load dashboard data
  useEffect(() => {
    loadDashboardData();
  }, [user]);

  const loadDashboardData = async () => {
    try {
      setLoading(true);

      // Load recent workouts, progress, and goals in parallel
      const [workoutsResponse, progressResponse, goalsResponse] =
        await Promise.all([
          workoutsAPI.getWorkouts({ limit: 5 }),
          progressAPI.getProgress({ limit: 5 }),
          goalsAPI.getGoals(),
        ]);

      const workouts = workoutsResponse.data.data || [];
      const progress = progressResponse.data.data || [];
      const goals = goalsResponse.data.data || [];

      // Calculate today's stats
      const today = new Date().toISOString().split("T")[0];
      const todayWorkouts = workouts.filter(
        (w) => w.completedAt && w.completedAt.startsWith(today)
      );

      const todayStats = {
        caloriesBurned: todayWorkouts.reduce(
          (sum, w) => sum + (w.caloriesBurned || 0),
          0
        ),
        workoutTime: todayWorkouts.reduce(
          (sum, w) => sum + (w.duration || 0),
          0
        ),
        goalsAchieved: goals.filter((g) => g.status === "completed").length,
      };

      setDashboardData({
        recentWorkouts: workouts.slice(0, 3),
        todayStats,
        recentProgress: progress.slice(0, 3),
      });
    } catch (error) {
      console.error("Error loading dashboard data:", error);
    } finally {
      setLoading(false);
    }
  };

  const startQuickWorkout = async () => {
    try {
      // Create a quick 30-minute workout
      const quickWorkout = {
        name: "Quick HIIT Session",
        type: "hiit",
        duration: 30,
        difficulty:
          userProfile.activityLevel === "sedentary"
            ? "beginner"
            : userProfile.activityLevel === "very_active"
            ? "advanced"
            : "intermediate",
        exercises: [
          { name: "Jumping Jacks", duration: 45, restTime: 15 },
          { name: "Push-ups", reps: 10, restTime: 30 },
          { name: "Burpees", reps: 8, restTime: 30 },
          { name: "Mountain Climbers", duration: 30, restTime: 15 },
        ],
      };

      const response = await workoutsAPI.createWorkout(quickWorkout);

      // Mark as completed immediately for demo
      await workoutsAPI.completeWorkout(response.data.data._id);

      // Refresh dashboard data
      loadDashboardData();

      alert("🎉 Quick workout completed! Great job!");
    } catch (error) {
      console.error("Error starting workout:", error);
      alert("Failed to start workout. Please try again.");
    }
  };

  const [workoutSettings, setWorkoutSettings] = useState({
    difficulty: "intermediate",
    duration: 45,
    equipment: ["dumbbells", "bodyweight"],
    restDays: 2,
    reminderTime: "07:00",
  });

  const [nutritionSettings, setNutritionSettings] = useState({
    diet: "balanced",
    allergies: ["nuts"],
    dailyCalories: 2000,
    mealsPerDay: 3,
    waterGoal: 2.5,
  });

  const tabs = [
    { id: "dashboard", label: "Dashboard", icon: "fas fa-tachometer-alt" },
    { id: "profile", label: "Profile", icon: "fas fa-user" },
    { id: "workout", label: "Workout Settings", icon: "fas fa-dumbbell" },
    { id: "nutrition", label: "Nutrition", icon: "fas fa-utensils" },
    { id: "preferences", label: "Preferences", icon: "fas fa-cog" },
  ];

  const equipmentOptions = [
    { id: "bodyweight", label: "Body Weight", icon: "fas fa-child" },
    { id: "dumbbells", label: "Dumbbells", icon: "fas fa-dumbbell" },
    { id: "barbell", label: "Barbell", icon: "fas fa-dumbbell" },
    {
      id: "resistance_bands",
      label: "Resistance Bands",
      icon: "fas fa-grip-lines",
    },
    { id: "kettlebell", label: "Kettlebell", icon: "fas fa-weight-hanging" },
    { id: "gym", label: "Full Gym", icon: "fas fa-building" },
  ];

  const handleEquipmentChange = (equipmentId) => {
    setWorkoutSettings((prev) => ({
      ...prev,
      equipment: prev.equipment.includes(equipmentId)
        ? prev.equipment.filter((id) => id !== equipmentId)
        : [...prev.equipment, equipmentId],
    }));
  };

  const handleAllergyChange = (allergy) => {
    setNutritionSettings((prev) => ({
      ...prev,
      allergies: prev.allergies.includes(allergy)
        ? prev.allergies.filter((a) => a !== allergy)
        : [...prev.allergies, allergy],
    }));
  };

  const handleSaveProfile = () => {
    console.log("Profile saved:", userProfile);
    alert("Profile updated successfully!");
  };

  const renderDashboard = () => {
    if (loading) {
      return (
        <div className="dashboard-content">
          <div className="loading-container">
            <div className="loading-spinner"></div>
            <p>Loading dashboard...</p>
          </div>
        </div>
      );
    }

    return (
      <div className="dashboard-content">
        <div className="dashboard-stats">
          <div className="stat-card card">
            <div className="stat-icon">
              <i className="fas fa-fire"></i>
            </div>
            <div className="stat-info">
              <h3>{dashboardData.todayStats.caloriesBurned}</h3>
              <p>Calories Burned Today</p>
            </div>
          </div>

          <div className="stat-card card">
            <div className="stat-icon">
              <i className="fas fa-clock"></i>
            </div>
            <div className="stat-info">
              <h3>{dashboardData.todayStats.workoutTime} min</h3>
              <p>Workout Time Today</p>
            </div>
          </div>

          <div className="stat-card card">
            <div className="stat-icon">
              <i className="fas fa-trophy"></i>
            </div>
            <div className="stat-info">
              <h3>{dashboardData.todayStats.goalsAchieved}</h3>
              <p>Goals Achieved</p>
            </div>
          </div>
        </div>

        <div className="dashboard-widgets">
          <div className="widget card">
            <h3 className="widget-title">Recent Activity</h3>
            <div className="activity-list">
              {dashboardData.recentWorkouts.length > 0 ? (
                dashboardData.recentWorkouts.map((workout, index) => (
                  <div key={index} className="activity-item">
                    <i className="fas fa-running"></i>
                    <span>
                      Completed {workout.title || workout.name || "Workout"}
                    </span>
                    <small>
                      {workout.completedAt
                        ? new Date(workout.completedAt).toLocaleDateString()
                        : "Recently"}
                    </small>
                  </div>
                ))
              ) : (
                <div className="activity-item">
                  <i className="fas fa-info-circle"></i>
                  <span>No recent workouts</span>
                  <small>Start your first workout!</small>
                </div>
              )}

              {dashboardData.recentProgress.length > 0 &&
                dashboardData.recentProgress
                  .slice(0, 2)
                  .map((progress, index) => (
                    <div key={`progress-${index}`} className="activity-item">
                      <i className="fas fa-chart-line"></i>
                      <span>
                        Logged {progress.type}: {progress.value} {progress.unit}
                      </span>
                      <small>
                        {new Date(progress.date).toLocaleDateString()}
                      </small>
                    </div>
                  ))}
            </div>
          </div>

          <div className="widget card">
            <h3 className="widget-title">Quick Actions</h3>
            <div className="quick-actions">
              <button className="btn btn-primary" onClick={startQuickWorkout}>
                <i className="fas fa-play"></i>
                Start Quick Workout
              </button>
              <button
                className="btn btn-secondary"
                onClick={() => navigate("/progress")}
              >
                <i className="fas fa-plus"></i>
                Log Progress
              </button>
              <button
                className="btn btn-outline"
                onClick={() => navigate("/goals")}
              >
                <i className="fas fa-target"></i>
                View Goals
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderProfile = () => (
    <div className="profile-content">
      <div className="profile-form">
        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Name</label>
            <input
              type="text"
              className="form-control"
              value={userProfile.name}
              onChange={(e) =>
                setUserProfile({ ...userProfile, name: e.target.value })
              }
            />
          </div>

          <div className="form-group">
            <label className="form-label">Email</label>
            <input
              type="email"
              className="form-control"
              value={userProfile.email}
              onChange={(e) =>
                setUserProfile({ ...userProfile, email: e.target.value })
              }
            />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Age</label>
            <input
              type="number"
              className="form-control"
              value={userProfile.age}
              onChange={(e) =>
                setUserProfile({ ...userProfile, age: e.target.value })
              }
            />
          </div>

          <div className="form-group">
            <label className="form-label">Height (cm)</label>
            <input
              type="number"
              className="form-control"
              value={userProfile.height}
              onChange={(e) =>
                setUserProfile({ ...userProfile, height: e.target.value })
              }
            />
          </div>

          <div className="form-group">
            <label className="form-label">Weight (kg)</label>
            <input
              type="number"
              className="form-control"
              value={userProfile.weight}
              onChange={(e) =>
                setUserProfile({ ...userProfile, weight: e.target.value })
              }
            />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Activity Level</label>
            <select
              className="form-control"
              value={userProfile.activityLevel}
              onChange={(e) =>
                setUserProfile({
                  ...userProfile,
                  activityLevel: e.target.value,
                })
              }
            >
              <option value="sedentary">Sedentary</option>
              <option value="light">Light Activity</option>
              <option value="moderate">Moderate Activity</option>
              <option value="active">Active</option>
              <option value="very_active">Very Active</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Primary Goal</label>
            <select
              className="form-control"
              value={userProfile.goal}
              onChange={(e) =>
                setUserProfile({ ...userProfile, goal: e.target.value })
              }
            >
              <option value="weight_loss">Weight Loss</option>
              <option value="muscle_gain">Muscle Gain</option>
              <option value="maintenance">Maintenance</option>
              <option value="endurance">Endurance</option>
              <option value="strength">Strength</option>
            </select>
          </div>
        </div>

        <button className="btn btn-primary" onClick={handleSaveProfile}>
          <i className="fas fa-save"></i>
          Save Profile
        </button>
      </div>
    </div>
  );

  const renderWorkout = () => (
    <div className="workout-content">
      <div className="settings-section">
        <h3 className="section-title">Workout Preferences</h3>

        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Difficulty Level</label>
            <select
              className="form-control"
              value={workoutSettings.difficulty}
              onChange={(e) =>
                setWorkoutSettings({
                  ...workoutSettings,
                  difficulty: e.target.value,
                })
              }
            >
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Workout Duration (minutes)</label>
            <input
              type="number"
              className="form-control"
              value={workoutSettings.duration}
              onChange={(e) =>
                setWorkoutSettings({
                  ...workoutSettings,
                  duration: e.target.value,
                })
              }
              min="15"
              max="120"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Rest Days per Week</label>
            <input
              type="number"
              className="form-control"
              value={workoutSettings.restDays}
              onChange={(e) =>
                setWorkoutSettings({
                  ...workoutSettings,
                  restDays: e.target.value,
                })
              }
              min="0"
              max="7"
            />
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Reminder Time</label>
          <input
            type="time"
            className="form-control"
            value={workoutSettings.reminderTime}
            onChange={(e) =>
              setWorkoutSettings({
                ...workoutSettings,
                reminderTime: e.target.value,
              })
            }
          />
        </div>

        <div className="equipment-section">
          <h4 className="subsection-title">Available Equipment</h4>
          <div className="equipment-grid">
            {equipmentOptions.map((equipment) => (
              <div
                key={equipment.id}
                className={`equipment-card ${
                  workoutSettings.equipment.includes(equipment.id)
                    ? "selected"
                    : ""
                }`}
                onClick={() => handleEquipmentChange(equipment.id)}
              >
                <i className={equipment.icon}></i>
                <span>{equipment.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  const renderNutrition = () => (
    <div className="nutrition-content">
      <div className="settings-section">
        <h3 className="section-title">Nutrition Settings</h3>

        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Diet Type</label>
            <select
              className="form-control"
              value={nutritionSettings.diet}
              onChange={(e) =>
                setNutritionSettings({
                  ...nutritionSettings,
                  diet: e.target.value,
                })
              }
            >
              <option value="balanced">Balanced</option>
              <option value="vegetarian">Vegetarian</option>
              <option value="vegan">Vegan</option>
              <option value="keto">Keto</option>
              <option value="paleo">Paleo</option>
              <option value="mediterranean">Mediterranean</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Daily Calories Target</label>
            <input
              type="number"
              className="form-control"
              value={nutritionSettings.dailyCalories}
              onChange={(e) =>
                setNutritionSettings({
                  ...nutritionSettings,
                  dailyCalories: e.target.value,
                })
              }
              min="1200"
              max="4000"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Meals per Day</label>
            <select
              className="form-control"
              value={nutritionSettings.mealsPerDay}
              onChange={(e) =>
                setNutritionSettings({
                  ...nutritionSettings,
                  mealsPerDay: e.target.value,
                })
              }
            >
              <option value="3">3 Meals</option>
              <option value="4">4 Meals</option>
              <option value="5">5 Meals</option>
              <option value="6">6 Meals</option>
            </select>
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Daily Water Goal (Liters)</label>
          <input
            type="number"
            className="form-control"
            value={nutritionSettings.waterGoal}
            onChange={(e) =>
              setNutritionSettings({
                ...nutritionSettings,
                waterGoal: e.target.value,
              })
            }
            min="1"
            max="5"
            step="0.1"
          />
        </div>

        <div className="allergies-section">
          <h4 className="subsection-title">Allergies & Restrictions</h4>
          <div className="allergies-list">
            {["nuts", "dairy", "gluten", "shellfish", "eggs", "soy"].map(
              (allergy) => (
                <label key={allergy} className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={nutritionSettings.allergies.includes(allergy)}
                    onChange={() => handleAllergyChange(allergy)}
                  />
                  <span className="checkmark"></span>
                  {allergy.charAt(0).toUpperCase() + allergy.slice(1)}
                </label>
              )
            )}
          </div>
        </div>
      </div>
    </div>
  );

  const renderPreferences = () => (
    <div className="preferences-content">
      <div className="settings-section">
        <h3 className="section-title">App Preferences</h3>

        <div className="preference-item">
          <div className="preference-info">
            <h4>Notifications</h4>
            <p>Receive workout reminders and progress updates</p>
          </div>
          <label className="toggle-switch">
            <input
              type="checkbox"
              checked={notifications}
              onChange={(e) => setNotifications(e.target.checked)}
            />
            <span className="slider"></span>
          </label>
        </div>

        <div className="preference-item">
          <div className="preference-info">
            <h4>Dark Mode</h4>
            <p>Switch to dark theme</p>
          </div>
          <label className="toggle-switch">
            <input
              type="checkbox"
              checked={darkMode}
              onChange={(e) => setDarkMode(e.target.checked)}
            />
            <span className="slider"></span>
          </label>
        </div>

        <div className="preference-item">
          <div className="preference-info">
            <h4>Language</h4>
            <p>Choose your preferred language</p>
          </div>
          <select
            className="form-control preference-select"
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
          >
            <option value="he">עברית</option>
            <option value="en">English</option>
            <option value="ar">العربية</option>
          </select>
        </div>

        <div className="preference-item">
          <div className="preference-info">
            <h4>Units</h4>
            <p>Choose measurement units</p>
          </div>
          <select
            className="form-control preference-select"
            value={units}
            onChange={(e) => setUnits(e.target.value)}
          >
            <option value="metric">Metric (kg, cm)</option>
            <option value="imperial">Imperial (lbs, ft)</option>
          </select>
        </div>
      </div>
    </div>
  );

  const renderContent = () => {
    switch (activeTab) {
      case "dashboard":
        return renderDashboard();
      case "profile":
        return renderProfile();
      case "workout":
        return renderWorkout();
      case "nutrition":
        return renderNutrition();
      case "preferences":
        return renderPreferences();
      default:
        return renderDashboard();
    }
  };

  return (
    <div className="control-panel-page">
      <div className="container">
        <div className="panel-header">
          <h1 className="page-title fade-in">⚙️ Control Panel</h1>
          <p className="page-subtitle fade-in">
            Manage your fitness journey settings and preferences
          </p>
        </div>

        <div className="panel-container">
          <div className="panel-sidebar">
            <nav className="panel-nav">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  className={`nav-item ${activeTab === tab.id ? "active" : ""}`}
                  onClick={() => setActiveTab(tab.id)}
                >
                  <i className={tab.icon}></i>
                  <span>{tab.label}</span>
                </button>
              ))}
            </nav>
          </div>

          <div className="panel-content card">{renderContent()}</div>
        </div>
      </div>
    </div>
  );
};

export default ControlPanelPage;
