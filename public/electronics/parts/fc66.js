// fc66, the light-sensing relay board: its one-screen page. Shared drawing code is in ../board.js.
(()=>{
const {T,frame,blocks,draw,symbol,at,xy,dot}=window.bench,GOLD='#ffd257',BLUE='#8dd4ff',GREEN='#5fe0a0',RED='#ff8080',GREY='#5d7182',WIRE='#b9c6cf',mid='text-anchor:middle;',END=30;
const wire=(a,b,colour,id)=>({kind:'wire',id,legs:{a,b},colour}),line=(step,id,...points)=>({kind:'line',step,id,points}),rail=(sign,...points)=>({kind:'line',step:0,rail:sign,points});
const L=(d,colour=WIRE,w=2.5,o='')=>`<path d="${d}" fill="none" stroke="${colour}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${o}/>`,word=(x,y,s,o='')=>T(x,y,s,`${mid}fill:#edf7ff;font-weight:600;font-size:20px;${o}`);
const lamp=(x,y,on,r=24)=>`${on?`<circle cx="${x}" cy="${y}" r="${r*1.6}" fill="${GOLD}" opacity=".22"/>`:''}<circle cx="${x}" cy="${y}" r="${r}" fill="${on?GOLD:'#141c27'}" stroke="${on?'#fff0b8':GREY}" stroke-width="3"/>`;
const face=(x,y,r)=>`<circle class="lit" cx="${x}" cy="${y}" r="${r}" fill="#3a2a1c" stroke="#e6edf2" stroke-width="2.5"/>${L(`M${x-r*.5} ${y-r*.5}h${r}v${r*.33}h${-r}v${r*.33}h${r}v${r*.33}h${-r}`,'#ff9a6b',2.5)}`;
// The photoresistor, on the board and in the schematic.
draw.ldr=({legs})=>{const a=at(legs.a),b=at(legs.b);return `<path d="M${a.x} ${a.y}L${b.x} ${b.y}" stroke="#b9c6cf" stroke-width="3"/>${face((a.x+b.x)/2,(a.y+b.y)/2,22)}${dot(a)}${dot(b)}`};
symbol.ldr=o=>{const [x,y]=xy(o.legs.a),[,z]=xy(o.legs.b),m=(y+z)/2;return `${L(`M${x} ${y}V${m-24}M${x} ${m+24}V${z}`)}<circle class="lit" cx="${x}" cy="${m}" r="33" fill="#141c27" stroke="#9cb4c6" stroke-width="2.5"/><rect x="${x-9}" y="${m-24}" width="18" height="48" fill="#0d141d" stroke="${BLUE}" stroke-width="2.5"/>${L(`M${x-66} ${m-34}l26 16m-9 0l9 0l-4 -8M${x-66} ${m-8}l26 16m-9 0l9 0l-4 -8`,GOLD)}${T(x-65,m+32,'sensor',`${mid}fill:#eaf6ff;font-weight:600`)}`};

/** When the relay is on, as [from, to] in seconds. Dark puts it on at once. Light has to stay for all of `hold` before it lets go. */
const run=(light,trip,hold)=>{
 const bars=[];let on=false,dark=-1;
 for(let i=0;i<=END*20;i++){
  const t=i/20;
  if(light(t)<trip){dark=t;if(!on){on=true;bars.push([t,END])}}
  else if(on&&t-dark>=hold){on=false;bars.at(-1)[1]=t}
 }
 return bars;
};
// Slides from one level to another in a third of a second, as a hand would.
const levels=(first,...changes)=>t=>changes.reduce((now,[when,to])=>t<=when?now:t>=when+.3?to:now+(to-now)*(t-when)/.3,first);

/** Three waveforms one above the other: the light with the trip line, the countdown, and the relay. */
const waves=({alt,light,trip,hold,notes=[],marks=[]})=>{
 const x=t=>122+t*17,y=v=>214-v*1.5,bars=run(light,trip,hold),lane=(top,a,b)=>T(110,top,a,'text-anchor:end;fill:#edf7ff;font-weight:600;font-size:18px')+T(110,top+21,b,'text-anchor:end;font-size:15px');
 let dark=-1;
 const count=Array.from({length:END*20+1},(_,i)=>{const t=i/20;if(light(t)<trip)dark=t;const on=bars.some(([a,b])=>t>=a&&t<b),k=on?Math.max(0,1-(t-dark)/hold):0;return `${x(t).toFixed(1)} ${(322-k*56).toFixed(1)}`}).join('L');
 const left=`<path d="M${x(0)} 322L${count}L${x(END)} 322Z" fill="#c9a6ff" fill-opacity=".22" stroke="#c9a6ff" stroke-width="2.5"/>`;
 return {bars,svg:frame(alt,`<rect x="122" y="64" width="510" height="150" fill="#05070b"/><rect x="122" y="258" width="510" height="64" fill="#05070b"/><rect x="122" y="366" width="510" height="64" fill="#05070b"/>
${[0,5,10,15,20,25,30].map(t=>L(`M${x(t)} 64V214M${x(t)} 258V322M${x(t)} 366V430`,'#1d2935',1.5)+T(x(t),456,t,mid+'font-size:17px')).join('')}${T(377,482,'Seconds',mid+'font-size:18px')}${T(377,506,'Worked out from how it behaves, not measured.',mid+'font-size:15px')}
${lane(130,'Light','on the sensor')}${lane(286,'Countdown','time left')}${lane(394,'Relay','green light')}
<rect x="122" y="${y(trip)}" width="510" height="${214-y(trip)}" fill="${RED}" opacity=".1"/>${L(`M122 ${y(trip)}H632`,RED,2.5,'stroke-dasharray="8 6"')}${T(628,trip>88?y(trip)+20:y(trip)-8,'trip line',`text-anchor:end;fill:${RED};font-weight:600;font-size:17px`)}
${L(`M${Array.from({length:601},(_,i)=>`${x(i/20).toFixed(1)} ${y(light(i/20)).toFixed(1)}`).join('L')}`,GOLD,3.5)}${left}
${L(`M122 424${bars.map(([a,b])=>`H${x(a)}V376H${x(b)}${b<END?'V424':''}`).join('')}${bars.at(-1)?.[1]===END?'':'H632'}`,GREEN,4)}
${marks.map(t=>L(`M${x(t)} 64V430`,'#fff',1.5,'stroke-dasharray="4 6"')).join('')}${bars.map(([a,b])=>b-a>1.6?word((x(a)+x(b))/2,408,'on',`fill:${GREEN};font-size:18px;paint-order:stroke;stroke:#05070b;stroke-width:8px`):'').join('')}${notes.map(([t,s,top=48])=>T(x(t),top,s,`${mid}fill:#edf7ff;font-size:17px`)).join('')}`)};
};
const seconds=n=>`${n} second${n===1?'':'s'}`;

// --- Time. One dark spell from 4 to 10 seconds, then a flash of light in the middle, then a flickering dusk.
const spell=levels(72,[4,12],[10,72]),flash=levels(72,[4,12],[9,72],[11,12],[16,72]);
const dusk=t=>72-Math.min(t,22)*2.4+Math.min(1,Math.max(0,(t-3)/3))*(11*Math.sin(t*2.6)+5*Math.sin(t*5.3));
const time=(step,{hold})=>{
 const light=[spell,spell,flash,dusk,spell][step],w=waves({light,trip:40,hold,
  alt:['It goes dark at 4 seconds and the relay comes on at once.','The light returns at 10 seconds. The countdown runs, and then the relay goes off.','Two seconds of light in the middle of a dark spell.','A wobbling, fading light crosses the trip line several times.','The countdown is the gap to time with a watch.'][step],
  marks:[[4.2],[10.2],[9.2,11.2],[],[10.2]][step],notes:[[[4.2,'dark: on at once']],[[10.2,'light is back']],[[10.2,'2 seconds of light']],[],[[10.2,'start your watch']]][step]});
 const off=w.bars.map(b=>b[1]),n=w.bars.length;
 return {svg:w.svg,says:step===2?(n>1?`Set to ${seconds(hold)}, it goes off, then on again.`:`Set to ${seconds(hold)}, it stays on through the flash.`)
  :step===3?`Set to ${seconds(hold)}, it comes on ${n===1?'once':n+' times'}.`
  :off[0]>=END?`Set to ${seconds(hold)}, it’s still on at the edge.`:`Goes off ${seconds(hold)} after the light is back.`};
};
const holdDial={id:'hold',name:'TIME screw',min:1,max:20,step:1,value:6,show:v=>v+' s'};

// --- Sensitivity. A room, with a hand over the sensor from 8 to 14 seconds. The hand leaves under a third of the light.
const HAND=.3;
const verdict=(room,trip)=>room<trip?'Always on: the room is under the line.':room*HAND>=trip?'Never on: even the shadow is above it.':'Working: only your hand takes it under.';
const sense=(_,{room,trip})=>{
 const light=levels(room,[8,room*HAND],[14,room]),w=waves({alt:`The room is at ${room} and the trip line is at ${trip}. ${verdict(room,trip)}`,light,trip,hold:2,marks:[8.2,14.2],notes:[[11.2,'your hand over it']]});
 return {svg:w.svg,says:verdict(room,trip)};
};
const tripDial={id:'trip',name:'Trip line',min:5,max:95,step:5,value:40,show:String},roomDial={id:'room',name:'Room light',min:10,max:100,step:5,value:70,show:String};

// --- Basics.
const does=()=>{
 const row=(c,dark)=>`${T(30,c-84,dark?'Dark: it comes on':'Light: it stays off',`fill:${dark?GOLD:'#edf7ff'};font-weight:600;font-size:22px`)}
${dark?`<path d="M96 ${c-38}a30 30 0 1 0 20 52a36 36 0 0 1 -20 -52z" fill="#9db2c0"/>`:`<circle cx="86" cy="${c}" r="22" fill="${GOLD}"/>${[0,45,90,135,180,225,270,315].map(a=>`<path d="M86 ${c-32}v-12" stroke="${GOLD}" stroke-width="4" stroke-linecap="round" transform="rotate(${a} 86 ${c})"/>`).join('')}`}
${face(208,c,28)}${L(`M236 ${c}H292`)}<rect x="292" y="${c-46}" width="170" height="92" rx="8" fill="#12263c" stroke="#6fb3ee" stroke-width="2.5"/>${word(377,c-4,'FC-66')}${word(377,c+24,dark?'relay on':'relay off',`font-size:18px;fill:${dark?GREEN:'#9db2c0'}`)}${L(`M462 ${c}H554`,dark?GOLD:GREY,3)}${lamp(582,c,dark,28)}`;
 return frame('In the light the board’s relay is off and the lamp is dark. In the dark the relay is on and the lamp is lit.',`${row(138,false)}${row(338,true)}${word(335,476,'No Arduino, and no code.',`fill:${BLUE};font-size:22px`)}`);
};
const plan={alt:'The sensor and the sensitivity screw meet at a comparator. That starts the timer, which has its own screw. The timer works the relay, and the relay switches your light.',
 boxes:{sens:[1,0,'SENSITIVITY','sets the trip line'],time:[2,0,'TIME','sets the wait'],sensor:[0,1,'Sensor','feels the light'],compare:[1,1,'Comparator','darker than that?'],timer:[2,1,'Timer','holds it on'],lamp:[1,2,'Your light','on its own loop'],relay:[2,2,'Relay','the switch']},
 joins:['sens>compare','time>timer','sensor>compare','compare>timer','timer>relay','relay>lamp']};
// Brightness on a scale where every step is ten times more.
const scale=(alt,title,marks,trip)=>{
 const x=v=>70+(Math.log10(v)+1)*88;
 return frame(alt,`${word(335,62,title,'font-size:23px')}${L('M70 400H598',GREY,3)}${[.1,1,10,100,1000,10000,100000].map(v=>L(`M${x(v)} 394v12`,GREY)+T(x(v),430,v.toLocaleString('en-GB'),mid+'font-size:16px')).join('')}${T(335,466,'Brightness in lux. Each step is ten times more.',mid+'font-size:18px')}
<rect x="70" y="100" width="${x(trip)-70}" height="300" fill="${RED}" opacity=".08"/>${L(`M${x(trip)} 100V400`,RED,3,'stroke-dasharray="8 6"')}${T(x(trip)+9,392,'trip line',`fill:${RED};font-weight:600;font-size:18px`)}
${marks.map(([v,s,y,colour,left])=>`<circle cx="${x(v)}" cy="${y}" r="13" fill="${colour}"/>${T(x(v)+(left?-22:22),y+7,s,`fill:#edf7ff;font-size:20px;${left?'text-anchor:end':''}`)}`).join('')}`);
};
const outdoors=()=>scale('Outdoors, day is about 10,000 lux and a street-lit night about 10. A trip line anywhere between them works.','Outdoors: a gap you can’t miss',[[10000,'cloudy day',160,GOLD],[10,'street-lit night',250,BLUE,true]],200);
const indoors=()=>scale('A bright room is about 300 lux, or 90 with a hand over the sensor. A dim room is about 60 with no hand at all. One trip line can’t suit both.','Indoors: two rooms, one line',[[300,'bright room',150,GOLD],[90,'your hand’s shadow',210,BLUE,true],[60,'dim room',290,GOLD,true],[18,'shadow',350,BLUE,true]],150);

// --- The board from above, drawn from the photo on the parts list.
const pins=[
 {name:'DC+ and DC−',what:'Power for the whole board: 12 V DC.',here:'12 V to DC+ and 0 V to DC−. The names are printed by the screws. A 100 mA limit is plenty.',without:'Backwards, it can kill the board. Go by the print, not the wire colours.'},
 {name:'SENSOR',what:'Two pins inside a white socket, for the photoresistor.',here:'Either wire to either pin. A sensor with pins on it needs two socket-to-socket wires.',without:'Left empty it looks like total darkness, so the green light stays on.'},
 {name:'SENSITIVITY',what:'A tiny brass screw that moves the trip line: how dark counts as dark.',here:'A small screwdriver. It takes many turns from end to end.',without:'Too high and it’s always on. Too low and it never comes on.'},
 {name:'TIME',what:'A second brass screw. It sets how long the relay stays on once the light is back.',here:'The same screwdriver. Set this one first.',without:'Set long, the board looks stuck on.'},
 {name:'S2',what:'Two pins with a small black cap. It picks the short or the long range of times.',here:'Leave the cap on for short times.',without:'With it off, the wait can be minutes. On similar boards it’s up to 200 seconds.'},
 {name:'Green light',what:'Marked TIME. It’s on while the board has tripped, and through the countdown.',here:'Nothing. Just watch it. The red one beside it only means power.',without:'If it never goes out, shine a torch on the sensor and wait.'},
 {name:'COM, NO and NC',what:'The relay’s switch. No voltage comes out: it only joins COM to NO when it trips.',here:'Your supply to COM, and your light to NO.',without:'COM and NC beep on a meter with no power. The third is NO. Never put mains on it.'}];
const pinPicture=(_,chosen)=>{
 const on=n=>n===chosen+1,tap=(n,x,y,w,h,s)=>`<g data-pin="${n}" class="bit ${on(n)?'now':'in'}" style="cursor:pointer"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="7" fill="#2f86c4" fill-opacity="${on(n)?.55:0}"/>${s}</g>`,name=(n,x,y,s,o='')=>T(x,y,s,`${mid}font-weight:700;font-size:18px;fill:${on(n)?'#fff':'#eaf6ff'};${o}`);
 const screw=(x,y,lit)=>`<rect class="${lit?'lit':''}" x="${x-23}" y="${y-23}" width="46" height="46" rx="3" fill="${lit?BLUE:'#3f8fd6'}"/><circle cx="${x}" cy="${y}" r="12" fill="#c8d3da"/><path d="M${x-7} ${y}h14M${x} ${y-7}v14" stroke="#3a4652" stroke-width="3"/>`;
 const trimmer=(x,lit)=>`<rect class="${lit?'lit':''}" x="${x-24}" y="300" width="48" height="96" rx="3" fill="${lit?BLUE:'#3f8fd6'}"/><circle cx="${x-8}" cy="318" r="10" fill="#e0b34a"/><path d="M${x-15} 318h14" stroke="#5c430c" stroke-width="3"/>`,bulb=(x,fill,lit)=>`<circle class="${lit?'lit':''}" cx="${x}" cy="150" r="15" fill="${fill}" stroke="#fff" stroke-opacity=".5" stroke-width="2"/>`;
 return frame('The FC-66 from above. Power screws and the white sensor socket on the left, the two adjusters and the S2 cap along the bottom, the lights and relay along the top, and three relay screws on the right.',`<rect x="30" y="92" width="610" height="366" rx="8" fill="#12386b" stroke="#6fb3ee" stroke-width="2.5"/>${[[52,114],[618,114],[52,436],[618,436]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="10" fill="#0d141d" stroke="#d5e2ea" stroke-width="2"/>`).join('')}
${tap(1,36,134,112,128,screw(62,166,on(1))+screw(62,214,on(1))+name(1,116,186,'DC+')+name(1,116,208,'DC−'))}
${tap(2,36,272,112,126,`<rect class="${on(2)?'lit':''}" x="42" y="282" width="56" height="78" rx="4" fill="#e6edf2"/><rect x="60" y="298" width="22" height="46" fill="#8296a6"/><circle cx="71" cy="310" r="4" fill="#fff"/><circle cx="71" cy="332" r="4" fill="#fff"/>`+name(2,84,386,'SENSOR'))}
${tap(3,166,290,128,146,trimmer(230,on(3))+name(3,230,422,'SENSITIVITY','font-size:17px'))}
${tap(5,300,290,58,146,`<rect class="${on(5)?'lit':''}" x="313" y="318" width="32" height="54" rx="3" fill="#05070d" stroke="${on(5)?BLUE:'#9cb4c6'}" stroke-width="2"/>`+name(5,329,422,'S2'))}
${tap(4,366,290,84,146,trimmer(408,on(4))+name(4,408,422,'TIME'))}
${bulb(214,'#ff5a5a')}${T(214,192,'POWER',mid+'fill:#eaf6ff;font-size:17px')}${tap(6,254,122,84,82,bulb(296,'#3ed67f',on(6))+name(6,296,192,'TIME'))}
<rect x="352" y="112" width="176" height="122" rx="5" fill="#2f86c4" stroke="#8dd4ff" stroke-width="2"/>${T(440,164,'SONGLE',mid+'fill:#eaf6ff;font-weight:700;font-size:19px')}${T(440,192,'SRD-12VDC-SL-C',mid+'fill:#eaf6ff;font-size:16px')}
<rect x="476" y="312" width="86" height="46" rx="3" fill="#05070d" stroke="#9cb4c6" stroke-width="2"/>${T(519,341,'CD4541',mid+'fill:#eaf6ff;font-size:17px')}${T(519,384,'timer chip',mid+'font-size:16px')}
${tap(7,540,128,96,172,[160,208,256].map(y=>screw(606,y,on(7))).join(''))}${word(335,56,'Three relay screws, not in a known order: check with a meter.','font-size:19px;font-weight:400;fill:#9db2c0')}${word(335,494,'Low voltage only. Never mains.','fill:#ffc9c9')}`);
};

const big=(at,label,...path)=>({kind:'big',at,label,path}),none=at=>({kind:'none',at,label:'0 mA'});
window.circuits.fc66={run,
 lead:'On in the dark. Off a while after it’s light.',
 tabs:['Basics','Pins','How','Time','Sensitivity','Build','Change','Limits'],
 links:[['sensors.html#relay','What a relay does →'],['parts.html','Parts list →']],
 pins,unnumbered:true,pinPicture,
 probe:{tip:'c8',clip:'-b14',tag:[450,325],clipTag:[450,400],settings:['2 s','Roll','on'],note:'Worked out for a 4-second setting, not measured.',screens:[
  {alt:'The LED’s voltage jumps from 0 to about 1.9 volts when the sensor is covered at 4 seconds, and drops back 4 seconds after it is uncovered at 10.',from:0,across:2,trace:t=>t>=4&&t<14?1.9:0,lines:[4,10],notes:[[4.2,6.3,'covered'],[10.2,6.3,'uncovered'],[9,2.3,'LED on','middle']]},
  {alt:'Cursors on the moment of uncovering and the moment it goes off are 4 seconds apart.',from:0,across:2,trace:t=>t>=4&&t<14?1.9:0,lines:[10,14],notes:[[9.8,6.3,'uncovered','end'],[14.2,6.3,'off'],[12,3,'the wait: 4 s','middle']]}],steps:[
  {title:'Where to attach',answer:'c8 and − rail',lines:['Supply off. Hook the tip on the 1 kΩ’s bare leg at c8, which feeds the LED.','The clip only ever goes to 0 V. It joins to earth inside the scope.']},
  {title:'Set it up',lines:['This is slow, so use Roll: the trace crawls across as it happens.']},
  {title:'What you’ll see',lines:['Cover the sensor: it jumps to the LED’s own voltage, about 1.9 V.','Uncover it: nothing happens yet. That’s the countdown.']},
  {title:'Measure the wait',lines:['Put one cursor where you uncovered it and one where it drops. The gap is what TIME is set to.','Turn the screw a few turns and measure again. Now you know which way is longer.']}]},
 title:'A light that comes on in the dark',columns:14,side:196,light:'on',
 alt:'The FC-66 board beside a breadboard. A photoresistor feeds its sensor socket, and its relay switches an LED.',
 kit:[['1','FC-66 board'],['1','photoresistor on a yellow bracket'],['1','red LED'],['1','1 kΩ'],['1','breadboard'],['9','wires, two with sockets for the SENSOR pins'],['1','small screwdriver'],['1','multimeter']],
 steps:[
  {text:'Supply <b>off</b>. Set it to <b>12 V</b>, 100 mA. Its + goes to the top red rail and its − to the top blue rail. Two wires carry both down to the bottom rails.',add:[wire('+t1','+b1','red'),wire('-t2','-b2','black')]},
  {text:'<b>Find COM and NO.</b> Meter on beep. Two of the three relay screws beep: COM and NC. The third is <b>NO</b>.',add:[{kind:'box',id:'FC',name:'FC-66',x:430,y:14,w:146,terms:['DC+','DC−','sensor a','sensor b','NO','COM','NC']}]},
  {text:'<b>Power.</b> DC+ to the + rail, DC− to the − rail. Go by the print on the board.',add:[wire('FC.DC+','+t14','red'),wire('FC.DC−','-t13','black')]},
  {text:'<b>Sensor.</b> One of its wires in [h9], the other in [h12]. Either way round.',add:[{kind:'ldr',id:'LDR',legs:{a:'h12',b:'h9'}}]},
  {text:'<b>Join it up.</b> From the two pins in the white socket to [j12] and [j9].',add:[wire('FC.sensor a','j12','yellow','sa'),wire('FC.sensor b','j9','yellow','sb')]},
  {text:'<b>Test the board first.</b> Supply on. Cover the sensor: green comes on and it clicks. Shine a torch on it and wait: green goes out. Supply <b>off</b>.',link:['sensors.html#fc66/Sensitivity','Stuck? Set the two screws →'],add:[]},
  {text:'<b>Light.</b> 1 kΩ from [c14] to [c8]. LED long leg in [d8], short leg in [d7]. Then [a7] to the bottom − rail.',add:[{kind:'resistor',id:'R1',legs:{a:'c14',b:'c8'},value:'1 kΩ'},{kind:'led',id:'LED',legs:{long:'d8',short:'d7'},colour:'#ff5a5a'},wire('a7','-b7','black')]},
  {text:'<b>Switched side.</b> NO to [e14], and COM to the bottom + rail. Leave NC empty. Supply <b>on</b>.',add:[wire('FC.NO','e14','purple','no'),wire('FC.COM','+b13','red','com')]}],
 done:'Cover the sensor and the LED lights. Uncover it, and it waits, then goes out.',
 wrong:'Green works but the LED doesn’t? Check NO and COM, then the LED’s legs. Lit in the light and out in the dark? You’re on NC.',
 size:[650,520],notes:[[84,38,'+12 V','big'],[84,497,'0 V','big']],
 schematic:[rail('+','60,50','256,50','480,50'),rail('-','60,470','256,470','560,470'),
  {kind:'box',step:1,id:'FC',name:'FC-66',nameAt:170,box:[190,110,230,260],legs:{'DC+':'256,110','DC−':'256,370','sensor a':'190,180','sensor b':'190,300',NO:'420,240',COM:'420,170',NC:'420,310'}},line(2,null,'256,50','256,110'),line(2,null,'256,370','256,470'),
  {kind:'ldr',step:3,id:'LDR',legs:{a:'110,180',b:'110,300'}},line(4,'sa','190,180','110,180'),line(4,'sb','190,300','110,300'),
  {kind:'resistor',step:6,id:'R1',legs:{a:'560,240',b:'560,340'},value:'1 kΩ'},{kind:'led',step:6,id:'LED',legs:{long:'560,340',short:'560,450'},colour:'#ff5a5a'},line(6,null,'560,450','560,470'),
  line(7,'no','420,240','560,240'),line(7,'com','420,170','480,170','480,50')],
 currents:[
  {title:'In the dark',answer:'30 mA in the coil',light:'on',alt:'Dark. The relay’s coil takes 30 milliamps and the LED about 10.',
   lines:['The coil: 12 V ÷ 400 Ω = 30 mA. The board’s chips and lights take a little more.','The LED: it keeps about 1.9 V, so 10.1 V ÷ 1,000 Ω = 10 mA, through COM and NO.'],
   flows:[big([318,440],'30 mA','60,50','256,50','256,470','60,470'),big([500,222],'10 mA','256,50','480,50','480,170','420,170'),{kind:'big',at:[0,0],path:['420,240','560,240','560,470','256,470']}]},
  {title:'In the light',answer:'0 mA in the coil',light:'',alt:'Light. No current in the coil or the LED.',
   lines:['The coil is off, so NO touches nothing and the LED’s loop is broken.','The board still takes a little, to keep watching.'],
   flows:[none([318,440]),none([500,222])]}],
 currentNote:'Worked out from the 400 Ω in the relay’s datasheet, not measured.',
 change:[
  {do:'Point the sensor somewhere else',see:'It may stick on or never trip. Set SENSITIVITY again.',glow:['LDR'],light:'on'},
  {do:'Pull the sensor out',see:'It comes on and stays on. An empty socket looks like total darkness.',glow:['sa','sb'],light:'on'},
  {do:'Move the wire from NO to NC',see:'On in the light, after the TIME wait. Off in the dark. Green still means dark.',glow:['no'],light:'off'},
  {do:'Take the cap off S2',see:'A much longer wait: up to 200 seconds on similar boards.',glow:['FC'],light:'on'}],
 specs:[['Mains','The case says 250 V, but the board has bare solder','Never'],['Supply','Printed on the relay','12 V DC'],['Coil','400 Ω in the relay’s datasheet','30 mA'],['Contacts','What the case says','10 A at 30 V DC'],['Wait, cap on S2','From shops selling similar boards','1 to 20 s'],['Wait, cap off S2','The same shops','1 to 200 s']],
 pages:{
  Basics:{steps:[
    {title:'What it does',lines:['It watches the light. When it gets dark it switches something on, and when the light comes back it waits, then switches it off.']},
    {title:'What’s on the board',lines:['One part decides if it’s dark, one keeps time, and a relay does the switching. Each of the first two has its own screw.']},
    {title:'What it’s good at',lines:['Big changes. Outdoors, day is about a thousand times brighter than night, so one setting works all year.']},
    {title:'What it’s bad at',link:['sensors.html#fc66/Sensitivity','See why, as a waveform →'],lines:['Small changes. A dim room can be darker than a hand’s shadow in a bright one, so you set it again for every room.']}],
   picture:step=>({svg:[does,()=>blocks(plan),outdoors,indoors][step](),says:step>1?'Typical brightnesses, not measured here.':''})},
  How:{steps:[
    {title:'Feel',lines:['The sensor is a photoresistor. More light means less resistance. The board turns that into a voltage.'],},
    {title:'Compare',lines:['A small chip compares that voltage with one set by the SENSITIVITY screw. It has only two answers: darker, or not.']},
    {title:'Hold',lines:['Dark switches the output on at once. When the light returns, a timer chip counts down before it lets go.']},
    {title:'Switch',link:['sensors.html#relay/How','Inside a relay →'],lines:['The output works the relay, and that joins COM to NO. Your light runs on its own loop and never touches the sensor.']}],
   picture:step=>({svg:blocks(plan,[['sensor','compare'],['sens','compare'],['time','compare','timer'],['timer','relay','lamp']][step]),says:'Worked out from the chips and how it behaves, not traced on the board.'})},
  Time:{steps:[
    {title:'On at once',set:{hold:6},lines:['Light drops under the trip line and the relay comes on. TIME doesn’t delay this.']},
    {title:'Off after a wait',set:{hold:6},lines:['The countdown starts when the light comes back. At zero, the relay lets go.']},
    {title:'A flash of light',set:{hold:6},lines:['Dark again before zero? The countdown should start afresh. Not tried on the bench yet.']},
    {title:'Why wait at all?',set:{hold:1},lines:['At dusk the light wobbles across the line. With a short wait the relay chatters. A longer one rides over it.']},
    {title:'Set it',set:{hold:2},lines:['Do this first. Cap on S2, shine a torch, and time green going out. Clockwise is longer on similar boards. Go five turns at a time.']}],
   sliders:[holdDial],picture:time},
  Sensitivity:{steps:[
    {title:'Just right',set:{room:70,trip:40},lines:['The screw moves the red line. Keep it between the room’s light and your hand’s shadow.']},
    {title:'Too high: stuck on',set:{room:70,trip:85},lines:['Ordinary light counts as dark, so green never goes out.']},
    {title:'Too low: never on',set:{room:70,trip:10},lines:['Even in shadow there’s more light than the line asks for.']},
    {title:'Same screw, dimmer room',set:{room:35,trip:40},lines:['The room dropped under the line. Turning the sensor away from a window does it too.']},
    {title:'Set it',set:{room:70,trip:40},lines:['Fix the sensor in place. Turn until green goes out in room light. Shade it: green should come on. Clockwise is more sensitive on similar boards.']}],
   sliders:[tripDial,roomDial],picture:sense}}};
})();
