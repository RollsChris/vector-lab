// nand: its one-screen page. Shared drawing code is in ../board.js, and the 14-pin chip picture is in ls90.js.
// Figures are from Fairchild's DM74LS00 datasheet (DS006439, 2000) and Texas Instruments' CD74HCT00 one (SCHS398, 2021).
(()=>{
const {T,frame,draw,symbol}=window.bench,RED='#ff5a5a',WHITE='#edf7ff',BLUE='#8dd4ff',GREY='#5d7182',WIRE='#b9c6cf',GOLD='#ffd257',GREEN='#5fe0a0',MID='text-anchor:middle;';
// This light only comes on when both buttons are pressed, so it mustn't blink with the shared one.
const css=`<style>.nandon .nandglow{opacity:.45}</style>`,mine=s=>css+s.replace('class="glow"','class="nandglow"');
draw.nandled=o=>mine(draw.led(o));
symbol.nandled=o=>mine(symbol.led(o));
const wire=(a,b,colour,id)=>({kind:'wire',id,legs:{a,b},colour}),resistor=(id,a,b)=>({kind:'resistor',id,legs:{a,b},value:'1 kΩ'}),button=(id,col)=>({kind:'button',id,legs:{a:'e'+col,a2:'f'+col,b:'e'+(col+2),b2:'f'+(col+2)}});
const line=(step,id,...points)=>({kind:'line',step,id,points}),rail=(sign,...points)=>({kind:'line',step:0,rail:sign,points});
const flow=(kind,at,label,...path)=>({kind,at,label,path:path.length?path:undefined});
const path=(d,colour=WIRE,w=2.5,o='')=>`<path d="${d}" fill="none" stroke="${colour}" stroke-width="${w}" stroke-linejoin="round" ${o}/>`,dot=(x,y,c='#d5e2ea')=>`<circle cx="${x}" cy="${y}" r="5" fill="${c}"/>`;
const word=(x,y,s,o='')=>T(x,y,s,`${MID}fill:${WHITE};font-weight:600;font-size:18px;${o}`),small=(x,y,s,o='')=>T(x,y,s,MID+o),pin=(x,y,n)=>T(x,y,n,`${MID}fill:${BLUE};font-weight:700;font-size:16px`);
const nand=(a,b)=>a&&b?0:1,run=(v,d)=>path(d,v?GREEN:GREY,v?4:3),bit=(x,y,v)=>T(x,y,v,`${MID}font-weight:700;font-size:24px;fill:${v?GREEN:'#9db2c0'}`);
/** A NAND gate with its middle at y. Inputs arrive 18 above and below, and the output leaves at x + 100. */
const gate=(x,y,s='')=>`<path d="M${x} ${y-36}H${x+48}A36 36 0 0 1 ${x+48} ${y+36}H${x}Z" fill="#141c27" stroke="${BLUE}" stroke-width="2.5"/><circle cx="${x+92}" cy="${y}" r="8" fill="#0d141d" stroke="${BLUE}" stroke-width="2.5"/>${word(x+40,y+6,s,'font-size:16px')}`;
// --- Basics
const CASES=[[0,0],[1,0],[0,1],[1,1]];
const truth=(a,b)=>{
 const q=nand(a,b);
 return frame(`Input A is ${a?'high':'low'} and input B is ${b?'high':'low'}, so the output is ${q?'high':'low'}.`,
  `${[[a,92,'A'],[b,176,'B']].map(([v,y,n])=>word(70,y+7,'Input '+n)+bit(200,y-10,v)).join('')}${run(a,'M112 92H252V116H290')}${run(b,'M112 176H252V152H290')}${gate(290,134,'NAND')}${run(q,'M390 134H510')}${bit(450,124,q)}<circle cx="510" cy="134" r="9" fill="${q?GREEN:GREY}"/>${word(588,141,'Output '+(q?'high':'low'))}
${['A','B','Output'].map((s,k)=>small(155+k*180,262,s,'font-size:18px')).join('')}${path('M50 276H620',GREY,1.5)}
${CASES.map(([p,r],k)=>`${p===a&&r===b?`<rect x="50" y="${288+k*52}" width="570" height="46" rx="6" fill="#143049" stroke="${BLUE}"/>`:''}${[p,r,nand(p,r)].map((v,j)=>word(155+j*180,318+k*52,v?'high':'low',`font-size:20px;fill:${j===2&&!v?GOLD:p===a&&r===b?'#fff':'#9db2c0'}`)).join('')}`).join('')}`);
};
const scale=()=>{const y=v=>440-v*72;return frame('An input under 0.8 volts counts as low. Over 2 volts counts as high.',
 `<rect x="210" y="${y(5)}" width="110" height="${3*72}" fill="#174a35"/><rect x="210" y="${y(2)}" width="110" height="${1.2*72}" fill="#1a222d"/><rect x="210" y="${y(.8)}" width="110" height="${.8*72}" fill="#143049"/><rect x="210" y="${y(5)}" width="110" height="360" fill="none" stroke="#9cb4c6" stroke-width="2.5"/>${[[5,'5 V'],[2,'2 V'],[.8,'0.8 V'],[0,'0 V']].map(([v,s])=>T(196,y(v)+6,s,'text-anchor:end;font-size:19px')).join('')}${T(345,y(3.5)+8,'High, or 1',`fill:${GREEN};font-weight:700;font-size:26px`)}${T(345,y(1.4)+6,'neither: keep out','font-size:20px')}${T(345,y(.4)+8,'Low, or 0',`fill:${BLUE};font-weight:700;font-size:26px`)}${small(265,480,'what an input sees','font-size:18px')}`)};
const loose=()=>frame('On the left a loose input: it could count as high or low. On the right the input is tied to 0 volts, so it is low.',
 [[170,0],[500,1]].map(([x,ok])=>`<rect x="${x-20}" y="130" width="110" height="120" rx="7" fill="#141c27" stroke="#9cb4c6" stroke-width="2.5"/>${word(x+35,ok?199:206,ok?'low':'?',`font-size:${ok?26:46}px;font-weight:700;fill:${ok?GREEN:'#ff8080'}`)}${path(ok?`M${x-20} 190H${x-90}V320M${x-120} 320H${x-60}`:`M${x-20} 190H${x-90}`,ok?WIRE:'#ff8080',3)}${ok?word(x-90,352,'0 V'):`<circle cx="${x-96}" cy="190" r="6" fill="none" stroke="#ff8080" stroke-width="2.5"/>`}${word(x,430,ok?'Tied: always low':'Loose: anyone’s guess',`fill:${ok?GREEN:'#ff8080'}`)}`).join(''));
// --- How
const mini=(x,y,d)=>`<path d="M${x} ${y-24}h${d*30}a24 24 0 0 ${d>0?1:0} 0 48h${-d*30}Z" fill="#141c27" stroke="${BLUE}" stroke-width="2.5"/><circle cx="${x+d*61}" cy="${y}" r="7" fill="#0d141d" stroke="${BLUE}" stroke-width="2.5"/>`;
const named=(list,x,to)=>list.map(([n,s],i)=>pin(x,82+i*60,n)+small(to,82+i*60,s,s==='out'?`fill:#ff8080;font-weight:700`:'')).join('');
const layout=()=>frame('Four gates in one chip. On the left, pins 1 and 2 go in and 3 comes out, then 4 and 5 go in and 6 comes out. On the right, pins 13 and 12 go in and 11 comes out, then 10 and 9 go in and 8 comes out.',
 `<rect x="130" y="40" width="410" height="440" rx="8" fill="#111923" stroke="#9cb4c6" stroke-width="2.5"/><path d="M315 40A20 20 0 0 0 355 40Z" fill="#0d141d" stroke="#9cb4c6" stroke-width="2.5"/>
${named([[1,'in'],[2,'in'],[3,'out'],[4,'in'],[5,'in'],[6,'out'],[7,'0 V']],110,68)}${named([[14,'+5 V'],[13,'in'],[12,'in'],[11,'out'],[10,'in'],[9,'in'],[8,'out']],562,608)}
${[76,256].map(y=>`${path(`M130 ${y}H160V${y+22}H180M130 ${y+60}H160V${y+38}H180M248 ${y+30}H290V${y+120}H130`)}${mini(180,y+30,1)}`).join('')}${[136,316].map(y=>`${path(`M540 ${y}H510V${y+22}H490M540 ${y+60}H510V${y+38}H490M422 ${y+30}H380V${y+120}H540`)}${mini(490,y+30,-1)}`).join('')}`);
const switches=({a,b})=>{
 const q=nand(a,b),X=300,sw=(y,v,name,say)=>`${path(v?`M${X} ${y+50}V${y}`:`M${X} ${y+50}L${X-30} ${y+4}`,v?GOLD:WHITE,5)}${dot(X,y)}${dot(X,y+50)}${T(X-50,y+22,name,`text-anchor:end;fill:${WHITE};font-weight:600;font-size:18px`)}${T(X-50,y+44,say,'text-anchor:end')}`;
 return frame(`Input A is ${a?'high':'low'} and input B is ${b?'high':'low'}. The output is joined to ${q?'5 volts, so it is high':'0 volts, so it is low'}.`,
  `<rect x="100" y="84" width="330" height="346" rx="7" fill="#111923" stroke="#9cb4c6" stroke-width="2.5"/>${path(`M${X} 54V110M${X} 160V260M${X} 310V350M${X} 400V462`)}${path(`M${X} 210H500`,q?GREEN:GREY,4)}${dot(X,210)}${sw(110,q,'Pull up',q?'closed':'open')}${sw(260,a,'Input A',a?'high: closed':'low: open')}${sw(350,b,'Input B',b?'high: closed':'low: open')}${word(X+44,56,'+5 V')}${word(X+40,474,'0 V')}${word(566,216,q?'high':'low',`font-size:26px;fill:${q?GREEN:'#9db2c0'}`)}${small(566,180,'output')}`);
};
const OHMS=[220,1000,10000,1e6],ohms=i=>OHMS[i]>=1e6?'1 MΩ':OHMS[i]>=1000?OHMS[i]/1000+' kΩ':OHMS[i]+' Ω';
const pull=({r})=>{
 const v=.36*OHMS[r]/1000,shown=Math.min(v,5),y=n=>430-n*66,ok=v<=.8;
 return {svg:frame(`With ${ohms(r)} to 0 volts, the sum gives ${v>5?'more than 5':+v.toFixed(2)} volts. Low has to be 0.8 volts or less.`,
  `${path('M60 130H230M150 130V190M150 270V350M110 350H190')}<rect x="230" y="80" width="90" height="100" rx="6" fill="#141c27" stroke="#9cb4c6" stroke-width="2.5"/>${word(275,136,'chip')}<rect x="136" y="190" width="28" height="80" fill="#0d141d" stroke="${BLUE}" stroke-width="2.5"/>${word(212,250,ohms(r))}${word(150,382,'0 V')}${T(60,112,'switch')}${path('M225 146H176V182',GOLD,4,'stroke-dasharray="8 6"')}<path d="M176 200l-9 -18h18Z" fill="${GOLD}"/>${T(60,440,'0.36 mA at most',`fill:${GOLD};font-weight:600`)}${T(60,462,'comes out of the pin',`fill:${GOLD};font-weight:600`)}
<rect x="430" y="${y(5)}" width="80" height="330" fill="#0a1017" stroke="${GREY}" stroke-width="2"/><rect x="432" y="${y(shown)}" width="76" height="${shown*66}" fill="${ok?'#2f9e6a':'#b8433f'}"/><path d="M420 ${y(.8)}H600" stroke="#fff" stroke-width="2" stroke-dasharray="6 5"/>${T(522,y(.8)-8,'0.8 V','fill:#fff;font-weight:600')}${T(522,y(.8)+22,'low is below')}${T(522,y(5)+6,'5 V')}${T(522,y(0)+5,'0 V')}${word(470,470,'Voltage on the input')}`),
  says:`0.36 mA × ${ohms(r)} = ${v>5?v+' V. Impossible, so it stays high.':+v.toFixed(2)+' V. '+(ok?'Low enough.':'Too high to count as low.')}`};
};
// The other input is high for the first half, then low.
const ticks=()=>{
 const lane=(y,f,name,colour)=>{let d='';for(let k=0;k<12;k++)d+=`${k?'L':'M'}${170+k*38} ${f(k%2,k<6?1:0)?y-60:y}H${170+(k+1)*38}`;return T(30,y-24,name,`fill:${colour};font-weight:600;font-size:18px`)+path(d,colour,4)};
 return frame('Ticks go into one input. While the other input is high they come out upside down. When it goes low, the output stays high.',`<path d="M398 60V430" stroke="${GREY}" stroke-width="1.5" stroke-dasharray="5 6"/>${lane(150,v=>v,'Ticks in',GOLD)}${lane(280,(_,g)=>g,'Other input',BLUE)}${lane(410,nand,'Output','#ff8080')}${word(284,470,'gets through')}${word(512,470,'blocked')}`);
};
// --- Gates: everything made from NANDs. Green wires are high.
const from=(name,y,v)=>word(42,y+7,name,'font-size:22px')+bit(76,y-8,v),end=(x,y,q)=>bit(x-24,y-12,q)+`<circle cx="${x+12}" cy="${y}" r="9" fill="${q?GREEN:GREY}"/>`+word(x+44,y+7,q?'high':'low');
const made=[
 a=>{const q=nand(a,a);return frame(`NOT. A is ${a}, so out is ${q}.`,`${from('A',260,a)}${run(a,'M58 260H190M190 242V278M190 242H240M190 278H240')}${dot(190,260)}${gate(240,260)}${run(q,'M340 260H540')}${end(540,260,q)}`)},
 (a,b)=>{const n=nand(a,b),q=nand(n,n);return frame(`AND. A is ${a} and B is ${b}, so out is ${q}.`,`${from('A',200,a)}${from('B',320,b)}${run(a,'M58 200H110V242H150')}${run(b,'M58 320H110V278H150')}${gate(150,260)}${run(n,'M250 260H330M330 242V278M330 242H370M330 278H370')}${dot(330,260)}${gate(370,260)}${run(q,'M470 260H560')}${end(560,260,q)}${small(200,330,'NAND')}${small(420,330,'flip it back')}`)},
 (a,b)=>{const p=nand(a,a),r=nand(b,b),q=nand(p,r);return frame(`OR. A is ${a} and B is ${b}, so out is ${q}.`,`${from('A',150,a)}${from('B',370,b)}${run(a,'M58 150H120M120 132V168M120 132H160M120 168H160')}${run(b,'M58 370H120M120 352V388M120 352H160M120 388H160')}${dot(120,150)}${dot(120,370)}${gate(160,150)}${gate(160,370)}${run(p,'M260 150H320V242H370')}${run(r,'M260 370H320V278H370')}${gate(370,260)}${run(q,'M470 260H560')}${end(560,260,q)}${small(210,216,'flip A')}${small(210,436,'flip B')}`)},
 (a,b)=>{const m=nand(a,b),p=nand(a,m),r=nand(m,b),q=nand(p,r);return frame(`XOR. A is ${a} and B is ${b}, so out is ${q}.`,`${from('A',112,a)}${from('B',408,b)}${run(a,'M58 112H290M110 112V242H140')}${run(b,'M58 408H290M110 408V278H140')}${dot(110,112)}${dot(110,408)}${gate(140,260)}${run(m,'M240 260H262M262 148V372M262 148H290M262 372H290')}${dot(262,260)}${gate(290,130)}${gate(290,390)}${run(p,'M390 130H412V242H436')}${run(r,'M390 390H412V278H436')}${gate(436,260)}${run(q,'M536 260H590')}${end(590,260,q)}`)}];
const inA={id:'a',name:'Input A',min:0,max:1,step:1,value:1,show:v=>v?'high':'low'},inB={...inA,id:'b',name:'Input B'};
const press1=['55,50','90,50','90,470','55,470'],press2=['90,50','215,50','215,470','90,470'],chipFlow=['215,50','395,50','395,250','475,250','475,470','215,470'];
const input=(g,other)=>({name:`Gate ${g} in`,job:`Feeds pin ${[3,6,8,11][g-1]}`,what:other?`Gate ${g}’s other input. It works with pin ${other}.`:`One of gate ${g}’s two inputs.`,here:'A high or low signal. If you don’t use this gate, 0 V.',without:'Loose, it can pick up stray signals and flip.'});
const output=(g,a,b,first)=>({name:`Gate ${g} out`,job:`From ${a} and ${b}`,what:`Low only when pins ${a} and ${b} are both high.`,here:'Whatever you want to control. If you don’t use this gate, nothing.',without:first?'Here the output is numbered before its inputs, so it’s easy to mix up. Tied to 0 V, it’s a short.':'Never tie an output to 0 V or +5 V. That’s a short.'});
const c={
 tabs:['Basics','Pins','How','Gates','Build','Change','Limits'],after:['Change','Try changing it'],
 lead:'Goes low only when both inputs are high.',
 links:[['dice.html','Project: dice with no code →'],['sensors.html#ls90','74LS90 counter →']],
 chip:'NAND',pinPicture:window.bench.chip14,
 pins:[
  input(1),input(1,1),output(1,1,2),input(2),input(2,4),output(2,4,5),
  {name:'Ground',job:'0 V',what:'The chip’s 0 V, shared by all four gates.',here:'The supply’s 0 V.',without:'Swapped with pin 14, it can kill the chip.'},
  output(3,9,10,true),input(3),input(3,9),output(4,12,13,true),input(4),input(4,12),
  {name:'Supply',job:'+5 V',what:'Power in, for all four gates.',here:'The supply’s +5 V.',without:'Swapped with pin 7, it can kill the chip. Check both before you switch on.'}],
 probe:{tip:'e18',clip:'-t18',tag:[556,242],clipTag:[556,75],settings:['1 s','Roll','on'],note:'Worked out from typical datasheet figures, not measured.',screens:[
  {alt:'Pin 3 stays high while one button is held, and goes low only while both are.',from:0,across:1,trace:t=>t>=3&&t<6?.25:3.4,bars:[[1,6,'button 1 held'],[3,8,'button 2 held']],notes:[[4.5,1,'both: low','middle'],[9.8,3.8,'any other time: high','end']]},
  {alt:'A high of 3.4 volts means a 74LS00. A high close to 5 volts means a 74HCT00.',from:0,across:1,trace:()=>3.4,ghost:()=>4.95,notes:[[9.8,3.7,'74LS00, about 3.4 V','end'],[9.8,5.3,'74HCT00, close to 5 V','end']]}],steps:[
  {title:'Where to attach',answer:'e18 and − rail',lines:['Supply off. Push a short wire into e18, which joins to pin 3, the output. Hook the tip on it.','Put the clip on a short wire in the − rail. Only ever clip to 0 V: it joins to earth inside the scope.']},
  {title:'Set it up',lines:['Press Roll, so it draws as it happens.']},
  {title:'What you’ll see',lines:['Supply on. Hold button 1: nothing changes. Add button 2, and the line drops. Let go of either, and it’s high again.','That drop is what lights the LED.']},
  {title:'Which chip have you got?',lines:['Let go of both and read the high level. A 74LS00 only reaches about 3.4 V. A 74HCT00 gets close to 5 V.','Both count as high to the next chip.']}]},
 title:'Light only when both are pressed',columns:20,
 alt:'A NAND chip on a breadboard with two push buttons, two pull-down resistors and a red LED on pin 3.',
 kit:[['1','74LS00 or 74HCT00'],['2','push buttons'],['1','red LED'],['3','1 kΩ'],['1','100 nF (104)'],['1','breadboard'],['15','wires']],
 steps:[
  {text:'Supply <b>off</b>. Set it to 5.0 V, 50 mA. Its + goes to the top red rail and its − to the top blue rail. Two wires carry both down to the bottom rails.',add:[wire('+t1','+b1','red'),wire('-t20','-b20','black')]},
  {text:'Touch something earthed first: static can hurt the HCT chip. Push it in across the gap, notch to the left. Pin 1 goes in [e10].',add:[{kind:'chip',id:'U1',name:'NAND',col:10,pins:14,legs:{}}]},
  {text:'<b>Power.</b> Pin 14 [j10] to +. Pin 7 [a16] to −.',add:[wire('+t10','j10','red'),wire('a16','-b16','black')]},
  {text:'<b>Spare inputs.</b> Pins 4, 5, 9, 10, 12 and 13 to −: [a13], [a14], [j15], [j14], [j12] and [j11]. Skip 6, 8 and 11: they’re outputs.',add:[wire('a13','-b13','black'),wire('a14','-b14','black'),wire('j15','-t15','black'),wire('j14','-t14','black'),wire('j12','-t12','black'),wire('j11','-t11','black')]},
  {text:'<b>Button 1</b> across the gap, legs in columns 2 and 4. [j2] to +. Then [b4] to pin 1 [b10].',add:[button('SW1',2),wire('+t2','j2','red'),wire('b4','b10','yellow','in1')]},
  {text:'<b>Button 2</b> the same way, columns 6 and 8. [j6] to +. Then [c8] to pin 2 [c11].',add:[button('SW2',6),wire('+t6','j6','red'),wire('c8','c11','yellow','in2')]},
  {text:'<b>Hold them low.</b> 1 kΩ from [a4] to −, and 1 kΩ from [a8] to −.',add:[resistor('RP1','a4','-b4'),resistor('RP2','a8','-b8')]},
  {text:'<b>Light.</b> 1 kΩ from + to [a19]. LED long leg [c19], short leg [c18]. Then [b18] to pin 3 [b12].',add:[resistor('R1','+b19','a19'),{kind:'nandled',id:'LED',legs:{long:'c19',short:'c18'},colour:RED},wire('b18','b12','purple','out')]},
  {text:'<b>Steady.</b> 100 nF across the two top rails, beside the chip.',add:[{kind:'cap',id:'C1',legs:{a:'+t17',b:'-t17'},value:'104'}]},
  {text:'Check pins 14 and 7 again. Supply <b>on</b>. Press one button, then the other, then both.',add:[]}],
 done:'One button does nothing. Hold both, and the light comes on.',
 wrong:'Always off? Supply off, then check the LED’s long leg is in c19. On with nothing pressed? Give each button a quarter turn, and check the two 1 kΩ to −.',
 size:[670,520],
 notes:[[28,56,'+5 V','big'],[28,476,'0 V','big'],[385,374,'spare inputs']],
 schematic:[
  rail('+','55,50','90,50','215,50','395,50','590,50','640,50'),rail('-','55,470','90,470','215,470','315,470','341,470','367,470','393,470','419,470','445,470','475,470','640,470'),
  {kind:'chip',step:1,id:'U1',name:'NAND',nameAt:190,box:[300,140,190,260],legs:{1:'300,210',2:'300,290',3:'490,240',14:'395,140',4:'315,400',5:'341,400',9:'367,400',10:'393,400',12:'419,400',13:'445,400',7:'475,400',6:'490,290',8:'490,320',11:'490,350'},names:{1:'in',2:'in',3:'out'}},
  line(2,null,'395,140','395,50'),line(2,null,'475,400','475,470'),
  ...[315,341,367,393,419,445].map(x=>line(3,null,`${x},400`,`${x},470`)),
  {kind:'button',step:4,id:'SW1',legs:{a:'90,50',a2:'90,50',b:'90,210',b2:'90,210'},value:'button 1'},line(4,'in1','90,210','300,210'),
  {kind:'button',step:5,id:'SW2',legs:{a:'215,50',a2:'215,50',b:'215,290',b2:'215,290'},value:'button 2'},line(5,'in2','215,290','300,290'),
  {kind:'resistor',step:6,id:'RP1',legs:{a:'90,210',b:'90,470'},value:'1 kΩ'},{kind:'resistor',step:6,id:'RP2',legs:{a:'215,290',b:'215,470'},value:'1 kΩ'},
  {kind:'resistor',step:7,id:'R1',legs:{a:'590,50',b:'590,140'},value:'1 kΩ',side:-1},{kind:'nandled',step:7,id:'LED',legs:{long:'590,140',short:'590,240'},colour:RED},line(7,'out','590,240','490,240'),
  {kind:'cap',step:8,id:'C1',legs:{a:'640,50',b:'640,470'},value:'100 nF',side:-1}],
 currents:[
  {title:'None pressed',answer:'about 1 mA',alt:'Nothing pressed. About 1 milliamp goes in to run the chip. The light is off.',lines:['The chip itself: 0.8 mA, pin 14 to pin 7.','Pin 3 is high, so the light has no way out to 0 V.','Each low LS input lets out up to 0.36 mA, through its 1 kΩ.'],
   flows:[flow('big',[300,38],'1 mA','55,50',...chipFlow,'55,470'),flow('none',[540,268],'0 mA')]},
  {title:'One pressed',answer:'about 6 mA',alt:'Button 1 pressed. 5 milliamps goes through its resistor, and 1 to run the chip. The light is off.',lines:['Button 1: 5 V ÷ 1,000 Ω = 5 mA, straight through its 1 kΩ to 0 V.','Almost none goes into pin 1: 0.02 mA at most.','The chip itself: about 1 mA.'],
   flows:[flow('big',[128,280],'5 mA',...press1),flow('big',[300,38],'1 mA','90,50',...chipFlow,'90,470'),flow('none',[540,268],'0 mA')]},
  {title:'Both pressed',answer:'about 14 mA',light:'nandon',alt:'Both pressed. 5 milliamps through each pull-down resistor, 3 through the light and 1 to run the chip.',lines:['Two buttons: 5 mA each.','The light: 5 V − 1.8 V (LED) − 0.25 V (output) = 2.95 V. Then 2.95 V ÷ 1,000 Ω = 2.95 mA, into pin 3.','The chip itself: about 1 mA.'],
   flows:[flow('big',[128,280],'5 mA',...press1),flow('big',[253,335],'5 mA',...press2),flow('big',[300,38],'4 mA',...chipFlow),flow('big',[540,268],'3 mA','395,50','590,50','590,240','475,240'),flow('big',[435,238],'1 mA')]}],
 currentNote:'Worked out for the 74LS00 from typical datasheet figures, not measured. The 74HCT00 itself takes far less.',
 change:[
  {do:'Make it flip: take button 2’s wire off c8, and move that end to d10',see:'Pins 1 and 2 are now joined. Button 1 works the light alone: high in, low out.',glow:['in2'],light:'nandon'},
  {do:'74LS00 only: take out button 1’s 1 kΩ',see:'Button 2 now lights it alone. A loose LS input usually acts high. Don’t leave an HCT input loose.',glow:['RP1'],light:'nandon'},
  {do:'Swap in the other NAND chip',see:'It works just the same. The pins match. Touch something earthed before you pick up the HCT one.',glow:['U1'],light:''}],
 specs:[['Supply, LS','Never above 7 V','4.75 to 5.25 V'],['Supply, HCT','Never above 7 V','4.5 to 5.5 V'],['Output low, LS','Most to take in','8 mA'],['Output low, HCT','Most to take in','4 mA'],['Output high, LS','Most to give','0.4 mA'],['Input low, both','Counts as low','0.8 V or less'],['Input high, both','Counts as high','2 V or more']],
 pages:{
  Basics:{
   steps:[
    {title:'What does it do?',lines:['It looks at two inputs and gives one answer: low only when both are high.'],sliders:[inA,inB]},
    {title:'High and low?',lines:['High is near 5 V, written 1. Low is near 0 V, written 0.','“And” would go high for two highs. NAND is “not and”, so it goes low.']},
    {title:'Four in one chip',lines:['In a 74LS00 or a 74HCT00. Each one is called a gate. They only share the power.','On the right, the output has the lowest number: 8, then 9 and 10.']},
    {title:'What’s it for?',link:['dice.html','The dice uses one →'],lines:['Letting ticks through when you say so, acting when two things are true, and building other logic.']},
    {title:'Take care',lines:['Never leave an input loose. Tie spare ones to 0 V.','Static can hurt a 74HCT00. Touch something earthed first.']}],
   picture:(i,v)=>({svg:[()=>truth(v.a,v.b).replace('0 0 670 520','0 0 670 500').replace('height="516"','height="496"'),scale,layout,ticks,loose][i]()})},
  How:{
   steps:[
    {title:'Two switches in a row',sliders:[inA,inB],lines:['Both must close to pull the output low. It’s only a picture: the real chips have more inside.']},
    {title:'Holding an input low',sliders:[{id:'r',name:'Resistor to 0 V',min:0,max:3,step:1,value:1,show:ohms}],lines:['An open switch leaves an input loose, so add a resistor to 0 V. A low LS input lets a little current out, so keep it small.']},
    {title:'Strong down, weak up',lines:['Low, an LS output can take in 8 mA. High, it should give only 0.4 mA.','So wire a light from + to the output, with a resistor. It comes on when the output is low.']}],
   picture:(i,v)=>i===1?pull(v):{svg:i?window.bench.pulls():switches(v),says:i?'':v.a&&v.b?'Both are high, so the output is low.':'They aren’t both high, so the output is high.'}},
  Gates:{
   steps:[
    {title:'NOT: flip it',answer:'1 gate',sliders:[inA],lines:['Join both inputs. High in gives low out.']},
    {title:'AND: both',answer:'2 gates',sliders:[inA,inB],lines:['A NAND, then flip its answer.']},
    {title:'OR: either',answer:'3 gates',sliders:[inA,inB],lines:['Flip each input first, then NAND them.']},
    {title:'XOR: one, not both',answer:'4 gates',sliders:[inA,inB],lines:['That’s the whole chip. NOT, AND and OR can make any table of 0s and 1s, so NAND alone can too.']}],
   picture:(i,{a,b})=>({svg:made[i](a,b),says:'Green wires are high.'})}}};
window.circuits.nand=c;
})();
