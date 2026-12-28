// Draws a breadboard circuit from data, one step at a time. The data lives in circuits.js.
// Holes: 'e5' is row e, column 5. '+t5' and '-t5' are the top rails, '+b5' and '-b5' the bottom ones.
(()=>{
const P=24,X=30,ROW={'+t':26,'-t':50,j:98,i:122,h:146,g:170,f:194,e:242,d:266,c:290,b:314,a:338,'+b':386,'-b':410},H=440;
// Where each terminal of an off-board box is, such as 'UNO.5V'. Filled in as the box is laid out.
const terminals={};
const at=hole=>{if(terminals[hole])return terminals[hole];const m=/^([+-][tb]|[a-j])(\d+)$/.exec(hole);if(!m)throw Error('No such hole: '+hole);return {row:m[1],col:+m[2],x:X+m[2]*P,y:ROW[m[1]]}};
/** Every part with the hole each leg is in. A chip has its notch on the left, so pin 1 is bottom left. */
const legs=p=>{
 if(p.kind==='box'){
  const out={};
  p.terms.forEach((t,i)=>{const hole=p.id+'.'+t;out[t]=hole;terminals[hole]={row:hole,col:0,x:p.x,y:p.y+44+i*(p.gap||32)}});
  return {...p,legs:out};
 }
 if(p.kind!=='chip')return p;
 const half=p.pins/2,out={};
 for(let i=0;i<half;i++){out[i+1]='e'+(p.col+i);out[p.pins-i]='f'+(p.col+i)}
 return {...p,legs:out};
};
const pieces=c=>c.steps.flatMap(s=>s.add.map(legs));
/** Which holes are the same piece of metal, once every wire is in. Parts don't count as joins. */
const joined=c=>{
 const up={},find=k=>up[k]===undefined||up[k]===k?k:find(up[k]);
 const strip=hole=>{const h=at(hole);if(terminals[hole])return hole;return h.row.length>1?h.row:(h.row<'f'?'low':'high')+h.col};
 for(const p of pieces(c)){
  if(p.kind==='wire')up[find(strip(p.legs.a))]=find(strip(p.legs.b));
  // A push button's legs are joined in pairs across the gap, pressed or not.
  if(p.kind==='button')for(const n of ['a','b'])up[find(strip(p.legs[n]))]=find(strip(p.legs[n+'2']));
 }
 return (a,b)=>find(strip(a))===find(strip(b));
};
// The pages style svg text themselves, so colour and size are set as styles here.
const text=(x,y,s,o='')=>`<text x="${x}" y="${y}" text-anchor="middle" style="${o}">${s}</text>`;
const dot=h=>`<circle cx="${h.x}" cy="${h.y}" r="4.5" fill="#d5e2ea" stroke="#05070d"/>`;
// Small capacitors carry a code, not a value: 224 is 22 with 4 noughts, in pF.
const capCode=v=>({'47 nF':'473','100 nF':'104','220 nF':'224','470 nF':'474','1 µF':'105'})[v]||v;
const COLOUR={red:'#ff6b6b',black:'#7f93a5',yellow:'#ffd84d',purple:'#b48cff'};
const draw={
 // A board that isn't on the breadboard, such as an Uno. Its terminals are down the left side.
 box({legs,id,name,x,y,w,terms,gap=32}){
  return `<rect class="lit" x="${x}" y="${y}" width="${w}" height="${36+terms.length*gap}" rx="8" fill="#12303a" stroke="#5fd0c0" stroke-width="2"/>${text(x+w/2,y+24,name,'fill:#eaf6ff;font-weight:700;font-size:15px')}${terms.map(t=>{const h=terminals[id+'.'+t];return `<circle cx="${h.x}" cy="${h.y}" r="5.5" fill="#d5e2ea" stroke="#05070d"/>${text(h.x+13,h.y+5,t,'text-anchor:start;fill:#bff0e8;font-weight:600;font-size:14px')}`}).join('')}`;
 },
 // Legs a and a2 are one side of the switch, b and b2 the other. It sits across the gap.
 button({legs}){
  const p=Object.values(legs).map(at),xs=p.map(q=>q.x),x=(Math.min(...xs)+Math.max(...xs))/2;
  return `${p.map(q=>`<rect x="${q.x-4}" y="${q.y-7}" width="8" height="14" fill="#c8d3da"/>`).join('')}<rect class="lit" x="${x-30}" y="${ROW.f+6}" width="60" height="${ROW.e-ROW.f-12}" rx="5" fill="#2a3441" stroke="#9cb4c6" stroke-width="2"/><circle cx="${x}" cy="${(ROW.e+ROW.f)/2}" r="12" fill="#e9b44c" stroke="#05070d" stroke-width="2"/>`;
 },
 // The stripe is the cathode, the end current comes out of.
 diode({legs,value=''}){
  const a=at(legs.anode),b=at(legs.cathode),r=Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI,flip=r>90||r<-90?180:0;
  return `<path d="M${a.x} ${a.y}L${b.x} ${b.y}" stroke="#b9c6cf" stroke-width="3"/><g transform="translate(${(a.x+b.x)/2} ${(a.y+b.y)/2}) rotate(${r})"><rect class="lit" x="-28" y="-10" width="56" height="20" rx="3" fill="#20262e" stroke="#9cb4c6" stroke-width="1.5"/><rect x="15" y="-10" width="7" height="20" fill="#e6edf2"/><g transform="rotate(${flip})">${text(flip?5:-5,4,value,'fill:#fff;font-weight:600;font-size:11px')}</g></g>${dot(a)}${dot(b)}`;
 },
 // An electrolytic can, about the size it really is. The stripe is the minus side.
 can({legs,value}){
  const a=at(legs.plus),b=at(legs.minus),x=(a.x+b.x)/2,y=a.y;
  return `<circle class="lit" cx="${x}" cy="${y}" r="58" fill="#243447" stroke="#ffb45e" stroke-width="2.5"/><path d="M${x+34} ${y-47}A58 58 0 0 1 ${x+34} ${y+47}Z" fill="#c4d2dc"/>${text(x+46,y-14,'−','fill:#05070d;font-weight:700;font-size:22px')}${text(x-8,y-34,value,'fill:#fff;font-weight:600;font-size:14px')}${text(x-40,y-12,'+','fill:#ffb45e;font-weight:700;font-size:20px')}${dot(a)}${dot(b)}`;
 },
 wire({legs,colour}){
  const a=at(legs.a),b=at(legs.b),dx=b.x-a.x,dy=b.y-a.y,bow=Math.min(26,Math.hypot(dx,dy)*.16)/Math.max(1,Math.hypot(dx,dy));
  return `<path d="M${a.x} ${a.y}Q${(a.x+b.x)/2-dy*bow} ${(a.y+b.y)/2+dx*bow} ${b.x} ${b.y}" fill="none" stroke="#05070d" stroke-width="8" stroke-linecap="round"/><path class="lit" d="M${a.x} ${a.y}Q${(a.x+b.x)/2-dy*bow} ${(a.y+b.y)/2+dx*bow} ${b.x} ${b.y}" fill="none" stroke="${COLOUR[colour]}" stroke-width="5" stroke-linecap="round"/>`;
 },
 resistor({legs,value}){
  const a=at(legs.a),b=at(legs.b),l=Math.hypot(b.x-a.x,b.y-a.y),r=Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI,flip=r>90||r<-90?180:0;
  return `<path d="M${a.x} ${a.y}L${b.x} ${b.y}" stroke="#b9c6cf" stroke-width="3"/><g transform="translate(${(a.x+b.x)/2} ${(a.y+b.y)/2}) rotate(${r+flip})"><rect class="lit" x="-29" y="-10" width="58" height="20" rx="9" fill="#2f6f9e" stroke="#8dd4ff" stroke-width="1.5"/>${text(0,5,value,'fill:#fff;font-weight:600;font-size:14px')}</g>${dot(a)}${dot(b)}`;
 },
 cap({legs,value}){
  const a=at(legs.a),b=at(legs.b),x=(a.x+b.x)/2,y=(a.y+b.y)/2;
  return `<path d="M${a.x} ${a.y}L${b.x} ${b.y}" stroke="#b9c6cf" stroke-width="3"/><ellipse class="lit" cx="${x}" cy="${y}" rx="18" ry="10.5" fill="#c9822f" stroke="#ffc07a" stroke-width="1.5"/>${text(x,y+4.5,value,'fill:#190d00;font-weight:700;font-size:12.5px')}${dot(a)}${dot(b)}`;
 },
 led({legs,colour}){
  const a=at(legs.long),b=at(legs.short),x=(a.x+b.x)/2,y=a.y;
  return `<circle class="glow" cx="${x}" cy="${y}" r="34" fill="${colour}" opacity="0"/><circle class="lit" cx="${x}" cy="${y}" r="17" fill="${colour}" fill-opacity=".55" stroke="${colour}" stroke-width="2.5"/>${text(a.x,y+5,'+','fill:#fff;font-weight:700;font-size:16px')}${text(b.x,y+5,'−','fill:#fff;font-weight:700;font-size:16px')}`;
 },
 chip({legs,name,col,pins}){
  const w=pins/2*P,x=X+col*P-P/2;
  return `${Object.values(legs).map(h=>{const p=at(h);return `<rect x="${p.x-5}" y="${p.y-6}" width="10" height="12" fill="#c8d3da"/>`}).join('')}<rect class="lit" x="${x}" y="${ROW.f+7}" width="${w}" height="${ROW.e-ROW.f-14}" rx="4" fill="#1a222d" stroke="#9cb4c6" stroke-width="2"/><path d="M${x} ${ROW.f+17}a7 7 0 0 1 0 14" fill="#05070d" stroke="#9cb4c6" stroke-width="2"/>${text(x+w*.68,(ROW.e+ROW.f)/2+6,name,'fill:#eaf6ff;font-weight:700;font-size:16px')}`;
 }};
const pinNumbers=p=>p.kind!=='chip'?'':Object.entries(p.legs).map(([n,h])=>{const q=at(h),low=q.row==='e';return `<g><circle cx="${q.x}" cy="${q.y+(low?1:-1)}" r="8.5" fill="#05070d" stroke="#8dd4ff"/>${text(q.x,q.y+(low?5.5:3.5),n,'fill:#8dd4ff;font-weight:700;font-size:12px')}</g>`}).join('');
/** `now` is the step being built, or c.steps.length for all of it. `glow` lights parts by id, `extra` adds the ones an experiment asks for, and `values` relabels them. */
function svg(c,{now=c.steps.length,glow,extra,values={}}={}){
 const board=X+(c.columns+1)*P+8,W=board+(c.side||0),line=(row,colour)=>`<path d="M${X+P-8} ${ROW[row]+(row[0]==='+'?-13:13)}H${board-16}" stroke="${colour}" stroke-width="2" opacity=".7"/>`;
 let holes='';
 for(let n=1;n<=c.columns;n++)for(const row in ROW)holes+=`<rect x="${X+n*P-3.5}" y="${ROW[row]-3.5}" width="7" height="7" rx="1.5"/>`;
 const cols=[...Array(c.columns)].map((_,i)=>i+1).filter(n=>n===1||n%5===0),num=y=>cols.map(n=>text(X+n*P,y,n,'fill:#9db2c0;font-size:13px;stroke:#0d141d;stroke-width:5px;paint-order:stroke')).join('');
 const state=({p,i})=>glow?(glow.includes(p.id)?'now':'in'):i<now?'in':i===now?'now':'later';
 const all=c.steps.map((s,i)=>s.add.map(p=>({p:legs(p),i}))).flat().concat(extra?c.extra.board.map(p=>({p,i:-1})):[]).map(o=>o.p.id in values?{...o,p:{...o.p,value:o.p.kind==='cap'?capCode(values[o.p.id]):values[o.p.id]}}:o),order=['box','can','chip','button','wire','resistor','diode','cap','led'];
 all.sort((a,b)=>order.indexOf(a.p.kind)-order.indexOf(b.p.kind)||(state(b)<state(a)?-1:1));
 return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${c.alt}"><rect x="2" y="2" width="${W-4}" height="${H-4}" rx="10" fill="#0d141d" stroke="#2b3c4e"/><rect x="${X+P-14}" y="210" width="${board-X-P}" height="16" fill="#070b11"/><g fill="#2c3d4f">${holes}</g>${line('+t','#ff6b6b')}${line('-t','#6fa8ff')}${line('+b','#ff6b6b')}${line('-b','#6fa8ff')}${[...'abcdefghij'].map(r=>text(X-4,ROW[r]+4.5,r,'fill:#8fa6b7;font-size:13px')).join('')}<g>${['t','b'].map(s=>text(X-4,ROW['+'+s]+6,'+','fill:#ff6b6b;font-weight:700;font-size:18px')+text(X-4,ROW['-'+s]+6,'−','fill:#6fa8ff;font-weight:700;font-size:18px')).join('')}</g>${all.map(o=>`<g class="bit ${state(o)}"${o.p.id?` data-id="${o.p.id}"`:''}>${draw[o.p.kind](o.p)}</g>`).join('')}${all.map(o=>`<g class="bit ${state(o)}">${pinNumbers(o.p)}</g>`).join('')}${num(ROW.j-19)}${num(ROW.a+24)}</svg>`;
}
/* The schematic. Points are 'x,y'. Lines only join where they share a point, so two that merely cross don't touch. */
const xy=k=>k.split(',').map(Number);
const symbols=c=>c.schematic.flatMap(o=>o.kind==='line'?[]:[o]);
/** Which points of the schematic are joined. '+' and '-' stand for the two supply lines. */
const linked=c=>{
 const up={},find=k=>up[k]===undefined||up[k]===k?k:find(up[k]);
 for(const o of c.schematic)if(o.kind==='line'){for(const k of o.points)up[find(k)]=find(o.points[0]);if(o.rail)up[find(o.rail)]=find(o.points[0])}
 return (a,b)=>find(a)===find(b);
};
const LINE='stroke="#b9c6cf" stroke-width="2.5" fill="none" stroke-linecap="round" stroke-linejoin="round"',BIG='fill:#eaf6ff;font-weight:600;font-size:16px',SMALL='fill:#9db2c0;font-size:14px';
const symbol={
 line:o=>`<path class="lit" d="M${o.points.join('L')}" ${LINE}/>`,
 resistor(o){const [x,y]=xy(o.legs.a),[,z]=xy(o.legs.b),m=(y+z)/2;return `<path d="M${x} ${y}V${m-27}M${x} ${m+27}V${z}" ${LINE}/><rect class="lit" x="${x-11}" y="${m-27}" width="22" height="54" fill="#0d141d" stroke="#8dd4ff" stroke-width="2.5"/>${text(x+(o.side||1)*40,m+5,o.value,BIG)}`},
 cap(o){const [x,y]=xy(o.legs.a),[,z]=xy(o.legs.b),m=(y+z)/2;return `<path d="M${x} ${y}V${m-6}M${x} ${m+6}V${z}" ${LINE}/><path class="lit" d="M${x-15} ${m-6}h30M${x-15} ${m+6}h30" stroke="#ffb45e" stroke-width="4"/>${text(x+(o.side||1)*39,m+24,o.value,SMALL)}`},
 can(o){const [x,y]=xy(o.legs.plus),[,z]=xy(o.legs.minus),m=(y+z)/2;return `<path d="M${x} ${y}V${m-7}M${x} ${m+7}V${z}" ${LINE}/><path class="lit" d="M${x-20} ${m-7}h40M${x-20} ${m+7}h40" stroke="#ffb45e" stroke-width="5"/>${text(x-34,m-10,'+','fill:#ffb45e;font-weight:700;font-size:20px')}${text(x-62,m+34,o.value,BIG)}`},
 led(o){const [x,y]=xy(o.legs.long),[,z]=xy(o.legs.short),m=(y+z)/2;return `<path d="M${x} ${y}V${m-13}M${x} ${m+13}V${z}" ${LINE}/><circle class="glow" cx="${x}" cy="${m}" r="36" fill="${o.colour}" opacity="0"/><path class="lit" d="M${x-15} ${m-13}h30L${x} ${m+13}ZM${x-15} ${m+13}h30" fill="${o.colour}" fill-opacity=".45" stroke="${o.colour}" stroke-width="2.5" stroke-linejoin="round"/><path d="M${x+22} ${m-4}l13 -10m-7 1l7 -1l-1 7M${x+24} ${m+8}l13 -10m-7 1l7 -1l-1 7" stroke="${o.colour}" stroke-width="2" fill="none"/>${text(x-34,m+5,'LED',BIG)}`},
 diode(o){const [x,y]=xy(o.legs.anode),[,z]=xy(o.legs.cathode),m=(y+z)/2,d=z>y?1:-1;return `<path d="M${x} ${y}V${m-13*d}M${x} ${m+13*d}V${z}" ${LINE}/><path class="lit" d="M${x-15} ${m-13*d}h30L${x} ${m+13*d}ZM${x-15} ${m+13*d}h30" fill="#8dd4ff" fill-opacity=".25" stroke="#8dd4ff" stroke-width="2.5" stroke-linejoin="round"/>${text(x+(o.side||1)*24,m+5,o.value||'',BIG+`;text-anchor:${o.side<0?'end':'start'}`)}`},
 button(o){const [x,y]=xy(o.legs.a),[,z]=xy(o.legs.b),m=(y+z)/2;return `<path d="M${x} ${y}V${m-16}M${x} ${m+16}V${z}" ${LINE}/><path class="lit" d="M${x-12} ${m-16}V${m+16}M${x-12} ${m}h-14M${x-26} ${m-9}v18" stroke="#e9b44c" stroke-width="3" fill="none"/><circle cx="${x}" cy="${m-16}" r="4" fill="#d5e2ea"/><circle cx="${x}" cy="${m+16}" r="4" fill="#d5e2ea"/>${text(x+(o.side||1)*46,m+5,o.value||'button',BIG)}`},
 // An off-board box: like a chip, but its terminals have names and no numbers.
 box(o){return symbol.chip({...o,nameAt:o.nameAt??o.box[3]/2+7,names:Object.fromEntries(Object.keys(o.legs).map(k=>[k,k])),plain:true})},
 chip(o){
  const [x,y,w,h]=o.box;
  return `<rect class="lit" x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="#141c27" stroke="#9cb4c6" stroke-width="2.5"/>${text(x+w/2+(o.nameX||0),y+o.nameAt,o.name,'fill:#eaf6ff;font-weight:700;font-size:24px')}${Object.entries(o.legs).map(([n,k])=>{
   const [a,b]=xy(k),side=a===x?'left':a===x+w?'right':b===y?'top':'low',anchor=side==='left'?'text-anchor:start':side==='right'?'text-anchor:end':'',num='fill:#8dd4ff;font-weight:700;font-size:15px',n1=o.plain?'':n;
   return side==='left'||side==='right'?text(a+(side==='left'?9:-9),b+5,o.names[n]||'',SMALL+';'+anchor)+text(a+(side==='left'?-13:13),b-7,n1,num):text(a,b+(side==='top'?20:-10),o.names[n]||'',SMALL)+text(a+12,b+(side==='top'?-9:18),n1,num);
  }).join('')}`;
 }};
// A current, drawn over the wires it uses, with an arrow half way along each longer stretch.
const FLOW={big:'#ffd257',tiny:'#c9a6ff',none:'#9db2c0'};
function flow({path,kind}){
 if(!path)return '';
 const pts=path.map(xy),wide=kind==='big'?5:3,arrows=pts.slice(1).map(([x,y],i)=>{
  const [a,b]=pts[i],dx=Math.sign(x-a),dy=Math.sign(y-b);
  if(Math.abs(x-a)+Math.abs(y-b)<44)return '';
  const mx=(x+a)/2+dx*6,my=(y+b)/2+dy*6,w=kind==='big'?9:7;
  return `<path d="M${mx} ${my}L${mx-dx*2*w+dy*w} ${my-dy*2*w+dx*w}L${mx-dx*2*w-dy*w} ${my-dy*2*w-dx*w}Z" fill="${FLOW[kind]}"/>`}).join('');
 return `<path class="flow" d="M${path.join('L')}" fill="none" stroke="${FLOW[kind]}" stroke-width="${wide}" stroke-linejoin="round" stroke-dasharray="9 7"/>${arrows}`;
}
function schematic(c,{now=c.steps.length,glow,extra,values={},bare,flows=[],over=''}={}){
 const [W,H]=c.size,all=(extra?c.schematic.concat(c.extra.schematic):c.schematic).map(o=>o.id in values?{...o,value:values[o.id]}:bare&&o.kind==='chip'?{...o,names:{},nameX:14}:o),state=o=>glow?(glow.includes(o.id)?'now':'in'):o.step<now?'in':o.step===now?'now':'later';
 // A dot marks every point where three or more ends meet, once they are all in place.
 const ends={};
 for(const o of all){
  if(o.kind==='line')o.points.forEach((k,i)=>{(ends[k]??=[]).push(o);if(i&&i<o.points.length-1)ends[k].push(o)});
  else for(const k of Object.values(o.legs))(ends[k]??=[]).push(o);
 }
 const dots=Object.entries(ends).filter(([,on])=>on.filter(o=>state(o)!=='later').length>2).map(([k])=>{const [x,y]=xy(k);return `<circle cx="${x}" cy="${y}" r="5" fill="#d5e2ea"/>`}).join('');
 return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Schematic. ${c.alt}"><rect x="2" y="2" width="${W-4}" height="${H-4}" rx="10" fill="#0d141d" stroke="#2b3c4e"/>${all.map(o=>`<g class="bit ${state(o)}"${o.id?` data-id="${o.id}"`:''}>${symbol[o.kind](o)}</g>`).join('')}${dots}${c.notes.filter(n=>!bare||n[3]==='big').map(([x,y,s,style])=>text(x,y,s,style==='big'?BIG:SMALL)).join('')}${flows.map(flow).join('')}${flows.map(f=>f.label?`<g>${text(f.at[0],f.at[1],f.label,`fill:${FLOW[f.kind]};font-weight:700;font-size:20px;paint-order:stroke;stroke:#0d141d;stroke-width:6px`)}</g>`:'').join('')}${over}</svg>`;
}
/** The chip on its own, seen from above, with every pin numbered and named. Pins count down the left, then up the right. */
function fromAbove(c,chosen){
 const half=c.pins.length/2,top=95,gap=330/(half-1);
 const pins=c.pins.map((p,i)=>{
  const left=i<half,y=top+gap*(left?i:c.pins.length-1-i),x=left?225:445,out=left?-1:1,on=i===chosen,anchor=`text-anchor:${left?'end':'start'}`;
  return `<g data-pin="${i+1}" class="bit ${on?'now':'in'}" style="cursor:pointer"><rect x="${left?8:412}" y="${y-38}" width="250" height="76" rx="8" fill="${on?'#143049':'#0d141d'}" fill-opacity="${on?.75:0}"/><rect class="lit" x="${left?x-6:x-30}" y="${y-13}" width="36" height="26" rx="3" fill="${on?'#8dd4ff':'#9fb0bd'}"/>${text(x+out*22,y-3,p.name,`${anchor};font-weight:700;font-size:23px;fill:${on?'#fff':'#eaf6ff'}`)}${text(x+out*22,y+21,p.job,`${anchor};font-size:18px;fill:${on?'#cfeaff':'#9db2c0'}`)}</g>`;
 });
 return `<svg viewBox="0 0 670 520" role="img" aria-label="The ${c.chip} seen from above, notch at the top. ${c.pins.map((p,i)=>`Pin ${i+1} ${p.name}`).join(', ')}."><rect x="2" y="2" width="666" height="516" rx="10" fill="#0d141d" stroke="#2b3c4e"/>${pins.join('')}<path d="M255 40H315A20 20 0 0 0 355 40H415V480H255Z" fill="#1a2430" stroke="#9cb4c6" stroke-width="2.5" pointer-events="none"/><circle cx="277" cy="62" r="6" fill="#9cb4c6"/>${c.pins.map((_,i)=>{const left=i<half;return text(left?277:393,top+gap*(left?i:c.pins.length-1-i)+8,i+1,`font-weight:700;font-size:23px;pointer-events:none;fill:${i===chosen?'#fff':'#8dd4ff'}`)}).join('')}${text(335,268,c.chip,'font-weight:700;font-size:34px;fill:#eaf6ff')}</svg>`;
}
const css=`
#facts{display:grid;grid-template-columns:1fr 1fr;gap:6px 18px;padding:10px 0;border-block:1px solid var(--line);color:#9db2c0}#facts b{font-family:var(--mono);color:#edf7ff}
.links{display:flex;flex-wrap:wrap;gap:6px 22px}#sums .links{margin-top:12px}.line sup,#says sup{font-size:.78em;line-height:0}
.facts{margin:0;display:grid;gap:3px}.facts dt{color:#8dd4ff;font-weight:600;font-size:14px}.facts dd{margin:0 0 8px;line-height:1.5}
/* One screen: the page never scrolls. The board keeps its place and the tabs change what is beside it. */
body.fit{height:100dvh;display:flex;flex-direction:column;overflow:hidden}body.fit>header{display:none}body.fit>main{flex:1;min-height:0;width:100%;max-width:1500px;padding:14px clamp(14px,3vw,40px) 16px;display:grid;grid-template-rows:auto auto minmax(0,1fr);gap:10px}
.top{display:flex;flex-wrap:wrap;align-items:baseline;gap:2px 18px}.top h1{font-size:28px;margin:0}.top p{margin:0;flex:1 1 200px;max-width:none}.top a{font-size:14px}.views{display:flex;align-self:center;border:1px solid #304154;border-radius:7px;overflow:hidden}.views button{border:0;border-radius:0;background:none;padding:7px 13px;font-size:14px;color:#9db2c0}.views [aria-pressed=true]{background:#143049;color:#edf7ff}.views.off{visibility:hidden}
[role=tablist]{display:flex;gap:4px;border-bottom:1px solid var(--line)}[role=tab]{background:none;border:0;border-bottom:2px solid transparent;border-radius:0;padding:9px 16px;font-size:15px;color:#9db2c0;margin-bottom:-1px}[role=tab]:hover{color:#edf7ff}[role=tab][aria-selected=true]{color:#edf7ff;border-color:var(--blue)}
.deck{display:grid;grid-template-columns:minmax(0,1.35fr) minmax(300px,1fr);gap:clamp(18px,2.5vw,40px);min-height:0}
#picture{min-height:0;display:flex;align-items:center}#picture svg{width:100%;height:100%;max-height:100%}#picture svg text{font-family:Inter,"Segoe UI",sans-serif}
#panel{min-height:0;overflow:auto;display:flex;flex-direction:column;gap:12px;padding:4px 2px 2px}#panel p{margin:0}#panel h2{font-size:22px;margin:0}#panel:focus-visible{outline-offset:-2px}
.step{font-size:19px;line-height:1.55;color:#dbe7ee}.step code{font:600 17px var(--mono);color:#8dd4ff;white-space:nowrap}
.pips{display:flex;flex-wrap:wrap;gap:6px}.pips button{width:32px;height:32px;padding:0;border-radius:50%;font:600 13px var(--mono);color:#9db2c0}.pips .did{background:#143049;border-color:#2f6f9e;color:#cfeaff}.pips [aria-current]{background:var(--blue);border-color:var(--blue);color:#010107}
.go{display:flex;gap:10px;margin-top:6px}.go button{font-size:16px;padding:11px 20px}.go .main{background:var(--blue);border-color:var(--blue);color:#010107;font-weight:600}
.kit{display:flex;flex-wrap:wrap;gap:8px;list-style:none;margin:0;padding:0}.kit li{margin:0;border:1px solid #26384c;border-radius:6px;padding:7px 12px}.kit b{color:#edf7ff}.kit label{cursor:pointer}.kit li:has(:checked){opacity:.55}
.pick{display:grid;gap:8px}.pick button{display:block;width:100%;text-align:left;padding:11px 14px;font-size:15px;line-height:1.45;color:#9db2c0}.pick b{display:block;color:#edf7ff}.pick .answer{display:flex;justify-content:space-between;gap:12px}.answer span+span{font-family:var(--mono);color:#8dd4ff;white-space:nowrap}.line{display:block;margin-top:4px}.pick [aria-pressed=true]{border-color:var(--blue);background:#0c1927;color:#dbe7ee}
#panel th,#panel td{padding:7px 8px}#panel ol{margin:0}#panel output{margin:0}
.bit.later{opacity:.13}.bit.now .lit{filter:drop-shadow(0 0 5px #8dd4ff) drop-shadow(0 0 9px #49ace9)}
.on .glow{opacity:.45}.blink .glow{animation:blink var(--beat) steps(1) infinite}@keyframes blink{0%{opacity:.45}50%{opacity:0}}.flow{animation:flow .7s linear infinite}@keyframes flow{to{stroke-dashoffset:-16}}@media(prefers-reduced-motion:reduce){.flow{animation:none}.blink .glow{animation:none;opacity:.45}}
@media(max-width:860px){.deck{grid-template-columns:minmax(0,1fr);grid-template-rows:auto minmax(0,1fr);gap:10px}#picture svg{height:auto;max-height:36dvh}body.fit>main{padding:8px 14px 10px;gap:6px}.top h1{font-size:23px}.top{align-items:center;gap:2px 12px}.top p{flex-basis:100%;font-size:14px;order:3}.top a{order:2;margin-left:auto;padding:6px 10px;font-size:18px}.top a span{display:none}.views.off{display:none}.views button{padding:6px 9px;font-size:13px}[role=tab]{flex:1 1 auto;padding:9px 2px;font-size:13.5px}#panel{gap:6px;font-size:14px}.step{font-size:17px}#panel th,#panel td{padding:4px 6px}.dials{display:grid;grid-template-columns:1fr 1fr;gap:14px}.dials:not(:has(:nth-child(2 of .dial))){grid-template-columns:1fr}[role=tablist]{gap:0}#panel .dial{margin:0}.pips{gap:4px}.pips button{width:30px;height:30px}.pick button{padding:8px 12px;font-size:14px}}
/* Too short to share, such as a phone on its side: let it scroll after all. */
@media(max-height:520px){body.fit{height:auto;overflow:auto}.deck{height:auto}#panel{overflow:visible}#picture svg{max-height:80dvh}}`;
const esc=s=>String(s).replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`),marks=s=>s.replace(/\[(.+?)\]/g,'<code>$1</code>');
// Text with ^{…} for a power.
const rich=s=>esc(s).replace(/\^\{(.+?)\}/g,'<sup>$1</sup>');
const rows=list=>list.map(([a,...x])=>`<tr><th scope="row">${esc(a)}</th>${x.map(v=>`<td>${esc(v)}</td>`).join('')}</tr>`).join('');
/** A ring round each hole, with its name in the first clear space beside it. */
const ringed=names=>{
 const spots=names.map(o=>{const [hole,name=hole]=[].concat(o);return {name,...at(hole)}}),taken=spots.map(({x,y})=>[x-11,y-11,x+11,y+11]),clear=b=>taken.every(o=>b[2]<=o[0]||b[0]>=o[2]||b[3]<=o[1]||b[1]>=o[3]);
 return spots.map(({name,x,y})=>{
  const w=name.length*12,box=[[x+9,y-27],[x-9-w,y-27],[x+9,y+10],[x-9-w,y+10],[x+14,y-9],[x-14-w,y-9],[x-w/2,y-46],[x-w/2,y+28]].map(([l,t])=>[l,t,l+w,t+17]),b=box.find(clear)||box[0];
  taken.push(b);
  return `<circle cx="${x}" cy="${y}" r="11" fill="none" stroke="#ffd257" stroke-width="3"/><text x="${(b[0]+b[2])/2}" y="${b[3]-1}" style="text-anchor:middle;fill:#ffd257;font-weight:700;font-size:20px;paint-order:stroke;stroke:#0d141d;stroke-width:6px">${name}</text>`;
 }).join('');
};
/** The finished board with one probe on it. `probe` says which holes the tip and the ground clip join, and where their labels go. */
const probed=c=>{
 const {tip,clip,tag:[tx,ty],clipTag}=c.probe,a=at(tip),b=at(clip),end=X+(c.columns+1)*P+22,[cx,cy]=clipTag||[end,b.y],name=h=>h[0]==='+'?[h,'+ rail']:h[0]==='-'?[h,'− rail']:h;
 const tag=(x,y,w,s,t,colour)=>`<rect x="${x}" y="${y-25}" width="${w}" height="50" rx="8" fill="#0d141d" stroke="${colour}" stroke-width="2.5"/>${text(x+w/2,y-4,s,`fill:${colour};font-weight:700;font-size:17px`)}${text(x+w/2,y+16,t,'fill:#edf7ff;font-size:15px')}`,lead=(x,y,to,colour)=>['#0d141d" stroke-width="9',colour+'" stroke-width="4'].map(s=>`<path d="M${x} ${y}L${to.x} ${to.y}" stroke="${s}" stroke-linecap="round"/>`).join('');
 const wide=Math.max(tx+134,cx+144)+14-(end-14);
 return svg({...c,side:Math.max(c.side||0,wide),alt:`The probe tip joins ${tip} and its ground clip joins ${clip}. ${c.alt}`}).replace(/<\/svg>$/,`${lead(tx+67,ty,a,'#ffd84d')}${lead(cx+72,cy,b,'#dbe7ee')}${tag(tx,ty,134,'Probe tip','channel 1','#ffd84d')}${tag(cx,cy,144,'Ground clip','0 V only','#dbe7ee')}${ringed([name(tip),name(clip)])}</svg>`);
};
/** A scope's settings. Only the time across and how it starts differ from page to page. */
const settings=([across,...start])=>{
 const list=[['Up','1 V a square'],['Across',across+' a square'],['0 V line','1 square from the bottom'],['Coupling','DC'],['Probe','10X, at both ends'],start];
 return frame('Scope settings: '+list.map(o=>o.join(' ')).join(', '),`<rect x="70" y="50" width="530" height="${list.length*62+40}" rx="9" fill="#111923" stroke="#304154" stroke-width="2"/>${list.map(([a,b],i)=>T(100,108+i*62,a,'font-size:21px')+T(270,108+i*62,b,'fill:#edf7ff;font-weight:600;font-size:23px')).join('')}`);
};
/**
 * A scope screen, ten squares across and eight up as on the Siglent, with 0 V one square from the bottom.
 * `trace` gives volts at a time, in `unit`. `ghost` is a dashed one to compare. `notes` are [time, volts, words, anchor],
 * `lines` are cursors, `dots` are times to mark on the trace, and `bars` are [from, to, words] along the bottom.
 */
const screen=({alt,from,across,unit='s',trace,ghost,notes=[],lines=[],dots=[],bars=[]})=>{
 const x=t=>50+(t-from)/across*57,y=v=>412-v*50,grid=Array.from({length:11},(_,i)=>`M${50+i*57} 62V462`).join('')+Array.from({length:9},(_,i)=>`M50 ${62+i*50}H620`).join('');
 const run=(f,o)=>`<path d="M${Array.from({length:1141},(_,i)=>{const t=from+i/114*across;return `${x(t).toFixed(1)} ${y(f(t)).toFixed(1)}`}).join('L')}" fill="none" stroke-linejoin="round" clip-path="url(#glass)" ${o}/>`;
 return frame(alt,`<clipPath id="glass"><rect x="50" y="62" width="570" height="400"/></clipPath><rect x="50" y="62" width="570" height="400" fill="#05070b"/><path d="${grid}" stroke="#26343f" stroke-width="1.5"/><path d="M50 412H620" stroke="#5d7182" stroke-width="1.5"/>${T(42,417,'0 V','text-anchor:end;font-size:15px')}${T(42,167,'5 V','text-anchor:end;font-size:15px')}${bars.map(([a,b,s],i)=>`<rect x="${x(a)}" y="${417+i*22}" width="${x(b)-x(a)}" height="19" rx="4" fill="#24506f"/>${T((x(a)+x(b))/2,432+i*22,s,'text-anchor:middle;fill:#edf7ff;font-size:15px')}`).join('')}${lines.map(t=>`<path d="M${x(t)} 62V412" stroke="#fff" stroke-width="1.5" stroke-dasharray="5 5"/>`).join('')}${ghost?run(ghost,'stroke="#8dd4ff" stroke-width="2.5" stroke-dasharray="8 7"'):''}${run(trace,'stroke="#ffd84d" stroke-width="3.5"')}${dots.map(t=>`<circle cx="${x(t)}" cy="${y(trace(t))}" r="7" fill="#fff"/>`).join('')}${notes.map(([t,v,s,anchor='start'])=>T(x(t),y(v),s,`fill:#fff;font-weight:600;font-size:19px;paint-order:stroke;stroke:#05070b;stroke-width:7px;text-anchor:${anchor}`)).join('')}${T(50,46,'Channel 1','fill:#ffd84d;font-weight:600;font-size:18px')}${T(335,494,`1 V a square up, ${across} ${unit} a square across`,'text-anchor:middle;fill:#dbe7ee;font-size:18px')}`);
};
/** A whole part page on one screen. `s` is the part from sensors.js; its circuit is in circuits.js. */
function partPage(main,s){
 const c=circuits[s.id],key='ink.build.'+s.id+'.v2',last=c.steps.length+1;
 // 0 is the parts list, then the steps, then finished.
 let at=0,how=0,look=0,fault=0,round=24,state=0,change=0,sum=0,lines=0,set={},made={},square=0,why='',view='Breadboard',current,pin=0;
 try{at=Math.min(last,Math.max(0,+localStorage.getItem(key)||0));if(localStorage.getItem('ink.build.view')==='Schematic')view='Schematic'}catch{}
 if(!document.getElementById('benchCss'))document.head.append(Object.assign(document.createElement('style'),{id:'benchCss',textContent:css}));
 document.body.classList.add('fit');
 // One tab holds the example circuit, seen three ways: on the breadboard, as a schematic, and with its currents.
 const [backTo,backName]=c.back||['index.html#components','All components'],flows=!!(c.currents||c.pages?.Current),tabs=(c.tabs||['Basics','Pins','How','Waveform','Speed','Build','Change','Limits']).filter(t=>t!=='Current').map(t=>t==='Build'&&!c.project?'Example':t),step={},given={};
 main.innerHTML=`<div class="top"><h1>${esc(c.name||s.name)}</h1><p>${esc(c.lead||s.lead)}</p><div class="views" role="group" aria-label="Drawing"><button>Breadboard</button><button>Schematic</button>${flows?'<button>Currents</button>':''}${c.probe?'<button>Scope</button>':''}</div><a href="${backTo}" aria-label="${backName}">← <span>${backName}</span></a></div>
<div role="tablist" aria-label="${esc(s.name)}">${tabs.map(t=>`<button role="tab" id="tab${t}" aria-controls="panel">${t}</button>`).join('')}</div>
<div class="deck"><div id="picture"></div><div role="tabpanel" id="panel" tabindex="0"></div></div>`;
 const picture=main.querySelector('#picture'),panel=main.querySelector('#panel'),tab=[...main.querySelectorAll('[role=tab]')],views=main.querySelector('.views');
 // A wide drawing sits level with the text beside it, not half way down.
 const top=()=>picture.firstElementChild?.setAttribute('preserveAspectRatio','xMidYMin meet');
 const inside={Current:'Currents',Probe:'Scope'}; // The Example tab's other views.
 const mark=()=>{const on=inside[current]||view;views.classList.remove('off');for(const b of views.children){b.setAttribute('aria-pressed',b.textContent===on);b.hidden=Object.values(inside).includes(b.textContent)&&current!=='Build'&&!inside[current]}};
 const board=(options,light,beat=c.beat)=>{picture.innerHTML=(view==='Schematic'?schematic:svg)(c,options);mark();picture.className=light||'';picture.style.setProperty('--beat',beat+'s');top()};
 const save=()=>{try{localStorage.setItem(key,at)}catch{}};
 const pick=(list,chosen)=>`<div class="pick">${list.map(([a,b],i)=>`<button data-pick="${i}" aria-pressed="${i===chosen}"><b>${esc(a)}</b>${esc(b)}</button>`).join('')}</div>`;
 const links=()=>c.links?`<p class="links">${c.links.map(([to,name])=>`<a href="${to}">${esc(name)}</a>`).join('')}</p>`:'';
 // A list where only the chosen one is written out.
 const fold=(list,chosen)=>`<div class="pick">${list.map((o,i)=>`<button data-pick="${i}" aria-pressed="${i===chosen}"><b class="answer"><span>${i+1} · ${esc(o.title)}</span><span>${esc(o.answer||'')}</span></b>${i===chosen?o.lines.map(l=>`<span class="line">${rich(l)}</span>`).join(''):''}</button>`).join('')}</div>`;
 const dials=list=>`<div class="dials">${list.map(o=>`<label class="dial">${esc(o.name)} · <b id="${o.id}Now"></b><input id="${o.id}" type="range" min="${o.min}" max="${o.max}" step="${o.step}"></label>`).join('')}</div>`;
 const turn=(list,values,then)=>{for(const o of list){const input=panel.querySelector('#'+o.id),word=()=>{panel.querySelector(`#${o.id}Now`).textContent=o.show(values[o.id])};input.value=values[o.id];word();input.oninput=()=>{values[o.id]=+input.value;word();then(o)}}};
 // A picture of its own, in place of the breadboard or schematic.
 const only=(drawing,light='')=>{if(inside[current])mark();else views.classList.add('off');picture.className=light;picture.innerHTML=drawing;top()};
 const show={
  Build(){
   const n=c.steps.length,step=c.steps[at-1];
   board({now:at===0?-1:at===last?n:at-1},at===last?c.light||'blink':'');
   // Each hole the step names gets a ring and its name on the board.
   const holes=step?[...new Set([...step.text.matchAll(/\[([a-j]\d+)\]/g)].map(m=>m[1]))]:[];
   if(view!=='Schematic')picture.querySelector('svg').insertAdjacentHTML('beforeend',ringed(holes));
   const pips=`<div class="pips">${c.steps.map((_,i)=>`<button data-at="${i+1}" aria-label="Step ${i+1}" class="${i+1<at?'did':''}"${i+1===at?' aria-current="step"':''}>${i+1}</button>`).join('')}</div>`;
   panel.innerHTML=at===0?`<h2>${esc(c.title)}</h2>${c.project?`<p>${c.steps.length} short steps, with the supply off until it says so. Test each part before you add the next.</p>`:`<p>Get these out first.</p><ul class="kit">${c.kit.map(([q,x])=>`<li><b>${q}</b> ${esc(x)}</li>`).join('')}</ul>`}<div class="go"><button class="main" data-at="1">Got them</button></div>`
    :at===last?`${pips}<h2>${esc(c.done)}</h2><p>${esc(c.wrong)}</p><div class="go">${flows?'<button class="main" data-tab="Current">See the currents</button>':`<button class="main" data-tab="${c.after[0]}">${esc(c.after[1])}</button>`}<button data-at="0">Start again</button></div>${links()}`
    :`${pips}<span class="tag">Step ${at} of ${n}</span><p class="step">${marks(step.text)}</p>${holes.length?`<p><small>${holes[0]} means row ${holes[0][0]}, column ${holes[0].slice(1)}.</small></p>`:''}<div class="go"><button data-at="${at-1}">Back</button><button class="main" data-at="${at+1}">${at===n?'Switched on':'Next'}</button></div>`;
  },
  How(){
   const {steps,picture:draw}=c.inside,last=how===steps.length-1;
   panel.innerHTML=fold(steps,how)+(last?`<label class="dial">Slide it round one blink<input id="round" type="range" min="0" max="100" step="2" value="${round}"></label><p id="says" aria-live="polite"></p>`:'');
   const go=()=>{const now=draw(steps[how].part,last?round:24);only(now.svg);if(last)panel.querySelector('#says').textContent=now.says};
   if(last)panel.querySelector('#round').oninput=e=>{round=+e.target.value;go()};
   go();
  },
  Current(){
   const now=c.currents[state];
   only(schematic({...c,alt:now.alt},{glow:[],bare:true,flows:now.flows}),now.light);
   panel.innerHTML=`${fold(c.currents,state)}<p><small>${esc(c.currentNote)}</small></p>`;
  },
  // Where the scope goes on the example, and what it shows.
  Probe(){
   only(look===0?probed(c):look===1?settings(c.probe.settings):screen(c.probe.screens[look-2]));
   panel.innerHTML=`${fold(c.probe.steps,look)}<p><small>${esc(c.probe.note)}</small></p>`;
  },
  Waveform(){
   const {sliders,read,graph}=c.wave;
   for(const o of sliders)made[o.id]??=o.value;
   const draw=()=>{const now=read(made,square);square=now.square;only(graph(now));panel.querySelector('#facts').innerHTML=now.facts.map(([a,b])=>`<span>${esc(a)} <b>${esc(b)}</b></span>`).join('');panel.querySelector('#why').textContent=why||c.wave.start};
   panel.innerHTML=`${dials(sliders)}<div id="facts"></div><p id="why" aria-live="polite"></p><div class="go"><button data-again>Back to the one you built</button></div>${links()}`;
   turn(sliders,made,o=>{why=o.why;draw()});
   panel.querySelector('[data-again]').onclick=e=>{e.stopPropagation();made={};square=0;why='';show.Waveform();panel.querySelector('[data-again]').focus()};
   draw();
  },
  // A project's parts, ticked off as you find them.
  Parts(){
   const kept='ink.parts.'+s.id;
   let got=[];try{got=JSON.parse(localStorage.getItem(kept))||[]}catch{}
   only(svg(c,{glow:[]}));
   const count=()=>{panel.querySelector('#says').textContent=got.length===c.kit.length?'Got everything.':`${got.length} of ${c.kit.length} found.`};
   panel.innerHTML=`<ul class="kit">${c.kit.map(([q,x],i)=>`<li><label><input type="checkbox" value="${esc(x)}"${got.includes(x)?' checked':''}> <b>${q}</b> ${esc(x)}</label></li>`).join('')}</ul><p id="says" aria-live="polite"></p><div class="go"><button class="main" data-tab="Plan">See the plan</button></div>`;
   panel.querySelector('.kit').onchange=()=>{got=[...panel.querySelectorAll('.kit :checked')].map(o=>o.value);try{localStorage.setItem(kept,JSON.stringify(got))}catch{}count()};
   count();
  },
  // What to check, one symptom at a time.
  Fix(){
   board({glow:c.fix[fault].glow},'off');
   panel.innerHTML=`<p>Supply off first. Then check what glows.</p>${fold(c.fix,fault)}`;
  },
  Change(){
   const {extra,values,glow=[],light=c.light||'blink',beat}=c.change[change];
   board({extra,values,glow},light,beat);
   panel.innerHTML=`<p>Supply off first. The glow is what you change.</p>${pick(c.change.map(o=>[o.do,o.see]),change)}`;
  },
  Pins(){
   const {name,what,here,without}=c.pins[pin],n=c.pins.length;
   only((c.pinPicture||fromAbove)(c,pin));
   panel.innerHTML=`<div class="pips">${c.pins.map((_,i)=>`<button data-pick="${i}" aria-label="${c.unnumbered?esc(c.pins[i].name):`Pin ${i+1}`}"${i===pin?' aria-current="step"':''}>${i+1}</button>`).join('')}</div><h2>${c.unnumbered?'':`Pin ${pin+1}: `}${esc(name)}</h2><p class="step">${esc(what)}</p><dl class="facts"><dt>Connect it to</dt><dd>${esc(here)}</dd><dt>Get it wrong</dt><dd>${esc(without)}</dd></dl><div class="go">${pin?`<button data-pick="${pin-1}">Back</button>`:''}${pin<n-1?`<button class="main" data-pick="${pin+1}">Next</button>`:'<button class="main" data-tab="Build">Build it</button>'}</div>`;
  },
  Speed(){
   const {sliders}=c.speed;
   for(const o of sliders)set[o.id]??=o.value;
   panel.innerHTML=`${dials(sliders)}<div id="sums"></div>`;
   turn(sliders,set,speed);
   speed();
  },
  // The whole sketch, with the lines that matter lit. Up to 21 lines of 62 characters fit.
  Code(){
   const {text:code,steps}=c.code,{from,to}=steps[lines],all=code.split('\n');
   only(`<svg viewBox="0 0 670 520" role="img" aria-label="The sketch, ${all.length} lines. Lines ${from} to ${to} are lit."><rect x="2" y="2" width="666" height="516" rx="10" fill="#0d141d" stroke="#2b3c4e"/><rect x="10" y="${14+(from-1)*23.5}" width="650" height="${(to-from+1)*23.5}" rx="5" fill="#143049"/>${all.map((l,i)=>`<text x="22" y="${31+i*23.5}" xml:space="preserve" style="font:16px Consolas,monospace;white-space:pre;fill:${i+1>=from&&i+1<=to?'#fff':'#8fa6b7'}">${esc(l)}</text>`).join('')}</svg>`);
   panel.innerHTML=`${fold(steps,lines)}<div class="go"><button data-copy>Copy the sketch</button></div>`;
   panel.querySelector('[data-copy]').onclick=async e=>{e.stopPropagation();const b=e.target;try{await navigator.clipboard.writeText(code);b.textContent='Copied'}catch{b.textContent='Couldn’t copy'}};
  },
  Limits(){
   if(c.pins)only((c.pinPicture||fromAbove)(c,-1));else board({glow:[]});
   panel.innerHTML=`<table><tbody>${rows(c.specs||s.specs)}</tbody></table><p><small>From the makers’ datasheets, not measured on this one.</small></p>${links()}`;
  }};
 // A tab that is only a list of steps beside a picture, with a slider or two under them.
 for(const [name,page] of Object.entries(c.pages||{}))show[name]=()=>{
  const i=step[name]??=0,now=page.steps[i],list=now.sliders||page.sliders||[],all=[...page.sliders||[],...page.steps.flatMap(o=>o.sliders||[])];
  for(const o of all)given[o.id]??=o.value;
  panel.innerHTML=`${fold(page.steps,i)}${list.length?dials(list):''}<p id="says" aria-live="polite"></p>${now.link?`<p class="links"><a href="${now.link[0]}">${esc(now.link[1])}</a></p>`:''}${c.linksOn===name?links():''}`;
  // Results the reader records, one press each.
  if(now.tally){
   const kept='ink.rolls.'+s.id;
   try{given.rolls=JSON.parse(localStorage.getItem(kept))||[]}catch{given.rolls=[]}
   panel.insertAdjacentHTML('beforeend',`<div class="go">${[1,2,3,4,5,6].map(n=>`<button data-roll="${n}">${n}</button>`).join('')}<button data-roll="0">Undo</button></div>`);
   panel.querySelectorAll('[data-roll]').forEach(b=>b.onclick=e=>{e.stopPropagation();if(+b.dataset.roll)given.rolls.push(+b.dataset.roll);else given.rolls.pop();try{localStorage.setItem(kept,JSON.stringify(given.rolls))}catch{}go()});
  }
  const go=()=>{const {svg:drawing,says=''}=page.picture(i,given);only(drawing);panel.querySelector('#says').innerHTML=rich(says)};
  if(list.length)turn(list,given,go);
  go();
 };
 views.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.textContent==='Currents')return open('Current');if(b.textContent==='Scope')return open('Probe');view=b.textContent;try{localStorage.setItem('ink.build.view',view)}catch{}if(inside[current])open('Build');else show[current]()};
 // Only the chosen step is written out, so the sliders and all the answers stay on the screen.
 const speed=()=>{
  const {values,steps,graph}=c.speed,now=steps(set),{glow,light}=now[sum];
  if(glow)board({glow,values:values(set)},light);
  else only(graph(set));
  panel.querySelector('#sums').innerHTML=fold(now,sum)+(sum===0?links():'');
 };
 const open=to=>{current=to==='Example'?'Build':to;const name=current==='Build'||inside[current]?c.project?'Build':'Example':current;history.replaceState({tab:current},'');tab.forEach((t,i)=>{const on=tabs[i]===name;t.setAttribute('aria-selected',on);t.tabIndex=on?0:-1;if(on)panel.setAttribute('aria-labelledby',t.id)});panel.scrollTop=0;show[current]()};
 // Links from other pages can land on any tab, or on 'Build' or 'Current' inside the example.
 window.openTab=(to,pick)=>{if(!show[to]&&to!=='Example'||to==='Probe'&&!c.probe)return;open(to);panel.querySelector(`[data-pick="${pick}"]`)?.click()};
 tab.forEach((t,i)=>{
  t.onclick=()=>open(tabs[i]);
  t.onkeydown=e=>{const to={ArrowRight:i+1,ArrowLeft:i-1,Home:0,End:tabs.length-1}[e.key];if(to===undefined)return;e.preventDefault();const n=(to+tabs.length)%tabs.length;tab[n].focus();open(tabs[n])};
 });
 panel.onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.tab){open(b.dataset.tab);tab.find(t=>t.tabIndex===0).focus();return}
  if(b.dataset.at){at=+b.dataset.at;save();show.Build();(panel.querySelector('.go .main')||panel).focus();return}
  const i=+b.dataset.pick;
  if(c.pages?.[current]){step[current]=i;Object.assign(given,c.pages[current].steps[i].set);show[current]();panel.querySelector(`[data-pick="${i}"]`).focus();return}
  if(current==='Pins'){pin=i;show.Pins();(panel.querySelector('.go .main')||panel).focus();return}
  if(current==='Fix'){fault=i;show.Fix()}else if(current==='How'){how=i;show.How()}else if(current==='Current'){state=i;show.Current()}else if(current==='Probe'){look=i;show.Probe()}else if(current==='Speed'){sum=i;speed()}else if(current==='Code'){lines=i;show.Code()}else{change=i;show.Change()}
  panel.querySelector(`[data-pick="${i}"]`).focus();
 };
 picture.onclick=e=>{const p=e.target.closest('[data-pin]');if(p){pin=p.dataset.pin-1;open('Pins')}};
 // Coming back from a link, you land on the tab you left.
 const was=performance.getEntriesByType('navigation')[0]?.type==='back_forward'&&history.state?.tab;
 open(tabs.includes(was)||was==='Build'||was==='Current'||was==='Probe'&&c.probe?was:tabs[0]);
}
// What a part's own file needs to draw with. `draw` and `symbol` take new kinds of part.
const T=(x,y,s,o='')=>`<text x="${x}" y="${y}" style="fill:#9db2c0;font-size:16px;${o}">${s}</text>`;
const frame=(alt,inside)=>`<svg viewBox="0 0 670 520" role="img" aria-label="${alt}"><rect x="2" y="2" width="666" height="516" rx="10" fill="#0d141d" stroke="#2b3c4e"/>${inside}</svg>`;
const circuits={};
Object.assign(window,{bench:{svg,fromAbove,draw,symbol,at,xy,text,dot,T,frame},circuits,schematic,pieces,joined,symbols,linked,partPage});
})();
