// Night light, grown one part at a time: a resistor, an LED, a light sensor, a transistor, more LEDs, a capacitor. Shared drawing code is in ../board.js.
(()=>{
const {T,frame,svg,draw,symbol,at,xy,text,dot}=window.bench,mid='text-anchor:middle;',RED='#ff5a5a',GOLD='#ffd257',VIOLET='#c9a6ff',GREEN='#5fe0a0',WIRE='#b9c6cf',INK=`stroke="${WIRE}" stroke-width="2.5" fill="none" stroke-linecap="round" stroke-linejoin="round"`;
const wire=(a,b,colour,id,bow)=>({kind:'wire',id,legs:{a,b},colour,bow}),ohm=(id,a,b,value)=>({kind:'resistor',id,legs:{a,b},value}),led=(id,long,short)=>({kind:'led',id,legs:{long,short},colour:RED});
const line=(step,id,...points)=>({kind:'line',step,id,points}),rail=(sign,...points)=>({kind:'line',step:0,rail:sign,points}),put=(step,part)=>({...part,step});
// --- Two parts no other page draws: a light sensor, and a small electrolytic capacitor.
draw.ldr=({legs})=>{const a=at(legs.a),b=at(legs.b),x=(a.x+b.x)/2,y=a.y;return `<path d="M${a.x} ${y}H${b.x}" stroke="#b9c6cf" stroke-width="3"/><circle class="lit" cx="${x}" cy="${y}" r="21" fill="#7a3b22" stroke="#ffc07a" stroke-width="2.5"/><path d="M${x-12} ${y-9}h22v6h-20v6h20v6h-22" fill="none" stroke="#ffe0b8" stroke-width="2.5"/>${dot(a)}${dot(b)}`};
draw.tub=({legs,value})=>{const a=at(legs.plus),b=at(legs.minus),x=(a.x+b.x)/2,y=a.y,s=Math.sign(b.x-a.x);return `<circle class="lit" cx="${x}" cy="${y}" r="30" fill="#243447" stroke="#ffb45e" stroke-width="2.5"/><path d="M${x+s*19} ${y-23}A30 30 0 0 ${s>0?1:0} ${x+s*19} ${y+23}Z" fill="#c4d2dc"/>${text(x,y+20,value,'fill:#fff;font-weight:600;font-size:12px;paint-order:stroke;stroke:#243447;stroke-width:4px')}${text(x-s*17,y-9,'+','fill:#ffb45e;font-weight:700;font-size:17px')}${dot(a)}${dot(b)}`};
const NAME='fill:#eaf6ff;font-weight:600;font-size:16px;';
symbol.ldr=o=>{const [x,y]=xy(o.legs.a),[,z]=xy(o.legs.b),m=(y+z)/2;return `<path d="M${x} ${y}V${m-27}M${x} ${m+27}V${z}" ${INK}/><rect class="lit" x="${x-11}" y="${m-27}" width="22" height="54" fill="#0d141d" stroke="#ffc07a" stroke-width="2.5"/><path d="M${x-46} ${m-34}l26 20m-3 -9l3 9l-9 0M${x-46} ${m-14}l26 20m-3 -9l3 9l-9 0" stroke="#ffc07a" stroke-width="2" fill="none"/>${o.value?text(x-56,m+34,o.value,NAME):''}`};
symbol.tub=o=>{const [x,y]=xy(o.legs.plus),[,z]=xy(o.legs.minus),m=(y+z)/2;return `<path d="M${x} ${y}V${m-7}M${x} ${m+7}V${z}" ${INK}/><path class="lit" d="M${x-18} ${m-7}h36M${x-18} ${m+7}h36" stroke="#ffb45e" stroke-width="5"/>${text(x-26,m-12,'+','fill:#ffb45e;font-weight:700;font-size:20px')}${text(x+26,m+6,o.value,NAME+'text-anchor:start')}`};
// --- The sums. Volts, ohms and seconds, with currents in milliamps. A red LED is taken as a steady 1.8 V.
const V=5,RED_V=1.8,SHUT=.1,R1=1000,TOP=20000,BRIGHT=1000,DARK=100000,HEAT=.0259,LEAK=1.4e-14,GAIN=150;
const collector=v=>LEAK*Math.exp(v/HEAT)*1000,full=n=>n*(V-RED_V-SHUT)/R1*1000;
/** The middle of the divider, and every current. `lamps` is how many LEDs the transistor works, 0 for no transistor. */
const work=(sensor,lamps=0,top=TOP)=>{
 let low=0,high=V;const spare=v=>(V-v)/top*1000-v/sensor*1000-(lamps?collector(v)/GAIN:0);
 for(let i=0;i<60;i++){const v=(low+high)/2;if(spare(v)>0)low=v;else high=v}
 const middle=low,base=lamps?collector(middle)/GAIN:0;
 return {middle,top:(V-middle)/top*1000,sensor:middle/sensor*1000,base,lamps:lamps?Math.min(full(lamps),collector(middle)):0};
};
/** What happens after the light goes, second by second, with a capacitor on the middle. */
const wait=(farads,seconds,from=BRIGHT,to=DARK)=>{
 let v=work(from,3).middle,t=0;const dt=5e-4,all=[[0,v]];
 while(t<seconds){const base=collector(v)/GAIN;v+=dt/farads*((V-v)/TOP-v/to-base/1000);t+=dt;all.push([t,v,base])}
 return all;
};
const FADE=wait(470e-6,3),after=(t,run=FADE)=>{const [,v]=run[Math.max(0,Math.min(run.length-1,Math.round(t/5e-4)))],lamps=Math.min(full(3),collector(v)),base=collector(v)/GAIN;return {middle:v,top:(V-v)/TOP*1000,sensor:v/DARK*1000,base,lamps,store:Math.max(0,(V-v)/TOP*1000-v/DARK*1000-base)}};
const volt=v=>v<.005?'0 V':v<.995?v.toFixed(2)+' V':v.toFixed(1)+' V',milli=i=>i<.005?'0 mA':i<.995?i.toFixed(2)+' mA':i.toFixed(1)+' mA',ohms=r=>r>=1e6?r/1e6+' MΩ':r>=1000?+(r/1000).toPrecision(2)+' kΩ':Math.round(r)+' Ω',glow=i=>i<.02?0:Math.min(1,.2+.8*Math.sqrt(i/3.2));
// The light slider runs from dark (0) to bright (10). The sensor's ohms fall tenfold for every five.
const sensor=s=>DARK*Math.pow(BRIGHT/DARK,s/10),LIGHT={id:'light',name:'Light on the sensor',min:0,max:10,step:.5,value:10,show:s=>`${s<3.5?'dark':s<7.5?'dim':'bright'}, ${ohms(sensor(s))}`};
// --- The live circuit: only what you have built so far, with every voltage and current on it.
const say=(x,y,s,colour,anchor='start',size=19)=>T(x,y,s,`text-anchor:${anchor};fill:${colour};font-weight:700;font-size:${size}px;paint-order:stroke;stroke:#0d141d;stroke-width:6px`);
const live=(stage,now)=>{
 const lamps=stage<2?0:stage<5?1:3,each=now.each,on=each>.02,COLS=[395,520,645],chain=COLS.slice(0,Math.max(1,lamps));
 const shown=c.schematic.filter(o=>o.rail||o.stage<=stage),fresh=o=>o.stage===stage;
 const run=(i,...points)=>i<.005?'':`<path class="flow" d="M${points.join('L')}" fill="none" stroke="${i<1?VIOLET:GOLD}" stroke-width="${i<1?3:5}" stroke-linejoin="round" stroke-dasharray="9 7"/>`;
 const meter=stage<3,end=stage===1?150:250;
 return `<svg viewBox="0 0 760 600" role="img" aria-label="Stage ${stage}. ${stage>2?`The middle is at ${volt(now.middle)}. `:''}Each light has ${milli(each)}."><rect x="2" y="2" width="756" height="596" rx="10" fill="#0d141d" stroke="#2b3c4e"/>
${lamps?chain.map(x=>`<circle cx="${x}" cy="200" r="44" fill="${RED}" opacity="${(glow(each)*.5).toFixed(2)}"/>`).join(''):''}
${shown.map(o=>`<g class="bit ${fresh(o)?'now':'in'}">${symbol[o.kind](o.kind==='ldr'?{...o,value:''}:o)}</g>`).join('')}
${meter?`<path d="M395 ${end}V550" ${INK}/><circle cx="395" cy="400" r="47" fill="#10202e" stroke="${GREEN}" stroke-width="3"/>${say(395,396,milli(each),GREEN,'middle',21)}${say(395,418,'meter','#9db2c0','middle',15)}`:''}
${chain.map(x=>run(each,`${x},50`,`${x},${meter?353:270}`)).join('')}${meter?run(each,'395,447','395,550'):''}
${chain.map(x=>say(x+14,80,milli(each),each<1?VIOLET:GOLD)+say(x+18,126,volt(each*R1/1000),GREEN)+(lamps?say(x-22,228,volt(on?RED_V:0),GREEN,'end'):'')).join('')}
${stage===3?say(412,304,'not joined to 0 V yet','#9db2c0','start',17):''}
${stage>2?`${run(now.top,'130,50','130,370')}${run(now.sensor,'130,370','130,550')}${say(146,80,milli(now.top),VIOLET)}${say(146,345,'middle '+volt(now.middle),GREEN,'start',22)}${say(146,530,milli(now.sensor),VIOLET)}${say(76,458,'sensor','#eaf6ff','middle',16)}${say(76,480,ohms(now.ohms),'#ffc07a','middle',18)}`:''}
${stage>3?`${run(now.base,'130,370','330,370')}${say(290,396,milli(now.base),VIOLET,'middle',17)}${lamps>1&&on?run(each*2,'645,270','395,270'):''}${run(now.lamps,'395,270','395,550')}${say(412,520,milli(now.lamps),now.lamps<1?VIOLET:GOLD)}${say(428,362,on?(now.lamps<full(lamps)*.98?'part open':'switched on'):'switched off',on?GREEN:'#9db2c0','start',18)}`:''}
${stage>3&&now.lamps>=full(lamps)*.98?say(428,386,'keeps '+volt(SHUT),GREEN,'start',17):''}
${stage>5?`${run(now.store,'230,370','230,550')}${now.store>.005?say(246,530,milli(now.store),VIOLET):''}${say(256,458,volt(now.middle),GREEN,'start',17)}`:''}
${say(30,36,'+5 V','#ff6b6b','start',19)}${say(30,582,'0 V','#6fa8ff','start',19)}${T(740,582,'green: volts · gold: milliamps · violet: tiny currents','text-anchor:end;font-size:16px')}</svg>`;
};
const stageAt=(stage,{light,dark})=>{
 if(stage===1)return {each:V/R1*1000};
 if(stage===2)return {each:(V-RED_V)/R1*1000};
 if(stage===6){const o=dark<=0?work(BRIGHT,3):after(dark);return {store:0,...o,each:o.lamps/3,ohms:dark<=0?BRIGHT:DARK}}
 const lamps=[0,1,3][stage-3],o=work(sensor(light),lamps);return {...o,each:lamps?o.lamps/lamps:0,ohms:sensor(light)};
};
// --- A sum on a card: the rule in words, then your numbers, then the answer.
const card=(title,rule,numbers,answer,note='')=>frame(`${title}. ${rule}. ${numbers} = ${answer}.`,`${T(335,62,title,mid+'fill:#8dd4ff;font-weight:600;font-size:23px')}${T(335,130,rule,mid+'fill:#cfeaff;font-size:25px')}<path d="M90 168H580" stroke="#304154" stroke-width="2"/>${T(335,242,numbers,mid+`fill:#fff;font-weight:600;font-size:${numbers.length>34?25:31}px`)}${T(335,352,'= '+answer,mid+`fill:${GOLD};font-weight:700;font-size:60px`)}${T(335,440,note,mid+'font-size:20px')}`);
const room=s=>{
 const o=work(sensor(s),3),i=o.lamps/3,sky=`hsl(212 ${30+s*3}% ${6+s*6}%)`;
 return {svg:frame(`${s<3.5?'Dark':'Light'} outside. The night light is ${i>.02?'on':'off'}.`,`<rect x="60" y="60" width="230" height="300" rx="8" fill="${sky}" stroke="#9cb4c6" stroke-width="5"/><path d="M175 60V360M60 210H290" stroke="#9cb4c6" stroke-width="5"/>${s>=5?`<circle cx="232" cy="125" r="28" fill="#ffd257" opacity="${(s/10).toFixed(2)}"/>`:`<path d="M240 98a30 30 0 1 0 14 50a24 24 0 0 1 -14 -50Z" fill="#dbe7ee"/>`}
${Array.from({length:3},(_,k)=>`<circle cx="${400+k*88}" cy="210" r="66" fill="${RED}" opacity="${(glow(i)*.28).toFixed(2)}"/><circle cx="${400+k*88}" cy="210" r="25" fill="${RED}" fill-opacity="${(.1+.9*glow(i)).toFixed(2)}" stroke="${RED}" stroke-width="3"/>`).join('')}
${T(175,410,`sensor ${ohms(sensor(s))}`,mid+'fill:#ffc07a;font-weight:600;font-size:22px')}${T(488,330,i>.02?'on':'off',mid+`fill:${i>.02?'#fff':'#9db2c0'};font-weight:700;font-size:32px`)}${T(335,475,i>.02?`${milli(o.lamps)} for the three lights`:'Enough light, so it stays off',mid+'fill:#cfeaff;font-size:22px')}`)};
};
const TOPS=[10000,20000,47000,100000],SWAP=[470,1000,2200,4700,10000],COLOURS=[['red',1.8],['green',2.1],['blue',3]],CAPS=[22,220,470,4700],seconds=t=>t<.095?t.toFixed(2)+' s':t<1.95?t.toFixed(1)+' s':Math.round(t)+' s';
const big=(at,label,...path)=>({kind:'big',at,label,path}),tiny=(at,label,...path)=>({kind:'tiny',at,label,path}),none=(at,label)=>({kind:'none',at,label});
const st=(stage,o)=>({...o,stage});
const top=t=>{if(t<0)return 3.7;const i=Math.max(.00035,after(t).lamps/3);return Math.max(SHUT,V-i-(RED_V+.0518*Math.log(i/3.1)))};
const c=window.circuits['night-light']={
 work,later:after,
 project:true,back:['projects.html','All projects'],name:'Night light',lead:'Comes on by itself in the dark. You build it one part at a time.',
 tabs:['Goal','Parts','Plan','Build','Sums','Fix','Next'],after:['Plan','See the numbers'],
 title:'Six stages, and a reading after each one',columns:30,light:'on',
 safe:'Supply off every time you add a part. Take the reading at each stage before you go on.',
 alt:'Three red LEDs, a light sensor, a transistor, five resistors and a capacitor on a breadboard.',
 kit:[['3','1 kΩ'],['2','10 kΩ'],['3','red LEDs'],['1','light sensor (photoresistor)'],['1','2N2222A transistor'],['1','470 µF, 10 V or more'],['1','breadboard'],['7','wires'],['1','spare wire, for the meter'],['1','multimeter'],['1','bench supply']],
 steps:[
  {text:'Supply <b>off</b>. Set it to 5.0 V, limit 50 mA. + to the top red rail, − to the top blue rail. A wire joins the two − rails. Leave a spare wire in −, for the meter’s black probe.',add:[wire('-t1','-b1','black','zero')]},
  {text:'<b>Stage 1: a resistor.</b> 1 kΩ from the top + to [i20]. Set the meter to mA. Red probe on the leg in [i20], black on −. Supply <b>on</b>: about 5 mA. Supply <b>off</b>.',add:[ohm('R1','+t20','i20','1 kΩ')]},
  {text:'<b>Stage 2: a light.</b> LED long leg [h20], short leg [h18]. Red probe on the short leg, black on −. Supply <b>on</b>: it lights, and the meter drops to about 3.2 mA. Supply <b>off</b>.',add:[led('L1','h20','h18')]},
  {text:'<b>Put the meter back to volts</b>, and move its red lead back too. On mA it’s almost a plain wire, so it would short the next thing you touch.',add:[]},
  {text:'<b>Stage 3: a light sensor.</b> 10 kΩ from the top + to [i3]. 10 kΩ from [h3] to [h7]. Sensor in [i7] and [i10], either way round. A wire from [j10] to −.',add:[ohm('R2','+t3','i3','10 kΩ'),ohm('R3','h3','h7','10 kΩ'),{kind:'ldr',id:'LDR',legs:{a:'i7',b:'i10'}},wire('j10','-t10','black','back')]},
  {text:'<b>Read the middle.</b> Red on the leg in [h7], black on −. Supply <b>on</b>: about 0.2 V in good light. Cover the sensor: it climbs towards 4 V. Supply <b>off</b>.',add:[]},
  {text:'<b>Stage 4: a switch.</b> Find E, B and C with the meter’s transistor socket, NPN side: the right way round reads highest. E in [e11], B in [e12], C in [e13].',add:[{kind:'npn',id:'Q',legs:{E:'e11',B:'e12',C:'e13'}}]},
  {text:'<b>Join it up.</b> [c11] to the bottom −. [f7] to [c12]. [g18] to [c13]. Supply <b>on</b>, cover the sensor: the LED lights. The middle now stops at about 0.7 V. Supply <b>off</b>.',add:[wire('c11','-b9','black','emit'),wire('f7','c12','yellow','base'),wire('g18','c13','purple','pull')]},
  {text:'<b>Stage 5: more light.</b> 1 kΩ from + to [i24] and to [i28]. LEDs: long [h24], short [h22]; long [h28], short [h26]. Wires [f18] to [f22] and [g22] to [g26].',add:[ohm('R4','+t24','i24','1 kΩ'),led('L2','h24','h22'),ohm('R5','+t28','i28','1 kΩ'),led('L3','h28','h26'),wire('f18','f22','purple','bus1'),wire('g22','g26','purple','bus2')]},
  {text:'<b>Read all three.</b> Cover the sensor with a pen lid, and supply <b>on</b>. Measure volts across each 1 kΩ: about 3.1 V. Across 1 kΩ, volts and milliamps are the same number. Supply <b>off</b>.',add:[]},
  {text:'<b>Stage 6: a short wait.</b> 470 µF: long leg [a12], striped leg [a11]. The stripe must be on the 0 V side. Backwards, it can burst.',add:[{kind:'tub',id:'C',legs:{plus:'a12',minus:'a11'},value:'470 µF'}]},
  {text:'Check the stripe once more. Supply <b>on</b>. Wave a hand over the sensor: nothing. Cover it and count to one.',add:[]}],
 done:'It comes on about a second after dark.',wrong:'Not right? Supply off, and go to the Fix tab.',
 size:[760,600],notes:[[46,36,'+5 V','big'],[40,582,'0 V','big'],[190,352,'the middle','']],
 schematic:[rail('+','40,50','130,50','395,50','520,50','645,50','720,50'),rail('-','40,550','130,550','230,550','395,550','720,550'),
  st(1,put(1,ohm('R1','395,50','395,150','1 kΩ'))),st(2,put(2,led('L1','395,150','395,250'))),
  st(3,put(4,ohm('R2','130,50','130,150','10 kΩ'))),st(3,put(4,ohm('R3','130,150','130,250','10 kΩ'))),st(3,line(4,null,'130,250','130,370')),st(3,{kind:'ldr',step:4,id:'LDR',legs:{a:'130,370',b:'130,480'},value:'sensor'}),st(3,line(4,'back','130,480','130,550')),
  st(4,{kind:'npn',step:6,id:'Q',legs:{B:'330,370',C:'395,300',E:'395,440'}}),st(4,line(7,'base','130,370','230,370','330,370')),st(4,line(7,'pull','395,250','395,270','395,300')),st(4,line(7,'emit','395,440','395,550')),
  st(5,put(8,ohm('R4','520,50','520,150','1 kΩ'))),st(5,put(8,led('L2','520,150','520,250'))),st(5,put(8,ohm('R5','645,50','645,150','1 kΩ'))),st(5,put(8,led('L3','645,150','645,250'))),st(5,line(8,'bus1','395,270','520,270','520,250')),st(5,line(8,'bus2','520,270','645,270','645,250')),
  st(6,{kind:'tub',step:10,id:'C',legs:{plus:'230,370',minus:'230,480'},value:'470 µF'}),st(6,line(10,null,'230,480','230,550'))],
 currents:[
  {title:'In the light',answer:'0.24 mA',light:'',alt:'A small current goes down through the sensor. The lights have none.',lines:['The sensor is an easy way down, so it takes the whole 0.24 mA. The middle sits at 0.24 V, too low to wake the transistor.'],flows:[tiny([180,330],'0.24 mA','130,50','130,550'),none([300,398],'0 mA'),none([455,500],'0 mA')]},
  {title:'Just gone dark',answer:'fills for 1 s',light:'',alt:'The small current goes into the capacitor instead.',lines:['The sensor nearly shuts. The same small current now fills the capacitor, so the middle climbs slowly.'],flows:[tiny([180,330],'0.2 mA','130,50','130,370','230,370','230,418'),none([300,398],'0 mA'),none([455,500],'0 mA')]},
  {title:'Dark',answer:'0.21 → 9.3 mA',light:'on',alt:'The small current goes into the transistor, which lets 9.3 milliamps through the three lights.',lines:['The capacitor is full, so 0.21 mA goes into the base. It lets 9.3 mA through, over 40 times more.'],flows:[tiny([180,330],'0.21 mA','130,50','130,370','330,370'),big([450,84],'3.1 mA','395,50','395,270'),big([575,84],'3.1 mA','520,50','520,270'),big([690,84],'3.1 mA','645,50','645,270'),big([455,500],'9.3 mA','645,270','395,270','395,550')]}],
 currentNote:'Worked out, not measured. Arrows go from + to −. The electrons go the other way.',
 probe:{tip:'i18',clip:'-t13',tag:[600,330],clipTag:[400,350],settings:['500 ms','Trigger','Falling, 2 V, Normal'],note:'Worked out with a simulation, not measured.',screens:[
  {alt:'The voltage stays at about 3.7 volts for most of a second after dark, then falls to about 0.1 volts.',from:-1.5,across:.5,trace:top,lines:[0],notes:[[.08,6.4,'covered'],[-1.4,4.1,'off: about 3.7 V'],[1.25,.9,'on: about 0.1 V']]},
  {alt:'Without the capacitor it falls at once. With it, it falls about a second later.',from:-1.5,across:.5,trace:top,ghost:t=>t<0?3.7:SHUT,lines:[0],notes:[[.08,6.4,'covered'],[-1.4,2.3,'dashed: no capacitor'],[1.1,2.3,'about 1 s later']]}],steps:[
  {title:'Where to attach',answer:'i18 and − rail',lines:['Supply off. Tip on a short wire in i18, the top of the transistor. Clip on a short wire in −. Only ever clip to 0 V: it joins to earth inside the scope.']},
  {title:'Set it up',answer:'500 ms a square',lines:['Supply on, sensor in the light. Then cover it.']},
  {title:'What you’ll see',answer:'3.7 to 0.1 V',lines:['High means off. Switched on, the transistor pulls that point to nearly 0 V. It’s 3.7 V, not 5, because the LED keeps some even for the probe’s tiny current.']},
  {title:'Take the capacitor out',answer:'no wait',lines:['Supply off first. Now it drops the moment you cover the sensor.']}]},
 pages:{
  Goal:{sliders:[LIGHT],steps:[
    {title:'What it does',lines:['Slide the light down. When the room gets dark, three lights come on.']},
    {title:'You build it in six stages',answer:'and measure each',lines:['Resistor, light, sensor, switch, more lights, short wait. Each one changes a voltage or a current you can see on your meter.']},
    {title:'Is it safe?',answer:'yes, at 5 V',link:['bench-safety.html#Before','The six checks →'],lines:['It uses about 10 mA. Keep the 50 mA limit on, and put the capacitor’s stripe to 0 V.']},
    {title:'Before you start',answer:'60 min',lines:['Nobody has built this one yet. The numbers are worked out, so expect yours to be a bit different.']}],picture:(_,{light})=>room(light)},
  Plan:{steps:[
    {title:'A resistor',answer:'5 mA',lines:['All 5 V is across 1 kΩ. 5 V ÷ 1 kΩ = 5 mA.']},
    {title:'Add a light',answer:'5 → 3.2 mA',lines:['The LED keeps 1.8 V, so the resistor only gets 3.2 V. Less push, less current.']},
    {title:'Add a light sensor',answer:'0.24 → 4.2 V',set:{light:10},lines:['Less light, more ohms. The two 10 kΩ and the sensor share the 5 V, so the middle moves.'],sliders:[LIGHT]},
    {title:'Add a transistor',answer:'0.2 → 3.1 mA',set:{light:2},lines:['0.2 mA is too little for an LED, but enough to switch a transistor. That carries the LED’s 3.1 mA.'],sliders:[LIGHT]},
    {title:'Add two more lights',answer:'3.1 → 9.3 mA',set:{light:0},lines:['Each still gets 3.1 mA. They add up in the transistor.'],sliders:[LIGHT]},
    {title:'Add a capacitor',answer:'waits 1 s',set:{dark:.5},lines:['It has to fill before the middle can rise, so a quick shadow does nothing.'],sliders:[{id:'dark',name:'Time since it went dark',min:0,max:2,step:.05,value:.5,show:t=>t.toFixed(2)+' s'}]}],
   picture:(i,given)=>{const now=stageAt(i+1,given);return {svg:live(i+1,now),says:i<2?'':i===2?`5 V × ${ohms(now.ohms)} ÷ (20 kΩ + ${ohms(now.ohms)}) = ${volt(now.middle)}`:i===5?(now.each>.02?`The middle has reached ${volt(now.middle)}, so the lights are ${now.lamps<full(3)*.98?'coming on':'on'}.`:`The middle is at ${volt(now.middle)}. It needs about 0.65 V.`):now.each>.02?`The middle stops at ${volt(now.middle)}: the transistor won’t let it rise much further.`:`The middle is at ${volt(now.middle)}. The transistor needs about 0.65 V.`}}},
  Sums:{steps:[
    {title:'Resistor',answer:'I = V ÷ R',lines:['Volts push, ohms hold back. With kΩ, the answer comes out in mA.'],sliders:[{id:'one',name:'Resistor',min:0,max:4,step:1,value:1,show:i=>ohms(SWAP[i])}]},
    {title:'Light',answer:'I = (V − LED) ÷ R',lines:['Take off what the LED keeps, then do the same sum.'],sliders:[{id:'hue',name:'LED',min:0,max:2,step:1,value:0,show:i=>`${COLOURS[i][0]}, keeps ${COLOURS[i][1].toFixed(1)} V`}]},
    {title:'Sensor',answer:'share of 5 V',lines:['The sensor gets its share of the 5 V: its ohms out of all the ohms.'],sliders:[{...LIGHT,id:'lit'}]},
    {title:'Transistor',answer:'how many times?',lines:['Current in, against current it must carry. A 2N2222A manages at least 75 times at 10 mA.'],sliders:[{id:'top',name:'The 20 kΩ, swapped for',min:0,max:3,step:1,value:1,show:i=>ohms(TOPS[i])}]},
    {title:'More lights',answer:'just add',lines:['Side by side, each light has its own path. What flows through them all meets in the transistor.'],sliders:[{id:'many',name:'Lights',min:1,max:5,step:1,value:3,show:n=>n}]},
    {title:'Wait',answer:'t = C × V ÷ I',lines:['How much it holds, times how far it must climb, divided by what fills it.'],sliders:[{id:'store',name:'Capacitor',min:0,max:3,step:1,value:2,show:i=>CAPS[i].toLocaleString('en-GB')+' µF'}]}],
   picture(i,{one,hue,lit,top,many,store}){
    if(i===0){const r=SWAP[one];return {svg:card('Ohm’s law','current = volts ÷ ohms',`5 V ÷ ${ohms(r)}`,milli(5000/r),'Double the ohms, half the current.')}}
    if(i===1){const [name,v]=COLOURS[hue];return {svg:card(`A ${name} LED`,'current = (supply − LED) ÷ ohms',`(5 − ${v.toFixed(1)}) V ÷ 1 kΩ`,milli(V-v),`The resistor gets ${(V-v).toFixed(1)} V. The LED keeps ${v.toFixed(1)} V.`)}}
    if(i===2){const r=sensor(lit),v=work(r).middle;return {svg:card('The middle, with no transistor','middle = 5 V × sensor ÷ (20 kΩ + sensor)',`5 V × ${+(r/1000).toPrecision(2)} ÷ (20 + ${+(r/1000).toPrecision(2)})`,volt(v),v>.65?'Over 0.65 V, so a transistor would switch on.':'Under 0.65 V, so a transistor would stay off.')}}
    if(i===3){const b=(V-.7)/(TOPS[top]/1000),x=full(3)/b;return {svg:card('Current into the base','(5 V − 0.7 V) ÷ top resistor',`4.3 V ÷ ${ohms(TOPS[top])}`,milli(b),`9.3 mA ÷ ${milli(b)} = ${Math.round(x)} times. ${x<50?'Easily done.':x<75?'Only just.':'Too much to ask.'}`)}}
    if(i===4)return {svg:card('Through the transistor','total = lights × current in each',`${many} × 3.1 mA`,milli(many*3.1),'The transistor keeps 0.1 V, so each light gets 3.1 mA, not 3.2.')};
    const t=CAPS[store]*1e-6*.4/.00022;return {svg:card('How long it waits','time = capacitor × climb ÷ current',`${CAPS[store].toLocaleString('en-GB')} µF × 0.4 V ÷ 0.22 mA`,seconds(t),'It climbs from 0.24 V to about 0.65 V.')};
   }},
  Next:{steps:[
    {title:'Make it wait longer',lines:['Supply off, then swap the 470 µF. The 4,700 µF one waits long enough to count.'],sliders:[{id:'swap',name:'Capacitor',min:0,max:3,step:1,value:3,show:i=>CAPS[i].toLocaleString('en-GB')+' µF'}]},
    {title:'Choose how dark is dark',lines:['It comes on when the sensor passes about 3 to 4 kΩ. Swap the two 10 kΩ for one bigger resistor and it waits for a darker room.'],sliders:[{id:'pick',name:'Top resistor',min:0,max:2,step:1,value:1,show:i=>ohms(TOPS[i])}]},
    {title:'Watch it on the scope',lines:['Open the Build tab and choose Scope. You’ll see the wait as a flat line, then a drop.']},
    {title:'Go deeper on the wait',link:['rc-circuit.html','RC circuit →'],lines:['The RC page shows why a capacitor fills quickly at first, then slows down.']}],
   picture(i,{swap,pick}){
    if(i===0)return {svg:svg(c,{glow:['C'],values:{C:CAPS[swap]+' µF'}}),says:`${CAPS[swap].toLocaleString('en-GB')} µF × 0.4 V ÷ 0.22 mA = about ${seconds(CAPS[swap]*1e-6*.4/.00022)}.`};
    if(i===1){const r=TOPS[pick];return {svg:svg(c,{glow:['R2','R3','LDR']}),says:`0.65 V ÷ 4.35 V × ${ohms(r)} = ${ohms(r*.65/4.35)}. It starts to come on above that.`}}
    return {svg:i===2?svg(c,{glow:['pull','L1']}):live(6,stageAt(6,{dark:.6}))};
   }}},
 fix:[
  {title:'The meter says 0 mA',lines:['Its red lead may be in the volts socket. Turn the LED round too: long leg in h20. Still 0? The meter’s fuse may have gone.'],glow:['R1','L1']},
  {title:'The middle never moves',lines:['Check the sensor’s legs are in i7 and i10, and that j10 goes to −. Then measure the sensor by itself, on ohms.'],glow:['LDR','R2','R3','back']},
  {title:'The lights never come on',lines:['Cover the sensor and read the middle. Near 4 V, the base isn’t joined. At 0.7 V, check E and C aren’t swapped, and the wire to c13.'],glow:['Q','base','emit','pull']},
  {title:'The lights never go off',lines:['Shine a torch on the sensor. If they go off, the room is too dim for it. Turn the LEDs away from the sensor as well.'],glow:['LDR','Q']},
  {title:'The capacitor is warm',lines:['Supply off at once, and move back. It’s probably backwards: the striped leg goes in a11. Let it cool, then throw it away.'],glow:['C']}]};
})();
