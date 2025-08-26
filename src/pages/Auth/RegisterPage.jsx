import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import "./AuthPages.css";

const RegisterPage = () => {
  const { register, isLoading, error, clearError } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    age: "",
    gender: "",
    agreedToTerms: false,
  });

  const [localErrors, setLocalErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));

    // Clear errors when user starts typing
    if (localErrors[name]) {
      setLocalErrors((prev) => ({ ...prev, [name]: "" }));
    }
    if (error) {
      clearError();
    }
  };

  const validatePassword = (password) => {
    // At least 8 characters, one uppercase, one lowercase, one number, one special character
    const passwordRegex =
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?])[A-Za-z\d!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]{8,}$/;
    return passwordRegex.test(password);
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = "Full name is required";
    }

    if (!formData.email) {
      newErrors.email = "Email address is required";
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = "Email address is invalid";
    }

    if (!formData.age) {
      newErrors.age = "Age is required";
    } else if (formData.age < 13 || formData.age > 120) {
      newErrors.age = "Age must be between 13 and 120";
    }

    if (!formData.gender) {
      newErrors.gender = "Gender selection is required";
    }

    if (!formData.password) {
      newErrors.password = "Password is required";
    } else if (!validatePassword(formData.password)) {
      newErrors.password =
        "Password must contain at least 8 characters, one uppercase letter, one lowercase letter, one number, and one special character (!@#$%^&* etc.)";
    }

    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match";
    }

    if (!formData.agreedToTerms) {
      newErrors.agreedToTerms = "You must agree to the terms of service";
    }

    setLocalErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    // Prepare data for API
    const registrationData = {
      name: formData.name.trim(),
      email: formData.email,
      password: formData.password,
      age: parseInt(formData.age),
      gender: formData.gender,
    };

    const result = await register(registrationData);

    if (result.success) {
      navigate("/");
    }
    // Error handling is done in the AuthContext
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
              <h1 className="auth-title">Sign Up</h1>
              <p className="auth-subtitle">
                Create a new account and start your fitness journey
              </p>
            </div>

            <form onSubmit={handleSubmit} className="auth-form">
              {error && (
                <div className="error-message submit-error">
                  <i className="fas fa-exclamation-triangle"></i>
                  {error}
                </div>
              )}

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="name" className="form-label">
                    <i className="fas fa-user"></i>Full Name
                  </label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    className={`form-control ${
                      localErrors.name ? "error" : ""
                    }`}
                    placeholder="Enter your full name"
                    disabled={isLoading}
                  />
                  {localErrors.name && (
                    <div className="error-message">
                      <i className="fas fa-exclamation-circle"></i>
                      {localErrors.name}
                    </div>
                  )}
                </div>

                <div className="form-group">
                  <label htmlFor="age" className="form-label">
                    <i className="fas fa-birthday-cake"></i>Age
                  </label>
                  <input
                    type="number"
                    id="age"
                    name="age"
                    value={formData.age}
                    onChange={handleChange}
                    className={`form-control ${localErrors.age ? "error" : ""}`}
                    placeholder="Enter your age"
                    min="13"
                    max="120"
                    disabled={isLoading}
                  />
                  {localErrors.age && (
                    <div className="error-message">
                      <i className="fas fa-exclamation-circle"></i>
                      {localErrors.age}
                    </div>
                  )}
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="email" className="form-label">
                  <i className="fas fa-envelope"></i>Email Address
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
                <label htmlFor="gender" className="form-label">
                  <i className="fas fa-venus-mars"></i>Gender
                </label>
                <select
                  id="gender"
                  name="gender"
                  value={formData.gender}
                  onChange={handleChange}
                  className={`form-control ${
                    localErrors.gender ? "error" : ""
                  }`}
                  disabled={isLoading}
                >
                  <option value="">Select gender</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
                {localErrors.gender && (
                  <div className="error-message">
                    <i className="fas fa-exclamation-circle"></i>
                    {localErrors.gender}
                  </div>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="password" className="form-label">
                  <i className="fas fa-lock"></i>Password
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
                    placeholder="Create a strong password"
                    disabled={isLoading}
                  />
                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => setShowPassword(!showPassword)}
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

              <div className="form-group">
                <label htmlFor="confirmPassword" className="form-label">
                  <i className="fas fa-lock"></i>Confirm Password
                </label>
                <input
                  type="password"
                  id="confirmPassword"
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  className={`form-control ${
                    localErrors.confirmPassword ? "error" : ""
                  }`}
                  placeholder="Re-enter your password"
                  disabled={isLoading}
                />
                {localErrors.confirmPassword && (
                  <div className="error-message">
                    <i className="fas fa-exclamation-circle"></i>
                    {localErrors.confirmPassword}
                  </div>
                )}
              </div>

              <div className="form-group">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    name="agreedToTerms"
                    checked={formData.agreedToTerms}
                    onChange={handleChange}
                    disabled={isLoading}
                  />
                  <span className="checkbox-custom"></span>I agree to the{" "}
                  <Link to="/terms" target="_blank" rel="noopener noreferrer">
                    terms of service
                  </Link>
                </label>
                {localErrors.agreedToTerms && (
                  <div className="error-message">
                    <i className="fas fa-exclamation-circle"></i>
                    {localErrors.agreedToTerms}
                  </div>
                )}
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
                    Creating account...
                  </>
                ) : (
                  <>
                    <i className="fas fa-user-plus"></i>
                    Create Account
                  </>
                )}
              </button>
            </form>

            <div className="auth-footer">
              <p>
                Already have an account?{" "}
                <Link to="/login" className="auth-link">
                  Sign in here
                </Link>
              </p>
            </div>
          </div>

          <div className="auth-image">
            <div className="image-content">
              <i className="fas fa-rocket auth-illustration"></i>
              <h2>Start Your Journey</h2>
              <p>
                Join thousands of users who are already achieving amazing
                fitness results with our personalized approach
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
