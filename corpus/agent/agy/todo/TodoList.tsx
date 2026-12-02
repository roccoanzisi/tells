import React, { useMemo, useState } from "react";

export type TodoFilter = "all" | "active" | "done";

export interface TodoItem {
  id: string;
  text: string;
  done: boolean;
}

export interface TodoListProps {
  /** Optional initial items for uncontrolled usage. */
  initialItems?: TodoItem[];
  /** Optional callback fired whenever the todo list changes. */
  onChange?: (items: TodoItem[]) => void;
}

const FILTERS: ReadonlyArray<{ value: TodoFilter; label: string }> = [
  { value: "all", label: "All" },
  { value: "active", label: "Active" },
  { value: "done", label: "Done" },
];

let fallbackIdCounter = 0;

function createTodoId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  fallbackIdCounter += 1;
  return `todo-${Date.now()}-${fallbackIdCounter}`;
}

/**
 * Interactive todo list supporting adding, toggling completion, deleting,
 * and filtering items by all, active, or done state.
 */
export const TodoList: React.FC<TodoListProps> = ({
  initialItems = [],
  onChange,
}) => {
  const [items, setItems] = useState<TodoItem[]>(initialItems);
  const [draft, setDraft] = useState("");
  const [filter, setFilter] = useState<TodoFilter>("all");

  const updateItems = (updater: (prev: TodoItem[]) => TodoItem[]) => {
    const next = updater(items);
    setItems(next);
    onChange?.(next);
  };

  const handleAdd = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const text = draft.trim();
    if (!text) {
      return;
    }

    updateItems((prev) => [
      ...prev,
      { id: createTodoId(), text, done: false },
    ]);
    setDraft("");
  };

  const handleToggle = (id: string) => {
    updateItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, done: !item.done } : item
      )
    );
  };

  const handleDelete = (id: string) => {
    updateItems((prev) => prev.filter((item) => item.id !== id));
  };

  const filteredItems = useMemo(() => {
    switch (filter) {
      case "active":
        return items.filter((item) => !item.done);
      case "done":
        return items.filter((item) => item.done);
      case "all":
      default:
        return items;
    }
  }, [items, filter]);

  const activeCount = useMemo(
    () => items.filter((item) => !item.done).length,
    [items]
  );

  return (
    <section aria-label="Todo List" style={{ maxWidth: 480 }}>
      <form
        onSubmit={handleAdd}
        style={{ display: "flex", gap: 8, marginBottom: 12 }}
      >
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Add a todo..."
          aria-label="New todo"
          style={{ flex: 1, padding: "6px 10px" }}
        />
        <button type="submit" disabled={!draft.trim()}>
          Add
        </button>
      </form>

      <div
        role="group"
        aria-label="Filter todos"
        style={{
          display: "flex",
          alignItems: "center",
          gap: 6,
          marginBottom: 12,
        }}
      >
        {FILTERS.map(({ value, label }) => (
          <button
            key={value}
            type="button"
            aria-pressed={filter === value}
            onClick={() => setFilter(value)}
            style={{
              fontWeight: filter === value ? 600 : 400,
            }}
          >
            {label}
          </button>
        ))}
        <span style={{ marginLeft: "auto", fontSize: "0.875rem" }}>
          {activeCount} {activeCount === 1 ? "item" : "items"} left
        </span>
      </div>

      {filteredItems.length === 0 ? (
        <p style={{ color: "#666", margin: 0 }}>
          {items.length === 0
            ? "No todos yet."
            : `No ${filter} todos.`}
        </p>
      ) : (
        <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
          {filteredItems.map((item) => (
            <li
              key={item.id}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                padding: "6px 0",
              }}
            >
              <label
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  flex: 1,
                  cursor: "pointer",
                  textDecoration: item.done ? "line-through" : "none",
                  opacity: item.done ? 0.65 : 1,
                }}
              >
                <input
                  type="checkbox"
                  checked={item.done}
                  onChange={() => handleToggle(item.id)}
                />
                <span>{item.text}</span>
              </label>
              <button
                type="button"
                onClick={() => handleDelete(item.id)}
                aria-label={`Delete ${item.text}`}
              >
                Delete
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};

export default TodoList;
