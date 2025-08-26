import mongoose from "mongoose";

const userSettingsSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User ID is required"],
      unique: true,
    },
    notifications: {
      email: {
        type: Boolean,
        default: true,
      },
      push: {
        type: Boolean,
        default: true,
      },
      sms: {
        type: Boolean,
        default: false,
      },
      workoutReminders: {
        type: Boolean,
        default: true,
      },
      goalUpdates: {
        type: Boolean,
        default: true,
      },
      progressReports: {
        type: Boolean,
        default: true,
      },
      motivationalMessages: {
        type: Boolean,
        default: true,
      },
    },
    privacy: {
      profileVisibility: {
        type: Boolean,
        default: true,
      },
      activitySharing: {
        type: Boolean,
        default: false,
      },
      dataAnalytics: {
        type: Boolean,
        default: true,
      },
      showProgress: {
        type: Boolean,
        default: true,
      },
      showGoals: {
        type: Boolean,
        default: true,
      },
    },
    preferences: {
      language: {
        type: String,
        enum: ["en", "he", "ar"],
        default: "en",
      },
      units: {
        type: String,
        enum: ["metric", "imperial"],
        default: "metric",
      },
      theme: {
        type: String,
        enum: ["light", "dark", "auto"],
        default: "light",
      },
      timezone: {
        type: String,
        default: "UTC",
      },
      dateFormat: {
        type: String,
        enum: ["MM/DD/YYYY", "DD/MM/YYYY", "YYYY-MM-DD"],
        default: "MM/DD/YYYY",
      },
    },
    workout: {
      difficulty: {
        type: String,
        enum: ["beginner", "intermediate", "advanced"],
        default: "intermediate",
      },
      duration: {
        type: Number,
        min: [15, "Duration must be at least 15 minutes"],
        max: [120, "Duration cannot exceed 120 minutes"],
        default: 45,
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
      restDays: {
        type: Number,
        min: [0, "Rest days cannot be negative"],
        max: [7, "Rest days cannot exceed 7"],
        default: 2,
      },
      reminderTime: {
        type: String,
        default: "07:00",
      },
      autoSchedule: {
        type: Boolean,
        default: false,
      },
      preferredTypes: [
        {
          type: String,
          enum: [
            "cardio",
            "strength",
            "flexibility",
            "hiit",
            "yoga",
            "pilates",
            "sports",
          ],
        },
      ],
    },
    nutrition: {
      diet: {
        type: String,
        enum: [
          "balanced",
          "vegetarian",
          "vegan",
          "keto",
          "paleo",
          "mediterranean",
          "custom",
        ],
        default: "balanced",
      },
      allergies: [String],
      restrictions: [String],
      dailyCalories: {
        type: Number,
        min: [1200, "Daily calories must be at least 1200"],
        max: [4000, "Daily calories cannot exceed 4000"],
        default: 2000,
      },
      mealsPerDay: {
        type: Number,
        min: [3, "Meals per day must be at least 3"],
        max: [6, "Meals per day cannot exceed 6"],
        default: 3,
      },
      waterGoal: {
        type: Number,
        min: [1, "Water goal must be at least 1L"],
        max: [5, "Water goal cannot exceed 5L"],
        default: 2.5,
      },
      macroSplit: {
        protein: {
          type: Number,
          min: [10, "Protein percentage must be at least 10%"],
          max: [50, "Protein percentage cannot exceed 50%"],
          default: 25,
        },
        carbs: {
          type: Number,
          min: [20, "Carbs percentage must be at least 20%"],
          max: [70, "Carbs percentage cannot exceed 70%"],
          default: 45,
        },
        fats: {
          type: Number,
          min: [15, "Fats percentage must be at least 15%"],
          max: [40, "Fats percentage cannot exceed 40%"],
          default: 30,
        },
      },
    },
    social: {
      allowFriendRequests: {
        type: Boolean,
        default: true,
      },
      showOnlineStatus: {
        type: Boolean,
        default: true,
      },
      allowMessaging: {
        type: Boolean,
        default: true,
      },
      shareAchievements: {
        type: Boolean,
        default: true,
      },
    },
  },
  {
    timestamps: true,
  }
);

// Note: userId index is automatically created by unique: true

userSettingsSchema.methods.updateSettings = function (updates) {
  Object.keys(updates).forEach((key) => {
    if (this.schema.paths[key]) {
      this[key] = updates[key];
    }
  });
  return this.save();
};

userSettingsSchema.methods.resetToDefaults = function () {
  this.notifications = {
    email: true,
    push: true,
    sms: false,
    workoutReminders: true,
    goalUpdates: true,
    progressReports: true,
    motivationalMessages: true,
  };

  this.privacy = {
    profileVisibility: true,
    activitySharing: false,
    dataAnalytics: true,
    showProgress: true,
    showGoals: true,
  };

  this.preferences = {
    language: "en",
    units: "metric",
    theme: "light",
    timezone: "UTC",
    dateFormat: "MM/DD/YYYY",
  };

  this.workout = {
    difficulty: "intermediate",
    duration: 45,
    equipment: [],
    restDays: 2,
    reminderTime: "07:00",
    autoSchedule: false,
    preferredTypes: [],
  };

  this.nutrition = {
    diet: "balanced",
    allergies: [],
    restrictions: [],
    dailyCalories: 2000,
    mealsPerDay: 3,
    waterGoal: 2.5,
    macroSplit: {
      protein: 25,
      carbs: 45,
      fats: 30,
    },
  };

  this.social = {
    allowFriendRequests: true,
    showOnlineStatus: true,
    allowMessaging: true,
    shareAchievements: true,
  };

  return this.save();
};

export default mongoose.model("UserSettings", userSettingsSchema);
