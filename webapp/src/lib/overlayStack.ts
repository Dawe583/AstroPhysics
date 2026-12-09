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

let scrollLockCount = 0;
let previousBodyOverflow = "";

export function lockBodyScroll(): () => void {
  if (scrollLockCount === 0) previousBodyOverflow = document.body.style.overflow;
  scrollLockCount++;
  document.body.style.overflow = "hidden";
  let released = false;
  return () => {
    if (released) return;
    released = true;
    scrollLockCount = Math.max(0, scrollLockCount - 1);
    if (scrollLockCount === 0) document.body.style.overflow = previousBodyOverflow;
  };
}
