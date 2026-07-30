BEGIN;

CREATE TABLE IF NOT EXISTS aero.account_learning_progress (
  account_id uuid NOT NULL
    REFERENCES aero.accounts(id) ON DELETE CASCADE,
  activity_key text NOT NULL
    CHECK (activity_key ~ '^[a-z0-9][a-z0-9:_-]{0,127}$'),
  activity_type text NOT NULL
    CHECK (activity_type IN ('quiz', 'assembly', 'planting', 'timeline', 'achievement')),
  attempts integer NOT NULL DEFAULT 0 CHECK (attempts >= 0),
  completions integer NOT NULL DEFAULT 0 CHECK (completions >= 0),
  best_score integer CHECK (best_score IS NULL OR best_score >= 0),
  best_possible_score integer
    CHECK (best_possible_score IS NULL OR best_possible_score > 0),
  best_duration_ms bigint CHECK (best_duration_ms IS NULL OR best_duration_ms >= 0),
  last_score integer CHECK (last_score IS NULL OR last_score >= 0),
  last_possible_score integer
    CHECK (last_possible_score IS NULL OR last_possible_score > 0),
  last_duration_ms bigint CHECK (last_duration_ms IS NULL OR last_duration_ms >= 0),
  achievements text[] NOT NULL DEFAULT ARRAY[]::text[],
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  last_attempt_at timestamptz NOT NULL DEFAULT now(),
  last_completed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (account_id, activity_key)
);

CREATE INDEX IF NOT EXISTS account_learning_progress_recent_idx
  ON aero.account_learning_progress(account_id, updated_at DESC);

CREATE TABLE IF NOT EXISTS aero.account_revision_items (
  account_id uuid NOT NULL
    REFERENCES aero.accounts(id) ON DELETE CASCADE,
  spacecraft_id text NOT NULL
    CHECK (spacecraft_id ~ '^[a-z0-9][a-z0-9_-]{0,63}$'),
  question_id text NOT NULL
    CHECK (question_id ~ '^[a-z0-9][a-z0-9_-]{0,127}$'),
  difficulty text NOT NULL
    CHECK (difficulty IN ('easy', 'medium', 'hard')),
  status text NOT NULL DEFAULT 'needs_revision'
    CHECK (status IN ('needs_revision', 'mastered')),
  wrong_count integer NOT NULL DEFAULT 0 CHECK (wrong_count >= 0),
  correct_after_revision_count integer NOT NULL DEFAULT 0
    CHECK (correct_after_revision_count >= 0),
  selected_answer text,
  correct_answer text,
  question_snapshot text,
  topic_key text,
  last_wrong_at timestamptz,
  last_reviewed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (account_id, spacecraft_id, question_id)
);

CREATE INDEX IF NOT EXISTS account_revision_items_status_idx
  ON aero.account_revision_items(account_id, status, updated_at DESC);

DROP TRIGGER IF EXISTS account_learning_progress_set_updated_at
  ON aero.account_learning_progress;
CREATE TRIGGER account_learning_progress_set_updated_at
BEFORE UPDATE ON aero.account_learning_progress
FOR EACH ROW EXECUTE FUNCTION aero.set_updated_at();

DROP TRIGGER IF EXISTS account_revision_items_set_updated_at
  ON aero.account_revision_items;
CREATE TRIGGER account_revision_items_set_updated_at
BEFORE UPDATE ON aero.account_revision_items
FOR EACH ROW EXECUTE FUNCTION aero.set_updated_at();

COMMIT;
