/** A tiny app-wide toast: placeholder links call `demoToast()` instead of navigating. */
type Listener = (message: string | null) => void;
const listeners = new Set<Listener>();
let timer: ReturnType<typeof setTimeout> | undefined;

export function showToast(message: string): void {
  listeners.forEach((l) => l(message));
  clearTimeout(timer);
  timer = setTimeout(() => listeners.forEach((l) => l(null)), 3400);
}

export function demoToast(what = 'This link'): void {
  showToast(`${what} is a placeholder in this demo. Nothing is published behind it.`);
}

export function subscribeToast(l: Listener): () => void {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
}
