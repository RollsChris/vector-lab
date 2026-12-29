// Wireless joystick: its one-screen page. Shared drawing code is in ../board.js.
(()=>{
const {T,frame,blocks,monitor,servoArm}=window.bench,mid='text-anchor:middle;';
const wire=(a,b,colour,id,bow)=>({kind:'wire',id,legs:{a,b},colour,bow}),line=(step,id,...points)=>({kind:'line',step,id,points}),rail=(sign,...points)=>({kind:'line',step:0,rail:sign,points});
const plan={alt:'The joystick goes to one Uno, which sends by radio to the other, which moves the servo.',boxes:{joy:[0,0,'Joystick','a voltage'],a:[1,0,'Sender Uno','makes it an angle'],ra:[2,0,'Radio','shouts it'],servo:[0,1,'Servo','turns to it'],b:[1,1,'Receiver Uno','makes a pulse'],rb:[2,1,'Radio','hears it']},joins:['joy>a','a>ra','ra>rb','rb>b','b>servo']};
const stick={id:'stick',name:'Joystick reading',min:0,max:1023,step:1,value:512,show:v=>v},angle=v=>Math.floor(v*180/1023);
const SPI=['3.3V','GND','7','8','13','11','12'],RADIO=['VCC','GND','CE','CSN','SCK','MOSI','MISO'];
const radio=(uno,r)=>RADIO.map((t,i)=>wire(`${uno}.${SPI[i]}`,`${r}.${t}`,['red','black','yellow','yellow','purple','purple','purple'][i],`${r}${i<2?'p':i<4?'c':'d'}`));
const row=(y,uno,r,step)=>RADIO.map((t,i)=>line(step,`${r}${i<2?'p':i<4?'c':'d'}`,`400,${y+30+i*30}`,`560,${y+30+i*30}`));
const unoLegs=(y,left)=>({...Object.fromEntries(SPI.map((t,i)=>[t,`400,${y+30+i*30}`])),...left}),radioLegs=y=>({...Object.fromEntries(RADIO.map((t,i)=>[t,`560,${y+30+i*30}`])),'VCC 2':`710,${y+50}`,'GND 3':`710,${y+170}`});
window.circuits.wireless={
 project:true,back:['projects.html','All projects'],name:'Wireless joystick',lead:'Move a servo from across the room.',
 tabs:['Goal','Parts','Plan','Build','Code','Test','Fix','Next'],off:'Supply off and both USBs unplugged first.',safe:'The supply stays off and both USBs unplugged until it says so. The radios take 3.3 V only.',
 title:'Two radios, wired the same way',canvas:[800,456],ground:'UB.GND',
 alt:'Two Unos, each with a radio. A joystick is on the sender. A servo and a bench supply are on the receiver.',
 kit:[['2','Unos and USB cables'],['2','nRF24L01 radios'],['1','joystick'],['1','small servo'],['1','bench supply'],['2','10 µF capacitors'],['21','wires']],
 steps:[
  {text:'Both USBs <b>unplugged</b>. Radio VCC to Uno <b>3.3V</b>, GND to GND. Now check it again: 5 V on VCC kills it.',add:[{kind:'box',id:'UA',name:'Sender Uno',x:290,y:12,w:150,gap:24,terms:['5V','GND 2','A0'],rights:SPI},{kind:'box',id:'RA',name:'Radio',x:560,y:12,w:130,gap:24,terms:RADIO,rights:['VCC 2','GND 3']},...radio('UA','RA').slice(0,2)]},
  {text:'<b>Five more wires.</b> CE to 7, CSN to 8, SCK to 13, MOSI to 11, MISO to 12.',add:radio('UA','RA').slice(2)},
  {text:'<b>The other radio, just the same.</b> 3.3V, GND, 7, 8, 13, 11, 12.',add:[{kind:'box',id:'UB',name:'Receiver Uno',x:290,y:236,w:150,gap:24,terms:['5','GND 2','GND 3'],rights:SPI},{kind:'box',id:'RB',name:'Radio',x:560,y:236,w:130,gap:24,terms:RADIO,rights:['VCC 2','GND 3']},...radio('UB','RB')]},
  {text:'<b>A capacitor on each radio.</b> 10 µF across VCC and GND, right at the radio. Striped leg to GND. It cures most dropouts.',add:[{kind:'can',small:true,id:'CA',legs:{plus:'RA.VCC 2',minus:'RA.GND 3'},value:'10 µF'},{kind:'can',small:true,id:'CB',legs:{plus:'RB.VCC 2',minus:'RB.GND 3'},value:'10 µF'}]},
  {text:'<b>Joystick</b>, on the sender. + to 5V, GND to GND, VRx to A0.',add:[{kind:'box',id:'JOY',name:'Joystick',x:60,y:12,w:130,gap:24,terms:[],rights:['+','GND','VRx']},wire('JOY.+','UA.5V','red','jp'),wire('JOY.GND','UA.GND 2','black','jg'),wire('JOY.VRx','UA.A0','yellow','js')]},
  {text:'<b>Upload to each Uno.</b> In Library Manager, add “RF24” by TMRh20. Set SENDER to true for the joystick Uno, false for the other. Label them.',add:[]},
  {text:'<b>Watch the numbers.</b> Both should say “radio ok” in Serial Monitor. The receiver should follow the stick, 0 to 180. Keep them a metre apart. Then <b>unplug both</b>.',add:[]},
  {text:'<b>Servo.</b> Supply <b>off</b>, 5.0 V, 800 mA limit. Red to bench +, brown to 0 V, orange to receiver 5. Bench 0 V to receiver GND too. Never join bench + to an Uno.',add:[{kind:'box',id:'SERVO',name:'Servo',x:60,y:236,w:130,gap:24,terms:['red','brown'],rights:['orange']},{kind:'box',id:'BENCH',name:'Bench supply',x:60,y:350,w:130,gap:24,terms:['0 V','+5 V'],rights:['0 V 2']},wire('SERVO.red','BENCH.+5 V','red','sr',56),wire('SERVO.brown','BENCH.0 V','black','sb',30),wire('SERVO.orange','UB.5','yellow','so'),wire('BENCH.0 V 2','UB.GND 2','black','sg')]},
  {text:'Plug both in, then turn the supply <b>on</b>.',add:[]}],
 done:'Move the stick, and the servo follows.',wrong:'“no radio”, or nothing arrives? Go to the Fix tab.',after:['Test','Now test it'],
 size:[850,612],notes:[[330,29,'Sender','big'],[330,329,'Receiver','big']],
 schematic:[
  {kind:'box',step:0,id:'UA',name:'Uno',box:[260,40,140,250],legs:unoLegs(40,{'5V':'260,90','GND 2':'260,140',A0:'260,190'})},{kind:'box',step:0,id:'RA',name:'Radio',nameX:16,box:[560,40,150,250],legs:radioLegs(40)},...row(40,'UA','RA',0).map((l,i)=>i<2?l:{...l,step:1}),
  {kind:'box',step:2,id:'UB',name:'Uno',box:[260,340,140,250],legs:unoLegs(340,{'5':'260,390','GND 2':'260,540','GND 3':'260,490'})},{kind:'box',step:2,id:'RB',name:'Radio',nameX:16,box:[560,340,150,250],legs:radioLegs(340)},...row(340,'UB','RB',2),
  ...[['CA',90],['CB',390]].flatMap(([id,y])=>[{kind:'can',step:3,id,legs:{plus:`800,${y}`,minus:`800,${y+120}`},value:'10 µF'},line(3,null,`710,${y}`,`800,${y}`),line(3,null,`710,${y+120}`,`800,${y+120}`)]),
  {kind:'box',step:4,id:'JOY',name:'Stick',nameX:-14,nameAt:113,box:[40,60,110,170],legs:{'+':'150,90',GND:'150,140',VRx:'150,190'}},line(4,'jp','150,90','260,90'),line(4,'jg','150,140','260,140'),line(4,'js','150,190','260,190'),
  {kind:'box',step:7,id:'SERVO',name:'Servo',nameAt:25,box:[40,350,120,100],legs:{red:'70,450',brown:'125,450',orange:'160,390'}},{kind:'box',step:7,id:'BENCH',name:'Bench',nameX:-15,nameAt:70,box:[40,490,120,100],legs:{'+5 V':'70,490','0 V':'125,490','0 V 2':'160,540'}},
  line(7,'sr','70,450','70,490'),line(7,'sb','125,450','125,490'),line(7,'so','160,390','260,390'),line(7,'sg','160,540','260,540')],
 probe:{tip:'UB.5',clip:'UB.GND 3',names:{'UB.5':'5','UB.GND 3':'GND'},tag:[196,215],clipTag:[204,418],settings:['500 µs','Trigger','Rising, 2.5 V, Normal'],note:'Worked out from the servo library’s own limits, not measured.',screens:[
  {alt:'With the stick in the middle the pulse is about 1.47 milliseconds wide.',from:-500,across:500,unit:'µs',trace:t=>t>=0&&t<1472?5:0,lines:[0,1472],notes:[[736,5.3,'1.47 ms','middle'],[1650,3,'the middle']]},
  {alt:'At one end the pulse is 0.54 milliseconds and at the other 2.4.',from:-500,across:500,unit:'µs',trace:t=>t>=0&&t<2400?5:0,ghost:t=>t>=0&&t<544?4.9:0,lines:[0,2400],notes:[[2480,3,'one end: 2.4 ms'],[600,2.5,'other end: 0.54']]}],steps:[
  {title:'Where to attach',answer:'pin 5 and GND',lines:['All off. Pull the wire in receiver pin 5 out 2 or 3 mm, so some metal shows but it still connects. Hook the tip there.','Put a spare wire in another GND socket for the clip. Only ever clip to 0 V: it joins to earth inside the scope.']},
  {title:'Set it up',lines:['Plug both Unos in, and leave the stick alone.']},
  {title:'What you’ll see',answer:'1.47 ms',lines:['A pulse every 20 ms, about 1.47 ms wide. The width is the angle.']},
  {title:'Push the stick',answer:'0.54 to 2.4',lines:['The pulse stretches one way and shrinks the other. Nothing joins the two Unos: that change came through the air.']}]},
 code:{text:`#include <SPI.h>
#include <RF24.h>
#include <Servo.h>

const bool SENDER = true;  // false for the servo end
RF24 radio(7, 8);
const byte address[6] = "BENCH";
Servo servo;
unsigned long lastHeard = 0;

void setup() {
  Serial.begin(9600);
  if (!radio.begin()) { Serial.println("no radio: check the wiring"); while (true) {} }
  Serial.println("radio ok");
  radio.setPALevel(RF24_PA_LOW);
  if (SENDER) {
    radio.openWritingPipe(address);
    radio.stopListening();
  } else {
    radio.openReadingPipe(1, address);
    radio.startListening();
    servo.attach(5);
  }
}

void loop() {
  byte angle = 90;
  if (SENDER) {
    angle = map(analogRead(A0), 0, 1023, 0, 180);
    radio.write(&angle, sizeof(angle));
    delay(20);
    return;
  }
  if (radio.available()) {
    radio.read(&angle, sizeof(angle));
    servo.write(angle);
    Serial.println(angle);
    lastHeard = millis();
  } else if (millis() - lastHeard > 500) {
    servo.write(90);  // lost the signal
  }
}`,steps:[
  {title:'One sketch, both ends',from:'const bool SENDER',lines:['true for the joystick Uno. false for the servo Uno.']},
  {title:'Is the radio there?',from:'if (!radio.begin())',to:'radio ok',lines:['It asks the radio to answer. If it can’t, it says so and stops.']},
  {title:'Send',from:'angle = map(',to:'delay(20)',lines:['The stick reads 0 to 1023. map turns that into 0 to 180, and it’s sent about 50 times a second.']},
  {title:'Receive',from:'if (radio.available())',to:'lastHeard = millis()',lines:['A number arrived? Move the servo to it, and note the time.']},
  {title:'Lost the signal?',from:'else if (millis() - lastHeard',to:'servo.write(90)',lines:['Half a second of silence, and it goes back to the middle. That’s called a failsafe.']}]},
 pages:{
  Goal:{sliders:[stick],steps:[
    {title:'What it does',lines:['Push a joystick, and a servo across the room copies it. No wire joins them.']},
    {title:'Try it',set:{stick:800},lines:['Slide the stick, and see what gets sent.']},
    {title:'Before you start',answer:'90 min',lines:['The hardest one here, with 21 wires. Do the sweeping radar first, so the servo isn’t new.'],link:['bench-builds.html#radar','Sweeping radar →']}],
   picture:(step,{stick:v})=>({svg:servoArm(angle(v),`Sent: ${angle(v)}`),says:`${v} × 180 ÷ 1023 = ${angle(v)}°.`})},
  Plan:{sliders:[],steps:[
    {title:'Read the stick',lines:['A joystick is two variable resistors. Pushing it changes a voltage, and the Uno reads that.']},
    {title:'Shout the number',lines:['The radio sends it as a tiny message, about 50 times a second.']},
    {title:'Hear it',lines:['The other radio listens on the same address, “BENCH”.']},
    {title:'Turn the servo',lines:['The receiver makes the number into a pulse. The servo has its own 5 V, because it wants more than an Uno should give.']},
    {title:'If it goes quiet',lines:['No message for half a second, and the servo goes to the middle. A real model plane does the same sort of thing.']}],
   picture:step=>({svg:blocks(plan,[['joy','a'],['a','ra'],['ra','rb'],['rb','b','servo'],['b','servo']][step],['Read','Send','Hear','Move','Stay safe'][step])})},
  Test:{steps:[
    {title:'Watch it arrive',lines:['Open Serial Monitor on the receiver. The numbers should follow your thumb.']},
    {title:'Unplug the sender',answer:'½ second',lines:['The servo should go back to the middle by itself.']},
    {title:'How far does it reach?',lines:['Walk the sender away until it stutters, and note how far. Then change RF24_PA_LOW to RF24_PA_HIGH on both, and try again.']}],
   picture:step=>({svg:step===0?monitor('Receiver, 9600',['radio ok','90','104','131','158'],'An example, not a recording.'):step===1?servoArm(90,'Back to the middle'):blocks(plan,['ra','rb'],'How far?')})},
  Next:{steps:[
    {title:'Use the other direction',lines:['The joystick has a second output, VRy. Send both numbers, and you could move two servos.']},
    {title:'Use Wi-Fi instead',link:['bench-builds.html#wifi-radar','Radar over Wi-Fi →'],lines:['These radios only talk to each other. A board with Wi-Fi can talk to your computer.']},
    {title:'More projects',link:['projects.html','All projects →'],lines:['Each one is checked against what’s on the bench.']}],
   picture:step=>({svg:blocks(plan,step===0?['joy','a','servo']:step===1?['ra','rb']:undefined)})}},
 fix:[
  {title:'It says “no radio”',lines:['It’s a wire. CE and CSN are often swapped: CE goes to 7, CSN to 8. Then check the other five.'],glow:['RAc','RBc','RAd','RBd']},
  {title:'Both say ok, but nothing arrives',lines:['Check one says true and the other false. Then check both capacitors are close to the radios, with the stripe on GND.'],glow:['CA','CB','RA','RB']},
  {title:'It works close up, but stutters',lines:['Nearly always the radio’s power. Fit the 10 µF capacitors right at the radio’s legs.'],glow:['CA','CB','RAp','RBp']},
  {title:'The numbers move, but not the servo',lines:['Is the supply on? Check bench 0 V goes to the receiver’s GND, and orange to pin 5.'],glow:['sg','so','SERVO','BENCH']},
  {title:'A radio gets hot',lines:['Unplug at once. VCC is on 5V. Move it to 3.3V, but that radio may be dead.'],glow:['RAp','RBp']}]};
})();
