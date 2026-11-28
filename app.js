"use strict";
const $ = id => document.getElementById(id);
const DEFAULTS = {volume:35,speaker:"2",rate:1,foreignRate:1,jaPitch:0,fadeIn:0.5,mode:"manual",hours:1,interval:10,language:"none",foreignVoices:{},pitch:1,rvKey:""};
const STORE = "brainshuffler.settings.v1";
const languages = {en:{locale:"en-US",voices:["UK English Female","UK English Male","US English Female","US English Male"]},de:{locale:"de-DE",voices:["Deutsch Female","Deutsch Male"]},it:{locale:"it-IT",voices:["Italian Female","Italian Male"]},zh:{locale:"zh-CN",voices:["Chinese Female","Chinese Male"]}};
// Stable talk-style IDs: https://github.com/VOICEVOX/voicevox_vvm#トーク
// A returned label is not a character identifier. Use the ID for known styles,
// and parse labels only for voices introduced after this catalog.
const talkCatalog = [
  ["四国めたん",[[2,"ノーマル"],[0,"あまあま"],[6,"ツンツン"],[4,"セクシー"],[36,"ささやき"],[37,"ヒソヒソ"]]],
  ["ずんだもん",[[3,"ノーマル"],[1,"あまあま"],[7,"ツンツン"],[5,"セクシー"],[22,"ささやき"],[38,"ヒソヒソ"],[75,"ヘロヘロ"],[76,"なみだめ"]]],
  ["春日部つむぎ",[[8,"ノーマル"]]],
  ["雨晴はう",[[10,"ノーマル"]]],
  ["波音リツ",[[9,"ノーマル"],[65,"クイーン"]]],
  ["玄野武宏",[[11,"ノーマル"],[39,"喜び"],[40,"ツンギレ"],[41,"悲しみ"]]],
  ["白上虎太郎",[[12,"ふつう"],[32,"わーい"],[33,"びくびく"],[34,"おこ"],[35,"びえーん"]]],
  ["青山龍星",[[13,"ノーマル"],[81,"熱血"],[82,"不機嫌"],[83,"喜び"],[84,"しっとり"],[85,"かなしみ"],[86,"囁き"]]],
  ["冥鳴ひまり",[[14,"ノーマル"]]],
  ["九州そら",[[16,"ノーマル"],[15,"あまあま"],[18,"ツンツン"],[17,"セクシー"],[19,"ささやき"]]],
  ["もち子さん",[[20,"ノーマル"],[66,"セクシー／あん子"],[77,"泣き"],[78,"怒り"],[79,"喜び"],[80,"のんびり"]]],
  ["剣崎雌雄",[[21,"ノーマル"]]],
  ["WhiteCUL",[[23,"ノーマル"],[24,"たのしい"],[25,"かなしい"],[26,"びえーん"]]],
  ["後鬼",[[27,"人間ver."],[28,"ぬいぐるみver."],[87,"人間（怒り）ver."],[88,"鬼ver."]]],
  ["No.7",[[29,"ノーマル"],[30,"アナウンス"],[31,"読み聞かせ"]]],
  ["ちび式じい",[[42,"ノーマル"]]],
  ["櫻歌ミコ",[[43,"ノーマル"],[44,"第二形態"],[45,"ロリ"]]],
  ["小夜/SAYO",[[46,"ノーマル"]]],
  ["ナースロボ＿タイプＴ",[[47,"ノーマル"],[48,"楽々"],[49,"恐怖"],[50,"内緒話"]]],
  ["†聖騎士 紅桜†",[[51,"ノーマル"]]],
  ["雀松朱司",[[52,"ノーマル"]]],
  ["麒ヶ島宗麟",[[53,"ノーマル"]]],
  ["春歌ナナ",[[54,"ノーマル"]]],
  ["猫使アル",[[55,"ノーマル"],[56,"おちつき"],[57,"うきうき"],[110,"つよつよ"],[111,"へろへろ"]]],
  ["猫使ビィ",[[58,"ノーマル"],[59,"おちつき"],[60,"人見知り"],[112,"つよつよ"]]],
  ["中国うさぎ",[[61,"ノーマル"],[62,"おどろき"],[63,"こわがり"],[64,"へろへろ"]]],
  ["栗田まろん",[[67,"ノーマル"]]],
  ["あいえるたん",[[68,"ノーマル"]]],
  ["満別花丸",[[69,"ノーマル"],[70,"元気"],[71,"ささやき"],[72,"ぶりっ子"],[73,"ボーイ"]]],
  ["琴詠ニア",[[74,"ノーマル"]]],
  ["Voidoll",[[89,"ノーマル"]]],
  ["ぞん子",[[90,"ノーマル"],[91,"低血圧"],[92,"覚醒"],[93,"実況風"]]],
  ["中部つるぎ",[[94,"ノーマル"],[95,"怒り"],[96,"ヒソヒソ"],[97,"おどおど"],[98,"絶望と敗北"]]],
  ["離途",[[99,"ノーマル"],[101,"シリアス"]]],
  ["黒沢冴白",[[100,"ノーマル"]]],
  ["ユーレイちゃん",[[102,"ノーマル"],[103,"甘々"],[104,"哀しみ"],[105,"ささやき"],[106,"ツクモちゃん"]]],
  ["東北ずん子",[[107,"ノーマル"]]],
  ["東北きりたん",[[108,"ノーマル"]]],
  ["東北イタコ",[[109,"ノーマル"]]],
  ["あんこもん",[[113,"ノーマル"],[114,"つよつよ"],[115,"よわよわ"],[116,"けだるげ"],[117,"ささやき"]]],
  ["夜語トバリ",[[118,"ノーマル"],[119,"明るい"],[120,"哀しみ"],[121,"呆れ"]]],
  ["暁記ミタマ",[[122,"ノーマル"],[123,"怒り"],[124,"哀しみ"],[125,"ささやき"]]],
  ["里石ユカ",[[126,"つぼみ"]]]
];
const knownStyles = new Map(talkCatalog.flatMap(([character,styles])=>styles.map(([id,style])=>[String(id),{character,style}])));
const CATALOG_STORE="brainshuffler.speakers.v2";
function fallbackCatalog(){
  // Preserve usable offline selection without relying on API name syntax.
  // Later styles may not be deployed by tts.quest until its catalog is updated.
  return Object.fromEntries([...knownStyles].map(([id,{character,style}])=>[id,"VOICEVOX:"+character+"（"+style+"）"]));
}
function parseSpeakerList(data){
  const source=data?.speakers??data;
  if(!source||typeof source!=="object")return {};
  return Object.fromEntries(Object.entries(source).filter(([id,label])=>/^\d+$/.test(id)&&typeof label==="string"&&label.trim()));
}
function initialSpeakerNames(){
  try{
    const cached=parseSpeakerList(JSON.parse(localStorage.getItem(CATALOG_STORE)||"null"));
    if(Object.keys(cached).length)return cached;
  }catch{}
  return fallbackCatalog();
}
const clamp = (v,min,max,defaultValue) => Number.isFinite(Number(v)) && v!=="" ? Math.min(max,Math.max(min,Number(v))) : defaultValue;
function loadSettings(){
  let saved={};try{saved=JSON.parse(localStorage.getItem(STORE)||"{}")||{};}catch{}
  const s={...DEFAULTS,...saved};
  s.volume=clamp(s.volume,0,100,35);
  s.rate=clamp(s.rate,.5,1.5,1);
  s.foreignRate=clamp(saved.foreignRate??saved.rate,.5,1.5,1);
  s.jaPitch=Math.round(clamp(s.jaPitch,-6,6,0));
  s.fadeIn=clamp(s.fadeIn,0,2,.5);
  s.pitch=clamp(s.pitch,.5,1.5,1);
  s.interval=Math.round(clamp(s.interval,1,300,10));
  s.hours=Math.round(clamp(s.hours,1,24,1));
  s.mode=s.mode==="timer"?"timer":"manual";
  s.language=Object.hasOwn(languages,s.language)?s.language:"none";
  s.speaker=/^\d+$/.test(String(s.speaker))?String(s.speaker):"2";
  s.foreignVoices=Object.fromEntries(Object.entries(languages).map(([key,value])=>[key,value.voices.includes(s.foreignVoices?.[key])?s.foreignVoices[key]:value.voices[0]]));
  s.rvKey=typeof s.rvKey==="string"?s.rvKey:"";
  return s;
}
let settings=loadSettings();
let speakerNames=initialSpeakerNames();
let catalogVerified=false;
function fillSelect(select,entries,selected){
  select.replaceChildren(...entries.map(([value,label])=>new Option(label,value)));
  if(entries.some(([value])=>String(value)===String(selected)))select.value=selected;
}
function splitSpeaker(label,id){
  if(knownStyles.has(String(id)))return knownStyles.get(String(id));
  const clean=String(label).trim().replace(/^VOICEVOX\s*[:：]\s*/iu,"").trim();
  // Match the last balanced pair, including nested parentheses in style names.
  const closing=clean.at(-1);
  if(closing===")"||closing==="）"){
    let depth=0;
    for(let i=clean.length-1;i>=0;i--){
      const ch=clean[i];
      if(ch===")"||ch==="）")depth++;
      else if(ch==="("||ch==="（"){
        if(--depth===0){
          const character=clean.slice(0,i).trim(),style=clean.slice(i+1,-1).trim();
          if(character&&style)return {character,style};
          break;
        }
      }
    }
  }
  // Never collapse unidentified voices into one empty/VOICEVOX character.
  return {character:clean||"話者 "+id,style:"標準"};
}
function speakerGroups(){
  const values={...speakerNames};
  if(!catalogVerified&&!values[settings.speaker])values[settings.speaker]="話者 "+settings.speaker;
  const groups=new Map();
  for(const [id,label] of Object.entries(values)){
    const {character,style}=splitSpeaker(label,id);
    if(!groups.has(character))groups.set(character,[]);
    groups.get(character).push({id,style});
  }
  const styleOrder=style=>["ノーマル","標準","ふつう"].includes(style)?0:1;
  for(const styles of groups.values())styles.sort((a,b)=>styleOrder(a.style)-styleOrder(b.style));
  return groups;
}
function renderVoices(){
  const groups=speakerGroups();
  let selected=[...groups].find(([,styles])=>styles.some(x=>x.id===settings.speaker));
  if(!selected){selected=[...groups][0];if(!selected)return;settings.speaker=selected[1][0].id;persist();}
  const [character,styles]=selected;
  fillSelect($("character"),[...groups.keys()].map(x=>[x,x]),character);
  fillSelect($("speaker"),styles.map(x=>[x.id,x.style]),settings.speaker);
  $("credit").firstChild.textContent="VOICEVOX:"+character+" / ";
}
$("character").addEventListener("change",()=>{
  const styles=speakerGroups().get($("character").value);
  if(!styles?.length)return;
  settings.speaker=(styles.find(x=>x.style==="ノーマル"||x.style==="標準")||styles[0]).id;
  persist();renderVoices();
});
function render(){
  for(const key of ["volume","rate","foreignRate","jaPitch","fadeIn","pitch","mode","hours","interval","language","rvKey"])$(key).value=settings[key];
  renderVoices();
  $("timerRow").hidden=settings.mode!=="timer";
  $("foreignSettings").hidden=settings.language==="none";
  if(settings.language!=="none")fillSelect($("foreignVoice"),languages[settings.language].voices.map(x=>[x,x]),settings.foreignVoices[settings.language]);
  $("volumeValue").value=settings.volume+"%";
  $("rateValue").value=settings.rate.toFixed(1)+"×";
  $("foreignRateValue").value=settings.foreignRate.toFixed(1)+"×";
  $("jaPitchValue").value=(settings.jaPitch>0?"+":"")+settings.jaPitch;
  $("fadeInValue").value=settings.fadeIn.toFixed(1)+"秒";
  $("pitchValue").value=settings.pitch.toFixed(1);
}
function persist(){try{localStorage.setItem(STORE,JSON.stringify(settings));}catch{}}
for(const key of ["volume","rate","foreignRate","jaPitch","fadeIn","pitch","mode","hours","interval","language","speaker","rvKey"]){
  const el=$(key);
  const change=()=>{
    if(key==="volume")settings.volume=clamp(el.value,0,100,35);
    else if(key==="fadeIn")settings.fadeIn=clamp(el.value,0,2,.5);
    else if(key==="jaPitch")settings.jaPitch=Math.round(clamp(el.value,-6,6,0));
    else if(key==="rate"||key==="foreignRate"||key==="pitch")settings[key]=clamp(el.value,.5,1.5,1);
    else if(key==="hours"||key==="interval")settings[key]=Math.round(clamp(el.value,1,key==="hours"?24:300,key==="hours"?1:10));
    else settings[key]=el.value;
    persist();render();
  };
  el.addEventListener(el.type==="range"?"input":"change",change);
  if(key==="rvKey")el.addEventListener("input",()=>{settings.rvKey=el.value;persist();});
}
$("foreignVoice").addEventListener("change",()=>{settings.foreignVoices[settings.language]=$("foreignVoice").value;persist();});
$("count").textContent=BRAIN_WORDS.length+"語";
render();

const abortError=()=>new DOMException("Stopped","AbortError");
function check(signal){if(signal.aborted)throw abortError();}
function sleep(ms,signal){
  return new Promise((resolve,reject)=>{
    if(signal.aborted)return reject(abortError());
    const finish=()=>{signal.removeEventListener("abort",cancel);resolve();};
    const timer=setTimeout(finish,Math.max(0,ms));
    function cancel(){clearTimeout(timer);reject(abortError());}
    signal.addEventListener("abort",cancel,{once:true});
  });
}
async function request(url,signal,options={}){
  check(signal);
  const controller=new AbortController();
  const relay=()=>controller.abort();
  signal.addEventListener("abort",relay,{once:true});
  const timeout=setTimeout(relay,30000);
  try{
    const response=await fetch(url,{...options,signal:controller.signal});
    const body=await (options.binary?response.blob():response.json());
    if(!response.ok && !(!options.binary&&body?.retryAfter))throw Error("HTTP "+response.status);
    return body;
  } finally{clearTimeout(timeout);signal.removeEventListener("abort",relay);}
}
async function refreshSpeakers(){
  // The provider documents this static endpoint as the quota-free alternative.
  const endpoints=["https://static.tts.quest/voicevox_speakers_utf8.json","https://api.tts.quest/v3/voicevox/speakers_array"];
  for(const endpoint of endpoints){
    try{
      const data=await request(endpoint,new AbortController().signal);
      const names=parseSpeakerList(data);
      if(!Object.keys(names).length)continue;
      speakerNames=names;catalogVerified=true;
      try{localStorage.setItem(CATALOG_STORE,JSON.stringify(names));}catch{}
      renderVoices();return;
    }catch{ /* Try the documented alternative, then retain last known list. */ }
  }
}
refreshSpeakers();

// Cache unmodified generated Japanese MP3 files. Bounded FIFO, best effort.
const cacheDB = new Promise(resolve=>{
  try{
    const req=indexedDB.open("brainshuffler-audio-v1",1);
    req.onupgradeneeded=()=>req.result.createObjectStore("audio");
    req.onsuccess=()=>resolve(req.result);req.onerror=()=>resolve(null);req.onblocked=()=>resolve(null);
  }catch{resolve(null);}
});
async function cached(key){
  const db=await cacheDB;if(!db)return null;
  return new Promise(resolve=>{try{const q=db.transaction("audio").objectStore("audio").get(key);q.onsuccess=()=>resolve(q.result?.blob||null);q.onerror=()=>resolve(null);}catch{resolve(null);}});
}
async function remember(key,blob){
  const db=await cacheDB;if(!db)return;
  try{
    const tx=db.transaction("audio","readwrite"),store=tx.objectStore("audio");
    store.put({blob,created:Date.now()},key);
    const all=store.getAllKeys();
    all.onsuccess=()=>{if(all.result.length>500){
      const values=store.getAll();
      values.onsuccess=()=>{all.result.map((k,i)=>[k,values.result[i].created]).sort((a,b)=>a[1]-b[1]).slice(0,all.result.length-500).forEach(([k])=>store.delete(k));};
    }};
  }catch{}
}
function safeAudioUrl(value){
  const url=new URL(value);
  if(url.protocol!=="https:"||!/^audio\d+\.tts\.quest$/.test(url.hostname))throw Error("不正な音声URL");
  return url.href;
}
async function japaneseBlob(word,s,signal,status){
  const key=JSON.stringify([s.speaker,word.reading,word.ja]);
  const hit=await cached(key);check(signal);if(hit)return hit;
  const url=new URL("https://api.tts.quest/v3/voicevox/synthesis");
  url.searchParams.set("speaker",s.speaker);url.searchParams.set("text",word.reading);
  let data;
  for(let attempt=0;attempt<4;attempt++){
    status("日本語音声を生成中");
    data=await request(url,signal);
    if(data.success)break;
    if(!(Number(data.retryAfter)>0)||attempt===3)throw Error(data.errorMessage||"音声生成に失敗しました");
    status("音声APIの利用制限を待機中");
    await sleep(Math.ceil(Number(data.retryAfter)*1000)+100,signal);
  }
  check(signal);
  if(data.speakerName)$("credit").firstChild.textContent=String(data.speakerName)+" / ";
  const statusUrl=safeAudioUrl(data.audioStatusUrl);
  const deadline=Date.now()+90000;
  while(true){
    const state=await request(statusUrl,signal,{cache:"no-store"});
    if(state.isAudioError)throw Error("VOICEVOXの音声生成に失敗しました");
    if(state.isAudioReady)break;
    if(Date.now()>=deadline)throw Error("音声生成がタイムアウトしました");
    await sleep(1500,signal);
  }
  const blob=await request(safeAudioUrl(data.mp3DownloadUrl||data.wavDownloadUrl),signal,{binary:true});
  if(!blob.size)throw Error("空の音声");
  check(signal);void remember(key,blob);return blob;
}

// Encode mono PCM after applying the configured fade-in and user volume.
// The silence is part of the same media element playback, not a JS timer.
function wav(samples,rate){
  const buffer=new ArrayBuffer(44+samples.length*2),v=new DataView(buffer);
  function tag(i,s){for(let j=0;j<s.length;j++)v.setUint8(i+j,s.charCodeAt(j));}
  tag(0,"RIFF");v.setUint32(4,36+samples.length*2,true);tag(8,"WAVE");tag(12,"fmt ");
  v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);
  v.setUint32(24,rate,true);v.setUint32(28,rate*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);
  tag(36,"data");v.setUint32(40,samples.length*2,true);
  for(let i=0;i<samples.length;i++){const n=Math.max(-1,Math.min(1,samples[i]));v.setInt16(44+i*2,n<0?n*32768:n*32767,true);}
  return new Blob([buffer],{type:"audio/wav"});
}
function pitchRatio(s){return 2**(s.jaPitch/12);}
function japanesePlaybackRate(s){return s.rate/pitchRatio(s);}
async function prepare(blob,s,waitSeconds,signal){
  const rate=24000,ctx=new OfflineAudioContext(1,1,rate);
  const decoded=await ctx.decodeAudioData(await blob.arrayBuffer());
  check(signal);
  const speech=new Float32Array(decoded.length);
  for(let ch=0;ch<decoded.numberOfChannels;ch++){
    const data=decoded.getChannelData(ch);
    for(let i=0;i<data.length;i++)speech[i]+=data[i]/decoded.numberOfChannels;
  }
  // Remove long padding, preserving a small margin before and after speech.
  let first=0,last=speech.length;
  while(first<last&&Math.abs(speech[first])<.003)first++;
  while(last>first&&Math.abs(speech[last-1])<.003)last--;
  if(first===last)throw Error("音声データが無音です");
  first=Math.max(0,first-Math.round(rate*.01));
  last=Math.min(speech.length,last+Math.round(rate*.01));
  // Resample speech to shift pitch, then compensate tempo using pitch-preserving playback.
  const ratio=pitchRatio(s), playbackRate=japanesePlaybackRate(s);
  const length=Math.max(1,Math.round((last-first)/ratio));
  const fade=Math.round(rate*s.fadeIn*playbackRate);
  const tail=Math.max(0,Math.round(rate*waitSeconds*playbackRate));
  const samples=new Float32Array(length+tail);
  for(let i=0;i<length;i++){
    const position=Math.min(last-1,first+i*ratio),left=Math.floor(position),fraction=position-left;
    const sample=speech[left]*(1-fraction)+speech[Math.min(last-1,left+1)]*fraction;
    const fadeGain=fade>0?Math.min(1,i/fade):1;
    samples[i]=sample*s.volume/100*fadeGain*Math.min(1,(length-1-i)/Math.max(1,rate*.025*playbackRate));
  }
  return wav(samples,rate);
}
const audio=new Audio();
audio.preload="auto";
audio.setAttribute("playsinline","");
let objectURL="";
function clearAudio(){
  audio.pause();audio.removeAttribute("src");audio.load();
  if(objectURL){URL.revokeObjectURL(objectURL);objectURL="";}
}
function setAudio(blob,rate){
  clearAudio();objectURL=URL.createObjectURL(blob);
  audio.src=objectURL;audio.playbackRate=rate;audio.preservesPitch=true;audio.volume=1;
}
function playAudio(blob,rate,signal){
  check(signal);setAudio(blob,rate);
  return new Promise((resolve,reject)=>{
    let settled=false;
    const cleanup=()=>{audio.removeEventListener("ended",ended);audio.removeEventListener("error",failed);signal.removeEventListener("abort",cancel);};
    function done(error){if(settled)return;settled=true;cleanup();clearAudio();error?reject(error):resolve();}
    const ended=()=>done();
    const failed=()=>done(Error("音声を再生できませんでした"));
    const cancel=()=>done(abortError());
    audio.addEventListener("ended",ended,{once:true});audio.addEventListener("error",failed,{once:true});
    signal.addEventListener("abort",cancel,{once:true});
    audio.play().catch(done);
  });
}
let sdkPromise, sdkKey="";
async function responsive(key){
  if(!key.trim())throw Error("ResponsiveVoiceキー未設定");
  if(!sdkPromise){
    sdkPromise=new Promise((resolve,reject)=>{
      if(globalThis.responsiveVoice)return resolve(globalThis.responsiveVoice);
      const script=document.createElement("script");
      script.src="https://cdn.responsivevoice.org/sdk/latest/responsivevoice.js";
      const timeout=setTimeout(()=>{script.remove();reject(Error("ResponsiveVoiceの読み込みに失敗"));},15000);
      script.onload=()=>{clearTimeout(timeout);globalThis.responsiveVoice?resolve(globalThis.responsiveVoice):reject(Error("SDK未検出"));};
      script.onerror=()=>{clearTimeout(timeout);script.remove();reject(Error("SDK読み込み失敗"));};
      document.head.append(script);
    }).catch(e=>{sdkPromise=null;throw e;});
  }
  const rv=await sdkPromise;
  if(sdkKey!==key){await rv.init({apiKey:key.trim()});sdkKey=key;}
  return rv;
}
function speechPromise(start,cancel,signal){
  return new Promise((resolve,reject)=>{
    if(signal.aborted)return reject(abortError());
    let done=false;
    const timer=setTimeout(()=>{finish(Error("読み上げがタイムアウトしました"));cancel();},30000);
    function finish(error){
      if(done)return;done=true;clearTimeout(timer);signal.removeEventListener("abort",stop);error?reject(error):resolve();
    }
    function stop(){finish(abortError());cancel();}
    signal.addEventListener("abort",stop,{once:true});
    try{start(()=>finish(),e=>finish(Error(String(e?.error||e||"読み上げ失敗"))));}catch(e){finish(e);}
  });
}
async function foreignSpeech(word,s,signal,status){
  const language=languages[s.language],voiceName=s.foreignVoices[s.language],text=word[s.language];
  check(signal);
  if(s.rvKey.trim()){
    try{
      status("追加言語を再生中（ResponsiveVoice）");
      const rv=await responsive(s.rvKey);check(signal);
      await speechPromise((end,error)=>rv.speak(text,voiceName,{rate:s.foreignRate,pitch:s.pitch,volume:s.volume/100,onend:end,onerror:error}),()=>rv.cancel(),signal);
      return;
    }catch(e){check(signal);try{globalThis.responsiveVoice?.cancel();}catch{}}
  }
  if(!("speechSynthesis" in globalThis))throw Error("追加言語の音声合成が利用できません");
  status("追加言語を再生中（端末の音声）");
  const utterance=new SpeechSynthesisUtterance(text);
  utterance.lang=voiceName.startsWith("UK")?"en-GB":language.locale;
  utterance.rate=s.foreignRate;utterance.pitch=s.pitch;utterance.volume=s.volume/100;
  const voices=speechSynthesis.getVoices();
  const matching=voices.filter(v=>v.lang.replace("_","-").toLowerCase()===utterance.lang.toLowerCase());
  const candidates=matching.length?matching:voices.filter(v=>v.lang.toLowerCase().startsWith(s.language));
  // Platform voices do not expose a standardized gender field.
  const named=candidates.find(v=>v.name===voiceName||v.name.toLowerCase().includes(voiceName.toLowerCase()));
  if(named||candidates[0])utterance.voice=named||candidates[0];
  await speechPromise((end,error)=>{utterance.onend=end;utterance.onerror=error;speechSynthesis.speak(utterance);},()=>speechSynthesis.cancel(),signal);
}

let session=null;
function setStatus(run,text){if(session===run)$("status").textContent=text;}
function setCurrent(run,text){if(session===run)$("current").textContent=text;}
function mediaState(state){try{if("mediaSession" in navigator)navigator.mediaSession.playbackState=state;}catch{}}
function stop(reason="停止中"){
  const run=session;if(!run)return;
  session=null;run.controller.abort();clearTimeout(run.timer);
  clearAudio();try{globalThis.responsiveVoice?.cancel();globalThis.speechSynthesis?.cancel();}catch{}
  $("settings").disabled=false;$("toggle").textContent="再生";$("status").textContent=reason;$("current").textContent="";
  mediaState("none");
}
function expired(run){return Date.now()>=run.deadline;}
function guard(run){check(run.controller.signal);if(expired(run)){stop("タイマー終了");throw abortError();}}
function shuffle(words){
  const copy=[...words];
  for(let i=copy.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[copy[i],copy[j]]=[copy[j],copy[i]];}
  return copy;
}
// Three upcoming words at most; one synthesis request chain at a time.
// Only the head item may report generation status while playback is waiting.
const PREFETCH_COUNT=3;
function createPrefetch(nextWord,generate,signal,limit=PREFETCH_COUNT){
  const queue=[];
  let chain=Promise.resolve();
  let waiting=null;
  function fill(){
    while(!signal.aborted&&queue.length<limit){
      const item={word:nextWord(),status:"日本語音声を生成中",report:null};
      queue.push(item);
      item.result=chain.then(async()=>{
        check(signal);
        const blob=await generate(item.word,text=>{
          item.status=text;
          if(waiting===item)item.report?.(text);
        });
        check(signal);
        return {blob};
      }).catch(error=>({error}));
      // Never reject an unobserved prefetch promise, even when stopped.
      chain=item.result.then(()=>{});
    }
  }
  return {
    async next(onWord,onStatus){
      check(signal);fill();
      const item=queue[0];
      if(!item)throw abortError();
      waiting=item;item.report=onStatus;
      onWord(item.word);
      onStatus(item.status);
      try{
        const result=await item.result;
        check(signal);
        if(result.error)throw result.error;
        return {word:item.word,blob:result.blob};
      }finally{
        waiting=null;item.report=null;
        queue.shift();
        if(!signal.aborted)fill();
      }
    }
  };
}
async function loop(run){
  const s=run.settings,signal=run.controller.signal;
  let deck=[],last=null,failures=0;
  function nextWord(){
    if(!deck.length){
      deck=shuffle(BRAIN_WORDS.filter(w=>w.ja&&w.reading&&(s.language==="none"||w[s.language])));
      if(!deck.length)throw Error("対象の単語がありません");
      if(deck.length>1&&deck.at(-1)===last)[deck[0],deck[deck.length-1]]=[deck[deck.length-1],deck[0]];
    }
    last=deck.pop();return last;
  }
  const prefetch=createPrefetch(nextWord,(word,status)=>japaneseBlob(word,s,signal,status),signal);
  try{
    while(!signal.aborted){
      guard(run);
      try{
        const status=t=>setStatus(run,t);
        const {word,blob}=await prefetch.next(w=>setCurrent(run,w.ja),status);
        guard(run);
        const wait=s.language==="none"?s.interval:s.interval/2;
        const prepared=await prepare(blob,s,wait,signal);
        guard(run);
        setStatus(run,"再生中");
        await playAudio(prepared,japanesePlaybackRate(s),signal);
        guard(run);
        if(s.language!=="none"){
          setCurrent(run,word[s.language]);
          await foreignSpeech(word,s,signal,status);
          guard(run);
          setStatus(run,"待機中");
          await sleep(s.interval*1000,signal);
        }
        failures=0;
      }catch(e){
        if(signal.aborted)break;
        if(++failures>=3)throw e;
        setStatus(run,"音声取得・再生エラー。再試行します");
        await sleep(Math.max(10,s.interval)*1000,signal);
      }
    }
  }catch(e){if(session===run)stop("停止："+(e.message||"再生エラー"));}
  finally{if(session===run)stop(expired(run)?"タイマー終了":"停止中");}
}
function start(){
  if(session)return;
  if(!BRAIN_WORDS.length){$("status").textContent="単語がありません";return;}
  const s={...settings,foreignVoices:{...settings.foreignVoices},rvKey:settings.rvKey.trim()};
  const run={settings:s,controller:new AbortController(),deadline:s.mode==="timer"?Date.now()+s.hours*3600000:Infinity,timer:0};
  session=run;$("settings").disabled=true;$("toggle").textContent="停止";setStatus(run,"準備中");
  if(Number.isFinite(run.deadline))run.timer=setTimeout(()=>{if(session===run)stop("タイマー終了");},Math.max(0,run.deadline-Date.now()));
  try{
    if("mediaSession" in navigator){
      navigator.mediaSession.metadata=new MediaMetadata({title:"BrainShuffler",artist:"ブレインシャッフル"});
      for(const action of ["pause","stop"]){try{navigator.mediaSession.setActionHandler(action,()=>stop());}catch{}}
      try{navigator.mediaSession.setActionHandler("play",()=>start());}catch{}
    }
  }catch{}
  mediaState("playing");
  // Unlock this same audio element during the initiating user gesture.
  setAudio(wav(new Float32Array(2400),24000),1);
  audio.play().catch(()=>{}).finally(()=>{
    if(session!==run)return;
    clearAudio();void loop(run);
  });
}
$("toggle").addEventListener("click",()=>session?stop():start());
document.addEventListener("visibilitychange",()=>{if(session&&expired(session))stop("タイマー終了");});
window.addEventListener("pagehide",()=>stop());
