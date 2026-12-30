import {makeRoom,roomCode,normalizeCode,guestModel} from './engine.mjs';

const reply=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store'}});
const error=(status,message='That action is no longer available.')=>reply({error:message},status);
const stub=(env,name)=>env.LOUNGE.get(env.LOUNGE.idFromName(name));
const call=(env,name,body)=>stub(env,name).fetch('https://internal/action',{method:'POST',body:JSON.stringify(body)});

export async function lounge(request,env,accounts){
 const url=new URL(request.url);
 if(/^\/games\/join\/[a-z0-9]{5}\/?$/i.test(url.pathname)){
  if(request.method!=='GET')return error(405);
  return env.ASSETS.fetch(new URL('/games/',url));
 }
 if(!['/games/play','/games/profile','/games/talk'].includes(url.pathname))return null;
 const path=url.pathname.slice(6);
 if(request.method!=='POST'||request.headers.get('origin')!==url.origin||request.headers.get('content-type')!=='application/json')return error(403);
 const max=path==='/talk'?16000:4096;
 if(Number(request.headers.get('content-length'))>max)return error(413);
 let a;
 try{
  const reader=request.body.getReader(),decoder=new TextDecoder();
  let text='',size=0;
  while(true){
   const {done,value}=await reader.read();if(done)break;
   if((size+=value.length)>max){reader.cancel();return error(413)}
   text+=decoder.decode(value,{stream:true});
  }
  a=JSON.parse(text+decoder.decode());
  if(!a||Array.isArray(a)||typeof a!=='object')return error(400);
 }catch{return error(400)}
 const create=path==='/play'&&a.type==='create';
 const entry=create||(path==='/play'&&a.type==='join');
 const needs=entry||path==='/profile'||(path==='/play'&&a.type==='look');
 const member=needs&&typeof a.guest==='string'&&/^[a-f0-9]{48}$/.test(a.guest)?'guest:'+a.guest:null;
 if(needs&&!member)return error(400);
 if((entry||path==='/profile')&&!await accounts.limitByIp(env,request,'lounge-entry',80,60000))return error(429,'Slow down');
 if(path==='/profile')return call(env,member,{path,a});
 delete a.guest;
 for(let retry=0;retry<4;retry++){
  a.code=create?roomCode(new Map()):normalizeCode(a.code);
  if(a.code.length!==5)return error(400,'Enter a five-character room code.');
  const result=await call(env,'table:'+a.code,{path,a,member});
  if(!create||result.status!==409)return result;
 }
 return error(503);
}

// One object per guest or room. Only this Worker can invoke the award operation.
export class Lounge {
 constructor(ctx,env){this.ctx=ctx;this.env=env;this.store=ctx.storage}
 async fetch(request){
  const payload=await request.json();
  return this.ctx.blockConcurrencyWhile(async()=>{
   try{
    if(payload.path==='/profile'||payload.path==='/award')return await this.guest(payload);
    return await this.table(payload);
   }catch(e){return error(400,e instanceof Error && !e.stack?.includes('cloudflare:')?e.message:'Connection failed.')}
  });
 }
 async guest({path,a,event,game,win}){
  const p=await this.store.get('profile');
  const model=guestModel(p);
  if(path==='/award'){
   if(!await this.store.get(event)){
    const value=model.profile();value.played++;
    if(win){value.points+=10;value.wins++;value.games[game]++}
    await this.store.put({profile:value,[event]:true});
   }
   return reply({});
  }
  const profile=a.type==='equip'?model.outfit(null,a.slot,a.index,a.buy===true):model.profile();
  if(a.type==='equip')await this.store.put('profile',profile);
  return reply({profile,account:'',website:false});
 }
 async table({a,path,member}){
  const code=a.code,now=Date.now();
  if(!this.engine){
   const saved=await this.store.get('room');
   this.engine=makeRoom(code,saved);
  }
  const engine=this.engine;
  engine.clean(now);
  const old=engine.rooms.get(code),seq=old?.g.seq;
  if(old&&path==='/play'&&a.type==='create')return error(409);
  if(member){
   const response=await call(this.env,member,{path:'/profile',a:{}});
   if(!response.ok)return error(503);
   engine.setGuest((await response.json()).profile);
  }
  const result=engine.service(path,a,now,member);
  const r=engine.rooms.get(code);
  if(!r){
   await this.store.deleteAll();this.engine=null;
   return reply(result);
  }
  const g=r.g;
  if(g.phase==='end'&&(g.game!=='who'||g.round===g.rounds)&&r.settled!==g.match){
   const event='match:'+r.uid+':'+g.match;
   const winners=g.game==='who'?g.winners.filter(i=>g.scores[i]===Math.max(...g.scores)):g.winners;
   await Promise.all((r.entrants||[]).filter(i=>!g.gone.includes(i)).map(async i=>{
    const response=await call(this.env,r.members[i],{path:'/award',event,game:g.game,win:winners.includes(i)});
    if(!response.ok)throw Error('Connection failed.');
   }));
   r.settled=g.match;
  }
  if(result.state&&g.phase==='end'){
   const id=r.members[result.state.me];
   result.profile=(await (await call(this.env,id,{path:'/profile',a:{}})).json()).profile;
  }
  // Persist gameplay and reconnect data. Chat and WebRTC signals are ephemeral.
  if(!old||seq!==g.seq||now-(this.savedAt||0)>15000||path==='/play'&&a.type!=='sync'){
   const {chat,...snapshot}=r;
   await this.store.put('room',snapshot);
   this.savedAt=now;
   if(!this.alarmSet){await this.store.setAlarm(now+120000);this.alarmSet=true}
  }
  if(result.state&&a.needIce&&this.env.GAME_ICE_SERVERS&&!g.watch.includes(result.state.me))result.ice=JSON.parse(this.env.GAME_ICE_SERVERS);
  return reply(result);
 }
 async alarm(){
  const r=await this.store.get('room');
  if(r&&Math.max(...r.seen)>Date.now()-105000){await this.store.setAlarm(Date.now()+120000);return}
  this.engine=null;this.alarmSet=false;await this.store.deleteAll();
 }
}
