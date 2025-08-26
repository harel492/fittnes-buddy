import { useContext, useState } from "react";
import { Link } from "react-router-dom";
import AuthContext from "../../context/AuthContext";
import "./HomePage.css";

const HomePage = () => {
  const { user } = useContext(AuthContext);
  const [searchTerm, setSearchTerm] = useState("");

  const features = [
    {
      icon: "fas fa-brain",
      title: "Advanced Artificial Intelligence",
      description:
        "Smart algorithms that customize personal training and nutrition plans according to your goals",
    },
    {
      icon: "fas fa-chart-line",
      title: "Smart Progress Tracking",
      description:
        "Advanced analysis of your progress with insights and tips to achieve optimal results",
    },
    {
      icon: "fas fa-utensils",
      title: "Customized Nutrition Menus",
      description:
        "Personal menus tailored to your preferences, allergies, and fitness goals",
    },
    {
      icon: "fas fa-dumbbell",
      title: "Diverse Training Programs",
      description:
        "Workouts adapted to your fitness level and available equipment",
    },
    {
      icon: "fas fa-mobile-alt",
      title: "Accessible Everywhere",
      description:
        "Full system access from any device - computer, tablet, or smartphone",
    },
    {
      icon: "fas fa-users",
      title: "Supportive Community",
      description:
        "Join a community of people with similar goals and share your journey",
    },
  ];

  const handleSearch = (e) => {
    e.preventDefault();
    //.....
    console.log("Search:", searchTerm);
  };

  return (
    <div className="home-page">
      <section className="hero-section">
        <div className="container">
          <div className="hero-content">
            <div className="hero-text">
              <h1 className="hero-title fade-in">
                Achieve Your Fitness Goals with
                <span className="highlight"> Artificial Intelligence</span>
              </h1>
              <p className="hero-subtitle fade-in">
                An intelligent and personalized system that will help you
                achieve your fitness and nutrition goals. Get an accurate plan,
                smart tracking, and professional guidance - all in one place.
              </p>

              {!user && (
                <div className="hero-buttons fade-in">
                  <Link to="/register" className="btn btn-primary btn-large">
                    <i className="fas fa-rocket"></i>
                    Start Now for Free
                  </Link>
                  <Link to="/about" className="btn btn-outline btn-large">
                    <i className="fas fa-info-circle"></i>
                    Learn More
                  </Link>
                </div>
              )}

              {user && (
                <div className="hero-buttons fade-in">
                  <Link to="/dashboard" className="btn btn-primary btn-large">
                    <i className="fas fa-tachometer-alt"></i>
                    My Dashboard
                  </Link>
                  <Link to="/goals" className="btn btn-secondary btn-large">
                    <i className="fas fa-target"></i>
                    Set New Goals
                  </Link>
                </div>
              )}
            </div>

            <div className="hero-image">
              <div className="hero-illustration">
                <i className="fas fa-running hero-icon"></i>
                <div className="floating-elements">
                  <div className="floating-element">💪</div>
                  <div className="floating-element">🏃‍♂️</div>
                  <div className="floating-element">🥗</div>
                  <div className="floating-element">📊</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="search-section">
        <div className="container">
          <div className="search-container">
            <h2>Search Training and Nutrition Programs</h2>
            <form onSubmit={handleSearch} className="search-form">
              <div className="search-input-group">
                <input
                  type="text"
                  placeholder="Search training programs, recipes, tips..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="search-input"
                />
                <button type="submit" className="search-btn">
                  <i className="fas fa-search"></i>
                </button>
              </div>
            </form>

            <div className="quick-search-tags">
              <span className="search-tag">Weight Loss</span>
              <span className="search-tag">Muscle Building</span>
              <span className="search-tag">Home Workout</span>
              <span className="search-tag">Vegan Nutrition</span>
              <span className="search-tag">Beginner Training</span>
            </div>
          </div>
        </div>
      </section>

      <section className="features-section">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">Why Choose FitAI?</h2>
            <p className="section-subtitle">
              Advanced technology that understands you and is perfectly tailored
              to your needs
            </p>
          </div>

          <div className="features-grid">
            {features.map((feature, index) => (
              <div key={index} className="feature-card card">
                <div className="feature-icon">
                  <i className={feature.icon}></i>
                </div>
                <h3 className="feature-title">{feature.title}</h3>
                <p className="feature-description">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="cta-section">
        <div className="container">
          <div className="cta-content">
            <h2 className="cta-title">Ready to Start Your Journey?</h2>
            <p className="cta-subtitle">
              Join thousands of users already achieving amazing results with
              FitAI
            </p>
            {!user ? (
              <Link to="/register" className="btn btn-primary btn-large">
                <i className="fas fa-user-plus"></i>
                Sign Up Now for Free
              </Link>
            ) : (
              <Link to="/goals" className="btn btn-primary btn-large">
                <i className="fas fa-bullseye"></i>
                Set New Goals
              </Link>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
