import {download} from './export'
import {useEffect,useState,useRef} from 'react'
import {Building2,Settings,ChevronLeft,ChevronRight,Store,Check,Wallet,ArrowDownLeft,ArrowUpRight,Calculator,Plus,X,ReceiptText,Trash2,Undo2} from 'lucide-react'
import {names,empty,start,calc,balance,base,type Book,type Month} from './model'
import Art from './art'
const money=(v:number)=>((v||0)/100).toLocaleString('tr-TR',{minimumFractionDigits:v%100?2:0,maximumFractionDigits:2})+' TL'
const months='Ocak Şubat Mart Nisan Mayıs Haziran Temmuz Ağustos Eylül Ekim Kasım Aralık'.split(' ')
const colors=['#d9eaff','#eae0ff','#ffdcca','#caf2e5','#ffddeb','#dae4ec','#ffe589']
function Field({label,v,set,min=0}:{label:string,v:number,set:(v:number)=>void,min?:number}){
return <label className="field">{label}<input type="number" inputMode="decimal" min={min} max="99999999" required step=".01" defaultValue={v/100} onChange={e=>set(Math.round(Number(e.target.value)*100))}/></label>}
export default function Page({api,logout}:{api:(rev:number,data?:Book)=>Promise<Response>,logout:()=>void}){
const [b,B]=useState<Book>(start),[period,P]=useState(0),[modal,M]=useState(''),[d,D]=useState<Month>(empty),[config,C]=useState(start),[idx,I]=useState(0),[amount,A]=useState(0),[busy,S]=useState(false),[msg,T]=useState(''),[status,H]=useState('Bağlanıyor'),[repeat,R]=useState(false)
const rev=useRef(-1),lock=useRef(false),editing=useRef(false),timer=useRef<any>(null)
const notify=(s:string)=>{T(s);clearTimeout(timer.current);timer.current=setTimeout(()=>T(''),4200)}
async function loadData(){
if(lock.current||editing.current)return
try{const res=await api(rev.current);if(!res.ok)throw Error()
const r=await res.json() as {rev:number,data?:Book}
if(lock.current||editing.current)return
if(r.rev>rev.current){rev.current=r.rev;B(r.data||start)}
H('Güncel')}catch{H('Bağlantı yok')}}
useEffect(()=>{const t=new Date();P(Math.max(0,(t.getFullYear()-2027)*12+t.getMonth()));loadData();const id=setInterval(()=>{if(!document.hidden)loadData()},7000);window.addEventListener('focus',loadData);return()=>{clearInterval(id);window.removeEventListener('focus',loadData)}},[])
const title=months[period%12]+' '+(2027+Math.floor(period/12))
const m=b.months[period]||{...empty(),...b.defaults},c=calc(m,b.manager),preview=calc(d,b.manager)
const close=()=>{if(lock.current)return;editing.current=false;M('');loadData()}
function open(kind:string,i=0){if(rev.current<0)return notify('Bağlantıyı kontrol edin.');editing.current=true;I(i);D(structuredClone(m));C(structuredClone(b));R(false);A(m.paid[i]||c.dues[i]);M(kind)}
async function save(next:Book){
if(lock.current)return
lock.current=true;S(true)
try{const res=await api(rev.current,next)
if(res.status===409){notify('Diğer cihazda değişiklik yapıldı. Güncel tutarı kontrol edip tekrar deneyin.');editing.current=false;M('');return}
if(!res.ok)throw Error()
rev.current=(await res.json() as {rev:number}).rev;B(next);editing.current=false;M('');H('Güncel');notify('Kaydedildi')
}catch{notify('Kayıt doğrulanamadı. Bağlantıyı kontrol edin.');H('Bağlantı yok')}finally{lock.current=false;S(false);loadData()}}
function monthSave(n:Month){
let defaults={...b.defaults};if(modal==='plan'&&repeat)for(const k of Object.keys(base) as (keyof typeof base)[])defaults[k]=n[k]
save({...b,defaults,months:{...b.months,[period]:n}})}
function submit(){
if(modal==='settings'){if(config.names.some(n=>!n.trim()))return notify('İsimleri doldurun.');return save(config)}
if(modal==='pay'){let paid=[...m.paid];paid[idx]=amount;return monthSave({...m,paid})}
if(modal==='expense'){let out={...m.out};if(out[idx])delete out[idx];else out[idx]=c.items[idx].amount;return monthSave({...m,out})}
if(c.items.some((it,i)=>m.out[i]&&(it.amount!==preview.items[i]?.amount||it.label!==preview.items[i]?.label)))return notify('Ödenmiş gideri değiştirmek için önce ödemeyi geri alın.')
monthSave(d)}
const ok=c.dues.filter((v,i)=>v>0&&m.paid[i]>=v).length,n=c.dues.filter(v=>v>0).length
const change=(k:keyof Month,v:number)=>D({...d,[k]:v})
return <><header><div className="wrap row"><div className="brand"><i><Building2/></i>Apartman Defteri</div><div className="row"><small className={status==='Güncel'?'sync':'error'}>● {status}</small><button className="settings" onClick={()=>open('settings')}><Settings size={19}/><span>Ayarlar</span></button></div></div></header>
<main className="wrap">
<section className="hero"><Art/><div className="cash"><Wallet size={21}/>Kasa bakiyesi</div><strong>{rev.current<0?'—':money(balance(b))}</strong><button className="carry" onClick={()=>open('settings')}>2026 devri {b.opening===null?'ekle':money(b.opening)} <ChevronRight size={16}/></button></section>
<div className="period row"><div className="row"><button disabled={!period} aria-label="Önceki ay" onClick={()=>P(period-1)}><ChevronLeft/></button><h2>{title}</h2><button aria-label="Sonraki ay" onClick={()=>P(period+1)}><ChevronRight/></button></div><div className="stats"><span><ArrowDownLeft/> Tahsilat <b>{money(c.income)}</b></span><span><ArrowUpRight/> Harcama <b>{money(c.spent)}</b></span></div></div>
<div className="grid"><section className="panel"><div className="heading row"><h2>Aidat ödemeleri</h2><small>{ok} / {n} ödedi</small></div>
{b.names.map((name,i)=>{let v=c.dues[i],paid=m.paid[i],diff=v-paid,free=!v&&!paid
return <div className="person" key={i}><i style={{background:colors[i]}}>{i===6?<Store size={22}/>:i+1}</i><div className="identity"><b>{name}</b><small>{i===b.manager?'Yönetici':i===6?'Sabit aidat':name===names[i]?(paid?'Tahsilat':'Bekliyor'):'Daire '+(i+1)}{paid>0&&diff!==0?' · '+money(paid)+' ödedi':''}</small></div><div className="value">{free?'—':money(Math.abs(diff)||paid)}{paid>0&&diff!==0&&<small>{diff>0?'Kalan':'Fazla'}</small>}</div>
<button disabled={free} className={free?'free':paid&&diff<=0?'done':'collect'} onClick={()=>open('pay',i)}>{free?(i===b.manager?'Muaf':'Borç yok'):paid&&diff<=0?<><Check size={17}/> Ödedi</>:paid?'Kısmi':'Ödeme al'}</button></div>})}</section>
<aside><section className="panel detail"><div className="row"><h2>Aidat hesabı</h2><Calculator size={21}/></div>
<div className="price"><span>Daire başına</span><strong>{money(c.regular)}</strong></div>
{[['Gider toplamı',c.costs],['Ek birikim',m.extra],['Market ödemesi',-m.paid[6]],['Paylaşılacak tutar',c.net]].map(([k,v])=><div key={k} className="line row"><span>{k}</span><b>{money(Number(v))}</b></div>)}
{!m.paid[6]&&m.shop>0&&<p>Market ödediğinde daire payı {money(calc({...m,paid:[...m.paid.slice(0,6),m.shop]},b.manager).regular)} olur.</p>}
{c.dues[b.manager]>0&&<p>Yönetici payı {money(c.dues[b.manager])}</p>}
<button className="primary" onClick={()=>open('plan')}><Calculator size={18}/>Aidatı düzenle</button></section>
<section className="panel detail"><div className="row"><h2>Aylık giderler</h2><ReceiptText size={21}/></div>
{c.items.map((a,i)=><button className="expense row" key={i} disabled={!a.amount} onClick={()=>open('expense',i)}><span>{a.label}<small>{m.out[i]?'✓ Ödendi':a.amount?'Ödeme işaretle':'Tutar girilmedi'}</small></span><b>{money(a.amount)}</b><ChevronRight size={16}/></button>)}</section></aside></div>
</main>
{modal&&<div className="shade"><form role="dialog" aria-modal="true" onSubmit={e=>{e.preventDefault();submit()}}>
<div className="row"><h2>{modal==='settings'?'Ayarlar':modal==='plan'?'Aidatı düzenle':modal==='pay'?b.names[idx]:c.items[idx].label}</h2><button type="button" onClick={close} aria-label="Kapat"><X/></button></div>
<p>{modal==='settings'?'Tüm aylar için geçerli':title} · Kasa {money(balance(b))}</p>
{modal==='settings'?<>
<Field label="2026’dan devreden bakiye (TL)" min={-99999999} v={config.opening??0} set={v=>C({...config,opening:v})}/>
<label className="field">Yönetici dairesi<select value={config.manager} onChange={e=>C({...config,manager:+e.target.value})}>{config.names.slice(0,6).map((s,i)=><option key={i} value={i}>{i+1} · {s}</option>)}</select></label>
{config.names.map((s,i)=><label className="field" key={i}>{names[i]}<input maxLength={32} required value={s} onChange={e=>C({...config,names:config.names.map((a,j)=>i===j?e.target.value:a)})}/></label>)}<div className="row" style={{flexWrap:'wrap'}}><button className="collect" type="button" onClick={()=>download(b,true)}>Excel indir</button><button className="collect" type="button" onClick={()=>download(b,false)}>Yedek indir</button><button type="button" className="error" onClick={logout}>Çıkış</button></div></>:modal==='plan'?<>
{(Object.keys(base) as (keyof typeof base)[]).map((k,i)=>k==='count'?<label className="field" key={k}>Temizlik sayısı<input type="number" min="0" max="31" required value={d.count} onChange={e=>change(k,+e.target.value)}/></label>:<Field key={k} label={['Asansör','Tek temizlik','','Elektrik','Toplam ek birikim','Market aidatı'][i]+' (TL)'} v={d[k]} set={v=>change(k,v)}/>)}
<label><input type="checkbox" checked={d.all} onChange={e=>D({...d,all:e.target.checked})}/>Yönetici bu ay tüm giderlere katılsın</label>
{d.extras.map((a,i)=>{const patch=(v:object)=>D({...d,extras:d.extras.map((x,j)=>j===i?{...x,...v}:x)})
return <fieldset key={i}><label className="field">Ek gider<input required placeholder="Örn. Çatı tamiri" maxLength={35} value={a.label} onChange={e=>patch({label:e.target.value})}/></label><Field label="Tutar (TL)" v={a.amount} set={amount=>patch({amount})} min={0.01}/><div className="row"><label><input disabled={d.all} type="checkbox" checked={a.all||d.all} onChange={e=>patch({all:e.target.checked})}/>Yönetici katılsın</label><button type="button" aria-label="Gideri sil" onClick={()=>D({...d,extras:d.extras.filter((_,j)=>j!==i)})}><Trash2 size={18}/></button></div></fieldset>})}
<button type="button" className="collect" onClick={()=>D({...d,extras:[...d.extras,{label:'',amount:0,all:false}]})}><Plus size={18}/>Ek gider ekle</button>
<label><input type="checkbox" checked={repeat} onChange={e=>R(e.target.checked)}/>Bu tutarları kayıtsız aylarda da kullan</label>
<p>Tek seferlik giderler ve yönetici katılımı yalnızca bu ay için geçerlidir. Kuruş farkları daire sırasıyla dağıtılır.</p>
<div className="price">Daire başına <b>{money(preview.regular)}</b></div></>:modal==='pay'?<>
<p>Aidat {money(c.dues[idx])}. Bu ay alınan toplam tutarı girin.</p>
<Field label="Toplam ödeme (TL)" v={amount} set={A} min={0.01}/>
{idx===6&&<p>Yeni daire payı {money(calc({...m,paid:[...m.paid.slice(0,6),amount]},b.manager).regular)}. Önceki tahsilatlar korunur.</p>}
{m.paid[idx]>0&&<button type="button" className="error" disabled={busy} onClick={()=>{if(confirm('Bu ödemeyi kasadan geri almak istiyor musunuz?'))monthSave({...m,paid:m.paid.map((v,i)=>idx===i?0:v)})}}><Undo2 size={17}/>Ödemeyi geri al</button>}</>:<p>{money(c.items[idx].amount)} {m.out[idx]?'kasaya geri eklenecek.':'kasadan düşülecek.'}</p>}
<button className="primary" disabled={busy}>{busy?'Kaydediliyor…':modal==='expense'?(m.out[idx]?'Gider ödemesini geri al':'Ödendi olarak işaretle'):modal==='pay'?'Ödemeyi kaydet':'Kaydet'}</button>
</form></div>}
{msg&&<div role="status" className="toast">{msg}</div>}</>}
