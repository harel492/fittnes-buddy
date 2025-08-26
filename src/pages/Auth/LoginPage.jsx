import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import "./AuthPages.css";

const LoginPage = () => {
  const { login, isLoading, error, clearError } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [localErrors, setLocalErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    // Clear errors when user starts typing
    if (localErrors[name]) {
      setLocalErrors((prev) => ({
        ...prev,
        [name]: "",
      }));
    }
    if (error) {
      clearError();
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.email) {
      newErrors.email = "Email address is required";
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = "Email address is invalid";
    }

    if (!formData.password) {
      newErrors.password = "Password is required";
    }

    setLocalErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    const result = await login(formData);

    if (result.success) {
      navigate("/");
    }
    // Error handling is done in the AuthContext
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  const handleDemoLogin = (demoType) => {
    const demoCredentials = {
      regular: {
        email: "john.doe@example.com",
        password: "Password123!",
      },
      admin: {
        email: "admin@fitnessbuddy.com",
        password: "Admin2024!!",
      },
    };

    setFormData(demoCredentials[demoType]);
  };

  return (
    <div className="auth-page">
      <div className="container">
        <div className="auth-container">
          <div className="auth-card card">
            <div className="auth-header">
              <div className="auth-logo">
                <i className="fas fa-dumbbell"></i>
                <span>Fitness Buddy</span>
              </div>
              <h1 className="auth-title">Login</h1>
              <p className="auth-subtitle">
                Welcome back! Sign in to continue your fitness journey
              </p>
            </div>

            <form onSubmit={handleSubmit} className="auth-form">
              {error && (
                <div className="error-message submit-error">
                  <i className="fas fa-exclamation-triangle"></i>
                  {error}
                </div>
              )}

              <div className="form-group">
                <label htmlFor="email" className="form-label">
                  <i className="fas fa-envelope"></i>
                  Email Address
                </label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className={`form-control ${localErrors.email ? "error" : ""}`}
                  placeholder="Enter your email address"
                  disabled={isLoading}
                />
                {localErrors.email && (
                  <div className="error-message">
                    <i className="fas fa-exclamation-circle"></i>
                    {localErrors.email}
                  </div>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="password" className="form-label">
                  <i className="fas fa-lock"></i>
                  Password
                </label>
                <div className="password-input-group">
                  <input
                    type={showPassword ? "text" : "password"}
                    id="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    className={`form-control ${
                      localErrors.password ? "error" : ""
                    }`}
                    placeholder="Enter your password"
                    disabled={isLoading}
                  />
                  <button
                    type="button"
                    className="password-toggle"
                    onClick={togglePasswordVisibility}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                  >
                    <i
                      className={`fas ${
                        showPassword ? "fa-eye-slash" : "fa-eye"
                      }`}
                    ></i>
                  </button>
                </div>
                {localErrors.password && (
                  <div className="error-message">
                    <i className="fas fa-exclamation-circle"></i>
                    {localErrors.password}
                  </div>
                )}
              </div>

              <div className="form-options">
                <label className="checkbox-label">
                  <input type="checkbox" />
                  <span className="checkbox-custom"></span>
                  Remember me
                </label>
                <Link to="/forgot-password" className="forgot-password-link">
                  Forgot password?
                </Link>
              </div>

              <button
                type="submit"
                className={`btn btn-primary btn-full ${
                  isLoading ? "loading" : ""
                }`}
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <i className="fas fa-spinner fa-spin"></i>
                    Signing in...
                  </>
                ) : (
                  <>
                    <i className="fas fa-sign-in-alt"></i>
                    Sign In
                  </>
                )}
              </button>
            </form>

            <div className="auth-footer">
              <p>
                Don't have an account yet?
                <Link to="/register" className="auth-link">
                  Sign up here
                </Link>
              </p>
            </div>

            <div className="demo-accounts">
              <h3>Demo Accounts</h3>
              <div className="demo-buttons">
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => handleDemoLogin("regular")}
                  disabled={isLoading}
                >
                  Demo User
                </button>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => handleDemoLogin("admin")}
                  disabled={isLoading}
                >
                  Demo Admin
                </button>
              </div>
            </div>
          </div>

          <div className="auth-image">
            <div className="image-content">
              <i className="fas fa-chart-line auth-illustration"></i>
              <h2>Track Your Progress</h2>
              <p>
                Smart tracking system that analyzes your data and provides
                personalized insights to achieve your goals
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
