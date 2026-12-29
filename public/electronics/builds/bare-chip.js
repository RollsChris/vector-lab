// Arduino on a breadboard: its one-screen page. Shared drawing code is in ../board.js.
(()=>{
const {T,frame,blocks,chart}=window.bench,mid='text-anchor:middle;';
const wire=(a,b,colour,id,bow)=>({kind:'wire',id,legs:{a,b},colour,bow}),line=(step,id,...points)=>({kind:'line',step,id,points}),rail=(sign,...points)=>({kind:'line',step:0,rail:sign,points});
const cap=(id,a,b)=>({kind:'cap',id,legs:{a,b},value:'104'}),RED='#ff5a5a';
// The chip on its own, notch up, with the legs we use picked out.
const USED={1:'reset',7:'+5 V',8:'0 V',17:'data in',18:'data out',19:'clock, LED',20:'+5 V',22:'0 V'};
const seen=lit=>frame('The chip from above, notch at the top. Pin 1 is top left. Count down the left to 14, then up the right to 28.',`<path d="M265 40H315A20 20 0 0 0 355 40H405V480H265Z" fill="#1a2430" stroke="#9cb4c6" stroke-width="2.5"/>${Array.from({length:28},(_,i)=>{const n=i+1,left=n<15,y=62+(left?i:28-n)*30.5,on=lit.includes(n);return `<rect x="${left?243:405}" y="${y-7}" width="22" height="14" rx="2" fill="${on?'#ffd257':'#7c8d9a'}"/>${T(left?280:390,y+6,n,`text-anchor:${left?'start':'end'};font-weight:700;font-size:16px;fill:${on?'#ffd257':'#8dd4ff'}`)}${USED[n]?T(left?230:440,y+7,USED[n],`text-anchor:${left?'end':'start'};font-size:20px;fill:${on?'#fff':'#9db2c0'}`):''}`}).join('')}${T(335,268,'328P',mid+'fill:#eaf6ff;font-weight:700;font-size:24px')}`);
const plan={alt:'The Uno loads the program into the chip. Power, reset and the capacitors keep it running, and it blinks the light.',boxes:{uno:[0,0,'Uno','loads the program'],chip:[1,0,'The chip','runs it'],led:[2,0,'LED','blinks'],power:[0,1,'5 V','runs the chip'],caps:[1,1,'2 capacitors','keep it steady'],reset:[2,1,'10 kΩ','stops it restarting']},joins:['uno>chip','chip>led','caps>chip']};
const led={id:'led',name:'LED resistor',min:.5,max:4.5,step:.1,value:1,show:v=>v+' kΩ'},amps=k=>3/k;
const spare=[...[2,3,4,5,6,9].map((n,i)=>[n,`330,${345+i*29}`]),...[10,11,12,13,14,15,16,21,23,24,25,26,27,28].map((n,i)=>[n,`530,${120+i*29}`])];
window.circuits['bare-chip']={
 project:true,back:['projects.html','All projects'],name:'Arduino on a breadboard',lead:'Run the Uno’s chip with no Uno round it.',
 tabs:['Goal','Parts','Plan','Build','Code','Test','Fix','Next'],off:'USB unplugged first.',safe:'The USB stays unplugged while you wire. The Uno only loads the program.',
 title:'Wire the chip, load it, then set it free',columns:22,side:240,
 alt:'A 28-pin chip on a breadboard with an LED, two resistors and two capacitors, joined to an Uno by six wires.',
 kit:[['1','ATmega328P chip'],['1','Uno and USB cable'],['1','10 kΩ'],['1','1 kΩ'],['2','100 nF, code 104'],['1','LED'],['1','breadboard'],['13','wires'],['1','multimeter']],
 steps:[
  {text:'<b>Make the Uno a programmer.</b> Nothing on the breadboard yet. In the Arduino IDE open File, Examples, ArduinoISP and upload it to the Uno. Then <b>unplug</b>.',add:[]},
  {text:'<b>Chip.</b> Touch something earthed first. Straighten its legs gently. Press it in across the gap, notch to the left, pin 1 in [e5].',add:[{kind:'chip',id:'U1',name:'ATmega328P',col:5,pins:28,legs:{}}]},
  {text:'<b>Rails.</b> Uno 5V to the top + rail, GND to the top − rail. Two wires carry both down to the bottom rails.',add:[{kind:'box',id:'UNO',name:'Uno',x:660,y:40,w:120,gap:46,terms:['5V','GND','13','12','11','10']},wire('UNO.5V','+t22','red'),wire('UNO.GND','-t22','black'),wire('+t1','+b1','red'),wire('-t2','-b2','black')]},
  {text:'<b>Chip power.</b> Pin 7 [a11] to +, pin 8 [a12] to −. Pin 20 [j13] to +, pin 22 [j11] to −.',add:[wire('a11','+b11','red','p7'),wire('a12','-b12','black','p8'),wire('j13','+t13','red','p20'),wire('j11','-t11','black','p22')]},
  {text:'<b>Capacitors.</b> A 100 nF from [c11] to [c12], another from [h11] to [h13]. Each keeps the chip’s 5 V steady. Either way round is fine.',add:[cap('C1','c11','c12'),cap('C2','h13','h11')]},
  {text:'<b>Reset.</b> 10 kΩ from [c5] to the bottom + rail. It holds pin 1 up, so the chip doesn’t restart by itself.',add:[{kind:'resistor',id:'R1',legs:{a:'+b4',b:'c5'},value:'10 kΩ'}]},
  {text:'<b>LED.</b> 1 kΩ from pin 19 [g14] to [g20]. LED long leg in [f20], short in [f21]. Then [j21] to −.',add:[{kind:'resistor',id:'R2',legs:{a:'g14',b:'g20'},value:'1 kΩ'},{kind:'led',id:'D1',legs:{long:'f20',short:'f21'},colour:RED},wire('j21','-t21','black','dk')]},
  {text:'<b>Four loading wires.</b> Uno 10 to [b5], 11 to [i16], 12 to [i15], 13 to [i14].',add:[wire('UNO.10','b5','yellow','w10',-14),wire('UNO.11','i16','yellow','w11',66),wire('UNO.12','i15','yellow','w12',52),wire('UNO.13','i14','yellow','w13',36)]},
  {text:'Meter on beep, + rail to − rail. <b>No beep</b>? Good. Then plug in.',add:[]},
  {text:'<b>Tell the IDE.</b> Install the MiniCore boards by MCUdude. Choose ATmega328, variant 328P, clock Internal 8 MHz, programmer Arduino as ISP.',add:[]},
  {text:'<b>Tools, Burn Bootloader</b>, once. It sets the chip’s clock. Read the choices twice: the wrong clock leaves it waiting for a crystal it hasn’t got.',add:[]},
  {text:'<b>Load the blink</b> from the Code tab with Sketch, Upload Using Programmer.',add:[]}],
 done:'It blinks once a second. Now set it free, in the Test tab.',wrong:'“Invalid device signature”? Go to the Fix tab.',after:['Test','Now set it free'],
 size:[790,595],notes:[[752,56,'+5 V','big'],[752,551,'0 V','big'],[610,583,'Its other 20 legs aren’t used','']],
 schematic:[{...rail('+','95,50','240,50','390,50','470,50','620,50','710,50'),step:2},{...rail('-','95,545','190,545','390,545','470,545','620,545','710,545'),step:2},
  {kind:'chip',step:1,id:'U1',name:'328P',nameAt:212,box:[330,90,200,430],legs:{1:'330,150',17:'330,200',18:'330,250',19:'330,300',7:'390,90',20:'470,90',8:'390,520',22:'470,520',...Object.fromEntries(spare)},names:{1:'reset',17:'in',18:'out',19:'clock',7:'VCC',20:'AVCC',8:'GND',22:'GND'}},
  {kind:'box',step:2,id:'UNO',name:'Uno',nameX:-14,nameAt:150,box:[40,110,110,280],legs:{'5V':'95,110',GND:'95,390','10':'150,150','11':'150,200','12':'150,250','13':'150,300'}},line(2,null,'95,50','95,110'),line(2,null,'95,390','95,545'),
  line(3,'p7','390,50','390,90'),line(3,'p20','470,50','470,90'),line(3,'p8','390,520','390,545'),line(3,'p22','470,520','470,545'),
  {kind:'cap',step:4,id:'C1',legs:{a:'620,50',b:'620,545'},value:'100 nF'},{kind:'cap',step:4,id:'C2',legs:{a:'710,50',b:'710,545'},value:'100 nF'},
  line(5,'up','240,50','240,60'),{kind:'resistor',step:5,id:'R1',legs:{a:'240,60',b:'240,140'},value:'10 kΩ'},line(5,'up','240,140','240,150','330,150'),
  line(6,null,'330,300','190,300','190,330'),{kind:'resistor',step:6,id:'R2',legs:{a:'190,330',b:'190,410'},value:'1 kΩ'},line(6,null,'190,410','190,430'),{kind:'led',step:6,id:'D1',legs:{long:'190,430',short:'190,520'},colour:RED},line(6,'dk','190,520','190,545'),
  line(7,'w10','150,150','240,150'),line(7,'w11','150,200','330,200'),line(7,'w12','150,250','330,250'),line(7,'w13','150,300','190,300')],
 currents:[
  {title:'LED on',answer:'3 mA',alt:'3 milliamps comes out of pin 19, through the resistor and LED to 0 volts.',lines:['A red LED keeps about 2 V, so 5 − 2 = 3 V is left. 3 V ÷ 1,000 Ω = 3 mA.','The chip itself takes about 5 mA. Together that’s about 8 mA.'],flows:[{kind:'big',at:[250,400],label:'3 mA',path:['330,300','190,300','190,545']}]},
  {title:'LED off',answer:'0 mA',alt:'Pin 19 is at 0 volts, so nothing flows.',lines:['Pin 19 is at 0 V, so the LED gets nothing. The chip still takes about 5 mA.'],flows:[{kind:'none',at:[250,400],label:'0 mA'}]}],
 currentNote:'Worked out from typical figures, not measured.',
 probe:{tip:'g14',clip:'-t18',tag:[440,352],clipTag:[110,104],settings:['200 ms','Trigger','Rising, 2.5 V, Auto'],note:'Worked out from the code, not measured.',screens:[
  {alt:'Pin 19 is high for half a second and low for half a second.',from:-500,across:200,unit:'ms',trace:t=>((t%1000)+1000)%1000<500?5:0,lines:[0,500],notes:[[250,5.3,'500 ms','middle']]}],steps:[
  {title:'Where to attach',answer:'R2 and − rail',lines:['Unplugged. Hook the tip on the 1 kΩ resistor’s leg at g14. That’s pin 19.','Put the clip on a short wire in the − rail. Only ever clip to 0 V: it joins to earth inside the scope.']},
  {title:'Set it up',lines:['Plug in, with the blink already loaded.']},
  {title:'What you’ll see',answer:'500 ms',lines:['5 V for half a second, 0 V for half a second.','Four seconds each instead? The chip’s clock is running eight times too slow. Burn the bootloader again.']}]},
 code:{text:`void setup() {
  pinMode(13, OUTPUT);  // Arduino pin 13 is chip pin 19
}

void loop() {
  digitalWrite(13, HIGH);
  delay(500);
  digitalWrite(13, LOW);
  delay(500);
}`,steps:[
  {title:'Pin 13 isn’t leg 13',from:'pinMode(13, OUTPUT)',lines:['The Arduino’s pin 13 is leg 19 on the chip. The Uno’s board hides that from you.']},
  {title:'On for half a second',from:'digitalWrite(13, HIGH)',lines:['This is ordinary Arduino code. The chip doesn’t care that there’s no board.']},
  {title:'Off for half a second',from:'digitalWrite(13, LOW)',lines:['Then it goes round again. That’s one blink a second.']},
  {title:'How it gets in',from:'void setup',lines:['Use Sketch, Upload Using Programmer. The normal Upload button would send it to the Uno instead.']}]},
 pages:{
  Goal:{steps:[
    {title:'What it does',lines:['The Uno is mostly this one chip, with USB, power and a clock added. You run the chip by itself, and it blinks an LED.']},
    {title:'What it needs',lines:['Only power, one resistor on reset, and two small capacitors. It has its own 8 MHz clock inside.']},
    {title:'Before you start',answer:'90 min',lines:['It’s a step up. Be happy with an Uno and a breadboard first.'],link:['projects.html','See the starter projects →']}],
   picture:step=>({svg:step===2?blocks(plan):seen(step?[7,8,20,22,1]:[19])})},
  Plan:{steps:[
    {title:'Power, on both sides',lines:['Legs 7 and 20 get 5 V. Legs 8 and 22 get 0 V. Join all four.']},
    {title:'Two small capacitors',lines:['The chip takes current in quick gulps. A capacitor beside each pair of power legs fills the gap.'],link:['sensors.html#capacitor','Capacitor →']},
    {title:'Hold reset up',lines:['If leg 1 drops to 0 V, the chip starts again. 10 kΩ holds it at 5 V, but still lets the Uno pull it down.']},
    {title:'Load it through four legs',lines:['The Uno talks to legs 1, 17, 18 and 19. After that, the chip keeps the program with no power.']},
    {title:'How bright?',sliders:[led],lines:['A bigger resistor means less current, and a dimmer light.']}],
   picture:(step,{led:k})=>step===4?{svg:chart({alt:`${k} kilohms gives ${amps(k).toFixed(1)} milliamps.`,x:[.5,4.5,.5,'LED resistor, kΩ'],y:[0,6,1,'Current, mA'],f:amps,now:k}),says:`3 ÷ ${k} = ${amps(k).toFixed(1)} mA. A pin is happy up to about 20 mA.`}:{svg:seen([[7,8,20,22],[7,8,20,22],[1],[1,17,18,19]][step])}},
  Test:{steps:[
    {title:'Time twenty blinks',answer:'20 s',lines:['About 20 seconds? The clock is right. About 160? It’s running eight times too slow, so burn the bootloader again.']},
    {title:'Set it free',lines:['Unplug the USB. Take out all six wires to the Uno. Set the bench supply to 5.0 V and a 50 mA limit. + to the top + rail, 0 V to the top − rail.']},
    {title:'Turn it on',lines:['It blinks, with no Uno anywhere. The program stayed in the chip.']}],
   picture:step=>({svg:step===0?window.bench.svg(window.circuits['bare-chip'],{glow:['D1']}):step===1?window.bench.svg(window.circuits['bare-chip'],{glow:['UNO','w10','w11','w12','w13']}):seen([19])})},
  Next:{steps:[
    {title:'Put a project on it',link:['bench-builds.html#door-alarm','Door alarm →'],lines:['Any Uno project that doesn’t need USB can move onto a bare chip. The door alarm is a good one.']},
    {title:'Get your Uno back',lines:['The Uno is still a programmer. Upload any normal sketch to it, and it’s an Uno again.']},
    {title:'More projects',link:['projects.html','All projects →'],lines:['Each one is checked against what’s on the bench.']}],
   picture:step=>({svg:step===1?blocks(plan,['uno']):seen([19])})}},
 fix:[
  {title:'“Invalid device signature”',lines:['Nearly always a wire. Check legs 1, 17, 18 and 19, counting from the notch.'],glow:['w10','w11','w12','w13','U1']},
  {title:'The wires are right, but it still says that',lines:['The chip may have been set for a crystal before. Put a 16 MHz crystal across legs 9 and 10, with 22 pF from each to 0 V, and try again.'],glow:['U1']},
  {title:'It blinks very slowly',lines:['Its clock is running eight times too slow. Choose Internal 8 MHz, and burn the bootloader again.'],glow:['D1']},
  {title:'It keeps restarting',lines:['Check the 10 kΩ goes from leg 1 to +. A loose one lets reset float.'],glow:['R1']},
  {title:'No light at all',lines:['Turn the LED round: long leg in f20. Then check all four power wires.'],glow:['D1','R2','p7','p8','p20','p22']}]};
})();
