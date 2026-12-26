-- 0075_price_list.sql: the dated price shown beside each price, and the
-- price lists published as files (workers/db-worker/src/price-list.ts).
--
-- pricingPlans gains the price the line under it names ("Price on
-- 10 September 2026: EUR 5.00"):
--   referenceAmount  minor units, in the row's own currency
--   referenceDate    the day that price applied, YYYY-MM-DD in Zagreb
-- A price change never touches either. A plan that is sold for the first
-- time later has both NULL here; the worker then writes its first price and
-- the day it was first on sale, once.
--
-- The packs and the supporter tiers with a price have been sold at today's
-- prices since before 10 September 2026, so theirs is copied from `amount`.
-- No price is written into this file: they live in each database only. A row
-- that needs another one is set by a later migration's UPDATE; the line and
-- the published list follow it.

ALTER TABLE pricingPlans ADD COLUMN referenceAmount INTEGER;
ALTER TABLE pricingPlans ADD COLUMN referenceDate TEXT;

UPDATE pricingPlans
   SET referenceAmount = amount,
       referenceDate = '2026-09-10'
 WHERE kind IN ('pack', 'donation')
   AND amount > 0
   AND customAmount = 0
   AND COALESCE(stripePriceId, '') <> '';

-- Every price list there has been, as it was published. A row is written when
-- the list differs from the newest one, and is never changed or removed, so
-- an earlier list stays readable under its own file name.
CREATE TABLE IF NOT EXISTS priceLists (
  number INTEGER PRIMARY KEY,   -- 1, 2, 3 ...; part of the file name
  publishedAt TEXT NOT NULL,    -- ISO, UTC
  fileName TEXT NOT NULL UNIQUE,
  csv TEXT NOT NULL
);
