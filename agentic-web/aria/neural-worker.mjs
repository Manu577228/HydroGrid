// Browser-only neural synthesis; no paid API, no audio recordings.
let modelPromise=null, queue=Promise.resolve();
function load(){
 if(!modelPromise)modelPromise=(async()=>{
  const {KokoroTTS}=await import('https://cdn.jsdelivr.net/npm/kokoro-js@1.2.1/+esm');
  return await KokoroTTS.from_pretrained('onnx-community/Kokoro-82M-v1.0-ONNX',{dtype:'q8',device:'wasm',progress_callback:p=>{if(p?.status==='progress')self.postMessage({type:'progress',file:String(p.file||''),progress:p.progress});}});
 })().catch(e=>{modelPromise=null;throw e;});
 return modelPromise;
}
let latest=0;
self.onmessage=e=>{
 const m=e.data;
 if(m.type==='cancel'){latest=Math.max(latest,m.id);return;}
 if(m.type!=='speak')return;
 latest=m.id;
 queue=queue.catch(()=>{}).then(async()=>{
  if(m.id!==latest)return;
  try{
   self.postMessage({type:'status',id:m.id,text:'Loading the neural voice. First use downloads model files…'});
   const tts=await load();
   if(m.id!==latest)return;
   self.postMessage({type:'status',id:m.id,text:'Generating live neural speech…'});
   const result=await tts.generate(m.text,{voice:m.voice,speed:0.98});
   if(m.id!==latest)return;
   const blob=result.toBlob();
   self.postMessage({type:'audio',id:m.id,blob});
  }catch(error){if(m.id===latest)self.postMessage({type:'error',id:m.id,message:String(error?.message||error)});}
 });
};