import { captureException as sentryCaptureException, init } from "@sentry/react-native";

import { env } from "./env";
import { logger } from "./logger";

const sentryDsn = env.sentryDsn;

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
      tracesSampleRate: 0,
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
