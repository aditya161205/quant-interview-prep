#!/usr/bin/env bash
# Copy QuantPrep's data from the old Supabase project (Tokyo) into a new one (Mumbai).
#
# Before running:
#   1. Create the new project in ap-south-1 and run supabase/schema.sql and
#      supabase/problems.sql in its SQL Editor (tables must exist, empty).
#   2. Install the Postgres client tools (v15+):  brew install libpq && brew link --force libpq
#   3. In each project: Project Settings -> Database -> Connection string -> "Session pooler"
#      (port 5432). Export them in your own shell, not in this file:
#         export OLD_DB_URL='postgresql://postgres.OLDREF:PASSWORD@aws-0-ap-northeast-1.pooler.supabase.com:5432/postgres'
#         export NEW_DB_URL='postgresql://postgres.NEWREF:PASSWORD@aws-0-ap-south-1.pooler.supabase.com:5432/postgres'
#
# Then:  bash scripts/migrate-supabase.sh
#
# Copies data only (no schema): auth users + their Google identities first, then the
# app tables, so foreign keys to auth.users resolve. Sessions/refresh tokens are not
# copied, so everyone signs in again once.
set -euo pipefail

: "${OLD_DB_URL:?export OLD_DB_URL first}"
: "${NEW_DB_URL:?export NEW_DB_URL first}"

DUMP="$(mktemp -d)/quantprep-data.sql"

pg_dump "$OLD_DB_URL" \
  --data-only --no-owner --no-privileges \
  --table=auth.users \
  --table=auth.identities \
  --table=public.progress \
  --table=public.path_progress \
  --table=public.path_code \
  --table=public.subscriptions \
  --table=public.problems \
  --file="$DUMP"

echo "Dumped to $DUMP ($(wc -c <"$DUMP") bytes). Restoring..."

# One transaction: if anything fails, nothing is half-copied.
# session_replication_role=replica skips triggers during the load.
{
  echo "SET session_replication_role = replica;"
  cat "$DUMP"
} | psql "$NEW_DB_URL" --single-transaction --set ON_ERROR_STOP=1 --quiet

echo "Row counts (old -> new):"
for t in auth.users auth.identities public.progress public.path_progress public.path_code public.subscriptions public.problems; do
  o=$(psql "$OLD_DB_URL" -tAc "select count(*) from $t")
  n=$(psql "$NEW_DB_URL" -tAc "select count(*) from $t")
  printf '  %-22s %6s -> %6s %s\n' "$t" "$o" "$n" "$([ "$o" = "$n" ] && echo ok || echo MISMATCH)"
done

rm -f "$DUMP"
