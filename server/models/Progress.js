import mongoose from "mongoose";

const progressSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User ID is required"],
    },
    type: {
      type: String,
      required: [true, "Progress type is required"],
      enum: [
        "weight",
        "measurements",
        "body_fat",
        "muscle_mass",
        "endurance",
        "strength",
        "flexibility",
      ],
    },
    value: {
      type: Number,
      required: [true, "Progress value is required"],
    },
    unit: {
      type: String,
      required: [true, "Unit is required"],
      enum: [
        "kg",
        "lbs",
        "cm",
        "inches",
        "%",
        "minutes",
        "seconds",
        "reps",
        "sets",
      ],
    },
    date: {
      type: Date,
      required: [true, "Date is required"],
      default: Date.now,
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [500, "Notes cannot exceed 500 characters"],
    },
    category: {
      type: String,
      enum: ["daily", "weekly", "monthly", "custom"],
      default: "daily",
    },
    goalId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Goal",
    },
    workoutId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Workout",
    },
    measurements: {
      chest: Number,
      waist: Number,
      hips: Number,
      biceps: Number,
      thighs: Number,
      calves: Number,
      neck: Number,
      shoulders: Number,
    },
    photos: [
      {
        url: String,
        caption: String,
        date: {
          type: Date,
          default: Date.now,
        },
      },
    ],
    mood: {
      type: String,
      enum: ["excellent", "good", "okay", "poor", "terrible"],
    },
    energy: {
      type: Number,
      min: [1, "Energy level must be at least 1"],
      max: [10, "Energy level cannot exceed 10"],
    },
  },
  {
    timestamps: true,
  }
);

progressSchema.index({ userId: 1, type: 1 });
progressSchema.index({ userId: 1, date: -1 });
progressSchema.index({ userId: 1, goalId: 1 });
progressSchema.index({ date: 1 });

progressSchema.virtual("trend").get(function () {
  return "stable";
});

progressSchema.statics.getProgressOverTime = function (
  userId,
  type,
  startDate,
  endDate
) {
  return this.find({
    userId,
    type,
    date: {
      $gte: startDate,
      $lte: endDate,
    },
  }).sort({ date: 1 });
};

progressSchema.statics.calculateChange = function (userId, type, days = 30) {
  const endDate = new Date();
  const startDate = new Date(endDate.getTime() - days * 24 * 60 * 60 * 1000);

  return this.aggregate([
    {
      $match: {
        userId: new mongoose.Types.ObjectId(userId),
        type,
        date: { $gte: startDate, $lte: endDate },
      },
    },
    {
      $sort: { date: 1 },
    },
    {
      $group: {
        _id: null,
        firstValue: { $first: "$value" },
        lastValue: { $last: "$value" },
        change: { $subtract: ["$lastValue", "$firstValue"] },
        changePercent: {
          $multiply: [
            {
              $divide: [
                { $subtract: ["$lastValue", "$firstValue"] },
                "$firstValue",
              ],
            },
            100,
          ],
        },
      },
    },
  ]);
};

export default mongoose.model("Progress", progressSchema);
