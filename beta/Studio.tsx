import {More} from './More'
import {ar,t,nameOf} from './language'
import {Flow} from './Flow'
import {useState,useEffect,useRef} from 'react'
import {demo,change,packages,read,save,hour} from './booking.mjs'
const nav=[t('الرئيسية'),t('الجدول'),t('حجوزاتي'),t('باقتي'),t('حسابي'),'',ar?'استكشف':'Explore']
const paths=[
 'M3 10L12 3L21 10V21H15V14H9V21H3Z',
 'M3 5H21V21H3ZM3 10H21M8 3V7M16 3V7M8 15H9M14 15H15',
 'M5 3H19V22L12 17L5 22ZM9 10L11 12L15 8',
 'M3 5H21V19H3ZM3 10H21M7 15H11',
 'M16 8A4 4 0 1 1 8 8A4 4 0 1 1 16 8M4 21V19A8 6 0 0 1 20 19V21','','M22 12A10 10 0 1 1 2 12A10 10 0 1 1 22 12M16 8L14 14L8 16L10 10Z'
]
function Icon({i}){return <svg aria-hidden="true" width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={paths[i]}/></svg>}
const arabic=ar?'ar-EG-u-nu-latn':'en-US'
const day=t=>new Date(t).toLocaleDateString(arabic,{weekday:'long',day:'numeric',month:'long'})
const time=t=>new Date(t).toLocaleTimeString(arabic,{hour:'numeric',minute:'2-digit'})
const date=(t,clock=true)=>new Date(t).toLocaleString(arabic,{day:'numeric',month:'long',...(clock?{hour:'numeric',minute:'2-digit'}:{})})
const l=(en,eg)=>ar?eg:en
function Motif({id}){
 const waves=id===2, calm=id===0||id===3
 return <svg className="motif" aria-hidden="true" viewBox="0 0 48 48" fill="none" stroke={waves?'#00646b':calm?'#246252':'#9b4826'} strokeLinecap="round" strokeWidth="1.7">
 <circle cx="24" cy="24" r="24" stroke="none" fill={waves?'#dceff0':calm?'#e1ede3':'#f8e7d9'}/>
 {waves?<path d="M9 20q5-5 10 0t10 0t10 0M9 26q5-5 10 0t10 0t10 0M9 32q5-5 10 0t10 0t10 0"/>:calm?<path d="M24 35Q13 24 24 11Q35 24 24 35ZM24 35Q11 35 10 20Q22 21 24 35Q37 35 38 20Q26 21 24 35Z"/>:<path d="M9 32H39M13 28a11 11 0 0 1 22 0M24 9v4M10 16l4 3M38 16l-4 3M19 28a5 5 0 0 1 10 0"/>}
 </svg>
}
export function Studio({children}){
  const [display,rename]=useState(()=>localStorage.getItem('enjy.lab.display')||(ar?'كريم':'Karim'))
  const [tab,go]=useState(()=>history.state?.view||0),[s,set]=useState(()=>read(localStorage)),[notice,say]=useState('')
  const [ask,prompt]=useState(null),dialog=useRef(null)
  const [when,choose]=useState(''),[available,filter]=useState(false)
  const [receipt,show]=useState(null)
  function clear(){choose('');filter(false)}
  const [now,tick]=useState(Date.now)
  useEffect(()=>{const id=setInterval(()=>tick(Date.now()),15000);return()=>clearInterval(id)},[])
  useEffect(()=>{if(ask)dialog.current.showModal()},[ask])
  function open(i){show(null);if(i===1&&tab!==1)clear();if(i!==tab)history.pushState({view:i},'');go(i);say('');window.scrollTo(0,0)}
  useEffect(()=>{
    function onBack(){show(null);if(dialog.current?.open)dialog.current.close();prompt(null);go(history.state?.view||0);say('');window.scrollTo(0,0)}
    window.addEventListener('popstate',onBack)
    return ()=>window.removeEventListener('popstate',onBack)
  },[])
  function confirm(){
    if(!ask)return
    show(null)
    try{
      const current=read(localStorage)
      if(JSON.stringify(current)!==JSON.stringify(s)){set(current);say(t('اتغيّرت البيانات. راجع الرصيد وحاول تاني.'));return}
      if(ask.op==='book'&&!ask.late&&ask.start-Date.now()<2*hour){tick(Date.now());say(l('Cancellation is no longer available. Review the class before booking.','مهلة الإلغاء انتهت. راجع تفاصيل الحصة قبل الحجز.'));return}
      const result=ask.op==='reset'?{state:demo(Date.now(),ask.id),message:t('تم ضبط الباقة ومسح حجوزات التجربة.')}:change(current,ask.op,ask.id)
      if(!result.error){
        set(save(localStorage,result.state))
        if(ask.op==='book'||ask.op==='cancel')show(ask)
        if(ask.op==='reset')clear()
      }
      say(t(result.error||result.message))
      tick(Date.now())
    }catch{say(t('تعذّر حفظ التعديل على الجهاز. حاول تاني.'))}
    finally{dialog.current.close();prompt(null);window.scrollTo(0,0)}
  }
  const status=s.frozen!==null?t('مجمّدة'):s.expires<now?t('منتهية'):!s.left?t('الرصيد خلص'):t('نشطة')
  const all=[...s.classes].sort((a,b)=>a.time-b.time)
  const mine=all.filter(c=>s.ids.includes(c.id)),next=mine.find(c=>c.time>now)

  const future=all.filter(c=>c.time>now)
  const upcoming=mine.filter(c=>c.time>now)
  const selectable=future.find(c=>c.spots&&!s.ids.includes(c.id)&&c.time-now>=2*hour)||future.find(c=>c.spots&&!s.ids.includes(c.id))
  const active=status===t('نشطة')
  const dates=Array.from(new Set(future.map(c=>day(c.time))))
  const shown=future.filter(c=>(!when||when===day(c.time))&&(!available||(c.spots>0&&!s.ids.includes(c.id))))
  const descriptions=[
    l('Gentle stretches paired with slow breathing.','إطالات هادية مع تنفّس بطيء.'),
    l('Controlled mat exercises focused on core strength.','تمارين على المات مع التركيز على عضلات الجذع.'),
    l('Rhythmic cardio movements in the pool.','حركات كارديو إيقاعية في حمام السباحة.'),
    l('Flow between poses with a focus on balance and strength.','انتقالات بين وضعيات اليوجا مع التركيز على القوة والتوازن.'),
    l('Step sequences mixed with strength exercises.','خطوات على الستيب مع تمارين تقوية.'),
    l('Dance combinations set to music.','حركات رقص متتابعة مع الموسيقى.'),
    l('Alternate cardio intervals with strength exercises.','تمارين كارديو وتقوية بالتبادل.')
  ]
  function card(c){
    const booked=s.ids.includes(c.id),past=c.time<=now,late=c.time-now<2*hour
    const disabled=past||(booked?late:!c.spots||!active)
    const meta=past?t('انتهت'):booked?t('حجز مؤكد'):!c.spots?t('مكتملة'):c.spots===1?t('مكان واحد متاح'):c.spots+t(' أماكن متاحة')
    return <article key={c.id} className="session">
      <div className="row"><span className="time">{time(c.time)}</span><span className={'tag '+(booked?'ok':'')}>{meta}</span></div>
      <div className="className"><Motif id={c.id}/><div><h3>{nameOf(c.name)}</h3><small>{day(c.time)}</small></div></div>
      {!past&&<details className="info"><summary>{l('Class details','تفاصيل الحصة')}</summary><p>{descriptions[c.id]}</p>{!booked&&!!c.spots&&active&&<small>{l('Cost · 1 class credit','التكلفة · حصة من الباقة')}</small>}{!booked&&!!c.spots&&!late&&<small>{t('تقدر تلغي لحد ')}{date(c.time-2*hour)}</small>}</details>}
      {booked&&!late&&<small className="deadline">{t('تقدر تلغي لحد ')}{date(c.time-2*hour)}</small>}
      {!past&&!booked&&!c.spots&&tab===1&&<button className="alt alternatives" onClick={()=>{choose('');filter(true);window.scrollTo(0,0)}}>{l('See open classes','شوف الحصص المتاحة')}</button>}
      {late&&!past&&(booked||!!c.spots)&&<p className="warning">{booked?t('مهلة الإلغاء انتهت.'):t('فاضل أقل من ساعتين. مش هتقدر تلغي بعد الحجز.')}</p>}
      {!disabled&&<button className={booked?'alt cancel':'book'} onClick={()=>prompt({op:booked?'cancel':'book',id:c.id,late,start:c.time,title:booked?t('إلغاء الحجز؟'):t('تأكيد الحجز'),detail:nameOf(c.name),body:date(c.time),note:booked?t('هترجع حصة للباقة.'):late?t('هتتخصم حصة. الحجز ده غير قابل للإلغاء.'):t('تقدر تلغي لحد ')+date(c.time-2*hour),balance:s.left+(booked?1:-1)})}>{booked?t('إلغاء الحجز'):t('احجز الحصة')}</button>}
    </article>
  }
  const balance=<button className="balance" disabled={tab===3} onClick={()=>open(3)}>
    <div className="row"><strong>{t('رصيد الباقة')}</strong><span className={active?'tag ok':'tag'}>{status}</span></div>
    <div className="remaining"><em>{s.left}</em>{t(' من ')}{s.count} {s.count===1||(ar&&s.count>10)?t('حصة'):t('حصص')}</div>
    <div className="meter">{Array.from({length:s.count},(_,i)=><i className={i<s.left?'fill':''} key={i}/>)}</div>
    <div className="row"><span>{s.expires<now?t('انتهت يوم'):t('صالحة لحد')} {date(s.expires,false)}</span>{tab!==3&&<strong>{t('باقتي ←')}</strong>}</div>
  </button>
  const tools=<details className="tools bookingTools"><summary>{t('أدوات الاختبار')}</summary>
    <button onClick={()=>open(5)}>{t('تجربة الدفع والانتظار')}</button>
    <details><summary>{t('إعادة ضبط الرصيد والجدول')}</summary><p>{t('اختيار باقة يمسح حجوزات الاختبار ويبدأ جدول جديد.')}</p>
    {packages.map(([n,d])=><button key={n} className="alt" onClick={()=>prompt({op:'reset',id:n,title:t('إعادة الرصيد إلى ')+n+t('؟'),body:t('هتتمسح حجوزات الجدول وتتبدّل الباقة التجريبية. البصمة وحسابك هيفضلوا زي ما هم.')})}>{n===1?t('حصة واحدة · يوم واحد'):n+t(' حصص · ')+d+t(' يوم')}</button>)}</details></details>
  const empty=<article>{t('مواعيد التجربة خلصت. لجدول جديد، افتح «حسابي» ثم «أدوات الاختبار» واختار «إعادة ضبط الرصيد والجدول».')}<button onClick={()=>open(4)}>{t('حسابي')}</button></article>
  return <>
  <More {...{tab,open,upcoming,classes:all,day,time,tools,s,display,rename}}>{children}</More>
  <nav aria-label={ar?"التنقل الرئيسي":"Main"}>{[0,1,6,2,4].map(i=><button key={i} aria-current={tab===i||(i===6&&tab>=7&&tab<=11||i===4&&[3,5,12,13].includes(tab))?'page':undefined} onClick={()=>open(i)}><Icon i={i}/>{nav[i]}</button>)}</nav>
  {notice&&<aside role="status" className={receipt?'receipt':''}>{notice}{receipt&&<><strong>{receipt.detail} · {receipt.body}</strong><small>{t('رصيد الباقة')} · {s.left}{t(' من ')}{s.count}</small><button onClick={()=>open(receipt.op==='book'?2:1)}>{receipt.op==='book'?t('حجوزاتي'):t('عرض الجدول')}</button></>}</aside>}
  {tab===0&&<>
    <p className="today">{day(now)}</p><h1>{ar?'أهلًا يا ':'Welcome, '}<bdi>{display}</bdi></h1>
    <section className="hero">
      <svg aria-hidden="true" viewBox="0 0 340 114" preserveAspectRatio="none">
        <circle cx="62" cy="50" r="30" fill="#ffc88e"/>
        <path d="M0 40Q60 82 145 59T340 56V114H0" fill="#81ae9f"/>
        <path d="M0 76Q88 45 190 85T340 62V114H0" fill="#468987"/>
        <path d="M0 93Q70 73 165 94T340 74V114H0" fill="#19696c"/>
        <path d="M0 104Q113 73 210 101T340 87M0 110Q108 81 211 108" stroke="#bcdacc" fill="none"/>
      </svg>
      <div className="eyebrow">{next?t('حجزك الجاي'):t('مفيش حجوزات جاية')}</div>
      {next?<><h2 >{nameOf(next.name)}</h2><strong>{day(next.time)} · {time(next.time)}</strong></>:<h2>{t('اختار وقت يناسبك')}</h2>}
      <button onClick={()=>open(next?2:1)}>{next?t('تفاصيل الحجز'):t('عرض الجدول')}{t(' ←')}</button>
    </section>
    {balance}
    
    {active&&selectable&&<><h2>{t('حصة متاحة')}</h2>{card(selectable)}</>}
    {!future.length&&empty}
  </>}
  {tab===1&&<><h1>{t('جدول الحصص')}</h1>{future.length>0&&<>
    <div className="dates" role="group" aria-label={l('Choose day','اختيار اليوم')}>
      <button aria-pressed={!when} onClick={()=>choose('')}>{l('All days','كل الأيام')}</button>
      {dates.map(d=>{const stamp=new Date(future.find(c=>day(c.time)===d).time)
        return <button key={d} aria-label={d} aria-pressed={when===d} onClick={()=>choose(d)}>{stamp.toLocaleDateString(arabic,{weekday:'short'})}<b>{stamp.getDate()}</b></button>})}
    </div>
    <div className="row options"><label><input className="only" type="checkbox" checked={available} onChange={e=>filter(e.target.checked)}/> {l('Open spots only','المتاح فقط')}</label><span aria-live="polite">{l('Classes','الحصص')} · {shown.length}</span></div>
    <small className="policy">{t('الإلغاء متاح قبل الحصة بساعتين على الأقل.')}</small>
    </>}
    {!active&&<button onClick={()=>open(3)}>{t('الباقة ')}{status}{t(' · مراجعة باقتي')}</button>}
    {!future.length?empty:!shown.length?<article>{l("No matching classes on this day.","مفيش حصص مطابقة في اليوم ده.")}<button onClick={clear}>{l("Show all classes","عرض كل الحصص")}</button></article>:shown.map((c,i)=><div key={c.id}>{(!i||day(c.time)!==day(shown[i-1].time))&&<h2>{day(c.time)}</h2>}{card(c)}</div>)}</>}
  {tab===2&&<><h1>{t('حجوزاتي')}</h1>{upcoming.length?upcoming.map(card):<section className="land"><h2>{t('مفيش حجوزات جاية.')}</h2><p>{l('Pick a class and your booking will appear here.','اختار حصة من الجدول وحجزك هيظهر هنا.')}</p></section>}
    <button onClick={()=>open(1)}>{t('عرض الجدول')}</button>
    {mine.length>upcoming.length&&<details><summary>{t('الحجوزات السابقة')}</summary>{mine.filter(c=>c.time<=now).reverse().map(card)}</details>}</>}
  {tab===3&&<><h1>{t('باقتي')}</h1>{balance}<article><h2>{t('تجميد الباقة')}</h2>
    <p>{t('مرة واحدة للباقة. مدة التمديد لحد 10 أيام، وجزء اليوم بيتحسب يوم.')}</p>
    {s.frozen!==null?<button onClick={()=>prompt({op:'resume',title:t('فكّ التجميد؟'),body:t('هتقدر تحجز تاني لو عندك رصيد وصلاحية.')})}>{t('فكّ التجميد')}</button>:
    <button disabled={s.used||!active} onClick={()=>prompt({op:'freeze',title:t('تجميد الباقة؟'),body:t('الحجوزات الحالية هتفضل موجودة. مش هتقدر تحجز لحد ما تفكّ التجميد.')})}>{s.used?t('استخدمت التجميد'):t('تجميد الباقة')}</button>}</article></>}

  {tab===5&&<Flow back={()=>open(1)}/>}
  <dialog className="sheet" ref={dialog} aria-labelledby="question" onCancel={()=>prompt(null)}>
    <h2 id="question">{ask?.title}</h2><h3 >{ask?.detail}</h3><p>{ask?.body}</p>
    {ask?.note&&<p className={ask.late?'warning':'policy'}>{ask.note}</p>}
    {ask?.balance!=null&&<p>{t('الرصيد بعد التأكيد · ')}{ask.balance}{t(' من ')}{s.count}</p>}
    <button className={ask?.op==='cancel'?'danger':''} onClick={confirm}>{ask?.op==='cancel'?t('تأكيد الإلغاء'):ask?.op==='book'?t('تأكيد الحجز'):t('تأكيد')}</button>
    <button className="alt" onClick={()=>{dialog.current.close();prompt(null)}}>{t('رجوع')}</button>
  </dialog></>
}