// Dice with no code: the first project on one screen. Shared drawing code is in board.js.
(()=>{
const {svg,at,T,frame,xy,draw,symbol}=window.bench,BLUE='#8dd4ff',GOLD='#ffd257',WHITE='#edf7ff',RED='#ff5a5a',WIRE='#b9c6cf',mid='text-anchor:middle;';
const wire=(a,b,colour,id)=>({kind:'wire',id,legs:{a,b},colour}),ohm=(id,a,b,value)=>({kind:'resistor',id,legs:{a,b},value}),cap=(id,a,b,value)=>({kind:'cap',id,legs:{a,b},value}),led=(worth,short,long)=>({kind:'diceled',id:'L'+worth,worth,legs:{long,short},colour:RED});
const line=(step,id,...points)=>({kind:'line',step,id,points}),rail=(sign,...points)=>({kind:'line',step:0,rail:sign,points});
// While it runs, each light follows its own part of the count: 0 to 5, then round again.
if(typeof document!=='undefined')document.head.append(Object.assign(document.createElement('style'),{textContent:`${[1,2,4].map(w=>`.dicerun .dice${w}{animation:dice${w} 2s steps(1) infinite}@keyframes dice${w}{${[0,1,2,3,4,5].map(n=>`${(n/6*100).toFixed(2)}%{opacity:${n&w?.5:0}}`).join('')}}`).join('')}@media(prefers-reduced-motion:reduce){.dicerun [class^=dice]{animation:none}.dicerun .dice1,.dicerun .dice2{opacity:.5}}`}));
const mine=(s,o)=>s.replace('class="glow"',`class="dice${o.worth}"`);
draw.diceled=o=>{const a=at(o.legs.long),b=at(o.legs.short);return mine(draw.led(o),o)+T((a.x+b.x)/2,a.y+31,o.worth,`${mid}fill:#fff;font-weight:700;font-size:20px;paint-order:stroke;stroke:#0d141d;stroke-width:6px`)};
symbol.diceled=o=>mine(symbol.led(o),o).replace(/x="(\d+)"([^>]*)>LED</,(_,x,rest)=>`x="${+x+8}"${rest}>${o.worth}<`);
// The NAND chip as its four gates, each drawn where it works.
symbol.gates=o=>{
 const gate=(a,b,out)=>{const [x,y]=xy(o.legs[a]),[,z]=xy(o.legs[b]),[r]=xy(o.legs[out]),m=(y+z)/2,num=(p,q,s)=>T(p,q,s,`${mid}fill:${BLUE};font-weight:700;font-size:15px`);return `<path class="lit" d="M${x} ${m-34}H${x+34}A34 34 0 0 1 ${x+34} ${m+34}H${x}Z" fill="#141c27" stroke="#9cb4c6" stroke-width="2.5"/><circle cx="${r-7}" cy="${m}" r="6" fill="#0d141d" stroke="#9cb4c6" stroke-width="2.5"/>${num(x+11,Math.min(y,z)+5,y<z?a:b)}${num(x+11,Math.max(y,z)+5,y<z?b:a)}${num(r+8,m-9,out)}`};
 return gate(1,2,3)+gate(4,5,6)+gate(9,10,8)+gate(12,13,11);
};
// --- The three lights, as a number.
const FACE=n=>n||6,parts=n=>[4,2,1].filter(w=>n&w),sum=n=>n?parts(n).join(' + ')+(parts(n).length>1?' = '+n:''):'all off means 6';
const lamp=(x,y,r,on)=>`${on?`<circle cx="${x}" cy="${y}" r="${r*1.45}" fill="${RED}" opacity=".25"/>`:''}<circle cx="${x}" cy="${y}" r="${r}" fill="${on?RED:'#2a1a20'}" stroke="${on?'#ffc2c2':'#6b4a52'}" stroke-width="3"/>`;
const word=(x,y,s,size=20,fill=WHITE,o='')=>T(x,y,s,`${mid}fill:${fill};font-weight:600;font-size:${size}px;${o}`);
const lights=(n,foot)=>frame(`Lights ${parts(n).join(' and ')||'all off'}: ${FACE(n)}.`,`${[4,2,1].map((w,i)=>lamp(135+i*200,150,50,n&w)+word(135+i*200,254,w,34)).join('')}${word(335,400,FACE(n),96)}${word(335,458,sum(n),24,GOLD)}${foot?word(335,498,foot,17,'#9db2c0'):''}`);
const faces=()=>frame('The six patterns. 1 is the 1 light. 2 is the 2 light. 3 is 2 and 1. 4 is the 4 light. 5 is 4 and 1. 6 is all off.',[1,2,3,4,5,0].map((n,i)=>{const x=120+(i%3)*215,y=130+Math.floor(i/3)*235;return `<rect x="${x-92}" y="${y-90}" width="184" height="205" rx="12" fill="#101824" stroke="#304154" stroke-width="2"/>${[4,2,1].map((w,j)=>lamp(x-54+j*54,y-42,18,n&w)).join('')}${word(x,y+58,FACE(n),60)}${word(x,y+96,n?parts(n).join(' + '):'all off',18,GOLD)}`}).join(''));
// --- How it works, as a row of blocks. The chosen one is lit.
const blocks=lit=>{
 const on=k=>lit===k||lit===9,box=(k,x,y,w,h,name,what)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="${on(k)?'#143049':'#101824'}" stroke="${on(k)?BLUE:'#3b4d5f'}" stroke-width="${on(k)?4:2}"/>${word(x+w/2,y+h/2+(what?-4:8),name,22,on(k)?'#fff':'#9db2c0')}${word(x+w/2,y+h/2+24,what,16,on(k)?BLUE:'#8296a6')}`,go=(d,k)=>`<path d="${d}" fill="none" stroke="${on(k)?GOLD:'#4b5d6e'}" stroke-width="4" stroke-linejoin="round"/>`,tip=(x,y,k,r=0)=>`<path d="M${x} ${y}l-14 -8v16Z" transform="rotate(${r} ${x} ${y})" fill="${on(k)?GOLD:'#4b5d6e'}"/>`;
 return frame('A 555 ticks. A gate lets the ticks through while the button is held. A counter counts them, going back to 0 at six. Three lights show the count.',`
${go('M160 200H186',0)}${tip(198,200,0)}${go('M326 200H352',1)}${tip(364,200,1)}${go('M492 200H518',2)}${tip(530,200,2)}${go('M262 360V262',1)}${tip(262,250,1,-90)}
${box(0,28,150,132,100,'555','ticks')}${box(1,198,150,128,100,'Gate','lets ticks in')}${box(2,364,150,128,100,'Counter','adds them up')}${box(4,530,150,116,100,'Lights','4, 2 and 1')}${box(1,198,360,128,70,'Button','')}
${go('M458 250V320H398V262',3)}${tip(398,250,3,-90)}${word(428,350,'at 6, back to 0',18,on(3)?GOLD:'#8296a6')}
${word(335,80,['A steady tick','Only while you hold the button','One more for every tick','At six, start again','Each light has a worth'][lit]||'Tick, gate, count, show',26,'#fff')}`);
};
// --- Sixty rolls, tallied by hand.
const tally=rolls=>{
 const many=[1,2,3,4,5,6].map(f=>rolls.filter(r=>r===f).length),fair=rolls.length/6,most=Math.max(4,...many,fair*1.3),y=v=>420-v/most*320;
 return frame(`After ${rolls.length} rolls: ${many.map((m,i)=>`${m} of ${i+1}`).join(', ')}.`,`${T(48,44,`${rolls.length} roll${rolls.length===1?'':'s'}`,'fill:#edf7ff;font-weight:600;font-size:22px')}<path d="M48 420H622" stroke="#5d7182" stroke-width="2"/>${many.map((m,i)=>`<rect x="${64+i*94}" y="${y(m)}" width="68" height="${420-y(m)}" rx="4" fill="#49ace9"/>${m?word(98+i*94,y(m)+26,m,20,'#05070d'):''}${word(98+i*94,456,i+1,26)}`).join('')}${rolls.length?`<path d="M48 ${y(fair)}H622" stroke="${GOLD}" stroke-width="2.5" stroke-dasharray="8 7"/>${T(622,44,`dashed: a perfect share, ${+fair.toFixed(1)}`,`text-anchor:end;fill:${GOLD};font-size:18px`)}`:''}`);
};
const verdict=n=>n===0?'Roll it, then press the number you got.':n<60?`${60-n} to go. A lumpy chart is normal this early.`:'Look for bars near the dashed line. Even a perfect dice is often 3 or more out.';
// --- What the gate lets through. The gate flips the 555's tick, so it's low while the tick is high.
const slow=t=>t>=600&&t<2600&&(t-600)%305<152.5?.25:3.4,quick=t=>(t%3.2)<1.68?.25:3.4,hz=k=>1440/((1+2*k)*.22);
const RBS=[10,22,47,100,220,470,1000],kilo=k=>k>=1000?'1 MΩ':k+' kΩ';
const c=window.circuits.dice={
 project:true,back:['projects.html','All projects'],name:'Dice with no code',lead:'Hold a button and three lights race. Let go, and they stop on a number.',
 tabs:['Goal','Parts','Plan','Build','Test','Fix','Next'],after:['Test','Now test it'],
 title:'Build it in four parts: tick, gate, lights, count',columns:32,light:'dicerun',
 alt:'A 555, a NAND chip and a 74LS90 counter on a breadboard, with a button and three red LEDs worth 4, 2 and 1.',
 kit:[['1','555 timer'],['1','74LS90 counter'],['1','74LS00 or 74HCT00'],['3','red LEDs'],['1','push button'],['5','1 kΩ'],['1','1 MΩ, for the slow test'],['1','10 kΩ, for the fast roll'],['1','220 nF (224)'],['3','100 nF (104)'],['1','breadboard'],['WIRES','wires']],
 steps:[
  {text:'Supply <b>off</b>. Set it to 5.0 V, 100 mA. Its + goes to the top red rail and its − to the top blue rail. Two wires carry both down to the bottom rails.',add:[wire('+t1','+b1','red'),wire('-t2','-b2','black')]},
  {text:'<b>555.</b> Notch to the left, pin 1 in [e4]. Pins 8 [j4] and 4 [a7] go to +. Pin 1 [a4] goes to −. A 100 nF sits across the bottom rails beside it.',add:[{kind:'chip',id:'U1',name:'555',col:4,pins:8,legs:{}},wire('+t4','j4','red'),wire('a7','+b7','red'),wire('a4','-b4','black'),cap('C2','+b5','-b5','104')]},
  {text:'<b>Tick.</b> 1 kΩ from + to pin 7 [i5]. 1 MΩ from [h5] over the chip to pin 2 [c5]. Join pin 6 [g6] to pin 2 [d5]. 220 nF from pin 6 [j6] to −.',add:[ohm('RA','+t5','i5','1 kΩ'),ohm('RB','h5','c5','1 MΩ'),wire('g6','d5','purple','link'),cap('C1','j6','-t7','224')]},
  {text:'<b>Check the tick.</b> Supply on, scope on pin 3 [d6]. It should flip about every 0.15 s. No scope? An LED and 1 kΩ from there to − will blink. Supply <b>off</b> again, and take the test parts out.',add:[]},
  {text:'<b>NAND chip.</b> Touch something earthed first. Notch left, pin 1 in [e11]. Pin 14 [j11] to +. Pin 7 [a17] to −. A 100 nF sits across the top rails.',add:[{kind:'chip',id:'U2',name:'NAND',col:11,pins:14,legs:{}},wire('+t11','j11','red'),wire('a17','-b17','black'),cap('C3','+t13','-t13','104')]},
  {text:'<b>Button.</b> Across the gap, legs in columns 8 and 10. [j8] to +. [c10] to pin 2 [c12]. 1 kΩ from [a10] to −. Then the tick: 555 pin 3 [d6] to pin 1 [d11].',add:[{kind:'button',id:'SW',legs:{a:'e8',a2:'f8',b:'e10',b2:'f10'}},wire('+t8','j8','red'),wire('c10','c12','yellow','press'),ohm('RP','a10','-b10','1 kΩ'),wire('d6','d11','yellow','tick')]},
  {text:'<b>Lights.</b> Long legs in [i19], [i21] and [i23], short legs one column left. 1 kΩ from + to each [j19], [j21] and [j23].',add:[led(4,'i18','i19'),led(2,'i20','i21'),led(1,'i22','i23'),ohm('R4','+t19','j19','1 kΩ'),ohm('R2','+t21','j21','1 kΩ'),ohm('R1','+t23','j23','1 kΩ')]},
  {text:'<b>Gates to lights.</b> Pin 11 [h14] to [h18]. Pin 8 [g17] to [g20]. Pin 6 [d16] to [f22]. Then join each gate’s two inputs: [g12] to [g13], [h15] to [h16], and [b14] to [b15].',add:[wire('h14','h18','purple','out4'),wire('g17','g20','purple','out2'),wire('d16','f22','purple','out1'),wire('g12','g13','yellow','in4'),wire('h15','h16','yellow','in2'),wire('b14','b15','yellow','in1')]},
  {text:'<b>Counter.</b> Notch left, pin 1 in [e25]. Power is <b>not</b> at the corners: pin 5 [a29] to +, pin 10 [j29] to −. Pins 6 [a30] and 7 [a31] to −. The last 100 nF goes across the top rails.',add:[{kind:'chip',id:'U3',name:'74LS90',col:25,pins:14,legs:{}},wire('a29','+b29','red','five'),wire('j29','-t29','black','ten'),wire('a30','-b30','black'),wire('a31','-b31','black'),cap('C4','+t27','-t27','104')]},
  {text:'<b>Count.</b> The gate’s pin 3 [b13] to pin 14 [h25]. Then join the counter’s two halves: pin 12 [g27] to pin 1 [d25].',add:[wire('b13','h25','yellow','ticks'),wire('g27','d25','purple','join')]},
  {text:'<b>Back to 0 at six.</b> Pin 9 [g30] to pin 2 [d26]. Pin 8 [g31] to pin 3 [d27].',add:[wire('g30','d26','purple','reset2'),wire('g31','d27','purple','reset3')]},
  {text:'<b>Show the count.</b> Pin 12 [h27] to [c14]. Pin 9 [h30] to [g16]. Pin 8 [h31] to [h13].',add:[wire('h27','c14','yellow','show1'),wire('g16','h30','yellow','show2'),wire('h13','h31','yellow','show4')]},
  {text:'Check the power on each chip again, above all the counter’s pins 5 [a29] and 10 [j29]. Swapped, they can kill it. Supply <b>on</b>, and hold the button.',add:[]}],
 done:'Hold the button, and the lights should count slowly.',
 wrong:'Nothing yet? Supply off, and go to the Fix tab. It takes one symptom at a time.',
 size:[1060,590],notes:[[105,38,'+5 V','big'],[105,575,'0 V','big'],[850,440,'+5 V','big']],
 schematic:[rail('+','70,50','185,50','225,50','310,50','400,50','580,50','840,50','915,50','990,50'),rail('-','70,550','185,550','310,550','400,550','550,550','580,550','610,550','780,550','850,550','920,550'),rail('+','780,455','850,455','920,455'),
  {kind:'chip',step:1,id:'U1',name:'555',box:[150,110,110,220],nameAt:125,legs:{7:'150,150',6:'150,260',2:'150,300',3:'260,230',8:'185,110',4:'225,110',1:'185,330',5:'225,330'},names:{}},line(1,null,'185,50','185,110'),line(1,null,'225,50','225,110'),line(1,null,'185,330','185,550'),{...cap('C2','780,455','780,550','100 nF'),step:1},
  {...ohm('RA','70,50','70,150','1 kΩ'),step:2},{...ohm('RB','70,150','70,260','1 MΩ'),step:2},{...cap('C1','70,260','70,550','220 nF'),step:2},line(2,null,'70,150','150,150'),line(2,'link','70,260','115,260','150,260'),line(2,'link','115,260','115,300','150,300'),
  {kind:'gates',step:4,id:'U2',legs:{1:'360,230',2:'360,190',3:'450,210',14:'400,176',7:'400,244',4:'735,200',5:'735,220',6:'805,210',9:'735,290',10:'735,310',8:'805,300',12:'735,380',13:'735,400',11:'805,390'}},line(4,null,'400,50','400,176'),line(4,null,'400,244','400,550'),{...cap('C3','850,455','850,550','100 nF'),step:4},
  {kind:'button',step:5,id:'SW',legs:{a:'310,50',a2:'310,50',b:'310,190',b2:'310,190'}},line(5,'press','310,190','360,190'),{...ohm('RP','310,190','310,550','1 kΩ'),step:5},line(5,'tick','260,230','360,230'),
  ...[[1,840],[2,915],[4,990]].flatMap(([w,x])=>[{...ohm('R'+w,`${x},50`,`${x},120`,'1 kΩ'),step:6},{...led(w,`${x},190`,`${x},120`),step:6}]),
  line(7,'out1','805,210','840,210','840,190'),line(7,'out2','805,300','915,300','915,190'),line(7,'out4','805,390','990,390','990,190'),
  line(7,'in1','735,200','718,200','718,210','718,220','735,220'),line(7,'in2','735,290','718,290','718,300','718,310','735,310'),line(7,'in4','735,380','718,380','718,390','718,400','735,400'),
  {kind:'chip',step:8,id:'U3',name:'74LS90',box:[520,170,120,230],nameAt:125,legs:{14:'520,210',1:'520,260',2:'520,310',3:'520,360',12:'640,210',9:'640,270',8:'640,330',11:'640,380',5:'580,170',4:'540,170',13:'620,170',10:'550,400',6:'580,400',7:'610,400'},names:{}},line(8,'five','580,50','580,170'),line(8,'ten','550,400','550,550'),line(8,null,'580,400','580,550'),line(8,null,'610,400','610,550'),{...cap('C4','920,455','920,550','100 nF'),step:8},
  line(9,'ticks','450,210','520,210'),line(9,'join','640,210','665,210','665,135','495,135','495,260','520,260'),
  line(10,'reset2','640,270','680,270','680,445','480,445','480,310','520,310'),line(10,'reset3','640,330','655,330','655,428','500,428','500,360','520,360'),
  line(11,'show1','665,210','718,210'),line(11,'show2','680,270','700,270','700,300','718,300'),line(11,'show4','655,330','690,330','690,390','718,390')],
 currents:[
  {title:'Stopped on 3',answer:'about 20 mA',light:'dicethree',alt:'Two lights are on, with about 3 milliamps each. The chips take the rest.',lines:['Each light: 5 V − 1.8 V (LED) − 0.25 V (gate) = 2.95 V. Then 2.95 V ÷ 1,000 Ω = 3 mA.','Two are on, so 6 mA. The counter takes about 9 mA, and the other two chips about 5 mA between them.'],
   flows:[{kind:'big',at:[800,165],label:'3 mA',path:['840,50','840,210','805,210']},{kind:'big',at:[872,328],label:'3 mA',path:['915,50','915,300','805,300']},{kind:'none',at:[960,418],label:'0 mA'},{kind:'big',at:[600,110],label:'9 mA',path:['580,50','580,170']}]},
  {title:'Button held',answer:'5 mA more',light:'dicerun',alt:'The button sends 5 milliamps through its 1 kilohm to 0 volts.',lines:['5 V ÷ 1,000 Ω = 5 mA, through the button and its 1 kΩ to 0 V.','Almost none goes into the gate. It only looks at the voltage.'],
   flows:[{kind:'big',at:[350,330],label:'5 mA',path:['310,50','310,550']},{kind:'none',at:[338,172],label:'0'}]}],
 currentNote:'Worked out from typical datasheet figures, not measured. Two LS chips and a 555 vary a lot.',
 probe:{tip:'d13',clip:'-b20',tag:[440,330],clipTag:[590,330],settings:['500 ms','Roll','on'],note:'Worked out for 1 MΩ, then 10 kΩ, not measured.',screens:[
  {alt:'Flat and high until the button is held, then ticks 305 milliseconds apart, then flat again.',from:0,across:500,unit:'ms',trace:slow,lines:[600,2600],notes:[[640,6.5,'hold'],[2640,6.5,'let go'],[2700,3.8,'no ticks, no counting']]},
  {alt:'With 10 kilohms the ticks are 3.2 milliseconds apart.',from:0,across:1,unit:'ms',trace:quick,lines:[1.68,4.88],notes:[[3.28,5.3,'3.2 ms','middle'],[5.1,5.3,'312 ticks a second']]}],steps:[
  {title:'Where to attach',answer:'d13 and − rail',lines:['Supply off. Push a short wire into d13, which is the gate’s output, and hook the tip on it.','Put the clip on a short wire in the − rail. Only ever clip to 0 V: it joins to earth inside the scope.']},
  {title:'Set it up',lines:['Press Roll, so it draws as it happens.']},
  {title:'What you’ll see',lines:['Flat until you press. While you hold, one dip for every tick. Let go, and it stops dead.','The counter adds one each time the line drops.']},
  {title:'After the swap to 10 kΩ',answer:'3.2 ms',lines:['Turn Roll off. Set 1 ms a square and trigger on rising, 1.5 V. Hold the button: ticks 3.2 ms apart.','That’s 312 a second. The lights change too fast to follow.']}]},
 pages:{
  Goal:{steps:[
    {title:'What it does',set:{face:3},lines:['Hold the button and three lights race. Let go and they freeze on a number from 1 to 6.','There’s no code and no Arduino. Three chips do it all.']},
    {title:'Reading the lights',set:{face:5},sliders:[{id:'face',name:'Number',min:1,max:6,step:1,value:3,show:String}],lines:['The lights are worth 4, 2 and 1. Add up the ones that are on. All off means 6.']},
    {title:'Why it’s random',lines:['It goes round about 50 times a second, and your finger can’t aim at that. Where it stops is luck.']},
    {title:'Before you start',answer:'90 min',lines:['Nobody has built this one yet. It’s worked out from the chips’ datasheets, so test each part as you go.','It helps to have built the 555 circuit first.'],link:['sensors.html#ne555','The 555 timer →']}],
   picture:(step,{face})=>({svg:step===2?blocks(9):lights(step===0?3:step===3?0:face%6,step===0?'an example':'')})},
  Plan:{steps:[
    {title:'Tick',link:['sensors.html#ne555/How','How a 555 ticks →'],lines:['The 555 switches on and off, over and over. It never stops.']},
    {title:'Gate',link:['sensors.html#nand/How','How a gate works →'],lines:['A NAND gate sits in the way. It only passes the ticks on while the button is held.']},
    {title:'Count',link:['sensors.html#ls90/Count','See it count →'],lines:['The counter adds one for each tick. Its three outputs are worth 1, 2 and 4.']},
    {title:'Back to 0 at six',lines:['Six is 4 + 2. Those two outputs are wired to the counter’s reset pins, so the moment it reaches six, it’s 0 again.','So it goes 0, 1, 2, 3, 4, 5, 0. That’s six numbers, like a dice.']},
    {title:'Lights',lines:['The counter is good at pulling a wire down, but weak at pushing it up. So each output works a spare gate, and the gate pulls its light on.']}],
   picture:step=>({svg:blocks(step)})},
  Test:{steps:[
    {title:'Count slowly',sliders:[{id:'ticks',name:'Ticks so far',min:0,max:12,step:1,value:1,show:String}],lines:['Hold the button. About three times a second it steps: 1, 2, 3, 4, 5, then all off. Let go to freeze it.','It may skip one as you press, because buttons bounce.']},
    {title:'Speed it up',sliders:[{id:'rb',name:'The 1 MΩ, swapped for',min:0,max:6,step:1,value:0,show:i=>kilo(RBS[i])}],lines:['Supply off. Take out the 1 MΩ and put 10 kΩ in the same two holes.']},
    {title:'Roll it',lines:['Hold, then let go. Add up the lights.','You should never see 4 and 2 lit together.']},
    {title:'Is it fair?',tally:true,lines:['Roll it 60 times, and press what you get.']}],
   picture:(step,{ticks,rb,rolls})=>step===0?{svg:lights(ticks%6),says:`${ticks} tick${ticks===1?'':'s'}: ${sum(ticks%6)}.`}
    :step===1?{svg:svg(c,{glow:['RB'],values:{RB:kilo(RBS[rb])}}),says:(f=>`${f<10?f.toFixed(1):Math.round(f)} ticks a second. ${f<5?'Slow enough to follow.':f<40?'Hard to follow, but you might aim.':'Too fast to aim.'}`)(hz(RBS[rb]))}
    :step===2?{svg:faces()}:{svg:tally(rolls),says:verdict(rolls.length)}},
  Next:{steps:[
    {title:'Turn it into a coin',lines:['Supply off. Take pin 3’s reset wire out of g31 and put that end in i30, which is pin 9. Leave the other reset wire alone.','Now it goes back to 0 at two, so it only shows 0 or 1. Heads or tails.']},
    {title:'Watch it on the scope',lines:['Open the Build tab and choose Scope. You can see the ticks get through only while you hold the button.']},
    {title:'Count for real',link:['sensors.html#ls90','74LS90 counter →'],lines:['The same counter can go all the way to 9. Its own page shows how, and what else it can do.']},
    {title:'More projects',link:['projects.html','All projects →'],lines:['The next ones use an Arduino, so the logic moves into code.']}],
   picture:step=>({svg:step===0?svg(c,{glow:['reset3']}):step===1?blocks(1):step===2?blocks(2):blocks(9)})}},
 fix:[
  {title:'Nothing lights at all',lines:['All off can mean 6, so hold the button first.','Still dark? Check the counter’s power: pin 5 at a29 to +, pin 10 at j29 to −. Then the NAND chip’s pins 14 and 7.'],glow:['five','ten','U3','U2']},
  {title:'Lights, but they never change',lines:['The ticks aren’t getting in. Follow them: 555 pin 3 at d6, the gate at d11, out at b13, the counter at h25.','Then check the button: a quarter turn fixes one that’s round the wrong way.'],glow:['tick','ticks','press','SW']},
  {title:'It counts with no button pressed',lines:['The 1 kΩ from a10 to − is missing or loose. Without it, the gate thinks the button is held.'],glow:['RP']},
  {title:'4 and 2 light together',lines:['It’s going past five. Check the two reset wires: g30 to d26, and g31 to d27.'],glow:['reset2','reset3']},
  {title:'The order is wrong',lines:['It should go 1, 2, 3, 4, 5, off. Check pin 12 at g27 reaches pin 1 at d25, then the three wires to the gates. The 100 nF capacitors matter too.'],glow:['join','show1','show2','show4','C3','C4']},
  {title:'One light never comes on',lines:['Turn that LED round: the long leg goes on the right, under its 1 kΩ. Still dark? Check its wire back to the NAND chip.'],glow:['L4','L2','L1','out4','out2','out1']}]};
c.kit.at(-1)[0]=String(c.steps.flatMap(s=>s.add).filter(p=>p.kind==='wire').length);
if(typeof document!=='undefined')document.head.append(Object.assign(document.createElement('style'),{textContent:'.dicethree .dice1,.dicethree .dice2{opacity:.5}'}));
})();
