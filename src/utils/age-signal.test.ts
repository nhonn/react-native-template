import { beforeEach, expect, mock, test } from "bun:test";

const getLowestAgeAsync = mock<() => Promise<number | null>>();
let nativeModule: { getLowestAgeAsync: typeof getLowestAgeAsync } | null;

void mock.module("expo", () => ({ requireOptionalNativeModule: () => nativeModule }));

let launch = 0;

/** Loads a fresh copy of the module, as a new app launch would. */
const loadModule = async () => {
  launch += 1;
  return (await import(`./age-signal?launch=${launch}`)) as typeof import("./age-signal");
};

beforeEach(() => {
  getLowestAgeAsync.mockReset();
  nativeModule = { getLowestAgeAsync };
});

test.each([
  [0, "under13"],
  [12, "under13"],
  [13, "13to15"],
  [15, "13to15"],
  [16, "16to17"],
  [17, "16to17"],
  [18, "18plus"],
  [21, "18plus"],
  [null, "unknown"],
] as const)("a lowest age of %p is %p", async (lowestAge, bracket) => {
  getLowestAgeAsync.mockResolvedValue(lowestAge);
  const { getAgeBracket } = await loadModule();
  expect(await getAgeBracket()).toBe(bracket);
});

test("a native rejection is unknown", async () => {
  getLowestAgeAsync.mockRejectedValue(new Error("native failure"));
  const { getAgeBracket } = await loadModule();
  expect(await getAgeBracket()).toBe("unknown");
});

test("a native call that throws is unknown", async () => {
  getLowestAgeAsync.mockImplementation(() => {
    throw new Error("native failure");
  });
  const { getAgeBracket } = await loadModule();
  expect(await getAgeBracket()).toBe("unknown");
});

test("a build without the native module is unknown", async () => {
  nativeModule = null;
  const { getAgeBracket } = await loadModule();
  expect(await getAgeBracket()).toBe("unknown");
});

test("asks the OS once per launch", async () => {
  getLowestAgeAsync.mockResolvedValue(18);
  const { getAgeBracket } = await loadModule();
  await Promise.all([getAgeBracket(), getAgeBracket()]);
  await getAgeBracket();
  expect(getLowestAgeAsync).toHaveBeenCalledTimes(1);
});
