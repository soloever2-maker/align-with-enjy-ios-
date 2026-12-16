import {useState} from 'react'
import {ar,nameOf,t} from './language'
const l=(en,eg)=>ar?eg:en
export function Profile({open,upcoming,s,display,rename}){
 const [edit,toggle]=useState(false)
 const [error,fail]=useState('')
 function save(e){
   e.preventDefault()
   const value=String(new FormData(e.currentTarget).get('name')).trim()
   if(!value)return fail(l('Enter a name.','اكتب اسمك.'))
   try{localStorage.setItem('enjy.lab.display',value);rename(value);toggle(false);fail('')}
   catch{fail(l('Unable to save changes.','تعذّر حفظ التعديلات.'))}
 }
 return <section className="member">
  <div className="identity"><span aria-hidden="true">{Array.from(display)[0]?.toUpperCase()}</span><div><small>{l('DEMO PROFILE','حساب تجريبي')}</small><h2 dir="auto">{display}</h2></div></div>
  {edit?<form onSubmit={save}>
    <label>{l('Display name on this device','الاسم على الجهاز ده')}<input name="name" type="text" required maxLength={36} defaultValue={display} dir="auto"/></label>
    {error&&<p role="alert">{error}</p>}
    <button className="saveName">{l('Save name','حفظ الاسم')}</button>
    <button className="alt" type="button" onClick={()=>{toggle(false);fail('')}}>{t('رجوع')}</button>
  </form>:<button className="editName" onClick={()=>toggle(true)}>{l('Edit display name','تعديل الاسم')}</button>}
  <div className="stats">
   <button onClick={()=>open(2)}><b>{upcoming.length}</b>{l('Upcoming','حجوزات جاية')}</button>
   <button onClick={()=>open(3)}><b>{s.left} / {s.count}</b>{l('Credits left','الرصيد المتبقي')}</button>
  </div>
  {localStorage.getItem('enjy.lab.private.v1')&&<button className="shortcut draftLink" onClick={()=>open(8)}>{l('Open private session draft','مسودة الجلسة الخاصة')}</button>}
  {localStorage.getItem('enjy.lab.trip')==='1'&&<button className="shortcut tripLink" onClick={()=>open(9)}>{l('Saved retreat','الرحلة المحفوظة')}</button>}
 </section>
}
export const reviewKey='enjy.lab.reviews'
export const readReviews=()=>JSON.parse(localStorage.getItem(reviewKey)||'[]')
export function Compose({classes,done}){
 const [error,fail]=useState(''),[score,rate]=useState(0),[value,type]=useState('')
 function submit(e){
   e.preventDefault()
   if(!score)return fail(l('Choose a star rating.','اختار عدد النجوم.'))
   const text=value.trim()
   if(!text)return fail(l('Write a short review first.','اكتب تقييمك الأول.'))
   try{
    const list=[{name:new FormData(e.currentTarget).get('class'),score:String(score),text},...readReviews()]
    localStorage.setItem(reviewKey,JSON.stringify(list))
    done(list)
   }catch{fail(l('Could not save on this device.','تعذّر الحفظ على الجهاز.'))}
 }
 return <article><form onSubmit={submit}>
 <label>{l('Demo class','الحصة التجريبية')}<select name="class">{classes.map(c=><option key={c.id} value={c.name}>{nameOf(c.name)}</option>)}</select></label>
 <fieldset className="rating"><legend>{l('Your rating','تقييمك')}</legend><div>{[1,2,3,4,5].map(n=><label key={n} className={n<=score?'gold':''}>
 <input type="radio" name="score" value={n} aria-label={n+l(' out of 5',' من ٥')} checked={score===n} onChange={()=>{rate(n);fail('')}}/>
 <span aria-hidden="true">{n<=score?'★':'☆'}</span></label>)}</div></fieldset>
 <label>{l('How did it go?','تجربتك كانت إزاي؟')}<textarea dir="auto" name="review" maxLength={500} value={value} onChange={e=>{type(e.target.value);fail('')}} rows={4} required/></label>
 <div className="row"><small>{l('Private to this device','على جهازك فقط')}</small><small dir="ltr">{value.length} / 500</small></div>
 {error&&<p role="alert">{error}</p>}<button>{l('Save on this device','حفظ على الجهاز')}</button></form></article>
}
export function Reviews({reviews,visit}){
 const [filter,choose]=useState('')
 const names=Array.from(new Set(reviews.map(r=>r.name)))
 const list=reviews.filter(r=>!filter||r.name===filter)
 return <>
 <button className="write" onClick={()=>visit(11)}>{l('Review a class','قيّم حصة')}</button>
 <p>{l('Only your reviews on this device appear here.','هنا هتشوف تقييماتك المحفوظة على الجهاز بس.')}</p>
 {!reviews.length?<article>{l('No reviews yet. Your first one will appear here.','أول تقييم ليك هيظهر هنا.')}</article>:<>
 {names.length>1&&<label>{l('Filter by class','فلتر حسب الحصة')}<select className="reviewFilter" value={filter} onChange={e=>choose(e.target.value)}><option value="">{l('All classes','كل الحصص')}</option>{names.map(n=><option key={n} value={n}>{nameOf(n)}</option>)}</select></label>}
 <div className="average" aria-live="polite">{l('Your average','متوسط تقييمك')} · {(list.reduce((sum,r)=>sum+Number(r.score),0)/list.length).toFixed(1)} / 5</div>
 {list.map((r,i)=><article className="review" key={i}><strong>{nameOf(r.name)}</strong><div className="gold"><span aria-hidden="true">{'★'.repeat(Number(r.score))}</span> {r.score}/5</div><p dir="auto">{r.text}</p></article>)}
 </>}
 </>
}
export function Inbox({items,read,mark,visit}){
 const [only,filter]=useState(false)
 const pending=items.filter(item=>!read.includes(item.key))
 const shown=only?pending:items
 return <>
 <p>{l('Updates on this device only. Push alerts are off.','التحديثات على جهازك بس. مفيش إشعارات خارج التطبيق.')}</p>
 <div className="days"><button aria-pressed={!only} onClick={()=>filter(false)}>{l('All','الكل')}</button><button className="unreadOnly" aria-pressed={only} onClick={()=>filter(true)}>{l('Unread','جديد')} · {pending.length}</button></div>
 {!!pending.length&&<button className="readAll" onClick={()=>mark(items.map(item=>item.key))}>{l('Mark all as read','تحديد الكل كمقروء')}</button>}
 {!items.length?<article>{l('Book a class to see updates here.','احجز حصة عشان تظهر هنا.')}<button onClick={()=>visit(1)}>{t('عرض الجدول')}</button></article>:!shown.length?<article className="caught" role="status">{l('You’re all caught up.','قريت كل الإشعارات.')}</article>:shown.map(({key,title,body,target})=>{
 const fresh=!read.includes(key)
 return <article className={fresh?'alertCard fresh':'alertCard'} key={key}>
 <small>{fresh?l('NEW','جديد'):l('Read','مقروء')}</small><h3>{title}</h3><div>{body}</div>
 {fresh&&<button className="readOne" onClick={()=>mark([...read,key])}>{l('Mark as read','تحديد كمقروء')}</button>}
 <button className="alt" onClick={()=>{if(fresh)mark([...read,key]);visit(target)}}>{target===2?t('تفاصيل الحجز'):t('سجل التجربة')}</button></article>
 })}
 </>
}