export type CursorState = "default" | "link" | "text" | "grab" | "disabled";

// El orden importa: un botón desactivado sigue siendo un botón, y un deslizador sigue siendo un input
const rules: [CursorState, string][] = [
  ["disabled", ':disabled, [aria-disabled="true"]'],
  ["grab", 'input[type="range"]'],
  [
    "link",
    'a[href], button, summary, label, select, input[type="checkbox"], input[type="radio"], input[type="submit"], [role="button"], [role="option"], [role="tab"]',
  ],
  ["text", 'input, textarea, [contenteditable="true"]'],
];

export function getCursorState(
  target: Pick<Element, "closest">,
  // Lo que las escenas 3D escriben en body.style.cursor al pasar sobre un objeto pulsable
  sceneCursor: string,
): CursorState {
  const rule = rules.find(([, selector]) => target.closest(selector));
  if (rule) return rule[0];
  return sceneCursor === "pointer" ? "link" : "default";
}
