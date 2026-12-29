// Door alarm: its one-screen page. Shared drawing code is in ../board.js.
(()=>{
const {T,frame,blocks,monitor,chart}=window.bench,mid='text-anchor:middle;';
const wire=(a,b,colour,id,bow)=>({kind:'wire',id,legs:{a,b},colour,bow}),line=(step,id,...points)=>({kind:'line',step,id,points}),rail=(sign,...points)=>({kind:'line',step:0,rail:sign,points});
const RED='#ff5a5a',door={id:'door',name:'How far the door is open',min:0,max:60,step:2,value:0,show:v=>v+' mm'};
// The two strips in the switch, and a magnet on the door. It lets go further out than it grabs.
const reed=mm=>{
 const shut=mm<20,x=390+mm*2.6;
 return frame(shut?'The magnet is close and the strips touch.':'The magnet is away and the strips are apart.',`${T(215,96,'Door frame',mid+'font-size:20px')}<rect x="70" y="120" width="290" height="150" rx="12" fill="#12303a" stroke="#5fd0c0" stroke-width="2.5"/><rect x="100" y="165" width="230" height="60" rx="30" fill="#0a1720" stroke="#8dd4ff" stroke-width="2"/><path d="M70 ${shut?195:206}H222" stroke="#d5e2ea" stroke-width="6"/><path d="M208 ${shut?195:184}H360" stroke="#d5e2ea" stroke-width="6"/><g><rect x="${x}" y="95" width="100" height="200" rx="6" fill="#7a4f2a" stroke="#ffc07a" stroke-width="2"/><rect x="${x+10}" y="150" width="34" height="90" fill="#c0392b"/><rect x="${x+44}" y="150" width="34" height="90" fill="#cfd8de"/>${T(x+50,86,'Door',mid+'font-size:20px')}</g>${T(335,370,shut?'Strips touching':'Strips apart',mid+'fill:#fff;font-weight:600;font-size:27px')}${T(335,414,shut?'quiet':'the alarm starts, and stays on',mid+`font-size:22px;fill:${shut?'#5fe0a0':RED}`)}`);
};
const base={id:'base',name:'The resistor',min:1,max:10,step:.5,value:1,show:v=>v+' kΩ'},pin=k=>4.3/k;
const plan={alt:'The magnet works the switch, the Uno remembers, and a transistor switches the buzzer.',boxes:{magnet:[0,0,'Magnet','on the door'],reed:[0,1,'Switch','on the frame'],uno:[1,1,'Uno','remembers'],button:[1,0,'Button','resets it'],npn:[2,1,'Transistor','a switch'],buzzer:[2,0,'Buzzer','beeps']},joins:['magnet>reed','reed>uno','uno>npn','npn>buzzer','button>uno']};
window.circuits['door-alarm']={
 project:true,back:['projects.html','All projects'],name:'Door alarm',lead:'Open the door and it beeps, until you press the button.',
 tabs:['Goal','Parts','Plan','Build','Code','Test','Fix','Next'],off:'USB unplugged first.',safe:'The USB stays unplugged until it says so. Test the switch before you add the rest.',
 title:'The switch first, then the button and buzzer',columns:20,side:270,
 alt:'A magnetic switch board and an Uno beside a breadboard with a button, a transistor and a buzzer.',
 kit:[['1','Uno and USB cable'],['1','magnetic switch board'],['1','small magnet'],['1','push button'],['1','active buzzer'],['1','2N2222A transistor'],['1','1 kΩ'],['1','breadboard'],['10','wires']],
 steps:[
  {text:'USB <b>unplugged</b>. Uno 5V to the + rail, GND to the − rail.',add:[{kind:'box',id:'UNO',name:'Uno',x:600,y:140,w:150,gap:42,terms:['5V','GND','6','7'],rights:['2']},wire('UNO.5V','+t19','red'),wire('UNO.GND','-t19','black')]},
  {text:'<b>Switch board.</b> V to +, G to −, S to Uno 2. Go by the letters printed on it. NC there means not connected.',add:[{kind:'box',id:'SW',name:'Magnetic switch',x:600,y:12,w:150,gap:28,terms:['V','G'],rights:['S']},wire('SW.V','+t20','red','v'),wire('SW.G','-t20','black','g'),wire('UNO.2','SW.S','yellow','sig',70)]},
  {text:'<b>Which way does yours work?</b> Plug in, upload the code and open Serial Monitor at 9600. Bring the magnet close. If “switch” goes to 0, change MAGNET_NEAR to LOW. Then <b>unplug</b>.',add:[]},
  {text:'<b>Button.</b> Press it in across the gap, legs in columns 4 and 6. Uno 7 to [d4]. [j6] to −.',add:[{kind:'button',id:'B1',legs:{a:'e4',a2:'f4',b:'e6',b2:'f6'}},wire('UNO.7','d4','purple','press'),wire('j6','-t6','black','press2')]},
  {text:'<b>Which leg is which?</b> Meter on diode test, red on the transistor’s middle leg. Touch black to each outer leg. The slightly higher number is the emitter, E.',picture:['transistor-legs.svg','Red probe on the middle leg, leg 2. Both outer legs read about 0.6 to 0.7. The higher one is the emitter.'],add:[]},
  {text:'<b>Transistor.</b> Print facing you: E in [f12], B in [f13], C in [f14]. Yours came out the other way? Turn it round. Then [j12] to −.',add:[{kind:'npn',id:'Q',legs:{E:'f12',B:'f13',C:'f14'}},wire('j12','-t12','black','em')]},
  {text:'<b>Its signal.</b> 1 kΩ from [h13] to [h8]. Uno 6 to [g8].',add:[{kind:'resistor',id:'R1',legs:{a:'h8',b:'h13'},value:'1 kΩ'},wire('UNO.6','g8','yellow','out',-100)]},
  {text:'<b>Buzzer.</b> The + on its sticker marks the long leg: that goes in [i17]. The other goes in [i14]. Then [j17] to +.',add:[{kind:'buzzer',id:'BZ',legs:{plus:'i17',minus:'i14'}},wire('j17','+t17','red','bz')]},
  {text:'Magnet close to the switch. Then <b>plug in</b>.',add:[]}],
 done:'Pull the magnet away. It should beep, and keep beeping.',wrong:'Silent, or never quiet? Go to the Fix tab.',after:['Test','Now test it'],
 size:[740,520],notes:[[694,56,'+5 V','big'],[694,476,'0 V','big']],
 schematic:[rail('+','70,50','260,50','640,50','660,50'),rail('-','70,470','190,470','260,470','640,470','660,470'),
  {kind:'box',step:0,id:'UNO',name:'Uno',nameAt:150,box:[220,120,150,280],legs:{'5V':'260,120',GND:'260,400','2':'220,210','7':'220,320','6':'370,340'}},line(0,null,'260,50','260,120'),line(0,null,'260,400','260,470'),
  {kind:'box',step:1,id:'SW',name:'Switch',nameAt:112,box:[25,150,100,170],legs:{V:'70,150',G:'70,320',S:'125,210'}},line(1,'v','70,50','70,150'),line(1,'g','70,320','70,470'),line(1,'sig','125,210','220,210'),
  {kind:'button',step:3,id:'B1',side:-1.35,legs:{a:'190,340',a2:'190,320',b:'190,440',b2:'190,470'}},line(3,'press','220,320','190,320','190,340'),line(3,'press2','190,440','190,470'),
  {kind:'npn',step:5,id:'Q',legs:{B:'570,410',C:'640,360',E:'640,460'}},line(5,'em','640,460','640,470'),
  line(6,'out','370,340','450,340'),{kind:'resistor',step:6,id:'R1',legs:{a:'450,340',b:'450,410'},value:'1 kΩ'},line(6,'out','450,410','570,410'),
  {kind:'buzzer',step:7,id:'BZ',legs:{plus:'640,150',minus:'640,300'}},line(7,'bz','640,50','640,150'),line(7,null,'640,300','640,360')],
 currents:[
  {title:'Beeping',answer:'about 34 mA',alt:'The buzzer takes 30 milliamps straight from 5 volts. Pin 6 only gives 4.3.',lines:['Buzzer: about 30 mA, straight from 5V.','Pin 6: the base keeps about 0.7 V, so 4.3 V is left. 4.3 V ÷ 1,000 Ω = 4.3 mA. Together, 34.3 mA.'],flows:[{kind:'big',at:[692,330],label:'30 mA',path:['640,50','640,470']},{kind:'tiny',at:[520,434],label:'4.3 mA',path:['370,340','450,340','450,410','570,410']}]},
  {title:'Between beeps',answer:'0 mA',alt:'Pin 6 is at 0 volts, so the transistor is off.',lines:['Pin 6 is at 0 V. Nothing goes into the base, so nothing flows through the buzzer.'],flows:[{kind:'none',at:[692,330],label:'0 mA'},{kind:'none',at:[520,434],label:'0 mA'}]},
  {title:'Button pressed',answer:'about 0.1 mA',alt:'A tiny current comes out of pin 7, through the button to 0 volts.',lines:['Inside the Uno, a big resistor holds pin 7 up at 5 V. Pressing joins it to 0 V, so a tiny current flows and the pin reads low.'],flows:[{kind:'tiny',at:[160,308],label:'0.1 mA',path:['220,320','190,320','190,470']}]}],
 currentNote:'Worked out from typical figures, not measured. The switch board’s own current isn’t known.',
 probe:{tip:'h8',clip:'-t3',tag:[250,335],clipTag:[60,110],settings:['100 ms','Trigger','Rising, 2.5 V, Auto'],note:'Worked out from the code, not measured.',screens:[
  {alt:'Pin 6 goes high for 150 milliseconds, then low for 150, over and over.',from:-100,across:100,unit:'ms',trace:t=>((t%300)+300)%300<150?5:0,lines:[0,150],notes:[[75,5.3,'beep','middle'],[225,.4,'quiet','middle']]}],steps:[
  {title:'Where to attach',answer:'R1 and − rail',lines:['Unplugged. Hook the tip on the resistor’s leg at h8. That’s pin 6.','Put the clip on a short wire in the − rail. Only ever clip to 0 V: it joins to earth inside the scope.']},
  {title:'Set it up',lines:['Plug in, and take the magnet away so the alarm is on.']},
  {title:'What you’ll see',answer:'150 ms each',lines:['5 V for 150 ms, then 0 V for 150 ms. 300 ms in all, so about 3 beeps a second.','Flat at 0 V? The alarm isn’t on.']}]},
 code:{text:`const int SWITCH = 2, BUTTON = 7, BUZZER = 6;
// change to LOW if yours reads 0
const int MAGNET_NEAR = HIGH;
bool alarm = false;

void setup() {
  pinMode(SWITCH, INPUT);
  pinMode(BUTTON, INPUT_PULLUP);
  pinMode(BUZZER, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  int reading = digitalRead(SWITCH);
  Serial.print("switch "); Serial.println(reading);
  if (reading != MAGNET_NEAR) alarm = true;
  else if (digitalRead(BUTTON) == LOW) alarm = false;
  digitalWrite(BUZZER, alarm && (millis() / 150) % 2);
  delay(20);
}`,steps:[
  {title:'Which way round?',from:'const int MAGNET_NEAR',lines:['What your switch reads with the magnet close. You find this in Build step 3.']},
  {title:'Hold the button pin up',from:'pinMode(BUTTON, INPUT_PULLUP)',lines:['The Uno holds the pin at 5 V by itself, so the button needs no resistor.']},
  {title:'Remember',from:'if (reading != MAGNET_NEAR)',lines:['Door open? The alarm is on. Shutting the door doesn’t turn it off, because nothing here says so.']},
  {title:'Forget',from:'else if (digitalRead(BUTTON)',lines:['The button only works once the door is shut.']},
  {title:'Beep',from:'digitalWrite(BUZZER',lines:['It swaps between on and off every 150 ms, but only while the alarm is on.']}]},
 pages:{
  Goal:{sliders:[door],steps:[
    {title:'What it does',lines:['It beeps when a door or a lid opens. Shutting it again won’t stop it: you have to press the button.']},
    {title:'Try it',set:{door:40},lines:['Slide the door open, and watch the two strips.']},
    {title:'Before you start',answer:'50 min',lines:['Build it on the 5 V Uno, not a Raspberry Pi. The buzzer half is the same as the parking sensor’s.'],link:['bench-builds.html#parking','Parking sensor →']}],
   picture:(step,{door:mm})=>({svg:reed(mm),says:mm<20?'Shut enough. A picture, not to scale.':'Open. A picture, not to scale.'})},
  Plan:{sliders:[],steps:[
    {title:'Notice',lines:['Inside the switch are two thin metal strips. A magnet pulls them together. Take it away and they spring apart. Nothing rubs, so nothing wears out.']},
    {title:'Remember',lines:['The Uno remembers that the door opened, even if it’s shut again quickly.']},
    {title:'Make a noise',sliders:[base],lines:['The buzzer wants more than a pin should give, so a transistor switches it. A bigger resistor asks less of the pin.']},
    {title:'Reset',lines:['The button only works when the door is shut.']}],
   picture:(step,{base:k})=>step===2?{svg:chart({alt:`${k} kilohms takes ${pin(k).toFixed(1)} milliamps from the pin.`,x:[1,10,1,'The resistor, kΩ'],y:[0,5,1,'Current from the pin, mA'],f:pin,now:k}),says:`4.3 ÷ ${k} = ${pin(k).toFixed(1)} mA. `+(pin(k)<1.5?'Getting low: the transistor may not turn fully on.':'Enough for a 30 mA buzzer, and easy for the pin.')}:{svg:blocks(plan,[['magnet','reed'],['reed','uno'],[],['button','uno']][step],['Notice','Remember','','Reset'][step])}},
  Test:{steps:[
    {title:'Open it, then shut it',lines:['Magnet close: quiet. Pull it away: it beeps. Bring it back: it should still beep.']},
    {title:'Press the button',lines:['With the magnet close, press it. Quiet again. With the magnet away, pressing does nothing.']},
    {title:'Find the two places',lines:['Slide the magnet in slowly and mark where it switches. Slide it out and mark that too. They’re different, and that gap stops it chattering.']},
    {title:'Fit it to the door',lines:['Tape the board to the frame and the magnet to the door, close together when it’s shut. Open and shut it ten times to check.']}],
   picture:step=>({svg:step===1?window.bench.svg(window.circuits['door-alarm'],{glow:['B1']}):step===2?monitor('Serial Monitor, 9600',['switch 0','switch 0','switch 1','switch 1'],'The number changes as it switches. An example.'):reed(step===3?0:50)})},
  Next:{steps:[
    {title:'Give yourself time',lines:['Real alarms wait a few seconds so you can get in. Add a delay before the first beep.']},
    {title:'Take a photo too',link:['bench-builds.html#doorbell-camera','Doorbell camera →'],lines:['A Raspberry Pi can take a picture when a button is pressed.']},
    {title:'More projects',link:['projects.html','All projects →'],lines:['Each one is checked against what’s on the bench.']}],
   picture:step=>({svg:step?blocks(plan):reed(40)})}},
 fix:[
  {title:'“switch” never changes',lines:['Turn the magnet a quarter turn: these switches care about direction. Then check V, G and S.'],glow:['SW','sig','v','g']},
  {title:'It beeps from the start',lines:['The magnet is too far away, or MAGNET_NEAR needs swapping.'],glow:['SW']},
  {title:'The button does nothing',lines:['The magnet must be close first. Then check the button sits across the gap, and j6 goes to −.'],glow:['B1','press','press2']},
  {title:'No sound at all',lines:['Turn the buzzer round: + goes on the right, in i17. Then check the transistor is the right way round.'],glow:['BZ','Q','bz']}]};
})();
