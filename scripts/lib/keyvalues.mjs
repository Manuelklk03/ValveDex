// KeyValues de Valve: claves repetidas se funden y las condiciones [$X360] se ignoran
export function parse(source) {
  const tokens = source.matchAll(
    /\/\/[^\n]*|\[[^\]\n]*\]|"((?:[^"\\]|\\.)*)"|([{}])|([^\s{}"]+)/g,
  );
  const next = () => {
    for (let step = tokens.next(); !step.done; step = tokens.next()) {
      const [all, quoted, brace, bare] = step.value;
      if (all.startsWith("//") || /^\[\$|^\[!/.test(all)) continue;
      return brace ? { brace } : { text: quoted ?? bare };
    }
  };
  const object = () => {
    const result = {};
    for (;;) {
      const key = next();
      if (!key || key.brace === "}") return result;
      const value = next();
      const name = key.text;
      if (value.brace === "{")
        result[name] = merge(result[name] ?? {}, object());
      else result[name] = value.text;
    }
  };
  return object();
}
export function merge(a, b) {
  const result = { ...a };
  for (const [key, value] of Object.entries(b))
    result[key] =
      typeof value === "object" && typeof result[key] === "object"
        ? merge(result[key], value)
        : value;
  return result;
}
