import {useState} from 'react'
import {ar} from './language'
const l=(en,eg)=>ar?eg:en
const types=ar?['يوجا القوة','بيلاتس على المات','يوجا هادئة واستشفاء','رقص شرقي إيقاعي','أكوا أيروبيكس','جلسة صوتية','تأمّل','تمارين تنفّس']:['Power Yoga','Mat Pilates','Gentle Yoga & Recovery','Belly Rhythmic Dancing','Aqua Aerobics','Sound Healing','Meditation','Breathwork']
const slots=ar?['أي وقت','الصبح ٧–١٠','الظهر ١٠–١','بعد الظهر ١–٥','المساء ٥–٩']:['Any time','Morning · 7–10 AM','Midday · 10 AM–1 PM','Afternoon · 1–5 PM','Evening · 5–9 PM']
const key='enjy.lab.private.v1'
function today(){
 const d=new Date()
 return new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,10)
}
function Private(){
 const [draft,set]=useState(()=>JSON.parse(localStorage.getItem(key)||'null'))
 const [edit,change]=useState(!draft)
 const [error,fail]=useState('')
 function save(e){
  e.preventDefault()
  const data=Object.fromEntries(new FormData(e.currentTarget))
  if(data.date<today())return fail(l('Choose today or a future date.','اختار النهارده أو يوم جاي.'))
  try{localStorage.setItem(key,JSON.stringify(data));set(data);change(false);fail('');window.scrollTo(0,0)}
  catch{fail(l('Could not save this draft.','تعذّر حفظ المسودة.'))}
 }
 return <article className="private">
 <small className="kicker">{l('ONE TO ONE','جلسة فردية')}</small>
 <h2>{edit?l('Plan your session','خطّط لجلستك'):l('Draft saved','المسودة محفوظة')}</h2>
 <p>{l('This draft stays on your device. No request is sent to Enjy.','المسودة على جهازك بس. مش هيتبعت طلب لإنجي.')}</p>
 {edit?<form onSubmit={save}>
 <label>{l('Class type','نوع الحصة')}<select name="type" required defaultValue={draft?.type??''}><option disabled value="">{l('Choose a practice','اختار التمرين')}</option>{types.map((v,i)=><option key={i} value={i}>{v}</option>)}</select></label>
 <label>{l('Preferred date','اليوم المناسب')}<input type="date" required name="date" defaultValue={draft?.date} min={today()}/></label>
 <label>{l('Preferred time','الوقت المناسب')}<select name="slot" defaultValue={draft?.slot??0}>{slots.map((v,i)=><option key={i} value={i}>{v}</option>)}</select></label>
 {error&&<p role="alert">{error}</p>}
 <button className="saveDraft">{l('Save draft','حفظ المسودة')}</button>
 {draft&&<button type="button" className="alt" onClick={()=>change(false)}>{l('Discard edits','تجاهل التعديلات')}</button>}
 </form>:<><div className="summary" role="status"><strong>{types[draft.type]}</strong><div>{new Date(draft.date+'T12:00:00').toLocaleDateString(ar?'ar-EG':'en-GB',{dateStyle:'full'})}</div>{slots[draft.slot]}</div>
 <button className="editDraft" onClick={()=>change(true)}>{l('Edit draft','تعديل المسودة')}</button></>}
 </article>
}
function Trip(){
 const [day,set]=useState(0)
 const [saved,mark]=useState(()=>localStorage.getItem('enjy.lab.trip')==='1')
 const plan=day?[[l('8 AM','٨ ص'),l('Mat Pilates','بيلاتس على المات')],[l('10 AM','١٠ ص'),l('Walk along the beach','مشي على الشاطئ')]]:[[l('4 PM','٤ م'),l('Arrival and welcome','الوصول والتعارف')],[l('5 PM','٥ م'),l('Sunset yoga','يوجا وقت الغروب')],[l('7 PM','٧ م'),l('Guided breathing','تمارين تنفّس')]]
 return <><section className="coast"><small>{l('SAMPLE RETREAT · 2 DAYS','رحلة تجريبية · يومين')}</small><h2>{l('A weekend by the sea','ويك إند على البحر')}</h2>
 <svg viewBox="0 0 360 120" preserveAspectRatio="none" aria-hidden="true"><circle cx="245" cy="66" r="42" fill="#ffdb9d"/><path fill="#608f87" d="M0 35Q80 0 180 67T360 56V120H0Z"/><path fill="#227776" d="M0 82Q90 106 185 71T360 42V120H0Z"/><path fill="#064e56" d="M0 81Q130 43 230 99T360 73V120H0Z"/><path stroke="#e5eee5" fill="none" d="M0 97Q65 68 178 100T360 89M0 104Q65 75 178 107T360 96"/></svg></section>
 <article><h2>{l('Weekend plan','برنامج الرحلة')}</h2><div className="days">{[l('Friday','الجمعة'),l('Saturday','السبت')].map((d,i)=><button key={i} aria-pressed={day===i} onClick={()=>set(i)}>{d}</button>)}</div>
 <div aria-live="polite">{plan.map(([time,title])=><div className="stop" key={title}><b>{time}</b>{title}</div>)}</div>
 <p>{l('Sample itinerary only. Saving does not reserve a place.','البرنامج للتجربة فقط. الحفظ مش حجز مكان.')}</p>
 <button className="bookmark" aria-pressed={saved} onClick={()=>{localStorage.setItem('enjy.lab.trip',saved?'0':'1');mark(!saved)}}>{saved?l('Saved · Remove','محفوظة · إزالة'):l('Save on this device','حفظ على الجهاز')}</button></article></>
}
export function Discover({tab,visit,links,website}){
 const photo=<img className="portrait" src="enjy.jpg" alt={l('Enjy','إنجي')}/>
 if(tab===6)return <>
 <button className="feature" data-page="7" onClick={()=>visit(7)}>{photo}<span>{l('Meet Enjy','اتعرّف على إنجي')} {ar?'←':'→'}</span></button>
 <div className="choices">{[8,9].map(i=><button key={i} data-page={i} onClick={()=>visit(i)}>
 <svg aria-hidden="true" width="40" height="36" viewBox="0 0 40 36" stroke="currentColor" strokeWidth="1.6" fill="none" strokeLinecap="round"><path d={i===8?'M20 32Q5 18 20 3Q35 18 20 32ZM20 32Q3 31 3 12Q19 15 20 32Q37 31 37 12Q21 15 20 32':'M10 19A10 10 0 0 1 30 19M20 2V5M5 7L8 10M35 7L32 10M2 22Q10 18 20 22T38 22M2 29Q10 25 20 29T38 29'}/></svg>
 <strong>{i===8?l('Private sessions','جلسات خاصة'):l('Retreats','الرحلات')}</strong>
 <small>{i===8?l('Plan a session','خطّط لجلستك'):l('See the itinerary','شوف البرنامج')}</small></button>)}</div>
 <h2>{l('Community','المجتمع')}</h2>{links([10,11])}{website}</>
 return <><button className="backExplore" onClick={()=>visit(6)}>{l('← Explore','استكشف →')}</button>
 {tab===7&&<><div className="feature">{photo}</div><article><h2>{l('Enjy Abdel Monem','إنجي عبد المنعم')}</h2>
 <p>{l('Enjy teaches several styles of yoga. Her classes bring attention to breathing and alignment, from gentle recovery to power yoga.','إنجي بتدرّس أكتر من أسلوب يوجا، من اليوجا الهادية ليوجا القوة، وبتركّز على التنفّس ووضعية الجسم مع كل حركة.')}</p>
 <details><summary>{l('Training highlights','من تدريبات إنجي')}</summary><ul><li dir="ltr">Yoga Alliance · RYT-500</li><li>{l('Yoga therapy diploma · 860 hours','دبلومة اليوجا العلاجية · ٨٦٠ ساعة')}</li><li dir="ltr">Group Fitness · IFPA</li></ul></details>
 <button onClick={()=>visit(1)}>{l('View class schedule','عرض جدول الحصص')}</button><button className="alt" onClick={()=>visit(8)}>{l('Plan a private session','خطّط لجلسة خاصة')}</button></article></>}
 {tab===8&&<Private/>}{tab===9&&<Trip/>}</>
}