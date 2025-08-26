const ProfileSidebar = ({ profileData, userStats, achievements }) => {
  return (
    <div className="profile-sidebar">
      <div className="profile-avatar-card card">
        <div className="avatar-container">
          <div className="profile-avatar">
            <i className="fas fa-user"></i>
          </div>
          <div className="avatar-edit">
            <i className="fas fa-camera"></i>
          </div>
        </div>
        <h2 className="profile-name">{profileData.name}</h2>
        <p className="profile-email">{profileData.email}</p>

        <div className="profile-stats">
          <div className="stat-item">
            <span className="stat-value">{userStats.workoutsCompleted}</span>
            <span className="stat-label">Workouts</span>
          </div>
          <div className="stat-item">
            <span className="stat-value">{userStats.daysActive}</span>
            <span className="stat-label">Days Active</span>
          </div>
          <div className="stat-item">
            <span className="stat-value">
              {userStats.caloriesBurned.toLocaleString()}
            </span>
            <span className="stat-label">Calories</span>
          </div>
          <div className="stat-item">
            <span className="stat-value">{userStats.currentStreak}</span>
            <span className="stat-label">Day Streak</span>
          </div>
        </div>
      </div>

      <div className="achievements-card card">
        <h3 className="achievement-title">
          <i className="fas fa-trophy"></i>
          Achievements
        </h3>
        <div className="achievements-grid">
          {achievements.map((achievement, index) => (
            <div
              key={index}
              className={`achievement-badge ${
                achievement.unlocked ? "" : "locked"
              }`}
            >
              <i className={achievement.icon}></i>
              <span className="achievement-name">{achievement.name}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ProfileSidebar;
