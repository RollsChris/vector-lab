// led: its one-screen page. Shared drawing code is in ../board.js, and the drawings an LED shares with a diode are in diode.js.
(()=>{
const {svg,at,T,frame}=window.bench,{junction,share,lit,over,graph,settle,arrow,mid,loops}=window.bench.diodeKit;
const RED='#ff5a5a',OHM='#2f6f9e',ohms=r=>r>=1000?+(r/1000).toFixed(1)+' kΩ':r+' Ω',comma=n=>n.toLocaleString('en-GB');
// Typical voltages while lit. `top` is the voltage at 10 mA on the teaching curve kept from the first version of this page.
const COLOURS=[{name:'red',v:1.8,top:1.95,ink:RED},{name:'yellow',v:2,top:2.05,ink:'#ffd84a'},{name:'green',v:3,top:3,ink:'#3dff8c'},{name:'blue',v:3,top:3,ink:'#4aa8ff'},{name:'white',v:3,top:3.05,ink:'#f2f7ff'}];
const volts=(mA,top)=>.052*Math.log1p(mA/(10*Math.exp(-(top-.15)/.052)))+.015*mA;
const milliamps=(v,top)=>{let lo=0,hi=200;for(let n=0;n<60;n++){const i=(lo+hi)/2;if(volts(i,top)>v)hi=i;else lo=i}return lo};
// Turning the supply up from 0 to 5 V over eight seconds, and what a red LED gets of it through 1 kΩ.
const supplyAt=t=>Math.min(5,Math.max(0,(t-1)*5/8)),ledVolts=E=>{let lo=0,hi=5;for(let n=0;n<80;n++){const i=(lo+hi)/2;if(volts(i,1.95)+i>E)hi=i;else lo=i}return volts(lo,1.95)};
const curve=top=>Array.from({length:201},(_,k)=>{const i=(k/200)**3*26;return [volts(i,top),i]});
// The sizes resistors are sold in, rounding up so the current comes out lower and never higher.
const E12=[10,12,15,18,22,27,33,39,47,56,68,82,100],roundUp=r=>{const ten=10**(Math.floor(Math.log10(r))-1);return Math.round(E12.find(n=>n*ten>=r*.999)*ten)};
const SUPPLY=[3.3,5,9,12],SIZES=[220,330,470,1000,2200];
const line=(step,id,...points)=>({kind:'line',step,id,points}),rail=(sign,...points)=>({kind:'line',step:0,rail:sign,points});
// The same symbol the other way up, for the LED put in backwards.
window.bench.symbol.ledBack=o=>{const [x,y]=window.bench.xy(o.legs.short),[,z]=window.bench.xy(o.legs.long),m=(y+z)/2;return `<path d="M${x} ${y}V${m-13}M${x} ${m+13}V${z}" stroke="#b9c6cf" stroke-width="2.5"/><path d="M${x-15} ${m+13}h30L${x} ${m-13}ZM${x-15} ${m-13}h30" fill="${o.colour}" fill-opacity=".12" stroke="${o.colour}" stroke-width="2.5" stroke-linejoin="round"/>${mid(x-34,m+5,'LED','fill:#eaf6ff;font-weight:600;font-size:16px')}`};
const pinPicture=(_,chosen)=>{
 const leg=(n,box,x,long,tx,name,job)=>`<g data-pin="${n+1}" class="bit ${chosen===n?'now':'in'}" style="cursor:pointer"><rect x="${box}" y="275" width="305" height="205" rx="8" fill="${chosen===n?'#143049':'#0d141d'}" fill-opacity="${chosen===n?.75:0}"/><rect class="lit" x="${x-6}" y="262" width="12" height="${long}" rx="3" fill="${chosen===n?'#8dd4ff':'#9fb0bd'}"/>${mid(tx,350,name,`font-weight:700;font-size:26px;fill:${chosen===n?'#fff':'#eaf6ff'}`)}${mid(tx,382,job,'font-size:20px')}</g>`;
 return frame('A red LED standing up. The long leg on the left is plus. The short leg on the right is minus, on the side where the rim is flat.',`${leg(0,25,295,205,155,'Long leg','+, the anode')}${leg(1,340,375,140,510,'Short leg','−, the cathode')}<g pointer-events="none"><path d="M260 235V125a75 75 0 0 1 150 0V235Z" fill="${RED}" fill-opacity=".3" stroke="${RED}" stroke-width="3"/><path d="M245 235H410V263H245Z" fill="${RED}" fill-opacity=".5" stroke="${RED}" stroke-width="3"/><path d="M295 235V150h14M375 235V165l16 -32h-66l16 32h34" fill="none" stroke="#d5e2ea" stroke-width="5" stroke-linejoin="round"/></g>${T(470,215,'The rim is flat','font-size:19px;fill:#edf7ff')}${T(470,240,'on this side','font-size:19px;fill:#edf7ff')}<path d="M462 222L418 246" stroke="#9db2c0" stroke-width="2"/>`);
};
const c={
 lead:'Lights up when current flows through it.',
 tabs:['Basics','Pins','How','Resistor','Curve','Mystery','Build','Current','Limits'],after:['Current','Make it brighter'],
 probe:{tip:'h7',clip:'-t15',tag:[60,290],clipTag:[330,290],settings:['1 s','Roll','on'],note:'Worked out for a typical red LED, not measured. Yours may level off anywhere from 1.7 to 2 V.',screens:[
  {alt:'The supply rises steadily to 5 volts. The LED follows it to about 1.6 volts, then levels off near 1.8 volts.',from:0,across:1,trace:t=>ledVolts(supplyAt(t)),ghost:supplyAt,notes:[[5.2,3.6,'the supply','end'],[9.8,2.2,'the LED','end'],[4.4,.9,'lights about here']]},
  {alt:'With the supply at 5 volts, the LED has 1.8 volts and the resistor has the other 3.2 volts.',from:0,across:1,trace:()=>1.8,ghost:()=>5,lines:[5],notes:[[5.2,3.3,'3.2 V on the resistor'],[5.2,.8,'1.8 V on the LED'],[9.8,5.3,'the supply, 5 V','end']]}],steps:[
  {title:'Where to attach',answer:'h7 and − rail',lines:['Supply off. Hook the tip on the 1 kΩ’s bare leg at h7, where it meets the LED.','Put the clip on a short wire in the − rail. Only ever clip to 0 V: it joins to earth inside the scope.']},
  {title:'Set it up',lines:['Press Roll, so it draws as it happens. Turn the supply down to 0 V, then switch it on.']},
  {title:'What you’ll see',lines:['Turn the supply slowly up to 5 V, over about 8 seconds. The line follows it, then stops climbing near 1.8 V as the LED lights.','The dashed line is the supply. You won’t see that on your screen.']},
  {title:'Work out the current',answer:'3.2 mA',lines:['Leave it at 5 V and read the line. The resistor has the rest: 5 − 1.8 = 3.2 V.','3.2 V ÷ 1,000 Ω = 3.2 mA. You’ve measured a current with a scope.']}]},
 title:'Light one LED',columns:20,light:'on',alt:'A 1 kilohm resistor and a red LED in a row from 5 volts to 0 volts.',
 kit:[['1','red LED'],['1','1 kΩ'],['1','220 Ω, for later'],['1','wire'],['1','breadboard'],['1','bench supply']],
 steps:[
  {text:'Supply <b>off</b>. Set it to 5.0 V, 50 mA. Its + goes to the top red rail and its − to the top blue rail.',add:[]},
  {text:'<b>Resistor.</b> 1 kΩ from the + rail to [h7]. Either way round.',add:[{kind:'resistor',id:'R',legs:{a:'+t7',b:'h7'},value:'1 kΩ'}]},
  {text:'<b>Light.</b> LED long leg in [f7], short leg in [f8].',add:[{kind:'led',id:'LED',legs:{long:'f7',short:'f8'},colour:RED}]},
  {text:'<b>Way out.</b> A wire from [i8] to the − rail.',add:[{kind:'wire',legs:{a:'i8',b:'-t11'},colour:'black'}]},
  {text:'Check the resistor is in the way: nothing should join the LED straight to +. Supply <b>on</b>.',add:[]}],
 done:'It lights, and stays lit.',
 wrong:'Dark? Supply off, and turn the LED round. The long leg goes in f7, below the resistor.',
 size:[420,520],notes:[[90,64,'+5 V','big'],[90,466,'0 V','big']],
 schematic:[rail('+','130,60','200,60'),rail('-','130,460','200,460'),
  {kind:'resistor',step:1,id:'R',legs:{a:'200,60',b:'200,250'},value:'1 kΩ'},
  {kind:'led',step:2,id:'LED',legs:{long:'200,250',short:'200,420'},colour:RED},line(3,null,'200,420','200,460')],
 links:[['dice.html','Project: dice →'],['circuit-analysis.html#lab-10','Ohm’s law →']],
 unnumbered:true,pinPicture,
 pins:[
  {name:'Long leg (anode)',what:'The + side. Current goes in here.',here:'The + side of the supply. Put a resistor in line, on this leg or the other.',without:'With no resistor, far too much current flows and it can burn out.'},
  {name:'Short leg (cathode)',what:'The − side. Current comes out here. Legs cut short? Look for the flat on the rim.',here:'The − side of the supply, 0 V.',without:'Backwards, it stays dark. Most can’t take more than about 5 V that way.'}],
 specs:[['Read for','Kingbright WP7113ID, red'],['Voltage while lit','1.9 V typical, at 10 mA'],['Most steady current','30 mA'],['Most volts backwards','5 V'],['Most heat','75 mW'],['Beam','30° wide']],
 pages:{
  Basics:{
   steps:[
    {title:'What it does',lines:['It turns current into light. Current goes in at one leg and out at the other, and it glows.'],sliders:[{id:'bl',name:'Current',min:0,max:3,step:1,value:2,show:i=>['none','a little','more','plenty'][i]}]},
    {title:'It only works one way',lines:['Put + on the long leg and it lights. Turn it round and it blocks the current, so it stays dark. That makes it a kind of diode.']},
    {title:'What it’s for',lines:['Showing that something is on. Numbers on a clock. Lighting a room. Remote controls use one whose light you can’t see.']},
    {title:'Be careful of',lines:['It can’t limit its own current. Always put a resistor in the loop, or it can burn out.']}],
   picture:(step,{bl})=>({svg:[()=>glowing(bl),bothWays,jobs,()=>loops('An LED alone across a battery is wrong. An LED with a resistor in the loop is right.',x=>window.bench.symbol.led({legs:{long:`${x},140`,short:`${x},390`},colour:RED}))][step](),says:step?'':['No current, no light.','A faint glow.','More current, more light.','Bright. Much more than this and it burns out.'][bl]})},
  How:{
   steps:[
    {title:'Two halves',lines:['An LED is a diode. One half of its crystal has spare electrons. The other has gaps where an electron is missing.','Where they join, a thin empty strip holds them apart.']},
    {title:'Push them together',lines:['Put + on the P side. With enough voltage, electrons and gaps cross the strip and meet.']},
    {title:'Each meeting can make light',lines:['An electron that drops into a gap gives up a set amount of energy. In an ordinary diode that turns into heat. An LED’s crystal is chosen so that much of it leaves as light.']},
    {title:'The drop sets the colour',lines:['A small drop gives red. A bigger one gives blue.','The supply has to provide that energy, so blue needs more volts: about 3 V, against 1.8 V for red.']}],
   picture(step){
    if(step<3)return {svg:junction([
     {alt:'Gaps on the P side, spare electrons on the N side and an empty strip between them.',strip:64,foot:'an empty strip, with a charge left in it'},
     {alt:'Battery plus on the P side. Electrons and gaps move to the join.',strip:20,way:'push',foot:'they meet at the join: current flows'},
     {alt:'Electrons and gaps meet at the join, and light comes out.',strip:20,way:'push',flash:RED,foot:'electrons drop into gaps, and light comes out'}][step])};
    const drop=(x,high,colour,name,v)=>{const y=420-high*95;return `<path d="M${x-85} ${y}H${x+85}M${x-85} 420H${x+85}" stroke="#9db2c0" stroke-width="3"/><circle cx="${x-35}" cy="${y-13}" r="11" fill="#8dd4ff"/><circle cx="${x-35}" cy="407" r="11" fill="none" stroke="#ffb45e" stroke-width="3"/>${arrow(x-35,y+8,0,420-y-52,'#8dd4ff')}<path d="M${x+5} ${(y+420)/2}q12 -18 24 0t24 0t24 0" fill="none" stroke="${colour}" stroke-width="5"/><path d="M${x+92} ${(y+420)/2}l-16 -9v18Z" fill="${colour}"/>${mid(x,466,name,`fill:${colour};font-weight:700;font-size:23px`)}${mid(x,494,v)}`};
    return {svg:frame('A short drop gives red light and a longer drop gives blue light.',`${drop(180,1.8,RED,'Red','about 1.8 V')}${drop(490,3,'#4aa8ff','Blue','about 3 V')}${T(40,60,'electron','font-size:19px;fill:#8dd4ff;font-weight:600')}${T(40,90,'gap','font-size:19px;fill:#ffb45e;font-weight:600')}`)};
   }},
  Current:{
   steps:[
    {title:'With 1 kΩ',answer:'3.2 mA',lines:['A red LED keeps about 1.8 V. The resistor gets the rest: 5 − 1.8 = 3.2 V.','3.2 V ÷ 1,000 Ω = 3.2 mA. It’s one loop, so the LED gets the same.']},
    {title:'Swap in 220 Ω',answer:'14.5 mA',lines:['Supply off, swap it, supply on. It’s clearly brighter.','The resistor still gets 3.2 V, but 3.2 V ÷ 220 Ω = 14.5 mA. Really a touch less, as the LED’s voltage creeps up. Keep it under 20 mA.']},
    {title:'Turn the LED round',answer:'0 mA',lines:['It blocks, like any diode, so it’s dark and holds back all 5 V. That’s its limit, so don’t raise the supply.']}],
   picture(step){
    const label=['3.2 mA','14.5 mA','0 mA'][step],parts=step<2?c.schematic:c.schematic.map(o=>o.id==='LED'?{...o,kind:'ledBack',legs:{short:'200,250',long:'200,420'}}:o);
    return {svg:lit(window.schematic({...c,size:[670,520],schematic:parts,alt:`${label} flows through the resistor and the LED.`},{glow:[],bare:true,values:step===1?{R:'220 Ω'}:{},
     flows:[step===2?{kind:'none',at:[90,270],label}:{kind:'big',path:['130,60','200,60','200,460','130,460'],at:[90,270],label}],over:share(step===2?[['LED',5,'#7c3338']]:[['LED',1.8,'#c9484d'],['Resistor',3.2,OHM]],5)}),step===1?.85:.35),says:'Typical voltages, not measured.'};
   }},
  Resistor:{
   sliders:[{id:'rs',name:'Supply',min:0,max:3,step:1,value:1,show:i=>SUPPLY[i]+' V'},{id:'rc',name:'LED',min:0,max:4,step:1,value:0,show:i=>COLOURS[i].name},{id:'ri',name:'Current you want',min:1,max:20,step:1,value:10,show:i=>i+' mA'}],
   steps:[
    {title:'What’s left over?',lines:['Take the LED’s voltage from the supply. The resistor gets what’s left.']},
    {title:'Divide by the current',lines:['That’s Ohm’s law. Use amps: 10 mA is 0.010 A. For most LEDs, 2 to 10 mA is plenty.']},
    {title:'Round up',lines:['Pick the next size sold. Bigger is safe, only dimmer. Then check the heat: a ¼ W resistor takes 250 mW.']}],
   picture(step,{rs,rc,ri}){
    const U=SUPPLY[rs],{name,v,ink}=COLOURS[rc],left=+(U-v).toFixed(1),tight=left<.5,exact=left/ri*1000,R=roundUp(exact),mA=left/R*1000,h=350*v/U,on=i=>i===step||step===2&&i===3;
    const sums=[['Left over',`${U} − ${v} = ${left} V`],...tight?[['Divide','too little left'],['Round up','use a higher supply'],['Heat','none to check']]:[['Divide',`${left} ÷ ${(ri/1000).toFixed(3)} = ${comma(Math.round(exact))} Ω`],['Round up',`${ohms(R)}, so ${mA.toFixed(1)} mA`],['Heat',`${left} × ${(mA/1000).toFixed(4)} = ${(left*mA).toFixed(0)} mW`]]];
    return {svg:frame(`${U} volts, less ${v} for a ${name} LED, leaves ${left} for the resistor.`,`<rect x="50" y="${440-h}" width="90" height="${h}" fill="${ink}" fill-opacity=".6"/><rect x="50" y="90" width="90" height="${350-h}" fill="#4a5866"/><rect x="50" y="90" width="90" height="350" fill="none" stroke="#9cb4c6" stroke-width="2.5"/>${mid(95,74,U+' V','fill:#edf7ff;font-weight:700;font-size:22px')}${T(154,440-h/2+6,`LED ${v} V`,'fill:#edf7ff;font-weight:600;font-size:19px')}${T(154,Math.max(98,90+(350-h)/2+6),`resistor ${left} V`,'fill:#edf7ff;font-weight:600;font-size:19px')}
${sums.map(([a,b],i)=>`<rect x="325" y="${76+i*94}" width="320" height="80" rx="8" fill="${on(i)?'#143049':'#111923'}" stroke="${on(i)?'#8dd4ff':'#304154'}" stroke-width="2"/>${T(342,104+i*94,a,'font-size:17px')}${T(342,138+i*94,i>step&&!on(i)?'…':b,`font-size:22px;font-weight:700;fill:${on(i)?'#fff':'#becfda'}`)}`).join('')}`),
     says:tight?`Only ${left} V left. Use a higher supply.`:`Use ${ohms(R)}. The LED gets about ${mA.toFixed(1)} mA.`};
   }},
  Curve:{
   steps:[
    {title:'Nothing, then a lot',lines:['Below its voltage, an LED is dark. Just past it, the current shoots up.'],sliders:[{id:'cc',name:'LED',min:0,max:4,step:1,value:0,show:i=>COLOURS[i].name},{id:'cv',name:'Voltage across it',min:0,max:3.2,step:.05,value:1.8,show:v=>v.toFixed(2)+' V'}]},
    {title:'Why not just set the voltage?',lines:['One tenth of a volt makes a big difference. And as an LED warms up it needs less voltage, so the current climbs, so it warms up more.'],sliders:[{id:'ct',name:'Voltage across a red LED',min:1.6,max:1.95,step:.05,value:1.8,show:v=>v.toFixed(2)+' V'}]},
    {title:'The resistor decides',lines:['The dashed line is what the resistor allows. They settle where the lines cross.','The current changes a lot. The LED’s voltage hardly moves.'],sliders:[{id:'cr',name:'Resistor, on 5 V',min:0,max:4,step:1,value:3,show:i=>ohms(SIZES[i])}]}],
   picture(step,{cc,cv,ct,cr}){
    const {top,ink,name}=COLOURS[step?0:cc],base={to:4,step:1,top:25,rise:5,name:'Voltage across the LED'},own=[curve(top),ink];
    if(step===0){const mA=milliamps(cv,top);return {svg:graph({...base,alt:`A ${name} LED at ${cv} volts.`,lines:[own],dots:[[cv,mA,mA<.05?'':mA.toFixed(1)+' mA']]}),says:mA<.05?'Dark.':mA>25?'Over 25 mA, off the graph. Too much.':`${mA.toFixed(1)} mA. A typical ${name} LED, worked out.`}}
    if(step===1){const a=milliamps(ct,top),b=milliamps(ct+.1,top);return {svg:graph({...base,alt:`From ${ct} to ${(ct+.1).toFixed(2)} volts the current goes from ${a.toFixed(1)} to ${b.toFixed(1)} milliamps.`,from:1.4,to:2.2,step:.2,lines:[own],dots:[[ct,a,a.toFixed(1)+' mA'],[ct+.1,b,b.toFixed(1)+' mA']]}),says:`0.1 V more, and ${(b/a).toFixed(1)} times the current.`}}
    const R=SIZES[cr],mA=settle(i=>volts(i,top),5,R),v=volts(mA,top);
    return {svg:graph({...base,to:5,alt:`With ${R} ohms it settles at ${v.toFixed(2)} volts and ${mA.toFixed(1)} milliamps.`,lines:[own,[[[0,5000/R],[5,0]],'#8dd4ff',true]],dots:[[v,mA,mA.toFixed(1)+' mA']]}),says:`LED ${v.toFixed(2)} V. Resistor ${(5-v).toFixed(2)} V ÷ ${comma(R)} Ω = ${mA.toFixed(1)} mA.`};
   }},
  Mystery:{
   steps:[
    {title:'Find the legs',lines:['The long leg is usually +, and the rim is usually flat on the − side. Three or four legs? It’s several LEDs in one: test each colour alone.']},
    {title:'Test it safely',lines:['Put it in line with 1 kΩ, on 5 V. That can’t pass more than 5 mA, whatever the LED is.','Dark? Supply off, and turn it round. Then measure across its legs.']},
    {title:'Read the voltage',lines:['The voltage tells you the family. These bands are rules of thumb.'],sliders:[{id:'mv',name:'Your meter says',min:1,max:5,step:.05,value:1.8,show:v=>v.toFixed(2)+' V'}]},
    {title:'Pick its resistor',lines:['Aim for 5 mA, a safe start for an LED you don’t know. Same sum as the Resistor tab.'],sliders:[{id:'mv',name:'Your meter says',min:1,max:5,step:.05,value:1.8,show:v=>v.toFixed(2)+' V'}]}],
   picture(step,{mv}){
    if(step===0)return {svg:pinPicture(c,-1)};
    if(step===1){
     const a=at('f7'),b=at('f8'),probe=(x,y,colour,to)=>`<path d="M${x} ${y+4}V262L${to} 300" fill="none" stroke="${colour}" stroke-width="4"/>`;
     return {svg:over(lit(svg(c,{glow:['LED']})),`${probe(a.x,a.y,'#ff6b6b',185)}${probe(b.x,b.y,'#7f93a5',245)}<rect x="135" y="300" width="160" height="72" rx="8" fill="#141c27" stroke="#9cb4c6" stroke-width="2.5"/>${mid(215,330,'meter, DC volts','font-size:16px')}${mid(215,358,'? V','fill:#fff;font-weight:700;font-size:22px')}`)};
    }
    const left=5-mv,R=left>.5?roundUp(left/.005):0;
    const kind=mv>4.9?'No current. Wrong way round, or broken.':mv>3.6?'A built-in resistor, a flashing chip, or two in a row.':mv>=2.6?'Blue, green, white, pink or violet.':mv>=2.2?'Between families. Look at the colour.':mv>=1.6?'Red, orange, yellow or yellow-green.':'Infrared, if you see nothing. Check with a phone camera.';
    if(step===3)return {svg:frame(`A reading of ${mv} volts leaves ${left.toFixed(2)} for the resistor.`,[['Left over',`5 − ${mv.toFixed(2)} = ${left.toFixed(2)} V`],['Divide by 5 mA',R?`${left.toFixed(2)} ÷ 0.005 = ${comma(Math.round(left/.005))} Ω`:'too little left'],['Round up',R?`${ohms(R)}, so ${(left/R*1000).toFixed(1)} mA`:'use a higher supply']].map(([a,b],i)=>`<rect x="110" y="${70+i*132}" width="450" height="108" rx="9" fill="#111923" stroke="#304154" stroke-width="2"/>${T(136,108+i*132,a,'font-size:20px')}${T(136,152+i*132,b,'font-size:28px;font-weight:700;fill:#fff')}`).join('')),says:R?'':'Can’t choose one from this reading.'};
    const y=v=>460-(v-1)*100,band=(from,to,colour,s)=>`<rect x="110" y="${y(to)}" width="70" height="${(to-from)*100}" fill="${colour}" stroke="#0d141d" stroke-width="2"/>${T(250,(y(from)+y(to))/2+6,s,'font-size:20px;fill:#dbe7ee')}`;
    return {svg:frame(`${mv} volts. ${kind}`,`${band(1,1.6,'#5b4673','infrared')}${band(1.6,2.2,'#e0563f','red, orange, yellow')}${band(2.2,2.6,'#4a5866','in between')}${band(2.6,3.6,'#3f7fe0','blue, green, white')}${band(3.6,5,'#4a5866','something extra inside')}${[1,2,3,4,5].map(v=>T(98,y(v)+6,v+' V','text-anchor:end;font-size:18px')).join('')}<path d="M104 ${y(mv)}H190" stroke="#fff" stroke-width="4"/><path d="M190 ${y(mv)}l20 -11v22Z" fill="#fff"/>`),
     says:mv>4.9?kind:`${kind} Current: ${left.toFixed(2)} V ÷ 1,000 Ω = ${left.toFixed(1)} mA.`};
   }}}};
// --- The Basics pictures. `bulb` is the LED from the Pins tab, on its own.
const bulb=glow=>`${glow?`<circle cx="335" cy="150" r="${100+glow*12}" fill="${RED}" opacity="${glow*.13}"/>`:''}<path d="M295 262V460M375 262V400" stroke="#9fb0bd" stroke-width="12" stroke-linecap="round"/><path d="M260 235V125a75 75 0 0 1 150 0V235Z" fill="${RED}" fill-opacity="${.15+glow*.27}" stroke="${RED}" stroke-width="3"/><path d="M245 235H410V263H245Z" fill="${RED}" fill-opacity="${.3+glow*.2}" stroke="${RED}" stroke-width="3"/>`;
const glowing=n=>frame(n?'Current goes in at the long leg and out at the short leg, and the LED glows.':'No current flows and the LED is dark.',`${bulb(n)}${n?arrow(262,450,0,-110,'#ffd257')+arrow(408,290,0,90,'#ffd257')+T(240,400,'current in','text-anchor:end;font-size:22px;fill:#ffd257;font-weight:600')+T(432,345,'current out','font-size:22px;fill:#ffd257;font-weight:600'):''}`);
const bothWays=()=>{
 const one=(x,glow,a,b)=>`<g transform="translate(${x-251} 40) scale(.75)">${bulb(glow)}</g>${mid(x-30,424,a,`font-weight:700;font-size:32px;fill:${a==='+'?'#ff6b6b':'#6fa8ff'}`)}${mid(x+30,380,b,`font-weight:700;font-size:32px;fill:${b==='+'?'#ff6b6b':'#6fa8ff'}`)}`;
 return frame('With plus on the long leg the LED glows. With plus on the short leg it is dark.',`${one(180,2,'+','−')}${one(490,0,'−','+')}${mid(180,480,'lights','fill:#edf7ff;font-weight:600;font-size:23px')}${mid(490,480,'blocks, so it’s dark','fill:#edf7ff;font-weight:600;font-size:23px')}`);
};
const jobs=()=>{
 const name=(x,y,s)=>mid(x,y,s,'fill:#edf7ff;font-weight:600;font-size:21px'),bar=(x,y,w,h,on)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" fill="${on?RED:'#2a1a20'}"/>`;
 return frame('Four uses: a power light, a number display, a lamp and a remote control.',
  `<rect x="85" y="80" width="170" height="100" rx="10" fill="#141c27" stroke="#9cb4c6" stroke-width="2.5"/><circle cx="215" cy="130" r="26" fill="#3dff8c" opacity=".25"/><circle cx="215" cy="130" r="11" fill="#3dff8c"/>${mid(142,137,'ON','fill:#dbe7ee;font-size:22px')}${name(170,232,'Is it on?')}
${bar(465,60,70,14,1)}${bar(451,74,14,50,0)}${bar(535,74,14,50,1)}${bar(465,124,70,14,1)}${bar(451,138,14,50,1)}${bar(535,138,14,50,0)}${bar(465,188,70,14,1)}${name(500,232,'Numbers')}
<path d="M100 455L135 350H205L240 455Z" fill="#ffe9a8" opacity=".25"/><path d="M170 280V312" stroke="#9cb4c6" stroke-width="4"/><path d="M125 350L148 312H192L215 350Z" fill="#141c27" stroke="#9cb4c6" stroke-width="2.5"/><rect x="138" y="350" width="64" height="9" rx="4" fill="#fff3cf"/>${name(170,494,'Lighting')}
<rect x="410" y="330" width="130" height="70" rx="12" fill="#141c27" stroke="#9cb4c6" stroke-width="2.5"/>${[435,465,495].flatMap(x=>[352,378].map(y=>`<circle cx="${x}" cy="${y}" r="7" fill="#5d7182"/>`)).join('')}<circle cx="545" cy="365" r="9" fill="#a98be0"/><path d="M566 345q12 20 0 40M584 334q20 31 0 62M602 323q28 42 0 84" fill="none" stroke="#a98be0" stroke-width="4" stroke-dasharray="7 6"/>${mid(500,446,'light you can’t see','font-size:18px;fill:#a98be0')}${name(500,494,'Remote controls')}`);
};
window.circuits.led=c;
})();
