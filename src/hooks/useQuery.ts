import { useEffect, useState } from "react";
import type { Model } from "react-native-watermelondb";
import type { Clause } from "react-native-watermelondb/QueryDescription";
import { useDatabase } from "react-native-watermelondb/react";

import { databaseReady } from "@/data";
import { logger } from "@/utils/logger";
import { captureException } from "@/utils/sentry";

/**
 * Live WatermelonDB query: waits for `databaseReady`, subscribes to the
 * results and unsubscribes on unmount or when the query changes.
 *
 * Clauses are compared by value, so inline `Q.where(...)` calls are fine.
 *
 * ```ts
 * const notes = useQuery<Note>("notes", [Q.sortBy("created_at", Q.desc)]);
 * ```
 */
export function useQuery<T extends Model>(table: string, clauses: readonly Clause[] = []): T[] {
  const database = useDatabase();
  const [records, setRecords] = useState<T[]>([]);

  // Q clauses are plain data, so their JSON is a stable identity for the query
  // and round-trips back to the same clauses inside the effect.
  const queryKey = JSON.stringify(clauses);

  useEffect(() => {
    let cancelled = false;
    let unsubscribe: (() => void) | undefined;

    databaseReady
      .then(() => {
        if (cancelled) {
          return;
        }
        const queryClauses = JSON.parse(queryKey) as Clause[];
        const subscription = database
          .get<T>(table)
          .query(...queryClauses)
          .observe()
          .subscribe(setRecords);
        unsubscribe = () => subscription.unsubscribe();
      })
      .catch((error: unknown) => {
        logger.error(`Query on "${table}" failed:`, error);
        captureException(error);
      });

    return () => {
      cancelled = true;
      unsubscribe?.();
    };
  }, [database, table, queryKey]);

  return records;
}
