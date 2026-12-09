const stack: symbol[] = [];

export function pushOverlay(id: symbol): void {
  stack.push(id);
}

export function popOverlay(id: symbol): void {
  const index = stack.lastIndexOf(id);
  if (index !== -1) stack.splice(index, 1);
}

export function isTopOverlay(id: symbol): boolean {
  return stack.length === 0 || stack[stack.length - 1] === id;
}

export function lockBodyScroll(): () => void {
  const previous = document.body.style.overflow;
  document.body.style.overflow = "hidden";
  return () => {
    document.body.style.overflow = previous;
  };
}
