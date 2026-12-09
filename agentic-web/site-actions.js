const source = "https://hydrogrid-response.vercel.app/";
const apiBase = new URL("./api/", import.meta.url);
export async function readPublic(path, fetcher = fetch) {
  if (!["health","graph"].includes(path)) throw new Error("Unsupported public read");
  const response = await fetcher(new URL(path, apiBase), {method:"GET",credentials:"omit",cache:"no-store",redirect:"error",signal:AbortSignal.timeout(20000)});
  if (!response.ok) throw new Error("HydroGrid public API unavailable: "+response.status);
  return response.json();
}
export function projectGraph(raw) {
  if (!Array.isArray(raw?.nodes)||!Array.isArray(raw?.roads)||!Array.isArray(raw?.blockedRoadIds)||raw.nodes.length>1000||raw.roads.length>5000) throw new Error("Invalid exercise graph");
  const nodes = raw.nodes.map(n=>({id:String(n.id),label:String(n.label)}));
  const ids=new Set(nodes.map(n=>n.id));
  if(ids.size!==nodes.length) throw new Error("Duplicate node");
  const roads=raw.roads.map(r=>({id:String(r.id),from:String(r.from),to:String(r.to),distanceKm:r.distanceKm,speedKph:r.speedKph}));
  if(roads.some(r=>!ids.has(r.from)||!ids.has(r.to)||!Number.isFinite(r.distanceKm)||r.distanceKm<=0||!Number.isFinite(r.speedKph)||r.speedKph<=0)) throw new Error("Invalid road");
  return {synthetic:true,source,nodes,roads,blockedRoadIds:raw.blockedRoadIds.map(String),intensity:Number.isFinite(raw.intensity)?raw.intensity:null};
}
export function shortest(graph,from,to,avoidClosures=true) {
  const ids=graph.nodes.map(n=>n.id);
  if(!ids.includes(from)||!ids.includes(to)) throw new Error("Choose valid exercise node IDs");
  const blocked=new Set(avoidClosures?graph.blockedRoadIds:[]), dist=new Map([[from,0]]), prev=new Map(), remaining=new Set(ids);
  const edges=new Map(ids.map(id=>[id,[]]));
  for(const r of graph.roads) if(!blocked.has(r.id)){
    const cost=60*r.distanceKm/r.speedKph;
    edges.get(r.from).push({to:r.to,id:r.id,cost});
    edges.get(r.to).push({to:r.from,id:r.id,cost});
  }
  while(remaining.size){
    let u=null,best=Infinity;
    for(const id of remaining){const d=dist.get(id)??Infinity;if(d<best){best=d;u=id;}}
    if(u===null)break;
    remaining.delete(u);
    if(u===to)break;
    for(const e of edges.get(u))if(remaining.has(e.to)&&best+e.cost<(dist.get(e.to)??Infinity)){dist.set(e.to,best+e.cost);prev.set(e.to,{from:u,road:e.id});}
  }
  if(!dist.has(to))return {reachable:false,minutes:null,nodes:[],roads:[]};
  const nodes=[to],roads=[];let cur=to;
  while(cur!==from){const p=prev.get(cur);roads.unshift(p.road);cur=p.from;nodes.unshift(cur);}
  return {reachable:true,minutes:Math.round(dist.get(to)*100)/100,nodes,roads};
}
export async function exerciseGraph(fetcher=fetch){return projectGraph(await readPublic("graph",fetcher));}
export async function compareRoutes({from,to},fetcher=fetch){const graph=await exerciseGraph(fetcher);return {synthetic:true,method:"Browser distance/speed Dijkstra; undirected exercise roads; not production dispatcher or navigation advice",intensity:graph.intensity,baseline:shortest(graph,from,to,false),closureAware:shortest(graph,from,to,true),source};}
export const evidence=()=>({synthetic:true,scenarios:9,criticalReports:141,totalReports:930,policies:[{name:"FIFO",criticalServed:92,totalServed:670},{name:"HydroGrid 2.0",criticalServed:135,totalServed:659},{name:"Initial 3.0",criticalServed:138,totalServed:648},{name:"Experimental beam",criticalServed:138,totalServed:654}],limitations:"Historical paired synthetic simulations, not actual rescues; critical-priority tradeoff reduces total served vs FIFO.",source:"https://github.com/Manu577228/HydroGrid/blob/main/docs/3.0-release-evidence.md"});
const empty={type:"object",properties:{},additionalProperties:false};
export function definitions(){return [
{name:"get_exercise_status",description:"Read public HydroGrid readiness and synthetic flag only.",effect:"read",inputSchema:empty,execute:async()=>{const h=await readPublic("health");return {status:h.status==="UP"?"UP":"DOWN",synthetic:h.synthetic===true,source};}},
{name:"get_exercise_graph",description:"Read anonymous exercise nodes, roads and closure IDs; no private or live incident data.",effect:"read",inputSchema:empty,execute:()=>exerciseGraph()},
{name:"compare_exercise_routes",description:"Compare distance/speed estimates with and without modeled closures using exercise node IDs; not actual navigation.",effect:"read",inputSchema:{type:"object",properties:{from:{type:"string",maxLength:80},to:{type:"string",maxLength:80}},required:["from","to"],additionalProperties:false},execute:args=>compareRoutes(args)},
{name:"get_dispatch_evidence",description:"Read historical synthetic paired dispatch benchmark and limitations.",effect:"read",inputSchema:empty,execute:evidence}
];}
export function registerActions(registry){for(const action of definitions())registry.register(action);}
