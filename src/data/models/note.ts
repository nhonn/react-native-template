import { Model } from "react-native-watermelondb";

import { defineColumns } from "../define-columns";

export class Note extends Model {
  static override table = "notes";

  title!: string;
  /** Epoch ms; WatermelonDB fills `created_at` / `updated_at` automatically. */
  createdAt!: number;
  updatedAt!: number;
}

Object.defineProperties(
  Note.prototype,
  defineColumns({ title: "title", createdAt: "created_at", updatedAt: "updated_at" }),
);
