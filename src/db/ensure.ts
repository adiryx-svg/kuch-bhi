import { pool } from "@/db";

let initPromise: Promise<void> | null = null;

export function ensureTables(): Promise<void> {
  if (!initPromise) {
    initPromise = (async () => {
      await pool.query(`
        CREATE TABLE IF NOT EXISTS case_sessions (
          id text PRIMARY KEY,
          access_granted boolean NOT NULL DEFAULT false,
          folder_opened boolean NOT NULL DEFAULT false,
          active_tab integer NOT NULL DEFAULT 0,
          examined_items jsonb NOT NULL DEFAULT '[]'::jsonb,
          cleared_suspects jsonb NOT NULL DEFAULT '{}'::jsonb,
          board_layout jsonb NOT NULL DEFAULT '{"cards":[],"stickyNotes":[],"connections":[]}'::jsonb,
          timeline_notes jsonb NOT NULL DEFAULT '{}'::jsonb,
          question_notes jsonb NOT NULL DEFAULT '{}'::jsonb,
          notebook_text text NOT NULL DEFAULT '',
          hints_opened jsonb NOT NULL DEFAULT '{}'::jsonb,
          accusation_attempts jsonb NOT NULL DEFAULT '[]'::jsonb,
          solved boolean NOT NULL DEFAULT false,
          solved_at timestamptz,
          created_at timestamptz NOT NULL DEFAULT now(),
          updated_at timestamptz NOT NULL DEFAULT now()
        );
      `);
      await pool.query(`
        CREATE TABLE IF NOT EXISTS accuse_rate_limits (
          id serial PRIMARY KEY,
          bucket_key text NOT NULL,
          attempted_at timestamptz NOT NULL DEFAULT now()
        );
      `);
      await pool.query(`
        CREATE INDEX IF NOT EXISTS accuse_rate_bucket_idx
        ON accuse_rate_limits (bucket_key, attempted_at);
      `);
    })().catch((err) => {
      initPromise = null;
      throw err;
    });
  }
  return initPromise;
}
