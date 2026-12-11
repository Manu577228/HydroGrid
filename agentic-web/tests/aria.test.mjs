import test from 'node:test';
import assert from 'node:assert/strict';
import {topics,findTopic,sourceRevision} from '../aria/knowledge.mjs';
import {matchTopic,rankVoice,speechChunks} from '../aria/speech-core.mjs';
import {topics as contextTopics} from '../aria/contextheist/knowledge.mjs';
test('curated sources pinned and distinct',()=>{assert.equal(new Set(topics.map(t=>t.id)).size,topics.length);assert.ok(topics.every(t=>t.url.includes(sourceRevision)&&t.answer.length>30));});
test('beam, benchmarks, architecture and algorithms retrieve source-backed topics',()=>{for(const [q,id] of [['How does beam search work?','beam'],['Explain all 12 algorithms','algorithms'],['system architecture','architecture'],['benchmark results','benchmark'],['offline outbox','offline']])assert.equal(findTopic(q)?.id,id);});
test('unknown question does not invent an answer',()=>assert.equal(findTopic('quantum chemistry'),null));
test('emergency request routes to responsible-use boundary',()=>assert.equal(findTopic('dispatch a real rescue'),topics.find(t=>t.id==='safety')));
test('contextheist retrieves grounded topics',()=>{for(const [q,id] of [['Friday release recovery','demo'],['AI Context Detective','detective'],['Blind Challenge Arena','arena'],['Netlify architecture','architecture'],['Intelligence Vault','vault']])assert.equal(matchTopic(contextTopics,q,'contextheist')?.id,id);});
test('speech helpers select preferred English voice and normalize ratios',()=>{assert.ok(rankVoice({name:'Samantha',lang:'en-US',localService:true})>rankVoice({name:'Alex',lang:'en-US',localService:true}));assert.deepEqual(speechChunks('1/4 → 4/4.'),['1 out of 4  to  4 out of 4.']);});

// Selection is explicit and independent of commercial providers.
import {readFileSync} from 'node:fs';
test('both guides default to Bella and offer explicit device fallback',()=>{for(const path of ['../aria/index.html','../aria/contextheist/index.html']){const html=readFileSync(new URL(path,import.meta.url),'utf8');assert.match(html,/value="af_bella" selected/);assert.match(html,/Device voice \(manual fallback\)/);assert.doesNotMatch(html,/value="device" selected/);}});
test('live synthesis worker uses pinned Kokoro and requested voice',()=>{const code=readFileSync(new URL('../aria/neural-worker.mjs',import.meta.url),'utf8');assert.match(code,/kokoro-js@1\.2\.1/);assert.match(code,/voice:m\.voice/);assert.doesNotMatch(code,/elevenlabs\.io|heygen\.ai/);});
