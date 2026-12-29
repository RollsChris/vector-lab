// Sweeping radar: its one-screen page. Shared drawing code is in ../board.js.
(()=>{
const {photo,blocks,monitor,servoArm}=window.bench;
const wire=(a,b,colour,id,bow)=>({kind:'wire',id,legs:{a,b},colour,bow}),line=(step,id,...points)=>({kind:'line',step,id,points}),rail=(sign,...points)=>({kind:'line',step:0,rail:sign,points});
const plan={alt:'The Uno sends the servo an angle and asks the sensor for a distance. Both go to the radar screen.',boxes:{servo:[0,0,'Servo','turns the sensor'],uno:[1,0,'Uno','aims and listens'],screen:[2,0,'Radar screen','draws the map'],sensor:[1,1,'Sensor','times an echo'],bench:[0,1,'Bench 5 V','drives the servo'],cap:[0,2,'Capacitor','a small store']},joins:['uno>servo','uno>sensor','sensor>uno','uno>screen','bench>servo','cap>bench']};
const legs=['capacitor-legs.svg','The striped side and shorter leg are minus and go to 0 V. The longer leg is plus and goes to 5 V.'],built=['radar-assembled.png','The servo sits in a printed stand. A printed bracket on its arm holds the sensor upright, cans facing out and pins at the top.'];
const aim={id:'aim',name:'Angle',min:22,max:158,step:2,value:90,show:v=>v+'°'},pulse=a=>1472+(a-90)*10.31;
window.circuits.radar={
 project:true,back:['projects.html','All projects'],name:'Sweeping radar',lead:'A distance sensor on a servo draws a map of the room.',
 tabs:['Goal','Parts','Plan','Build','Code','Test','Fix','Next'],off:'Supply off and USB unplugged first.',safe:'The supply stays off and the USB unplugged until it says so.',
 title:'Wire it, test it flat on the bench, then mount it',columns:12,side:440,
 alt:'An Uno, a sensor, a servo and a bench supply round a small breadboard. The servo has its own 5 volts, with a capacitor across it.',
 kit:[['1','Uno and USB cable'],['1','HC-SR04'],['1','small servo'],['1','bench supply'],['1','4700 µF, 10 V or more'],['1','breadboard'],['13','wires'],['2','printed parts']],
 steps:[
  {text:'<b>Set the supply.</b> Output <b>off</b>, USB <b>unplugged</b>. Set 5.0 V and an 800 mA limit. Check 5 V on the meter with nothing connected, then turn it off again. Its + goes to the + rail and 0 V to the − rail.',add:[{kind:'box',id:'BENCH',name:'Bench supply',x:392,y:12,w:140,gap:28,terms:['+5 V','0 V']},wire('BENCH.+5 V','+t12','red'),wire('BENCH.0 V','-t12','black')]},
  {text:'<b>Which leg is minus?</b> The striped side, and the shorter leg. It must be 10 V or more: 6.3 V isn’t enough. Anything from 470 µF up will help.',picture:legs,link:['sensors.html#capacitor','Why it only works one way round →'],add:[]},
  {text:'<b>Capacitor.</b> Long leg in [g4], striped leg in [g6]. Then [j4] to + and [j6] to −. Check the stripe is on 0 V: backwards, it can burst.',add:[{kind:'can',id:'C',legs:{plus:'g4',minus:'g6'},value:'4700 µF'},wire('j4','+t4','red','cp'),wire('j6','-t6','black','cm')]},
  {text:'<b>Servo power.</b> Red to +, brown to −. On some servos brown is black.',add:[{kind:'box',id:'SERVO',name:'Servo',x:392,y:114,w:140,gap:28,terms:['red','brown','orange']},wire('SERVO.red','+t10','red'),wire('SERVO.brown','-t10','black')]},
  {text:'<b>Servo signal.</b> Orange to [c10], then Uno 5 to [b10]. Some servos have yellow or white here.',add:[wire('SERVO.orange','c10','yellow','sig'),{kind:'box',id:'UNO',name:'Uno',x:392,y:244,w:140,gap:32,terms:['5','GND'],rights:['5V','9','10','GND 2']},wire('UNO.5','b10','yellow','sig')]},
  {text:'<b>Join the grounds.</b> Uno GND to the − rail, or the servo can’t make sense of the signal. Never join bench +5 V to Uno 5V.',add:[wire('UNO.GND','-t9','black','gnd')]},
  {text:'<b>Sensor.</b> VCC to Uno 5V, Trig to 9, Echo to 10, GND to GND. Leave slack for the sweep.',add:[{kind:'box',id:'S',name:'HC-SR04',x:650,y:244,w:130,gap:32,terms:['VCC','Trig','Echo','GND']},wire('UNO.5V','S.VCC','red','vcc'),wire('UNO.9','S.Trig','yellow','trig'),wire('UNO.10','S.Echo','purple','echo'),wire('UNO.GND 2','S.GND','black')]},
  {text:'<b>Needle test.</b> Lay the sensor flat, facing out. Plug in, upload the needle sketch from the Code tab, then turn the supply on. The arm should follow your hand from 45 cm to 5 cm.',add:[]},
  {text:'<b>Try the sweep.</b> Upload the radar sketch. Open the radar screen in Chrome or Edge, connect by USB and press Start. It should go to the middle, then sweep.',link:['radar.html','Open the radar screen →'],add:[]},
  {text:'<b>Find the middle.</b> Press “Hold the middle”. When it settles, press it again, turn the supply <b>off</b> and unplug the USB. Never twist the arm by hand: it can strip the gears.',add:[]},
  {text:'<b>Servo in the stand.</b> Print the fit tests first. Feed the plug out of the window and rest its ears on top. Fill the tray with coins. Push the straight arm on, front to back, and do up the small middle screw.',picture:built,link:['/electronics/radar-bracket.html','The print files, and each step in 3D →'],add:[]},
  {text:'<b>Bracket on the arm.</b> Tall plate at the front. Put the two small screws through the slots into the arm’s outermost holes, and stop when they’re snug. Up to 8 mm long is safe: 12 mm would scrape the servo.',picture:built,add:[]},
  {text:'<b>Sensor in the bracket.</b> Push the cans through from behind, pins at the top. Push on the edges of the board. It’s upside down, but measures the same. Tie the wires to the back, with slack.',picture:built,add:[]},
  {text:'<b>First full sweep.</b> Supply on, with a hand on its button, then press Start. If a wire pulls tight or anything scrapes, turn it off.',link:['radar.html','Open the radar screen →'],add:[]}],
 done:'Stand a box in front, and look for the bright bar.',wrong:'Twitching, or nothing on the screen? Go to the Fix tab.',after:['Test','Now test it'],
 size:[820,520],notes:[[60,56,'Bench +5 V','big'],[60,488,'0 V','big']],
 schematic:[rail('+','110,50','110,50','215,50','300,50'),rail('-','110,470','215,470','300,470','475,470'),
  {kind:'box',step:0,id:'BENCH',name:'Bench',nameAt:92,box:[40,170,140,170],legs:{'+5 V':'110,170','0 V':'110,340'}},line(0,null,'110,50','110,170'),line(0,null,'110,340','110,470'),
  {kind:'can',step:2,id:'C',legs:{plus:'215,50',minus:'215,470'},value:''},
  {kind:'box',step:3,id:'SERVO',name:'Servo',nameAt:92,box:[250,170,110,170],legs:{red:'300,170',brown:'300,340',orange:'360,220'}},line(3,null,'300,50','300,170'),line(3,null,'300,340','300,470'),
  {kind:'box',step:4,id:'UNO',name:'Uno',nameAt:150,box:[430,130,130,270],legs:{'5':'430,220',GND:'475,400','5V':'560,170','9':'560,230','10':'560,290','GND 2':'560,350'}},line(4,'sig','360,220','430,220'),line(5,'gnd','475,400','475,470'),
  {kind:'box',step:6,id:'S',name:'HC-SR04',nameX:12,nameAt:32,box:[660,110,140,290],legs:{VCC:'660,170',Trig:'660,230',Echo:'660,290',GND:'660,350'}},line(6,'vcc','560,170','660,170'),line(6,'trig','560,230','660,230'),line(6,'echo','560,290','660,290'),line(6,null,'560,350','660,350')],
 probe:{tip:'e10',clip:'-t8',tag:[40,335],clipTag:[210,118],settings:['500 µs','Trigger','Rising, 2.5 V, Normal'],note:'Worked out from the code, not measured.',screens:[
  {alt:'In the middle the pulse is 1.47 milliseconds wide.',from:-500,across:500,unit:'µs',trace:t=>t>=0&&t<1472?5:0,lines:[0,1472],notes:[[736,5.3,'1.47 ms','middle'],[1650,3,'the middle']]},
  {alt:'Far left is 0.77 milliseconds and far right is 2.17.',from:-500,across:500,unit:'µs',trace:t=>t>=0&&t<2173?5:0,ghost:t=>t>=0&&t<771?4.9:0,lines:[0,2173],notes:[[2250,3,'one end: 2.17 ms'],[386,2.5,'other end','middle']]}],steps:[
  {title:'Where to attach',answer:'e10 and − rail',lines:['Supply off, USB unplugged. Push a short wire into e10, on the servo’s orange wire, and hook the tip on it.','Put the clip on a short wire in the − rail. Clip it to 0 V only: on +5 V it would short the supply.']},
  {title:'Set it up',lines:['Plug the USB in. That’s enough to see the signal, because the Uno makes it.']},
  {title:'What you’ll see',answer:'1.47 ms',lines:['Press “Hold the middle”. One pulse, about 1.47 ms wide, comes every 20 ms.','The servo ignores how tall it is. Its width is the angle.']},
  {title:'Now sweep',answer:'0.77 to 2.17',lines:['Press Start. The pulse stretches and shrinks as the arm turns.','This wire carries a message. The motor’s power comes down the red one.']}]},
 code:{first:`const int TRIG = 9, ECHO = 10, SERVO = 5;
float angle = 160;

// One pulse every 20 ms. Its width sets the angle: about 1.5 ms is the middle.
void point(int degrees, int pulses) {
  // microseconds
  int width = map(degrees, 0, 180, 544, 2400);
  for (int i = 0; i < pulses; i++) {
    digitalWrite(SERVO, HIGH); delayMicroseconds(width);
    digitalWrite(SERVO, LOW);  delay(18);
  }
}

float distanceCm() {
  digitalWrite(TRIG, LOW);  delayMicroseconds(2);
  digitalWrite(TRIG, HIGH); delayMicroseconds(10);
  digitalWrite(TRIG, LOW);
  unsigned long echo = pulseIn(ECHO, HIGH, 15000);
  // 250 means nothing came back
  return echo ? echo / 58.0 : 250;
}

void setup() {
  pinMode(TRIG, OUTPUT);
  pinMode(ECHO, INPUT);
  pinMode(SERVO, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  float cm = distanceCm();
  // 5 cm away is 20 degrees, 45 cm or more is 160 degrees.
  int target = map(constrain((int)cm, 5, 45), 5, 45, 20, 160);
  // glide there, so one odd reading can't jerk it
  angle += (target - angle) / 3;
  point(angle, 3);
  Serial.print("cm:");     Serial.print(cm);
  Serial.print(",angle:"); Serial.println((int)angle);
}`,main:`const int TRIG = 9, ECHO = 10, SERVO = 5;
const int END = 102;  // 68 degrees each side of the middle
char mode = 's';  // g = sweep, m = hold the middle, s = still
unsigned long lastHeard = 0, nextPulse = 0;
// place counts in two-thirds of a degree
int place = 0, way = 1;
// how far each pulse moves it: 2 is smooth, 3 is fast
int glide = 2, wantGlide = 2;

// One pulse, exactly 20 ms after the last one. Its width sets the angle: 1.47 ms is the middle.
void pulse(int where) {
  int width = 1472 + where * 6.874;  // microseconds
  while ((long)(micros() - nextPulse) < 0) {}
  nextPulse = micros() + 20000;
  digitalWrite(SERVO, HIGH); delayMicroseconds(width);
  digitalWrite(SERVO, LOW);
}

// Has to finish before the next pulse is due, so it listens for 13 ms: about 2 m.
float distanceCm() {
  digitalWrite(TRIG, LOW);  delayMicroseconds(2);
  digitalWrite(TRIG, HIGH); delayMicroseconds(10);
  digitalWrite(TRIG, LOW);
  unsigned long echo = pulseIn(ECHO, HIGH, 13000);
  // -1 means nothing came back
  return echo ? echo / 58.0 : -1;
}

// The radar screen sends g once a second to sweep, m to hold the middle, s to stop.
// q and f pick a smooth or a fast sweep.
// With nothing for 3 seconds it stops by itself, so closing the screen is safe.
void listen() {
  while (Serial.available()) {
    char c = Serial.read();
    if (c == 'q') wantGlide = 2;
    if (c == 'f') wantGlide = 3;
    if (c != 'g' && c != 'm' && c != 's') continue;
    lastHeard = millis();
    if (c == mode) continue;
    mode = c;
    // start from the middle
    if (c == 'g') { place = 0; way = 1; for (int i = 0; i < 50; i++) pulse(0); }
    if (c == 'm') Serial.println("middle");
  }
  if (millis() - lastHeard > 3000) mode = 's';
}

void setup() {
  pinMode(TRIG, OUTPUT);
  pinMode(ECHO, INPUT);
  pinMode(SERVO, OUTPUT);
  Serial.begin(115200);
  Serial.println("ready");
}

void loop() {
  listen();
  if (mode == 's') return;  // no pulses, so the servo rests
  if (mode == 'm') { pulse(0); return; }
  pulse(place);  // a little further each time, never stopping
  // every 4 degrees, look while it moves
  if (place % 6 == 0) {
    float cm = distanceCm();
    Serial.print("angle:");  Serial.print(90 + place / 6 * 4);
    Serial.print(",cm:");    Serial.println(cm, 1);
    // finish sending, so it can't disturb the next pulse
    Serial.flush();
    glide = wantGlide;
    if (place >= END) way = -1;
    if (place <= -END) way = 1;
  }
  place += way * glide;
}`,steps:[
  {title:'First: the needle test',sketch:'first',copy:'Copy the needle sketch',from:'int target',to:'point(angle, 3)',lines:['The arm shows the distance, so you can see that the sensor works. 5 cm is one end and 45 cm is the other.']},
  {title:'Then the radar: aim',sketch:'main',copy:'Copy the radar sketch',from:'int width = 1472',to:'digitalWrite(SERVO, LOW)',lines:['One pulse every 20 ms. Its width sets the angle.']},
  {title:'Listen',sketch:'main',copy:'Copy the radar sketch',from:'// Has to finish',to:'pulseIn',lines:['It has to be done before the next pulse, so it only waits 13 ms. That’s about 2 m.']},
  {title:'Stop by itself',sketch:'main',copy:'Copy the radar sketch',from:'if (millis() - lastHeard',lines:['The radar screen says “go” once a second. Three seconds of silence and it stops, so closing the screen is safe.']},
  {title:'Never stop moving',sketch:'main',copy:'Copy the radar sketch',from:'if (place % 6 == 0)',to:'place += way * glide',lines:['It moves a little with every pulse, and looks every 4°.']}]},
 pages:{
  Goal:{steps:[
    {title:'What it does',lines:['The sensor sweeps from side to side, and your computer draws what it sees.'],link:['radar.html','Try it with a pretend room →']},
    {title:'It only does two things',sliders:[aim],lines:['Point somewhere. Measure how far. Do that all the way across, and you have a map.']},
    {title:'Before you start',answer:'60 min',lines:['Build the parking sensor first if you haven’t: it uses the same sensor, wired the same way. The holder is two 3D-printed parts.'],link:['bench-builds.html#parking','Parking sensor →']}],
   picture:(step,{aim:a})=>({svg:step===1?servoArm(a,`Look at ${a}°, then measure`):photo(...built)})},
  Plan:{steps:[
    {title:'Point',lines:['The Uno sends the servo a pulse 50 times a second. Its width says what angle to go to.']},
    {title:'Measure',lines:['The sensor times an echo, just like the parking sensor.'],link:['sensors.html#hcsr04','HC-SR04 sensor →']},
    {title:'Draw',lines:['The Uno sends each angle and distance down the USB cable. A web page draws them.'],link:['radar.html','See the screen →']},
    {title:'Its own 5 V',lines:['A small servo takes a few hundred milliamps as it moves, and more if it jams. That’s too much for the Uno, so it gets the bench supply.']},
    {title:'A store beside it',lines:['Each time it starts, the servo grabs a gulp of current. The capacitor fills the gap.'],link:['sensors.html#capacitor/Size','How big should it be? →']}],
   picture:step=>({svg:blocks(plan,[['uno','servo'],['uno','sensor'],['uno','screen'],['bench','servo'],['cap','bench','servo']][step],['Point','Measure','Draw','Power','Steady it'][step])})},
  Test:{steps:[
    {title:'The needle test',lines:['Bring your hand slowly from 45 cm to 5 cm. The arm should swing right across, and follow you back.']},
    {title:'Pulse and angle',sliders:[aim],lines:['Slide it, and see how wide a pulse the Uno sends.']},
    {title:'Stand a box in front',lines:['Look for the bright bar. It’s wide because the sensor hears a cone, about 15°, not a thin beam.'],link:['radar.html','Open the radar screen →']},
    {title:'Line them up',lines:['The same box can land in two places, one for each direction, because the servo trails behind. With one thing standing still, press “Line them up”.']},
    {title:'Is the capacitor working?',lines:['On this bench the servo looked no different by eye without it. It matters more with a weaker supply, long wires or a second servo. Supply off before you take it out.']}],
   picture:(step,{aim:a})=>({svg:step===0?monitor('Serial Monitor, 9600',['cm:45.2,angle:160','cm:25.1,angle:92','cm:5.3,angle:21'],'An example, not a recording.'):step===1?servoArm(a,`${a}°`,pulse(a)):step===4?window.bench.svg(window.circuits.radar,{glow:['C']}):step===2?blocks(plan,['sensor','uno','screen'],'What’s in front?'):photo(...built)})},
  Next:{steps:[
    {title:'Show only what’s new',link:['radar.html','Open the radar screen →'],lines:['Press that button on the radar screen, then walk past. It ignores the furniture and shows you.']},
    {title:'Lose the cable',link:['bench-builds.html#wifi-radar','Radar over Wi-Fi →'],lines:['Move it onto a board with Wi-Fi, and watch it from any computer in the house.']},
    {title:'What we learned',lines:['The first version moved, stopped, listened, then moved again. It was jerky, and took 3.5 seconds a pass. Never stopping is smoother, and takes about 2.']}],
   picture:step=>({svg:step===2?servoArm(68,'A little with every pulse'):blocks(plan,step?['uno','screen']:['screen','sensor','uno'])})}},
 fix:[
  {title:'It twitches, or the Uno restarts',lines:['The grounds aren’t joined, or the servo is taking its power from the Uno. Red goes to the bench +, never to Uno 5V.'],glow:['gnd','SERVO']},
  {title:'The supply hits its limit',lines:['Turn it off. Look for a jammed arm, or a capacitor the wrong way round.'],glow:['C','SERVO','BENCH']},
  {title:'The arm never leaves the far end',lines:['Nothing is coming back. Check VCC is on Uno 5V, GND on GND, Trig on 9 and Echo on 10.'],glow:['S','trig','echo','vcc']},
  {title:'It doesn’t move at all',lines:['Is the supply on? Is orange on pin 5? With the radar sketch, it only moves once you press Start.'],glow:['sig','BENCH']},
  {title:'Left and right are swapped',lines:['Use the swap button on the radar screen. Nothing needs rewiring.'],glow:[]}]};
})();
