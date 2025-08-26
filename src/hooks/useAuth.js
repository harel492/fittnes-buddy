import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { authAPI, handleAPIError } from "../services/apiClient";
import { useNavigate } from "react-router-dom";

export const useAuth = () => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const {
    data: user,
    isLoading: isLoadingUser,
    error: userError,
  } = useQuery({
    queryKey: ["auth", "me"],
    queryFn: authAPI.getCurrentUser,
    retry: false,
    staleTime: 5 * 60 * 1000,
    enabled: !!localStorage.getItem("accessToken"),
  });

  const loginMutation = useMutation({
    mutationFn: authAPI.login,
    onSuccess: (data) => {
      const { accessToken, user } = data;
      localStorage.setItem("accessToken", accessToken);
      localStorage.setItem("user", JSON.stringify(user));

      queryClient.setQueryData(["auth", "me"], { data: user });

      navigate("/");
    },
    onError: (error) => {
      console.error("Login error:", error);
      throw handleAPIError(error);
    },
  });

  const registerMutation = useMutation({
    mutationFn: authAPI.register,
    onSuccess: (data) => {
      const { accessToken, user } = data;
      localStorage.setItem("accessToken", accessToken);
      localStorage.setItem("user", JSON.stringify(user));

      queryClient.setQueryData(["auth", "me"], { data: user });

      navigate("/");
    },
    onError: (error) => {
      console.error("Registration error:", error);
      throw handleAPIError(error);
    },
  });

  const logoutMutation = useMutation({
    mutationFn: authAPI.logout,
    onSuccess: () => {
      localStorage.removeItem("accessToken");
      localStorage.removeItem("user");

      queryClient.clear();

      navigate("/login");
    },
    onError: (error) => {
      console.error("Logout error:", error);

      localStorage.removeItem("accessToken");
      localStorage.removeItem("user");
      queryClient.clear();
      navigate("/login");
    },
  });

  // Forgot password mutation
  const forgotPasswordMutation = useMutation({
    mutationFn: authAPI.forgotPassword,
    onError: (error) => {
      console.error("Forgot password error:", error);
      throw handleAPIError(error);
    },
  });

  // Reset password mutation
  const resetPasswordMutation = useMutation({
    mutationFn: ({ token, password }) => authAPI.resetPassword(token, password),
    onSuccess: () => {
      // Navigate to login after successful password reset
      navigate("/login");
    },
    onError: (error) => {
      console.error("Reset password error:", error);
      throw handleAPIError(error);
    },
  });

  // Check if user is authenticated
  const isAuthenticated = !!user?.data;

  // Check if user is admin
  const isAdmin = user?.data?.role === "ADMIN";

  return {
    // User data
    user: user?.data,
    isLoadingUser,
    userError,

    // Authentication state
    isAuthenticated,
    isAdmin,

    // Mutations
    login: loginMutation.mutate,
    loginAsync: loginMutation.mutateAsync,
    isLoggingIn: loginMutation.isPending,
    loginError: loginMutation.error,

    register: registerMutation.mutate,
    registerAsync: registerMutation.mutateAsync,
    isRegistering: registerMutation.isPending,
    registerError: registerMutation.error,

    logout: logoutMutation.mutate,
    logoutAsync: logoutMutation.mutateAsync,
    isLoggingOut: logoutMutation.isPending,
    logoutError: logoutMutation.error,

    forgotPassword: forgotPasswordMutation.mutate,
    forgotPasswordAsync: forgotPasswordMutation.mutateAsync,
    isForgotPasswordPending: forgotPasswordMutation.isPending,
    forgotPasswordError: forgotPasswordMutation.error,

    resetPassword: resetPasswordMutation.mutate,
    resetPasswordAsync: resetPasswordMutation.mutateAsync,
    isResetPasswordPending: resetPasswordMutation.isPending,
    resetPasswordError: resetPasswordMutation.error,
  };
};
