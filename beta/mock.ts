export const usePathname=()=>'/'
const router={replace:()=>location.reload()}
export const useRouter=()=>router
export default function Loader(){return 'لحظة واحدة…'}
export async function startRegistration(){throw Error('Offline')}
export const supabase={auth:{
  async getSession(){return {data:{session:localStorage.member?{user:{id:'beta'}}:null},error:null}},
  onAuthStateChange(){return {data:{subscription:{unsubscribe(){}}}}},
  async signOut(){localStorage.removeItem('member');return {error:null}}
}}
export async function getCurrentUser(){
  if(sessionStorage.failOnce){sessionStorage.removeItem('failOnce');return null}
  return {auth_id:'beta',role:'client',status:'approved'}
}