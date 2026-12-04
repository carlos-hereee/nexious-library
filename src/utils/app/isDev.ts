// The ENV PROBE only. It is the lowest-precedence input to resolveDevMode (utils/app/devMode.ts),
// which is what components actually call; do not import this directly from a component.
//
// WHY THE BARE EXPRESSION: bundlers replace only the literal `process.env.NODE_ENV` (Vite's define
// and its esbuild prebundle, webpack's DefinePlugin). The previous form, guarded with
// `typeof process !== "undefined"` and `process.env?.NODE_ENV`, kept the guard after replacement,
// so the consumer's Vite dev server shipped `typeof process !== "undefined" && true`, and a browser
// has no `process`: the probe read off and no dev panel or warning ever showed in local dev.
// The bare read inside try/catch fixes both ends. A bundled consumer gets its own mode folded in
// ("development" or "production"); with no bundler and no `process` the read throws, the catch
// answers undefined, and the probe stays off, which is the safe direction.
//
// import.meta.env.DEV would be the Vite-native check but cannot be used here: the bare
// `import.meta` token breaks the CommonJS test compile (ts-jest). setDevMode() stays the explicit
// override for any setup this probe still gets wrong.
const readNodeEnv = (): string | undefined => {
  try {
    return process.env.NODE_ENV;
  } catch {
    return undefined;
  }
};

const nodeEnv = readNodeEnv();

export const isDev = nodeEnv !== undefined && nodeEnv !== "production";
