import { getTableName } from "drizzle-orm";
import type { SQLiteTable } from "drizzle-orm/sqlite-core";
import { useEffect, useState } from "react";

import { databaseReady, db } from "@/data";
import { logger } from "@/utils/logger";
import { captureException } from "@/utils/sentry";

/** A Drizzle select or relational query that has not been awaited yet. */
interface LiveQuery<T> extends PromiseLike<T[]> {
  toSQL: () => { sql: string; params: unknown[] };
}

/**
 * Live Drizzle query: waits for `databaseReady`, then re-runs whenever a write to one of `tables`
 * commits. List every table the query reads, including joined ones.
 *
 * Queries are compared by their SQL and parameters, so building one inline is fine.
 *
 * ```ts
 * const rows = useQuery(db.select().from(notes).orderBy(desc(notes.createdAt)), [notes]);
 * ```
 */
export function useQuery<T>(query: LiveQuery<T>, tables: readonly SQLiteTable[]): T[] {
  const [rows, setRows] = useState<T[]>([]);

  const { sql, params } = query.toSQL();
  const tableNames = tables.map((table) => getTableName(table));
  const key = JSON.stringify([sql, params, tableNames]);

  // Keep the first query object with a given key, so an inline query does not resubscribe on every render.
  const [active, setActive] = useState({ key, query, tableNames });
  if (active.key !== key) {
    setActive({ key, query, tableNames });
  }

  useEffect(() => {
    let cancelled = false;
    let subscription: { remove: () => void } | undefined;

    const handleError = (error: unknown) => {
      logger.error(`Query on ${active.tableNames.join(", ")} failed:`, error);
      captureException(error);
    };

    const refresh = async () => {
      try {
        // Drizzle queries execute each time they are awaited.
        const result = await active.query;
        if (!cancelled) {
          setRows(result);
        }
      } catch (error: unknown) {
        handleError(error);
      }
    };

    databaseReady
      .then(() => {
        if (cancelled) {
          return;
        }
        subscription = db.$client.addChangeListener((changes) => {
          if (changes.some((change) => active.tableNames.includes(change.table))) {
            void refresh();
          }
        });
        void refresh();
      })
      .catch(handleError);

    return () => {
      cancelled = true;
      subscription?.remove();
    };
  }, [active]);

  return rows;
}
