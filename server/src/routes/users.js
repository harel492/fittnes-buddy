import express from "express";
import { body, validationResult, query } from "express-validator";
import User from "../../models/User.js";
import { protect, authorize } from "../middleware/auth.js";

const router = express.Router();

// Apply authentication to all routes
router.use(protect);

router.get("/profile", async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    res.json({
      success: true,
      data: user,
    });
  } catch (error) {
    console.error("Get profile error:", error);
    res.status(500).json({
      success: false,
      error: {
        message: "Server error while fetching profile",
      },
    });
  }
});

router.patch(
  "/profile",
  [
    body("name")
      .optional()
      .trim()
      .isLength({ min: 2, max: 100 })
      .withMessage("Name must be between 2 and 100 characters"),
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
    body("phone").optional().trim(),
    body("emergencyContact").optional().trim(),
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

      const user = await User.findById(req.user._id);
      if (!user) {
        return res.status(404).json({
          success: false,
          error: {
            message: "User not found",
          },
        });
      }

      // Update fields
      Object.keys(req.body).forEach((key) => {
        if (req.body[key] !== undefined) {
          user[key] = req.body[key];
        }
      });

      await user.save();

      res.json({
        success: true,
        data: user,
      });
    } catch (error) {
      console.error("Update profile error:", error);
      res.status(500).json({
        success: false,
        error: {
          message: "Server error while updating profile",
        },
      });
    }
  }
);

router.get(
  "/",
  authorize("ADMIN"),
  [
    query("page")
      .optional()
      .isInt({ min: 1 })
      .withMessage("Page must be a positive integer"),
    query("limit")
      .optional()
      .isInt({ min: 1, max: 100 })
      .withMessage("Limit must be between 1 and 100"),
    query("role")
      .optional()
      .isIn(["USER", "ADMIN"])
      .withMessage("Invalid role"),
    query("search").optional().trim(),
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

      const { page = 1, limit = 10, role, search } = req.query;

      // Build query
      const query = {};
      if (role) query.role = role;
      if (search) {
        query.$or = [
          { name: { $regex: search, $options: "i" } },
          { email: { $regex: search, $options: "i" } },
        ];
      }

      // Execute query with pagination
      const skip = (page - 1) * limit;
      const users = await User.find(query)
        .select(
          "-password -refreshTokens -emailVerificationToken -passwordResetToken"
        )
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit));

      // Get total count for pagination
      const total = await User.countDocuments(query);
      const totalPages = Math.ceil(total / limit);

      res.json({
        success: true,
        data: users,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          totalPages,
          hasNext: page < totalPages,
          hasPrev: page > 1,
        },
      });
    } catch (error) {
      console.error("Get users error:", error);
      res.status(500).json({
        success: false,
        error: {
          message: "Server error while fetching users",
        },
      });
    }
  }
);

router.get("/:id", authorize("ADMIN"), async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select(
      "-password -refreshTokens -emailVerificationToken -passwordResetToken"
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        error: {
          message: "User not found",
        },
      });
    }

    res.json({
      success: true,
      data: user,
    });
  } catch (error) {
    console.error("Get user error:", error);
    res.status(500).json({
      success: false,
      error: {
        message: "Server error while fetching user",
      },
    });
  }
});

router.patch(
  "/:id",
  authorize("ADMIN"),
  [
    body("role").optional().isIn(["USER", "ADMIN"]).withMessage("Invalid role"),
    body("isActive")
      .optional()
      .isBoolean()
      .withMessage("isActive must be a boolean"),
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

      const user = await User.findById(req.params.id);
      if (!user) {
        return res.status(404).json({
          success: false,
          error: {
            message: "User not found",
          },
        });
      }

      // Update fields
      Object.keys(req.body).forEach((key) => {
        if (req.body[key] !== undefined) {
          user[key] = req.body[key];
        }
      });

      await user.save();

      res.json({
        success: true,
        data: user,
      });
    } catch (error) {
      console.error("Update user error:", error);
      res.status(500).json({
        success: false,
        error: {
          message: "Server error while updating user",
        },
      });
    }
  }
);

router.delete("/:id", authorize("ADMIN"), async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        error: {
          message: "User not found",
        },
      });
    }

    // Prevent admin from deleting themselves
    if (user._id.toString() === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        error: {
          message: "Cannot delete your own account",
        },
      });
    }

    await User.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: "User deleted successfully",
    });
  } catch (error) {
    console.error("Delete user error:", error);
    res.status(500).json({
      success: false,
      error: {
        message: "Server error while deleting user",
      },
    });
  }
});

export default router;
