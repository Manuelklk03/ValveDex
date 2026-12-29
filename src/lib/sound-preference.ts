// Preferencia de sonido: apagado hasta que se elige idioma o se activa. Si no se puede guardar, vale para la visita
const KEY = "valvedex-sound";
let memory = false;
const listeners = new Set<() => void>();

export function readSound() {
  try {
    return localStorage.getItem(KEY) === "on";
  } catch {
    return memory;
  }
}

export function writeSound(value: boolean) {
  memory = value;
  try {
    localStorage.setItem(KEY, value ? "on" : "off");
  } catch {}
  listeners.forEach((listener) => listener());
}

export function subscribeSound(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}
