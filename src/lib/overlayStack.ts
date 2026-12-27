const stack: symbol[] = [];

/** Registers an open overlay at the top of the Escape dismissal stack. */
export function pushOverlay(id: symbol): void {
  const existing = stack.indexOf(id);
  if (existing !== -1) stack.splice(existing, 1);
  stack.push(id);
}

/** Removes an overlay from the Escape dismissal stack when closed or unmounted. */
export function removeOverlay(id: symbol): void {
  const existing = stack.indexOf(id);
  if (existing !== -1) stack.splice(existing, 1);
}

/** Returns true only when the given overlay is currently topmost in the stack. */
export function isTopOverlay(id: symbol): boolean {
  return stack.length > 0 && stack[stack.length - 1] === id;
}
