import {zipSync,strToU8} from 'fflate'
import {calc,balance,type Book} from './model'
export function excel(b:Book){
const esc=(s:string)=>s.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g,'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const ns='http://schemas.openxmlformats.org/',rel=ns+'officeDocument/2006/relationships',main=ns+'spreadsheetml/2006/main',pkg=ns+'package/2006/relationships'
const f:Record<string,Uint8Array>={}
function add(k:string,v:string){f[k]=strToU8('<?xml version="1.0" encoding="UTF-8"?>'+v)}
const sheets=['Kasa','Aidatlar','Giderler']
const data:(string|number)[][][]=[
[['2026 devri (TL)',(b.opening??0)/100],['Kasa (TL)',balance(b)/100],['Dönem','Tahsilat (TL)','Harcama (TL)','Ek birikim hedefi (TL)','Net hareket (TL)']],
[['Dönem','Birim','İsim','Aidat (TL)','Ödenen (TL)','Kalan (TL)','Fazla (TL)']],
[['Dönem','Gider','Tutar (TL)','Ödenen (TL)','Kalan (TL)']]]
for(const [p,m] of Object.entries(b.months)){
const t=(2027+Math.floor(+p/12))+'-'+String(+p%12+1).padStart(2,'0'),c=calc(m,b.manager)
data[0].push([t,c.income/100,c.spent/100,m.extra/100,(c.income-c.spent)/100])
b.names.forEach((n,i)=>data[1].push([t,i===6?'Market':'Daire '+(i+1),n,c.dues[i]/100,m.paid[i]/100,Math.max(0,c.dues[i]-m.paid[i])/100,Math.max(0,m.paid[i]-c.dues[i])/100]))
c.items.forEach((a,i)=>data[2].push([t,a.label,a.amount/100,(m.out[i]||0)/100,(a.amount-(m.out[i]||0))/100]))
}
add('[Content_Types].xml','<Types xmlns="'+ns+'package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>'+sheets.map((_,i)=>'<Override PartName="/xl/worksheets/s'+i+'.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>').join('')+'</Types>')
add('_rels/.rels','<Relationships xmlns="'+pkg+'"><Relationship Id="rId1" Type="'+rel+'/officeDocument" Target="xl/workbook.xml"/></Relationships>')
add('xl/workbook.xml','<workbook xmlns="'+main+'" xmlns:r="'+rel+'"><sheets>'+sheets.map((s,i)=>'<sheet name="'+s+'" sheetId="'+(i+1)+'" r:id="rId'+i+'"/>').join('')+'</sheets></workbook>')
add('xl/_rels/workbook.xml.rels','<Relationships xmlns="'+pkg+'">'+sheets.map((_,i)=>'<Relationship Id="rId'+i+'" Type="'+rel+'/worksheet" Target="worksheets/s'+i+'.xml"/>').join('')+'</Relationships>')
data.forEach((rows,i)=>add('xl/worksheets/s'+i+'.xml','<worksheet xmlns="'+main+'"><cols><col min="1" max="7" width="25" customWidth="1"/></cols><sheetData>'+rows.map(row=>'<row>'+row.map(v=>typeof v==='number'?'<c><v>'+v+'</v></c>':'<c t="inlineStr"><is><t>'+esc(v)+'</t></is></c>').join('')+'</row>').join('')+'</sheetData></worksheet>'))
return zipSync(f)
}
export function download(b:Book,x:boolean){
const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([x?new Uint8Array(excel(b)):JSON.stringify(b,null,2)],{type:x?'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet':'application/json'}));a.download='Apartman-'+new Date().toISOString().slice(0,10)+(x?'.xlsx':'.json');a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)}
