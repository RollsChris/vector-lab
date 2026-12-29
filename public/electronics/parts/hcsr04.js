// hcsr04: its one-screen page. Shared drawing code is in ../board.js.
(()=>{
const {T,frame,at,text,dot,draw,symbol}=window.bench;
const WHITE='fill:#edf7ff;font-weight:600;font-size:20px',SOFT='font-size:18px',MID=';text-anchor:middle',END=';text-anchor:end',TRIG='#ffd84d',ECHO='#ff82eb',SOUND='#8dd4ff';
const P=(d,colour,w=3,o='')=>`<path d="${d}" fill="none" stroke="${colour}" stroke-width="${w}" stroke-linejoin="round" ${o}/>`;
const wire=(a,b,colour,id)=>({kind:'wire',id,legs:{a,b},colour}),line=(step,id,...points)=>({kind:'line',step,id,points}),rail=(sign,...points)=>({kind:'line',step:0,rail:sign,points});
// The sensor standing in the breadboard, seen from above. Its two cans face the bottom of the picture.
draw.hcsr04=({legs})=>{
 const x=(at(legs.VCC).x+at(legs.GND).x)/2,y=at(legs.VCC).y,can=(cx,s)=>`<rect x="${cx-62}" y="${y+9}" width="124" height="60" rx="6" fill="#26313d" stroke="#9cb4c6" stroke-width="2"/>${text(cx,y+60,s,'fill:#dbe7ee;font-weight:600;font-size:15px')}`;
 return `${can(x-123,'T, sends')}${can(x+123,'R, hears')}<rect class="lit" x="${x-212}" y="${y-9}" width="424" height="18" rx="3" fill="#1d4f8f" stroke="#8dd4ff" stroke-width="2"/>${text(x,y+65,'HC-SR04','fill:#eaf6ff;font-weight:700;font-size:16px')}${Object.entries(legs).map(([n,h])=>{const p=at(h);return dot(p)+`<g transform="translate(${p.x+5} ${y-13}) rotate(-90)">${text(0,0,n,'text-anchor:start;fill:#cfeaff;font-weight:700;font-size:13px;paint-order:stroke;stroke:#0d141d;stroke-width:4px')}</g>`}).join('')}`;
};
symbol.hcsr04=o=>symbol.box(o);
// --- The pins, from the front.
const pins=[
 {name:'VCC',job:'5 V in',what:'Power for the sensor. It’s made for 5 V.',here:'The supply’s +5 V, such as the 5V pin on an Uno.',without:'Left off, nothing answers. Swapped with GND, it can kill the sensor.'},
 {name:'Trig',job:'you ask',what:'Short for trigger. A 5 V pulse 10 µs long asks for one reading. A µs is a millionth of a second.',here:'Any output pin on your board.',without:'Swapped with Echo, the question never arrives, so no answer comes.'},
 {name:'Echo',job:'it answers',what:'Sits at 5 V while the sensor waits for its echo. That time gives you the distance.',here:'An input pin that can take 5 V. An Uno’s can.',without:'Its 5 V is too much for a Raspberry Pi or ESP pin, and can damage it.'},
 {name:'GND',job:'0 V',what:'The way back for the current. Every voltage is measured from here.',here:'The supply’s 0 V and your board’s GND, joined together.',without:'Left off, it can’t work. Swapped with VCC, it can kill the sensor.'}];
const pinPicture=(c,chosen)=>{
 const X=[110,260,410,560],leg=[290,320,350,380];
 const can=(x,s)=>`<circle cx="${x}" cy="150" r="82" fill="#2b3743" stroke="#c4d2dc" stroke-width="7"/><circle cx="${x}" cy="150" r="58" fill="#0b1016" stroke="#5d7182" stroke-width="2"/>${T(x,158,s,'fill:#dbe7ee;font-weight:600'+MID)}`;
 return frame('The HC-SR04 from the front, pins down. From the left the pins are VCC, Trig, Echo and GND.',`<rect x="55" y="45" width="560" height="225" rx="8" fill="#173e70" stroke="#8dd4ff" stroke-width="2"/>${can(160,'sends')}${can(510,'hears')}${T(335,90,'HC-SR04','fill:#eaf6ff;font-weight:700;font-size:24px'+MID)}${T(70,258,'T',WHITE)}${T(600,258,'R',WHITE+END)}${pins.map((p,i)=>{const on=i===chosen;return `<g data-pin="${i+1}" style="cursor:pointer"><rect x="${X[i]-70}" y="385" width="140" height="104" rx="8" fill="${on?'#143049':'#0d141d'}" stroke="${on?'#8dd4ff':'#304154'}" stroke-width="2"/>${P(`M${leg[i]} 330V345L${X[i]} 372V385`,on?'#8dd4ff':'#5d7182',2.5)}<rect x="${leg[i]-6}" y="258" width="12" height="74" rx="2" fill="${on?'#8dd4ff':'#c8d3da'}"/>${T(X[i],428,p.name,`font-weight:700;font-size:25px;fill:${on?'#fff':'#eaf6ff'}`+MID)}${T(X[i],462,p.job,`font-size:18px;fill:${on?'#cfeaff':'#9db2c0'}`+MID)}</g>`}).join('')}`);
};
// --- One reading with a book 20 cm away. Time is in µs from the end of Trig. The 460 µs gap was measured on this bench.
const GAP=460,cmPer=t=>(331.3+.606*t)/1e4,FLY=Math.round(40/cmPer(20)),DONE=GAP+FLY;
const scene=now=>{
 const flown=(now-GAP)*cmPer(20),x=cm=>158+cm/20*392,px=t=>105+t*.29,asking=now<=10,sending=now>10&&now<GAP;
 const front=s=>{if(s<0||s>40)return '';const out=s<=20,k=out?s:40-s,cx=x(k),cy=out?105+k*2.4:201-k*2.4,d=out?1:-1;return P(`M${cx-d*9} ${cy-22}Q${cx+d*9} ${cy} ${cx-d*9} ${cy+22}`,SOUND,4)};
 const waves=sending?[0,1,2].map(i=>P(`M${166+i*16} 83Q${184+i*16} 105 ${166+i*16} 127`,SOUND,4)).join(''):now>=GAP&&now<DONE?[0,1.1,2.2].map(k=>front(flown-k)).join(''):'';
 const can=(y,s,on)=>`<rect x="82" y="${y-32}" width="70" height="64" rx="6" fill="${on?'#1c4a6b':'#26313d'}" stroke="${on?SOUND:'#9cb4c6'}" stroke-width="2.5"/>${T(117,y+6,s,WHITE+MID)}`;
 const trace=(y,from,to,colour)=>P(`M105 ${y}H${px(from)}V${y-46}H${px(to)}V${y}H640`,colour,3,'opacity=".35"')+(now>=from?P(`M105 ${y}H${px(from)}V${y-46}H${px(Math.min(now,to))}${now>=to?`V${y}H${px(Math.max(now,to))}`:''}`,colour,4):P(`M105 ${y}H${px(Math.max(0,now))}`,colour,4));
 return frame(`The sensor and a book 20 centimetres away, ${now} microseconds after it is asked.`,`<rect x="66" y="58" width="16" height="190" rx="3" fill="#1d4f8f" stroke="#8dd4ff" stroke-width="2"/>${can(105,'T',sending)}${can(201,'R',now>=DONE)}<rect x="556" y="66" width="34" height="174" rx="4" fill="#7a4f2a" stroke="#ffc07a" stroke-width="2"/>${T(573,48,'book',SOFT+MID)}${waves}${P('M158 268H550M158 260v16M550 260v16','#5d7182',2)}${T(354,294,'20 cm',SOFT+MID)}
${T(95,352,'Trig',`fill:${TRIG};font-weight:600;font-size:19px`+END)}${trace(370,0,10,TRIG)}${T(95,437,'Echo',`fill:${ECHO};font-weight:600;font-size:19px`+END)}${trace(455,GAP,DONE,ECHO)}${asking?T(125,342,'10 µs at 5 V',WHITE):''}${now>=DONE?T(px(GAP+FLY/2),440,`${FLY.toLocaleString('en-GB')} µs`,WHITE+MID):''}${P(`M${px(now)} 316V462`,'#fff',1.5,'stroke-dasharray="4 5"')}${T(372,496,'Time →',SOFT+MID)}`);
};
const how={steps:[
 {title:'Ask',lines:['Your board holds Trig at 5 V for 10 µs.']},
 {title:'Shout',lines:['The can marked T sends 8 quick pulses of sound at 40 kHz, 40,000 wiggles a second. You can hear up to about 20 kHz.']},
 {title:'Wait',lines:['The sensor puts Echo at 5 V. The sound flies out, hits something and comes back.']},
 {title:'Hear',lines:['The can marked R picks it up, and Echo drops to 0 V.','The time Echo spent high is the travel time.']},
 {title:'Follow it',sliders:[{id:'fly',name:'Time since Echo went high',min:0,max:FLY,step:5,value:400,show:t=>t+' µs'}],lines:['Slide the sound out to the book and back.']}],
 picture(step,{fly}){
  if(step<4)return {svg:scene([5,300,GAP+400,DONE][step])};
  const cm=fly*cmPer(20);
  return {svg:scene(fly>=FLY-5?DONE:GAP+fly),says:fly>=FLY-5?'It’s back: 40 cm in all. Echo drops.':cm<20?`The sound has gone ${cm.toFixed(1)} cm. It’s on its way out.`:`The sound has gone ${cm.toFixed(1)} cm. It’s on its way back.`};
 }};
// --- The sum, with its sliders. 331.3 + 0.606 × °C is the speed of sound in m/s.
const sum={
 sliders:[{id:'far',name:'Distance',min:2,max:400,step:1,value:20,show:v=>v+' cm'},{id:'air',name:'Air',min:0,max:40,step:1,value:20,show:v=>v+' °C'}],
 steps:[
  {title:'How fast is sound?',lines:['It speeds up a little in warm air.']},
  {title:'There and back',lines:['The sound covers the distance twice.']},
  {title:'How long is Echo?',lines:['Time = distance ÷ speed.']},
  {title:'Into centimetres',lines:['Each cm away is 2 cm of travel, about 58 µs. So divide by 58.']}],
 picture(step,{far,air}){
  const speed=331.3+.606*air,us=2*far/cmPer(air),read=us/58,off=read-far,m=far/50;
  const says=[`331.3 + 0.606 × ${air} = ${speed.toFixed(0)} metres a second.`,`2 × ${far} = ${2*far} cm, which is ${m.toFixed(2)} metres.`,`${m.toFixed(2)} ÷ ${speed.toFixed(0)} = about ${us.toFixed(0)} µs.`,`${us.toFixed(0)} ÷ 58 = ${read.toFixed(1)} cm`+(Math.abs(off)<.05?', which is right.':`. That’s ${Math.abs(off).toFixed(1)} cm too ${off>0?'far':'near'}.`)][step];
  if(step<2){
   const x=150+far/400*420;
   return {says,svg:frame(`Sound goes ${far} centimetres out and ${far} back.`,`<rect x="50" y="130" width="18" height="190" rx="3" fill="#1d4f8f" stroke="#8dd4ff" stroke-width="2"/><rect x="68" y="145" width="66" height="64" rx="6" fill="#26313d" stroke="#9cb4c6" stroke-width="2.5"/><rect x="68" y="241" width="66" height="64" rx="6" fill="#26313d" stroke="#9cb4c6" stroke-width="2.5"/>${T(101,184,'T',WHITE+MID)}${T(101,280,'R',WHITE+MID)}<rect x="${x}" y="130" width="30" height="190" rx="4" fill="#7a4f2a" stroke="#ffc07a" stroke-width="2"/>${P(`M136 177H${x-3}V273H136`,SOUND,4)}<path d="M136 273l13 -8v16Z" fill="${SOUND}"/>${T(335,72,step?`${far} cm out + ${far} cm back = ${2*far} cm`:`${speed.toFixed(0)} metres a second at ${air} °C`,'fill:#fff;font-weight:700;font-size:27px'+MID)}${P('M150 380H570','#5d7182',2)}${[0,100,200,300,400].map(v=>P(`M${150+v/400*420} 372v16`,'#5d7182',2)+T(150+v/400*420,414,v,SOFT+MID)).join('')}${T(360,452,'Distance to the book, cm',SOFT+MID)}`)};
  }
  const x=v=>80+v*1.35,y=v=>400-v/1000*14,W=80+540;
  return {says,svg:frame(`Echo time rises in a straight line with distance. At ${far} centimetres it is ${us.toFixed(0)} microseconds.`,`${[0,5,10,15,20,25].map(v=>P(`M80 ${y(v*1000)}H${W}`,'#223040',1.5)+T(70,y(v*1000)+6,v,SOFT+END)).join('')}${[0,100,200,300,400].map(v=>T(x(v),428,v,SOFT+MID)).join('')}${T(350,462,'Distance, cm',SOFT+MID)}${T(28,34,'How long Echo is high, in ms (thousandths of a second)',SOFT)}${P(`M${x(0)} ${y(0)}L${x(400)} ${y(800/cmPer(air))}`,SOUND,4)}${P(`M${x(0)} ${y(0)}L${x(400)} ${y(23200)}`,'#e6edf2',2,'stroke-dasharray="7 6"')}${P(`M${x(far)} ${y(0)}V${y(us)}H80`,TRIG,2)}<circle cx="${x(far)}" cy="${y(us)}" r="8" fill="${TRIG}"/>${P('M100 492h34',SOUND,4)}${T(142,498,'real, in this air',SOFT)}${P('M330 492h34','#e6edf2',2,'stroke-dasharray="7 6"')}${T(372,498,'58 µs for every cm',SOFT)}`)};
 }};
// --- Two captures from this bench, redrawn. Each square across is 500 µs.
const capture=step=>{
 const X=62,S=56,x=us=>X+(us+1080)/500*S,none=step===2;
 const grid=Array.from({length:11},(_,i)=>`M${X+i*S} 70V430`).join('')+Array.from({length:7},(_,i)=>`M${X} ${70+i*60}H${X+10*S}`).join('');
 return frame(none?'Nothing there. Echo goes high 460 microseconds after Trig and never drops on the screen.':'A book 20 centimetres away. Echo goes high 460 microseconds after Trig and stays high for about 1180 microseconds.',`${P(grid,'#223040',1.5)}${T(X,42,none?'Nothing there':'A book 20 cm away','fill:#fff;font-weight:700;font-size:23px')}${P(`M${X} 210H${x(0)-3}V120H${x(0)+3}V210H${X+10*S}`,TRIG,3.5)}${T(x(0)-14,140,'Trig',`fill:${TRIG};font-weight:700;font-size:22px`+END)}${none?P(`M${X} 370H${x(460)}V280H${X+10*S}`,ECHO,3.5)+T(x(460)+16,322,'Echo never drops',`fill:${ECHO};font-weight:700;font-size:22px`):P(`M${X} 370H${x(460)}V280H${x(1640)}V370H${X+10*S}`,ECHO,3.5)+T((x(460)+x(1640))/2,328,'1180 µs',`fill:${ECHO};font-weight:700;font-size:22px`+MID)+T(x(1640)+14,328,'÷ 58 = 20 cm',WHITE)}${T(X+14,342,'Echo',`fill:${ECHO};font-weight:700;font-size:22px`)}${P(`M${x(0)} 232v24M${x(460)} 232v24M${x(0)} 244H${x(460)}`,'#6fd6a4',step===1?4:2.5)}${T(x(0)-14,251,'460 µs',`fill:#6fd6a4;font-weight:700;font-size:${step===1?26:22}px`+END)}${T(342,474,'Each square across is 500 µs. Redrawn from the scope.',SOFT+MID)}`);
};
const seen={steps:[
 {title:'A book at 20 cm',answer:'1180 µs',lines:['A ruler said 20 cm. Echo was about 1180 µs wide, and 1180 ÷ 58 = 20 cm. They agree.']},
 {title:'The gap before it',answer:'460 µs',lines:['The sensor is sending its sound out. This isn’t the distance, so it stays about the same wherever the book is.']},
 {title:'Nothing there',answer:'off the screen',lines:['No echo came back, so Echo stayed high. A tilted book does this too.']},
 {title:'Readings a second',answer:'6.13 or 7.67',lines:['6.13 with something at 20 cm, 7.67 with nothing there. That was the parking sensor’s code, which pauses longer when something is further away.']},
 {title:'See it yourself',link:['bench-builds.html#parking/Probe','Every scope step →'],lines:['500 µs a square. Ground clips on GND only: on 5V they short the supply.']}],
 picture:step=>({svg:capture(step),says:'Measured on this bench, 22 December 2026.'})};
// --- What it can and can't do, each with something to try.
const sensor=(y=235)=>`<rect x="44" y="${y-60}" width="16" height="120" rx="3" fill="#1d4f8f" stroke="#8dd4ff" stroke-width="2"/><rect x="60" y="${y-48}" width="48" height="40" rx="5" fill="#26313d" stroke="#9cb4c6" stroke-width="2"/><rect x="60" y="${y+8}" width="48" height="40" rx="5" fill="#26313d" stroke="#9cb4c6" stroke-width="2"/>`;
const limits={steps:[
 {title:'How far?',answer:'2 to 400 cm',lines:['Check yours with a ruler at 10, 20 and 50 cm, from the front of the cans. Within about 1 cm is good.']},
 {title:'How wide?',answer:'about 15°',lines:['Stand a tin 30 cm away and slide it sideways until the reading changes. That’s the edge.']},
 {title:'What fools it?',answer:'tilted or soft',lines:['A tilted book bounces the sound away. A cushion soaks it up. Expect jumps, or “nothing came back”.']},
 {title:'How often?',answer:'60 ms apart',lines:['Leave at least that long. Any sooner and it may hear an old echo.']}],
 picture(step){
  const book=(x,y,turn=0)=>`<rect x="${x-14}" y="${y-65}" width="28" height="130" rx="4" fill="#7a4f2a" stroke="#ffc07a" stroke-width="2" transform="rotate(${turn} ${x} ${y})"/>`;
  return {says:step===2?'':'From the makers’ datasheets, not measured on this one.',svg:[
   ()=>frame('It works from 2 to 400 centimetres.',`${sensor(210)}<rect x="113" y="170" width="480" height="80" fill="${SOUND}" opacity=".18"/>${P('M110 300H593','#5d7182',2)}${[0,100,200,300,400].map(v=>P(`M${110+v*1.2075} 292v16`,'#5d7182',2)+T(110+v*1.2075,336,v,SOFT+MID)).join('')}${T(352,372,'cm',SOFT+MID)}${T(352,218,'it can measure here',WHITE+MID)}${T(335,440,'400 cm away: 400 × 58 = 23,200 µs of Echo',WHITE+MID)}`),
   ()=>{const h=440*Math.tan(7.5*Math.PI/180);return frame('It sees a narrow cone, about 15 degrees wide.',`${sensor(250)}<path d="M112 250L552 ${250-h}V${250+h}Z" fill="${SOUND}" opacity=".2"/>${P(`M552 ${250-h}L112 250L552 ${250+h}`,SOUND,2.5)}${T(330,257,'about 15°',WHITE+MID)}<rect x="455" y="96" width="44" height="58" rx="5" fill="#53616d" stroke="#c4d2dc" stroke-width="2"/>${T(477,80,'tin',SOFT+MID)}${P('M477 166v26M469 183l8 10l8 -10','#fff',2.5)}${T(335,420,'Slide the tin in until it’s noticed',WHITE+MID)}`)},
   ()=>frame('Sound bounces off a tilted book and misses the sensor. A cushion soaks it up.',`${sensor(130)}${book(480,130,-35)}${P('M112 112H450','#8dd4ff',4)}${P('M450 112L399 252',SOUND,4,'stroke-dasharray="9 7"')}${T(285,86,'tilted: it bounces away',WHITE+MID)}${sensor(380)}<rect x="456" y="305" width="80" height="150" rx="34" fill="#5b3d7a" stroke="#c9a6ff" stroke-width="2"/>${P('M112 362H454',SOUND,4)}${P('M454 398H300',SOUND,2,'stroke-dasharray="3 9"')}${T(300,336,'soft: hardly any comes back',WHITE+MID)}`),
   ()=>frame('Readings 60 milliseconds apart, so each echo dies away before the next.',`${P('M60 280H620','#5d7182',2)}${[0,60,120].map(t=>{const x=90+t*4;return `<rect x="${x-4}" y="180" width="8" height="100" fill="${TRIG}"/>`+T(x,316,t+' ms',SOFT+MID)+T(x,160,t?'ask again':'ask',WHITE+MID)+(t<120?`<path d="M${x+6} 280V205Q${x+70} 270 ${x+220} 280Z" fill="${ECHO}" opacity=".4"/>`:'')}).join('')}${T(335,400,'Old echoes fade before the next question',WHITE+MID)}`)][step]()};
 }};
// --- Currents. The LED is taken as 1.8 V, so 3.2 V is left across 1,000 Ω.
const mA=(at,label,...path)=>({kind:'big',at,label,path}),uA=(at,label,...path)=>({kind:'tiny',at,label,path});
const power=['145,120','145,50','485,50','485,140'],back=['485,320','485,470','145,470','145,400'],light=['220,340','290,340','290,470','145,470','145,400'];
const currents=[
 {title:'Nothing near',answer:'about 15 mA',light:'',alt:'The sensor takes about 15 milliamps from the Uno. The light is off.',
  lines:['The sensor, 15 mA while it measures: out of the Uno’s 5V, in at VCC, out at GND. Between readings it drops to under 2 mA.','The light, nothing: pin 6 is at 0 V.','Echo into pin 10, under 1 µA: the pin only looks at the voltage.'],
  flows:[mA([330,38],'15 mA',...power),mA([],'',...back),uA([315,284],'under 1 µA','410,260','220,260'),{kind:'none',at:[345,410],label:'0 mA'}]},
 {title:'Something near',answer:'about 18 mA',light:'on',alt:'The sensor takes about 15 milliamps and the light about 3 milliamps.',
  lines:['The sensor, 15 mA, as before.','The light, 3 mA: out of pin 6. The LED keeps about 1.8 V, so (5 − 1.8) ÷ 1,000 = 0.0032 A.','15 + 3 = 18 mA goes back in at GND. A USB port can normally give 500 mA.'],
  flows:[mA([330,38],'15 mA',...power),mA([],'',...back),mA([345,410],'3 mA',...light),{kind:'big',at:[215,496],label:'18 mA'}]},
 {title:'Measure it',answer:'2 to 15 mA',light:'',alt:'A meter goes in the gap in the wire to VCC.',
  lines:['USB out. Meter’s red lead in its mA socket, dial on a DC range above 20 mA.','Take out the wire to VCC and put the meter in the gap. USB in. It shows an average.','Never touch the probes to 5V and GND like this. Move the red lead back after.'],
  flows:[mA([],'',...power),mA([],'',...back),{kind:'big',at:[552,100],label:'meter here'}]}];
// --- What it's for, before anything else.
const module=(x,y,k=1)=>`<g transform="translate(${x} ${y}) scale(${k})"><rect x="0" y="-60" width="16" height="120" rx="3" fill="#1d4f8f" stroke="#8dd4ff" stroke-width="2"/><rect x="16" y="-50" width="48" height="42" rx="5" fill="#26313d" stroke="#9cb4c6" stroke-width="2"/><rect x="16" y="8" width="48" height="42" rx="5" fill="#26313d" stroke="#9cb4c6" stroke-width="2"/></g>`;
const ripple=(x,y,d,n=3)=>Array.from({length:n},(_,i)=>P(`M${x+d*i*16} ${y-20}Q${x+d*(i*16+16)} ${y} ${x+d*i*16} ${y+20}`,SOUND,4)).join('');
const block=(x,y,h=130)=>`<rect x="${x}" y="${y-h/2}" width="30" height="${h}" rx="4" fill="#7a4f2a" stroke="#ffc07a" stroke-width="2"/>`;
const wheels=(y,...xs)=>xs.map(x=>`<circle cx="${x}" cy="${y}" r="17" fill="#0b1016" stroke="#c4d2dc" stroke-width="4"/>`).join('');
const basics={steps:[
 {title:'What does it do?',lines:['It tells you how far away something is, without touching it.','It makes a sound too high for you to hear, then listens for the echo.']},
 {title:'What goes in and out?',lines:['You send it a quick pulse to ask. It answers with a pulse of its own: the further away, the longer it lasts.','A small board, such as an Uno, times it.']},
 {title:'What’s it used for?',link:['bench-builds.html#parking','Build a parking sensor →'],lines:['Parking sensors, robots that stop before they hit things, and checking how full a tank is.']},
 {title:'Be careful of',answer:'5 V',link:['bench-builds.html#wifi-radar','How the Wi-Fi radar does it →'],lines:['It answers with 5 V. That can damage an ESP or Raspberry Pi pin, so bring it down to 3.3 V first.']}],
 picture:step=>({svg:[
  ()=>frame('Sound goes from the sensor to a box and bounces back. The box is 20 centimetres away.',`${module(60,200,1.4)}${block(540,200,190)}${ripple(180,159,1)}${P('M245 159H525','#8dd4ff',2,'stroke-dasharray="6 8"')}${T(380,136,'sound out',WHITE+MID)}${ripple(510,241,-1)}${P('M445 241H170','#8dd4ff',2,'stroke-dasharray="6 8"')}${T(310,278,'echo back',WHITE+MID)}${P('M152 365H538M152 354v22M538 354v22','#fff',2.5)}${T(345,410,'20 cm away','fill:#fff;font-weight:700;font-size:30px'+MID)}`),
  ()=>frame('A near thing gives a short pulse. A far thing gives a long one.',[[95,230,90,'near: a short pulse'],[335,570,330,'far: a long pulse']].map(([y,x,w,s])=>`${module(50,y,.8)}${block(x,y,96)}${ripple(125,y,1,3)}${P(`M50 ${y+130}H110V${y+82}H${110+w}V${y+130}H620`,ECHO,4)}${w<200?T(225,y+112,s,`fill:${ECHO};font-weight:700;font-size:21px`):T(275,y+112,s,`fill:${ECHO};font-weight:700;font-size:21px`+MID)}`).join('')),
  ()=>frame('Three uses: a car near a wall, a robot near a table, and a water tank.',`${T(200,48,'Parking',WHITE+MID)}<path d="M50 160V125H80L105 92H190L215 125H245V160Z" fill="#26313d" stroke="#9cb4c6" stroke-width="2.5"/>${wheels(162,95,205)}${ripple(258,135,1)}${block(325,128,105)}
${T(200,268,'Robots',WHITE+MID)}<rect x="70" y="330" width="130" height="75" rx="10" fill="#1d4f8f" stroke="#8dd4ff" stroke-width="2.5"/>${wheels(410,100,170)}${ripple(214,365,1)}${P('M285 345H365M298 345V425M352 345V425','#ffc07a',8)}
${T(530,48,'Tanks',WHITE+MID)}<path d="M440 110V420H620V110" fill="none" stroke="#9cb4c6" stroke-width="4"/><rect x="443" y="290" width="174" height="128" fill="#1d7fc0" opacity=".65"/><rect x="480" y="92" width="100" height="26" rx="4" fill="#1d4f8f" stroke="#8dd4ff" stroke-width="2"/>${[0,1,2].map(i=>P(`M510 ${140+i*18}Q530 ${156+i*18} 550 ${140+i*18}`,SOUND,4)).join('')}${T(530,360,'water',WHITE+MID)}`),
  ()=>frame('Echo is 5 volts. An Uno pin takes 5 volts. An E S P or Raspberry Pi pin takes 3.3.',`${[['Echo gives',5,ECHO],['An Uno pin takes',5,'#5fe0a0'],['An ESP or Pi pin takes',3.3,'#ffb45e']].map(([s,v,colour],i)=>`${T(50,110+i*120,s,WHITE)}<rect x="50" y="${126+i*120}" width="${v*100}" height="42" rx="5" fill="${colour}" fill-opacity=".45" stroke="${colour}" stroke-width="2"/>${T(66,154+i*120,v+' V','fill:#fff;font-weight:700;font-size:21px')}`).join('')}${P('M380 100V430','#ffb45e',2,'stroke-dasharray="6 6"')}`)][step]()})};
window.circuits.hcsr04={
 tabs:['Basics','Pins','How','Echo','Build','Current','Code','Bench','Limits'],after:['How','How does it do that?'],lead:'It measures how far away something is.',
 links:[['bench-builds.html#parking','Project: parking sensor →'],['bench-builds.html#radar','Project: sweeping radar →']],linksOn:'Echo',
 pins,unnumbered:true,pinPicture,currents,currentNote:'Typical figures, not measured. Trig takes well under 1 mA, for 10 µs.',
 probe:{tip:'e11',clip:'f14',tag:[60,146],clipTag:[360,290],settings:['500 µs','Trigger','Rising, 2.5 V, Normal'],note:'Worked out from 58 µs a cm, not measured.',screens:[
  {alt:'Echo is high for 1,160 microseconds, for something 20 centimetres away.',from:-500,across:500,unit:'µs',trace:t=>t>=0&&t<1160?5:0,lines:[0,1160],notes:[[580,5.3,'1,160 µs','middle'],[1300,3,'20 cm away']]},
  {alt:'Echo is high for 2,320 microseconds at 40 centimetres, twice as long as at 20.',from:-500,across:500,unit:'µs',trace:t=>t>=0&&t<2320?5:0,ghost:t=>t>=0&&t<1160?4.9:0,lines:[0,2320],notes:[[2450,3,'40 cm: 2,320 µs'],[580,2.5,'20 cm','middle']]}],steps:[
  {title:'Where to attach',answer:'e11 and f14',lines:['USB unplugged. Push a short wire into e11, which is Echo, and hook the tip on it.','Push another into f14, which is 0 V, for the clip. Only ever clip to 0 V: it joins to earth inside the scope.']},
  {title:'Set it up',lines:['Normal waits for each pulse, so the picture holds still. It redraws about five times a second.']},
  {title:'What you’ll see',answer:'1,160 µs',lines:['Plug in, and hold a book 20 cm away. Echo stays high for as long as the sound takes to go there and back.','1,160 µs ÷ 58 = 20 cm.']},
  {title:'Move the book',answer:'twice as far',lines:['At 40 cm the pulse is twice as long. Watch it stretch as you move.','Measure it with cursors, divide by 58, and check with a ruler.']}]},
 title:'A light that knows you’re near',columns:20,side:136,beat:2,
 alt:'An HC-SR04 on a breadboard, wired to an Uno, with a red LED and a 1 kilohm resistor.',
 kit:[['1','Uno and USB cable'],['1','HC-SR04'],['1','red LED'],['1','1 kΩ'],['1','breadboard'],['8','wires']],
 steps:[
  {text:'USB <b>unplugged</b>, and nothing else on the Uno. Uno 5V to the + rail and GND to the − rail.',add:[{kind:'box',id:'UNO',name:'Uno',x:552,y:30,w:112,gap:54,terms:['5V','GND','6','9','10']},wire('UNO.5V','+t20','red'),wire('UNO.GND','-t20','black')]},
  {text:'<b>Sensor.</b> Push its four pins into [a9] to [a12], cans facing you. Go by the printed names: VCC in [a9], GND in [a12]. In another order? Move the wires to match.',add:[{kind:'hcsr04',id:'S',legs:{VCC:'a9',Trig:'a10',Echo:'a11',GND:'a12'}}]},
  {text:'<b>Power.</b> VCC [e9] to +. GND [e12] to −.',add:[wire('+t9','e9','red'),wire('e12','-t12','black')]},
  {text:'<b>Ask.</b> Uno 9 to Trig [d10].',add:[wire('UNO.9','d10','yellow','trig')]},
  {text:'<b>Answer.</b> Uno 10 to Echo [c11].',add:[wire('UNO.10','c11','purple','echo')]},
  {text:'<b>Light.</b> Uno 6 to [h19]. 1 kΩ from [g19] to [g15]. LED long leg [i15], short leg [i14]. Then [j14] to −.',add:[wire('UNO.6','h19','yellow'),{kind:'resistor',id:'R1',legs:{a:'g19',b:'g15'},value:'1 kΩ'},{kind:'led',id:'LED',legs:{long:'i15',short:'i14'},colour:'#ff5a5a'},wire('j14','-t14','black')]},
  {text:'Check VCC and GND again: swapped, they can kill the sensor. Then <b>plug in</b>, and upload the sketch from the Code tab.',add:[]}],
 done:'Bring your hand closer than 20 cm. The light comes on.',
 wrong:'Nothing? Open Serial Monitor at 9600. “nothing came back” means Trig and Echo are swapped or a wire is loose. If the distances look right, unplug and turn the LED round.',
 size:[670,520],notes:[[60,56,'+5 V','big'],[60,476,'0 V','big']],
 schematic:[rail('+','90,50','145,50','485,50'),rail('-','90,470','145,470','290,470','485,470'),
  {kind:'box',step:0,id:'UNO',name:'Uno',nameAt:145,nameX:-20,box:[70,120,150,280],legs:{'5V':'145,120',GND:'145,400','6':'220,340','9':'220,200','10':'220,260'}},line(0,null,'145,50','145,120'),line(0,null,'145,400','145,470'),
  {kind:'hcsr04',step:1,id:'S',name:'HC-SR04',nameAt:98,nameX:12,box:[410,140,150,180],legs:{VCC:'485,140',Trig:'410,200',Echo:'410,260',GND:'485,320'}},
  line(2,null,'485,50','485,140'),line(2,null,'485,320','485,470'),line(3,'trig','220,200','410,200'),line(4,'echo','220,260','410,260'),
  line(5,null,'220,340','290,340'),{kind:'resistor',step:5,id:'R1',legs:{a:'290,340',b:'290,405'},value:'1 kΩ'},{kind:'led',step:5,id:'LED',legs:{long:'290,405',short:'290,470'},colour:'#ff5a5a'}],
 code:{text:`const int TRIG = 9, ECHO = 10, LED = 6;

void setup() {
  pinMode(TRIG, OUTPUT);
  pinMode(ECHO, INPUT);
  pinMode(LED, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  digitalWrite(TRIG, LOW);  delayMicroseconds(2);
  digitalWrite(TRIG, HIGH); delayMicroseconds(10);
  digitalWrite(TRIG, LOW);
  unsigned long echo = pulseIn(ECHO, HIGH, 30000);
  float cm = echo / 58.0;
  bool close = echo > 0 && cm < 20;
  digitalWrite(LED, close ? HIGH : LOW);
  if (echo == 0) Serial.println("nothing came back");
  else Serial.println(cm, 1);
  delay(200);
}`,steps:[
  {title:'Ask',from:11,to:13,lines:['Trig goes high for 10 µs, then low.']},
  {title:'Time the answer',from:14,to:14,lines:['pulseIn times how long Echo stays high, in µs. After 30,000 µs it gives up and says 0.']},
  {title:'Turn it into cm',from:15,to:15,lines:['Every cm adds 58 µs. The Echo tab shows why.']},
  {title:'Light the light',from:16,to:17,lines:['On if an echo came back and it’s closer than 20 cm. Change the 20 to 50 and it notices you sooner.']},
  {title:'Say it',from:18,to:20,lines:['Open Serial Monitor at 9600. With the Echo wire out, expect “nothing came back” or random numbers.']}]},
 pages:{Basics:basics,How:how,Echo:sum,Bench:seen,Limits:limits}};
})();
