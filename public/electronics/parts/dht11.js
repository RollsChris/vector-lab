// dht11: its one-screen page. Shared drawing code is in ../board.js.
(()=>{
const {T,frame,at,text,dot,draw,symbol}=window.bench;
const WHITE='fill:#edf7ff;font-weight:600;font-size:20px',SOFT='font-size:18px',MID=';text-anchor:middle',END=';text-anchor:end',WIRE='#49ace9',ONE='#ffd84d',ZERO='#6fd6a4';
const P=(d,colour,w=3,o='')=>`<path d="${d}" fill="none" stroke="${colour}" stroke-width="${w}" stroke-linejoin="round" ${o}/>`;
const wire=(a,b,colour,id)=>({kind:'wire',id,legs:{a,b},colour}),line=(step,id,...points)=>({kind:'line',step,id,points}),rail=(sign,...points)=>({kind:'line',step:0,rail:sign,points});
// The module standing in the breadboard, seen from above. Its blue side faces the bottom of the picture.
draw.dht11=({legs})=>{
 const x=at(legs['+']).x,y=at(legs['+']).y;
 return `<rect x="${x-58}" y="${y+9}" width="116" height="50" rx="5" fill="#1d7fc0" stroke="#8dd4ff" stroke-width="2"/>${text(x,y+50,'DHT11','fill:#fff;font-weight:700;font-size:16px')}<rect class="lit" x="${x-76}" y="${y-9}" width="152" height="18" rx="3" fill="#20262e" stroke="#9cb4c6" stroke-width="2"/>${Object.entries(legs).map(([n,h])=>{const p=at(h);return dot(p)+text(p.x,y-17,n,'fill:#cfeaff;font-weight:700;font-size:18px;paint-order:stroke;stroke:#0d141d;stroke-width:4px')}).join('')}`;
};
symbol.dht11=o=>symbol.box(o);
// --- The pins, in the order they are on this bench's module.
const pins=[
 {name:'S, the signal',mark:'S',job:'the message',what:'The question and the answer share this one wire. Some boards print DATA or OUT.',here:'Any digital pin on your board.',without:'Loose, or on the wrong pin, and no reading arrives.'},
 {name:'+, the supply',mark:'+',job:'power in',what:'Power for the sensor. Some boards print VCC.',here:'The supply’s +5 V, or 3.3 V on a 3.3 V board.',without:'Swapped with −, it can kill the sensor. If it gets hot, unplug at once.'},
 {name:'−, ground',mark:'−',job:'0 V',what:'The way back. Some boards print GND.',here:'The supply’s 0 V and your board’s GND.',without:'Swapped with +, it can kill the sensor. Only S printed? Example, step 2, finds + and −.'}];
const pinPicture=(c,chosen)=>{
 const X=[155,335,515],leg=[285,335,385],holes=[0,1,2].flatMap(r=>[0,1,2,3].map(k=>`<rect x="${262+k*40}" y="${66+r*48}" width="26" height="26" rx="3" fill="#0d3a5c"/>`)).join('');
 return frame('The DHT11 module, blue side facing you, pins down. On this one the pins are S, plus and minus from the left.',`<rect x="215" y="28" width="240" height="280" rx="6" fill="#181d24" stroke="#9cb4c6" stroke-width="2"/><rect x="243" y="44" width="184" height="172" rx="6" fill="#1d7fc0" stroke="#8dd4ff" stroke-width="2"/>${holes}${[270,313,357,400].map(x=>P(`M${x} 216V244`,'#c8d3da',5)).join('')}<rect x="226" y="232" width="22" height="36" rx="2" fill="#0b0f14" stroke="#c8d3da" stroke-width="2"/>${T(208,256,'R1',SOFT+END)}${T(237,297,'S','fill:#fff;font-weight:700;font-size:21px'+MID)}${pins.map((p,i)=>{const on=i===chosen;return `<g data-pin="${i+1}" style="cursor:pointer"><rect x="${X[i]-82}" y="385" width="164" height="84" rx="8" fill="${on?'#143049':'#0d141d'}" stroke="${on?'#8dd4ff':'#304154'}" stroke-width="2"/>${P(`M${leg[i]} 345V356L${X[i]} 374V385`,on?'#8dd4ff':'#5d7182',2.5)}<rect x="${leg[i]-7}" y="274" width="14" height="74" rx="2" fill="${on?'#8dd4ff':'#c8d3da'}"/>${T(X[i],420,p.mark,`font-weight:700;font-size:28px;fill:${on?'#fff':'#eaf6ff'}`+MID)}${T(X[i],452,p.job,`font-size:18px;fill:${on?'#cfeaff':'#9db2c0'}`+MID)}</g>`}).join('')}${T(335,500,'Yours may be in another order. Go by its letters.',SOFT+MID)}`);
};
// --- What's inside. The bottom strip is the signal wire.
const how={steps:[
 {title:'Feel',lines:['A strip soaks up moisture, and its resistance changes with the humidity. A second part’s resistance changes with temperature.']},
 {title:'Convert',lines:['A tiny chip turns both into numbers. So your board gets digits, not a voltage to measure.']},
 {title:'Rest',lines:['Resistor R1 holds the signal wire at 5 V. Your board or the sensor can each pull it down to 0 V.']},
 {title:'Ask',lines:['Your board pulls the wire down for about 20 ms (thousandths of a second), then lets go.']},
 {title:'Answer',lines:['The sensor pulls it down 40 times, once for each bit: a 0 or a 1. A short high after it is a 0, a long high is a 1.']}],
 picture(step){
  const lit=(on,colour='#8dd4ff')=>`fill="${on?'#143a52':'#141c27'}" stroke="${on?colour:'#5d7182'}" stroke-width="${on?3.5:2}"`,low=step>2,w=step===3?ONE:step===4?ZERO:step===2?'#ffb45e':'#5d7182';
  const strip=step===2?P('M150 440H620','#ffb45e',4):step===3?P('M150 440H240V488H540V440H620',ONE,4)+T(390,475,'0 V for 20 ms',WHITE+MID):step===4?P('M150 440H170V488H220V440H242V488H292V440H357V488H407V440H429V488H479V440H544V488H594V440H620',ZERO,4)+[[231,'0'],[325,'1'],[418,'0'],[512,'1']].map(([x,s])=>T(x,430,s,WHITE+MID)).join(''):P('M150 440H620','#5d7182',2);
  return {svg:frame(`Inside the DHT11: ${how.steps[step].title}.`,`<rect x="28" y="52" width="452" height="322" rx="8" fill="#10151c" stroke="#5d7182" stroke-width="2"/>${T(466,360,'module',SOFT+END)}<rect x="44" y="68" width="320" height="250" rx="8" fill="#0f2c42" stroke="#1d7fc0" stroke-width="2"/>${T(60,344,'the blue part',SOFT)}
<rect x="62" y="92" width="118" height="76" rx="6" ${lit(step===0)}/>${T(121,125,'moisture',WHITE+MID)}${T(121,150,'strip',WHITE+MID)}<rect x="62" y="212" width="118" height="76" rx="6" ${lit(step===0)}/>${T(121,245,'warmth',WHITE+MID)}${T(121,270,'part',WHITE+MID)}
${P('M180 130H214V172H236M180 250H214V210H236',step<2?'#8dd4ff':'#5d7182')}<rect x="236" y="140" width="110" height="104" rx="6" ${lit(step===1||step===4,step===4?ZERO:'#8dd4ff')}/>${T(291,165,'chip',SOFT+MID)}${T(291,195,step?'51 %':'?',WHITE+MID)}${T(291,224,step?'21.4 °C':'',WHITE+MID)}
${P('M346 192H556',w,step>1?5:3)}${P('M430 192V160M430 106V84',step===2?'#ffb45e':'#5d7182')}<rect x="419" y="106" width="22" height="54" ${lit(step===2,'#ffb45e')}/>${T(430,78,'5 V',SOFT+MID)}${T(412,140,'R1',SOFT+END)}<circle cx="430" cy="192" r="5" fill="#d5e2ea"/>${T(518,180,'S',SOFT+MID)}
<rect x="556" y="110" width="92" height="164" rx="8" ${lit(step===3,ONE)}/>${T(602,187,'your',WHITE+MID)}${T(602,212,'board',WHITE+MID)}${T(136,446,'5 V',SOFT+END)}${T(136,494,'0 V',SOFT+END)}${T(150,398,'The signal wire',SOFT)}${strip}`)};
 }};
// --- The message. Pulse lengths are the ones measured on this bench: 54 µs low, then 24 µs high for a 0 or 70 µs for a 1.
const NAMES=['Humidity','decimal','Temperature','decimal','Check'];
const message=(warm,damp)=>{const t=Math.round(warm*10),b=[damp,0,Math.floor(t/10),t%10];b.push(b.reduce((s,v)=>s+v)&255);return b};
const binary=v=>v.toString(2).padStart(8,'0');
const bits={
 sliders:[{id:'warm',name:'Temperature',min:0,max:50,step:.1,value:21.4,show:v=>v.toFixed(1)+' °C'},{id:'damp',name:'Humidity',min:20,max:90,step:1,value:51,show:v=>v+' %'}],
 steps:[
  {title:'Five numbers',lines:['Humidity and temperature, each with its decimal part, then a check.']},
  {title:'Eight bits each',lines:['Each bit is worth 128, 64, 32, 16, 8, 4, 2 or 1. Add up the ones.']},
  {title:'The check',lines:['Your board adds up the first four. If they don’t match the fifth, it throws the message away.']},
  {title:'As pulses',lines:['Each bit is about 54 µs low, then high: 24 µs for a 0, 70 µs for a 1. A µs is a millionth of a second.']}],
 picture(step,{warm,damp}){
  const b=message(warm,damp),all=b.map(binary),ones=all.join('').split('1').length-1,total=ones*124+(40-ones)*78,Y=i=>112+i*82,C=i=>262+i*51;
  const worth=[128,64,32,16,8,4,2,1],sum=worth.filter((_,i)=>all[0][i]==='1');
  const row=(v,i)=>{
   const on=step===1?i===0:step===2,y=Y(i),big=`fill:${step===2&&i===4?ONE:'#fff'};font-weight:700;font-size:26px`;
   let x=236,d=`M${x} ${y-24}`,hi='';
   if(step===3)for(const c of all[i]){const lo=x+54*.4,end=lo+(c==='1'?70:24)*.4;d+=`V${y+18}H${lo}V${y-24}H${end}`;if(c==='1')hi+=P(`M${lo} ${y-24}H${end}`,ONE,6);x=end}
   return `<rect x="14" y="${y-36}" width="642" height="70" rx="6" fill="${on?'#143049':i%2?'#0f1822':'#111c28'}"/>${T(26,y+7,NAMES[i],'font-size:18px;fill:#becfda')}${T(214,y+9,(step===2&&i?i===4?'= ':'+ ':'')+v,big+END)}${step===3?P(d+`V${y+18}h14`,WIRE,2.5)+hi:[...all[i]].map((c,k)=>T(C(k),y+9,c,`font-family:Consolas,monospace;font-size:27px;font-weight:700;fill:${c==='1'?ONE:'#71859a'}`+MID)).join('')}`;
  };
  return {svg:frame(`The message: ${b.map((v,i)=>`${NAMES[i]} ${v}, ${all[i]}`).join('. ')}.`,`${step===3?T(236,44,'long high = 1, short high = 0',`fill:${ONE};font-size:19px`):worth.map((v,k)=>T(C(k),50,v,`font-size:18px;fill:${step===1?'#8dd4ff':'#9db2c0'}`+MID)).join('')}${step===3?'':T(214,50,'worth',SOFT+END)}${b.map(row).join('')}`),
   says:[`${b.join(', ')}. That’s ${damp} % and ${warm.toFixed(1)} °C.`,`${damp} is ${all[0]}: ${sum.join(' + ')}${sum.length>1?` = ${damp}`:''}.`,`${b.slice(0,4).join(' + ')} = ${b[4]}.`,`${ones} ones and ${40-ones} zeros: about ${(total/1000).toFixed(1)} ms in all.`][step]};
 }};
// --- What was read off this bench's scope, drawn to those sizes.
const trace=step=>{
 if(step===0)return frame('The wire rests at 5 volts, drops to 0 volts for 20 milliseconds, then carries the message.',`${T(60,70,'The whole exchange','fill:#fff;font-weight:700;font-size:23px')}${P('M50 190H140V300H500V190',WIRE,4)}<rect x="500" y="190" width="65" height="110" fill="${ZERO}" opacity=".5"/>${P('M565 300V190H625',WIRE,4)}${T(95,172,'resting',SOFT+MID)}${T(320,286,'Uno holds it low: 20 ms',`fill:${ONE};font-weight:700;font-size:22px`+MID)}${T(532,172,'message',`fill:${ZERO};font-weight:600;font-size:19px`+MID)}${T(335,400,'The long low is the Uno asking.',WHITE+MID)}`);
 let x=50,d='M30 190H50',extra='';const k=.72,seq='00110011';
 [...seq].forEach((c,i)=>{const lo=x+53*k,end=lo+(c==='1'?70:24)*k;d+=`V300H${lo}V190H${end}`;
  if(step===1)extra+=P(`M${x+2} 309H${lo-2}`,'#ff82eb',7);
  if(step>1)extra+=`<rect x="${lo}" y="190" width="${end-lo}" height="110" fill="${c==='1'?ONE:ZERO}" opacity=".3"/>`;
  extra+=T((lo+end)/2,340,c,`fill:${c==='1'?ONE:ZERO};font-weight:700;font-size:26px`+MID);
  if(step===3)extra+=T((lo+end)/2,372,2**(7-i),`font-size:17px;fill:${c==='1'?'#fff':'#5d7182'}`+MID);x=end});
 return frame('The eight humidity bits, 0 0 1 1 0 0 1 1.',`${T(50,70,'The first eight bits: humidity','fill:#fff;font-weight:700;font-size:23px')}${extra}${P(d+'V300h20',WIRE,4)}${T(335,440,['','Low before every bit: 52 to 54 µs','0: high for 24 µs.  1: high for 70 µs','32 + 16 + 2 + 1 = 51 %'][step],'fill:#fff;font-weight:700;font-size:24px'+MID)}`);
};
const seen={steps:[
 {title:'The Uno asks',answer:'20 ms',lines:['Find this long low first. Then skip the sensor’s first low and high: they only mean “I’m here”.']},
 {title:'Low before each bit',answer:'52 to 54 µs',lines:['If the wire slopes on its way up, that’s normal. A resistor lifts it gently, but the sensor pulls it down hard.']},
 {title:'High for a 0 or a 1',answer:'24 or 70 µs',lines:['A 1 is nearly three times as long, so you can tell them apart by eye.']},
 {title:'Read it',answer:'51 %',link:['bench-builds.html#weather/Probe','Every scope step →'],lines:['The screen said 51 to 52 %. Probe on S, ground clip on GND only: on 5V it shorts the supply.']}],
 picture:step=>({svg:trace(step),says:'Measured on this bench, December 2026. Drawn from those numbers.'})};
// --- What it can and can't do, each with something to try.
const scale=(alt,min,max,every,unit,from,to,example,give,name)=>{
 const x=v=>60+(v-min)/(max-min)*550,marks=[];for(let v=min;v<=max;v+=every)marks.push(v);
 return frame(alt,`<rect x="${x(from)}" y="190" width="${x(to)-x(from)}" height="60" fill="${WIRE}" opacity=".35"/>${P('M60 250H610','#9cb4c6',2)}${marks.map(v=>P(`M${x(v)} 250v10`,'#9cb4c6',2)+T(x(v),284,String(v).replace('-','−'),SOFT+MID)).join('')}${T(335,318,unit,SOFT+MID)}${T((x(from)+x(to))/2,150,name,'fill:#fff;font-weight:700;font-size:25px'+MID)}${example?`<rect x="${x(example-give)}" y="190" width="${x(example+give)-x(example-give)}" height="60" fill="${ONE}" opacity=".7"/>${T(335,400,`It says ${example}? It could be ${example-give} to ${example+give}.`,`fill:${ONE};font-weight:700;font-size:23px`+MID)}`:''}`);
};
const limits={steps:[
 {title:'Temperature',answer:'0 to 50 °C',lines:['Right to within about 2 °C. Check it beside a thermometer for 15 minutes, away from your hands and anything warm.']},
 {title:'Humidity',answer:'20 to 90 %',lines:['Right to within about 5 %. Seal it in a bag with a cap of damp salt, not touching. In a few hours expect 70 to 80 %.']},
 {title:'How often?',answer:'every 2 s',lines:['Ask any sooner and it won’t answer.']},
 {title:'How quick?',answer:'about 10 s',lines:['That gets it most of the way to a new reading. After a breath, allow a minute or two to drift back.']},
 {title:'Supply',answer:'3.3 to 5.5 V',lines:['That’s on most copies of the datasheet. A 5 V or a 3.3 V board can run it.']}],
 picture:step=>({says:'From the makers’ datasheets, not measured on this one.',svg:[
  ()=>scale('It reads from 0 to 50 degrees.',-10,60,10,'°C',0,50,21,2,'it reads 0 to 50 °C'),
  ()=>scale('It reads from 20 to 90 percent.',0,100,10,'% humidity',20,90,51,5,'it reads 20 to 90 %'),
  ()=>frame('One reading every 2 seconds.',`${P('M50 280H625','#5d7182',2)}${[0,2,4,6].map(t=>`<rect x="${70+t*85-6}" y="180" width="12" height="100" fill="${ZERO}"/>`+T(70+t*85,316,t+' s',SOFT+MID)).join('')}${T(335,140,'one question and answer each time','fill:#fff;font-weight:700;font-size:23px'+MID)}`),
  ()=>frame('The reading climbs quickly at first, then more slowly. It is most of the way after 10 seconds.',`${P('M80 90V400H620','#5d7182',2)}${P('M80 150H620','#ffb45e',2,'stroke-dasharray="6 6"')}${T(614,136,'the real humidity','fill:#ffb45e;font-size:18px'+END)}${P('M'+Array.from({length:61},(_,i)=>`${80+i*9} ${(380-230*(1-Math.exp(-i/60*4))).toFixed(1)}`).join('L'),WIRE,4)}${P('M215 400V235','#fff',2,'stroke-dasharray="4 5"')}<circle cx="215" cy="234.6" r="7" fill="#fff"/>${T(232,262,'most of the way',WHITE)}${[0,10,20,30,40].map(t=>T(80+t*13.5,428,t+' s',SOFT+MID)).join('')}${T(350,468,'Time since the air changed',SOFT+MID)}`),
  ()=>scale('It runs on 3.3 to 5.5 volts.',0,6,1,'volts',3.3,5.5,0,0,'3.3 to 5.5 V')][step]()})};
// --- Currents. R1 is printed 512: 51 and two noughts, 5,100 Ω. The LED is taken as 1.8 V.
const mA=(at,label,...path)=>({kind:'big',at,label,path}),uA=(at,label,...path)=>({kind:'tiny',at,label,path});
const power=['145,120','145,50','485,50','485,140'],back=['485,320','485,470','145,470','145,400'];
const currents=[
 {title:'Between readings',answer:'about 0.1 mA',light:'',alt:'The sensor takes about 0.1 milliamps. Nothing else flows.',
  lines:['The sensor, 0.06 to 0.15 mA: out of the Uno’s 5V, in at +, out at −.','The signal wire, almost nothing: both ends are at 5 V.'],
  flows:[uA([330,38],'0.1 mA',...power),uA([],'',...back),{kind:'none',at:[345,410],label:'0 mA'}]},
 {title:'The Uno asks',answer:'about 1 mA',light:'',alt:'About 1 milliamp flows through the resistor on the module, along the signal wire and into A1.',
  lines:['A1 is at 0 V, so current runs from +, through R1, out of S and into A1.','R1 is printed 512: 51 and two noughts, 5,100 Ω. 5 ÷ 5,100 = 0.00098 A, about 1 mA.'],
  flows:[mA([330,38],'1 mA',...power),mA([315,252],'1 mA','410,230','220,230'),mA([],'','485,140','485,230','436,230')]},
 {title:'The sensor answers',answer:'3.5 mA at most',light:'',alt:'Up to 3.5 milliamps flows in at plus and out at minus.',
  lines:['The sensor itself: 2.5 mA at most.','Each time it pulls the wire low, R1’s 1 mA goes out through − too. 2.5 + 1 = 3.5 mA.'],
  flows:[mA([330,38],'3.5 mA at most',...power),mA([],'',...back)]},
 {title:'Light on',answer:'about 3 mA more',light:'on',alt:'About 3 milliamps flows from pin 6 through the resistor and the light.',
  lines:['Out of pin 6, through the 1 kΩ and the LED. The LED keeps about 1.8 V: (5 − 1.8) ÷ 1,000 = 0.0032 A.'],
  flows:[mA([345,410],'3 mA','220,340','290,340','290,470','145,470','145,400'),uA([330,38],'0.1 mA',...power),uA([],'','485,320','485,470','290,470')]}];
// --- What it's for, before anything else.
const drop=(x,y,k=1)=>`<path transform="translate(${x} ${y}) scale(${k})" d="M0 -16C9 -3 12 3 12 9A12 12 0 0 1 -12 9C-12 3 -9 -3 0 -16Z" fill="#49ace9"/>`;
const sun=(x,y)=>`<circle cx="${x}" cy="${y}" r="20" fill="#ffb45e"/>${Array.from({length:8},(_,i)=>{const a=i*Math.PI/4,at=r=>`${(x+r*Math.cos(a)).toFixed(1)} ${(y+r*Math.sin(a)).toFixed(1)}`;return P(`M${at(28)}L${at(39)}`,'#ffb45e',4)}).join('')}`;
const blue=(x,y,w,h)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="#1d7fc0" stroke="#8dd4ff" stroke-width="2"/>${[0,1,2].flatMap(r=>[0,1,2].map(k=>`<rect x="${x+w*(.16+k*.26)}" y="${y+h*(.16+r*.26)}" width="${w*.16}" height="${h*.14}" rx="2" fill="#0d3a5c"/>`)).join('')}`;
const arrow=(a,b,y)=>P(`M${a} ${y}H${b}M${b-12} ${y-9}L${b} ${y}L${b-12} ${y+9}`,'#9cb4c6',4);
const reads=(x,y,size,gap)=>T(x,y,'21 °C',`fill:#ffb45e;font-weight:700;font-size:${size}px`+MID)+T(x,y+gap,'51 %',`fill:#8dd4ff;font-weight:700;font-size:${size}px`+MID);
const basics={steps:[
 {title:'What does it do?',lines:['It tells you how warm the air is, and how damp.']},
 {title:'What goes in and out?',lines:['Air goes in through the holes. Two numbers come out, as ones and zeros down one wire. A small board, such as an Uno, reads them.']},
 {title:'What’s the %?',lines:['It’s called humidity. 100 % is all the water the air can hold.']},
 {title:'What’s it used for?',link:['bench-builds.html#weather','Build a weather station →'],lines:['Weather stations, fans that come on by themselves, and greenhouses.']},
 {title:'Be careful of',answer:'+ and −',lines:['Swapped, they can kill it. Makers use different orders, so go by the letters on yours.']}],
 picture:step=>({svg:[
  ()=>frame('Warm, damp air meets the sensor. The answer is 21 degrees and 51 percent.',`${sun(100,150)}${drop(80,270,1.5)}${drop(125,295,1.2)}${drop(75,330)}${T(100,395,'the air',WHITE+MID)}${arrow(165,235,240)}${blue(255,150,140,170)}${T(325,360,'DHT11',WHITE+MID)}${arrow(415,480,240)}${reads(570,220,44,75)}`),
  ()=>frame('Air goes in, and a string of ones and zeros comes out to a board.',`${sun(75,170)}${drop(75,270,1.4)}${T(75,340,'air in',WHITE+MID)}${arrow(125,172,222)}${blue(185,150,120,145)}${T(245,340,'sensor',WHITE+MID)}${P('M305 222H520',WIRE,5)}${T(412,196,'0 0 1 1 0 0 1 1 …',`fill:${ONE};font-weight:700;font-size:23px`+MID)}${T(412,258,'one wire',SOFT+MID)}<rect x="520" y="150" width="120" height="145" rx="8" fill="#12303a" stroke="#5fd0c0" stroke-width="2.5"/>${reads(580,212,28,45)}${T(580,340,'your board',WHITE+MID)}`),
  ()=>frame('Three boxes of the same air. At 20 percent there is little water in it, at 50 half of what it can hold, and at 100 it is full.',T(335,72,'The same air, with more water in it',WHITE+MID)+[20,50,100].map((v,i)=>{const x=50+i*200;return `<rect x="${x}" y="110" width="170" height="220" rx="8" fill="#111923" stroke="#9cb4c6" stroke-width="2.5"/>${Array.from({length:v/5},(_,k)=>drop(x+34+k%4*34,306-Math.floor(k/4)*42,.9)).join('')}${T(x+85,375,v+' %','fill:#fff;font-weight:700;font-size:28px'+MID)}${T(x+85,408,['dry','half full','full'][i],SOFT+MID)}`}).join('')),
  ()=>frame('Three uses: a weather station, a fan and a greenhouse.',`<rect x="50" y="130" width="160" height="125" rx="8" fill="#12303a" stroke="#5fd0c0" stroke-width="2.5"/>${reads(130,182,30,46)}${T(130,320,'Weather station',WHITE+MID)}<circle cx="335" cy="185" r="72" fill="#111923" stroke="#9cb4c6" stroke-width="3"/>${[0,120,240].map(a=>`<ellipse cx="335" cy="152" rx="15" ry="31" fill="#8dd4ff" opacity=".8" transform="rotate(${a} 335 185)"/>`).join('')}<circle cx="335" cy="185" r="9" fill="#edf7ff"/>${T(335,320,'Fan',WHITE+MID)}
${P('M465 255V165L540 110L615 165V255ZM465 165H615M540 110V255','#9cb4c6',3)}${[502,578].map(x=>P(`M${x} 255V212M${x} 230q-18 -2 -20 -18q18 0 20 18M${x} 222q18 -2 20 -18q-18 0 -20 18`,'#5fe0a0',4)).join('')}${T(540,320,'Greenhouse',WHITE+MID)}`),
  ()=>frame('Two modules with their pins in different orders.',`${[[110,['S','+','−']],[400,['+','S','−']]].map(([x,names])=>`<rect x="${x}" y="80" width="160" height="210" rx="6" fill="#181d24" stroke="#9cb4c6" stroke-width="2"/>${blue(x+20,95,120,130)}${names.map((n,i)=>`<rect x="${x+33+i*42}" y="265" width="12" height="70" rx="2" fill="#c8d3da"/>${T(x+39+i*42,372,n,`font-weight:700;font-size:30px;fill:${n==='S'?'#8dd4ff':ONE}`+MID)}`).join('')}`).join('')}${T(335,440,'Same sensor, different order',WHITE+MID)}`)][step]()})};
// The start of a message for 40% damp, in µs from when the Uno lets go: the answer, then eight bits.
const pulses=[[0,30],[110,190]];
for(const bit of '00101000'){const start=pulses.at(-1)[1]+54;pulses.push([start,start+(bit==='1'?70:24)])}
const wireVolts=t=>pulses.some(([a,b])=>t>=a&&t<b)?5:0,bitNotes=pulses.slice(2).map(([a,b])=>[(a+b)/2,5.3,b-a>50?'1':'0','middle']);
// The weather station's Scope view shows the same message.
Object.assign(window.bench,{dhtVolts:wireVolts,dhtBits:bitNotes});
window.circuits.dht11={
 tabs:['Basics','Pins','How','Bits','Build','Current','Code','Bench','Limits'],after:['How','How does it do that?'],name:'DHT11 sensor',lead:'It measures how warm and damp the air is.',
 links:[['bench-builds.html#weather','Project: weather station →'],['bench-builds.html#warm-fan','Project: warm fan →']],
 pins,unnumbered:true,pinPicture,currents,currentNote:'Typical figures, not measured.',
 probe:{tip:'e9',clip:'f14',tag:[60,146],clipTag:[360,290],settings:['100 µs','Trigger','Rising, 2.5 V, Single'],note:'Drawn from typical figures for 40% damp, not measured.',screens:[
  {alt:'The wire is let go, the sensor answers with 80 microseconds low and 80 high, then sends its first bits.',from:-50,across:100,unit:'µs',trace:wireVolts,notes:[[-40,6.5,'Uno lets go'],[70,5.3,'“I’m here”'],[560,5.3,'the first number','middle']],lines:[0,190]},
  {alt:'Long highs are ones and short highs are zeros: 0 0 1 0 1 0 0 0, which is 40.',from:-50,across:100,unit:'µs',trace:wireVolts,notes:bitNotes}],steps:[
  {title:'Where to attach',answer:'e9 and f14',lines:['USB unplugged. Push a short wire into e9, which is S, the signal. Hook the tip on it.','Push another into f14, which is 0 V, for the clip. Only ever clip to 0 V: it joins to earth inside the scope.']},
  {title:'Set it up',lines:['Plug in and press Single. It catches the next message, within about 2 seconds, then stops.']},
  {title:'What you’ll see',lines:['The Uno holds the wire low for 20 ms, then lets go. The sensor answers 80 µs low, 80 µs high: “I’m here”.','Then come 40 bits. The first eight are how damp it is.']},
  {title:'Read it yourself',answer:'40%',lines:['A short high is 0. A long high is 1. Here: 0 0 1 0 1 0 0 0.','The places are worth 128, 64, 32, 16, 8, 4, 2, 1. So 32 + 8 = 40%. Check yours against Serial Monitor.']}]},
 title:'A light that feels your breath',columns:20,side:136,beat:3,
 alt:'A DHT11 module on a breadboard, wired to an Uno, with a red LED and a 1 kilohm resistor.',
 kit:[['1','Uno and USB cable'],['1','DHT11 module'],['1','red LED'],['1','1 kΩ'],['1','breadboard'],['7','wires'],['1','multimeter']],
 steps:[
  {text:'USB <b>unplugged</b>, and nothing else on the Uno. Uno 5V to the + rail and GND to the − rail.',add:[{kind:'box',id:'UNO',name:'Uno',x:552,y:30,w:112,gap:54,terms:['5V','GND','6','A1']},wire('UNO.5V','+t20','red'),wire('UNO.GND','-t20','black')]},
  {text:'<b>Only S printed?</b> Meter on beep, sensor loose, blue side facing you, pins down. The right pin should beep with the right silver leg: that’s −. The middle pin with the left silver leg: that’s +. If not, stop: yours has another order.',add:[]},
  {text:'<b>Sensor.</b> Blue side facing you: S in [a9], + in [a10], − in [a11]. If your letters are in another order, move the next three wires to match them.',add:[{kind:'dht11',id:'S',legs:{S:'a9','+':'a10','−':'a11'}}]},
  {text:'<b>Power.</b> Sensor + [e10] to the + rail. Sensor − [e11] to the − rail.',add:[wire('+t10','e10','red'),wire('e11','-t11','black')]},
  {text:'<b>Signal.</b> Uno A1 to S [d9].',add:[wire('UNO.A1','d9','yellow','signal')]},
  {text:'<b>Light.</b> Uno 6 to [h19]. 1 kΩ from [g19] to [g15]. LED long leg [i15], short leg [i14]. Then [j14] to −.',add:[wire('UNO.6','h19','yellow'),{kind:'resistor',id:'R1',legs:{a:'g19',b:'g15'},value:'1 kΩ'},{kind:'led',id:'LED',legs:{long:'i15',short:'i14'},colour:'#ff5a5a'},wire('j14','-t14','black')]},
  {text:'Check + and − again: swapped, they can kill the sensor. Then <b>plug in</b>, and upload the sketch from the Code tab.',add:[]}],
 done:'Wait 5 seconds, then breathe on it slowly from 5 cm. The light comes on.',
 wrong:'Sensor hot? Unplug: + and − are swapped. No light? Open Serial Monitor at 9600. “no answer” means a loose or wrong wire. If the % jumps but there’s no light, unplug and turn the LED round.',
 size:[670,520],notes:[[60,56,'+5 V','big'],[60,476,'0 V','big']],
 schematic:[rail('+','90,50','145,50','485,50'),rail('-','90,470','145,470','290,470','485,470'),
  {kind:'box',step:0,id:'UNO',name:'Uno',nameAt:145,nameX:-20,box:[70,120,150,280],legs:{'5V':'145,120',GND:'145,400','6':'220,340',A1:'220,230'}},line(0,null,'145,50','145,120'),line(0,null,'145,400','145,470'),
  {kind:'dht11',step:2,id:'S',name:'DHT11',nameAt:142,box:[410,140,150,180],legs:{'+':'485,140',S:'410,230','−':'485,320'}},
  line(3,null,'485,50','485,140'),line(3,null,'485,320','485,470'),line(4,'signal','220,230','410,230'),
  line(5,null,'220,340','290,340'),{kind:'resistor',step:5,id:'R1',legs:{a:'290,340',b:'290,405'},value:'1 kΩ'},{kind:'led',step:5,id:'LED',legs:{long:'290,405',short:'290,470'},colour:'#ff5a5a'}],
 code:{text:`const int SENSOR = A1, LED = 6;
byte d[5], width[40];
int start = -1;                 // humidity before you breathe
bool readSensor() {
  pinMode(SENSOR, OUTPUT); digitalWrite(SENSOR, LOW);
  delay(20); pinMode(SENSOR, INPUT_PULLUP); noInterrupts();
  bool ok = pulseIn(SENSOR, HIGH, 1000) > 0;
  for (int i=0; ok && i<40; i++)
    ok = (width[i] = pulseIn(SENSOR, HIGH, 1000)) > 0;
  interrupts();
  for (int i=0; i<40; i++) d[i/8] = d[i/8]*2 + (width[i]>45);
  return ok && (byte)(d[0] + d[1] + d[2] + d[3]) == d[4];
}
void setup() { pinMode(LED, OUTPUT); Serial.begin(9600); }
void loop() {
  delay(2000);
  if (!readSensor()) { Serial.println("no answer"); return; }
  if (start < 0) start = d[0];
  digitalWrite(LED, d[0] > start + 5 ? HIGH : LOW);
  Serial.println(String(d[0]) + " %   " + d[2] + " C");
}`,steps:[
  {title:'Ask',from:5,to:6,lines:['Hold the wire low for 20 ms, then let go and listen.']},
  {title:'Time 40 pulses',from:7,to:10,lines:['Skip the “I’m here” pulse, then time each high. Interrupts are off so nothing upsets the timing.']},
  {title:'Make the numbers',from:11,to:12,lines:['Over 45 µs is a 1, under is a 0. Then add up the check.']},
  {title:'Compare with the room',from:18,to:19,lines:['The first good reading is your room. The light comes on more than 5 above it, so any room below about 85 % works. Reset starts afresh.']}]},
 pages:{Basics:basics,How:how,Bits:bits,Bench:seen,Limits:limits}};
})();
