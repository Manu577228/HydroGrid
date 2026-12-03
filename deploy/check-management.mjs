// Run against an isolated default Compose deployment, never production.
const base = new URL(process.env.HYDROGRID_BASE_URL || "http://127.0.0.1:8080");
if (!["127.0.0.1", "localhost", "[::1]"].includes(base.hostname)) {
  throw new Error("Management smoke check requires a loopback target");
}
async function request(path) {
  return fetch(new URL(path, base), {
    redirect: "manual",
    signal: AbortSignal.timeout(5000),
    headers: { Accept: "application/json" }
  });
}
for (const path of ["/actuator/health", "/actuator/health/liveness", "/actuator/health/readiness"]) {
  const response = await request(path);
  if (response.status !== 200) throw new Error(path + ": expected HTTP 200, got " + response.status);
  const body = await response.json();
  if (body.status !== "UP" || "components" in body || "details" in body) {
    throw new Error(path + ": expected UP without internal details");
  }
  console.log(path + ": healthy, details hidden");
}
for (const path of ["/actuator", "/actuator/prometheus", "/actuator/metrics", "/actuator/env", "/actuator/configprops", "/actuator/loggers", "/actuator/heapdump"]) {
  const response = await request(path);
  if (![401, 403, 404].includes(response.status)) {
    throw new Error(path + ": expected inaccessible endpoint, got " + response.status);
  }
  await response.body?.cancel();
  console.log(path + ": inaccessible (" + response.status + ")");
}
