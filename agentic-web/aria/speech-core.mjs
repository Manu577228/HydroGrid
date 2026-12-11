export function matchTopic(topics,query,project=''){
const q=String(query??'').toLowerCase().trim();
if(!q)return null;
if(project==='hydrogrid'&&/\b(actual|real|urgent)\b.*\b(emergency|rescue|dispatch)\b|\b(call|dial)\s+112\b|\bdispatch\s+(a|an|the|me|my)\b/.test(q))return topics.find(t=>t.id==='safety');
const stop=new Set('the how what does can you about please explain tell with and for hydrogrid contextheist aria is are a an of me do it work works'.split(' '));
const words=[...new Set(q.match(/[a-z0-9]+/g)||[])].filter(w=>!stop.has(w)&&(w.length>2||/^\d+$/.test(w)||w==='ai'||w==='ci'));
let best=0,winner=null;
for(const t of topics){const title=new Set(t.title.toLowerCase().match(/[a-z0-9]+/g)||[]);const keys=new Set(t.keywords.toLowerCase().match(/[a-z0-9]+/g)||[]);const score=words.reduce((n,w)=>n+(title.has(w)?3:keys.has(w)?1:0),0);if(score>best){best=score;winner=t;}}
return winner;
}
export function rankVoice(v){const name=v.name.toLowerCase();const female=/samantha|zira|jenny|aria|ava|susan|serena|veena|raveena|moira|tessa|karen|salli|female|google us english|google uk english female|victoria|allison|kate|natasha|sonia/.test(name);return (v.lang?.toLowerCase().startsWith('en')?100:0)+(female?50:0)+(v.localService?5:0)+(v.default?1:0);}
export function speechChunks(text){return String(text).replace(/→/g,' to ').replace(/\b(\d+)\/(\d+)\b/g,'$1 out of $2').replace(/https:\/\//g,'').match(/[^.!?]+[.!?]*|[.!?]+/g)?.map(x=>x.trim()).filter(Boolean)??[];}
