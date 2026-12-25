export default function Art(){return <svg viewBox="0 0 386 168" aria-hidden="true" className="art">
<circle cx="273" cy="96" r="82" fill="#ffe5a0"/>
<path fill="#96dcce" opacity=".38" d="M0 168Q45 111 110 125T228 108T400 72V170"/>
{[66,103,145,303,338,372].map((x,i)=><g key={x} fill="#59a59e"><rect x={x} y={85+i%3*13} width="32" height="100"/>{[0,1,2,3].map(y=><path key={y} stroke="#418c88" strokeDasharray="5 5" strokeWidth="6" d={'M'+(x+5)+' '+(96+i%3*13+y*13)+'h25'}/>)}</g>)}
<path fill="#82bdb8" d="M216 10h47v24h-47z"/><path fill="#f3edda" d="M175 26h91v142h-91z"/><path fill="#95c8c3" d="M266 26l41 16v126h-41z"/>
<path fill="#163d4a" d="M169 21h101l42 17v7l-44-16h-99zM214 7h50v5h-50z"/>
{[0,1,2,3].map(j=><g key={j} transform={'translate(0 '+(j*32)+')'}>
{[184,218,245,277,293].map((x,k)=><g key={x}><rect x={x} y={k>2?48:36} width={k>2?8:14} height="20" fill="#1c505b"/><rect x={x+2} y={k>2?50:38} width={k>2?5:10} height="15" fill={(k+j)%3?'#5c9fa9':'#ffca79'}/></g>)}
<path fill="#df8753" d="M166 47h44v12h-44z"/><path fill="#204d54" d="M165 58h47v3h-47z"/><path stroke="#ffe8bd" d="M170 49h36M170 53h36"/>
</g>)}
<path fill="#f2bc78" d="M111 75h61v93h-61z"/><path fill="#174753" d="M107 70h65v6h-65z"/>
{[84,111,138].map(y=><path key={y} stroke="#205966" strokeWidth="16" strokeDasharray="13 9" d={'M118 '+(y+6)+'h40'}/>)}
{[52,94,155,324,363].map((x,i)=><g key={x}><ellipse cx={x} cy={140-i%2*18} rx={16+i%2*4} ry={27+i%2*16} fill={i%2?'#82d5a8':'#3eb591'}/><path stroke="#135753" strokeWidth="3" d={'M'+x+' 170v-44m0 24l-9-10'}/></g>)}
<path d="M70 52q7 -3 12 4q3 -8 11 -9M112 32q6 -2 9 3q2 -6 8 -6M327 24q6 -2 9 3q2 -6 8 -6" fill="none" stroke="#b7eee0" strokeWidth="2"/>
</svg>}
