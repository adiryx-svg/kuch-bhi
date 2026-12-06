import {
  pgTable,
  text,
  boolean,
  integer,
  jsonb,
  timestamp,
  serial,
  index,
} from "drizzle-orm/pg-core";
import type {
  AccusationAttempt,
  BoardLayout,
  ClearedSuspectMap,
  HintsOpenedMap,
} from "@/lib/types";

export const caseSessions = pgTable("case_sessions", {
  id: text("id").primaryKey(),
  accessGranted: boolean("access_granted").notNull().default(false),
  folderOpened: boolean("folder_opened").notNull().default(false),
  activeTab: integer("active_tab").notNull().default(0),
  examinedItems: jsonb("examined_items").$type<string[]>().notNull().default([]),
  clearedSuspects: jsonb("cleared_suspects")
    .$type<ClearedSuspectMap>()
    .notNull()
    .default({}),
  boardLayout: jsonb("board_layout")
    .$type<BoardLayout>()
    .notNull()
    .default({ cards: [], stickyNotes: [], connections: [] }),
  timelineNotes: jsonb("timeline_notes")
    .$type<Record<string, string>>()
    .notNull()
    .default({}),
  questionNotes: jsonb("question_notes")
    .$type<Record<string, string>>()
    .notNull()
    .default({}),
  notebookText: text("notebook_text").notNull().default(""),
  hintsOpened: jsonb("hints_opened")
    .$type<HintsOpenedMap>()
    .notNull()
    .default({}),
  accusationAttempts: jsonb("accusation_attempts")
    .$type<AccusationAttempt[]>()
    .notNull()
    .default([]),
  solved: boolean("solved").notNull().default(false),
  solvedAt: timestamp("solved_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const accuseRateLimits = pgTable(
  "accuse_rate_limits",
  {
    id: serial("id").primaryKey(),
    bucketKey: text("bucket_key").notNull(),
    attemptedAt: timestamp("attempted_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [index("accuse_rate_bucket_idx").on(table.bucketKey, table.attemptedAt)]
);
