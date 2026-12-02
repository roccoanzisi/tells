import { useId, useRef, useState } from "react";
import type { FormEvent } from "react";

type Todo = {
  id: number;
  text: string;
  done: boolean;
};

type Filter = "all" | "active" | "done";

export default function TodoList() {
  const [items, setItems] = useState<Todo[]>([]);
  const [draft, setDraft] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const nextId = useRef(1);
  const inputId = useId();
  const headingId = useId();

  function addItem(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = draft.trim();
    if (!text) return;

    const item: Todo = { id: nextId.current++, text, done: false };
    setItems((current) => [...current, item]);
    setDraft("");
  }

  const visibleItems = items.filter((item) => {
    if (filter === "active") return !item.done;
    if (filter === "done") return item.done;
    return true;
  });
  const activeCount = items.filter((item) => !item.done).length;

  return (
    <section aria-labelledby={headingId}>
      <h2 id={headingId}>Todo list</h2>

      <form onSubmit={addItem}>
        <label htmlFor={inputId}>New item</label>{" "}
        <input
          id={inputId}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder="What needs to be done?"
        />{" "}
        <button type="submit" disabled={!draft.trim()}>
          Add item
        </button>
      </form>

      <div role="group" aria-label="Filter items">
        {(["all", "active", "done"] as const).map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={filter === option}
            onClick={() => setFilter(option)}
          >
            {option === "all" ? "All" : option === "active" ? "Active" : "Done"}
          </button>
        ))}
      </div>

      {visibleItems.length === 0 ? (
        <p>{items.length === 0 ? "No items yet. Add one above." : "No matching items."}</p>
      ) : (
        <ul>
          {visibleItems.map((item) => (
            <li key={item.id}>
              <label>
                <input
                  type="checkbox"
                  checked={item.done}
                  onChange={() =>
                    setItems((current) =>
                      current.map((todo) =>
                        todo.id === item.id ? { ...todo, done: !todo.done } : todo,
                      ),
                    )
                  }
                />{" "}
                {item.done ? <s>{item.text}</s> : item.text}
              </label>{" "}
              <button
                type="button"
                aria-label={`Delete ${item.text}`}
                onClick={() =>
                  setItems((current) => current.filter((todo) => todo.id !== item.id))
                }
              >
                Delete
              </button>
            </li>
          ))}
        </ul>
      )}

      <p role="status">
        {activeCount} {activeCount === 1 ? "item" : "items"} remaining
      </p>
    </section>
  );
}
