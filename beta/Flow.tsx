import {useState} from 'react'
import {flowKey,fresh,step} from './flow.mjs'
export function Flow({back}){
  const [s,set]=useState(()=>JSON.parse(localStorage.getItem(flowKey)||'null')||fresh())
  const [error,fail]=useState('')
  function run(op){
    try{
      const raw=localStorage.getItem(flowKey)
      const current=raw?JSON.parse(raw):fresh()
      if(JSON.stringify(current)!==JSON.stringify(s)){set(current);fail('تم تحديث الحالة. راجعها قبل المتابعة.');return}
      const next=step(current,op)
      localStorage.setItem(flowKey,JSON.stringify(next))
      set(next);fail('');window.scrollTo(0,0)
    }catch{fail('ما قدرناش نحفظ التجربة. حاول تاني.')}
  }
  const pay=s.phase==='new'||s.phase==='rejected'
  const button=(op,title,alt=false)=><button className={alt?'alt':''} onClick={()=>run(op)}>{title}</button>
  const labels={new:'قبل الدفع',pending:'قيد المراجعة',rejected:'مرفوض',active:s.waiting?'في الانتظار':'باقة نشطة',booked:'حجز مؤكد',cancelled:'الحجز اتلغى'}
  return <><button className="alt" onClick={back}>رجوع للجدول</button>
    <h1>من الدفع للحجز</h1>
    <p>محاكاة منفصلة برصيد تجريبي. مفيش فلوس هتتحوّل، وباقتك الأساسية مش هتتغيّر.</p>
    <header aria-live="polite"><div className="row"><strong>الرصيد · {s.pkg?.left??0} من 4</strong><span>{labels[s.phase]}</span></div>
    {s.method&&<div>{s.method==='cash'?'كاش':'InstaPay'} · طلب تجريبي</div>}</header>
    {error&&<aside role="alert">{error}</aside>}
    {s.alerts.length>0&&<aside role="status">{s.alerts[0]}</aside>}
    {pay&&<article><strong>اختار طريقة الدفع لباقة 4 حصص</strong>
    {button('cash','طلب تجريبي · كاش')}{button('instapay','طلب تجريبي · InstaPay',true)}</article>}
    {s.phase==='pending'&&<article><strong>محاكاة قرار الإدارة</strong><p>الطلب محفوظ. تقدر تقفل التطبيق وتفتحه قبل الاختيار.</p>
    {button('approve','اعتماد الطلب')}{button('reject','رفض الطلب',true)}</article>}
    {s.phase==='active'&&<article><strong dir="ltr">Aqua Aerobics</strong><p>الحصة مكتملة. لو مكان فضي هيتحجز تلقائيًا ويتخصم من الرصيد.</p>
    {s.waiting?<>{button('release','محاكاة توفر مكان')}{button('leave','الخروج من الانتظار',true)}</>:button('join','الانضمام للانتظار')}</article>}
    {s.phase==='booked'&&<article><strong dir="ltr">Aqua Aerobics</strong><p>الوقت التجريبي المتبقي · {26-s.elapsed} ساعة</p>
    <label><input type="checkbox" checked={s.enabled} onChange={()=>run('toggle')}/> تذكيرات الحصة داخل التجربة</label>
    {s.elapsed<24?button('next','تقديم الوقت إلى قبل الحصة '+(s.elapsed===0?'بـ24 ساعة':'بساعتين')):<p>وصلنا لآخر تذكير.</p>}
    {button('cancel','إلغاء الحجز وإرجاع حصة',true)}</article>}
    <h2>سجل التجربة</h2><p>التذكيرات بتظهر هنا فقط. الوقت بيتقدّم بالزر.</p>
    <ol>{s.alerts.map((msg,i)=><li key={i}>{msg}</li>)}</ol>
    <details><summary>إعادة التجربة</summary><p>هتمسح طلب الدفع وسجل التجربة دي بس.</p>{button('reset','تأكيد البدء من الصفر',true)}</details></>
}