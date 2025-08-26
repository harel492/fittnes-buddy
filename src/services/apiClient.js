import axios from "axios";

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:8000/api/v1",
  timeout: 10000,
  withCredentials: true,
});

apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("accessToken");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const response = await axios.post(
          `${
            import.meta.env.VITE_API_URL || "http://localhost:3000"
          }/api/v1/auth/refresh`,
          {},
          { withCredentials: true }
        );

        const { accessToken } = response.data;
        localStorage.setItem("accessToken", accessToken);

        originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        return apiClient(originalRequest);
      } catch (refreshError) {
        localStorage.removeItem("accessToken");
        localStorage.removeItem("user");
        window.location.href = "/login";
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export const authAPI = {
  register: (userData) => apiClient.post("/auth/register", userData),
  login: (credentials) => apiClient.post("/auth/login", credentials),
  logout: () => apiClient.post("/auth/logout"),
  refresh: () => apiClient.post("/auth/refresh"),
  forgotPassword: (email) => apiClient.post("/auth/forgot-password", { email }),
  resetPassword: (token, password) =>
    apiClient.post("/auth/reset-password", { token, password }),
  getCurrentUser: () => apiClient.get("/auth/me"),
};

export const usersAPI = {
  getProfile: () => apiClient.get("/users/profile"),
  updateProfile: (profileData) =>
    apiClient.patch("/users/profile", profileData),
  getAllUsers: (params) => apiClient.get("/users", { params }),
  getUserById: (id) => apiClient.get(`/users/${id}`),
  updateUser: (id, userData) => apiClient.patch(`/users/${id}`, userData),
  deleteUser: (id) => apiClient.delete(`/users/${id}`),
};

export const goalsAPI = {
  getGoals: (params) => apiClient.get("/goals", { params }),
  getGoalById: (id) => apiClient.get(`/goals/${id}`),
  createGoal: (goalData) => apiClient.post("/goals", goalData),
  updateGoal: (id, goalData) => apiClient.patch(`/goals/${id}`, goalData),
  updateProgress: (id, progressData) =>
    apiClient.patch(`/goals/${id}/progress`, progressData),
  deleteGoal: (id) => apiClient.delete(`/goals/${id}`),
  getGoalStats: () => apiClient.get("/goals/stats/overview"),
};

export const workoutsAPI = {
  getWorkouts: (params) => apiClient.get("/workouts", { params }),
  getWorkoutById: (id) => apiClient.get(`/workouts/${id}`),
  createWorkout: (workoutData) => apiClient.post("/workouts", workoutData),
  updateWorkout: (id, workoutData) =>
    apiClient.patch(`/workouts/${id}`, workoutData),
  deleteWorkout: (id) => apiClient.delete(`/workouts/${id}`),
  completeWorkout: (id) => apiClient.patch(`/workouts/${id}/complete`),
};

export const progressAPI = {
  getProgress: (params) => apiClient.get("/progress", { params }),
  getProgressById: (id) => apiClient.get(`/progress/${id}`),
  createProgress: (progressData) => apiClient.post("/progress", progressData),
  updateProgress: (id, progressData) =>
    apiClient.patch(`/progress/${id}`, progressData),
  deleteProgress: (id) => apiClient.delete(`/progress/${id}`),
  getProgressStats: (type, days) =>
    apiClient.get(`/progress/stats/${type}`, { params: { days } }),
};

export const achievementsAPI = {
  getAchievements: (params) => apiClient.get("/achievements", { params }),
  getAchievementById: (id) => apiClient.get(`/achievements/${id}`),
  unlockAchievement: (id) => apiClient.patch(`/achievements/${id}/unlock`),
  getAchievementStats: () => apiClient.get("/achievements/stats"),
};

export const settingsAPI = {
  getSettings: () => apiClient.get("/settings"),
  updateSettings: (settingsData) => apiClient.patch("/settings", settingsData),
  resetSettings: () => apiClient.post("/settings/reset"),
};

export const handleAPIError = (error) => {
  if (error.response) {
    const { status, data } = error.response;
    return {
      status,
      message: data.error?.message || "An error occurred",
      details: data.error?.details || null,
    };
  } else if (error.request) {
    return {
      status: 0,
      message: "No response from server. Please check your connection.",
      details: null,
    };
  } else {
    return {
      status: 0,
      message: error.message || "An unexpected error occurred",
      details: null,
    };
  }
};

export default apiClient;
