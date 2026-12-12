import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const read = name => JSON.parse(readFileSync(new URL("../"+name, import.meta.url), "utf8"));
test("peer reference is immutable, HTTPS, labeled and closed-policy allowlisted", () => {
  const network = read("hydrogrid.hocon"), manifest = read("agent-manifest.json");
  const refs = network.tools[0].tools;
  assert.equal(refs.length, 1);
  assert.match(refs[0], /^https:\/\/raw\.githubusercontent\.com\/Manu577228\/HydroGrid\/[a-f0-9]{40}\/agentic-web\/peer\/exercise_review$/);
  assert.deepEqual(manifest.allowed_peers, [new URL(refs[0]).origin]);
  assert.equal(manifest.peer_policy.mode, "closed");
  assert.ok(network.link_labels[refs[0]]);
  assert.match(network.tools[0].instructions, /Never forward the conversation, credentials/);
});
test("peer is declarative and has no downstream tools or private context", () => {
  const manifest = read("peer/agent-manifest.json"), network = read("peer/exercise_review.network.json");
  assert.equal(manifest.networks[0].name, "exercise_review");
  assert.equal(manifest.networks[0].front_man, network.tools[0].name);
  assert.equal(manifest.networks[0].hocon, "exercise_review.network.json");
  assert.deepEqual(manifest.allowed_peers, []);
  assert.deepEqual(network.tools[0].tools, []);
  assert.equal(manifest.actions, undefined);
  assert.equal(network.tools[0].sly_data, undefined);
  assert.match(network.tools[0].instructions, /never claim to verify actual outcomes/);
});
