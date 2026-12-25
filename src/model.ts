export const names=['Daire 1','Daire 2','Daire 3','Daire 4','Daire 5','Daire 6','Market']
export const base={lift:175000,clean:0,count:2,power:30000,extra:0,shop:150000}
export const empty=()=>({...base,all:false,extras:[] as {label:string,amount:number,all:boolean}[],paid:names.map(()=>0),out:{} as Record<string,number>})
export type Month=ReturnType<typeof empty>
export type Book={names:string[],manager:number,opening:number|null,months:Record<string,Month>,defaults:typeof base}
export const start:Book={names,manager:5,opening:null,months:{},defaults:base}
export function sum(a:number[]){return a.reduce((x,y)=>x+y,0)}
export function balance(b:Book){return (b.opening??0)+sum(Object.values(b.months).map(m=>sum(m.paid)-sum(Object.values(m.out))))}
export function calc(m:Month,manager:number){
 const items=[{label:'Asansör',amount:m.lift},{label:'Temizlik × '+m.count,amount:m.clean*m.count},{label:'Elektrik',amount:m.power},...m.extras]
 const costs=sum(items.map(i=>i.amount)),total=costs+m.extra
 const common=m.all?total:sum(m.extras.filter(i=>i.all).map(i=>i.amount))
 const net=Math.max(0,total-m.paid[6])
 const shared=Math.min(net,common)
 const split=(v:number,n:number,i:number)=>Math.floor(v/n)+(i<v%n?1:0)
 const dues=names.map((_,i)=>i===6?m.shop:split(shared,6,i)+(i===manager?0:split(net-shared,5,i>manager?i-1:i)))
 return {items,costs,total,net,dues,regular:dues[manager===0?1:0],income:sum(m.paid),spent:sum(Object.values(m.out))}
}
