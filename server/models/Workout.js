import mongoose from "mongoose";

const workoutSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User ID is required"],
    },
    type: {
      type: String,
      required: [true, "Workout type is required"],
      enum: [
        "cardio",
        "strength",
        "flexibility",
        "hiit",
        "yoga",
        "pilates",
        "sports",
        "other",
      ],
    },
    title: {
      type: String,
      required: [true, "Workout title is required"],
      trim: true,
      maxlength: [200, "Title cannot exceed 200 characters"],
    },
    duration: {
      type: Number,
      required: [true, "Duration is required"],
      min: [1, "Duration must be at least 1 minute"],
    },
    caloriesBurned: {
      type: Number,
      min: [0, "Calories burned cannot be negative"],
    },
    difficulty: {
      type: String,
      enum: ["beginner", "intermediate", "advanced"],
      default: "intermediate",
    },
    equipment: [
      {
        type: String,
        enum: [
          "bodyweight",
          "dumbbells",
          "barbell",
          "resistance_bands",
          "kettlebell",
          "gym",
          "other",
        ],
      },
    ],
    exercises: [
      {
        name: {
          type: String,
          required: true,
        },
        sets: Number,
        reps: Number,
        weight: Number,
        duration: Number,
        restTime: Number,
        notes: String,
      },
    ],
    notes: {
      type: String,
      trim: true,
      maxlength: [1000, "Notes cannot exceed 1000 characters"],
    },
    rating: {
      type: Number,
      min: [1, "Rating must be at least 1"],
      max: [5, "Rating cannot exceed 5"],
    },
    completed: {
      type: Boolean,
      default: false,
    },
    completedAt: Date,
    scheduledFor: Date,
    tags: [String],
  },
  {
    timestamps: true,
  }
);

workoutSchema.index({ userId: 1, completed: 1 });
workoutSchema.index({ userId: 1, type: 1 });
workoutSchema.index({ userId: 1, scheduledFor: 1 });
workoutSchema.index({ completedAt: 1 });

workoutSchema.virtual("status").get(function () {
  if (this.completed) return "completed";
  if (this.scheduledFor && this.scheduledFor > new Date()) return "scheduled";
  return "in_progress";
});

workoutSchema.methods.completeWorkout = function () {
  this.completed = true;
  this.completedAt = new Date();
  return this.save();
};

workoutSchema.methods.calculateCalories = function (
  userWeight,
  userHeight,
  userAge,
  userGender
) {
  const metValues = {
    cardio: 8,
    strength: 5,
    flexibility: 2.5,
    hiit: 12,
    yoga: 3,
    pilates: 3,
    sports: 7,
    other: 5,
  };

  const met = metValues[this.type] || 5;
  const durationHours = this.duration / 60;

  let bmr;
  if (userGender === "male") {
    bmr = 88.362 + 13.397 * userWeight + 4.799 * userHeight - 5.677 * userAge;
  } else {
    bmr = 447.593 + 9.247 * userWeight + 3.098 * userHeight - 4.33 * userAge;
  }

  const caloriesPerHour = bmr / 24;
  return Math.round(caloriesPerHour * met * durationHours);
};

export default mongoose.model("Workout", workoutSchema);
