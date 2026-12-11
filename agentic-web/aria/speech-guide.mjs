import {matchTopic,rankVoice,speechChunks} from './speech-core.mjs';
const el=id=>document.getElementById(id);
export function mountGuide({topics,project}){
 const synth=window.speechSynthesis,Recognition=window.SpeechRecognition||window.webkitSpeechRecognition;
 let selected=topics[0],voices=[],run=0,utterance=null,audio=null,audioUrl=null,worker=null,recognition=null;
 const status=msg=>{el('voice-status').textContent=msg};
 function stop(){run++;if(worker)worker.postMessage({type:'cancel',id:run});if(synth)synth.cancel();utterance=null;if(audio){audio.pause();audio=null}if(audioUrl){URL.revokeObjectURL(audioUrl);audioUrl=null}el('audio-player').removeAttribute('src');el('audio-player').hidden=true;if(recognition){try{recognition.abort()}catch{}recognition=null}document.body.classList.remove('speaking');}
 function show(t){selected=t;el('tag').textContent=t?.tag||'NO MATCH';el('title').textContent=t?.title||'No curated answer found';el('text').textContent=t?.answer||'I can explain the documented topics shown here. Please choose a question or try a different search.';el('source').hidden=!t;if(t)el('source').href=t.url;for(const b of el('topics').children)b.setAttribute('aria-pressed',String(b.dataset.id===t?.id));}
 function loadVoices(){if(!synth)return;const prev=el('voice-select').value;voices=synth.getVoices().slice().sort((a,b)=>rankVoice(b)-rankVoice(a));el('voice-select').replaceChildren(new Option('Automatic English voice',''));for(const v of voices)el('voice-select').add(new Option(v.name+' ('+v.lang+')',v.voiceURI));if(voices.some(v=>v.voiceURI===prev))el('voice-select').value=prev;else if(voices.length)el('voice-select').value=voices[0].voiceURI;}
 loadVoices();if(synth)synth.addEventListener('voiceschanged',loadVoices);
 function nativeSpeak(text,id){if(!synth||!window.SpeechSynthesisUtterance){status('Browser speech is unavailable. Try Kokoro neural voice or read the answer.');return;}const chunks=speechChunks(text);let index=0;const next=()=>{if(id!==run)return;if(index>=chunks.length){document.body.classList.remove('speaking');status('Finished speaking. Ask another question.');return;}const u=new SpeechSynthesisUtterance(chunks[index++]);utterance=u;u.voice=voices.find(v=>v.voiceURI===el('voice-select').value)||voices[0]||null;u.lang=u.voice?.lang||'en-US';u.rate=0.96;u.pitch=1.05;u.onend=next;u.onerror=e=>{if(id!==run)return;document.body.classList.remove('speaking');status('Device speech unavailable ('+e.error+'). Try Kokoro or read the answer.');};synth.speak(u);};document.body.classList.add('speaking');status('Speaking with your selected device voice.');next();}
 function getWorker(){
 if(worker)return worker;
 worker=new Worker(new URL('./neural-worker.mjs',import.meta.url),{type:'module'});
 worker.onerror=()=>{if(worker){worker.terminate();worker=null;}document.body.classList.remove('speaking');status('Neural speech could not start. Try again in Chrome or Edge. Device voice remains available only if you select it.');};
 worker.onmessage=async e=>{
  const m=e.data;
  if(m.type==='progress'){if(el('engine').value!=='device'&&Number.isFinite(m.progress))status('Downloading neural model: '+Math.round(m.progress)+'% · '+m.file);return;}
  if(m.id!==run)return;
  if(m.type==='status'){status(m.text);return;}
  if(m.type==='error'){document.body.classList.remove('speaking');status('Neural voice failed: '+m.message+'. Retry or select another engine. Your answer remains visible.');return;}
  if(m.type!=='audio')return;
  audioUrl=URL.createObjectURL(m.blob);audio=el('audio-player');audio.src=audioUrl;audio.hidden=false;
  audio.onended=()=>{if(m.id===run){document.body.classList.remove('speaking');status('Finished speaking. Ask another question.')}};
  audio.onplay=()=>{if(m.id===run){document.body.classList.add('speaking');status('Speaking live with '+el('engine').selectedOptions[0].textContent.split(' · ')[0]+'.')}};
  try{await audio.play()}catch{status('Live neural audio is ready. Press Play in the audio controls.');}
 };
 return worker;
 }
 function speak(){stop();const id=run,text=el('text').textContent,voice=el('engine').value;if(voice==='device'){nativeSpeak(text,id);return;}try{status('Preparing live neural response…');getWorker().postMessage({type:'speak',id,text,voice});}catch(e){status('Neural voice unavailable: '+String(e.message||e)+'. Try Chrome or Edge; no automatic device voice.');}}
 el('engine').addEventListener('change',()=>{stop();el('device-option').hidden=el('engine').value!=='device';status('Voice selected. Press Speak answer or ask another question.');});
 function ask(q,autoplay){stop();show(matchTopic(topics,q,project));if(autoplay)speak();}
 for(const t of topics){const b=document.createElement('button');b.type='button';b.textContent=t.title;b.dataset.id=t.id;b.setAttribute('aria-pressed','false');b.addEventListener('click',()=>{stop();show(t);if(el('auto-read').checked)speak();});el('topics').append(b);}
 el('search').addEventListener('submit',e=>{e.preventDefault();ask(el('question').value,el('auto-read').checked)});el('voice').addEventListener('click',speak);el('stop').addEventListener('click',()=>{stop();status('Stopped.');});el('mic').disabled=!Recognition;el('mic').addEventListener('click',()=>{if(!Recognition)return;stop();const r=new Recognition();recognition=r;r.lang='en-US';r.interimResults=false;r.maxAlternatives=1;r.onstart=()=>status('Listening. Ask one project question.');r.onresult=e=>{if(recognition!==r)return;recognition=null;const q=e.results[0][0].transcript;el('question').value=q;ask(q,true)};r.onerror=e=>{if(recognition===r){recognition=null;status('Microphone unavailable ('+e.error+'). Type your question instead.')}};r.onend=()=>{if(recognition===r){recognition=null;status('Listening ended. Type a question or try again.')}};try{r.start()}catch{recognition=null;status('Could not start microphone. Type a question instead.');}});window.addEventListener('pagehide',stop);show(selected);status('Bella neural voice selected. Ask a question or press Speak answer to load the model.');
}
