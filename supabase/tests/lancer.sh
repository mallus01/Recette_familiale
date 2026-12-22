#!/usr/bin/env bash
# Lance toutes les séries de tests SQL, chacune sur une base neuve :
# faux Supabase (stub), toutes les migrations, valeurs d'exemple (seed.sql),
# puis rls.sql (données communes) avant la série elle-même.
# Connexion : variables PGHOST, PGPORT, PGUSER, PGPASSWORD habituelles de psql.
# Usage : bash supabase/tests/lancer.sh            (toutes les séries)
#         bash supabase/tests/lancer.sh tags photos (quelques séries)
set -euo pipefail
cd "$(dirname "$0")/../.."

series=("$@")
if [ ${#series[@]} -eq 0 ]; then
  series=(rls)
  for f in supabase/tests/*.sql; do
    nom=$(basename "$f" .sql)
    [ "$nom" = stub-supabase ] || [ "$nom" = rls ] || series+=("$nom")
  done
fi

echecs=0
for serie in "${series[@]}"; do
  base="essai_${serie//-/_}"
  dropdb --if-exists "$base" >/dev/null 2>&1
  createdb "$base"
  {
    cat supabase/tests/stub-supabase.sql
    for m in supabase/migrations/*.sql; do cat "$m"; echo; done
    cat supabase/seed.sql
  } | psql -q -X -v ON_ERROR_STOP=1 -d "$base" >/dev/null 2>/tmp/migrations-$serie.log || {
    echo "✗ $serie : migrations en échec"; cat /tmp/migrations-$serie.log; echecs=$((echecs + 1)); continue; }
  if [ "$serie" != rls ]; then
    psql -q -X -v ON_ERROR_STOP=1 -d "$base" -f supabase/tests/rls.sql >/dev/null 2>&1
  fi
  if sortie=$(psql -q -X -v ON_ERROR_STOP=1 -d "$base" -f "supabase/tests/$serie.sql" 2>&1); then
    echo "✓ $serie"
  else
    echo "✗ $serie"; echo "$sortie" | grep -E "ERROR|CONTEXT" | head -5; echecs=$((echecs + 1))
  fi
  dropdb "$base"
done

[ "$echecs" -eq 0 ] && echo "Toutes les séries passent (${#series[@]})" || { echo "$echecs série(s) en échec"; exit 1; }
