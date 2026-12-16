import {Language} from './More'
import {ar,t,nameOf} from './language'
import {Studio} from './Studio'
import {createRoot} from 'react-dom/client'
import {useState} from 'react'
import {AuthGuard} from './guard'
import {enableBiometricLogin,getCredentialsViaBiometric,isBiometricReady,isWebPasskeyMode,updateStoredBiometricPassword} from './biometric'
const email='demo@example.invalid',password='local-only'
const enter=()=>{localStorage.member='demo';location.reload()}
function Home(){
  const [note,tell]=useState('')
  const [busy,setBusy]=useState(false)
  const [ready,setReady]=useState(isBiometricReady())
  const signed=!!localStorage.member
  async function checkSharedDevice(){
    setBusy(true)
    try {
      const changed=await updateStoredBiometricPassword('other@example.invalid','other-fixture')
      if(changed){tell(t('فشل الاختبار. أعد تفعيل البصمة.'));return}
      const r=await getCredentialsViaBiometric()
      if(!r.ok){tell(ar?r.error:'Biometric check unavailable or cancelled.');return}
      tell(r.email===email&&r.password===password?t('نجح الاختبار. بيانات الحساب الأول سليمة.'):t('فشل التحقق من الحساب الأول'))
    }finally{setBusy(false)}
  }
  async function verify(){
    if(isWebPasskeyMode())return tell(t('وظيفة البصمة غير متاحة على الجهاز'))
    setBusy(true)
    try{
      if(signed){
        const r=await enableBiometricLogin(email,password)
        if(r.ok){setReady(true);tell(t('تم تفعيل البصمة للحساب التجريبي'))}else tell(ar?r.error:'Biometric check unavailable or cancelled.')
      }else{
        const r=await getCredentialsViaBiometric()
        if(!r.ok)tell(ar?r.error:'Biometric check unavailable or cancelled.')
        else if(r.email===email&&r.password===password)enter()
        else tell(t('تعذّر التحقق من بيانات التجربة'))
      }
    }catch{tell(t('تعذّر تشغيل البصمة. جرّب تاني.'))}finally{setBusy(false)}
  }
  return <>{signed?<h2>{ar?'الدخول والأمان':'Sign-in & security'}</h2>:<h1>{t('حساب تجريبي')}</h1>}
    {signed?<><p>{t('الجلسة مفتوحة · البصمة ')}{ready?t('مفعّلة'):t('غير مفعّلة')}</p>
    <button disabled={busy} onClick={verify}>{ready?t('إعادة تفعيل البصمة'):t('تفعيل البصمة')}</button>
    <details className="tools"><summary>{ar?"اختبارات الدخول":"Sign-in tests"}</summary>{ready&&window.stage>=2&&<button disabled={busy} onClick={checkSharedDevice}>{t('اختبار حساب تاني على نفس الجهاز')}</button>}
    {window.stage>=2&&<button disabled={busy} onClick={()=>{sessionStorage.failOnce='1';location.reload()}}>{t('محاكاة فشل تحميل الحساب')}</button>}
    </details><button disabled={busy} className="alt" onClick={()=>{localStorage.removeItem('member');location.reload()}}>{t('خروج من الحساب التجريبي')}</button></>:<>
    {ready&&<button disabled={busy} onClick={verify}>{t('الدخول بالبصمة')}</button>}
    <button disabled={busy} className={ready?'alt':''} onClick={enter}>{t('دخول تجريبي')}</button></>}
    <p role="status">{note}</p></>
}
document.querySelector('footer').textContent='LAB 09 · '+(ar?'نسخة تجريبية · البيانات على الجهاز فقط':'Demo · Data stays on this device')
createRoot(document.getElementById('root')).render(localStorage.member?<AuthGuard><Studio><Home/></Studio></AuthGuard>:<><div className="brand"><span>Align with Enjy</span></div><Home/><Language/></>)