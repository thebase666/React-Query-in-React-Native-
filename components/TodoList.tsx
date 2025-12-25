import { deleteTodo, getTodos, Todo, updateTodo } from "@/api/todo";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import React from "react";
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function TodoList() {
  // Access the queryClient to manage cache
  const queryClient = useQueryClient();

  // Query: Fetch all todos
  // when the component is mounted, the query will be executed
  const query = useQuery({
    queryKey: ["todos"],
    queryFn: getTodos,
    // staleTime: Infinity, // always use cached data
    // gcTime: 0, // disable cache
  });
  //   console.log("query", query);

  // Mutation: Delete a todo
  const deleteMutation = useMutation({
    mutationFn: deleteTodo,
    onSuccess: () => {
      // Invalidate and refetch todos after successful deletion
      queryClient.invalidateQueries({ queryKey: ["todos"] });
    },
  });

  // Mutation: Update a todo with Optimistic Updates
  // Optimistic Update: Update UI immediately before API call completes
  // - If successful: Sync with server response
  // - If failed: Rollback to previous state
  const updateMutation = useMutation({
    mutationFn: ({ id, updates }: { id: number; updates: Partial<Todo> }) =>
      updateTodo(id, updates),

    // Optimistically update UI immediately before API call
    onMutate: async ({ id, updates }) => {
      // Cancel any ongoing queries to prevent overwriting optimistic update
      await queryClient.cancelQueries({ queryKey: ["todos"] });

      // Save snapshot for rollback on error
      const previousTodos = queryClient.getQueryData<Todo[]>(["todos"]);

      // Optimistically update cache (triggers immediate UI update)
      queryClient.setQueryData<Todo[]>(["todos"], (old) =>
        old?.map((todo) => (todo.id === id ? { ...todo, ...updates } : todo))
      );

      // Return context for error rollback
      return { previousTodos };
    },

    // Rollback to previous state if mutation fails
    onError: (err, variables, context) => {
      if (context?.previousTodos) {
        queryClient.setQueryData(["todos"], context.previousTodos);
      }
    },
  });

  // Toggle todo completion status
  // Uses optimistic update for instant UI feedback
  const toggleTodo = (todo: Todo) => {
    updateMutation.mutate({
      id: todo.id,
      updates: { completed: !todo.completed },
    });
  };

  // Handle delete todo action
  const handleDeleteTodo = (id: number) => {
    deleteMutation.mutate(id);
  };

  // Loading state: Show loading indicator while fetching data
  if (query.isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color="#007AFF" />
          <Text style={styles.loadingText}>Loading...</Text>
        </View>
      </SafeAreaView>
    );
  }

  // Error state: Show error message with retry option
  if (query.isError) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.centerContainer}>
          <Text style={styles.errorText}>
            Error: {query.error?.message || "Failed to load"}
          </Text>
          <TouchableOpacity
            style={styles.retryButton}
            onPress={() => query.refetch()}
          >
            <Text style={styles.retryButtonText}>Retry</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // Empty state: Show message when no todos exist
  if (!query.data || query.data.length === 0) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.centerContainer}>
          <Text style={styles.errorText}>No todos yet</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Todo List</Text>
      </View>

      <ScrollView style={styles.listContainer}>
        {query.data.map((todo) => (
          <View key={todo.id} style={styles.todoItem}>
            <TouchableOpacity
              style={styles.todoContent}
              onPress={() => toggleTodo(todo)}
            >
              <View
                style={[
                  styles.checkbox,
                  todo.completed && styles.checkboxCompleted,
                ]}
              >
                {todo.completed && <Text style={styles.checkmark}>✓</Text>}
              </View>
              <Text
                style={[
                  styles.todoTitle,
                  todo.completed && styles.todoTitleCompleted,
                ]}
              >
                {todo.title}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.deleteButton}
              onPress={() => handleDeleteTodo(todo.id)}
            >
              <Text style={styles.deleteButtonText}>Delete</Text>
            </TouchableOpacity>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: "#f5f5f5",
  },
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 16,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: "#666",
  },
  errorText: {
    fontSize: 16,
    color: "#ff3b30",
    marginBottom: 12,
    textAlign: "center",
  },
  retryButton: {
    backgroundColor: "#007AFF",
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  retryButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  header: {
    marginBottom: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#000",
    marginBottom: 4,
  },
  listContainer: {
    flex: 1,
  },
  todoItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    padding: 12,
    marginBottom: 8,
    borderRadius: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  todoContent: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: "#007AFF",
    marginRight: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  checkboxCompleted: {
    backgroundColor: "#007AFF",
  },
  checkmark: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  todoTitle: {
    fontSize: 16,
    color: "#000",
    flex: 1,
  },
  todoTitleCompleted: {
    textDecorationLine: "line-through",
    color: "#999",
  },
  deleteButton: {
    backgroundColor: "#ff3b30",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  deleteButtonText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
  },
});
