import express from "express";
import { body, validationResult } from "express-validator";
import Progress from "../../models/Progress.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

// Apply authentication to all routes
router.use(protect);

// @desc    Get user progress
// @route   GET /api/v1/progress
// @access  Private
router.get("/", async (req, res) => {
  try {
    const progress = await Progress.find({ userId: req.user._id })
      .sort({ date: -1 })
      .limit(50);

    res.json({
      success: true,
      data: progress,
    });
  } catch (error) {
    console.error("Get progress error:", error);
    res.status(500).json({
      success: false,
      error: {
        message: "Server error while fetching progress",
      },
    });
  }
});

// @desc    Create progress entry
// @route   POST /api/v1/progress
// @access  Private
router.post(
  "/",
  [
    body("type").notEmpty().withMessage("Progress type is required"),
    body("value").isNumeric().withMessage("Value must be a number"),
    body("date").isISO8601().withMessage("Valid date is required"),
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

      const { type, value, unit, date, notes } = req.body;

      const progress = await Progress.create({
        userId: req.user._id,
        type,
        value,
        unit,
        date,
        notes,
      });

      res.status(201).json({
        success: true,
        data: progress,
      });
    } catch (error) {
      console.error("Create progress error:", error);
      res.status(500).json({
        success: false,
        error: {
          message: "Server error while creating progress entry",
        },
      });
    }
  }
);

// @desc    Update progress entry
// @route   PUT /api/v1/progress/:id
// @access  Private
router.put("/:id", async (req, res) => {
  try {
    let progress = await Progress.findById(req.params.id);

    if (!progress) {
      return res.status(404).json({
        success: false,
        error: {
          message: "Progress entry not found",
        },
      });
    }

    // Make sure user owns progress entry
    if (progress.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        error: {
          message: "Not authorized to update this progress entry",
        },
      });
    }

    progress = await Progress.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    res.json({
      success: true,
      data: progress,
    });
  } catch (error) {
    console.error("Update progress error:", error);
    res.status(500).json({
      success: false,
      error: {
        message: "Server error while updating progress entry",
      },
    });
  }
});

// @desc    Delete progress entry
// @route   DELETE /api/v1/progress/:id
// @access  Private
router.delete("/:id", async (req, res) => {
  try {
    const progress = await Progress.findById(req.params.id);

    if (!progress) {
      return res.status(404).json({
        success: false,
        error: {
          message: "Progress entry not found",
        },
      });
    }

    // Make sure user owns progress entry
    if (progress.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        error: {
          message: "Not authorized to delete this progress entry",
        },
      });
    }

    await Progress.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      data: {},
    });
  } catch (error) {
    console.error("Delete progress error:", error);
    res.status(500).json({
      success: false,
      error: {
        message: "Server error while deleting progress entry",
      },
    });
  }
});

export default router;
