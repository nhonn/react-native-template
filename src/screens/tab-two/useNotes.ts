import { desc } from "drizzle-orm";
import { useCallback } from "react";

import { databaseReady, db, notes as notesTable } from "@/data";
import { useQuery } from "@/hooks/useQuery";
import { logger } from "@/utils/logger";

export function useNotes() {
  const notes = useQuery(db.select().from(notesTable).orderBy(desc(notesTable.createdAt)), [notesTable]);

  const addNote = useCallback(async (title: string): Promise<boolean> => {
    const trimmed = title.trim();
    if (!trimmed) {
      return false;
    }
    try {
      await databaseReady;
      await db.insert(notesTable).values({ title: trimmed });
      return true;
    } catch (error: unknown) {
      logger.error("Failed to add note:", error);
      return false;
    }
  }, []);

  return { notes, addNote };
}
