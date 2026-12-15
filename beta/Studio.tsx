import {Flow} from './Flow'
import {useState,useEffect,useRef} from 'react'
import {demo,change,packages,read,save,hour} from './booking.mjs'
const date=(t,clock=true)=>new Date(t).toLocaleString('ar-EG-u-nu-latn',{day:'numeric',month:'long',...(clock?{hour:'numeric',minute:'2-digit'}:{})})
export function Studio({children}){
  const [tab,go]=useState(0),[s,set]=useState(()=>read(localStorage)),[notice,say]=useState('')
  const [ask,prompt]=useState(null),dialog=useRef(null)
  const [now,tick]=useState(Date.now)
  useEffect(()=>{const id=setInterval(()=>tick(Date.now()),15000);return()=>clearInterval(id)},[])
  useEffect(()=>{if(ask)dialog.current.showModal()},[ask])
  function open(i){go(i);say('');window.scrollTo(0,0)}
  function confirm(){
    if(!ask)return
    try{
      const current=read(localStorage)
      if(JSON.stringify(current)!==JSON.stringify(s)){set(current);say('اتغيّرت البيانات. راجع الرصيد وحاول تاني.');return}
      const result=ask.op==='reset'?{state:demo(Date.now(),ask.id),message:'بدأت تجربة جديدة من غير تغيير تسجيل الدخول.'}:change(current,ask.op,ask.id)
      if(!result.error)set(save(localStorage,result.state))
      say(result.error||result.message)
      tick(Date.now())
    }catch{say('تعذّر حفظ التعديل على الجهاز. حاول تاني.')}
    finally{dialog.current.close();prompt(null);window.scrollTo(0,0)}
  }
  const status=s.frozen!==null?'مجمّدة':s.expires<now?'منتهية':!s.left?'الرصيد خلص':'نشطة'
  const all=[...s.classes].sort((a,b)=>a.time-b.time)
  const mine=all.filter(c=>s.ids.includes(c.id)),next=mine.find(c=>c.time>now)
  function card(c){
    const booked=s.ids.includes(c.id),past=c.time<=now,late=c.time-now<2*hour
    return <article key={c.id}><div className="row"><strong dir="ltr">{c.name}</strong>
    <span>{past?'بدأت':booked?'محجوزة':c.spots?c.spots+' متاح':'مكتملة'}</span></div>
    <div>{date(c.time)}</div>
    {late&&!past&&<small>{booked?'انتهت مهلة الإلغاء':'أقل من ساعتين · مش هتقدر تلغي بعد الحجز'}</small>}
    {!past&&(booked||!!c.spots)&&<button className={booked?'alt':''} onClick={()=>prompt({op:booked?'cancel':'book',id:c.id,title:booked?'إلغاء الحجز؟':'تأكيد الحجز',detail:c.name+' · '+date(c.time),body:booked?(late?'مهلة الإلغاء انتهت. الحجز هيفضل قائم.':'هترجع حصة واحدة لرصيدك.'):'هتتخصم حصة واحدة.'+(late?' الحجز ده غير قابل للإلغاء.':'')})}>{booked?'إلغاء الحجز':'احجز الحصة'}</button>}</article>
  }
  if(tab===4)return <Flow back={()=>open(0)}/>
  return <><nav>{['الجدول','حجوزاتي','باقتي','حسابي'].map((label,i)=><button key={label} aria-pressed={tab===i} onClick={()=>open(i)}>{label}</button>)}</nav>
  {notice&&<aside role="status">{notice}</aside>}
  {tab!==3&&<header><div className="row"><strong>{s.left} من {s.count} حصص</strong><span>{status}</span></div>
  <div className="meter">{Array.from({length:s.count},(_,i)=><i className={i<s.left?'fill':''} key={i}/>)}</div>
  <div>صالحة لحد {date(s.expires,false)}</div></header>}
  {tab===0&&<><button onClick={()=>open(4)}>تجربة الدفع والانتظار</button><h1>جدول الحصص</h1>{next&&<button className="alt" onClick={()=>open(1)}>حجزك الجاي · {date(next.time)}</button>}
  <p>تقدر تلغي قبل الحصة بساعتين على الأقل.</p>{all.filter(c=>c.time>now).map(card)}
  <button className="alt" onClick={()=>open(2)}>إعادة ضبط رصيد الاختبار</button></>}
  {tab===1&&<><h1>حجوزاتي</h1>{mine.length?mine.map(card):<p>لسه مفيش حجوزات.</p>}<button onClick={()=>open(0)}>عرض الجدول</button></>}
  {tab===2&&<><h1>باقتي</h1><article>التجميد مرة واحدة. تمديد الصلاحية بحد أقصى 10 أيام، وجزء اليوم بيتحسب يوم.
  {s.frozen!==null?<button onClick={()=>prompt({op:'resume',title:'فكّ التجميد؟',body:'هتقدر تحجز من جديد لو عندك رصيد وصلاحية.'})}>فكّ التجميد</button>:
  <button disabled={s.used||status!=='نشطة'} onClick={()=>prompt({op:'freeze',title:'تجميد الباقة؟',body:'الحجوزات الحالية هتفضل موجودة. مش هتقدر تحجز لحد ما تفكّ التجميد.'})}>{s.used?'استخدمت التجميد':'تجميد الباقة'}</button>}</article>
  <h2>إعادة ضبط رصيد الاختبار</h2><p>اختيار باقة هنا يمسح الحجوزات ويعيد الرصيد بالكامل.</p>{packages.map(([n,d])=><button key={n} className="alt" onClick={()=>prompt({op:'reset',id:n,title:'إعادة ضبط الرصيد إلى '+n+'؟',body:'هيتم مسح حجوزات التجربة واستبدال الباقة. مش هتحتاج تسجّل دخول تاني.'})}>{n===1?'حصة واحدة · يوم واحد':n+' حصص · '+d+' يوم'}</button>)}</>}
  {tab===3&&children}
  <dialog ref={dialog} aria-labelledby="question" onCancel={()=>prompt(null)}>
  <h2 id="question">{ask?.title}</h2><strong>{ask?.detail}</strong><p>{ask?.body}</p>
  <button onClick={confirm}>تأكيد</button><button className="alt" onClick={()=>{dialog.current.close();prompt(null)}}>رجوع</button></dialog></>
}