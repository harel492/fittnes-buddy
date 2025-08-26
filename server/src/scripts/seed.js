import mongoose from "mongoose";
import dotenv from "dotenv";
import User from "../../models/User.js";
import Goal from "../../models/Goal.js";
import Workout from "../../models/Workout.js";
import Progress from "../../models/Progress.js";
import Achievement from "../../models/Achievement.js";
import UserSettings from "../../models/UserSettings.js";

// Load environment variables
dotenv.config();

// Sample data
const sampleUsers = [
  {
    name: "John Doe",
    email: "john@demo.com",
    password: "Demo123!",
    age: 28,
    gender: "male",
    height: 175,
    weight: 75,
    activityLevel: "moderate",
    fitnessGoal: "weight_loss",
    phone: "+1-555-0123",
    emergencyContact: "Jane Doe - +1-555-0124",
    role: "USER",
  },
  {
    name: "Jane Smith",
    email: "jane@demo.com",
    password: "Demo123!",
    age: 25,
    gender: "female",
    height: 165,
    weight: 60,
    activityLevel: "active",
    fitnessGoal: "muscle_gain",
    phone: "+1-555-0125",
    emergencyContact: "John Smith - +1-555-0126",
    role: "USER",
  },
  {
    name: "Admin User",
    email: "admin@demo.com",
    password: "Admin123!",
    age: 30,
    gender: "male",
    height: 180,
    weight: 80,
    activityLevel: "very_active",
    fitnessGoal: "maintenance",
    phone: "+1-555-0127",
    emergencyContact: "Admin Contact - +1-555-0128",
    role: "ADMIN",
  },
];

const sampleGoals = [
  {
    title: "Lose 10kg",
    category: "Weight Loss",
    target: 10,
    current: 3,
    unit: "kg",
    deadline: new Date("2025-12-31"),
    status: "active",
    description: "Lose weight through diet and exercise",
  },
  {
    title: "Run 5km daily",
    category: "Cardio",
    target: 30,
    current: 12,
    unit: "days",
    deadline: new Date("2025-09-30"),
    status: "active",
    description: "Build endurance by running daily",
  },
  {
    title: "Drink 2L water daily",
    category: "Health",
    target: 60,
    current: 45,
    unit: "days",
    deadline: new Date("2025-08-30"),
    status: "completed",
    description: "Stay hydrated for better health",
  },
];

const sampleWorkouts = [
  {
    type: "hiit",
    title: "Morning HIIT Workout",
    duration: 30,
    caloriesBurned: 300,
    difficulty: "intermediate",
    equipment: ["bodyweight", "dumbbells"],
    exercises: [
      {
        name: "Burpees",
        sets: 3,
        reps: 15,
        restTime: 60,
      },
      {
        name: "Mountain Climbers",
        sets: 3,
        duration: 45,
        restTime: 30,
      },
    ],
    completed: true,
    completedAt: new Date(),
  },
  {
    type: "strength",
    title: "Upper Body Strength",
    duration: 45,
    caloriesBurned: 250,
    difficulty: "beginner",
    equipment: ["dumbbells"],
    exercises: [
      {
        name: "Push-ups",
        sets: 3,
        reps: 10,
        restTime: 90,
      },
      {
        name: "Dumbbell Rows",
        sets: 3,
        reps: 12,
        weight: 10,
        restTime: 90,
      },
    ],
    completed: true,
    completedAt: new Date(),
  },
];

const sampleProgress = [
  {
    type: "weight",
    value: 75,
    unit: "kg",
    date: new Date(),
    notes: "Weekly weight check",
  },
  {
    type: "measurements",
    value: 85,
    unit: "cm",
    date: new Date(),
    notes: "Chest measurement",
    measurements: {
      chest: 85,
      waist: 75,
      hips: 95,
    },
  },
];

const sampleAchievements = [
  {
    name: "First Workout",
    description: "Complete your first workout",
    category: "workout",
    requirements: {
      type: "count",
      target: 1,
      description: "Complete 1 workout",
    },
    progress: {
      current: 1,
      max: 1,
    },
    unlocked: true,
    unlockedAt: new Date(),
    rarity: "common",
    points: 10,
    badge: "bronze",
  },
  {
    name: "Week Warrior",
    description: "Workout for 7 consecutive days",
    category: "streak",
    requirements: {
      type: "streak",
      target: 7,
      description: "Workout for 7 days in a row",
    },
    progress: {
      current: 5,
      max: 7,
    },
    unlocked: false,
    rarity: "uncommon",
    points: 25,
    badge: "silver",
  },
];

// Connect to MongoDB
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error("Error connecting to MongoDB:", error.message);
    process.exit(1);
  }
};

// Clear existing data
const clearData = async () => {
  try {
    await User.deleteMany({});
    await Goal.deleteMany({});
    await Workout.deleteMany({});
    await Progress.deleteMany({});
    await Achievement.deleteMany({});
    await UserSettings.deleteMany({});
    console.log("Existing data cleared");
  } catch (error) {
    console.error("Error clearing data:", error);
  }
};

// Seed users
const seedUsers = async () => {
  try {
    const users = await User.create(sampleUsers);
    console.log(`${users.length} users created`);
    return users;
  } catch (error) {
    console.error("Error seeding users:", error);
    return [];
  }
};

// Seed goals
const seedGoals = async (users) => {
  try {
    const goals = [];
    for (let i = 0; i < sampleGoals.length; i++) {
      const goal = await Goal.create({
        ...sampleGoals[i],
        userId: users[i % users.length]._id,
      });
      goals.push(goal);
    }
    console.log(`${goals.length} goals created`);
    return goals;
  } catch (error) {
    console.error("Error seeding goals:", error);
    return [];
  }
};

// Seed workouts
const seedWorkouts = async (users) => {
  try {
    const workouts = [];
    for (let i = 0; i < sampleWorkouts.length; i++) {
      const workout = await Workout.create({
        ...sampleWorkouts[i],
        userId: users[i % users.length]._id,
      });
      workouts.push(workout);
    }
    console.log(`${workouts.length} workouts created`);
    return workouts;
  } catch (error) {
    console.error("Error seeding workouts:", error);
    return [];
  }
};

// Seed progress
const seedProgress = async (users) => {
  try {
    const progress = [];
    for (let i = 0; i < sampleProgress.length; i++) {
      const prog = await Progress.create({
        ...sampleProgress[i],
        userId: users[i % users.length]._id,
      });
      progress.push(prog);
    }
    console.log(`${progress.length} progress entries created`);
    return progress;
  } catch (error) {
    console.error("Error seeding progress:", error);
    return [];
  }
};

// Seed achievements
const seedAchievements = async (users) => {
  try {
    const achievements = [];
    for (let i = 0; i < sampleAchievements.length; i++) {
      const achievement = await Achievement.create({
        ...sampleAchievements[i],
        userId: users[i % users.length]._id,
      });
      achievements.push(achievement);
    }
    console.log(`${achievements.length} achievements created`);
    return achievements;
  } catch (error) {
    console.error("Error seeding achievements:", error);
    return [];
  }
};

// Seed user settings
const seedUserSettings = async (users) => {
  try {
    const settings = [];
    for (const user of users) {
      const setting = await UserSettings.create({
        userId: user._id,
      });
      settings.push(setting);
    }
    console.log(`${settings.length} user settings created`);
    return settings;
  } catch (error) {
    console.error("Error seeding user settings:", error);
    return [];
  }
};

// Main seeding function
const seedDatabase = async () => {
  try {
    console.log("Starting database seeding...");

    // Clear existing data
    await clearData();

    // Seed users first
    const users = await seedUsers();
    if (users.length === 0) {
      console.log("No users created, stopping seeding");
      return;
    }

    // Seed other data
    await seedGoals(users);
    await seedWorkouts(users);
    await seedProgress(users);
    await seedAchievements(users);
    await seedUserSettings(users);

    console.log("Database seeding completed successfully!");
    console.log("\nDemo accounts created:");
    console.log("Regular User: john@demo.com / Demo123!");
    console.log("Regular User: jane@demo.com / Demo123!");
    console.log("Admin User: admin@demo.com / Admin123!");
  } catch (error) {
    console.error("Error seeding database:", error);
  } finally {
    // Close database connection
    await mongoose.connection.close();
    console.log("Database connection closed");
    process.exit(0);
  }
};

// Run seeding if this file is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  connectDB().then(seedDatabase);
}
