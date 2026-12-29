/**
 * Lightweight LIFO overlay stack manager for FloatingPortal & ContextMenu.
 * Ensures nested overlays get monotonic z-index values and Escape only closes the topmost layer.
 */
const stack: string[] = [];
const BASE_Z = 60;

export function pushOverlay(id: string): number {
  const existing = stack.indexOf(id);
  if (existing !== -1) stack.splice(existing, 1);
  stack.push(id);
  return BASE_Z + (stack.length - 1) * 2;
}

export function removeOverlay(id: string): void {
  const idx = stack.indexOf(id);
  if (idx !== -1) stack.splice(idx, 1);
}

export function isTopOverlay(id: string): boolean {
  return stack.length > 0 && stack[stack.length - 1] === id;
}

export function shouldSkipExitDelay(): boolean {
  if (typeof window === "undefined") return true;
  if (typeof navigator !== "undefined" && /jsdom/i.test(navigator.userAgent)) return true;
  try {
    return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
  } catch {
    return false;
  }
}
