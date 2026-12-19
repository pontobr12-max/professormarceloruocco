import{PocketTTS,decodeAudioFile,chunksToWavBlob}from'./lib/index.js';
import{preparar}from'./texto.js';
const $=i=>document.getElementById(i);
const CE='vozes-marcelo-v1',MB=165;
let tts,ocupado=false,url;const refs={};

if('serviceWorker'in navigator&&!window.crossOriginIsolated){
  navigator.serviceWorker.register('sw.js').then(()=>navigator.serviceWorker.ready).then(()=>{
    let ja=1;try{ja=sessionStorage.getItem('iso');sessionStorage.setItem('iso','1')}catch{}
    if(!ja&&!ocupado&&!$('texto').dataset.mexeu)location.reload();
  }).catch(()=>{});
}
const diz=(t,erro)=>{$('estado').textContent=t;$('estado').className=erro?'erro':''};
const barra=v=>{$('barra').hidden=v==null;if(v!=null)$('barra').value=v};

const visto={};
function progresso(e){
  if(e.type!=='progress')return;
  visto[e.label]=e.loaded;
  const mb=Object.values(visto).reduce((a,b)=>a+b,0)/1e6;
  barra(Math.min(1,mb/MB));
  diz(e.fromCache?'Abrindo o programa de voz…':`Baixando o programa de voz, só na primeira vez: ${Math.round(mb)} de ${MB} MB`);
}
async function carregar(){
  if(tts?.ready)return tts;
  tts??=new PocketTTS({language:'portuguese',ortBaseUrl:new URL('ort/',location.href).href,maxThreads:navigator.hardwareConcurrency||4});
  await tts.load(progresso);
  return tts;
}
async function voz(id){
  if(refs[id])return refs[id];
  const chave=new URL('emb/'+id,location.href).href;let emb,c;
  try{c=await caches.open(CE);const r=await c.match(chave);if(r)emb={data:new Float32Array(await r.arrayBuffer()),shape:JSON.parse(r.headers.get('x-shape'))}}catch{}
  if(!emb){
    diz('Aprendendo esta voz…');
    const r=await fetch('../'+id+'.wav');if(!r.ok)throw Error('não achei a gravação da voz');
    const{audio,sampleRate}=await decodeAudioFile(await r.arrayBuffer());
    emb=await tts.encodeVoice(audio,{inputSampleRate:sampleRate});
    try{await c?.put(chave,new Response(emb.data.slice().buffer,{headers:{'x-shape':JSON.stringify(emb.shape)}}))}catch{}
  }
  return refs[id]=await tts.loadVoiceEmbedding(emb,id);
}
const s1=n=>n.toFixed(1).replace('.',',');
$('texto').oninput=()=>{$('texto').dataset.mexeu=1;$('conta').textContent=$('texto').value.length+' de 1000 letras'};
$('parar').onclick=()=>{diz('Parando…');tts?.stop()};
$('form').onsubmit=async ev=>{
  ev.preventDefault();if(ocupado)return;
  const texto=preparar($('texto').value);
  if(!/[\p{L}]/u.test(texto)){diz('Escreva um texto primeiro.',1);$('texto').focus();return}
  ocupado=true;$('falar').disabled=true;$('saida').hidden=true;$('som').pause();
  try{
    diz('Abrindo o programa de voz…');await carregar();
    const ref=await voz(document.querySelector('[name=voz]:checked').value);
    barra(null);$('parar').hidden=false;diz('Criando a fala…');
    const t0=performance.now(),partes=[];let n=0;
    const m=await tts.generate(texto,{voice:ref,onChunk:a=>{partes.push(a);n+=a.length;diz(`Criando a fala… ${s1(n/24000)} segundos prontos`)}});
    if(!n){diz('Parado.');return}
    const blob=chunksToWavBlob(partes,24000);
    if(url)URL.revokeObjectURL(url);url=URL.createObjectURL(blob);
    $('som').src=url;$('baixar').href=url;$('saida').hidden=false;
    diz(`${m.stopped?'Parado. ':''}Pronto: ${s1(n/24000)} segundos de fala, feitos em ${s1((performance.now()-t0)/1000)} segundos.`);
    window.ultima={partes,texto,info:tts.info,metrics:m};
    $('som').play().catch(()=>{});
  }catch(e){
    console.error(e);
    diz('Não consegui criar a fala. Confira a internet e tente de novo. Detalhe: '+e.message,1);
  }finally{ocupado=false;$('falar').disabled=false;$('parar').hidden=true;barra(null)}
};
