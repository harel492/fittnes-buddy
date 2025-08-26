import { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import { usersAPI, settingsAPI } from "../../services/apiClient";
import "./ProfilePage.css";
import ProfileSidebar from "./ProfileSidebar";

const ProfilePage = () => {
  const { user, updateUser, refreshUserData } = useAuth();
  const [activeTab, setActiveTab] = useState("personal");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });

  const [profileData, setProfileData] = useState({
    name: "",
    email: "",
    phone: "",
    birthDate: "",
    gender: "",
    height: "",
    weight: "",
    activityLevel: "",
    fitnessGoal: "",
    emergencyContact: "",
  });

  const [privacySettings, setPrivacySettings] = useState({
    profileVisibility: true,
    activitySharing: false,
    dataAnalytics: true,
    emailNotifications: true,
    pushNotifications: true,
  });

  const userStats = {
    workoutsCompleted: 47,
    daysActive: 23,
    caloriesBurned: 12450,
    currentStreak: 5,
  };

  const currentGoals = [
    {
      title: "Lose 5kg",
      progress: 60,
      current: 3,
      target: 5,
      unit: "kg",
      status: "active",
      deadline: "2025-09-30",
    },
    {
      title: "Run 5km",
      progress: 75,
      current: 3.75,
      target: 5,
      unit: "km",
      status: "active",
      deadline: "2025-08-15",
    },
  ];

  const achievements = [
    { name: "First Workout", icon: "fas fa-star", unlocked: true },
    { name: "Week Warrior", icon: "fas fa-fire", unlocked: true },
    { name: "Goal Crusher", icon: "fas fa-trophy", unlocked: false },
    { name: "Marathon", icon: "fas fa-medal", unlocked: false },
  ];

  const tabs = [
    { id: "personal", label: "Personal Info", icon: "fas fa-user" },
    { id: "goals", label: "Goals", icon: "fas fa-target" },
    { id: "privacy", label: "Privacy", icon: "fas fa-shield-alt" },
  ];

  useEffect(() => {
    if (user) {
      setProfileData({
        name: user.name || "",
        email: user.email || "",
        phone: user.phone || "",
        birthDate: user.birthDate ? user.birthDate.split("T")[0] : "",
        gender: user.gender || "",
        height: user.height || "",
        weight: user.weight || "",
        activityLevel: user.activityLevel || "",
        fitnessGoal: user.fitnessGoal || "",
        emergencyContact: user.emergencyContact || "",
      });

      // Then load fresh data from API
      loadProfileData();
    }
  }, [user]);

  const loadProfileData = async () => {
    try {
      setLoading(true);

      // Load user profile data
      const userResponse = await usersAPI.getProfile();
      const userData = userResponse.data.data; // Backend returns { success: true, data: user }

      setProfileData({
        name: userData?.name || "",
        email: userData?.email || "",
        phone: userData?.phone || "",
        birthDate: userData?.birthDate ? userData.birthDate.split("T")[0] : "",
        gender: userData?.gender || "",
        height: userData?.height || "",
        weight: userData?.weight || "",
        activityLevel: userData?.activityLevel || "",
        fitnessGoal: userData?.fitnessGoal || "",
        emergencyContact: userData?.emergencyContact || "",
      });

      // Load privacy settings
      try {
        const settingsResponse = await settingsAPI.getSettings();
        const settings = settingsResponse.data.settings;

        if (settings && settings.notifications && settings.privacy) {
          setPrivacySettings({
            profileVisibility: settings.privacy.profileVisibility,
            activitySharing: settings.privacy.activitySharing,
            dataAnalytics: settings.privacy.dataAnalytics,
            emailNotifications: settings.notifications.email,
            pushNotifications: settings.notifications.push,
          });
        }
      } catch (error) {
        console.log("Settings not found, using defaults:", error);
      }
    } catch (error) {
      console.error("Error loading profile data:", error);
      setMessage({ type: "error", text: "Failed to load profile data" });
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field, value) => {
    setProfileData((prev) => ({
      ...prev,
      [field]: value,
    }));

    // Clear any existing messages
    if (message.text) {
      setMessage({ type: "", text: "" });
    }
  };

  const handlePrivacyChange = (setting) => {
    setPrivacySettings((prev) => ({
      ...prev,
      [setting]: !prev[setting],
    }));
  };

  const handleSaveProfile = async () => {
    try {
      setSaving(true);
      setMessage({ type: "", text: "" });

      // Prepare data for update
      const updateData = {
        name: profileData.name,
        phone: profileData.phone,
        birthDate: profileData.birthDate,
        gender: profileData.gender,
        height: profileData.height ? parseInt(profileData.height) : undefined,
        weight: profileData.weight ? parseInt(profileData.weight) : undefined,
        activityLevel: profileData.activityLevel,
        fitnessGoal: profileData.fitnessGoal,
        emergencyContact: profileData.emergencyContact,
      };

      // Remove undefined values
      Object.keys(updateData).forEach((key) => {
        if (updateData[key] === undefined || updateData[key] === "") {
          delete updateData[key];
        }
      });

      // Update user profile
      const response = await usersAPI.updateProfile(updateData);

      // Update privacy settings
      const privacyData = {
        notifications: {
          email: privacySettings.emailNotifications,
          push: privacySettings.pushNotifications,
        },
        privacy: {
          profileVisibility: privacySettings.profileVisibility,
          activitySharing: privacySettings.activitySharing,
          dataAnalytics: privacySettings.dataAnalytics,
        },
      };

      await settingsAPI.updateSettings(privacyData);

      // Update the auth context with new user data
      updateUser(response.data.data);

      // Also refresh from server to ensure sync
      await refreshUserData();

      setMessage({ type: "success", text: "Profile updated successfully!" });

      // Clear message after 3 seconds
      setTimeout(() => {
        setMessage({ type: "", text: "" });
      }, 3000);
    } catch (error) {
      console.error("Error saving profile:", error);
      setMessage({
        type: "error",
        text:
          error.response?.data?.error?.message || "Failed to update profile",
      });
    } finally {
      setSaving(false);
    }
  };

  const renderPersonalInfo = () => (
    <div className="personal-info-form">
      <div className="form-section">
        <h3 className="section-header">
          <i className="fas fa-user"></i>
          Basic Information
        </h3>
        <div className="form-grid">
          <div className="form-group">
            <label className="form-label">Full Name</label>
            <div className="input-group">
              <i className="fas fa-user input-icon"></i>
              <input
                type="text"
                className="form-control with-icon"
                value={profileData.name}
                onChange={(e) => handleInputChange("name", e.target.value)}
                placeholder="Enter your full name"
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Email</label>
            <div className="input-group">
              <i className="fas fa-envelope input-icon"></i>
              <input
                type="email"
                className="form-control with-icon"
                value={profileData.email}
                disabled
                title="Email cannot be changed"
              />
            </div>
            <small className="form-text">Email cannot be changed</small>
          </div>

          <div className="form-group">
            <label className="form-label">Phone</label>
            <div className="input-group">
              <i className="fas fa-phone input-icon"></i>
              <input
                type="tel"
                className="form-control with-icon"
                value={profileData.phone}
                onChange={(e) => handleInputChange("phone", e.target.value)}
                placeholder="+972-50-1234567"
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Birth Date</label>
            <div className="input-group">
              <i className="fas fa-calendar input-icon"></i>
              <input
                type="date"
                className="form-control with-icon"
                value={profileData.birthDate}
                onChange={(e) => handleInputChange("birthDate", e.target.value)}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="form-section">
        <h3 className="section-header">
          <i className="fas fa-heartbeat"></i>
          Physical Information
        </h3>
        <div className="form-grid">
          <div className="form-group">
            <label className="form-label">Gender</label>
            <select
              className="form-control"
              value={profileData.gender}
              onChange={(e) => handleInputChange("gender", e.target.value)}
            >
              <option value="">Select gender</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Height (cm)</label>
            <div className="input-group">
              <i className="fas fa-ruler-vertical input-icon"></i>
              <input
                type="number"
                className="form-control with-icon"
                value={profileData.height}
                onChange={(e) => handleInputChange("height", e.target.value)}
                min="100"
                max="250"
                placeholder="175"
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Weight (kg)</label>
            <div className="input-group">
              <i className="fas fa-weight input-icon"></i>
              <input
                type="number"
                className="form-control with-icon"
                value={profileData.weight}
                onChange={(e) => handleInputChange("weight", e.target.value)}
                min="30"
                max="200"
                placeholder="70"
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Activity Level</label>
            <select
              className="form-control"
              value={profileData.activityLevel}
              onChange={(e) =>
                handleInputChange("activityLevel", e.target.value)
              }
            >
              <option value="">Select activity level</option>
              <option value="sedentary">Sedentary</option>
              <option value="light">Light Activity</option>
              <option value="moderate">Moderate Activity</option>
              <option value="active">Active</option>
              <option value="very_active">Very Active</option>
            </select>
          </div>
        </div>
      </div>

      <div className="form-section">
        <h3 className="section-header">
          <i className="fas fa-target"></i>
          Fitness Goals
        </h3>
        <div className="form-grid">
          <div className="form-group">
            <label className="form-label">Primary Goal</label>
            <select
              className="form-control"
              value={profileData.fitnessGoal}
              onChange={(e) => handleInputChange("fitnessGoal", e.target.value)}
            >
              <option value="">Select your goal</option>
              <option value="weight_loss">Weight Loss</option>
              <option value="muscle_gain">Muscle Gain</option>
              <option value="maintenance">Maintenance</option>
              <option value="endurance">Endurance</option>
              <option value="strength">Strength</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Emergency Contact</label>
            <div className="input-group">
              <i className="fas fa-phone-alt input-icon"></i>
              <input
                type="text"
                className="form-control with-icon"
                value={profileData.emergencyContact}
                onChange={(e) =>
                  handleInputChange("emergencyContact", e.target.value)
                }
                placeholder="Name - Phone Number"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderGoals = () => (
    <div className="goals-section">
      <div className="form-section">
        <h3 className="section-header">
          <i className="fas fa-bullseye"></i>
          Current Goals
        </h3>
        <div className="current-goals">
          {currentGoals.map((goal, index) => (
            <div key={index} className="goal-card">
              <div className="goal-header">
                <h4 className="goal-title">{goal.title}</h4>
                <span className={`goal-status ${goal.status}`}>
                  {goal.status}
                </span>
              </div>
              <div className="goal-progress">
                <div className="progress-bar">
                  <div
                    className="progress-fill"
                    style={{ width: `${goal.progress}%` }}
                  ></div>
                </div>
                <div className="progress-text">
                  <span>
                    {goal.current} / {goal.target} {goal.unit}
                  </span>
                  <span>{goal.progress}%</span>
                </div>
              </div>
              <div className="goal-deadline">
                <i className="fas fa-calendar-alt"></i>
                <span>
                  Deadline: {new Date(goal.deadline).toLocaleDateString()}
                </span>
              </div>
            </div>
          ))}
        </div>
        <div className="goals-note">
          <p>
            <i className="fas fa-info-circle"></i> Goals management has been
            moved to the <strong>Goals</strong> page for better organization.
          </p>
        </div>
      </div>
    </div>
  );

  const renderPrivacy = () => (
    <div className="privacy-settings">
      <div className="form-section">
        <h3 className="section-header">
          <i className="fas fa-shield-alt"></i>
          Privacy Settings
        </h3>

        <div className="privacy-item">
          <div className="privacy-info">
            <h4>Profile Visibility</h4>
            <p>Make your profile visible to other users</p>
          </div>
          <label className="toggle-switch">
            <input
              type="checkbox"
              checked={privacySettings.profileVisibility}
              onChange={() => handlePrivacyChange("profileVisibility")}
            />
            <span className="slider"></span>
          </label>
        </div>

        <div className="privacy-item">
          <div className="privacy-info">
            <h4>Activity Sharing</h4>
            <p>Share your workout activities with friends</p>
          </div>
          <label className="toggle-switch">
            <input
              type="checkbox"
              checked={privacySettings.activitySharing}
              onChange={() => handlePrivacyChange("activitySharing")}
            />
            <span className="slider"></span>
          </label>
        </div>

        <div className="privacy-item">
          <div className="privacy-info">
            <h4>Data Analytics</h4>
            <p>Allow us to use your data to improve the app</p>
          </div>
          <label className="toggle-switch">
            <input
              type="checkbox"
              checked={privacySettings.dataAnalytics}
              onChange={() => handlePrivacyChange("dataAnalytics")}
            />
            <span className="slider"></span>
          </label>
        </div>

        <div className="privacy-item">
          <div className="privacy-info">
            <h4>Email Notifications</h4>
            <p>Receive updates and tips via email</p>
          </div>
          <label className="toggle-switch">
            <input
              type="checkbox"
              checked={privacySettings.emailNotifications}
              onChange={() => handlePrivacyChange("emailNotifications")}
            />
            <span className="slider"></span>
          </label>
        </div>

        <div className="privacy-item">
          <div className="privacy-info">
            <h4>Push Notifications</h4>
            <p>Receive workout reminders and motivation</p>
          </div>
          <label className="toggle-switch">
            <input
              type="checkbox"
              checked={privacySettings.pushNotifications}
              onChange={() => handlePrivacyChange("pushNotifications")}
            />
            <span className="slider"></span>
          </label>
        </div>
      </div>
    </div>
  );

  const renderTabContent = () => {
    switch (activeTab) {
      case "personal":
        return renderPersonalInfo();
      case "goals":
        return renderGoals();
      case "privacy":
        return renderPrivacy();
      default:
        return renderPersonalInfo();
    }
  };

  if (loading) {
    return (
      <div className="profile-page">
        <div className="container">
          <div className="loading-container">
            <div className="loading-spinner"></div>
            <p>Loading profile...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="profile-page">
      <div className="container">
        <div className="profile-hero">
          <h1 className="profile-title fade-in">👤 My Profile</h1>
          <p className="profile-subtitle fade-in">
            Manage your personal information and preferences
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

        <div className="profile-container">
          <ProfileSidebar
            profileData={profileData}
            userStats={userStats}
            achievements={achievements}
          />

          <div className="profile-main">
            <div className="profile-tabs">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  className={`tab-button ${
                    activeTab === tab.id ? "active" : ""
                  }`}
                  onClick={() => setActiveTab(tab.id)}
                >
                  <i className={tab.icon}></i>
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="tab-content">
              {renderTabContent()}

              <div className="action-buttons">
                <button
                  className="btn btn-outline"
                  onClick={() => loadProfileData()}
                  disabled={saving}
                >
                  <i className="fas fa-undo"></i>
                  Reset Changes
                </button>
                <button
                  className="btn btn-primary"
                  onClick={handleSaveProfile}
                  disabled={saving}
                >
                  <i
                    className={`fas ${
                      saving ? "fa-spinner fa-spin" : "fa-save"
                    }`}
                  ></i>
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
