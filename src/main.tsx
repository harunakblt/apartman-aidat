import {createRoot} from 'react-dom/client'
import {useState} from 'react'
import Page from './page'
import {url,key} from './config'
const slot='apartman:'+location.pathname
function forget(){localStorage.removeItem(slot);location.reload()}
async function call(kod:string,surum:number,kayit:any=null){
const r=await fetch(url+'/rest/v1/rpc/apartman_defteri',{method:'POST',headers:{apikey:key,'Content-Type':'application/json'},cache:'no-store',body:JSON.stringify({kod,surum,kayit}),signal:AbortSignal.timeout(15000)})
if(!r.ok)throw Error()
const reply=await r.json()
if(!reply.status)throw Error()
return reply
}
function App(){
const [code,set]=useState(''),[busy,S]=useState(false),[err,E]=useState('')
async function enter(k:string,remember:boolean){
if(!k)return
S(true);E('')
try{
const reply=await call(k,-1)
if(reply.status!==200){localStorage.removeItem(slot);return E('Giriş kodu geçersiz.')}
if(remember)localStorage.setItem(slot,k)
set(k)
}catch{E('Bağlantı kurulamadı. İnterneti kontrol edip tekrar deneyin.')}finally{S(false)}
}
const [saved]=useState(()=>localStorage.getItem(slot)||'')
importReact.useEffect(()=>{if(saved)enter(saved,true)},[])
if(!url.startsWith('https://')||!key.startsWith('sb_publishable_'))return <main className="wrap"><h2>Bağlantı henüz ayarlanmadı</h2><p>ayarlar.js dosyasına Supabase proje adresini ve yayımlanabilir anahtarı ekleyin.</p></main>
if(code)return <Page api={async(rev:number,data?:any)=>{const reply=await call(code,rev,data);if(reply.status===403)forget();return new Response(JSON.stringify(reply),{status:reply.status})}} logout={forget}/>
return <main className="wrap" style={{maxWidth:456,marginTop:'8vh'}}><section className="hero"><div className="cash">Apartman Defteri</div><strong>Yönetici girişi</strong></section><form className="panel" style={{width:'100%',marginTop:14}} onSubmit={e=>{e.preventDefault();let f=new FormData(e.currentTarget);enter(String(f.get('code')).trim(),f.has('remember'))}}>
<label style={{display:'block'}}>Kişisel giriş kodu<input style={{width:'100%',marginTop:10}} name="code" autoComplete="current-password" type="password" required/></label><label><input name="remember" type="checkbox"/>Bu cihazda beni hatırla</label>
{err&&<p role="alert" className="error">{err}</p>}<button className="primary" disabled={busy}>{busy?'Bağlanıyor…':'Giriş yap'}</button></form></main>}
import * as importReact from 'react'
createRoot(document.getElementById('app')!).render(<App/>)
