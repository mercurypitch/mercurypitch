-- 0074_app_launch_gift.sql — the native app's launch gift gets days and a cap of its own.
--
-- Until now the gift rode on the web's featured code (launch-offer.ts): it
-- could only run while that code was open, and it shared that code's cap. The
-- app and the web launch at different times, so the gift is now a row beside
-- the codes, claimed with the same guards (promo-claim.ts): once per account,
-- once per confirmed address, and never past its cap.
--
-- It is not a code. `credits` is 0, and POST /api/billing/promo/redeem
-- redeems only rows that grant credits, so nobody can type it (App Review
-- 3.1.1). What it grants is songs in the app, as many as APP_GIFT_SONGS says.
--
-- The row starts closed three ways: switched off, no days, and a cap of 0.
-- The owner opens it with one write to the admin table API, no deploy:
--
--   PATCH /api/promoCodes/app-gift-2027
--   { "active": true, "startsAt": "...", "expiresAt": "...", "maxRedemptions": N }
--
-- The gift stays closed without a last day or without a cap: every song is a
-- separation somebody pays for.
--
-- One row, and no table changes.

INSERT OR IGNORE INTO promoCodes
  (id, code, credits, maxRedemptions, redemptionCount, startsAt, expiresAt, active, featured, createdAt, updatedAt)
VALUES
  ('app-gift-2027', 'APP-GIFT-2027', 0, 0, 0, NULL, NULL, 0, 0, '2026-12-23T00:00:00.000Z', '2026-12-23T00:00:00.000Z');
