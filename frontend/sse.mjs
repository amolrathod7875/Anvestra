// Parse complete SSE frames; supports UTF-8 and arbitrary network chunk boundaries.
export function createSSEParser(onEvent) {
  let buffer='';
  function dispatch(frame) {
    let event='message'; const lines=[];
    for(const line of frame.split(/\r?\n/)) {
      if(line.startsWith(':')) continue;
      if(line.startsWith('event:')) event=line.slice(6).trim();
      else if(line.startsWith('data:')) lines.push(line.slice(5).replace(/^ /,''));
    }
    if(lines.length) onEvent(event,JSON.parse(lines.join('\n')));
  }
  return {push(chunk){buffer+=chunk;let match;while((match=/\r?\n\r?\n/.exec(buffer))){const frame=buffer.slice(0,match.index);buffer=buffer.slice(match.index+match[0].length);dispatch(frame);}if(buffer.length>2000000)throw new Error('Research response is too large.');},finish(){if(buffer.trim())throw new Error('Research stream ended unexpectedly.');}};
}
export async function readSSE(response,onEvent) {
  if(!response.ok){let detail='Research request failed.';try{const data=await response.json();if(typeof data.detail==='string')detail=data.detail;}catch{}throw new Error(detail);}
  if(!response.body)throw new Error('Research stream unavailable.');
  const reader=response.body.getReader();const decoder=new TextDecoder();const parser=createSSEParser(onEvent);
  try{while(true){const {value,done}=await reader.read();if(done)break;parser.push(decoder.decode(value,{stream:true}));}parser.push(decoder.decode());parser.finish();}finally{await reader.cancel().catch(()=>{});reader.releaseLock();}
}
export function safeUrl(value){try{const url=new URL(value);return ['http:','https:'].includes(url.protocol)&&!url.username&&!url.password?url.href:null;}catch{return null;}}
