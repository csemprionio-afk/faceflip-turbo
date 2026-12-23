/* convertitore video dentro il telefono (ffmpeg.wasm, GPL): legge quasi ogni formato e lo trasforma in un MP4 che tutti i telefoni aprono */
import createFFmpegCore from './ff/ffmpeg-core.js';
let core=null,cur=null;
self.onmessage=async e=>{const{id,wasmURL,files,args,out}=e.data;cur=id;
  try{
    if(!core){core=await createFFmpegCore({mainScriptUrlOrBlob:new URL('./ff/ffmpeg-core.js',self.location).href+'#'+btoa(JSON.stringify({wasmURL,workerURL:''}))});
      core.setLogger(m=>self.postMessage({id:cur,log:String(m&&m.message!==undefined?m.message:m)}));core.setProgress(p=>self.postMessage({id:cur,progress:p.progress,time:p.time}))}
    for(const f of files)core.FS.writeFile(f.name,new Uint8Array(f.data));
    core.setTimeout(-1);const ret=core.exec(...args);core.reset();
    const res={};for(const o of out){try{res[o]=core.FS.readFile(o)}catch(_){}}
    for(const f of files)try{core.FS.unlink(f.name)}catch(_){}for(const o of out)try{core.FS.unlink(o)}catch(_){}
    self.postMessage({id,done:true,ret,res},Object.values(res).map(a=>a.buffer));
  }catch(err){self.postMessage({id,error:String(err&&err.message||err)})}};
