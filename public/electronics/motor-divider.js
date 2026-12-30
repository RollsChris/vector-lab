// A motor on a voltage divider: why 2.5 V collapses, and what to use instead. Shared drawing code is in board.js.
(()=>{
const {T,frame}=window.bench,GOLD='#ffd257',BLUE='#8dd4ff',RED='#ff6b6b',GREEN='#5fe0a0',WIRE='#b9c6cf',mid='text-anchor:middle;';
const L=(d,colour=WIRE,w=2.5,o='')=>`<path d="${d}" fill="none" stroke="${colour}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${o}/>`,word=(x,y,s,o='')=>T(x,y,s,`${mid}fill:#edf7ff;font-weight:600;font-size:21px;${o}`);
// --- The sums. The motor is an example: 10 ohms at rest, and it needs about 50 mA to start turning.
const V=5,MOTOR=10,START=.05;
const work=(top,bottom,load)=>{const low=1/(1/bottom+1/load),amps=V/(top+low),volts=amps*low;return {volts,amps:volts/load,topWatts:amps*amps*top,low}};
const ohms=n=>n>=1e6?n/1e6+' MΩ':n>=1000?n/1000+' kΩ':(n>=100?Math.round(n):+n.toPrecision(3))+' Ω',volt=v=>+v.toFixed(v<1?2:v<2.45?1:2)+' V',milli=a=>{const m=a*1000;return (m<.01?'almost 0':m<10?+m.toFixed(1):Math.round(m))+' mA'};
const watts=w=>w<.1?'under 0.1 W':w.toFixed(1)+' W';
if(typeof document!=='undefined')document.head.append(Object.assign(document.createElement('style'),{textContent:'@media(prefers-reduced-motion:no-preference){.spin{transform-box:fill-box;transform-origin:center;animation:motorSpin 1.1s linear infinite}}@keyframes motorSpin{to{transform:rotate(360deg)}}'}));
// --- Drawing. A motor is a circle with a rotor, and it only spins when it has enough current.
const motor=(x,y,on)=>`<circle cx="${x}" cy="${y}" r="42" fill="#0a1017" stroke="${on?GREEN:'#9cb4c6'}" stroke-width="3"/><g class="${on?'spin':''}"><circle cx="${x}" cy="${y}" r="28" fill="none"/>${L(`M${x} ${y}V${y-26}M${x} ${y}l22.5 13M${x} ${y}l-22.5 13`,on?GREEN:'#61788a',7)}</g>`;
const box=(x,y,s,colour=BLUE)=>`<rect x="${x-24}" y="${y}" width="48" height="96" rx="5" fill="#0a1017" stroke="${colour}" stroke-width="3"/>${T(x-36,y+54,s,'text-anchor:end;fill:#edf7ff;font-weight:600;font-size:21px')}`;
const rails=(x1,x2)=>`${L(`M${x1} 50H${x2}`,RED,3.5)}${L(`M${x1} 470H${x2}`,'#6fa8ff',3.5)}${T(26,57,'+5 V','fill:#ff6b6b;font-weight:700;font-size:21px')}${T(26,477,'0 V','fill:#6fa8ff;font-weight:700;font-size:21px')}`;
/** The divider, with whatever is on its middle: nothing, a motor or a plain load. */
const divider=(top,bottom,load,{name='motor',pair=false,state=''}={})=>{
 const {volts,amps,topWatts,low}=work(top,bottom,load),on=load<Infinity,turns=name==='motor'&&on&&(!!state||amps>=START),colour=volts>2.2?GREEN:volts>1?GOLD:RED,hot=topWatts>.25;
 return {volts,amps,topWatts,low,turns,svg:frame(`The middle of the divider is at ${volt(volts)}. ${!on?'Nothing is attached.':name==='motor'?`The motor gets ${milli(amps)} and is ${state||(turns?'starting to turn':'not turning')}.`:`${name} takes ${milli(amps)}.`}`,`${rails(90,430)}${L('M170 50V100M170 196V312M170 408V470')}${box(170,100,ohms(top),hot?RED:BLUE)}${box(170,312,ohms(bottom))}
${on?`${L('M170 254H360V318M360 402V470')}${name==='motor'?motor(360,360,turns):`<rect x="316" y="318" width="88" height="84" rx="8" fill="#0a1017" stroke="#9cb4c6" stroke-width="3"/>${word(360,367,ohms(load),'font-size:19px')}`}`:L('M170 254H300','#61788a',2.5,'stroke-dasharray="5 7"')}<circle cx="170" cy="254" r="7" fill="${colour}"/>
${pair?`<rect x="70" y="296" width="352" height="128" rx="12" fill="none" stroke="${GOLD}" stroke-width="2.5" stroke-dasharray="8 7"/>${T(436,436,`together: ${ohms(low)}`,`fill:${GOLD};font-weight:600;font-size:20px`)}`:''}
${word(545,120,'the middle','font-weight:400;font-size:19px')}${word(545,172,volt(volts),`font-size:46px;fill:${colour}`)}<rect x="455" y="196" width="180" height="16" rx="8" fill="#1a2632"/><rect x="455" y="196" width="${Math.max(3,volts/2.5*180).toFixed(1)}" height="16" rx="8" fill="${colour}"/>${word(545,240,'of 2.5 V','font-weight:400;font-size:17px')}
${on?`${word(545,316,milli(amps),`font-size:28px;fill:${GOLD}`)}${word(545,344,`through the ${name}`,'font-weight:400;font-size:18px')}${name==='motor'?word(545,390,state||(turns?'starts to turn':'not turning'),`fill:${turns?GREEN:RED};font-size:23px`):''}`:word(545,330,'nothing attached','font-weight:400;font-size:19px')}`)};
};
const PAIR=[1000,470,100,47,22,10],LOADS=[10,100,1000,10000,100000,1e6,1e7];
// --- The sums, one line at a time. The circuit on the left lights up the part each line is about.
const num=(n,digits=3)=>n.toLocaleString('en-GB',{maximumSignificantDigits:digits}),ohm=n=>num(n,5),PARTS=[220,470,1000,2200,4700,10000];
const working=(rows,step,{top,bottom,load=0,lit})=>{
 const on=name=>lit[step].includes(name),part=(x,y,name,s)=>`<rect x="${x-22}" y="${y}" width="44" height="90" rx="5" fill="${on(name)?'#3a3112':'#0a1017'}" stroke="${on(name)?GOLD:BLUE}" stroke-width="${on(name)?4:3}"/>${word(x,y+52,s,'font-size:17px')}`,flow=on('current')?GOLD:WIRE,hub=on('middle')?GOLD:WIRE;
 return frame(`${rows[step][0]}: ${rows[step][1]}`,`${L('M40 50H240',RED,3.5)}${L('M40 470H240','#6fa8ff',3.5)}${T(40,38,'+5 V','fill:#ff6b6b;font-weight:700;font-size:20px')}${T(40,500,'0 V','fill:#6fa8ff;font-weight:700;font-size:20px')}
${load?L('M90 260V320M90 410V470',on('current')&&load/(load+bottom)>.05?GOLD:WIRE,on('current')?1.5+7*load/(load+bottom):2.5)+L('M90 50V110M90 200V260H200V320M200 410V470',flow,on('current')?5:2.5):L('M90 260H168',hub,2.5)+L('M90 50V110M90 200V320M90 410V470',flow,on('current')?5:2.5)}${on('current')?L(`M80 74l10 13l10 -13M${load?190:80} 434l10 13l10 -13`,GOLD,4):''}${part(90,110,'top',ohms(top))}${part(90,320,'bottom',ohms(bottom))}${load?part(200,320,'motor',ohms(load))+word(192,308,'motor','font-weight:400;font-size:17px;text-anchor:end'):''}
<circle cx="90" cy="260" r="${on('middle')?11:7}" fill="${hub}"/>${T(load?112:176,load?248:266,'middle',`fill:${on('middle')?GOLD:'#9db2c0'};font-size:18px`)}
${rows.map(([label,sum],i)=>{const y=72+i*112;return `<rect x="268" y="${y-36}" width="386" height="96" rx="9" fill="${i===step?'#10202e':'#0a1017'}" stroke="${i===step?BLUE:'#223040'}" stroke-width="${i===step?3:1.5}"/>${T(284,y-8,i>step?label.split(':')[0]:label,'font-size:18px')}${T(284,y+32,i>step?'?':sum,`fill:${i===step?GOLD:i>step?'#4a5c6b':'#edf7ff'};font-weight:600;font-size:24px`)}`}).join('')}`);
};
const sums=(top,bottom)=>{const all=top+bottom,I=V/all,v=I*bottom;return [['Both resistors',`${ohm(top)} + ${ohm(bottom)} = ${ohm(all)} Ω`],[`Current through both: ${milli(I)}`,`5 ÷ ${ohm(all)} = ${num(I,4)} A`],['Voltage at the divide',`${num(I,4)} × ${ohm(bottom)} = ${num(v)} V`],['Or all in one go',`5 × ${ohm(bottom)} ÷ ${ohm(all)} = ${num(v)} V`]]};
const motorSums=R=>{const low=+(R*MOTOR/(R+MOTOR)).toPrecision(3),all=R+low,I=V/all,v=I*low;return [['Bottom resistor and motor',`${ohm(R)} × 10 ÷ ${ohm(R+MOTOR)} = ${num(low)} Ω`],[`Add the top: ${ohm(R)} + ${num(low)} = ${ohm(all)} Ω`,`5 ÷ ${ohm(all)} = ${num(I,4)} A`],['Voltage at the divide',`${num(I,4)} × ${num(low)} = ${num(v)} V`],[`Current in the motor: ${milli(v/MOTOR)}`,`${num(v)} ÷ 10 = ${num(v/MOTOR)} A`]]};
// --- What to use instead.
const buck=()=>frame('5 volts goes into a buck converter and a steady 2.5 volts comes out to the motor.',`${L('M30 200H190M430 200H540V248',RED,3.5)}${L('M30 400H540V332M310 290V400','#6fa8ff',3.5)}<rect x="190" y="130" width="240" height="160" rx="12" fill="#101b26" stroke="${BLUE}" stroke-width="3"/>${word(310,200,'buck converter','font-size:24px')}${word(310,234,'set to 2.5 V','font-weight:400')}${motor(540,290,true)}${word(96,182,'5 V in',`fill:${RED}`)}${word(520,182,'2.5 V out',`fill:${GREEN}`)}${word(96,430,'0 V','fill:#6fa8ff')}${word(335,480,'It checks its output and corrects it','font-weight:400')}`);
const pulse=duty=>{const d=duty/100,avg=V*d,y=v=>390-v*56;let path='M80 390';for(let n=0;n<5;n++){const x=80+n*108;if(d>0)path+=`H${x}V${y(5)}H${(x+108*d).toFixed(1)}`;if(d<1)path+=`V390H${x+108}`}
 return frame(`The motor gets 5 volts for ${duty} percent of the time, which averages ${avg.toFixed(1)} volts.`,`${T(80,50,'Voltage across the motor','fill:#edf7ff;font-weight:600;font-size:21px')}${[0,5].map(v=>L(`M80 ${y(v)}H620`,'#223040',1.5)+T(68,y(v)+6,v+' V','text-anchor:end;font-size:18px')).join('')}${L(path,BLUE,4)}${L(`M80 ${y(avg)}H620`,GOLD,3.5,'stroke-dasharray="10 8"')}${word(350,440,`average ${avg.toFixed(1)} V`,`fill:${GOLD};font-size:28px`)}${word(350,480,'Hundreds of times a second or more','font-weight:400;font-size:18px')}`)};
const diode=()=>frame('A transistor switches the motor from below. A diode across the motor points back up to 5 volts.',`${rails(90,560)}${L('M250 50V128M250 212V300M250 372V470')}${motor(250,170,true)}${L('M250 80H420V146M420 194V260H250',GOLD,3.5)}<path d="M396 194h48l-24 -44Z" fill="${GOLD}"/>${L('M396 148H444',GOLD,5)}${T(462,166,'diode',`fill:${GOLD};font-weight:600;font-size:21px`)}${T(462,192,'stripe to + 5 V','font-size:17px')}<rect x="190" y="300" width="120" height="72" rx="8" fill="#101b26" stroke="${BLUE}" stroke-width="3"/>${word(250,343,'transistor','font-size:20px')}${L('M190 336H120',GREEN,3)}${T(30,316,'Uno pin','fill:#5fe0a0;font-weight:600;font-size:18px')}${T(30,362,'+ resistor','font-size:17px')}`);
const heat=()=>frame('A regulator at 5 volts in and 2.5 volts out turns as much power into heat as the motor uses.',`${word(335,60,'5 V in, 2.5 V out, at 200 mA')}${[[90,BLUE,'regulator','0.5 W of heat',RED],[380,GREEN,'motor','0.5 W used',GREEN]].map(([x,c,a,b,d])=>`<rect x="${x}" y="130" width="200" height="190" rx="12" fill="${d}" fill-opacity=".16" stroke="${c}" stroke-width="3"/>${word(x+100,205,a,'font-size:25px')}${word(x+100,255,b,`fill:${d};font-size:23px`)}`).join('')}${word(335,390,'Half the power is lost, but the 2.5 V holds')}`);
const c=window.circuits.motordivider={
 lead:'Half of 5 V is 2.5 V. So why won’t it turn?',
 tabs:['Try it','The sums','Why','Motor sums','Smaller','Instead','Signals'],back:['index.html#lessons','All lessons'],kit:[],steps:[],work,
 pages:{
  'Try it':{sliders:[{id:'mon',name:'Motor',min:0,max:1,step:1,value:0,show:i=>i?'connected':'not connected'}],steps:[
    {title:'Nothing attached',answer:'2.5 V',set:{mon:0},lines:['Two equal resistors share 5 V equally, so the middle sits at 2.5 V. It looks just right for the motor.']},
    {title:'Now attach the motor',answer:'0.05 V',set:{mon:1},lines:['The 2.5 V collapses and the motor just sits there. Nothing is broken.']},
    {title:'About this motor',set:{mon:1},lines:['An example: 10 Ω at rest, and 50 mA to start it. Worked out, not measured.']}],
   picture:(_,{mon})=>{const d=divider(1000,1000,mon?MOTOR:Infinity);return {svg:d.svg,says:mon?`The middle drops from 2.5 V to ${volt(d.volts)}. The motor gets ${milli(d.amps)}.`:'5 V × 1 kΩ ÷ (1 kΩ + 1 kΩ) = 2.5 V.'}}},
  'The sums':{sliders:[{id:'rt',name:'Top resistor',min:0,max:PARTS.length-1,step:1,value:2,show:i=>ohms(PARTS[i])},{id:'rb',name:'Bottom resistor',min:0,max:PARTS.length-1,step:1,value:2,show:i=>ohms(PARTS[i])}],steps:[
    {title:'Add the resistors',lines:['The current goes through one, then the other. So add them.']},
    {title:'Find the current',answer:'volts ÷ ohms',lines:['This is Ohm’s law. The same current goes through both.']},
    {title:'Find the voltage',answer:'amps × ohms',lines:['Ohm’s law again, on the bottom resistor only.']},
    {title:'The short way',lines:['5 V × bottom ÷ both. It’s the bottom one’s share of the 5 V.']}],
   picture:(step,{rt,rb})=>{const top=PARTS[rt],bottom=PARTS[rb],rows=sums(top,bottom);return {svg:working(rows,step,{top,bottom,lit:[['top','bottom'],['current'],['bottom','middle'],['bottom','middle']]}),says:rows[step][1]}}},
  Why:{steps:[
    {title:'The motor joins the bottom half',lines:['It goes from the middle to 0 V. So it’s side by side with the bottom resistor.']},
    {title:'Side by side makes less',answer:'9.9 Ω',lines:['1 kΩ and 10 Ω together act like 9.9 Ω, because nearly all the current takes the easy way.']},
    {title:'It isn’t half any more',answer:'0.05 V',lines:['Now it’s 1 kΩ on top and 9.9 Ω below. The bottom gets about a hundredth of the 5 V.']},
    {title:'The top one is the limit',answer:'5 mA at most',lines:['All the motor’s current comes through the top 1 kΩ. Even a short circuit would only get 5 V ÷ 1 kΩ = 5 mA.']}],
   picture:step=>{const d=divider(1000,1000,MOTOR,{pair:step===1||step===2});return {svg:d.svg,says:['','1,000 × 10 ÷ (1,000 + 10) = 9.9 Ω.','5 V × 9.9 ÷ (1,000 + 9.9) = 0.05 V.','The motor needs about 50 mA to start.'][step]}}},
  'Motor sums':{sliders:[{id:'mp',name:'Each resistor',min:0,max:PAIR.length-1,step:1,value:0,show:i=>ohms(PAIR[i])}],steps:[
    {title:'Two side by side',answer:'multiply ÷ add',lines:['Multiply the two, then divide by the two added up.']},
    {title:'Find the current',answer:'volts ÷ ohms',lines:['Add the top resistor, then do 5 V ÷ that. It splits at the middle.']},
    {title:'Find the voltage',answer:'amps × ohms',lines:['Use the combined ohms from step 1, not the bottom resistor.']},
    {title:'The motor’s share',answer:'volts ÷ ohms',lines:['It needs about 0.05 A to start. Compare.']}],
   picture:(step,{mp})=>{const R=PAIR[mp],rows=motorSums(R);return {svg:working(rows,step,{top:R,bottom:R,load:MOTOR,lit:[['bottom','motor'],['current'],['middle'],['motor']]}),says:rows[step][1]}}},
  Smaller:{sliders:[{id:'pair',name:'Each resistor',min:0,max:PAIR.length-1,step:1,value:5,show:i=>ohms(PAIR[i])}],steps:[
    {title:'Use smaller resistors?',answer:'it starts',set:{pair:5},lines:['At 10 Ω the motor starts, but on 1.7 V, not 2.5 V.']},
    {title:'They get hot',answer:'1.1 W',set:{pair:5},lines:['Common ones are rated ¼ W. At 10 Ω, the top one would burn.']},
    {title:'They waste power',answer:'250 mA',set:{pair:5},lines:['That’s two 10 Ω resistors with no motor attached.']},
    {title:'It won’t stay put',sliders:[{id:'draw',name:'Current it takes',min:20,max:160,step:5,value:60,show:n=>n+' mA'}],lines:['Slow it down and it takes more current, so the voltage drops.']}],
   picture:(step,{pair,draw})=>{
    if(step===3){const v=2.5-draw/1000*5,d=divider(10,10,v/(draw/1000),{state:draw<90?'spinning freely':draw<150?'working hard':'nearly stuck'});return {svg:d.svg,says:`2.5 V − ${draw} mA × 5 Ω = ${volt(v)}.`}}
    const R=PAIR[pair],d=divider(R,R,step===2?Infinity:MOTOR);
    return {svg:d.svg,says:step===2?`5 V ÷ ${ohms(2*R)} = ${milli(V/(2*R))}, doing nothing.`:`Motor: ${volt(d.volts)}. Top resistor: ${watts(d.topWatts)} of heat.`};
   }},
  Instead:{steps:[
    {title:'A buck converter',answer:'best for steady',lines:['Set it to 2.5 V with the motor off. It holds that as the current changes, and wastes little.']},
    {title:'Switch it on and off fast',answer:'speed control',sliders:[{id:'duty',name:'On for',min:0,max:100,step:5,value:50,show:n=>n+'%'}],lines:['An Uno tells a transistor when to switch. Half on averages 2.5 V.']},
    {title:'Always add a diode',lines:['When a motor switches off, it kicks back a high voltage. The diode gives that a safe way round.','Never run the motor straight from an Uno pin.']},
    {title:'A linear regulator',answer:'simple but warm',lines:['It holds 2.5 V too, but burns off the rest as heat. Pick one that can carry the motor’s starting current.']}],
   picture:(step,{duty})=>step===0?{svg:buck()}:step===1?{svg:pulse(duty),says:`5 V × ${duty}% = ${+(V*duty/100).toFixed(2)} V on average.`}:step===2?{svg:diode()}:{svg:heat(),says:'(5 − 2.5) V × 0.2 A = 0.5 W of heat.'}},
  Signals:{sliders:[{id:'load',name:'What you connect',min:0,max:LOADS.length-1,step:1,value:6,show:i=>ohms(LOADS[i])+(i===0?', the motor':i===6?', a meter':'')}],steps:[
    {title:'So what’s a divider for?',answer:'signals',set:{load:6},lines:['Things that only read a voltage take almost no current. A meter is about 10 MΩ, so the 2.5 V stays put.']},
    {title:'A handy rule',answer:'10 times',set:{load:3},lines:['Keep what you connect at least 10 times the bottom resistor. Then the voltage drops by 5% or less.']},
    {title:'Good jobs for one',link:['project-power-supplies.html#lab-2','The divider lab →'],set:{load:6},lines:['Turning a 5 V signal down for a 3.3 V board, or reading a light sensor.']}],
   picture:(_,{load})=>{const R=LOADS[load],d=divider(1000,1000,R,{name:load?'load':'motor'});return {svg:d.svg,says:`${ohms(R)} attached: the middle is at ${volt(d.volts)}.`}}}}};
})();
