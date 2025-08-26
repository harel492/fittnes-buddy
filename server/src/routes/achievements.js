import express from "express";
import { body, validationResult } from "express-validator";
import Achievement from "../../models/Achievement.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

// Apply authentication to all routes
router.use(protect);

router.get("/", async (req, res) => {
  try {
    const { earned = null } = req.query;

    let query = { userId: req.user._id };
    if (earned !== null) {
      query.unlocked = earned === "true"; // Model uses 'unlocked' not 'earned'
    }

    const achievements = await Achievement.find(query).sort({
      unlockedAt: -1, // Model uses 'unlockedAt' not 'earnedAt'
      createdAt: -1,
    });

    res.json({
      success: true,
      data: achievements,
    });
  } catch (error) {
    console.error("Get achievements error:", error);
    res.status(500).json({
      success: false,
      error: {
        message: "Server error while fetching achievements",
      },
    });
  }
});

router.post(
  "/",
  [
    body("name").notEmpty().withMessage("Achievement name is required"),
    body("description")
      .notEmpty()
      .withMessage("Achievement description is required"),
    body("category")
      .optional()
      .isIn(["workout", "goal", "streak", "milestone", "social", "special"])
      .withMessage("Invalid category"),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          error: {
            message: "Validation failed",
            details: errors.array(),
          },
        });
      }

      const { name, description, category, target, icon, rarity } = req.body;

      const achievement = await Achievement.create({
        userId: req.user._id,
        name,
        description,
        category: category || "milestone", // Model uses 'category' not 'type'
        requirements: {
          type: "count", // Default requirement type
          target: target || 1,
        },
        progress: {
          current: 0,
          max: target || 1,
        },
        icon: icon || "fas fa-trophy",
        rarity: rarity || "common", // Model uses 'rarity' not 'difficulty'
        unlocked: false,
      });

      res.status(201).json({
        success: true,
        data: achievement,
      });
    } catch (error) {
      console.error("Create achievement error:", error);
      res.status(500).json({
        success: false,
        error: {
          message: "Server error while creating achievement",
        },
      });
    }
  }
);

router.patch("/:id/earn", async (req, res) => {
  try {
    const achievement = await Achievement.findById(req.params.id);

    if (!achievement) {
      return res.status(404).json({
        success: false,
        error: {
          message: "Achievement not found",
        },
      });
    }

    // Make sure user owns achievement
    if (achievement.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        error: {
          message: "Not authorized to earn this achievement",
        },
      });
    }

    if (achievement.unlocked) {
      return res.status(400).json({
        success: false,
        error: {
          message: "Achievement already unlocked",
        },
      });
    }

    // Use the model's unlock method
    await achievement.unlock();

    res.json({
      success: true,
      data: achievement,
    });
  } catch (error) {
    console.error("Earn achievement error:", error);
    res.status(500).json({
      success: false,
      error: {
        message: "Server error while earning achievement",
      },
    });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const achievement = await Achievement.findById(req.params.id);

    if (!achievement) {
      return res.status(404).json({
        success: false,
        error: {
          message: "Achievement not found",
        },
      });
    }

    // Make sure user owns achievement
    if (achievement.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        error: {
          message: "Not authorized to delete this achievement",
        },
      });
    }

    await Achievement.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      data: {},
    });
  } catch (error) {
    console.error("Delete achievement error:", error);
    res.status(500).json({
      success: false,
      error: {
        message: "Server error while deleting achievement",
      },
    });
  }
});

export default router;
