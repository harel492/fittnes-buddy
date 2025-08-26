import express from "express";
import { body, validationResult, query } from "express-validator";
import Goal from "../../models/Goal.js";
import { protect, authorize } from "../middleware/auth.js";

const router = express.Router();

// Apply authentication to all routes
router.use(protect);

router.get(
  "/",
  [
    query("page")
      .optional()
      .isInt({ min: 1 })
      .withMessage("Page must be a positive integer"),
    query("limit")
      .optional()
      .isInt({ min: 1, max: 100 })
      .withMessage("Limit must be between 1 and 100"),
    query("status")
      .optional()
      .isIn(["active", "completed", "paused", "cancelled"])
      .withMessage("Invalid status"),
    query("category").optional().trim(),
    query("sortBy")
      .optional()
      .isIn(["createdAt", "deadline", "title", "progress"])
      .withMessage("Invalid sort field"),
    query("sortOrder")
      .optional()
      .isIn(["asc", "desc"])
      .withMessage("Sort order must be asc or desc"),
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

      const {
        page = 1,
        limit = 10,
        status,
        category,
        sortBy = "createdAt",
        sortOrder = "desc",
      } = req.query;

      // Build query
      const query = { userId: req.user._id };
      if (status) query.status = status;
      if (category) query.category = category;

      // Build sort object
      const sort = {};
      sort[sortBy] = sortOrder === "asc" ? 1 : -1;

      // Execute query with pagination
      const skip = (page - 1) * limit;
      const goals = await Goal.find(query)
        .sort(sort)
        .skip(skip)
        .limit(parseInt(limit))
        .populate("userId", "name email");

      // Get total count for pagination
      const total = await Goal.countDocuments(query);
      const totalPages = Math.ceil(total / limit);

      res.json({
        success: true,
        data: goals,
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
      console.error("Get goals error:", error);
      res.status(500).json({
        success: false,
        error: {
          message: "Server error while fetching goals",
        },
      });
    }
  }
);

router.get("/:id", async (req, res) => {
  try {
    const goal = await Goal.findOne({
      _id: req.params.id,
      userId: req.user._id,
    }).populate("userId", "name email");

    if (!goal) {
      return res.status(404).json({
        success: false,
        error: {
          message: "Goal not found",
        },
      });
    }

    res.json({
      success: true,
      data: goal,
    });
  } catch (error) {
    console.error("Get goal error:", error);
    res.status(500).json({
      success: false,
      error: {
        message: "Server error while fetching goal",
      },
    });
  }
});

router.post(
  "/",
  [
    body("title")
      .trim()
      .isLength({ min: 1, max: 200 })
      .withMessage("Title must be between 1 and 200 characters"),
    body("category")
      .isIn([
        "Weight Loss",
        "Muscle Building",
        "Cardio",
        "Health",
        "Flexibility",
        "Nutrition",
      ])
      .withMessage("Invalid category"),
    body("target")
      .isFloat({ min: 0 })
      .withMessage("Target must be a positive number"),
    body("unit")
      .isIn([
        "kg",
        "lbs",
        "days",
        "reps",
        "minutes",
        "hours",
        "km",
        "miles",
        "sessions",
      ])
      .withMessage("Invalid unit"),
    body("deadline").isISO8601().withMessage("Deadline must be a valid date"),
    body("description")
      .optional()
      .trim()
      .isLength({ max: 500 })
      .withMessage("Description cannot exceed 500 characters"),
    body("milestones")
      .optional()
      .isArray()
      .withMessage("Milestones must be an array"),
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

      const {
        title,
        category,
        target,
        unit,
        deadline,
        description,
        milestones,
      } = req.body;

      // Get category icon
      const categoryIcons = {
        "Weight Loss": "fas fa-weight",
        "Muscle Building": "fas fa-dumbbell",
        Cardio: "fas fa-running",
        Health: "fas fa-heart",
        Flexibility: "fas fa-child",
        Nutrition: "fas fa-apple-alt",
      };

      const goal = await Goal.create({
        userId: req.user._id,
        title,
        category,
        target,
        unit,
        deadline: new Date(deadline),
        description,
        milestones: milestones || [],
        icon: categoryIcons[category] || "fas fa-target",
      });

      res.status(201).json({
        success: true,
        data: goal,
      });
    } catch (error) {
      console.error("Create goal error:", error);
      res.status(500).json({
        success: false,
        error: {
          message: "Server error while creating goal",
        },
      });
    }
  }
);

router.patch(
  "/:id",
  [
    body("title")
      .optional()
      .trim()
      .isLength({ min: 1, max: 200 })
      .withMessage("Title must be between 1 and 200 characters"),
    body("category")
      .optional()
      .isIn([
        "Weight Loss",
        "Muscle Building",
        "Cardio",
        "Health",
        "Flexibility",
        "Nutrition",
      ])
      .withMessage("Invalid category"),
    body("target")
      .optional()
      .isFloat({ min: 0 })
      .withMessage("Target must be a positive number"),
    body("unit")
      .optional()
      .isIn([
        "kg",
        "lbs",
        "days",
        "reps",
        "minutes",
        "hours",
        "km",
        "miles",
        "sessions",
      ])
      .withMessage("Invalid unit"),
    body("deadline")
      .optional()
      .isISO8601()
      .withMessage("Deadline must be a valid date"),
    body("description")
      .optional()
      .trim()
      .isLength({ max: 500 })
      .withMessage("Description cannot exceed 500 characters"),
    body("status")
      .optional()
      .isIn(["active", "completed", "paused", "cancelled"])
      .withMessage("Invalid status"),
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

      const goal = await Goal.findOne({
        _id: req.params.id,
        userId: req.user._id,
      });

      if (!goal) {
        return res.status(404).json({
          success: false,
          error: {
            message: "Goal not found",
          },
        });
      }

      // Update fields
      Object.keys(req.body).forEach((key) => {
        if (key === "deadline") {
          goal[key] = new Date(req.body[key]);
        } else {
          goal[key] = req.body[key];
        }
      });

      await goal.save();

      res.json({
        success: true,
        data: goal,
      });
    } catch (error) {
      console.error("Update goal error:", error);
      res.status(500).json({
        success: false,
        error: {
          message: "Server error while updating goal",
        },
      });
    }
  }
);

router.patch(
  "/:id/progress",
  [
    body("current")
      .isFloat({ min: 0 })
      .withMessage("Current progress must be a positive number"),
    body("notes")
      .optional()
      .trim()
      .isLength({ max: 500 })
      .withMessage("Notes cannot exceed 500 characters"),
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

      const goal = await Goal.findOne({
        _id: req.params.id,
        userId: req.user._id,
      });

      if (!goal) {
        return res.status(404).json({
          success: false,
          error: {
            message: "Goal not found",
          },
        });
      }

      const { current, notes } = req.body;
      await goal.updateProgress(current, notes);

      res.json({
        success: true,
        data: goal,
      });
    } catch (error) {
      console.error("Update progress error:", error);
      res.status(500).json({
        success: false,
        error: {
          message: "Server error while updating progress",
        },
      });
    }
  }
);

router.delete("/:id", async (req, res) => {
  try {
    const goal = await Goal.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!goal) {
      return res.status(404).json({
        success: false,
        error: {
          message: "Goal not found",
        },
      });
    }

    res.json({
      success: true,
      message: "Goal deleted successfully",
    });
  } catch (error) {
    console.error("Delete goal error:", error);
    res.status(500).json({
      success: false,
      error: {
        message: "Server error while deleting goal",
      },
    });
  }
});

router.get("/stats/overview", async (req, res) => {
  try {
    const stats = await Goal.aggregate([
      { $match: { userId: req.user._id } },
      {
        $group: {
          _id: null,
          totalGoals: { $sum: 1 },
          activeGoals: {
            $sum: { $cond: [{ $eq: ["$status", "active"] }, 1, 0] },
          },
          completedGoals: {
            $sum: { $cond: [{ $eq: ["$status", "completed"] }, 1, 0] },
          },
          pausedGoals: {
            $sum: { $cond: [{ $eq: ["$status", "paused"] }, 1, 0] },
          },
          cancelledGoals: {
            $sum: { $cond: [{ $eq: ["$status", "cancelled"] }, 1, 0] },
          },
          averageProgress: { $avg: { $divide: ["$current", "$target"] } },
        },
      },
    ]);

    const categoryStats = await Goal.aggregate([
      { $match: { userId: req.user._id } },
      {
        $group: {
          _id: "$category",
          count: { $sum: 1 },
          completed: {
            $sum: { $cond: [{ $eq: ["$status", "completed"] }, 1, 0] },
          },
        },
      },
    ]);

    res.json({
      success: true,
      data: {
        overview: stats[0] || {
          totalGoals: 0,
          activeGoals: 0,
          completedGoals: 0,
          pausedGoals: 0,
          cancelledGoals: 0,
          averageProgress: 0,
        },
        byCategory: categoryStats,
      },
    });
  } catch (error) {
    console.error("Get goal stats error:", error);
    res.status(500).json({
      success: false,
      error: {
        message: "Server error while fetching goal statistics",
      },
    });
  }
});

export default router;
