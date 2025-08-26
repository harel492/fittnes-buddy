import "./Header.css";
import { Link, useNavigate } from "react-router-dom";
import { GiHamburgerMenu } from "react-icons/gi";
import { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { GiMuscleUp } from "react-icons/gi";

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
    setIsMenuOpen(false);
  };

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const closeMenu = () => {
    setIsMenuOpen(false);
  };

  return (
    <header className="header">
      <div className="container">
        <div className="header-content">
          <Link to="/" className="logo" onClick={closeMenu}>
            <span className="fitness-icon">
              Fitness Buddy <GiMuscleUp size={20} />
            </span>
          </Link>

          {/* desktop navigation */}
          <nav className="nav-desktop">
            <Link to="/" className="nav-link">
              Home
            </Link>
            <Link to="/about" className="nav-link">
              About
            </Link>

            {/* Protected navigation links - only show when authenticated */}
            {isAuthenticated && (
              <>
                {user?.role === "ADMIN" ? (
                  // Admin users only see Admin tab
                  <Link to="/admin" className="nav-link">
                    Admin
                  </Link>
                ) : (
                  // Regular users see all other tabs
                  <>
                    <Link to="/control-pannel" className="nav-link">
                      Control Panel
                    </Link>
                    <Link to="/goals" className="nav-link">
                      Goals
                    </Link>
                    <Link to="/profile" className="nav-link">
                      Profile
                    </Link>
                    <Link to="/progress" className="nav-link">
                      Progress
                    </Link>
                  </>
                )}
              </>
            )}

            {isAuthenticated && user ? (
              <div className="user-menu">
                <span className="user-name">Hello, {user.name}</span>
                <button
                  className="btn btn-outline btn-sm"
                  onClick={handleLogout}
                >
                  Logout
                </button>
              </div>
            ) : (
              <div className="auth-buttons">
                <Link to="/login" className="btn btn-outline">
                  Login
                </Link>
                <Link to="/register" className="btn btn-primary">
                  Register
                </Link>
              </div>
            )}
          </nav>

          <button className="mobile-menu-btn" onClick={toggleMenu}>
            <GiHamburgerMenu />
          </button>
        </div>

        {/* mobile navigation */}

        <nav className={`nav-mobile ${isMenuOpen ? "nav-mobile-open" : ""}`}>
          <Link to="/" className="nav-link-mobile" onClick={closeMenu}>
            Home
          </Link>
          <Link to="/about" className="nav-link-mobile" onClick={closeMenu}>
            About
          </Link>

          {/* Protected mobile navigation links - only show when authenticated */}
          {isAuthenticated && (
            <>
              {user?.role === "ADMIN" ? (
                // Admin users only see Admin tab
                <Link
                  to="/admin"
                  className="nav-link-mobile"
                  onClick={closeMenu}
                >
                  Admin
                </Link>
              ) : (
                // Regular users see all other tabs
                <>
                  <Link
                    to="/control-pannel"
                    className="nav-link-mobile"
                    onClick={closeMenu}
                  >
                    Control Panel
                  </Link>
                  <Link
                    to="/goals"
                    className="nav-link-mobile"
                    onClick={closeMenu}
                  >
                    Goals
                  </Link>
                  <Link
                    to="/profile"
                    className="nav-link-mobile"
                    onClick={closeMenu}
                  >
                    Profile
                  </Link>
                  <Link
                    to="/progress"
                    className="nav-link-mobile"
                    onClick={closeMenu}
                  >
                    Progress
                  </Link>
                </>
              )}
            </>
          )}

          {isAuthenticated && user ? (
            <div className="mobile-user-menu">
              <span className="mobile-user-name">Hello, {user.name}</span>
              <button
                className="btn btn-outline mobile-logout"
                onClick={handleLogout}
              >
                Logout
              </button>
            </div>
          ) : (
            <div className="mobile-auth-buttons">
              <Link to="/login" className="btn btn-outline" onClick={closeMenu}>
                Login
              </Link>
              <Link
                to="/register"
                className="btn btn-primary"
                onClick={closeMenu}
              >
                Register
              </Link>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}
