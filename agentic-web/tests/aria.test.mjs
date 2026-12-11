import test from 'node:test';
import assert from 'node:assert/strict';
import {topics,findTopic,sourceRevision} from '../aria/knowledge.mjs';
import {agentId} from '../aria/voice-config.mjs';
test('curated sources pinned and distinct',()=>{assert.equal(new Set(topics.map(t=>t.id)).size,topics.length);assert.ok(topics.every(t=>t.url.includes(sourceRevision)&&t.answer.length>30));});
test('beam, benchmarks, architecture and algorithms retrieve source-backed topics',()=>{for(const [q,id] of [['How does beam search work?','beam'],['Explain all 12 algorithms','algorithms'],['system architecture','architecture'],['benchmark results','benchmark'],['offline outbox','offline']])assert.equal(findTopic(q)?.id,id);});
test('unknown question does not invent an answer',()=>assert.equal(findTopic('quantum chemistry'),null));
test('emergency request routes to responsible-use boundary',()=>assert.equal(findTopic('dispatch a real rescue'),topics.find(t=>t.id==='safety')));
test('voice config uses the approved HydroGrid agent ID',()=>assert.equal(agentId,'agent_4501m9hxw3taf9qsa94pw397p1kw'));
