import { requireOptionalNativeModule } from "expo";

/** `unknown` covers every case without a signal: not regulated, unsupported OS, declined or failed. */
export type AgeBracket = "under13" | "13to15" | "16to17" | "18plus" | "unknown";

interface AgeSignalModule {
  /** Lowest age in the range the OS shared, 0 for the youngest range; `null` without a signal. */
  getLowestAgeAsync(): Promise<number | null>;
}

// Apple and Google can return other ranges than 13, 16 and 18 (local law, or
// custom ages in Play Console). Using the lowest age gives the youngest bracket
// the person can be in, so a minor is never treated as older.
const toBracket = (lowestAge: number): AgeBracket => {
  if (lowestAge >= 18) {
    return "18plus";
  }
  if (lowestAge >= 16) {
    return "16to17";
  }
  return lowestAge >= 13 ? "13to15" : "under13";
};

const requestAgeBracket = async (): Promise<AgeBracket> => {
  try {
    const lowestAge = await requireOptionalNativeModule<AgeSignalModule>("AgeSignal")?.getLowestAgeAsync();
    return typeof lowestAge === "number" ? toBracket(lowestAge) : "unknown";
  } catch {
    // Not logged: the logger forwards to Sentry, and age data must stay on the device.
    return "unknown";
  }
};

let request: Promise<AgeBracket> | undefined;

/**
 * The user's age bracket, as shared by the OS or app store. Never rejects.
 *
 * Asks once per app launch and keeps the answer in memory only. Do not persist
 * the bracket, log it, or send it to a backend, analytics or any SDK.
 */
export const getAgeBracket = (): Promise<AgeBracket> => {
  request ??= requestAgeBracket();
  return request;
};
