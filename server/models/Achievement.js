import mongoose from "mongoose";

const achievementSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User ID is required"],
      index: true,
    },
    name: {
      type: String,
      required: [true, "Achievement name is required"],
      trim: true,
      maxlength: [100, "Name cannot exceed 100 characters"],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, "Description cannot exceed 500 characters"],
    },
    icon: {
      type: String,
      default: "fas fa-trophy",
    },
    category: {
      type: String,
      enum: ["workout", "goal", "streak", "milestone", "social", "special"],
      default: "milestone",
      index: true,
    },
    unlocked: {
      type: Boolean,
      default: false,
      index: true,
    },
    unlockedAt: {
      type: Date,
      default: null,
    },
    requirements: {
      type: {
        type: String,
        enum: ["count", "streak", "value", "completion", "custom"],
        required: [true, "Requirement type is required"],
      },
      target: {
        type: Number,
        required: [true, "Target value is required"],
        min: [0, "Target must be non-negative"],
      },
      unit: {
        type: String,
        trim: true,
      },
      description: {
        type: String,
        trim: true,
      },
    },
    progress: {
      current: {
        type: Number,
        default: 0,
        min: [0, "Progress cannot be negative"],
      },
      max: {
        type: Number,
        required: [true, "Max progress is required"],
        min: [1, "Max progress must be at least 1"],
      },
    },
    rarity: {
      type: String,
      enum: ["common", "uncommon", "rare", "epic", "legendary"],
      default: "common",
      index: true,
    },
    points: {
      type: Number,
      default: 0,
      min: [0, "Points cannot be negative"],
    },
    badge: {
      type: String,
      enum: ["bronze", "silver", "gold", "platinum", "diamond"],
      default: "bronze",
    },
    tags: [
      {
        type: String,
        trim: true,
      },
    ],
    isHidden: {
      type: Boolean,
      default: false,
    },
    order: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

// Compound indexes for efficient queries
achievementSchema.index({ userId: 1, unlocked: 1 });
achievementSchema.index({ userId: 1, category: 1 });
achievementSchema.index({ userId: 1, order: 1 });
achievementSchema.index({ rarity: 1, unlocked: 1 });

// Virtual for progress percentage
achievementSchema.virtual("progressPercentage").get(function () {
  if (!this.progress || this.progress.max === 0) return 0;
  return Math.min((this.progress.current / this.progress.max) * 100, 100);
});

// Virtual for isCompleted
achievementSchema.virtual("isCompleted").get(function () {
  return this.progress && this.progress.current >= this.progress.max;
});

// Pre-save middleware to sync progress with requirements
achievementSchema.pre("save", function (next) {
  // Sync progress.max with requirements.target if they differ
  if (this.requirements && this.requirements.target) {
    this.progress.max = this.requirements.target;
  }

  // Auto-unlock if progress is complete
  if (this.progress.current >= this.progress.max && !this.unlocked) {
    this.unlocked = true;
    this.unlockedAt = new Date();
  }

  next();
});

// Method to update progress
achievementSchema.methods.updateProgress = function (newProgress) {
  if (typeof newProgress !== "number" || newProgress < 0) {
    throw new Error("Progress must be a non-negative number");
  }

  this.progress.current = Math.min(newProgress, this.progress.max);
  return this.save();
};

// Method to increment progress
achievementSchema.methods.incrementProgress = function (amount = 1) {
  this.progress.current = Math.min(
    this.progress.current + amount,
    this.progress.max
  );
  return this.save();
};

// Method to unlock achievement
achievementSchema.methods.unlock = function () {
  this.unlocked = true;
  this.unlockedAt = new Date();
  this.progress.current = this.progress.max;
  return this.save();
};

// Static method to get user achievements
achievementSchema.statics.getUserAchievements = function (
  userId,
  options = {}
) {
  const { includeHidden = false, category = null, unlocked = null } = options;

  const query = { userId: new mongoose.Types.ObjectId(userId) };

  if (!includeHidden) {
    query.isHidden = false;
  }

  if (category) {
    query.category = category;
  }

  if (unlocked !== null) {
    query.unlocked = unlocked;
  }

  return this.find(query).sort({ order: 1, unlocked: -1, rarity: -1 });
};

// Static method to get achievement statistics
achievementSchema.statics.getUserStats = async function (userId) {
  const stats = await this.aggregate([
    { $match: { userId: new mongoose.Types.ObjectId(userId) } },
    {
      $group: {
        _id: null,
        total: { $sum: 1 },
        unlocked: { $sum: { $cond: ["$unlocked", 1, 0] } },
        totalPoints: { $sum: { $cond: ["$unlocked", "$points", 0] } },
        categories: {
          $push: {
            category: "$category",
            unlocked: "$unlocked",
          },
        },
        rarities: {
          $push: {
            rarity: "$rarity",
            unlocked: "$unlocked",
          },
        },
      },
    },
  ]);

  return (
    stats[0] || {
      total: 0,
      unlocked: 0,
      totalPoints: 0,
      categories: [],
      rarities: [],
    }
  );
};

// Static method to check and unlock achievements based on criteria
achievementSchema.statics.checkAndUnlockAchievements = async function (
  userId,
  criteria
) {
  const achievements = await this.find({
    userId: new mongoose.Types.ObjectId(userId),
    unlocked: false,
    ...criteria,
  });

  const unlocked = [];

  for (const achievement of achievements) {
    if (achievement.isCompleted) {
      await achievement.unlock();
      unlocked.push(achievement);
    }
  }

  return unlocked;
};

// Ensure virtuals are included when converting to JSON
achievementSchema.set("toJSON", { virtuals: true });
achievementSchema.set("toObject", { virtuals: true });

export default mongoose.model("Achievement", achievementSchema);
