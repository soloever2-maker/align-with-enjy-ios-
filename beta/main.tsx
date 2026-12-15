import {createRoot} from 'react-dom/client'
import {useState} from 'react'
import {AuthGuard} from './guard'
import {enableBiometricLogin,getCredentialsViaBiometric,isBiometricReady,isWebPasskeyMode} from './biometric'
const email='demo@example.invalid',password='local-only'
const enter=()=>{localStorage.member='demo';location.reload()}
function Home(){
  const [note,tell]=useState('')
  const [busy,setBusy]=useState(false)
  const [ready,setReady]=useState(isBiometricReady())
  const signed=!!localStorage.member
  async function verify(){
    if(isWebPasskeyMode())return tell('وظيفة البصمة غير متاحة على الجهاز')
    setBusy(true)
    try{
      if(signed){
        const r=await enableBiometricLogin(email,password)
        if(r.ok){setReady(true);tell('تم تفعيل البصمة للحساب التجريبي')}else tell(r.error)
      }else{
        const r=await getCredentialsViaBiometric()
        if(!r.ok)tell(r.error)
        else if(r.email===email&&r.password===password)enter()
        else tell('تعذّر التحقق من بيانات التجربة')
      }
    }catch{tell('تعذّر تشغيل البصمة. جرّب تاني.')}finally{setBusy(false)}
  }
  return <><h1>{signed?'أهلًا يا كريم':'حساب تجريبي'}</h1>
    {signed?<><p>الجلسة مفتوحة · البصمة {ready?'مفعّلة':'غير مفعّلة'}</p>
    <button disabled={busy} onClick={verify}>{ready?'إعادة تفعيل البصمة':'تفعيل البصمة'}</button>
    {window.stage===2&&<button disabled={busy} onClick={()=>{sessionStorage.failOnce='1';location.reload()}}>محاكاة فشل تحميل الحساب</button>}
    <button disabled={busy} className="alt" onClick={()=>{localStorage.removeItem('member');location.reload()}}>خروج من الحساب التجريبي</button></>:<>
    {ready&&<button disabled={busy} onClick={verify}>الدخول بالبصمة</button>}
    <button disabled={busy} className={ready?'alt':''} onClick={enter}>دخول تجريبي</button></>}
    <p role="status">{note}</p></>
}
document.querySelector('b').textContent='ENJY  /  BETA  0'+window.stage
createRoot(document.getElementById('root')).render(localStorage.member?<AuthGuard><Home/></AuthGuard>:<Home/>)