const ACTIVITY_KEY = /^[a-z0-9][a-z0-9:_-]{0,127}$/u;
const SPACECRAFT_ID = /^[a-z0-9][a-z0-9_-]{0,63}$/u;
const QUESTION_ID = /^[a-z0-9][a-z0-9_-]{0,127}$/u;
const ACTIVITY_TYPES = new Set([
  "quiz",
  "assembly",
  "planting",
  "timeline",
  "achievement"
]);
const DIFFICULTIES = new Set(["easy", "medium", "hard"]);

function optionalInteger(value, minimum = 0) {
  if (value === null || value === undefined || value === "") return null;
  return Number.isSafeInteger(value) && value >= minimum ? value : NaN;
}

function optionalText(value, maximumLength = 500) {
  if (value === null || value === undefined) return null;
  if (typeof value !== "string") return null;
  return value.trim().slice(0, maximumLength) || null;
}

function cleanAchievements(value) {
  if (!Array.isArray(value)) return [];
  return [...new Set(
    value
      .filter((item) => typeof item === "string")
      .map((item) => item.trim())
      .filter((item) => /^[a-z0-9][a-z0-9:_-]{0,63}$/u.test(item))
  )].slice(0, 32);
}

function cleanMetadata(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  const encoded = JSON.stringify(value);
  return encoded.length <= 4096 ? value : {};
}

function invalid(message) {
  return { ok: false, status: 400, message };
}

export function createLearningService(database) {
  async function summary(accountId) {
    const [progress, revisions] = await Promise.all([
      database.query(
        `
          SELECT
            activity_key,
            activity_type,
            attempts,
            completions,
            best_score,
            best_possible_score,
            best_duration_ms,
            last_score,
            last_possible_score,
            last_duration_ms,
            achievements,
            metadata,
            last_attempt_at,
            last_completed_at,
            updated_at
          FROM aero.account_learning_progress
          WHERE account_id = $1
          ORDER BY updated_at DESC
        `,
        [accountId]
      ),
      database.query(
        `
          SELECT
            spacecraft_id,
            question_id,
            difficulty,
            status,
            wrong_count,
            correct_after_revision_count,
            selected_answer,
            correct_answer,
            question_snapshot,
            topic_key,
            last_wrong_at,
            last_reviewed_at,
            updated_at
          FROM aero.account_revision_items
          WHERE account_id = $1
          ORDER BY
            CASE status WHEN 'needs_revision' THEN 0 ELSE 1 END,
            updated_at DESC
        `,
        [accountId]
      )
    ]);

    return {
      progress: progress.rows,
      revisions: revisions.rows
    };
  }

  async function recordActivity(accountId, value) {
    const activityKey = optionalText(value?.activityKey, 128);
    const activityType = optionalText(value?.activityType, 32);
    const completed = value?.completed === true;
    const score = optionalInteger(value?.score);
    const possibleScore = optionalInteger(value?.possibleScore, 1);
    const durationMs = optionalInteger(value?.durationMs);
    const achievements = cleanAchievements(value?.achievements);
    const metadata = cleanMetadata(value?.metadata);

    if (!activityKey || !ACTIVITY_KEY.test(activityKey)) {
      return invalid("activityKey is invalid.");
    }
    if (!activityType || !ACTIVITY_TYPES.has(activityType)) {
      return invalid("activityType is invalid.");
    }
    if ([score, possibleScore, durationMs].some(Number.isNaN)) {
      return invalid("Score or duration fields are invalid.");
    }
    if (score !== null && possibleScore !== null && score > possibleScore) {
      return invalid("score cannot exceed possibleScore.");
    }

    const result = await database.query(
      `
        INSERT INTO aero.account_learning_progress (
          account_id,
          activity_key,
          activity_type,
          attempts,
          completions,
          best_score,
          best_possible_score,
          best_duration_ms,
          last_score,
          last_possible_score,
          last_duration_ms,
          achievements,
          metadata,
          last_attempt_at,
          last_completed_at
        )
        VALUES (
          $1,
          $2,
          $3,
          1,
          CASE WHEN $4 THEN 1 ELSE 0 END,
          $5,
          $6,
          CASE WHEN $4 THEN $7 ELSE NULL END,
          $5,
          $6,
          $7,
          $8::text[],
          $9::jsonb,
          now(),
          CASE WHEN $4 THEN now() ELSE NULL END
        )
        ON CONFLICT (account_id, activity_key) DO UPDATE
        SET
          activity_type = EXCLUDED.activity_type,
          attempts = aero.account_learning_progress.attempts + 1,
          completions = aero.account_learning_progress.completions +
            CASE WHEN $4 THEN 1 ELSE 0 END,
          best_score = CASE
            WHEN EXCLUDED.best_score IS NULL THEN aero.account_learning_progress.best_score
            WHEN aero.account_learning_progress.best_score IS NULL
              OR EXCLUDED.best_score > aero.account_learning_progress.best_score
              THEN EXCLUDED.best_score
            ELSE aero.account_learning_progress.best_score
          END,
          best_possible_score = CASE
            WHEN EXCLUDED.best_score IS NOT NULL AND (
              aero.account_learning_progress.best_score IS NULL
              OR EXCLUDED.best_score > aero.account_learning_progress.best_score
            ) THEN EXCLUDED.best_possible_score
            ELSE COALESCE(
              aero.account_learning_progress.best_possible_score,
              EXCLUDED.best_possible_score
            )
          END,
          best_duration_ms = CASE
            WHEN NOT $4 THEN aero.account_learning_progress.best_duration_ms
            WHEN aero.account_learning_progress.best_duration_ms IS NULL
              THEN EXCLUDED.last_duration_ms
            WHEN EXCLUDED.last_duration_ms IS NULL
              THEN aero.account_learning_progress.best_duration_ms
            ELSE LEAST(
              aero.account_learning_progress.best_duration_ms,
              EXCLUDED.last_duration_ms
            )
          END,
          last_score = EXCLUDED.last_score,
          last_possible_score = EXCLUDED.last_possible_score,
          last_duration_ms = EXCLUDED.last_duration_ms,
          achievements = ARRAY(
            SELECT DISTINCT achievement
            FROM unnest(
              aero.account_learning_progress.achievements || EXCLUDED.achievements
            ) AS achievement
          ),
          metadata = aero.account_learning_progress.metadata || EXCLUDED.metadata,
          last_attempt_at = now(),
          last_completed_at = CASE
            WHEN $4 THEN now()
            ELSE aero.account_learning_progress.last_completed_at
          END
        RETURNING *
      `,
      [
        accountId,
        activityKey,
        activityType,
        completed,
        score,
        possibleScore,
        durationMs,
        achievements,
        JSON.stringify(metadata)
      ]
    );

    return { ok: true, status: 200, value: result.rows[0] };
  }

  async function recordRevision(accountId, value) {
    const spacecraftId = optionalText(value?.spacecraftId, 64);
    const questionId = optionalText(value?.questionId, 128);
    const difficulty = optionalText(value?.difficulty, 16);
    const correct = value?.correct === true;

    if (!spacecraftId || !SPACECRAFT_ID.test(spacecraftId)) {
      return invalid("spacecraftId is invalid.");
    }
    if (!questionId || !QUESTION_ID.test(questionId)) {
      return invalid("questionId is invalid.");
    }
    if (!difficulty || !DIFFICULTIES.has(difficulty)) {
      return invalid("difficulty is invalid.");
    }

    const result = await database.query(
      `
        INSERT INTO aero.account_revision_items (
          account_id,
          spacecraft_id,
          question_id,
          difficulty,
          status,
          wrong_count,
          correct_after_revision_count,
          selected_answer,
          correct_answer,
          question_snapshot,
          topic_key,
          last_wrong_at,
          last_reviewed_at
        )
        VALUES (
          $1,
          $2,
          $3,
          $4,
          CASE WHEN $5 THEN 'mastered' ELSE 'needs_revision' END,
          CASE WHEN $5 THEN 0 ELSE 1 END,
          CASE WHEN $5 THEN 1 ELSE 0 END,
          $6,
          $7,
          $8,
          $9,
          CASE WHEN $5 THEN NULL ELSE now() END,
          CASE WHEN $5 THEN now() ELSE NULL END
        )
        ON CONFLICT (account_id, spacecraft_id, question_id) DO UPDATE
        SET
          difficulty = EXCLUDED.difficulty,
          status = CASE WHEN $5 THEN 'mastered' ELSE 'needs_revision' END,
          wrong_count = aero.account_revision_items.wrong_count +
            CASE WHEN $5 THEN 0 ELSE 1 END,
          correct_after_revision_count =
            aero.account_revision_items.correct_after_revision_count +
            CASE WHEN $5 THEN 1 ELSE 0 END,
          selected_answer = EXCLUDED.selected_answer,
          correct_answer = EXCLUDED.correct_answer,
          question_snapshot = EXCLUDED.question_snapshot,
          topic_key = EXCLUDED.topic_key,
          last_wrong_at = CASE
            WHEN $5 THEN aero.account_revision_items.last_wrong_at
            ELSE now()
          END,
          last_reviewed_at = CASE
            WHEN $5 THEN now()
            ELSE aero.account_revision_items.last_reviewed_at
          END
        RETURNING *
      `,
      [
        accountId,
        spacecraftId,
        questionId,
        difficulty,
        correct,
        optionalText(value?.selectedAnswer),
        optionalText(value?.correctAnswer),
        optionalText(value?.question, 1000),
        optionalText(value?.topicKey, 128)
      ]
    );

    return { ok: true, status: 200, value: result.rows[0] };
  }

  return { summary, recordActivity, recordRevision };
}
