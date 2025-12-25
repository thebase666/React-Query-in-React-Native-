// API type definitions
export interface Todo {
  id: number;
  title: string;
  completed?: boolean;
}

export interface CreateTodoInput {
  id?: number;
  title: string;
  completed?: boolean;
}

// Mock data storage (in a real app, this would be a backend API)
let mockTodos: Todo[] = [
  { id: 1, title: "Learn React Query", completed: false },
  { id: 2, title: "Complete project tasks", completed: false },
  { id: 3, title: "Write code", completed: true },
];

// Simulate network delay
const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Get all todos
 */
export async function getTodos(): Promise<Todo[]> {
  console.log("getTodos");
  await delay(1000);
  //   throw new Error("Failed to fetch todos");
  return Promise.resolve([...mockTodos]);
}

/**
 * Update a todo
 */
export async function updateTodo(
  id: number,
  updates: Partial<Todo>
): Promise<void> {
  console.log("updateTodo", id, updates);
  await delay(300);
  // throw new Error("Todo not found");
  const todoIndex = mockTodos.findIndex((todo) => todo.id === id);
  if (todoIndex === -1) {
    throw new Error("Todo not found");
  }

  mockTodos[todoIndex] = { ...mockTodos[todoIndex], ...updates };
  console.log("mockTodos[todoIndex]", mockTodos[todoIndex]);

  return Promise.resolve();
}

/**
 * Delete a todo
 */
export async function deleteTodo(id: number): Promise<void> {
  console.log("deleteTodo", id);
  await delay(300);

  const todoIndex = mockTodos.findIndex((todo) => todo.id === id);
  if (todoIndex === -1) {
    throw new Error("Todo not found");
  }

  mockTodos.splice(todoIndex, 1);

  return Promise.resolve();
}
