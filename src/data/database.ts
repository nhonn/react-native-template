import { open } from "react-native-nitro-sqlite";
import { drizzle, migrate } from "react-native-nitro-sqlite-drizzle";

import { logger } from "@/utils/logger";
import { captureException } from "@/utils/sentry";

import migrations from "./migrations/migrations";
import * as schema from "./schema";

// "independent" because Fast Refresh re-runs this module when the schema changes, and opening a
// default connection twice under the same name throws.
const connection = open({ name: "app.sqlite", connection: "independent" });

/** Drizzle database. Inside `db.transaction()`, query through `tx`: awaiting `db` there deadlocks. */
export const db = drizzle(connection, { schema });

/** Resolves once pending migrations are applied. Await it before the first query or write. */
export const databaseReady: Promise<void> = migrate(db, migrations);

databaseReady.catch((error: unknown) => {
  logger.error("Database setup failed:", error);
  captureException(error);
});
