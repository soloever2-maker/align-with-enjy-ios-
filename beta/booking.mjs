export const hour=3600000, day=24*hour
export const key='enjy.lab.booking.v1'
export const packages=[[4,30],[1,1],[8,35],[12,45]]
export function demo(now=Date.now(),count=4){
  const days=packages.find(p=>p[0]===count)[1]
  return {count,left:count,expires:now+days*day,frozen:null,used:false,ids:[],
    classes:['Gentle Yoga','Power Mat Pilates','Aqua Aerobics','Power Yoga','Step and Tone','Belly Rhythmic Dancing','Toning and Cardio']
      .map((name,id)=>({id,name,time:now+[5,1,8,22,28,47,52][id]*hour,spots:[3,1,0,5,2,6,4][id]}))}
}
export function change(s,op,id,now=Date.now()){
  const block=error=>({error,state:s})
  if(op==='freeze'){
    if(s.frozen!==null||s.used||s.expires<now)return block('التجميد غير متاح للباقة دي')
    return {state:{...s,frozen:now,used:true},message:'اتجمّدت الباقة. حجوزاتك الحالية محفوظة.'}
  }
  if(op==='resume'){
    if(s.frozen===null)return block('الباقة مش مجمّدة')
    const days=Math.min(10,Math.max(0,Math.ceil((now-s.frozen)/day)))
    return {state:{...s,frozen:null,expires:s.expires+days*day},message:'الباقة نشطة تاني. أيام التمديد: '+days}
  }
  const c=s.classes.find(x=>x.id===id)
  if(!c)return block('الحصة غير موجودة')
  if(op==='cancel'){
    if(!s.ids.includes(id))return block('الحجز اتلغى بالفعل')
    if(c.time-now<2*hour)return block('فاضل أقل من ساعتين. الحجز لسه قائم والرصيد ما اتغيّرش.')
    return {state:{...s,left:s.left+1,ids:s.ids.filter(x=>x!==id)},message:'اتلغى الحجز ورجعت حصة للباقة.'}
  }
  if(op!=='book'||c.time<=now)return block('الحصة بدأت')
  if(s.ids.includes(id))return block('الحصة محجوزة بالفعل')
  if(s.frozen!==null)return block('فكّ التجميد الأول من «باقتي»')
  if(s.expires<now)return block('صلاحية الباقة انتهت')
  if(!s.left)return block('رصيد الحصص خلص')
  if(!c.spots)return block('الحصة مكتملة')
  return {state:{...s,left:s.left-1,ids:[...s.ids,id]},message:'تم الحجز وخصم حصة واحدة.'}
}
export function save(store,s){store.setItem(key,JSON.stringify(s));return s}
export function read(store){
  const raw=store.getItem(key)
  return raw?JSON.parse(raw):save(store,demo())
}