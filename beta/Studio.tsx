import {Flow} from './Flow'
import {useState,useEffect,useRef} from 'react'
import {demo,change,packages,read,save,hour} from './booking.mjs'
const nav=['الرئيسية','الجدول','حجوزاتي','باقتي','حسابي']
const paths=[
 'M3 10L12 3L21 10V21H15V14H9V21H3Z',
 'M3 5H21V21H3ZM3 10H21M8 3V7M16 3V7M8 15H9M14 15H15',
 'M5 3H19V22L12 17L5 22ZM9 10L11 12L15 8',
 'M3 5H21V19H3ZM3 10H21M7 15H11',
 'M16 8A4 4 0 1 1 8 8A4 4 0 1 1 16 8M4 21V19A8 6 0 0 1 20 19V21'
]
function Icon({i}){return <svg aria-hidden="true" width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={paths[i]}/></svg>}
const arabic='ar-EG-u-nu-latn'
const day=t=>new Date(t).toLocaleDateString(arabic,{weekday:'long',day:'numeric',month:'long'})
const time=t=>new Date(t).toLocaleTimeString(arabic,{hour:'numeric',minute:'2-digit'})
const date=(t,clock=true)=>new Date(t).toLocaleString('ar-EG-u-nu-latn',{day:'numeric',month:'long',...(clock?{hour:'numeric',minute:'2-digit'}:{})})
export function Studio({children}){
  const [tab,go]=useState(()=>history.state?.view||0),[s,set]=useState(()=>read(localStorage)),[notice,say]=useState('')
  const [ask,prompt]=useState(null),dialog=useRef(null)
  const [now,tick]=useState(Date.now)
  useEffect(()=>{const id=setInterval(()=>tick(Date.now()),15000);return()=>clearInterval(id)},[])
  useEffect(()=>{if(ask)dialog.current.showModal()},[ask])
  function open(i){if(i!==tab)history.pushState({view:i},'');go(i);say('');window.scrollTo(0,0)}
  useEffect(()=>{
    function onBack(){if(dialog.current?.open)dialog.current.close();prompt(null);go(history.state?.view||0);say('');window.scrollTo(0,0)}
    window.addEventListener('popstate',onBack)
    return ()=>window.removeEventListener('popstate',onBack)
  },[])
  function confirm(){
    if(!ask)return
    try{
      const current=read(localStorage)
      if(JSON.stringify(current)!==JSON.stringify(s)){set(current);say('اتغيّرت البيانات. راجع الرصيد وحاول تاني.');return}
      const result=ask.op==='reset'?{state:demo(Date.now(),ask.id),message:'تم ضبط الباقة ومسح حجوزات التجربة.'}:change(current,ask.op,ask.id)
      if(!result.error)set(save(localStorage,result.state))
      say(result.error||result.message)
      tick(Date.now())
    }catch{say('تعذّر حفظ التعديل على الجهاز. حاول تاني.')}
    finally{dialog.current.close();prompt(null);window.scrollTo(0,0)}
  }
  const status=s.frozen!==null?'مجمّدة':s.expires<now?'منتهية':!s.left?'الرصيد خلص':'نشطة'
  const all=[...s.classes].sort((a,b)=>a.time-b.time)
  const mine=all.filter(c=>s.ids.includes(c.id)),next=mine.find(c=>c.time>now)

  const future=all.filter(c=>c.time>now)
  const upcoming=mine.filter(c=>c.time>now)
  const selectable=future.find(c=>c.spots&&!s.ids.includes(c.id)&&c.time-now>=2*hour)||future.find(c=>c.spots&&!s.ids.includes(c.id))
  const active=status==='نشطة'
  function card(c){
    const booked=s.ids.includes(c.id),past=c.time<=now,late=c.time-now<2*hour
    const disabled=past||(booked?late:!c.spots||!active)
    const meta=past?'انتهت':booked?'حجز مؤكد':!c.spots?'مكتملة':c.spots===1?'مكان واحد متاح':c.spots+' أماكن متاحة'
    return <article key={c.id} className="session">
      <div className="row"><span className="time">{time(c.time)}</span><span className={'tag '+(booked?'ok':'')}>{meta}</span></div>
      <h3 dir="ltr">{c.name}</h3>
      <div>{day(c.time)}</div>
      {late&&!past&&(booked||!!c.spots)&&<p className="warning">{booked?'مهلة الإلغاء انتهت.':'فاضل أقل من ساعتين. مش هتقدر تلغي بعد الحجز.'}</p>}
      {!disabled&&<button className={booked?'alt cancel':'book'} onClick={()=>prompt({op:booked?'cancel':'book',id:c.id,title:booked?'إلغاء الحجز؟':'تأكيد الحجز',detail:c.name,body:date(c.time),note:booked?'هترجع حصة للباقة.':late?'هتتخصم حصة. الحجز ده غير قابل للإلغاء.':'تقدر تلغي لحد '+date(c.time-2*hour),balance:s.left+(booked?1:-1)})}>{booked?'إلغاء الحجز':'احجز الحصة'}</button>}
    </article>
  }
  const balance=<button className="balance" disabled={tab===3} onClick={()=>open(3)}>
    <div className="row"><strong>رصيد الباقة</strong><span className="tag ok">{status}</span></div>
    <div className="remaining"><em>{s.left}</em> من {s.count} {s.count===1||s.count>10?'حصة':'حصص'}</div>
    <div className="meter">{Array.from({length:s.count},(_,i)=><i className={i<s.left?'fill':''} key={i}/>)}</div>
    <div className="row"><span>{s.expires<now?'انتهت يوم':'صالحة لحد'} {date(s.expires,false)}</span>{tab!==3&&<strong>باقتي ←</strong>}</div>
  </button>
  const tools=<details className="tools"><summary>أدوات الاختبار</summary>
    <button onClick={()=>open(5)}>تجربة الدفع والانتظار</button>
    <details><summary>إعادة ضبط الرصيد والجدول</summary><p>اختيار باقة يمسح حجوزات الاختبار ويبدأ جدول جديد.</p>
    {packages.map(([n,d])=><button key={n} className="alt" onClick={()=>prompt({op:'reset',id:n,title:'إعادة الرصيد إلى '+n+'؟',body:'هتتمسح حجوزات الجدول وتتبدّل الباقة التجريبية. البصمة وحسابك هيفضلوا زي ما هم.'})}>{n===1?'حصة واحدة · يوم واحد':n+' حصص · '+d+' يوم'}</button>)}</details></details>
  const empty=<article>مواعيد التجربة خلصت. لجدول جديد، افتح «حسابي» ثم «أدوات الاختبار» واختار «إعادة ضبط الرصيد والجدول».<button onClick={()=>open(4)}>حسابي</button></article>
  return <>
  <nav aria-label="التنقل الرئيسي">{nav.map((label,i)=><button key={label} aria-current={tab===i?'page':undefined} onClick={()=>open(i)}><Icon i={i}/>{label}</button>)}</nav>
  {notice&&<aside role="status">{notice}</aside>}
  {tab===0&&<>
    <h1>أهلًا يا كريم</h1>
    <section className="hero">
      <svg aria-hidden="true" viewBox="0 0 340 114" preserveAspectRatio="none">
        <circle cx="62" cy="50" r="30" fill="#ffc88e"/>
        <path d="M0 40Q60 82 145 59T340 56V114H0" fill="#81ae9f"/>
        <path d="M0 76Q88 45 190 85T340 62V114H0" fill="#468987"/>
        <path d="M0 93Q70 73 165 94T340 74V114H0" fill="#19696c"/>
        <path d="M0 104Q113 73 210 101T340 87M0 110Q108 81 211 108" stroke="#bcdacc" fill="none"/>
      </svg>
      <div>{next?'حجزك الجاي':'مفيش حجوزات جاية'}</div>
      {next?<><h2 dir="ltr">{next.name}</h2><strong>{day(next.time)} · {time(next.time)}</strong></>:<h2>اختار وقت يناسبك</h2>}
      <button onClick={()=>open(next?2:1)}>{next?'تفاصيل الحجز':'عرض الجدول'} ←</button>
    </section>
    {balance}
    {active&&selectable&&<><h2>حصة متاحة</h2>{card(selectable)}</>}
    {!future.length&&empty}
  </>}
  {tab===1&&<><h1>جدول الحصص</h1><p>الإلغاء متاح قبل الحصة بساعتين على الأقل.</p>
    {!active&&<button onClick={()=>open(3)}>الباقة {status} · مراجعة باقتي</button>}
    {!future.length?empty:future.map((c,i)=><div key={c.id}>{(!i||day(c.time)!==day(future[i-1].time))&&<h2>{day(c.time)}</h2>}{card(c)}</div>)}</>}
  {tab===2&&<><h1>حجوزاتي</h1>{upcoming.length?upcoming.map(card):<p>مفيش حجوزات جاية.</p>}
    <button onClick={()=>open(1)}>عرض الجدول</button>
    {mine.length>upcoming.length&&<details><summary>الحجوزات السابقة</summary>{mine.filter(c=>c.time<=now).reverse().map(card)}</details>}</>}
  {tab===3&&<><h1>باقتي</h1>{balance}<article><h2>تجميد الباقة</h2>
    <p>مرة واحدة للباقة. مدة التمديد لحد 10 أيام، وجزء اليوم بيتحسب يوم.</p>
    {s.frozen!==null?<button onClick={()=>prompt({op:'resume',title:'فكّ التجميد؟',body:'هتقدر تحجز تاني لو عندك رصيد وصلاحية.'})}>فكّ التجميد</button>:
    <button disabled={s.used||!active} onClick={()=>prompt({op:'freeze',title:'تجميد الباقة؟',body:'الحجوزات الحالية هتفضل موجودة. مش هتقدر تحجز لحد ما تفكّ التجميد.'})}>{s.used?'استخدمت التجميد':'تجميد الباقة'}</button>}</article></>}
  {tab===4&&<>{tools}<article>{children}</article></>}
  {tab===5&&<Flow back={()=>open(1)}/>}
  <dialog ref={dialog} aria-labelledby="question" onCancel={()=>prompt(null)}>
    <h2 id="question">{ask?.title}</h2><h3 dir="ltr">{ask?.detail}</h3><p>{ask?.body}</p>
    {ask?.note&&<p className="warning">{ask.note}</p>}
    {ask?.balance!=null&&<p>الرصيد بعد التأكيد · {ask.balance} من {s.count}</p>}
    <button onClick={confirm}>{ask?.op==='cancel'?'تأكيد الإلغاء':ask?.op==='book'?'تأكيد الحجز':'تأكيد'}</button>
    <button className="alt" onClick={()=>{dialog.current.close();prompt(null)}}>رجوع</button>
  </dialog></>
}