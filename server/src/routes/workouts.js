import express from "express";
import { body, validationResult } from "express-validator";
import Workout from "../../models/Workout.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

router.use(protect);

router.get("/", async (req, res) => {
  try {
    const { limit = 10, page = 1, status } = req.query;

    let query = { userId: req.user._id };
    if (status) {
      query.status = status;
    }

    const workouts = await Workout.find(query)
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit));

    res.json({
      success: true,
      data: workouts,
    });
  } catch (error) {
    console.error("Get workouts error:", error);
    res.status(500).json({
      success: false,
      error: {
        message: "Server error while fetching workouts",
      },
    });
  }
});

router.post(
  "/",
  [
    body("name").notEmpty().withMessage("Workout name is required"),
    body("type").notEmpty().withMessage("Workout type is required"),
    body("duration")
      .optional()
      .isNumeric()
      .withMessage("Duration must be a number"),
    body("caloriesBurned")
      .optional()
      .isNumeric()
      .withMessage("Calories burned must be a number"),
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

      const { name, type, duration, caloriesBurned, exercises, notes } =
        req.body;

      const workout = await Workout.create({
        userId: req.user._id,
        title: name,
        type,
        duration: duration || 30,
        caloriesBurned: caloriesBurned || 0,
        exercises: exercises || [],
        notes: notes || "",
        completed: false,
      });

      res.status(201).json({
        success: true,
        data: workout,
      });
    } catch (error) {
      console.error("Create workout error:", error);
      res.status(500).json({
        success: false,
        error: {
          message: "Server error while creating workout",
        },
      });
    }
  }
);

router.put("/:id", async (req, res) => {
  try {
    let workout = await Workout.findById(req.params.id);

    if (!workout) {
      return res.status(404).json({
        success: false,
        error: {
          message: "Workout not found",
        },
      });
    }

    // Make sure user owns workout
    if (workout.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        error: {
          message: "Not authorized to update this workout",
        },
      });
    }

    workout = await Workout.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    res.json({
      success: true,
      data: workout,
    });
  } catch (error) {
    console.error("Update workout error:", error);
    res.status(500).json({
      success: false,
      error: {
        message: "Server error while updating workout",
      },
    });
  }
});

router.patch("/:id/complete", async (req, res) => {
  try {
    const workout = await Workout.findById(req.params.id);

    if (!workout) {
      return res.status(404).json({
        success: false,
        error: {
          message: "Workout not found",
        },
      });
    }

    // Make sure user owns workout
    if (workout.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        error: {
          message: "Not authorized to complete this workout",
        },
      });
    }

    const { duration, caloriesBurned, notes } = req.body;

    workout.completed = true;
    workout.completedAt = new Date();

    if (duration !== undefined) workout.duration = duration;
    if (caloriesBurned !== undefined) workout.caloriesBurned = caloriesBurned;
    if (notes !== undefined) workout.notes = notes;

    await workout.save();

    res.json({
      success: true,
      data: workout,
    });
  } catch (error) {
    console.error("Complete workout error:", error);
    res.status(500).json({
      success: false,
      error: {
        message: "Server error while completing workout",
      },
    });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const workout = await Workout.findById(req.params.id);

    if (!workout) {
      return res.status(404).json({
        success: false,
        error: {
          message: "Workout not found",
        },
      });
    }

    // Make sure user owns workout
    if (workout.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        error: {
          message: "Not authorized to delete this workout",
        },
      });
    }

    await Workout.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      data: {},
    });
  } catch (error) {
    console.error("Delete workout error:", error);
    res.status(500).json({
      success: false,
      error: {
        message: "Server error while deleting workout",
      },
    });
  }
});

export default router;
