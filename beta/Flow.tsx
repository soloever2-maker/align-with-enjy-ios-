import {ar,t,nameOf} from './language'
import {useState} from 'react'
import {flowKey,fresh,step} from './flow.mjs'
export function Flow({back}){
  const [s,set]=useState(()=>JSON.parse(localStorage.getItem(flowKey)||'null')||fresh())
  const [error,fail]=useState('')
  function run(op){
    try{
      const raw=localStorage.getItem(flowKey)
      const current=raw?JSON.parse(raw):fresh()
      if(JSON.stringify(current)!==JSON.stringify(s)){set(current);fail(t('تم تحديث الحالة. راجعها قبل المتابعة.'));return}
      const next=step(current,op)
      localStorage.setItem(flowKey,JSON.stringify(next))
      set(next);fail('');window.scrollTo(0,0)
    }catch{fail(t('ما قدرناش نحفظ التجربة. حاول تاني.'))}
  }
  const pay=s.phase==='new'||s.phase==='rejected'
  const button=(op,title,alt=false)=><button className={alt?'alt':''} onClick={()=>run(op)}>{title}</button>
  const labels={new:t('قبل الدفع'),pending:t('قيد المراجعة'),rejected:t('مرفوض'),active:s.waiting?t('في الانتظار'):t('باقة نشطة'),booked:t('حجز مؤكد'),cancelled:t('الحجز اتلغى')}
  return <><button className="alt" onClick={back}>{t('رجوع للجدول')}</button>
    <h1>{t('من الدفع للحجز')}</h1>
    <p>{t('محاكاة منفصلة برصيد تجريبي. مفيش فلوس هتتحوّل، وباقتك الأساسية مش هتتغيّر.')}</p>
    <header aria-live="polite"><div className="row"><strong>{t('الرصيد · ')}{s.pkg?.left??0}{t(' من 4')}</strong><span>{labels[s.phase]}</span></div>
    {s.method&&<div>{s.method==='cash'?t('كاش'):'InstaPay'}{t(' · طلب تجريبي')}</div>}</header>
    {error&&<aside role="alert">{error}</aside>}
    {s.alerts.length>0&&<aside role="status">{t(s.alerts[0])}</aside>}
    {pay&&<article><strong>{t('اختار طريقة الدفع لباقة 4 حصص')}</strong>
    {button('cash',t('طلب تجريبي · كاش'))}{button('instapay',t('طلب تجريبي · InstaPay'),true)}</article>}
    {s.phase==='pending'&&<article><strong>{t('محاكاة قرار الإدارة')}</strong><p>{t('الطلب محفوظ. تقدر تقفل التطبيق وتفتحه قبل الاختيار.')}</p>
    {button('approve',t('اعتماد الطلب'))}{button('reject',t('رفض الطلب'),true)}</article>}
    {s.phase==='active'&&<article><strong >{nameOf('Aqua Aerobics')}</strong><p>{t('الحصة مكتملة. لو مكان فضي هيتحجز تلقائيًا ويتخصم من الرصيد.')}</p>
    {s.waiting?<>{button('release',t('محاكاة توفر مكان'))}{button('leave',t('الخروج من الانتظار'),true)}</>:button('join',t('الانضمام للانتظار'))}</article>}
    {s.phase==='booked'&&<article><strong >Aqua Aerobics</strong><p>{t('الوقت التجريبي المتبقي · ')}{26-s.elapsed}{t(' ساعة')}</p>
    <label><input type="checkbox" checked={s.enabled} onChange={()=>run('toggle')}/>{t(' تذكيرات الحصة داخل التجربة')}</label>
    {s.elapsed<24?button('next',t('تقديم الوقت إلى قبل الحصة ')+(s.elapsed===0?t('بـ24 ساعة'):t('بساعتين'))):<p>{t('وصلنا لآخر تذكير.')}</p>}
    {button('cancel',t('إلغاء الحجز وإرجاع حصة'),true)}</article>}
    <h2>{t('سجل التجربة')}</h2><p>{t('التذكيرات بتظهر هنا فقط. الوقت بيتقدّم بالزر.')}</p>
    <ol>{s.alerts.map((msg,i)=><li key={i}>{t(msg)}</li>)}</ol>
    <details><summary>{t('إعادة التجربة')}</summary><p>{t('هتمسح طلب الدفع وسجل التجربة دي بس.')}</p>{button('reset',t('تأكيد البدء من الصفر'),true)}</details></>
}