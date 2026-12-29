// Fan that knows it's warm: its one-screen page. Shared drawing code is in ../board.js.
(()=>{
const {T,frame,blocks,monitor}=window.bench;
const wire=(a,b,colour,id,bow)=>({kind:'wire',id,legs:{a,b},colour,bow}),line=(step,id,...points)=>({kind:'line',step,id,points}),rail=(sign,...points)=>({kind:'line',step:0,rail:sign,points});
const plan={alt:'The sensor tells the Uno, the Uno works the relay, and the relay switches the fan’s own supply.',boxes:{sensor:[0,0,'DHT11','feels the air'],uno:[1,0,'Uno','decides'],relay:[2,0,'Relay','clicks'],bench:[1,1,'Bench 5 V','the fan’s supply'],fan:[2,1,'Fan','cools you']},joins:['sensor>uno','uno>relay','relay>fan','bench>fan']};
// Twenty minutes of a room warming and cooling, with the small wobbles a sensor adds.
const temp=m=>24.6+2.2*Math.sin((m-3)/20*2*Math.PI)+.35*Math.sin(m*9.1)+.25*Math.sin(m*23);
const run=gap=>{let on=false,flips=0;const bars=[];for(let i=0;i<=600;i++){const m=i/30,t=temp(m),was=on;if(t>=26)on=true;else if(gap?t<=26-gap:t<26)on=false;if(on!==was){flips++;if(on)bars.push([m,20]);else bars.at(-1)[1]=m}}return {flips,bars}};
const day=gap=>{
 const x=m=>70+m*27,y=t=>360-(t-21)*48,{flips,bars}=run(gap);
 return frame(`With a gap of ${gap} degrees the relay clicks ${flips} times.`,`${[22,24,26].map(t=>`<path d="M70 ${y(t)}H610" stroke="#223040" stroke-width="1.5"/>${T(60,y(t)+6,t,'text-anchor:end;font-size:18px')}`).join('')}${T(26,44,'Temperature, °C','font-size:19px')}<path d="M70 ${y(26)}H610" stroke="#ff8080" stroke-width="2" stroke-dasharray="7 6"/>${T(606,y(26)-9,'on at 26','text-anchor:end;fill:#ff8080;font-size:17px')}${gap?`<path d="M70 ${y(26-gap)}H610" stroke="#8dd4ff" stroke-width="2" stroke-dasharray="7 6"/>${T(606,y(26-gap)+20,`off at ${26-gap}`,'text-anchor:end;fill:#8dd4ff;font-size:17px')}`:''}<path d="M${Array.from({length:601},(_,i)=>`${x(i/30).toFixed(1)} ${y(temp(i/30)).toFixed(1)}`).join('L')}" fill="none" stroke="#ffd84d" stroke-width="3"/>${T(60,424,'Fan','text-anchor:end;font-size:18px')}<rect x="70" y="402" width="540" height="30" fill="#101824"/>${bars.map(([a,b])=>`<rect x="${x(a)}" y="402" width="${Math.max(2,x(b)-x(a))}" height="30" fill="#5fe0a0"/>`).join('')}${T(340,478,'Twenty minutes. A made-up room.','text-anchor:middle;font-size:18px')}`);
};
const gapDial={id:'gap',name:'Gap between on and off',min:0,max:4,step:1,value:2,show:v=>v+' °C'},gapSays=g=>g?`On at 26 °C, off at ${26-g} °C. ${run(g).flips} clicks.`:`No gap: ${run(0).flips} clicks. Every small wobble switches it.`;
window.circuits['warm-fan']={
 project:true,back:['projects.html','All projects'],name:'Fan that knows it’s warm',lead:'It comes on when the room is warm, and off when it cools.',
 tabs:['Goal','Parts','Plan','Build','Code','Test','Fix','Next'],off:'Supply off and USB unplugged first.',safe:'The supply stays off and the USB unplugged until it says so.',
 title:'The Uno’s side first, then the fan’s side',columns:22,side:262,
 alt:'An Uno, a relay module, a small fan and a bench supply beside a breadboard with a DHT11 and a diode.',
 kit:[['1','Uno and USB cable'],['1','DHT11 module'],['1','relay module'],['1','small DC fan'],['1','1N4007 diode'],['1','bench supply'],['1','breadboard'],['14','wires'],['1','multimeter']],
 steps:[
  {text:'USB <b>unplugged</b>. Uno 5V to the + rail, GND to the − rail.',add:[{kind:'box',id:'UNO',name:'Uno',x:630,y:142,w:150,gap:22,terms:['7','5V','GND','A1']},wire('UNO.5V','+t22','red'),wire('UNO.GND','-t22','black')]},
  {text:'<b>Sensor.</b> Blue side facing you: S in [a9], + in [a10], − in [a11]. Go by your own letters. Then [e10] to +, [e11] to −, and Uno A1 to [d9].',link:['sensors.html#dht11/Build','Only S printed? Find + and − →'],add:[{kind:'dht11',id:'S',legs:{S:'a9','+':'a10','−':'a11'}},wire('+t10','e10','red'),wire('e11','-t11','black'),wire('UNO.A1','d9','yellow','feel')]},
  {text:'<b>Find COM and NO.</b> Nothing powered. Meter on beep. Two of the three screws beep: COM and NC. The third is <b>NO</b>. COM is usually the middle one.',add:[{kind:'box',id:'RELAY',name:'Relay module',x:630,y:8,w:150,gap:22,terms:['VCC','GND','IN1','NO'],rights:['COM']}]},
  {text:'<b>Relay.</b> VCC to +, GND to −. IN1 to [i20], then Uno 7 to [h20]. Leave the cap on JD-VCC and VCC.',add:[wire('RELAY.VCC','+t21','red'),wire('RELAY.GND','-t21','black'),wire('RELAY.IN1','i20','yellow','ask'),wire('UNO.7','h20','yellow','ask')]},
  {text:'<b>Hear it click.</b> Plug in and upload. Pinch the sensor’s blue case. At 26 °C it should click, and COM and NO should beep on the meter. That proves NO. Then <b>unplug</b>.',add:[]},
  {text:'<b>Diode.</b> Striped end in [c16], the other end in [c20]. It soaks up the kick the motor gives as it stops.',link:['inside-a-diode.html','Diode →'],add:[{kind:'diode',id:'D',legs:{anode:'c20',cathode:'c16'},value:'4007'}]},
  {text:'<b>Fan.</b> One wire to [a16], the other to [a20]. Then the relay’s NO to [e16].',add:[{kind:'box',id:'FAN',name:'Fan',x:630,y:276,w:150,gap:22,terms:['wire A','wire B']},wire('FAN.wire A','a16','red','f1'),wire('FAN.wire B','a20','black','f2'),wire('RELAY.NO','e16','purple','no')]},
  {text:'<b>The fan’s own supply.</b> Output <b>off</b>, 5.0 V, 800 mA limit. + to COM. 0 V to [b20]. It never touches the Uno’s rails.',add:[{kind:'box',id:'BENCH',name:'Bench supply',x:630,y:366,w:150,gap:22,terms:['0 V'],rights:['+5 V']},wire('BENCH.+5 V','RELAY.COM','red','com',90),wire('BENCH.0 V','b20','black','zero')]},
  {text:'Check the diode’s stripe is on the NO side. Fingers and wires clear of the blade. Then USB in, and supply <b>on</b>.',add:[]}],
 done:'Warm the sensor, and the fan starts.',wrong:'It clicks but the fan’s still? Go to the Fix tab.',
 size:[800,530],notes:[[55,46,'Uno 5V','big'],[55,498,'Uno GND','big'],[690,40,'Bench +5 V','big'],[690,506,'Bench 0 V','big']],
 schematic:[rail('+','90,60','150,60','300,60','430,60'),rail('-','90,480','150,480','300,480','430,480'),
  {kind:'box',step:0,id:'UNO',name:'Uno',nameAt:120,box:[180-80,150,150,240],legs:{'5V':'150,150',GND:'150,390','7':'250,220',A1:'250,320'}},line(0,null,'150,60','150,150'),line(0,null,'150,390','150,480'),
  {kind:'box',step:1,id:'S',name:'DHT11',nameAt:92,box:[280,270,100,120],legs:{'+':'300,270',S:'280,320','−':'300,390'}},line(1,null,'300,60','300,270'),line(1,null,'300,390','300,480'),line(1,'feel','250,320','280,320'),
  {kind:'box',step:2,id:'RELAY',name:'Relay',nameAt:120,box:[410,150,150,240],legs:{VCC:'430,150',GND:'430,390',IN1:'410,220',COM:'560,200',NO:'560,300'}},line(3,null,'430,60','430,150'),line(3,null,'430,390','430,480'),line(3,'ask','250,220','410,220'),
  {kind:'diode',step:5,id:'D',legs:{anode:'620,440',cathode:'620,300'},value:''},
  {kind:'box',step:6,id:'FAN',name:'Fan',nameAt:58,box:[670,320,90,100],legs:{'wire A':'715,320','wire B':'715,420'}},line(6,'no','560,300','620,300'),line(6,'f1','620,300','715,300','715,320'),line(6,'f2','620,440','715,440','715,420'),
  {kind:'box',step:7,id:'BENCH',name:'Bench',nameAt:28,box:[640,82,120,84],legs:{'+5 V':'640,140','0 V':'760,140'}},line(7,'com','640,140','600,140','600,200','560,200'),line(7,'zero','760,140','785,140','785,480','715,480','715,440')],
 currents:[
  {title:'Fan on',answer:'two loops',alt:'The relay’s coil takes 71 milliamps from the Uno’s 5 volts. The fan’s current goes round its own loop from the bench supply.',lines:['The relay’s coil: 5 V ÷ 70 Ω = 71 mA, from the Uno’s 5V pin. Pin 7 only carries a few mA.','The fan’s current comes from the bench supply, through COM and NO. Read it off the supply’s display.'],flows:[{kind:'big',at:[470,440],label:'71 mA',path:['430,60','430,480']},{kind:'big',at:[600,280],label:'fan',path:['640,140','600,140','600,200','560,200','560,300','715,300','715,480']}]},
  {title:'Fan off',answer:'0 mA',alt:'The relay is off and the fan’s loop is broken at NO.',lines:['Pin 7 is HIGH, which is off on this module. NO touches nothing, so the fan’s loop is broken.'],flows:[{kind:'none',at:[470,440],label:'0 mA'},{kind:'none',at:[600,280],label:'0 mA'}]},
  {title:'As it stops',answer:'through the diode',alt:'As the relay opens, the motor’s current carries on round through the diode for a moment.',lines:['A motor is a coil, so its current can’t stop dead. For a moment it goes round through the diode instead of sparking at the relay.'],flows:[{kind:'big',at:[575,380],label:'a moment',path:['715,320','715,440','620,440','620,300','715,300']}]}],
 currentNote:'Worked out, not measured. The fan’s own current isn’t known yet.',
 probe:{tip:'f20',clip:'-t15',tag:[210,130],clipTag:[40,130],settings:['1 s','Roll','on'],note:'Worked out from the code, not measured.',screens:[
  {alt:'Pin 7 sits at 5 volts while the fan is off, and drops to 0 when it comes on.',from:0,across:1,trace:t=>t>=3&&t<8?0:5,lines:[3,8],notes:[[3.15,6.3,'click: on'],[8.1,6.3,'click: off'],[5.5,1.2,'0 V means on','middle']]}],steps:[
  {title:'Where to attach',answer:'f20 and − rail',lines:['Unplugged. Push a short wire into f20, on the wire from pin 7 to IN1, and hook the tip on it.','Put the clip on a short wire in the − rail, the Uno’s 0 V. Only ever clip to 0 V: it joins to earth inside the scope.']},
  {title:'Set it up',lines:['Press Roll, so it draws as it happens.']},
  {title:'What you’ll see',answer:'0 V is on',lines:['It rests at 5 V. When the sensor warms up, it drops to 0 V and you hear the click.','That looks backwards, but this module is built to work that way.']}]},
 code:{text:`const int SENSOR = A1, RELAY = 7;
// the gap stops it clicking on and off
const float ON_AT = 26, OFF_AT = 24;
float t, h;
bool fan = false;

// The DHT11 sends 40 bits. A short high pulse is 0, a long one is 1.
bool readSensor() {
  byte data[5] = {0}, width[40];
  pinMode(SENSOR, OUTPUT);
  digitalWrite(SENSOR, LOW);
  delay(20);  // wake it up
  pinMode(SENSOR, INPUT_PULLUP);
  noInterrupts();
  bool answered = pulseIn(SENSOR, HIGH, 1000) > 0;
  for (int i = 0; answered && i < 40; i++) width[i] = pulseIn(SENSOR, HIGH, 1000);
  interrupts();
  if (!answered) return false;
  for (int i = 0; i < 40; i++) {
    if (width[i] == 0) return false;
    data[i / 8] = (data[i / 8] << 1) | (width[i] > 45);
  }
  if ((byte)(data[0] + data[1] + data[2] + data[3]) != data[4]) return false;
  h = data[0] + data[1] * 0.1;
  t = data[2] + (data[3] & 0x7F) * 0.1;
  if (data[3] & 0x80) t = -t;
  return true;
}

void setup() {
  digitalWrite(RELAY, HIGH);  // HIGH is off on this module
  pinMode(RELAY, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  bool ok = readSensor();
  if (!ok) fan = false;  // no reading, so play safe
  else if (t >= ON_AT) fan = true;
  else if (t <= OFF_AT) fan = false;
  digitalWrite(RELAY, fan ? LOW : HIGH);
  if (ok) { Serial.print(t, 1); Serial.print(" C  "); }
  else Serial.print("no sensor  ");
  Serial.println(fan ? "fan on" : "fan off");
  delay(2000);  // the DHT11 is slow
}`,steps:[
  {title:'Choose the temperatures',from:'const float ON_AT',lines:['On at 26 °C, off at 24. Room already over 24? Raise both by the same amount.']},
  {title:'Start with it off',from:'digitalWrite(RELAY, HIGH)',to:'pinMode(RELAY, OUTPUT)',lines:['HIGH is off on this module. Setting it first stops a click as the Uno starts.']},
  {title:'Decide',from:'if (!ok) fan = false',to:'else if (t <= OFF_AT)',lines:['No reading? Off, to play safe. Between the two temperatures, it stays as it was.']},
  {title:'Tell the relay',from:'digitalWrite(RELAY, fan',lines:['LOW is on, HIGH is off.']}]},
 pages:{
  Goal:{steps:[
    {title:'What it does',lines:['It feels the air. At 26 °C it clicks and the fan starts. At 24 °C it stops.']},
    {title:'Why two temperatures?',sliders:[gapDial],lines:['With only one, every tiny wobble at the edge would click it on and off. Slide the gap and count the clicks.']},
    {title:'Before you start',answer:'45 min',lines:['Not built yet. The code compiles for the Uno, but it hasn’t run on the real parts. Test each part as you go.'],link:['sensors.html#relay','Relay module →']}],
   picture:(step,{gap})=>step===1?{svg:day(gap),says:gapSays(gap)}:{svg:blocks(plan)}},
  Plan:{steps:[
    {title:'Feel',link:['sensors.html#dht11','DHT11 sensor →'],lines:['The sensor sends the temperature to the Uno every two seconds.']},
    {title:'Decide',lines:['The Uno compares it with two numbers: on at 26, off at 24.']},
    {title:'Click',link:['sensors.html#relay','Relay module →'],lines:['A pin gives about 20 mA. A motor wants far more. So the pin tells a relay, and the relay does the heavy switching.']},
    {title:'Two separate sides',lines:['The fan has its own supply. Nothing electrical joins it to the Uno, so the motor’s noise can’t upset it.']}],
   picture:step=>({svg:blocks(plan,[['sensor','uno'],['uno'],['uno','relay'],['bench','fan','relay']][step],['Feel','Decide','Click','The fan’s side'][step])})},
  Test:{steps:[
    {title:'Watch the numbers',lines:['Open Serial Monitor at 9600. Pinch the sensor’s blue case and watch it climb.']},
    {title:'Warm it, then let go',lines:['The fan should start at 26 °C, and stay on until the sensor cools to 24.']},
    {title:'Try a different gap',sliders:[gapDial],lines:['Change OFF_AT in the code. The sensor is only good to about 2 °C, so a smaller gap may chatter.']}],
   picture:(step,{gap})=>step===2?{svg:day(gap),says:gapSays(gap)}:{svg:step?day(2):monitor('Serial Monitor, 9600',['24.8 C  fan off','25.6 C  fan off','26.1 C  fan on','25.2 C  fan on'],'An example, not a recording.')}},
  Next:{steps:[
    {title:'Show it on a screen',link:['bench-builds.html#weather','Room weather station →'],lines:['The weather station uses the same sensor, on the same pin.']},
    {title:'Never mains',lines:['The relay’s case says 250 V. Don’t use it: the board has bare solder underneath. Stay with low-voltage DC.']},
    {title:'More projects',link:['projects.html','All projects →'],lines:['Each one is checked against what’s on the bench.']}],
   picture:step=>({svg:blocks(plan,step===1?['relay','bench','fan']:undefined)})}},
 fix:[
  {title:'It clicks, but no fan',lines:['Is the supply on? If so, you may be on NC instead of NO. Prove it with the meter: COM and NO beep only while it’s on.'],glow:['no','com','BENCH']},
  {title:'The fan runs when it should be off',lines:['You’re on NC. Move that wire to NO.'],glow:['no']},
  {title:'The supply drops to nothing when it clicks',lines:['The diode is the wrong way round. Its stripe goes to c16, the NO side.'],glow:['D']},
  {title:'No click at all',lines:['Check the cap is on JD-VCC and VCC, then the wire from pin 7 to IN1.'],glow:['RELAY','ask']},
  {title:'It blows backwards',lines:['Swap the two fan wires. Leave the diode where it is.'],glow:['f1','f2']}]};
})();
