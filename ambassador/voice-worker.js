
let model=null,loading=null,latest=0,queue=Promise.resolve();
const memo=new Map(),post=(type,fields={})=>self.postMessage({type,...fields});
async function load(){
 if(model)return model;if(loading)return loading;
 loading=(async()=>{
 const {KokoroTTS}=await import("https://cdn.jsdelivr.net/npm/kokoro-js@1.2.1/+esm");
 model=await KokoroTTS.from_pretrained("onnx-community/Kokoro-82M-v1.0-ONNX",{dtype:"q8",device:"wasm",progress_callback:p=>{if(p.status==="progress"&&Number.isFinite(p.progress))post("progress",{id:latest,percent:Math.round(p.progress),file:p.file||"model"})}});
 return model;
 })().catch(e=>{loading=null;throw e});return loading;
}
function split(text){
 const s=text.replace(/\|/g,", ").replace(/https?:\/\/\S+/g,"link in the documentation").replace(/[×]/g," times ").replace(/[−]/g," minus ").replace(/²/g," squared ").replace(/→/g,", then ").replace(/\s+/g," ").trim();
 const out=[];let buf="";for(const word of s.split(" ")){if(buf&&buf.length+word.length>170){out.push(buf);buf=""}buf+=(buf?" ":"")+word;if(buf.length>80&&/[.!?]$/.test(word)){out.push(buf);buf=""}}if(buf)out.push(buf);return out;
}
async function generate(id,text){const tts=await load();post("model-ready",{id});if(id!==latest)return;for(const [i,part] of split(text).entries()){if(id!==latest)return;let blob=memo.get(part);if(!blob){const audio=await tts.generate(part,{voice:"af_heart",speed:1.04});blob=await audio.toBlob();if(!(blob instanceof Blob)||blob.size<1000)throw Error("No audio samples generated");memo.set(part,blob);if(memo.size>64)memo.delete(memo.keys().next().value)}if(id!==latest)return;post("audio",{id,index:i,blob})}if(id===latest)post("complete",{id})}
self.onmessage=e=>{const m=e.data;if(m.type==="cancel"){latest=m.id;return}if(m.type==="speak"){latest=m.id;queue=queue.catch(()=>{}).then(()=>{if(m.id===latest)return generate(m.id,m.text)}).catch(err=>post("error",{id:m.id,message:String(err?.message||err)}));}};
