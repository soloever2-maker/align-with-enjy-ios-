import {useRef,useState} from 'react'
import {ar,t,nameOf} from './language'
import {flowKey} from './flow.mjs'
const l=(en,arabic)=>ar?arabic:en
const titles=['','','',t('باقتي'),t('حسابي'),'',l('Explore','استكشف'),l('About Enjy','عن إنجي'),l('Private sessions','جلسات خاصة'),l('Retreats','الرحلات'),l('Reviews','التقييمات'),l('Review your class','قيّم حصتك'),l('Notifications','الإشعارات'),l('Settings','الإعدادات')]
const website=<a href="https://alignwithenjy.com" target="_blank" rel="noopener noreferrer">{l('Visit the website','زيارة الموقع')} ↗</a>
const reviewKey='enjy.lab.reviews'
const readReviews=()=>JSON.parse(localStorage.getItem(reviewKey)||'[]')
export function Language(){
 return <button className="alt language" onClick={()=>{localStorage.setItem('enjy.lab.lang',ar?'en':'ar');location.reload()}}>{ar?'English':'العربية'}</button>
}
export function More({tab,open,upcoming,classes,day,time,tools,children}){
 const drawer=useRef(null)
 const [error,fail]=useState('')
 const [reviews,setReviews]=useState(readReviews)
 const [seen,mark]=useState(()=>localStorage.getItem('enjy.lab.seen'))
 const alerts=JSON.parse(localStorage.getItem(flowKey)||'{}').alerts||[]
 const fingerprint=JSON.stringify([upcoming.map(c=>c.time),alerts])
 const unread=(upcoming.length||alerts.length)&&seen!==fingerprint
 function visit(i){
   drawer.current.close()
   if(i===12){mark(fingerprint);localStorage.setItem('enjy.lab.seen',fingerprint)}
   open(i)
 }
 const links=ids=><div className="links">{ids.map(i=><button key={i} data-page={i} onClick={()=>visit(i)}>{titles[i]}<span aria-hidden="true">{ar?'‹':'›'}</span></button>)}</div>
 function submit(e){
  e.preventDefault()
  const d=new FormData(e.currentTarget)
  const text=String(d.get('review')).trim()
  if(!text)return fail(l('Write a short review first.','اكتب تقييمك الأول.'))
  try{
   const list=[{name:d.get('class'),score:d.get('score'),text},...readReviews()]
   localStorage.setItem(reviewKey,JSON.stringify(list))
   setReviews(list);fail('');visit(10)
  }catch{fail(l('Could not save on this device.','تعذّر الحفظ على الجهاز.'))}
 }
 return <>
 <div className="brand">
  <button className="burger" aria-label={l('Menu','القائمة')} onClick={()=>drawer.current.showModal()}><svg width="24" height="24" viewBox="0 0 24 24"><path d="M3 6H21M3 12H21M3 18H16" stroke="currentColor" strokeWidth="2"/></svg></button>
  <span dir="ltr">Align with Enjy</span>
  <button className="bell" aria-label={titles[12]+(unread?l(' · unread',' · جديد'):'')} onClick={()=>visit(12)}><svg width="24" height="24" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8" fill="none"><path d="M4 18Q6 15 6 10A6 6 0 0 1 18 10Q18 15 20 18ZM10 21Q12 23 14 21"/></svg>{!!unread&&<i/>}</button>
 </div>
 <dialog className="drawer" ref={drawer} aria-label={l('Menu','القائمة')} onClick={e=>{if(e.target===drawer.current)drawer.current.close()}}>
 <div><div className="row"><strong>Align with Enjy</strong><button className="close" aria-label={l('Close','إغلاق')} onClick={()=>drawer.current.close()}>×</button></div>
 {links([7,8,9,10,11,3,12,13])}{website}</div></dialog>
 {(tab>=6||tab===4)&&<h1>{titles[tab]}</h1>}
 {tab===4&&<>{links([3,13,11])}{tools}<article>{children}</article></>}
 {tab===6&&<><section className="land"><h2>{l('Move with Enjy','اتحرّك مع إنجي')}</h2><p>{l('From a private class to a weekend away.','من جلسة خاصة لرحلة آخر الأسبوع.')}</p></section>{links([7,8,9,10,11])}{website}</>}
 {tab===7&&<article><h2>Align with Enjy</h2><p>{l('Explore movement with Enjy through yoga, Pilates and aqua aerobics. Choose a group class or explore one-to-one sessions.','اكتشف مع إنجي اليوجا والبيلاتس والتمارين المائية. اختار حصة جماعية أو اتعرّف على الجلسات الفردية.')}</p>{links([8,9])}<button onClick={()=>visit(1)}>{t('عرض الجدول')}</button></article>}
 {tab===8&&<article><h2>{l('One-to-one practice','تدريب فردي')}</h2><p>{l('Choose a focus for your sample session. No request will be sent.','اختار هدف الجلسة التجريبية. مش هيتبعت أي طلب.')}</p>
 {['Gentle Yoga','Power Mat Pilates'].map(n=><details key={n}><summary>{nameOf(n)}</summary>{n==='Gentle Yoga'?l('Breathing, mobility and gentle stretches.','تنفّس وحركة وإطالات هادية.'):l('Core strength, balance and control.','تقوية عضلات الجذع والتوازن والتحكّم.')}</details>)}{website}</article>}
 {tab===9&&<><section className="land"><small>{l('SAMPLE RETREAT','رحلة تجريبية')}</small><h2>{l('A weekend by the sea','ويك إند على البحر')}</h2></section><article><h2>{l('Weekend plan','برنامج الرحلة')}</h2><p>{l('Friday · Sunset yoga and guided breathing.','الجمعة · يوجا وقت الغروب وتمارين تنفّس.')}</p><p>{l('Saturday · Morning Pilates and a beach walk.','السبت · بيلاتس الصبح ومشي على الشاطئ.')}</p><small>{l('Illustrative only. No live dates or reservations.','مثال للتجربة فقط. مفيش مواعيد أو حجوزات فعلية.')}</small>{website}</article></>}
 {tab===10&&<>{links([11])}<p>{l('Only reviews saved on this device appear here.','هنا هتشوف التقييمات المحفوظة على الجهاز بس.')}</p>{reviews.map((r,i)=><article key={i}><strong>{nameOf(r.name)} · {r.score}/5</strong><p dir="auto">{r.text}</p></article>)}</>}
 {tab===11&&<article><form onSubmit={submit}><label>{l('Class','الحصة')}<select name="class">{classes.map(c=><option key={c.id} value={c.name}>{nameOf(c.name)}</option>)}</select></label>
 <label>{l('Rating','التقييم')}<select name="score" required defaultValue=""><option value="" disabled>—</option>{[5,4,3,2,1].map(n=><option key={n} value={n}>{n}/5</option>)}</select></label>
 <label>{l('Your experience','تجربتك')}<textarea dir="auto" name="review" maxLength={500} required rows={4}/></label>{error&&<p role="alert">{error}</p>}<button>{l('Save on this device','حفظ على الجهاز')}</button></form></article>}
 {tab===12&&<><p>{l('On this device only. Push alerts are off.','إشعارات محلية فقط. مفيش إشعارات خارج التطبيق.')}</p>
 {upcoming.map(c=><article key={c.id}><strong>{nameOf(c.name)}</strong><div>{day(c.time)} · {time(c.time)}</div><button onClick={()=>visit(2)}>{t('تفاصيل الحجز')}</button></article>)}
 {!upcoming.length&&!alerts.length&&<article>{l('No notifications yet. Book a class to see it here.','مفيش إشعارات لسه. احجز حصة عشان تظهر هنا.')}<button onClick={()=>visit(1)}>{t('عرض الجدول')}</button></article>}
 {!!alerts.length&&<><h2>{t('سجل التجربة')}</h2>{alerts.map((msg,i)=><article key={i}>{t(msg)}</article>)}</>}</>}
 {tab===13&&<article><h2>{l('Language','اللغة')}</h2><p>{ar?'العربية':'English'}</p><Language/></article>}
 </>
}