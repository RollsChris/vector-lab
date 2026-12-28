// ls90: its one-screen page. Shared drawing code is in ../board.js.
// Limits and typical figures are from Fairchild's DM74LS90 datasheet, DS006381, March 2000.
(()=>{
const {T,frame,draw,symbol}=window.bench,RED='#ff5a5a',WHITE='#edf7ff',BLUE='#8dd4ff',GREY='#5d7182',WIRE='#b9c6cf',GOLD='#ffd257',MID='text-anchor:middle;';
// Two lights that don't blink together, so each has a glow of its own. The tick is the 555 page's: 0.305 s.
// The 1 light is on for even counts. The 8 light is on for counts 0 to 7.
// Seven pins a side is too tight for the shared chip picture, so 14-pin chips have their own. nand.js uses it too.
window.bench.chip14=(c,chosen)=>`<svg viewBox="0 0 670 440" role="img" aria-label="The ${c.chip} seen from above, notch at the top. ${c.pins.map((p,i)=>`Pin ${i+1} ${p.name}`).join(', ')}."><rect x="2" y="2" width="666" height="436" rx="10" fill="#0d141d" stroke="#2b3c4e"/>${c.pins.map((p,i)=>{
 const left=i<7,y=64+54*(left?i:13-i),x=left?225:445,out=left?-1:1,on=[chosen].flat().includes(i),side=`text-anchor:${left?'end':'start'};`;
 return `<g data-pin="${i+1}" class="bit ${on?'now':'in'}" style="cursor:pointer"><rect x="${left?8:412}" y="${y-26}" width="250" height="52" rx="7" fill="#143049" fill-opacity="${on?.75:0}"/><rect class="lit" x="${left?x-6:x-30}" y="${y-12}" width="36" height="24" rx="3" fill="${on?BLUE:'#9fb0bd'}"/>${T(x+out*22,y-3,p.name,`${side}font-weight:700;font-size:21px;fill:${on?'#fff':'#eaf6ff'}`)}${T(x+out*22,y+18,p.job,`${side}font-size:17px;fill:${on?'#cfeaff':'#9db2c0'}`)}</g>`}).join('')}<path d="M255 20H315A20 20 0 0 0 355 20H415V420H255Z" fill="#1a2430" stroke="#9cb4c6" stroke-width="2.5" pointer-events="none"/><circle cx="277" cy="38" r="5" fill="#9cb4c6"/>${c.pins.map((_,i)=>T(i<7?277:393,64+54*(i<7?i:13-i)+8,i+1,`text-anchor:middle;font-weight:700;font-size:22px;pointer-events:none;fill:${[chosen].flat().includes(i)?'#fff':BLUE}`)).join('')}<g transform="translate(335 230) rotate(-90)">${T(0,12,c.chip,'text-anchor:middle;font-weight:700;font-size:34px;fill:#eaf6ff')}</g></svg>`;
const css=`<style>.ls90low1 .ls90one,.ls90low8 .ls90eight{opacity:.45}.blink .ls90one,.ls90stop6 .ls90one{animation:ls90one .61s steps(1) infinite}.blink .ls90eight{animation:ls90eight 3.05s steps(1) infinite}.ls90stop6 .ls90eight{opacity:.45}@keyframes ls90one{0%{opacity:.45}50%{opacity:0}}@keyframes ls90eight{0%{opacity:.45}80%{opacity:0}}@media(prefers-reduced-motion:reduce){.blink .ls90one,.ls90stop6 .ls90one,.blink .ls90eight{animation:none;opacity:.45}}</style>`;
const mine=(s,o)=>css+s.replace('class="glow"',`class="${o.worth===1?'ls90one':'ls90eight'}"`);
draw.ls90led=o=>{const a=window.bench.at(o.legs.long),b=window.bench.at(o.legs.short);return mine(draw.led(o),o)+T((a.x+b.x)/2+(a.x<b.x?-34:34),a.y+7,o.worth,MID+`fill:${WHITE};font-weight:700;font-size:20px;paint-order:stroke;stroke:#0d141d;stroke-width:5px`)};
symbol.ls90led=o=>mine(symbol.led(o),o).replace(/x="(\d+)"([^>]*)>LED</,(_,x,rest)=>`x="${x-12}"${rest}>“${o.worth}”<`);
const wire=(a,b,colour,id)=>({kind:'wire',id,legs:{a,b},colour}),light=(id,worth,long,short)=>({kind:'ls90led',id,worth,legs:{long,short},colour:RED});
const line=(step,id,...points)=>({kind:'line',step,id,points}),rail=(sign,...points)=>({kind:'line',step:0,rail:sign,points});
const big=(at,label,...path)=>({kind:'big',at,label,path:path.length?path:undefined}),none=(at,label)=>({kind:'none',at,label});
const OUT=[[8,11],[4,8],[2,9],[1,12]],path=(d,colour=WIRE,w=2.5,o='')=>`<path d="${d}" fill="none" stroke="${colour}" stroke-width="${w}" stroke-linejoin="round" ${o}/>`,dot=(x,y)=>`<circle cx="${x}" cy="${y}" r="5" fill="#d5e2ea"/>`;
const box=(x,y,w,h,colour='#9cb4c6')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="7" fill="#141c27" stroke="${colour}" stroke-width="2.5"/>`;
const word=(x,y,s,o='')=>T(x,y,s,`${MID}fill:${WHITE};font-weight:600;font-size:18px;${o}`),small=(x,y,s,o='')=>T(x,y,s,MID+o),pin=(x,y,n)=>T(x,y,n,`${MID}fill:${BLUE};font-weight:700;font-size:17px`);
// --- Count
const sum=n=>{const on=OUT.map(([v])=>v).filter(v=>n&v);return on.length?on.join(' + ')+(on.length>1?' = '+n:''):'all four are low'};
const levels=n=>frame(`Count ${n}. ${OUT.map(([v,p])=>`Pin ${p}, worth ${v}, is ${n&v?'high':'low'}`).join('. ')}.`,
 `${word(335,84,'Count '+n,'font-size:38px;font-weight:700')}${OUT.map(([v,p],i)=>{const x=110+i*150,on=n&v;return `<rect x="${x-60}" y="140" width="120" height="180" rx="7" fill="${on?'#143049':'#0d141d'}" stroke="${on?BLUE:GREY}" stroke-width="2.5"/>${word(x,216,v,`font-size:52px;font-weight:700;fill:${on?'#fff':GREY}`)}${word(x,286,on?'high':'low',`font-size:21px;fill:${on?BLUE:'#9db2c0'}`)}${pin(x,356,'pin '+p)}`}).join('')}${word(335,440,'High ones add up: '+sum(n),'font-size:22px;fill:'+GOLD)}`);
const waves=(n,top=10)=>{
 const X=112,W=520/top,at=k=>X+k*W,lanes=[['ticks',14],['1',12],['2',9],['4',8],['8',11]];
 return frame(`Pin 14 ticks along the top. Below it, the outputs worth 1, 2, 4 and 8. At count ${n}: ${sum(n)}.`,
  `<rect x="${at(n)}" y="34" width="${W}" height="440" fill="#143049"/>${lanes.map(([name,p],i)=>{
   const y=100+i*84,hi=y-44;let d='';
   for(let k=0;k<top;k++)d+=i?`${k?'L':'M'}${at(k)} ${k&(1<<i-1)?hi:y}H${at(k+1)}`:`${k?'L':'M'}${at(k)} ${y}H${at(k+.5)}V${hi}H${at(k+1)}`;
   return T(18,y-20,name,`fill:${WHITE};font-weight:700;font-size:20px`)+T(18,y+2,'pin '+p,`fill:${BLUE};font-size:15px`)+path(d,i?RED:GOLD,3.5)}).join('')}${Array.from({length:top},(_,k)=>word(at(k+.5),500,k,`fill:${k===n?'#fff':'#9db2c0'};font-size:${k===n?22:17}px`)).join('')}`);
};
const stops=top=>top===10?'After 9 it goes back to 0 by itself.':top===7?'7 needs three outputs, and there are only two reset pins. You’d need an extra gate.':[3,5,6,9].includes(top)?`${top} is ${OUT.filter(([v])=>top&v).map(([v,p])=>`${v} (pin ${p})`).join(' + ')}: wire those two to pins 2 and 3.`:`${top} is one output, pin ${OUT.find(([v])=>v===top)[1]}: wire it to pins 2 and 3.`;
const ticks={id:'n',name:'Ticks sent',min:0,max:30,step:1,value:7,show:String},stop={id:'top',name:'Go back to 0 at',min:2,max:10,step:1,value:6,show:String};
// --- Basics
const doing=n=>{
 const now=n%10,x=k=>40+k*22;
 return frame(`${n} ticks have gone in. The count is ${now}.`,`${T(40,60,'Ticks in',`fill:${GOLD};font-weight:600;font-size:20px`)}${T(40,86,n+' so far','font-size:17px')}${path(`M40 260${Array.from({length:4},(_,k)=>`H${x(k*2+1)}V200H${x(k*2+2)}V260`).join('')}H250`,GOLD,4)}
<rect x="250" y="170" width="160" height="150" rx="8" fill="#1a2430" stroke="#9cb4c6" stroke-width="2.5"/>${word(330,240,'74LS90','font-size:24px;font-weight:700')}${small(330,270,'counts them')}${path('M410 245H470')}<path d="M484 245l-18 -9v18Z" fill="${WIRE}"/>${word(560,60,'Count','font-size:20px')}${word(560,300,now,'font-size:150px;font-weight:700')}
${word(335,430,n<10?'Each tick adds one':`After 9 it goes back to 0. ${n} ticks in, it shows ${now}.`,'font-size:20px')}`);
};
const tenth=()=>{
 const x=k=>50+k*28.5;let a='',b='';
 for(let k=0;k<20;k++){a+=`${k?'L':'M'}${x(k)} 170H${x(k+.5)}V110H${x(k+1)}`;b+=`${k?'L':'M'}${x(k)} ${k%10>7?300:360}H${x(k+1)}`}
 return frame('Twenty ticks go in. The output on pin 11 rises and falls just twice.',`${T(50,80,'20 ticks in',`fill:${GOLD};font-weight:700;font-size:21px`)}${path(a,GOLD,3.5)}${T(50,270,'2 ticks out, from pin 11','fill:#ff8080;font-weight:700;font-size:21px')}${path(b,RED,3.5)}${word(335,450,'Ten times slower','font-size:24px')}`);
};
// --- How
const tie=(out,x=335)=>`${word(x-90,58,'+5 V')}${path(`M${x-50} 52H${x}V90M${x} 150V190M${x} 222V300`)}<rect x="${x-12}" y="90" width="24" height="60" fill="#0d141d" stroke="${BLUE}" stroke-width="2.5"/>${word(x+62,126,'resistor')}<circle cx="${x}" cy="206" r="40" fill="${RED}" opacity="${out?0:.4}"/><path d="M${x-18} 190h36L${x} 222ZM${x-18} 222h36" fill="${RED}" fill-opacity=".45" stroke="${RED}" stroke-width="2.5"/>
<rect x="${x-115}" y="282" width="230" height="140" rx="7" fill="#141c27" stroke="#9cb4c6" stroke-width="2.5"/>${path(`M${x} 282V322M${x} 382V450`)}${path(out?`M${x} 382L${x-34} 330`:`M${x} 382V322`,out?WHITE:GOLD,5)}${dot(x,322)}${dot(x,382)}${small(x+62,310,'output')}${small(x-66,360,'inside')}${word(x+60,460,'0 V')}`;
const drops=()=>frame('A tick wave. An arrow marks each drop from high to low, and the count goes up by one there.',
  `${T(40,70,'Pin 14',`fill:${GOLD};font-weight:700;font-size:20px`)}${T(40,152,'high')}${T(40,302,'low')}${path('M95 296H150V146H235V296H320V146H405V296H490V146H575V296H640',GOLD,4)}${[235,405,575].map((x,i)=>`${path(`M${x} 176V252`,'#fff',5)}<path d="M${x} 270l-13 -22h26Z" fill="#fff"/>${path(`M${x} 306V350`,GREY,2,'stroke-dasharray="4 5"')}${word(x+33,400,i+1,'font-size:38px;font-weight:700')}`).join('')}${word(150,400,0,'font-size:38px;font-weight:700')}${small(335,455,'the count')}`);
// The 74LS00's outputs have the same two limits, so nand.js uses this too.
window.bench.pulls=()=>frame('An output can take in 8 milliamps but give only 0.4. A small light needs about 3.',
  `${path('M90 430H600',GREY)}<rect x="150" y="${430-8*42}" width="120" height="${8*42}" rx="4" fill="#2f6f9e"/><rect x="400" y="${430-.4*42}" width="120" height="${.4*42}" rx="2" fill="#2f6f9e"/>${word(210,80,'8 mA','font-size:24px')}${word(460,400,'0.4 mA','font-size:24px')}${path(`M90 ${430-3*42}H600`,RED,2.5,'stroke-dasharray="8 6"')}${T(600,294,'a small light: 3 mA','text-anchor:end;fill:#ff8080;font-weight:600;font-size:18px')}${word(210,462,'Taking current in')}${small(210,486,'output low')}${word(460,462,'Giving current out')}${small(460,486,'output high')}`);
const how=[
 ()=>frame('Ticks go into pin 14 of a divide by 2 counter. Its output, pin 12, is wired to pin 1, which feeds a divide by 5 counter with outputs on pins 9, 8 and 11.',
  `<rect x="105" y="70" width="460" height="380" rx="8" fill="#111923" stroke="#9cb4c6" stroke-width="2.5"/>${small(335,100,'inside the chip')}
${box(190,130,150,80,BLUE)}${word(265,178,'counts 2')}${box(190,320,150,80,BLUE)}${word(265,368,'counts 5')}
${path('M40 170H190M340 170H625V265H60V360H190')}${path('M340 332H590M340 360H590M340 388H590')}
${small(52,155,'ticks')}${pin(90,162,14)}${pin(584,162,12)}${word(470,160,'worth 1','font-size:17px')}${pin(90,352,1)}${word(335,256,'you add this wire','fill:#b48cff;font-size:17px')}
${[[332,2,9],[360,4,8],[388,8,11]].map(([y,v,p])=>word(480,y-5,'worth '+v,'font-size:16px')+pin(610,y+6,p)).join('')}`),
 window.bench.pulls,
 v=>frame(`The output is ${v.out?'high: its switch to 0 volts is open and the light is off':'low: its switch to 0 volts is closed and the light is on'}.`,tie(v.out)).replace('0 0 670 520','0 0 670 480').replace('height="516"','height="476"'),
 ()=>frame('Pins 2 and 3 both high set the count to 0. Pins 6 and 7 both high set it to 9.',
  [[80,'2','3','0'],[290,'6','7','9']].map(([y,a,b,n])=>`${pin(70,y+36,'pin '+a)}${pin(70,y+106,'pin '+b)}${path(`M105 ${y+30}H210M105 ${y+100}H210M390 ${y+65}H470`)}${box(210,y,180,130,BLUE)}${word(300,y+60,'both high?')}${small(300,y+88,'then')}${word(530,y+82,n,'font-size:56px;font-weight:700')}${small(530,y+116,'straight away')}`).join(''))];
const c={
 tabs:['Basics','Pins','How','Count','Build','Change','Limits'],after:['Count','Read the count'],
 lead:'Counts ticks from 0 to 9, then starts again.',
 links:[['dice.html','Project: dice with no code →'],['sensors.html#ne555','The tick: 555 →'],['sensors.html#nand','NAND gates →']],
 chip:'74LS90',pinPicture:window.bench.chip14,
 pins:[
  {name:'Clock B',job:'Join to pin 12',what:'The way in to the second counter inside, the one that counts to five.',here:'Pin 12, so the two counters work as one.',without:'Not joined, pins 9, 8 and 11 never change.'},
  {name:'Reset',job:'Works with pin 3',what:'When pins 2 and 3 are both high, the count goes to 0 and stays there.',here:'0 V, to let it count. Or an output, to restart sooner.',without:'Left loose, it usually acts high. If pin 3 does too, the count sticks at 0.'},
  {name:'Reset',job:'Works with pin 2',what:'The other half of the reset. Both must be high for it to work.',here:'0 V, or an output, like pin 2.',without:'Left loose, only pin 2 is keeping the reset off.'},
  {name:'Empty',job:'Not connected',what:'It isn’t joined to anything inside the chip.',here:'Nothing.',without:'Don’t count on it as a ground.'},
  {name:'Supply',job:'+5 V, not pin 14',what:'Power in. Most 14-pin logic chips use pin 14 for this.',here:'The supply’s +5 V. It needs 4.75 V to 5.25 V.',without:'Swapped with pin 10, the power is backwards and can kill the chip.'},
  {name:'Set to 9',job:'Works with pin 7',what:'When pins 6 and 7 are both high, the count goes to 9 and stays there.',here:'0 V, unless you want to jump to 9.',without:'Left loose with pin 7, the count usually sticks at 9.'},
  {name:'Set to 9',job:'Works with pin 6',what:'The other half of “set to 9”. On most 14-pin logic chips this corner is 0 V, but not here.',here:'0 V, like pin 6.',without:'Don’t mistake it for the ground pin. That’s pin 10.'},
  {name:'Output 4',job:'Worth 4',what:'High when the count has a 4 in it: 4, 5, 6 and 7.',here:'Whatever reads the count, or nothing.',without:'Never wire an output straight to + or −.'},
  {name:'Output 2',job:'Worth 2',what:'High when the count has a 2 in it: 2, 3, 6 and 7.',here:'Whatever reads the count, or nothing.',without:'Never wire an output straight to + or −.'},
  {name:'Ground',job:'0 V, not pin 7',what:'The chip’s 0 V. Most 14-pin logic chips use pin 7 for this.',here:'The supply’s 0 V.',without:'Swapped with pin 5, the power is backwards and can kill the chip.'},
  {name:'Output 8',job:'Worth 8',what:'High only for 8 and 9, so it drops once every ten ticks.',here:'Whatever reads the count, or the next counter’s pin 14.',without:'A light with no resistor takes far too much current.'},
  {name:'Output 1',job:'Worth 1',what:'High for odd counts. It flips on every tick.',here:'Pin 1, and whatever reads the count.',without:'Not joined to pin 1, it only counts 0, 1, 0, 1.'},
  {name:'Empty',job:'Not connected',what:'It isn’t joined to anything inside the chip.',here:'Nothing.',without:'It sits next to pin 14, so count twice before you connect the tick.'},
  {name:'Clock A',job:'Ticks go in',what:'Each time this drops from high to low, the count goes up by one.',here:'Whatever you’re counting: a clean 0 V to 5 V signal.',without:'A bare wire or button bounces, so one press can count as several.'}],
 probe:{tip:'h12',clip:'-b18',tag:[84,290],clipTag:[392,300],settings:['500 ms','Roll','on'],note:'Worked out for a tick every 0.305 s, not measured.',screens:[
  {alt:'Pin 12 changes at every tick, so it is low for 305 milliseconds and high for 305.',from:0,across:500,unit:'ms',trace:t=>Math.floor((t+100)/305)%2?3.4:.25,lines:[205,510],notes:[[540,5.3,'flips on every tick: 305 ms']]},
  {alt:'Pin 11 is low for eight ticks and high for two.',from:0,across:500,unit:'ms',trace:t=>Math.floor((t+100)/305)%10>7?3.4:.25,lines:[2340,2950],notes:[[1170,1.2,'low for 8 ticks','middle'],[3050,3.6,'high for 2 ticks']]}],steps:[
  {title:'Where to attach',answer:'h12 and − rail',lines:['Supply off. Push a short wire into h12, which is pin 12, and hook the tip on it.','Put the clip on a short wire in the − rail. Only ever clip to 0 V: it joins to earth inside the scope.']},
  {title:'Set it up',lines:['Press Roll, so it draws as it happens. Supply on, then Run/Stop to freeze it.']},
  {title:'What you’ll see',answer:'305 ms each',lines:['Pin 12 flips on every tick. So it takes two ticks to go round once: it halves the speed.','Its light is on when the line is low.']},
  {title:'Move the tip to h13',answer:'pin 11',lines:['Supply off, and move the wire and tip. Pin 11 is low for counts 0 to 7 and high for 8 and 9.','It goes round once in ten ticks: 3.05 s. That’s dividing by ten.']}]},
 title:'Count the 555’s ticks',columns:20,side:150,beat:.305,
 alt:'A 74LS90 on a breadboard, fed by the 555 circuit, with two red LEDs on pins 12 and 11.',
 kit:[['1','74LS90'],['1','555 circuit, still built'],['2','red LEDs'],['2','1 kΩ'],['1','100 nF (104)'],['1','breadboard'],['14','wires']],
 steps:[
  {text:'Supply <b>off</b>. Set it to 5.0 V, 50 mA. Its + goes to the top red rail and its − to the top blue rail. Two wires carry both down to the bottom rails.',add:[wire('+t1','+b1','red'),wire('-t2','-b2','black')]},
  {text:'Push the 74LS90 in across the gap, notch to the left. Pin 1 goes in [e10].',add:[{kind:'chip',id:'U1',name:'74LS90',col:10,pins:14,legs:{}}]},
  {text:'<b>Power is not at the corners.</b> Pin 5 [a14] goes to +. Pin 10 [j14] goes to −. Count the pins twice.',add:[wire('a14','+b14','red'),wire('j14','-t14','black')]},
  {text:'<b>Let it count.</b> Pins 2, 3, 6 and 7 all go to −: [a11], [a12], [a15] and [a16].',add:[wire('a11','-b11','black','zero2'),wire('a12','-b12','black','zero3'),wire('a15','-b15','black','nine6'),wire('a16','-b16','black','nine7')]},
  {text:'<b>Join its two halves.</b> Pin 12 [g12] to pin 1 [d10].',add:[wire('g12','d10','purple','join')]},
  {text:'<b>The 1 light.</b> 1 kΩ from + to [j7]. LED long leg [i7], short leg [i8]. Then [j8] to pin 12 [j12].',add:[{kind:'resistor',id:'R1',legs:{a:'+t7',b:'j7'},value:'1 kΩ'},light('L1',1,'i7','i8'),wire('j8','j12','purple')]},
  {text:'<b>The 8 light.</b> 1 kΩ from + to [j19]. LED long leg [i19], short leg [i18]. Then [j18] to pin 11 [i13].',add:[{kind:'resistor',id:'R8',legs:{a:'+t19',b:'j19'},value:'1 kΩ'},light('L8',8,'i19','i18'),wire('i13','j18','purple')]},
  {text:'<b>Steady.</b> 100 nF across the two top rails, beside the chip.',add:[{kind:'cap',id:'C1',legs:{a:'+t11',b:'-t11'},value:'104'}]},
  {text:'<b>The tick.</b> Your 555 circuit’s pin 3 goes to pin 14 [h10]. Join its + rail to + and its − rail to −, so one supply runs both.',add:[{kind:'box',id:'TICK',name:'555 circuit',x:560,y:70,w:120,terms:['+5 V','pin 3','0 V']},wire('+t20','TICK.+5 V','red'),wire('h10','TICK.pin 3','yellow','tick'),wire('-b20','TICK.0 V','black')]},
  {text:'Check pins 5 and 10 again. Swapped, they can kill the chip. Supply <b>on</b>.',add:[]}],
 done:'The 1 light flips on every tick. The 8 light is on for eight ticks, then off for two.',
 wrong:'Nothing? Supply off, then check pins 5 and 10. No counting? Check the 555 still blinks, then pins 14, 2, 3, 6 and 7. A light is on when its output is low.',
 size:[670,520],
 notes:[[42,56,'+5 V','big'],[42,476,'0 V','big'],[95,232,'circuit'],[210,170,'tick'],[298,373,'reset'],[350,373,'set 9']],
 schematic:[
  rail('+','70,50','95,50','190,50','350,50','560,50','620,50'),rail('-','70,470','95,470','190,470','280,470','315,470','350,470','385,470','420,470'),
  {kind:'chip',step:1,id:'U1',name:'74LS90',nameAt:172,nameX:-22,box:[260,130,180,250],legs:{1:'440,240',2:'280,380',3:'315,380',4:'260,215',5:'350,130',6:'350,380',7:'385,380',8:'440,355',9:'440,280',10:'420,380',11:'440,320',12:'440,180',13:'260,250',14:'260,180'},names:{14:'clock A',12:'output 1',1:'clock B',11:'output 8',9:'output 2',8:'output 4',4:'empty',13:'empty'}},
  line(2,null,'350,130','350,50'),line(2,null,'420,380','420,470'),
  line(3,'zero2','280,380','280,470'),line(3,'zero3','315,380','315,470'),line(3,'nine6','350,380','350,470'),line(3,'nine7','385,380','385,470'),
  line(4,'join','440,180','490,180','490,240','440,240'),
  {kind:'resistor',step:5,id:'R1',legs:{a:'560,50',b:'560,120'},value:'1 kΩ',side:-1},{kind:'ls90led',step:5,id:'L1',worth:1,legs:{long:'560,120',short:'560,180'},colour:RED},line(5,null,'560,180','490,180'),
  {kind:'resistor',step:6,id:'R8',legs:{a:'620,190',b:'620,260'},value:'1 kΩ',side:-1},{kind:'ls90led',step:6,id:'L8',worth:8,legs:{long:'620,260',short:'620,320'},colour:RED},line(6,null,'620,50','620,190'),line(6,null,'620,320','440,320'),
  {kind:'cap',step:7,id:'C1',legs:{a:'190,50',b:'190,470'},value:'100 nF',side:-1},
  {kind:'box',step:8,id:'TICK',name:'555',nameAt:72,box:[30,140,130,130],legs:{'+5 V':'95,140','pin 3':'160,180','0 V':'95,270'}},
  line(8,null,'95,140','95,50'),line(8,null,'95,270','95,470'),line(8,'tick','160,180','260,180')],
 currents:[
  ['Both lights on','15 mA','ls90low1 ls90low8',1,1,['Counts 0, 2, 4 and 6. Both outputs are low.','Each light: 5 V − 1.8 V (LED) − 0.25 V (output) = 2.95 V. Then 2.95 V ÷ 1,000 Ω = 2.95 mA.','The chip itself: 9 mA, pin 5 to pin 10.']],
  ['Only the 8 light','12 mA','ls90low8',0,1,['Counts 1, 3, 5 and 7. Pin 12 is high, so the 1 light goes off.','3 mA + 9 mA = 12 mA.']],
  ['Only the 1 light','12 mA','ls90low1',1,0,['Count 8. Pin 11 is high, so the 8 light goes off.','3 mA + 9 mA = 12 mA.']],
  ['Both lights off','9 mA','',0,0,['Count 9. Both outputs are high.','Only the chip’s own 9 mA is left.']]
 ].map(([title,answer,lit,one,eight,lines])=>({title,answer:'about '+answer,light:lit,lines,alt:`${title}. About ${answer} in all, not counting the 555 circuit.`,
  flows:[big([230,38],answer,'70,50','350,50','350,245','420,245','420,470','70,470'),big([385,235],'9 mA'),
   one?big([525,208],'3 mA','350,50','560,50','560,180','420,180','420,245'):none([525,208],'0 mA'),
   eight?big([540,348],'3 mA','560,50','620,50','620,320','420,320'):none([540,348],'0 mA')]})),
 currentNote:'Worked out from typical datasheet figures, not measured. The 555 circuit’s own current is extra.',
 change:[
  {do:'Take out the purple wire from pin 12 to pin 1',see:'The 8 light freezes, on or off. The second counter gets no ticks. The 1 light carries on.',glow:['join'],light:'ls90stop6'},
  {do:'Move the wires on pins 2 and 3 from − to +',see:'Both lights stay on. The count is stuck at 0, so every output is low.',glow:['zero2','zero3'],light:'ls90low1 ls90low8'},
  {do:'Move the wires on pins 6 and 7 from − to +',see:'Both lights stay off. It’s stuck at 9, which is 8 + 1.',glow:['nine6','nine7'],light:''},
  {do:'Move pin 2’s wire from − to pin 9, and pin 3’s to pin 8',see:'It counts 0 to 5 and starts again, like the dice. It never reaches 8, so the 8 light stays on.',glow:['zero2','zero3'],light:'ls90stop6'}],
 specs:[['Supply','Never above 7 V','4.75 to 5.25 V'],['Chip’s own current','Typical. 15 mA at most','9 mA'],['Output low','Most it should take in','8 mA'],['Output high','Most it should give','0.4 mA'],['Low, going in','Counts as low','0.8 V or less'],['Ticks into pin 14','Fastest, lightly loaded','32 million a second']],
 pages:{
  Basics:{
   steps:[
    {title:'What does it do?',lines:['It counts. Each tick you send in adds one.','After 9 it goes back to 0 and carries on.'],sliders:[ticks]},
    {title:'What’s a tick?',lines:['High means near 5 V. Low means near 0 V. A tick goes high, then low again.','The chip counts each drop. Going up does nothing.']},
    {title:'How do you read it?',lines:['Four outputs are worth 8, 4, 2 and 1. Add up the high ones. That’s binary.'],sliders:[ticks]},
    {title:'What’s it for?',link:['dice.html','Make a dice with one →'],lines:['Counting things, slowing a tick down for a clock, and rolling a dice.']},
    {title:'Take care',lines:['Power goes on pins 5 and 10. On most 14-pin chips it’s 14 and 7.','Get it backwards and you can kill the chip.']}],
   picture:(i,{n})=>({svg:[()=>doing(n),drops,()=>levels(n%10),tenth,()=>window.bench.chip14(c,[4,9]).replace(/ data-pin="\d+"/g,'').replaceAll('cursor:pointer','')][i]()})},
  How:{
   steps:[
    {title:'Two counters in one',lines:['The first counts two ticks, then drops pin 12.','The second counts five of those drops.','2 × 5 = 10, once you join pin 12 to pin 1.']},
    {title:'Strong down, weak up',lines:['Low, an output can take in 8 mA. High, it should give only 0.4 mA.','A small light needs about 3 mA, so light it when the output is low.']},
    {title:'So lights work backwards',lines:['Low is like a switch closed to 0 V.'],set:{out:0},sliders:[{id:'out',name:'Output',min:0,max:1,step:1,value:0,show:v=>v?'high':'low'}]},
    {title:'Two shortcuts',lines:['Pins 2 and 3 both high: the count goes to 0.','Pins 6 and 7 both high: it goes to 9.','Tie them to 0 V when you don’t need them.']}],
   picture:(i,v)=>({svg:how[i](v),says:i===2?(v.out?'High: no way to 0 V. Light off.':'Low: current flows into the output. Light on.'):''})},
  Count:{
   steps:[
    {title:'See ten ticks',lines:['Each output changes when the one above it drops. So 2 is slower than 1, and 4 slower than 2.','After 9 they all go back to low.'],sliders:[ticks]},
    {title:'Stop sooner',lines:['Feed the outputs back into the reset pins, and it goes back to 0 early. The dice project does it at 6.'],sliders:[ticks,stop]}],
   picture(i,{n,top}){
    const end=i?top:10,now=n%end,laps=Math.floor(n/end);
    return {svg:waves(now,end),says:i?`Count ${now}. ${stops(top)}`:`Count ${now}. ${laps?`${n} ticks is ${laps===1?'once':laps===2?'twice':laps+' times'} round, and ${now} more.`:'Still on its first time round.'}`};
   }}}};
window.circuits.ls90=c;
})();
