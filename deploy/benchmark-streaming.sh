#!/usr/bin/env bash
set -euo pipefail
dc() { docker compose -f compose.yaml -f compose.streaming.yaml "$@"; }
sql() { dc exec -T db psql -X -v ON_ERROR_STOP=1 -U hydrogrid -d hydrogrid -Atc "$1"; }
mkdir -p streaming-results
# Same host, image and endpoint; sequential runs, not a randomized experiment.
probe() {
  local mode="$1"
  for i in {1..20}; do curl -fsS http://127.0.0.1:8080/api/health >/dev/null; done
  for i in {1..200}; do curl -fsS -o /dev/null -w '%{time_total}\n' http://127.0.0.1:8080/api/health; done > "streaming-results/$mode-seconds.txt"
}
dc up -d --build --wait
curl -fsS --retry 30 --retry-all-errors --retry-delay 2 http://127.0.0.1:8080/api/health
probe enabled
session=44444444-4444-4444-8444-444444444444
sql "INSERT INTO demo_sessions(id) VALUES ('$session')"
start=$(date +%s%N)
sql "INSERT INTO realtime_outbox(id,session_id,event_type) SELECT gen_random_uuid(),'$session','benchmark.synthetic' FROM generate_series(1,200)"
for ((i=0;i<180;i++)); do
  count=$(sql "SELECT count(*) FROM kafka_event_receipts r JOIN realtime_outbox e ON e.id=r.event_id WHERE e.session_id='$session' AND e.kafka_published_at IS NOT NULL")
  if [[ "$count" == 200 ]]; then break; fi
  sleep 1
done
[[ "$count" == 200 ]]
end=$(date +%s%N)
sql "SELECT count(*),round(avg(extract(epoch FROM (r.received_at-e.created_at))*1000)::numeric,2),round((percentile_cont(0.95) WITHIN GROUP (ORDER BY extract(epoch FROM (r.received_at-e.created_at))*1000))::numeric,2) FROM kafka_event_receipts r JOIN realtime_outbox e ON e.id=r.event_id WHERE e.session_id='$session'" > streaming-results/events.txt
docker compose -f compose.yaml up -d --no-deps --force-recreate --no-build app
curl -fsS --retry 30 --retry-all-errors --retry-delay 2 http://127.0.0.1:8080/api/health
probe disabled
python3 - "$start" "$end" <<'PY' | tee streaming-results/summary.json
import json,sys,math,pathlib
p=pathlib.Path("streaming-results")
result={}
for mode in ("enabled","disabled"):
    a=sorted(float(x)*1000 for x in (p/f"{mode}-seconds.txt").read_text().splitlines())
    result[mode]={"requests":len(a),"mean_ms":sum(a)/len(a),"p95_ms":a[math.ceil(.95*len(a))-1]}
n,mean,p95=(p/"events.txt").read_text().strip().split("|")
elapsed=(int(sys.argv[2])-int(sys.argv[1]))/1e9
result["kafka_burst"]={"events":int(n),"mean_receipt_ms":float(mean),"p95_receipt_ms":float(p95),"observed_drain_seconds":elapsed,"observed_events_per_second":int(n)/elapsed}
print(json.dumps(result,indent=2))
PY
