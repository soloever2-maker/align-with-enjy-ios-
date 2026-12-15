import {demo,change,hour} from './booking.mjs'
export const flowKey='enjy.lab.flow.v1'
export function fresh(){
  return {phase:'new',method:'',pkg:null,waiting:false,alerts:[],enabled:true,elapsed:0}
}
export function step(s,op,now=Date.now()){
  const update=(patch,msg)=>({...s,...patch,alerts:msg?[msg,...s.alerts].slice(0,16):s.alerts})
  if(op==='reset')return fresh()
  if(op==='toggle')return update({enabled:!s.enabled})
  if(op==='cash'||op==='instapay'){
    if(!['new','rejected'].includes(s.phase))return s
    return update({phase:'pending',method:op},'طلب الدفع قيد المراجعة. الرصيد لسه صفر.')
  }
  if(op==='reject'&&s.phase==='pending')return update({phase:'rejected'},'الطلب اترفض. مفيش رصيد اتضاف.')
  if(op==='approve'&&s.phase==='pending'){
    const pkg=demo(now,4)
    pkg.classes[2].time=now+26*hour
    return update({phase:'active',pkg},'تم اعتماد الطلب وإضافة 4 حصص.')
  }
  if(!s.pkg)return s
  const booked=s.pkg.ids.includes(2)
  if(op==='join'&&!booked&&!s.waiting&&s.pkg.left&&s.pkg.frozen===null)
    return update({waiting:true},'انضمّيت للانتظار من غير خصم.')
  if(op==='leave'&&s.waiting)return update({waiting:false},'خرجت من الانتظار. رصيدك زي ما هو.')
  if(op==='release'&&s.waiting&&!booked){
    const copy={...s.pkg,classes:s.pkg.classes.map(c=>c.id===2?{...c,spots:1}:c)}
    const r=change(copy,'book',2,copy.classes[2].time-26*hour)
    if(r.error)return s
    return update({waiting:false,pkg:r.state,phase:'booked'},'مكان فضي واتحجز تلقائيًا. اتخصمت حصة واحدة.')
  }
  if(!booked)return s
  if(op==='cancel'){
    const r=change(s.pkg,'cancel',2,s.pkg.classes[2].time-(26-s.elapsed)*hour)
    if(r.error)return s
    return update({phase:'cancelled',pkg:r.state},'اتلغى الحجز ورجعت حصة. مفيش تذكيرات جاية.')
  }
  if(op==='next'&&s.elapsed<24){
    const elapsed=s.elapsed===0?2:24
    return update({elapsed},s.enabled?'تذكير بحصة Aqua Aerobics بعد '+(26-elapsed)+' ساعة.':null)
  }
  return s
}