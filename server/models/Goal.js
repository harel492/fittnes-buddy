import mongoose from "mongoose";

const goalSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User ID is required"],
    },
    title: {
      type: String,
      required: [true, "Goal title is required"],
      trim: true,
      maxlength: [200, "Goal title cannot exceed 200 characters"],
    },
    category: {
      type: String,
      required: [true, "Goal category is required"],
      enum: [
        "Weight Loss",
        "Muscle Building",
        "Cardio",
        "Health",
        "Flexibility",
        "Nutrition",
      ],
    },
    target: {
      type: Number,
      required: [true, "Target value is required"],
      min: [0, "Target value must be positive"],
    },
    current: {
      type: Number,
      default: 0,
      min: [0, "Current value cannot be negative"],
    },
    unit: {
      type: String,
      required: [true, "Unit is required"],
      enum: [
        "kg",
        "lbs",
        "days",
        "reps",
        "minutes",
        "hours",
        "km",
        "miles",
        "sessions",
      ],
    },
    deadline: {
      type: Date,
      required: [true, "Deadline is required"],
    },
    status: {
      type: String,
      enum: ["active", "completed", "paused", "cancelled"],
      default: "active",
    },
    icon: {
      type: String,
      default: "fas fa-target",
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, "Description cannot exceed 500 characters"],
    },
    milestones: [
      {
        value: Number,
        description: String,
        achieved: {
          type: Boolean,
          default: false,
        },
      },
    ],
    progressHistory: [
      {
        value: Number,
        date: {
          type: Date,
          default: Date.now,
        },
        notes: String,
      },
    ],
  },
  {
    timestamps: true,
  }
);

// Indexes for efficient queries
goalSchema.index({ userId: 1, status: 1 });
goalSchema.index({ userId: 1, category: 1 });
goalSchema.index({ deadline: 1 });

// Virtual for progress percentage
goalSchema.virtual("progressPercentage").get(function () {
  if (this.target === 0) return 0;
  return Math.min((this.current / this.target) * 100, 100);
});

// Virtual for days remaining
goalSchema.virtual("daysRemaining").get(function () {
  const now = new Date();
  const diffTime = this.deadline - now;
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return Math.max(0, diffDays);
});

goalSchema.methods.updateProgress = function (newProgress, notes = "") {
  this.current = Math.min(newProgress, this.target);

  this.progressHistory.push({
    value: this.current,
    notes,
  });

  if (this.current >= this.target) {
    this.status = "completed";
  }

  return this.save();
};

goalSchema.set("toJSON", { virtuals: true });
goalSchema.set("toObject", { virtuals: true });

export default mongoose.model("Goal", goalSchema);
