# Local observability

The monitoring overlay adds Prometheus, Grafana OSS and Jaeger to the regular HydroGrid Compose stack. The application exports traces over OTLP/HTTP and emits structured JSON logs. This stack is for local development and synthetic exercises.

## Start the stack

Run from the repository root. Generate credentials for a new local stack, or reuse its existing credentials when restarting it.

```sh
export HYDROGRID_MONITORING_TOKEN="$(openssl rand -hex 32)"
export HYDROGRID_GRAFANA_PASSWORD="$(openssl rand -hex 24)"
docker compose -p hydrogrid-monitor -f compose.yaml -f compose.monitoring.yaml up -d --build --wait
curl --fail --retry 25 --retry-delay 2 --retry-all-errors http://127.0.0.1:8080/api/health
```

| Interface | Default address | Purpose |
| --- | --- | --- |
| HydroGrid | `http://127.0.0.1:8080` | Run a synthetic SOS, confirm dispatch, or ask Copilot a question. |
| Grafana | `http://127.0.0.1:3000` | Sign in as `admin` with the local Grafana password. The **HydroGrid** folder contains **HydroGrid Operational Overview** and **HydroGrid Copilot and Workflows**. |
| Prometheus | `http://127.0.0.1:9090/targets` | Check the health and latest scrape of the `hydrogrid` target. |
| Jaeger | `http://127.0.0.1:16686` | Select service `hydrogrid` and search for a recent API trace. |

Override host bindings with `HYDROGRID_PORT`, `HYDROGRID_GRAFANA_PORT`, `HYDROGRID_PROMETHEUS_PORT` or `HYDROGRID_JAEGER_PORT`. Grafana reads its initial password when it creates its database. Use Grafana account settings to change an established password.

The management server listens inside the Compose network on port `9091`. Prometheus reads the scrape token from a Compose secret. The application requires that token for the Prometheus endpoint. Health probes expose status only. Prometheus, Grafana and Jaeger UIs bind to host loopback. The OTLP receiver stays on the Compose network.

## Exercise the dashboards

1. Load the Command Center and submit a practice SOS, confirm an eligible dispatch, or replay an offline update. Use a synthetic workspace.
2. Ask Copilot for shelter capacity. Local Compose defaults to deterministic fallback without a Groq key, so the fallback panel can show `missing_key` while inference panels remain empty.
3. Allow at least two 10-second scrapes. Confirm `up{job="hydrogrid"}` is `1` in Prometheus. The operational dashboard shows mapped API request rates, 5xx percentage, p50/p95/p99 response latency, JVM heap and Hikari pool use. Percentiles are estimates from histogram buckets.
4. Open **Copilot and Workflows** to inspect provider attempt outcomes, mean inference latency, deterministic fallbacks, committed dispatches and synchronization receipts. A provider retry counts as a separate inference attempt. A replay receipt records an idempotent response to a repeat submission.
5. Search Jaeger for the `hydrogrid` service. For a failed API request, use its response `X-Request-ID` to locate the matching entry in `docker compose -p hydrogrid-monitor -f compose.yaml -f compose.monitoring.yaml logs app`. Structured logs include tracing context when a span is active.

Check readiness inside the Compose network using the Prometheus container.

```sh
docker compose -p hydrogrid-monitor -f compose.yaml -f compose.monitoring.yaml \
  exec -T prometheus wget -qO- http://app:9091/actuator/health/readiness
```

Prometheus stores seven days of metrics and Grafana persists its database in named volumes. Jaeger’s all-in-one configuration keeps recent traces in memory. This overlay samples each request for local investigation. Its measurements describe the exercised synthetic workload.

Stop the stack and keep its volumes with `docker compose -p hydrogrid-monitor -f compose.yaml -f compose.monitoring.yaml down`.
