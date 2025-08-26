import express from "express";
import { body, validationResult } from "express-validator";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import User from "../../models/User.js";
import UserSettings from "../../models/UserSettings.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

// Generate JWT Token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || "15m",
  });
};

// Generate Refresh Token
const generateRefreshToken = () => {
  return crypto.randomBytes(40).toString("hex");
};

// Set token cookie
const sendTokenResponse = (user, statusCode, res) => {
  const accessToken = generateToken(user._id);
  const refreshToken = generateRefreshToken();

  // Add refresh token to user's refresh tokens array
  user.refreshTokens.push({
    token: refreshToken,
    expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
    deviceInfo: "Web App",
  });
  user.save();

  const options = {
    expires: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
  };

  res
    .status(statusCode)
    .cookie("refreshToken", refreshToken, options)
    .cookie("accessToken", accessToken, { ...options, maxAge: 15 * 60 * 1000 }) // 15 minutes
    .json({
      success: true,
      accessToken,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
};

router.post(
  "/register",
  [
    body("name")
      .trim()
      .isLength({ min: 2, max: 100 })
      .withMessage("Name must be between 2 and 100 characters"),
    body("email")
      .isEmail()
      .normalizeEmail()
      .withMessage("Please provide a valid email"),
    body("password")
      .isLength({ min: 8 })
      .withMessage("Password must be at least 8 characters"),
    body("age")
      .isInt({ min: 13, max: 120 })
      .withMessage("Age must be between 13 and 120"),
    body("gender")
      .isIn(["male", "female", "other"])
      .withMessage("Gender must be male, female, or other"),
    body("height")
      .optional()
      .isInt({ min: 100, max: 250 })
      .withMessage("Height must be between 100 and 250 cm"),
    body("weight")
      .optional()
      .isInt({ min: 30, max: 200 })
      .withMessage("Weight must be between 30 and 200 kg"),
    body("activityLevel")
      .optional()
      .isIn(["sedentary", "light", "moderate", "active", "very_active"])
      .withMessage("Invalid activity level"),
    body("fitnessGoal")
      .optional()
      .isIn([
        "weight_loss",
        "muscle_gain",
        "maintenance",
        "endurance",
        "strength",
      ])
      .withMessage("Invalid fitness goal"),
  ],
  async (req, res) => {
    try {
      // Check for validation errors
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          error: {
            message: "Validation error",
            details: errors.array(),
          },
        });
      }

      const {
        name,
        email,
        password,
        age,
        gender,
        height,
        weight,
        activityLevel,
        fitnessGoal,
      } = req.body;

      // Check if user already exists
      const existingUser = await User.findOne({ email });
      if (existingUser) {
        return res.status(400).json({
          success: false,
          error: {
            message: "User with this email already exists",
          },
        });
      }

      // Create user
      const user = await User.create({
        name,
        email,
        password,
        age,
        gender,
        height,
        weight,
        activityLevel,
        fitnessGoal,
      });

      // Create default user settings
      await UserSettings.create({
        userId: user._id,
      });

      // Generate verification token (optional for now)
      const verificationToken = crypto.randomBytes(20).toString("hex");
      user.emailVerificationToken = verificationToken;
      user.emailVerificationExpires = Date.now() + 24 * 60 * 60 * 1000; // 24 hours
      await user.save();

      sendTokenResponse(user, 201, res);
    } catch (error) {
      console.error("Registration error:", error);
      res.status(500).json({
        success: false,
        error: {
          message: "Server error during registration",
        },
      });
    }
  }
);

router.post(
  "/login",
  [
    body("email")
      .isEmail()
      .normalizeEmail()
      .withMessage("Please provide a valid email"),
    body("password").notEmpty().withMessage("Password is required"),
  ],
  async (req, res) => {
    try {
      // Check for validation errors
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          error: {
            message: "Validation error",
            details: errors.array(),
          },
        });
      }

      const { email, password } = req.body;

      // Check if user exists and password is correct
      const user = await User.findOne({ email }).select("+password");
      if (!user) {
        return res.status(401).json({
          success: false,
          error: {
            message: "Invalid credentials",
          },
        });
      }

      const isMatch = await user.comparePassword(password);
      if (!isMatch) {
        return res.status(401).json({
          success: false,
          error: {
            message: "Invalid credentials",
          },
        });
      }

      // Check if user is active
      if (!user.isActive) {
        return res.status(401).json({
          success: false,
          error: {
            message: "Account is deactivated",
          },
        });
      }

      // Update last login
      user.lastLogin = new Date();
      await user.save();

      sendTokenResponse(user, 200, res);
    } catch (error) {
      console.error("Login error:", error);
      res.status(500).json({
        success: false,
        error: {
          message: "Server error during login",
        },
      });
    }
  }
);

router.post("/refresh", async (req, res) => {
  try {
    const { refreshToken } = req.cookies;

    if (!refreshToken) {
      return res.status(401).json({
        success: false,
        error: {
          message: "Refresh token not provided",
        },
      });
    }

    // Find user with this refresh token
    const user = await User.findOne({
      "refreshTokens.token": refreshToken,
      "refreshTokens.expiresAt": { $gt: new Date() },
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        error: {
          message: "Invalid or expired refresh token",
        },
      });
    }

    // Generate new access token
    const accessToken = generateToken(user._id);

    // Set new access token cookie
    res.cookie("accessToken", accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 15 * 60 * 1000, // 15 minutes
    });

    res.json({
      success: true,
      accessToken,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Token refresh error:", error);
    res.status(500).json({
      success: false,
      error: {
        message: "Server error during token refresh",
      },
    });
  }
});

router.post("/logout", protect, async (req, res) => {
  try {
    // Remove refresh token from user's tokens array
    const { refreshToken } = req.cookies;
    if (refreshToken) {
      req.user.refreshTokens = req.user.refreshTokens.filter(
        (token) => token.token !== refreshToken
      );
      await req.user.save();
    }

    // Clear cookies
    res.clearCookie("accessToken");
    res.clearCookie("refreshToken");

    res.json({
      success: true,
      message: "Logged out successfully",
    });
  } catch (error) {
    console.error("Logout error:", error);
    res.status(500).json({
      success: false,
      error: {
        message: "Server error during logout",
      },
    });
  }
});

router.post(
  "/forgot-password",
  [
    body("email")
      .isEmail()
      .normalizeEmail()
      .withMessage("Please provide a valid email"),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          error: {
            message: "Validation error",
            details: errors.array(),
          },
        });
      }

      const { email } = req.body;

      const user = await User.findOne({ email });
      if (!user) {
        return res.status(404).json({
          success: false,
          error: {
            message: "User not found",
          },
        });
      }

      // Generate reset token
      const resetToken = crypto.randomBytes(20).toString("hex");
      user.passwordResetToken = resetToken;
      user.passwordResetExpires = Date.now() + 10 * 60 * 1000; // 10 minutes
      await user.save();

      // TODO: Send email with reset link
      // For now, just return success
      res.json({
        success: true,
        message: "Password reset email sent",
      });
    } catch (error) {
      console.error("Forgot password error:", error);
      res.status(500).json({
        success: false,
        error: {
          message: "Server error during password reset request",
        },
      });
    }
  }
);

router.post(
  "/reset-password",
  [
    body("token").notEmpty().withMessage("Reset token is required"),
    body("password")
      .isLength({ min: 8 })
      .withMessage("Password must be at least 8 characters"),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          error: {
            message: "Validation error",
            details: errors.array(),
          },
        });
      }

      const { token, password } = req.body;

      // Find user with valid reset token
      const user = await User.findOne({
        passwordResetToken: token,
        passwordResetExpires: { $gt: Date.now() },
      });

      if (!user) {
        return res.status(400).json({
          success: false,
          error: {
            message: "Invalid or expired reset token",
          },
        });
      }

      // Update password and clear reset token
      user.password = password;
      user.passwordResetToken = undefined;
      user.passwordResetExpires = undefined;
      await user.save();

      res.json({
        success: true,
        message: "Password reset successful",
      });
    } catch (error) {
      console.error("Reset password error:", error);
      res.status(500).json({
        success: false,
        error: {
          message: "Server error during password reset",
        },
      });
    }
  }
);

router.get("/me", protect, async (req, res) => {
  try {
    res.json({
      success: true,
      user: req.user,
    });
  } catch (error) {
    console.error("Get current user error:", error);
    res.status(500).json({
      success: false,
      error: {
        message: "Server error while getting user information",
      },
    });
  }
});

export default router;
