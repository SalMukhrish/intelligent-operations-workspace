export function isTodoItem(value) {
  if (!value || typeof value !== "object") return false;
  const item = value;
  return (
    typeof item.id === "string" &&
    typeof item.text === "string" &&
    typeof item.done === "boolean" &&
    typeof item.createdAt === "string"
  );
}

export function createTodo(
  text,
  id = crypto.randomUUID(),
  createdAt = new Date().toISOString(),
) {
  const normalized = text.trim().slice(0, 500);
  return normalized ? { id, text: normalized, done: false, createdAt } : null;
}

export function toggleTodo(items, id) {
  if (!Array.isArray(items) || !items.every(isTodoItem)) return items;
  return items.map((item) =>
    item.id === id ? { ...item, done: !item.done } : item,
  );
}

export function updateTodo(items, id, text) {
  const normalized = text.trim().slice(0, 500);
  if (!normalized || !Array.isArray(items) || !items.every(isTodoItem))
    return items;
  return items.map((item) =>
    item.id === id ? { ...item, text: normalized } : item,
  );
}

export function removeTodo(items, id) {
  return Array.isArray(items) ? items.filter((item) => item?.id !== id) : items;
}
