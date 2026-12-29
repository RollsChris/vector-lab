// Parking sensor: its one-screen page. Shared drawing code is in ../board.js.
(()=>{
const {T,frame,photo,blocks,monitor}=window.bench,mid='text-anchor:middle;',RED='#ff5a5a';
const wire=(a,b,colour,id)=>({kind:'wire',id,legs:{a,b},colour}),line=(step,id,...points)=>({kind:'line',step,id,points}),rail=(sign,...points)=>({kind:'line',step:0,rail:sign,points});
const gap=cm=>cm<10?0:cm<100?cm*6:-1,says=cm=>gap(cm)===0?'One solid tone.':gap(cm)<0?'Silent.':`A beep, then ${gap(cm)} ms of quiet.`;
// The sensor, a wall and one second of beeps.
const scene=cm=>{
 const x=120+cm*2.3,g=gap(cm),beeps=g<0?[]:g===0?[[0,1000]]:Array.from({length:Math.ceil(1000/(g+40))},(_,i)=>[i*(g+40),i*(g+40)+40]).filter(([a])=>a<1000);
 return frame(`Something ${cm} centimetres away. ${says(cm)}`,`<rect x="40" y="110" width="18" height="130" rx="3" fill="#1d4f8f" stroke="#8dd4ff" stroke-width="2"/><rect x="58" y="122" width="46" height="46" rx="6" fill="#26313d" stroke="#9cb4c6" stroke-width="2"/><rect x="58" y="182" width="46" height="46" rx="6" fill="#26313d" stroke="#9cb4c6" stroke-width="2"/><rect x="${x}" y="90" width="26" height="170" rx="4" fill="#7a4f2a" stroke="#ffc07a" stroke-width="2"/><path d="M110 175H${x-4}" stroke="#5d7182" stroke-width="2" stroke-dasharray="6 6"/>${T(335,60,cm+' cm',mid+'fill:#fff;font-weight:700;font-size:34px')}${T(50,340,'What you hear in one second','font-size:20px')}<path d="M50 420H620" stroke="#5d7182" stroke-width="2"/>${beeps.map(([a,b])=>`<rect x="${50+a*.57}" y="365" width="${(Math.min(1000,b)-a)*.57}" height="55" fill="${RED}"/>`).join('')}${beeps.length?'':T(335,400,'silence',mid+'font-size:22px')}`);
};
const plan={alt:'The Uno asks the sensor, the sensor answers, and the Uno works a transistor that switches the buzzer.',boxes:{sensor:[0,0,'Sensor','times an echo'],uno:[1,0,'Uno','works out cm'],npn:[1,1,'Transistor','a switch'],buzzer:[2,1,'Buzzer','beeps'],supply:[1,2,'5 V','does the work']},joins:['uno>sensor','sensor>uno','uno>npn','npn>buzzer','supply>npn']};
window.circuits.parking={
 project:true,back:['projects.html','All projects'],name:'Parking sensor',lead:'It beeps faster as something gets closer.',
 tabs:['Goal','Parts','Plan','Build','Code','Test','Fix','Next'],off:'USB unplugged first.',safe:'The USB stays unplugged until it says so. Test the sensor before you add the buzzer.',
 title:'Build it in two parts: sensor, then buzzer',columns:27,side:166,
 alt:'An HC-SR04 on a breadboard, wired to an Uno. A transistor switches a buzzer.',
 kit:[['1','Uno and USB cable'],['1','HC-SR04'],['1','active buzzer'],['1','2N2222A transistor'],['1','1 kΩ'],['1','breadboard'],['9','wires'],['1','multimeter']],
 steps:[
  {text:'USB <b>unplugged</b>. Take the screen shield off if it’s on: it uses the same pins. Uno 5V to the + rail and GND to the − rail.',add:[{kind:'box',id:'UNO',name:'Uno',x:748,y:36,w:112,gap:54,terms:['5V','GND','6','10','9']},wire('UNO.5V','+t27','red'),wire('UNO.GND','-t27','black')]},
  {text:'<b>Sensor.</b> Its four pins go in [a9] to [a12], cans facing you: VCC in [a9], GND in [a12]. Then VCC [e9] to + and GND [e12] to −.',add:[{kind:'hcsr04',id:'S',legs:{VCC:'a9',Trig:'a10',Echo:'a11',GND:'a12'}},wire('+t9','e9','red'),wire('e12','-t12','black')]},
  {text:'<b>Ask and answer.</b> Uno 9 to Trig [d10]. Uno 10 to Echo [c11].',add:[wire('UNO.9','d10','yellow','trig'),wire('UNO.10','c11','purple','echo')]},
  {text:'<b>Check the sensor.</b> Plug in and upload the code. Serial Monitor at 9600 should follow your hand, in cm. Then <b>unplug</b>.',add:[]},
  {text:'<b>Which leg is which?</b> Meter on diode test, red on the middle leg. Touch black to each outer leg. The slightly higher number is the emitter, E.',picture:['transistor-legs.svg','Red probe on the middle leg, leg 2. Both outer legs read about 0.6 to 0.7. The higher one is the emitter.'],add:[]},
  {text:'<b>Transistor.</b> Print facing you: E in [f20], B in [f21], C in [f22]. Yours came out the other way? Turn it round. Then [j20] to −.',add:[{kind:'npn',id:'Q',legs:{E:'f20',B:'f21',C:'f22'}},wire('j20','-t20','black','em')]},
  {text:'<b>Its signal.</b> 1 kΩ from [g21] to [g16]. Uno 6 to [h16].',add:[{kind:'resistor',id:'R1',legs:{a:'g16',b:'g21'},value:'1 kΩ'},wire('UNO.6','h16','yellow','sig')]},
  {text:'<b>Buzzer.</b> The + on its sticker marks the long leg: that goes in [i25]. The other goes in [i22]. Then [j25] to +.',add:[{kind:'buzzer',id:'BZ',legs:{plus:'i25',minus:'i22'}},wire('j25','+t25','red','bz')]},
  {text:'Check the sensor’s VCC and GND again: swapped, they can kill it. Then <b>plug in</b>.',add:[]}],
 done:'Move your hand in. The beeps should speed up.',wrong:'Silent, or odd numbers? Go to the Fix tab. It takes one symptom at a time.',
 size:[760,520],notes:[[60,56,'+5 V','big'],[60,476,'0 V','big']],
 schematic:[rail('+','90,50','135,50','430,50','640,50'),rail('-','90,470','135,470','430,470','640,470'),
  {kind:'box',step:0,id:'UNO',name:'Uno',nameX:-20,box:[60,120,150,280],legs:{'5V':'135,120',GND:'135,400','9':'210,180','10':'210,230','6':'210,340'}},line(0,null,'135,50','135,120'),line(0,null,'135,400','135,470'),
  {kind:'hcsr04',step:1,id:'S',name:'HC-SR04',nameAt:98,nameX:14,box:[350,130,150,170],legs:{VCC:'430,130',Trig:'350,180',Echo:'350,230',GND:'430,300'}},line(1,null,'430,50','430,130'),line(1,null,'430,300','430,470'),
  line(2,'trig','210,180','350,180'),line(2,'echo','210,230','350,230'),
  {kind:'npn',step:5,id:'Q',legs:{B:'570,410',C:'640,360',E:'640,460'}},line(5,'em','640,460','640,470'),
  line(6,'sig','210,340','290,340'),{kind:'resistor',step:6,id:'R1',legs:{a:'290,340',b:'290,410'},value:'1 kΩ'},line(6,'sig','290,410','570,410'),
  {kind:'buzzer',step:7,id:'BZ',legs:{plus:'640,150',minus:'640,300'}},line(7,'bz','640,50','640,150'),line(7,null,'640,300','640,360')],
 currents:[
  {title:'Beeping',answer:'about 49 mA',alt:'The buzzer takes 30 milliamps straight from 5 volts. Pin 6 only gives 4.3.',lines:['Buzzer: about 30 mA, straight from 5V. It never goes through pin 6.','Pin 6: the base keeps about 0.7 V, so 5 − 0.7 = 4.3 V is left. 4.3 V ÷ 1,000 Ω = 4.3 mA.','Sensor: 15 mA. So 30 + 4.3 + 15 = 49.3 mA goes back to GND.'],
   flows:[{kind:'big',at:[690,340],label:'30 mA',path:['640,50','640,470']},{kind:'tiny',at:[410,398],label:'4.3 mA',path:['210,340','290,340','290,410','570,410']},{kind:'big',at:[474,352],label:'15 mA',path:['430,50','430,470']}]},
  {title:'Quiet',answer:'about 15 mA',alt:'Pin 6 is at 0 volts. Only the sensor takes current.',lines:['Pin 6 is at 0 V, so nothing goes into the base and the transistor is off.','Only the sensor takes current.'],flows:[{kind:'none',at:[690,340],label:'0 mA'},{kind:'none',at:[410,398],label:'0 mA'},{kind:'big',at:[474,352],label:'15 mA',path:['430,50','430,470']}]},
  {title:'Why the transistor?',answer:'20 mA a pin',alt:'A pin gives about 20 milliamps. The buzzer wants 30.',lines:['An Uno pin is happy up to about 20 mA, and can be damaged above 40. The buzzer can want 30.','So a small current in the base switches a bigger one through the buzzer.'],flows:[{kind:'big',at:[690,340],label:'30 mA',path:['640,50','640,470']},{kind:'tiny',at:[410,398],label:'4.3 mA',path:['210,340','290,340','290,410','570,410']}]}],
 currentNote:'Worked out from typical figures, not measured. The Uno itself takes about 50 mA more.',
 probe:{tip:'b11',clip:'-t4',tag:[60,200],clipTag:[60,120],settings:['500 µs','Trigger','Rising, 2.5 V, Normal'],note:'Worked out from 58 µs a cm, not measured.',screens:[
  {alt:'Echo is high for 1,160 microseconds with a book 20 centimetres away.',from:-1000,across:500,unit:'µs',trace:t=>t>=0&&t<1160?5:0,ghost:t=>t>=-470&&t<-460?5:0,lines:[0,1160],notes:[[580,5.3,'1,160 µs','middle'],[-900,5.3,'Trig']]},
  {alt:'At 10 centimetres Echo is half as wide, 580 microseconds.',from:-1000,across:500,unit:'µs',trace:t=>t>=0&&t<580?5:0,ghost:t=>t>=0&&t<1160?4.9:0,lines:[0,580],notes:[[660,2.6,'10 cm: 580 µs']]}],steps:[
  {title:'Where to attach',answer:'b11 and − rail',lines:['USB unplugged. Push a short wire into b11, which is Echo, and hook the tip on it.','Put the clip on a short wire in the − rail. Only ever clip to 0 V: it joins to earth inside the scope.']},
  {title:'Set it up',lines:['Got a second probe? Put it on Trig at c10, on channel 2. Both clips go to 0 V.']},
  {title:'What you’ll see',answer:'1,160 µs',lines:['Plug in and hold a book 20 cm away. The dashed blip is Trig asking. About half a millisecond later, Echo goes high.','1,160 ÷ 58 = 20 cm.']},
  {title:'Move the book to 10 cm',answer:'half as wide',lines:['Echo halves. Trig stays the same: the question never changes, only the answer.']}]},
 code:{text:`const int TRIG = 9, ECHO = 10, BUZZER = 6;

void setup() {
  pinMode(TRIG, OUTPUT);
  pinMode(ECHO, INPUT);
  pinMode(BUZZER, OUTPUT);
  Serial.begin(9600);
}

float distanceCm() {
  digitalWrite(TRIG, LOW);  delayMicroseconds(2);
  digitalWrite(TRIG, HIGH); delayMicroseconds(10);
  digitalWrite(TRIG, LOW);
  unsigned long echo = pulseIn(ECHO, HIGH, 30000);
  // 999 means nothing came back
  return echo ? echo / 58.0 : 999;
}

void loop() {
  float cm = distanceCm();
  Serial.println(cm);
  if (cm < 10) {
    digitalWrite(BUZZER, HIGH);
    delay(60);
  } else if (cm < 100) {
    digitalWrite(BUZZER, HIGH); delay(40);
    digitalWrite(BUZZER, LOW);  delay(cm * 6);
  } else {
    digitalWrite(BUZZER, LOW);
    delay(100);
  }
}`,steps:[
  {title:'Name the pins',from:'const int TRIG',lines:['Used a different pin? Change it here.']},
  {title:'Ask and time the answer',from:'digitalWrite(TRIG, LOW);  delay',to:'pulseIn',lines:['A 10 µs pulse on Trig asks. pulseIn times how long Echo stays high.']},
  {title:'Turn it into cm',from:'return echo ?',lines:['Every cm adds 58 µs, so divide by 58. If nothing came back it says 999.']},
  {title:'Closer than 10 cm',from:'if (cm < 10)',to:'delay(60)',lines:['The buzzer stays on: one solid tone.']},
  {title:'Up to 1 metre',from:'else if (cm < 100)',to:'delay(cm * 6)',lines:['A 40 ms beep, then quiet for 6 ms for every cm. Closer means less quiet, so faster beeps.']}]},
 pages:{
  Goal:{sliders:[{id:'near',name:'Distance',min:5,max:200,step:1,value:50,show:v=>v+' cm'}],steps:[
    {title:'What it does',lines:['It measures how far away something is, and beeps faster as it gets closer. Inside 10 cm it’s one solid tone.']},
    {title:'Try it',set:{near:20},lines:['Slide something closer, and watch the beeps bunch up.']},
    {title:'Before you start',answer:'60 min',lines:['It’s a good first Arduino project. Know the sensor already? Then only the buzzer half is new.'],link:['sensors.html#hcsr04','HC-SR04 sensor →']}],
   picture:(step,{near})=>({svg:scene(near),says:says(near)})},
  Plan:{steps:[
    {title:'Ask',lines:['The Uno asks for a reading. The sensor sends a burst of sound too high to hear.'],link:['sensors.html#hcsr04/How','How the sensor works →']},
    {title:'Time the echo',lines:['Sound covers 1 cm in about 29 µs, and it goes there and back. So every cm adds 58 µs.'],link:['sensors.html#hcsr04/Echo','See the sum →']},
    {title:'Decide',lines:['The Uno turns the distance into a gap between beeps.']},
    {title:'Switch the buzzer',lines:['The buzzer wants more current than a pin should give. So the pin works a transistor, and the 5 V supply does the work.'],link:['#parking/Current','See the currents →']}],
   picture:step=>({svg:blocks(plan,[['uno','sensor'],['sensor','uno'],['uno'],['uno','npn','buzzer','supply']][step],['The Uno asks','The sensor answers','The Uno decides','The transistor switches'][step])})},
  Test:{steps:[
    {title:'Check the distance',answer:'20 cm',lines:['Hold a book flat, 20 cm from the sensor, by a ruler. Serial Monitor should be within about 1 cm.']},
    {title:'Then the beeps',lines:['Move the book in. The gaps should shrink, then turn solid inside 10 cm.'],sliders:[{id:'near',name:'Distance',min:5,max:200,step:1,value:50,show:v=>v+' cm'}]},
    {title:'Check it with a meter',lines:['With the buzzer sounding, the collector reads about 0.2 V. So the buzzer gets 5 − 0.2 = 4.8 V. When it’s quiet, the collector is at about 5 V.']},
    {title:'Measure the echo yourself',lines:['The Build tab’s Scope view shows where to clip on. These are the real results from this bench.'],link:['sensors.html#hcsr04/Bench','See the real results →']}],
   picture:(step,{near})=>step===0?{svg:monitor('Serial Monitor, 9600',['20.24','20.19','20.31','19.88'],'A book at 20 cm. An example, not a recording.')}:step===1?{svg:scene(near),says:says(near)}:step===2?{svg:window.bench.svg(window.circuits.parking,{glow:['BZ','Q']})}:{svg:photo('scope-echo.svg','Trig is a 10 microsecond pulse. Echo then goes high for 1160 microseconds, which is 20 centimetres.')}},
  Next:{steps:[
    {title:'Change the distances',lines:['In the code, 10 is where it goes solid and 100 is where it starts. Try 30 and 200 for a real car.']},
    {title:'Make it move',link:['bench-builds.html#radar','Sweeping radar →'],lines:['Put the same sensor on a servo, and it draws a map of the room.']},
    {title:'More projects',link:['projects.html','All projects →'],lines:['Each one is checked against what’s on the bench.']}],
   picture:step=>({svg:step===0?scene(30):step===1?photo('radar-assembled.png','The same sensor on a servo, in a printed stand.'):blocks(plan)})}},
 fix:[
  {title:'It always says 999',lines:['Nothing is coming back. Trig and Echo are swapped, or the sensor has no 5 V.'],glow:['trig','echo','S']},
  {title:'The numbers jump about',lines:['Curtains, cushions and things at an angle scatter the sound. Test with something hard and flat.'],glow:['S']},
  {title:'Good numbers, but no beep',lines:['Turn the buzzer round: + goes on the right, in i25. Then check the transistor is the right way round.'],glow:['BZ','Q','bz']},
  {title:'It’s very quiet',lines:['Peel off the sticker on top if it has one. Then check you have the active buzzer: the passive kind only clicks.'],glow:['BZ']},
  {title:'It beeps all the time',lines:['Is something closer than 10 cm? If not, check the 1 kΩ goes to the middle leg, B.'],glow:['R1','sig','Q']}]};
})();
