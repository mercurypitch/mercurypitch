-- 0080_practice_mails.sql — who asked for practice mails, and which went out.
--
-- Separate from newsletterOptIn (0047): a yes to product updates is no yes to
-- practice mails, and stopping one leaves the other as it is. 0 for every new
-- and existing account.

ALTER TABLE users ADD COLUMN practiceMailOptIn INTEGER NOT NULL DEFAULT 0;

-- The last yes: when it was given, where ('signup' | 'home' | 'settings'),
-- and the words on the screen it was given to. A no keeps them, and adds when
-- it was said.
ALTER TABLE users ADD COLUMN practiceMailOptInAt TEXT;
ALTER TABLE users ADD COLUMN practiceMailOptInSource TEXT;
ALTER TABLE users ADD COLUMN practiceMailOptInWords TEXT;
ALTER TABLE users ADD COLUMN practiceMailOptOutAt TEXT;

-- When the question was first answered, so that Home asks once.
ALTER TABLE users ADD COLUMN practiceMailPromptedAt TEXT;

-- When the address was confirmed: days 2 and 7 count from here. An account
-- confirmed before this migration has none and counts from createdAt.
ALTER TABLE users ADD COLUMN emailVerifiedAt TEXT;

-- The daily job reads only the accounts that said yes.
CREATE INDEX IF NOT EXISTS idx_users_practice_mail
  ON users (practiceMailOptIn)
  WHERE practiceMailOptIn = 1;

-- One row per mail, written before the mail is sent. The primary key is what
-- makes a mail go out once: two jobs at the same time cannot both write it,
-- and a job that stopped after writing it does not send again.
CREATE TABLE IF NOT EXISTS practiceMailSends (
  userId TEXT NOT NULL,
  -- 'day2' | 'day7' | 'week:YYYY-MM-DD' (the Monday of its week)
  mailKey TEXT NOT NULL,
  -- 'day2' | 'day7' | 'weekly_practice' | 'weekly_challenge' | 'paused'
  kind TEXT NOT NULL,
  sentAt TEXT NOT NULL,
  -- NULL while Resend has not said it took the mail.
  resendId TEXT,
  PRIMARY KEY (userId, mailKey),
  FOREIGN KEY (userId) REFERENCES users (id) ON DELETE CASCADE
);
