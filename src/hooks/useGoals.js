import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { goalsAPI, handleAPIError } from "../services/apiClient";

export const useGoals = (params = {}) => {
  const queryClient = useQueryClient();

  // Get goals list
  const {
    data: goalsData,
    isLoading: isLoadingGoals,
    error: goalsError,
    refetch: refetchGoals,
  } = useQuery({
    queryKey: ["goals", params],
    queryFn: () => goalsAPI.getGoals(params),
    staleTime: 2 * 60 * 1000, // 2 minutes
  });

  // Get goal by ID
  const useGoal = (id) => {
    return useQuery({
      queryKey: ["goals", id],
      queryFn: () => goalsAPI.getGoalById(id),
      enabled: !!id,
      staleTime: 5 * 60 * 1000, // 5 minutes
    });
  };

  // Get goal statistics
  const {
    data: statsData,
    isLoading: isLoadingStats,
    error: statsError,
  } = useQuery({
    queryKey: ["goals", "stats"],
    queryFn: goalsAPI.getGoalStats,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Create goal mutation
  const createGoalMutation = useMutation({
    mutationFn: goalsAPI.createGoal,
    onSuccess: (newGoal) => {
      // Invalidate and refetch goals list
      queryClient.invalidateQueries({ queryKey: ["goals"] });

      // Add new goal to cache
      queryClient.setQueryData(["goals", newGoal.data._id], newGoal);

      // Invalidate stats
      queryClient.invalidateQueries({ queryKey: ["goals", "stats"] });
    },
    onError: (error) => {
      console.error("Create goal error:", error);
      throw handleAPIError(error);
    },
  });

  // Update goal mutation
  const updateGoalMutation = useMutation({
    mutationFn: ({ id, data }) => goalsAPI.updateGoal(id, data),
    onSuccess: (updatedGoal, { id }) => {
      // Update goal in cache
      queryClient.setQueryData(["goals", id], updatedGoal);

      // Invalidate goals list
      queryClient.invalidateQueries({ queryKey: ["goals"] });

      // Invalidate stats
      queryClient.invalidateQueries({ queryKey: ["goals", "stats"] });
    },
    onError: (error) => {
      console.error("Update goal error:", error);
      throw handleAPIError(error);
    },
  });

  // Update goal progress mutation
  const updateProgressMutation = useMutation({
    mutationFn: ({ id, data }) => goalsAPI.updateProgress(id, data),
    onSuccess: (updatedGoal, { id }) => {
      // Update goal in cache
      queryClient.setQueryData(["goals", id], updatedGoal);

      // Invalidate goals list
      queryClient.invalidateQueries({ queryKey: ["goals"] });

      // Invalidate stats
      queryClient.invalidateQueries({ queryKey: ["goals", "stats"] });
    },
    onError: (error) => {
      console.error("Update progress error:", error);
      throw handleAPIError(error);
    },
  });

  // Delete goal mutation
  const deleteGoalMutation = useMutation({
    mutationFn: goalsAPI.deleteGoal,
    onSuccess: (_, id) => {
      // Remove goal from cache
      queryClient.removeQueries({ queryKey: ["goals", id] });

      // Invalidate goals list
      queryClient.invalidateQueries({ queryKey: ["goals"] });

      // Invalidate stats
      queryClient.invalidateQueries({ queryKey: ["goals", "stats"] });
    },
    onError: (error) => {
      console.error("Delete goal error:", error);
      throw handleAPIError(error);
    },
  });

  return {
    // Data
    goals: goalsData?.data || [],
    pagination: goalsData?.pagination,
    stats: statsData?.data,

    // Loading states
    isLoadingGoals,
    isLoadingStats,

    // Error states
    goalsError,
    statsError,

    // Actions
    refetchGoals,

    // Mutations
    createGoal: createGoalMutation.mutate,
    createGoalAsync: createGoalMutation.mutateAsync,
    isCreatingGoal: createGoalMutation.isPending,
    createGoalError: createGoalMutation.error,

    updateGoal: updateGoalMutation.mutate,
    updateGoalAsync: updateGoalMutation.mutateAsync,
    isUpdatingGoal: updateGoalMutation.isPending,
    updateGoalError: updateGoalMutation.error,

    updateProgress: updateProgressMutation.mutate,
    updateProgressAsync: updateProgressMutation.mutateAsync,
    isUpdatingProgress: updateProgressMutation.isPending,
    updateProgressError: updateProgressMutation.error,

    deleteGoal: deleteGoalMutation.mutate,
    deleteGoalAsync: deleteGoalMutation.mutateAsync,
    isDeletingGoal: deleteGoalMutation.isPending,
    deleteGoalError: deleteGoalMutation.error,

    // Individual goal hook
    useGoal,
  };
};
