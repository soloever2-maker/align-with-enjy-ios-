import {Profile,Reviews,Compose,Inbox,readReviews} from './Member'
import {Discover} from './Discover'
import {useRef,useState} from 'react'
import {ar,t,nameOf} from './language'
import {flowKey} from './flow.mjs'
const l=(en,arabic)=>ar?arabic:en
const titles=['','','',t('باقتي'),t('حسابي'),'',l('Explore','استكشف'),l('About Enjy','عن إنجي'),l('Private sessions','جلسات خاصة'),l('Retreats','الرحلات'),l('Reviews','التقييمات'),l('Review your class','قيّم حصتك'),l('Notifications','الإشعارات'),l('Settings','الإعدادات')]
const website=<a href="https://alignwithenjy.com" target="_blank" rel="noopener noreferrer">{l('Visit the website','زيارة الموقع')} ↗</a>
export function Language(){
 return <button className="alt language" onClick={()=>{localStorage.setItem('enjy.lab.lang',ar?'en':'ar');location.reload()}}>{ar?'English':'العربية'}</button>
}
export function More({tab,open,upcoming,classes,day,time,tools,children,s,display,rename}){
 const drawer=useRef(null)

 const [reviews,setReviews]=useState(readReviews)
 const alerts=JSON.parse(localStorage.getItem(flowKey)||'{}').alerts||[]
 const items=[
  ...upcoming.map(c=>({key:'c'+c.time,title:nameOf(c.name),body:day(c.time)+' · '+time(c.time),target:2})),
  ...alerts.map((msg,i)=>({key:msg+'#'+alerts.slice(i).filter(a=>a===msg).length,title:t('سجل التجربة'),body:t(msg),target:5}))
 ]
 const [read,setRead]=useState(()=>{
   const saved=localStorage.getItem('enjy.lab.read')
   if(saved)return JSON.parse(saved)
   return localStorage.getItem('enjy.lab.seen')===JSON.stringify([upcoming.map(c=>c.time),alerts])?items.map(i=>i.key):[]
 })
 const unread=items.some(i=>!read.includes(i.key))
 function mark(ids){
   const current=ids.filter(id=>items.some(i=>i.key===id))
   localStorage.setItem('enjy.lab.read',JSON.stringify(current));setRead(current)
 }
 function visit(i){
   drawer.current.close()
   open(i)
 }
 const links=ids=><div className="links">{ids.map(i=><button key={i} data-page={i} onClick={()=>visit(i)}>{titles[i]}<span aria-hidden="true">{ar?'‹':'›'}</span></button>)}</div>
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
 {tab===4&&<><Profile {...{open,upcoming,s,display,rename}}/>{links([12,10,13])}<article>{children}</article>{tools}</>}
 {tab>=6&&tab<=9&&<Discover {...{tab,visit,links,website}}/>}
 {tab===10&&<Reviews {...{reviews,visit}}/>}
 {tab===11&&<Compose classes={classes} done={list=>{setReviews(list);visit(10)}}/>}
 {tab===12&&<Inbox {...{items,read,mark,visit}}/>}
  {tab===13&&<article><h2>{l('Language','اللغة')}</h2><p>{ar?'العربية':'English'}</p><Language/></article>}
 </>
}