// diode: its one-screen page. Shared drawing code is in ../board.js.
// `bench.diodeKit` is also used by led.js, because an LED is a diode too, so its page loads this file as well.
(()=>{
const {svg,at,T,frame}=window.bench;
const GAP='#ffb45e',SPARE='#8dd4ff',YELLOW='#ffd257',WHITE='#edf7ff',PINK='#ff7ad9';
const mid=(x,y,s,o='')=>T(x,y,s,'text-anchor:middle;font-size:18px;'+o),wire=(d,o='')=>`<path d="${d}" fill="none" stroke="#b9c6cf" stroke-width="2.5" stroke-linejoin="round" ${o}/>`;
const arrow=(x,y,dx,dy,colour)=>`<path d="M${x} ${y}l${dx} ${dy}" stroke="${colour}" stroke-width="4"/><path d="M${x+dx+Math.sign(dx)*12} ${y+dy+Math.sign(dy)*12}l${-Math.sign(dx)*16-Math.sign(dy)*8} ${-Math.sign(dy)*16-Math.sign(dx)*8}l${Math.sign(dy)*16} ${Math.sign(dx)*16}Z" fill="${colour}"/>`;
/** Lights every LED in a drawing that is put up without the board's own lighting. */
const lit=(drawing,bright=.45)=>drawing.replace(/(class="glow"[^>]*opacity=)"0"/g,`$1"${bright}"`);
const over=(drawing,extra)=>drawing.replace(/<\/svg>$/,extra+'</svg>');
/** The supply's voltage as a bar, cut up between the parts. */
const share=(list,total)=>{
 let y=450;
 return `${list.map(([name,v,colour])=>{const h=380*v/total;y-=h;return h<1?'':`<rect x="400" y="${y}" width="80" height="${h}" fill="${colour}" stroke="#0d141d" stroke-width="2"/>${T(496,y+h/2+6,`${name} ${v.toFixed(1)} V`,'font-size:19px;font-weight:600;fill:#edf7ff')}`}).join('')}<rect x="400" y="70" width="80" height="380" fill="none" stroke="#9cb4c6" stroke-width="2.5"/>${mid(440,56,total+' V, shared')}`;
};
/** The two halves of the crystal. `strip` is how wide the empty part is, and `way` is which way the battery pushes. */
const junction=({alt,strip=0,way='',apart=0,flash,foot=''})=>{
 const M=335,rows=[150,195,240,285],left=M-apart,right=M+apart,room=205-strip/2;
 const spots=[0,1,2,3].flatMap(c=>rows.map(y=>[24+c*(room-10)/3,y]));
 const gaps=spots.map(([x,y])=>`<circle cx="${left-240+x}" cy="${y}" r="9" fill="none" stroke="${GAP}" stroke-width="3"/>`).join(''),spare=spots.map(([x,y])=>`<circle cx="${right+240-x}" cy="${y}" r="9" fill="${SPARE}"/>`).join('');
 const charge=strip>=40?rows.map(y=>mid(M-strip/4,y+8,'−','fill:#edf7ff;font-weight:700;font-size:24px')+mid(M+strip/4,y+8,'+','fill:#edf7ff;font-weight:700;font-size:24px')).join(''):'';
 const on=way==='push',cell=way?`${wire('M95 220H45V430H318M352 430H625V220H575')}<path d="M318 ${on?402:416}V${on?458:444}M352 ${on?416:402}V${on?444:458}" stroke="#edf7ff" stroke-width="5"/>${mid(296,416,on?'+':'−','fill:#fff;font-weight:700;font-size:24px')}${mid(374,416,on?'−':'+','fill:#fff;font-weight:700;font-size:24px')}`:'';
 const move=way&&(on?arrow(150,342,110,0,GAP)+arrow(520,342,-110,0,SPARE):arrow(260,342,-110,0,GAP)+arrow(410,342,110,0,SPARE));
 const light=flash?`${[[-40,-72],[0,-86],[40,-72]].map(([x,y])=>`<path d="M${M+x*.3} 118L${M+x} ${118+y*.55}" stroke="${flash}" stroke-width="5" stroke-linecap="round"/>`).join('')}<rect x="${M-13}" y="122" width="26" height="196" fill="${flash}" opacity=".75"/>`:'';
 return frame(alt,`<rect x="${left-240}" y="120" width="240" height="200" fill="#2b2118" stroke="${GAP}" stroke-width="2"/><rect x="${right}" y="120" width="240" height="200" fill="#122636" stroke="${SPARE}" stroke-width="2"/>${strip?`<rect x="${M-strip/2}" y="121" width="${strip}" height="198" fill="#0a1017" stroke="#5d7182" stroke-width="2" stroke-dasharray="5 5"/>`:''}${gaps}${spare}${charge}${light}
${mid(left-150,58,'P side','fill:#ffb45e;font-weight:700;font-size:22px')}${mid(left-150,86,'gaps')}${mid(right+150,58,'N side','fill:#8dd4ff;font-weight:700;font-size:22px')}${mid(right+150,86,'spare electrons')}${move||''}${cell}${foot?mid(M,way?496:400,foot,'fill:#edf7ff;font-size:19px'):''}`);
};
/** A graph with volts along the bottom and milliamps up the side. `lines` are lists of [volts, mA, …] drawn inside it. */
const graph=({alt,from=0,to,step,top,rise,name,lines,dots=[]})=>{
 const L=70,W=560,B=430,H=370,X=v=>L+(v-from)/(to-from)*W,Y=i=>B-i/top*H;
 let grid='';
 for(let i=0;i<=top+1e-9;i+=rise)grid+=`<path d="M${L} ${Y(i)}H${L+W}" stroke="#223040" stroke-width="1.5"/>${T(L-10,Y(i)+6,i,'text-anchor:end')}`;
 for(let k=0;from+k*step<=to+1e-9;k++){const v=from+k*step;grid+=`<path d="M${X(v)} ${B}v7" stroke="#5d7182" stroke-width="1.5"/>${mid(X(v),B+27,+v.toFixed(2)+' V','font-size:16px')}`}
 return frame(alt,`<clipPath id="plot"><rect x="${L}" y="${B-H-4}" width="${W}" height="${H+6}"/></clipPath>${grid}${T(L,40,'Current, mA','font-size:18px;fill:#dbe7ee')}${mid(L+W/2,B+60,name,'fill:#dbe7ee')}
${lines.map(([points,colour,dash])=>`<path clip-path="url(#plot)" d="M${points.map(([v,i])=>`${X(v).toFixed(1)} ${Math.max(-900,Y(i)).toFixed(1)}`).join('L')}" fill="none" stroke="${colour}" stroke-width="${dash?3:4}" stroke-linejoin="round"${dash?' stroke-dasharray="8 6"':''}/>`).join('')}
${dots.filter(d=>d[1]<=top).map(([v,i,s,hollow])=>`<circle cx="${X(v)}" cy="${Y(i)}" r="8" fill="${hollow?'#0d141d':'#fff'}" stroke="#fff" stroke-width="3"/>${s?T(X(v)-16,Y(i)-(lines.length>1?24:10),s,'text-anchor:end;fill:#fff;font-weight:700;font-size:19px;paint-order:stroke;stroke:#0d141d;stroke-width:6px'):''}`).join('')}`);
};
/** The voltage where a part and its resistor agree on one current. `volts(mA)` is the part's own curve. */
const settle=(volts,supply,ohms)=>{let lo=0,hi=supply/ohms*1000;for(let n=0;n<60;n++){const i=(lo+hi)/2;if(volts(i)+i*ohms/1000>supply)hi=i;else lo=i}return lo};
/** The warning both pages share: a battery with only the part across it, then the same with a resistor in the loop. */
const loops=(alt,part)=>{
 const one=(x,good)=>`${wire(`M${x} 235V140H${x+(good?70:210)}${good?`M${x+140} 140H${x+210}`:''}M${x+210} 390H${x}V265`)}${part(x+210)}<path d="M${x-24} 235h48M${x-13} 265h26" stroke="#edf7ff" stroke-width="5"/>${mid(x-34,226,'+','fill:#fff;font-weight:700;font-size:24px')}${mid(x-34,288,'−','fill:#fff;font-weight:700;font-size:24px')}${good?`<rect x="${x+70}" y="126" width="70" height="28" fill="#0d141d" stroke="#8dd4ff" stroke-width="3"/>${mid(x+105,112,'resistor','font-size:19px')}`:''}<path d="${good?`M${x+82} 450l16 16l30 -36`:`M${x+88} 432l34 34m0 -34l-34 34`}" fill="none" stroke="${good?'#5fe0a0':'#ff6b6b'}" stroke-width="7" stroke-linecap="round"/>`;
 return frame(alt,`${one(80,false)}${one(400,true)}${mid(185,64,'On its own','fill:#ff8080;font-weight:700;font-size:23px')}${mid(505,64,'With a resistor','fill:#5fe0a0;font-weight:700;font-size:23px')}`);
};
window.bench.diodeKit={loops,junction,share,lit,over,graph,settle,arrow,mid,wire};

// --- An ordinary silicon diode: 2 nA × (e^(volts ÷ 0.04653) − 1). A teaching curve, kept from the first version of this page.
const through=v=>2e-6*Math.expm1(v/.04653),across=mA=>.04653*Math.log1p(mA/2e-6),curve=Array.from({length:161},(_,k)=>[k/200,through(k/200)]);
const line=(step,id,...points)=>({kind:'line',step,id,points}),rail=(sign,...points)=>({kind:'line',step:0,rail:sign,points});
const DIODE='#d98a2b',OHM='#2f6f9e',LED='#c9484d';
const c={
 lead:'Lets current through one way only.',
 tabs:['Basics','Pins','How','Curve','Uses','Build','Current','Change','Limits'],after:['Current','Where do the 5 volts go?'],
 probe:{tip:'f8',clip:'-t17',tag:[90,290],clipTag:[390,290],settings:['5 ms','Trigger','Auto, rising, 2 V'],note:'Worked out, not measured, taking the diode as 0.7 V.',screens:[
  {alt:'A flat line at 4.3 volts, 0.7 volts below the 5 volt supply.',from:0,across:5,unit:'ms',trace:()=>4.3,ghost:()=>5,notes:[[48,5.3,'the supply, 5 V','end'],[48,3.7,'after the diode, 4.3 V','end']]},
  {alt:'A wave goes in. Only its top halves come out, 0.7 volts lower.',from:-5,across:5,unit:'ms',trace:t=>Math.max(0,5*Math.sin(Math.PI*t/10)-.7),ghost:t=>5*Math.sin(Math.PI*t/10),notes:[[10.5,5.3,'dashed: what goes in'],[15,.5,'nothing','middle']]}],steps:[
  {title:'Where to attach',answer:'f8 and − rail',lines:['Supply off. Hook the tip on the 1 kΩ’s bare leg at f8, just after the diode.','Put the clip on a short wire in the − rail. Only ever clip to 0 V: it joins to earth inside the scope.']},
  {title:'Set it up',lines:['Auto draws a line even when nothing is changing.']},
  {title:'What you’ll see',answer:'4.3 V',lines:['Supply on. A flat line near 4.3 V, because the diode keeps about 0.7 V.','Supply off, turn the diode round, and try again. Now it stays near 0 V.']},
  {title:'Feed it a wave',answer:'half gets through',lines:['Supply off, and take its leads off the board. Connect the signal generator to the same rails: sine, 50 Hz, −5 V to +5 V, High Z.','The bottom halves run off the screen. Only the top halves come through. That’s how AC starts to become DC.']}]},
 title:'A one-way street',columns:20,light:'on',alt:'A 1N4007 diode, a 1 kilohm resistor and a red LED in a row from 5 volts to 0 volts.',
 kit:[['1','1N4007 diode'],['1','red LED'],['1','1 kΩ'],['2','wires'],['1','breadboard'],['1','bench supply']],
 steps:[
  {text:'Supply <b>off</b>. Set it to 5.0 V, 50 mA. Its + goes to the top red rail and its − to the top blue rail.',add:[]},
  {text:'<b>Way in.</b> A wire from the + rail to [j4].',add:[{kind:'wire',legs:{a:'+t4',b:'j4'},colour:'red'}]},
  {text:'<b>Diode.</b> Plain end in [i4], striped end in [i8]. Bend the legs down first.',add:[{kind:'diode',id:'D',legs:{anode:'i4',cathode:'i8'},value:'1N4007'}]},
  {text:'<b>Resistor.</b> 1 kΩ from [f8] to [f12]. Either way round.',add:[{kind:'resistor',id:'R',legs:{a:'f8',b:'f12'},value:'1 kΩ'}]},
  {text:'<b>Light.</b> LED long leg in [h12], short leg in [h13].',add:[{kind:'led',id:'LED',legs:{long:'h12',short:'h13'},colour:'#ff5a5a'}]},
  {text:'<b>Way out.</b> A wire from [j13] to the − rail.',add:[{kind:'wire',legs:{a:'j13',b:'-t15'},colour:'black'}]},
  {text:'Check the stripe faces the resistor. Supply <b>on</b>.',add:[]}],
 done:'The LED lights and stays lit.',
 wrong:'Dark? Supply off. Check the diode’s stripe is at i8, then the LED’s long leg is in h12.',
 size:[420,520],notes:[[90,64,'+5 V','big'],[90,466,'0 V','big']],
 schematic:[rail('+','130,60','200,60'),rail('-','130,460','200,460'),line(1,null,'200,60','200,80'),
  {kind:'diode',step:2,id:'D',legs:{anode:'200,80',cathode:'200,190'},value:'1N4007'},
  {kind:'resistor',step:3,id:'R',legs:{a:'200,190',b:'200,310'},value:'1 kΩ'},
  {kind:'led',step:4,id:'LED',legs:{long:'200,310',short:'200,430'},colour:'#ff5a5a'},line(5,null,'200,430','200,460')],
 links:[['bench-builds.html#warm-fan','Project: warm fan →'],['circuit-analysis.html#lab-10','Ohm’s law →']],
 unnumbered:true,
 pins:[
  {name:'Plain end (anode)',what:'Current goes in here.',here:'The side the current comes from, usually +.',without:'Turned round, it blocks, so whatever it feeds gets nothing.'},
  {name:'Striped end (cathode)',what:'Current comes out here. On small glass diodes the stripe is black.',here:'The side you want the current to go to. Across a coil, it goes to + instead.',without:'Across a coil the wrong way round, it’s almost a short circuit, and far too much current flows.'}],
 pinPicture(_,chosen){
  const end=(n,x,w,leg,tx,name,job)=>`<g data-pin="${n+1}" class="bit ${chosen===n?'now':'in'}" style="cursor:pointer"><rect x="${x}" y="150" width="${w}" height="240" rx="8" fill="${chosen===n?'#143049':'#0d141d'}" fill-opacity="${chosen===n?.75:0}"/><rect class="lit" x="${leg}" y="223" width="140" height="14" rx="4" fill="${chosen===n?'#8dd4ff':'#9fb0bd'}"/>${mid(tx,330,name,`font-weight:700;font-size:25px;fill:${chosen===n?'#fff':'#eaf6ff'}`)}${mid(tx,360,job,'font-size:20px')}</g>`;
  return frame('A 1N4007 diode lying flat. Current goes in at the plain end on the left and out at the striped end on the right.',`${end(0,20,310,60,175,'Plain end','anode, current in')}${end(1,340,310,470,495,'Striped end','cathode, current out')}<g pointer-events="none"><rect x="195" y="180" width="280" height="100" rx="10" fill="#20262e" stroke="#9cb4c6" stroke-width="2.5"/><rect x="415" y="181" width="32" height="98" fill="#e6edf2"/>${mid(305,240,'1N4007','fill:#dbe7ee;font-weight:700;font-size:30px')}</g>
${mid(335,72,'Current only goes this way','fill:#ffd257;font-weight:600;font-size:20px')}${arrow(220,105,218,0,YELLOW)}${wire('M190 450H300M372 450H480')}<path d="M300 424V476L346 450ZM350 424V476" fill="#8dd4ff" fill-opacity=".25" stroke="#8dd4ff" stroke-width="3"/>${wire('M350 450H372')}${mid(560,456,'its symbol')}`);
 },
 specs:[['Read for','1N4007, by Vishay'],['Most current, steady','1 A'],['Most voltage backwards','1000 V'],['Voltage it keeps','1.1 V at most, at 1 A'],['Leaks backwards','5 µA at most, at 25 °C'],['One short surge','30 A for 8.3 ms'],['Hottest inside','150 °C']],
 pages:{
  Basics:{
   steps:[
    {title:'What it does',lines:['It’s a one-way street for current. Push one way and current goes through. Push the other way and it’s blocked.']},
    {title:'It takes a small cut',lines:['Most diodes keep about 0.7 V for themselves. So the voltage coming out is a little less than went in.']},
    {title:'What it’s for',lines:['Saving a circuit when the battery goes in backwards. Turning AC, which swings both ways, into DC. Catching the kick when a motor or relay switches off.','The Uses tab shows each one working.']},
    {title:'Be careful of',lines:['It doesn’t limit the current. Straight across a supply, it can burn out. There must be something else in the loop.']}],
   picture:step=>({svg:[oneWay,cut,jobs,()=>loops('A diode alone across a battery is wrong. A diode with a resistor in the loop is right.',x=>window.bench.symbol.diode({legs:{anode:`${x},140`,cathode:`${x},390`}}))][step]()})},
  How:{
   steps:[
    {title:'Two halves',lines:['The silicon has a trace of other atoms mixed in. That leaves one half with spare electrons, and the other with gaps where an electron is missing.','Neither half is charged overall.']},
    {title:'An empty strip',lines:['Where they join, electrons have dropped into the gaps. That leaves a strip with neither.','It also leaves a charge there, which holds the rest back.']},
    {title:'Right way round',lines:['Put + on the P side and both are pushed towards the join. The strip thins, they cross and meet, and current flows.']},
    {title:'Wrong way round',lines:['Now both are pulled away from the join. The strip widens and almost nothing crosses.']},
    {title:'Slide it',lines:['Watch the strip shrink as the voltage goes up.'],sliders:[{id:'dv',name:'Voltage across the diode',min:-5,max:.75,step:.05,value:.6,show:v=>v.toFixed(2).replace('-','−')+' V'}]}],
   picture(step,{dv}){
    if(step<4)return {svg:junction([
     {alt:'Two separate halves. The P side has gaps and the N side has spare electrons.',apart:22,foot:'before they’re joined'},
     {alt:'The halves joined, with an empty charged strip between them.',strip:64,foot:'an empty strip, with a charge left in it'},
     {alt:'Battery plus on the P side. Gaps and electrons move to the join and the strip is thin.',strip:20,way:'push',foot:'they meet at the join: current flows'},
     {alt:'Battery plus on the N side. Gaps and electrons move apart and the strip is wide.',strip:140,way:'pull',foot:'pulled apart: no current'}][step])};
    const mA=through(dv),strip=Math.max(8,50*Math.sqrt(Math.max(0,.78-dv)/.7)),none=Math.abs(dv)<.01;
    return {svg:junction({alt:`At ${dv} volts the empty strip is ${dv>.5?'thin':'wide'}.`,strip,way:none?'':dv>0?'push':'pull',foot:'strip width is a sketch, not to scale'}),
     says:none?'0 V: no push, no current.':dv<0?'Backwards: almost nothing gets through.':mA<.01?'Not enough push yet: under 0.01 mA.':`About ${mA<1?mA.toFixed(2):mA.toFixed(1)} mA in a typical diode, worked out.`};
   }},
  Current:{
   steps:[
    {title:'Right way round',answer:'2.5 mA',lines:['The diode keeps about 0.7 V and a red LED about 1.8 V. The resistor gets the rest: 5 − 0.7 − 1.8 = 2.5 V.','2.5 V ÷ 1,000 Ω = 2.5 mA. It’s one loop, so every part has the same current.']},
    {title:'Turned round',answer:'0 mA',lines:['The diode blocks. With no current, the resistor has no voltage across it, and the LED stays dark.','The diode holds back nearly all 5 V by itself.']}],
   picture(step){
    const parts=step?c.schematic.map(o=>o.id==='D'?{...o,legs:{anode:'200,190',cathode:'200,80'}}:o):c.schematic;
    const drawing=window.schematic({...c,size:[670,520],schematic:parts,alt:step?'The diode is reversed and no current flows.':'2.5 milliamps flows through the diode, the resistor and the LED.'},{glow:[],bare:true,
     flows:[step?{kind:'none',at:[90,260],label:'0 mA'}:{kind:'big',path:['130,60','200,60','200,460','130,460'],at:[90,260],label:'2.5 mA'}],over:share(step?[['Diode',5,DIODE]]:[['LED',1.8,LED],['Resistor',2.5,OHM],['Diode',.7,DIODE]],5)});
    return {svg:step?drawing:lit(drawing),says:'Typical voltages, not measured.'};
   }},
  Change:{
   steps:[
    {title:'Turn the diode round',answer:'dark',lines:['Supply off. Swap its legs, so the stripe is at i4. Supply on.','The light goes out. That’s all a diode does.']},
    {title:'Swap it for a wire',answer:'3.2 mA',lines:['Supply off first. The resistor now gets the diode’s 0.7 V too: 3.2 V ÷ 1,000 Ω = 3.2 mA.','The light gets a little brighter.']},
    {title:'Measure each part',answer:'adds to 5 V',lines:['Supply off, put the diode back, supply on. Meter on DC volts, one probe on each leg.','Expect about 0.7, 2.5 and 1.8 V. Yours will differ a little, but they should add up to the supply.']}],
   picture(step){
    const swap=p=>step===2||p.id!=='D'?p:step?{kind:'wire',id:'D',legs:{a:'i4',b:'i8'},colour:'yellow'}:{...p,legs:{anode:'i8',cathode:'i4'}};
    const drawing=svg({...c,alt:['The diode is turned round and the LED is dark.','A wire takes the diode’s place and the LED is lit.','About 0.7 volts across the diode, 2.5 across the resistor and 1.8 across the LED.'][step],steps:c.steps.map(s=>({...s,add:s.add.map(swap)}))},{glow:step===2?[]:['D']});
    const mark=(a,b,s,dx=0)=>{const x=at(a).x,z=at(b).x;return `<path d="M${x+3} 236v12H${z-3}v-12" fill="none" stroke="#fff" stroke-width="2.5"/>${mid((x+z)/2+dx,274,s,'fill:#fff;font-weight:700;font-size:19px;paint-order:stroke;stroke:#0d141d;stroke-width:7px')}`};
    return {svg:step===2?over(lit(drawing),mark('i4','i8','0.7 V')+mark('i8','i12','2.5 V')+mark('i12','i13','1.8 V',18)):step?lit(drawing,.55):drawing};
   }},
  Curve:{
   steps:[
    {title:'Nothing, then a lot',lines:['Up to about 0.5 V, hardly anything. Then it shoots up.','“0.7 V” is a handy round number, not a switch.'],sliders:[{id:'cv',name:'Voltage across the diode',min:0,max:.75,step:.01,value:.65,show:v=>v.toFixed(2)+' V'}]},
    {title:'The resistor decides',lines:['The dashed line is what a 1 kΩ allows. They settle where the lines cross.','Raise the supply: the diode’s voltage barely moves.'],sliders:[{id:'cu',name:'Supply',min:1,max:9,step:.5,value:5,show:v=>v.toFixed(1)+' V'}]},
    {title:'Backwards',lines:['The line sits on zero. Every type has a limit. A 1N4007 holds back up to 1000 V, and leaks 5 µA at most at 25 °C.']},
    {title:'Plot your own',lines:['Put the diode and 1 kΩ across the supply, no LED. Measure both, then set the sliders.','Try 0.5, 1, 2, 3 and 5 V.'],sliders:[{id:'md',name:'Across the diode',min:.2,max:1,step:.01,value:.6,show:v=>v.toFixed(2)+' V'},{id:'mr',name:'Across the 1 kΩ',min:0,max:9,step:.05,value:1.4,show:v=>v.toFixed(2)+' V'}]}],
   picture(step,{cv,cu,md,mr}){
    const base={to:1,step:.2,top:10,rise:2,name:'Voltage across the diode',lines:[[curve,GAP]]};
    if(step===0){const mA=through(cv);return {svg:graph({...base,alt:`At ${cv} volts the diode passes ${mA.toFixed(2)} milliamps.`,dots:[[cv,mA,cv.toFixed(2)+' V']]}),says:mA>10?`${mA.toFixed(0)} mA: off the top of the graph.`:`${mA.toFixed(2)} mA. A typical silicon diode, worked out.`}}
    if(step===1){const mA=settle(across,cu,1000),v=across(mA);return {svg:graph({...base,alt:`With a ${cu} volt supply they settle at ${v.toFixed(2)} volts and ${mA.toFixed(1)} milliamps.`,lines:[[curve,GAP],[[[0,cu],[1,cu-1]],SPARE,true]],dots:[[v,mA,mA.toFixed(1)+' mA']]}),says:`Diode ${v.toFixed(2)} V. Resistor ${(cu-v).toFixed(2)} V ÷ 1,000 Ω = ${mA.toFixed(1)} mA.`}}
    if(step===2)return {svg:graph({...base,alt:'The current stays at zero for every backwards voltage down to minus 5 volts.',from:-5,to:1,step:1,lines:[[[[-5,0],...curve],GAP]]}).replace(/>-(\d)/g,'>−$1')};
    return {svg:graph({...base,alt:`Your reading: ${md} volts and ${mr.toFixed(2)} milliamps.`,dots:[[md,mr,'yours',true]]}),says:`${mr.toFixed(2)} V ÷ 1,000 Ω = ${mr.toFixed(2)} mA, at ${md.toFixed(2)} V.`};
   }},
  Uses:{
   steps:[
    {title:'Block a backwards supply',lines:['The right way round, your circuit loses about 0.7 V. The wrong way, it gets nothing, so it lives.'],
     sliders:[{id:'us',name:'Supply',min:0,max:3,step:1,value:1,show:i=>SUPPLY[i]+' V'},{id:'uw',name:'Wires',min:0,max:1,step:1,value:0,show:i=>i?'swapped':'right way'}]},
    {title:'Turn AC into DC',lines:['AC swings both ways. The diode keeps only the + half, less 0.7 V. A capacitor fills in between the bumps.'],sliders:[{id:'uc',name:'Capacitor, across 1 kΩ',min:0,max:3,step:1,value:0,show:i=>['none','220 nF','1 µF','10 µF'][i]}]},
    {title:'Catch a coil’s spare current',lines:['Switch a relay’s coil off and its current keeps going for a moment. With no way round, the voltage jumps and can kill the transistor.'],sliders:[{id:'uk',name:'Transistor',min:0,max:1,step:1,value:1,show:i=>i?'just switched off':'on'}]},
    {title:'Trim a wave',lines:['Two diodes after a resistor, facing opposite ways. Each one stops its side at about 0.7 V.'],sliders:[{id:'ua',name:'Wave going in, up to',min:.2,max:5,step:.1,value:2,show:v=>v.toFixed(1)+' V'}]}],
   picture(step,g){return [protect,smooth,coil,trim][step](g)}}}};
const SUPPLY=[3.3,5,9,12];
const sideways=(x,y)=>`<path d="M${x-20} ${y-20}V${y+20}L${x+16} ${y}ZM${x+18} ${y-20}V${y+20}" fill="#8dd4ff" fill-opacity=".25" stroke="#8dd4ff" stroke-width="3" stroke-linejoin="round"/>`;
const loop=(d,colour=YELLOW)=>`<path class="flow" d="${d}" fill="none" stroke="${colour}" stroke-width="5" stroke-dasharray="9 7" stroke-linejoin="round"/>`;
function protect({us,uw}){
 const U=SUPPLY[us],V=U-.7,big='fill:#edf7ff;font-weight:700;font-size:22px';
 return {svg:frame(uw?`The ${U} volt supply is backwards. The diode blocks and the load gets nothing.`:`The ${U} volt supply is the right way round. The load gets ${V.toFixed(1)} volts.`,
  `${wire('M150 130H550V400H150')}${uw?'':loop('M150 130H550V400H150')+arrow(400,130,60,0,YELLOW)}<rect x="60" y="90" width="110" height="350" rx="8" fill="#12303a" stroke="#5fd0c0" stroke-width="2.5"/>${mid(115,250,'Supply','fill:#edf7ff;font-weight:600')}${mid(115,282,U+' V',big)}${mid(146,139,uw?'−':'+',`font-weight:700;font-size:30px;fill:${uw?'#6fa8ff':'#ff6b6b'}`)}${mid(146,409,uw?'+':'−',`font-weight:700;font-size:30px;fill:${uw?'#ff6b6b':'#6fa8ff'}`)}
<rect x="306" y="108" width="50" height="44" fill="#0d141d"/>${wire('M300 130H362')}${sideways(330,130)}${mid(330,84,uw?`holds back ${U} V`:'keeps 0.7 V','fill:#ffb45e;font-weight:600;font-size:20px')}<rect x="480" y="200" width="140" height="130" rx="8" fill="#141c27" stroke="#9cb4c6" stroke-width="2.5"/>${mid(550,245,'Your circuit','fill:#edf7ff;font-weight:600')}${mid(550,290,uw?'0 V':V.toFixed(1)+' V',big+`;fill:${uw?'#9db2c0':'#ffd257'}`)}`),
  says:uw?'No current, so nothing reaches your circuit.':`${U} − 0.7 = ${V.toFixed(1)} V reaches your circuit.`};
}
const waves=(alt,size,out,scale,names)=>{
 const N=600,x=t=>70+t*560,trace=(f,mid0,colour)=>`<path d="M${Array.from({length:N+1},(_,k)=>`${x(k/N).toFixed(1)} ${(mid0-f(k)*scale).toFixed(1)}`).join('L')}" fill="none" stroke="${colour}" stroke-width="4" stroke-linejoin="round"/>`,zero=y=>`<path d="M70 ${y}H630" stroke="#3a4b5c" stroke-width="2"/>${T(60,y+6,'0 V','text-anchor:end;font-size:17px')}`;
 return frame(alt,`${T(70,42,names[0],`fill:${YELLOW};font-weight:600;font-size:19px`)}${zero(145)}${trace(k=>size*Math.sin(6*Math.PI*k/N),145,YELLOW)}${T(70,282,names[1],`fill:${PINK};font-weight:600;font-size:19px`)}${zero(400)}${trace(k=>out[k],400,PINK)}`);
};
function smooth({uc}){
 const RC=[0,.22,1,10][uc],out=[];
 let v=0;
 // Three waves of 1 ms each. The first pass only fills the capacitor.
 for(const keep of [false,false,false,false,true])for(let k=0;k<=600;k++){const push=Math.max(0,5*Math.sin(6*Math.PI*k/600)-.7);v=RC?Math.max(push,v*Math.exp(-3/600/RC)):push;if(keep)out.push(v)}
 const low=Math.min(...out.slice(100));
 return {svg:waves('A wave goes in. Only its positive half comes out.',5,out,18,['In: a signal generator, 5 V each way, 1,000 a second','Out: across a 1 kΩ load']),says:RC?`Now it never drops below ${low.toFixed(1)} V.`:'Bumps up to 4.3 V, with nothing between them.'};
}
function trim({ua}){
 const out=Array.from({length:601},(_,k)=>{const u=ua*Math.sin(6*Math.PI*k/600);return Math.sign(u)*Math.min(Math.abs(u),.7)});
 return {svg:waves(`A wave of ${ua} volts goes in. It comes out no bigger than 0.7 volts.`,ua,out,18*Math.min(3.5,5/ua),['In','Out, to the same scale']),says:ua>.7?`${ua.toFixed(1)} V in, about 0.7 V out. The tops are cut flat.`:'Too small to turn either diode on, so it comes through whole.'};
}
function coil({uk}){
 const x=270,z=440;
 return {svg:frame(uk?'The transistor is off. The coil’s current goes round through the diode and dies away.':'The transistor is on. Current goes down through the coil, and none through the diode.',
  `${wire(`M150 70H${z}M${x} 70V120M${x} 250V330M${z} 70V165M${z} 205V290H${x}M${x} 400V460H150`)}<path d="M${x} 120${'a16 16.25 0 0 1 0 32.5'.repeat(4)}" fill="none" stroke="#ffb45e" stroke-width="4"/>${mid(x-52,192,'coil','fill:#ffb45e;font-weight:600;font-size:20px')}
<path d="M${z-22} 205H${z+22}L${z} 167ZM${z-22} 165H${z+22}" fill="#8dd4ff" fill-opacity=".25" stroke="#8dd4ff" stroke-width="3" stroke-linejoin="round"/>${T(z+36,174,'stripe to +','font-size:18px')}${T(z+36,212,'diode','font-size:20px;font-weight:600;fill:#8dd4ff')}
<circle cx="${x}" cy="330" r="6" fill="#d5e2ea"/><circle cx="${x}" cy="400" r="6" fill="#d5e2ea"/><path d="M${x} 400L${uk?x-34:x} ${uk?342:330}" stroke="#edf7ff" stroke-width="5"/>${T(x+30,372,`transistor, ${uk?'off':'on'}`,'font-size:18px')}${mid(110,77,'+5 V','fill:#edf7ff;font-weight:600;font-size:20px')}${mid(110,467,'0 V','fill:#edf7ff;font-weight:600;font-size:20px')}
${uk?loop(`M${x} 70V120M${x} 250V290H${z}V205M${z} 165V70H${x}`)+arrow(330,290,40,0,YELLOW)+arrow(380,70,-40,0,YELLOW):loop(`M150 70H${x}V120M${x} 250V460H150`)+arrow(190,70,30,0,YELLOW)+arrow(230,460,-30,0,YELLOW)}`),
  says:uk?'It goes round until it dies away.':'The diode blocks, so it does nothing.'};
}
// --- The Basics pictures.
const body=(x,y)=>`<rect x="${x-75}" y="${y-32}" width="150" height="64" rx="8" fill="#20262e" stroke="#9cb4c6" stroke-width="2.5"/><rect x="${x+35}" y="${y-31}" width="20" height="62" fill="#e6edf2"/>`;
const oneWay=()=>frame('Current pushed in at the plain end comes out at the striped end. Current pushed in at the striped end is stopped.',
 `${mid(335,64,'Pushed this way, it gets through','fill:#ffd257;font-weight:600;font-size:22px')}${wire('M60 150H610')}${loop('M60 150H255')}${loop('M415 150H590')}${arrow(150,150,40,0,YELLOW)}${arrow(490,150,40,0,YELLOW)}${body(335,150)}
${mid(335,314,'Pushed the other way, it’s blocked','fill:#ff8080;font-weight:600;font-size:22px')}${wire('M60 400H610')}${loop('M610 400H450','#ff8080')}${arrow(550,400,-40,0,'#ff8080')}${body(335,400)}<path d="M432 374V426" stroke="#ff6b6b" stroke-width="8" stroke-linecap="round"/>${mid(150,384,'nothing','font-size:20px')}`);
const cut=()=>{
 const bar=(x,h,name)=>`<rect x="${x}" y="${420-h}" width="100" height="${h}" fill="${OHM}"/>${mid(x+50,456,name,'fill:#edf7ff;font-weight:600;font-size:21px')}`;
 return frame('The voltage coming out is about 0.7 volts less than the voltage going in.',`${bar(90,300,'goes in')}${bar(480,242,'comes out')}<rect x="480" y="120" width="100" height="58" fill="${DIODE}" fill-opacity=".35" stroke="${DIODE}" stroke-width="2.5" stroke-dasharray="7 6"/><path d="M190 120H480" stroke="#5d7182" stroke-width="2" stroke-dasharray="6 6"/>${mid(530,98,'about 0.7 V kept','fill:#ffb45e;font-weight:600;font-size:21px')}${body(335,290)}${arrow(202,290,34,0,YELLOW)}${arrow(422,290,34,0,YELLOW)}`);
};
const jobs=()=>{
 const wave=(x,y,half)=>`<path d="M${Array.from({length:61},(_,k)=>{const v=Math.sin(k/60*4*Math.PI);return `${x+k*2.4} ${(y-32*(half?Math.max(0,v):v)).toFixed(1)}`}).join('L')}" fill="none" stroke="${half?PINK:YELLOW}" stroke-width="4"/>`;
 const row=(y,name)=>mid(335,y,name,'fill:#edf7ff;font-weight:600;font-size:21px');
 return frame('Three uses: a backwards battery is blocked, a wave loses its lower half, and a coil’s spare current loops round through a diode.',
  `${row(44,'Block a backwards battery')}${wire('M170 100H314M348 100H500')}<rect x="80" y="72" width="90" height="56" rx="6" fill="#12303a" stroke="#5fd0c0" stroke-width="2.5"/>${mid(152,108,'−','fill:#6fa8ff;font-weight:700;font-size:26px')}${mid(98,108,'+','fill:#ff6b6b;font-weight:700;font-size:26px')}${sideways(330,100)}<rect x="500" y="72" width="90" height="56" rx="6" fill="#141c27" stroke="#9cb4c6" stroke-width="2.5"/>${mid(545,107,'safe','fill:#5fe0a0;font-weight:700;font-size:21px')}
${row(196,'Turn AC into DC')}${wave(80,254)}${arrow(246,254,30,0,'#b9c6cf')}${sideways(334,254)}${arrow(384,254,30,0,'#b9c6cf')}${wave(446,270,true)}
${row(350,'Catch a coil’s kick')}${wire('M250 385H430M250 485H430')}${loop('M250 477V485H430V385H250V393')}<path d="M250 393${'a11 10.5 0 0 0 0 21'.repeat(4)}" fill="none" stroke="#ffb45e" stroke-width="5"/>${T(222,441,'coil','text-anchor:end;font-size:20px;fill:#ffb45e')}<path d="M408 450H452L430 416ZM408 414H452" fill="#1f3a4c" stroke="#8dd4ff" stroke-width="3" stroke-linejoin="round"/>${T(468,441,'diode','font-size:20px;fill:#8dd4ff')}`);
};
window.circuits.diode=c;
})();
