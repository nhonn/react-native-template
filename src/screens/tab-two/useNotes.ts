import { Q } from "react-native-watermelondb";
import { useDatabase } from "react-native-watermelondb/react";
import { useCallback } from "react";

import { databaseReady, type Note } from "@/data";
import { useQuery } from "@/hooks/useQuery";
import { logger } from "@/utils/logger";

export function useNotes() {
  const database = useDatabase();
  const notes = useQuery<Note>("notes", [Q.sortBy("created_at", Q.desc)]);

  const addNote = useCallback(
    async (title: string): Promise<boolean> => {
      const trimmed = title.trim();
      if (!trimmed) {
        return false;
      }
      try {
        await databaseReady;
        await database.write(async () => {
          await database.get<Note>("notes").create((note) => {
            note.title = trimmed;
          });
        });
        return true;
      } catch (error: unknown) {
        logger.error("Failed to add note:", error);
        return false;
      }
    },
    [database],
  );

  return { notes, addNote };
}
