#!/usr/bin/env bash
set -euo pipefail
dc() { docker compose -f compose.yaml -f compose.streaming.yaml "$@"; }
sql() { dc exec -T db psql -X -v ON_ERROR_STOP=1 -U hydrogrid -d hydrogrid -Atc "$1"; }
wait_sql() {
  for ((i=0;i<90;i++)); do
    if [[ "$(sql "$1")" == "$2" ]]; then return 0; fi
    sleep 2
  done
  echo "Database assertion timed out" >&2
  return 1
}
dc up -d --build --wait
curl --fail --retry 30 --retry-delay 2 --retry-all-errors http://127.0.0.1:8080/api/health
session=11111111-1111-4111-8111-111111111111
first=22222222-2222-4222-8222-222222222222
second=33333333-3333-4333-8333-333333333333
sql "INSERT INTO demo_sessions(id) VALUES ('$session'); INSERT INTO realtime_outbox(id,session_id,event_type) VALUES ('$first','$session','ci.synthetic');"
wait_sql "SELECT count(*) FROM kafka_event_receipts WHERE event_id='$first'" 1
wait_sql "SELECT count(*) FROM realtime_outbox WHERE id='$first' AND kafka_published_at IS NOT NULL" 1
sql "UPDATE realtime_outbox SET kafka_published_at=NULL WHERE id='$first'"
wait_sql "SELECT count(*) FROM realtime_outbox WHERE id='$first' AND kafka_published_at IS NOT NULL" 1
dc stop kafka
sql "INSERT INTO realtime_outbox(id,session_id,event_type) VALUES ('$second','$session','ci.synthetic')"
sleep 15
wait_sql "SELECT count(*) FROM realtime_outbox WHERE id='$second' AND kafka_published_at IS NULL" 1
curl --fail http://127.0.0.1:8080/api/health
dc start kafka
wait_sql "SELECT count(*) FROM kafka_event_receipts WHERE event_id='$second'" 1
wait_sql "SELECT count(*) FROM realtime_outbox WHERE id='$second' AND kafka_published_at IS NOT NULL" 1
[[ "$(sql "SELECT count(*) FROM kafka_event_receipts WHERE event_id IN ('$first','$second')")" == 2 ]]
[[ "$(dc exec -T redis redis-cli SET hydrogrid:ci:probe ok EX 30)" == OK ]]
[[ "$(dc exec -T redis redis-cli GET hydrogrid:ci:probe)" == ok ]]
dc stop redis
curl --fail http://127.0.0.1:8080/api/health
dc start redis
echo "Streaming smoke assertions passed"
