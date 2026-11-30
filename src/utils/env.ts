import Constants from "expo-constants";

/**
 * Runtime configuration, read in one place.
 *
 * Expo inlines `EXPO_PUBLIC_*` variables at build time only for literal
 * `process.env.EXPO_PUBLIC_NAME` reads, so keep each one spelled out here.
 * Values are trimmed; a missing value is an empty string and the consumer
 * decides whether to skip its setup.
 */

export type AppVariant = "development" | "preview" | "production";

const read = (value: string | undefined): string => value?.trim() ?? "";

const resolveVariant = (value: unknown): AppVariant =>
  value === "production" || value === "preview" ? value : "development";

export const env = {
  /** Build variant from `app.config.ts` (`APP_VARIANT`). */
  appVariant: resolveVariant(Constants.expoConfig?.extra?.variant),
  /** App version from `app.json`, used for Sentry releases. */
  appVersion: Constants.expoConfig?.version ?? "0.0.0",
  revenueCatIosApiKey: read(process.env.EXPO_PUBLIC_REVENUECAT_IOS_API_KEY),
  revenueCatAndroidApiKey: read(process.env.EXPO_PUBLIC_REVENUECAT_ANDROID_API_KEY),
  sentryDsn: read(process.env.EXPO_PUBLIC_SENTRY_DSN),
} as const;
