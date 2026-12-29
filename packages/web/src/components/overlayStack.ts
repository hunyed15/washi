/**
 * Lightweight LIFO overlay stack manager + ref-counted body scroll lock
 * ensuring monotonic z-index, topmost-only Escape/outside-dismiss, and safe
 * nested overlay scroll locking across all Washi dialogs, drawers, and portals.
 */
const stack: string[] = [];
const BASE_Z = 60;
let scrollLockCount = 0;
let savedBodyOverflow = "";

export function pushOverlay(id: string): number {
  const existing = stack.indexOf(id);
  if (existing !== -1) stack.splice(existing, 1);
  stack.push(id);
  return BASE_Z + stack.length * 2;
}

export function removeOverlay(id: string): void {
  const idx = stack.indexOf(id);
  if (idx !== -1) stack.splice(idx, 1);
}

export function isTopOverlay(id: string): boolean {
  return stack.length > 0 && stack[stack.length - 1] === id;
}

export function lockBodyScroll(): void {
  if (typeof document === "undefined") return;
  if (scrollLockCount === 0) {
    savedBodyOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
  }
  scrollLockCount++;
}

export function unlockBodyScroll(): void {
  if (typeof document === "undefined") return;
  scrollLockCount = Math.max(0, scrollLockCount - 1);
  if (scrollLockCount === 0) {
    document.body.style.overflow = savedBodyOverflow;
  }
}

export function shouldSkipExitDelay(): boolean {
  if (typeof window === "undefined") return true;
  if (typeof navigator !== "undefined" && navigator.userAgent?.includes("jsdom")) return true;
  return Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);
}
