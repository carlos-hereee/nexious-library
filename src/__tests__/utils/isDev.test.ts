import { readFileSync } from "fs";
import { join } from "path";

// The env probe is read once at module load, so each case loads a fresh copy of the module
// under the NODE_ENV it wants. The source assertion guards the one form bundlers can replace:
// a `typeof process` guard or `process.env?.` survives replacement and turned the probe off in
// every consumer's Vite dev server (2026-12 item 428).

const loadProbe = (nodeEnv: string | undefined): boolean => {
  const original = process.env.NODE_ENV;
  if (nodeEnv === undefined) delete process.env.NODE_ENV;
  else process.env.NODE_ENV = nodeEnv;
  let probe = false;
  jest.isolateModules(() => {
    // eslint-disable-next-line global-require, @typescript-eslint/no-var-requires
    probe = require("@nxs-utils/app/isDev").isDev;
  });
  process.env.NODE_ENV = original;
  return probe;
};

describe("isDev, the NODE_ENV probe", () => {
  it("reports development when the bundler says development", () => {
    expect(loadProbe("development")).toBe(true);
  });

  it("reports development under jest's test mode", () => {
    expect(loadProbe("test")).toBe(true);
  });

  it("reports off for a production build", () => {
    expect(loadProbe("production")).toBe(false);
  });

  it("reports off when nothing defines NODE_ENV", () => {
    expect(loadProbe(undefined)).toBe(false);
  });

  it("reads the bare expression a bundler can replace", () => {
    const source = readFileSync(join(__dirname, "../../utils/app/isDev.ts"), "utf8");
    const code = source
      .split(/\r?\n/)
      .filter((line) => !line.trim().startsWith("//"))
      .join("\n");

    expect(code).toContain("process.env.NODE_ENV");
    expect(code).not.toContain("process.env?.");
    expect(code).not.toContain("typeof process");
  });
});
