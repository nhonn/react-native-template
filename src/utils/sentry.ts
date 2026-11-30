import {
  addBreadcrumb,
  captureException as sentryCaptureException,
  expoRouterIntegration,
  init,
} from "@sentry/react-native";

import { env } from "./env";
import { logger, setLogSink } from "./logger";

const sentryDsn = env.sentryDsn;

// Share of sessions that record performance traces, per build variant.
const TRACES_SAMPLE_RATE: Record<typeof env.appVariant, number> = {
  development: 0,
  preview: 1,
  production: 0.2,
};

let initialized = false;

export const initSentry = (): void => {
  if (initialized || !sentryDsn) {
    return;
  }

  initialized = true;

  try {
    init({
      dsn: sentryDsn,
      enabled: !__DEV__,
      environment: env.appVariant,
      tracesSampleRate: TRACES_SAMPLE_RATE[env.appVariant],
      // Names navigation spans and breadcrumbs after Expo Router routes.
      integrations: [expoRouterIntegration()],
    });

    // Warnings and errors from @/utils/logger become breadcrumbs on the next
    // reported event, even in release builds where the console is silent.
    setLogSink((level, message) => {
      if (level === "warn" || level === "error") {
        addBreadcrumb({ category: "logger", level: level === "warn" ? "warning" : "error", message });
      }
    });
  } catch (error) {
    logger.error("Failed to initialize Sentry:", error);
  }
};

export const captureException = (error: unknown): void => {
  if (!sentryDsn) {
    return;
  }

  sentryCaptureException(error);
};
