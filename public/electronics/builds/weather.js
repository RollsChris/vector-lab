// Room weather station: its one-screen page. Shared drawing code is in ../board.js.
(()=>{
const {T,frame,photo,blocks,monitor,chart}=window.bench,mid='text-anchor:middle;';
const wire=(a,b,colour,id)=>({kind:'wire',id,legs:{a,b},colour}),line=(step,id,...points)=>({kind:'line',step,id,points});
// The two lines of the screen, sixteen letters each.
const lcd=(one,two,note='')=>frame(`The screen says ${one}, then ${two}.`,`<rect x="45" y="110" width="580" height="230" rx="12" fill="#17402a" stroke="#3f8f66" stroke-width="3"/><rect x="80" y="145" width="510" height="160" rx="6" fill="#1c3fae"/>${[one,two].map((s,i)=>`<text x="104" y="${213+i*62}" xml:space="preserve" style="font:600 46px Consolas,monospace;white-space:pre;fill:#fff">${s}</text>`).join('')}${T(335,410,note,mid+'fill:#dbe7ee;font-size:22px')}`);
const dew=h=>{const g=Math.log(h/100)+17.62*20/263.12;return 243.12*g/(17.62-g)};
const plan={alt:'The sensor sends numbers to the Uno, the buttons tell it what to show, and it writes on the screen.',boxes:{sensor:[0,0,'DHT11','feels the air'],uno:[1,0,'Uno','reads and remembers'],lcd:[2,0,'Screen','shows it'],keys:[1,1,'Buttons','low and high']},joins:['sensor>uno','uno>lcd','keys>uno']};
const shield=['fitting-lcd-shield.svg','With the USB on the left, all four rows of the shield’s pins sit at the end furthest from the USB. Two sockets are left empty at the USB end of each edge.'];
window.circuits.weather={
 project:true,back:['projects.html','All projects'],name:'Room weather station',lead:'It shows how warm and damp the room is.',
 tabs:['Goal','Parts','Plan','Build','Code','Test','Fix','Next'],off:'USB unplugged first.',safe:'The USB stays unplugged until it says so.',
 title:'One board on top of another, then three wires',canvas:[720,400],ground:'UNO.GND',
 alt:'The Uno with the screen shield on top. Three wires go to a DHT11: 5V to plus, GND to minus, A1 to S.',
 kit:[['1','Uno and USB cable'],['1','LCD keypad shield'],['1','DHT11 module'],['3','wires'],['1','multimeter']],
 steps:[
  {text:'<b>The right screen?</b> The shield has push buttons, and black sockets along two edges. USB <b>unplugged</b>. Put the Uno down with its USB socket on your left.',picture:shield,add:[]},
  {text:'<b>Fit it.</b> Screen up, buttons nearest you. Line up all four rows of pins with the end furthest from the USB. Two spare sockets at the USB end are normal. Press down gently: don’t force it.',picture:shield,add:[{kind:'box',id:'UNO',name:'Uno, screen on top',x:60,y:70,w:230,gap:54,terms:[],rights:['5V','GND','A1','GND 2']}]},
  {text:'<b>Only S printed on the sensor?</b> Meter on beep, blue side facing you, pins down. The right pin should beep with the right silver leg: that’s −. The middle pin with the left silver leg: that’s +. If not, stop: yours has another order.',add:[{kind:'box',id:'S',name:'DHT11',x:490,y:70,w:150,gap:54,terms:['+','−','S']}]},
  {text:'<b>Power.</b> Sensor + to 5V. Sensor − to GND. Both names are printed on the shield.',add:[wire('UNO.5V','S.+','red','plus'),wire('UNO.GND','S.−','black','minus')]},
  {text:'<b>Signal.</b> Sensor S to A1.',add:[wire('UNO.A1','S.S','yellow','sig')]},
  {text:'Trace each wire once more: + to 5V, − to GND. Then <b>plug in</b>. If the sensor gets hot, unplug at once.',add:[]},
  {text:'<b>Upload</b> the code from the Code tab. In the Arduino IDE, choose Arduino Uno and its port first.',add:[]},
  {text:'<b>Lit, but no words?</b> Turn the small screw on the blue block slowly, until letters appear.',add:[]}],
 done:'The top line shows the temperature.',wrong:'“No sensor”, or nothing at all? Go to the Fix tab.',after:['Test','Now test it'],
 size:[720,480],notes:[[170,60,'The shield also uses pins 4 to 10 and A0','']],
 schematic:[{kind:'box',step:1,id:'UNO',name:'Uno + screen',nameX:-30,box:[60,90,230,300],legs:{'5V':'290,140',GND:'290,210',A1:'290,280','GND 2':'290,350'}},{kind:'box',step:2,id:'S',name:'DHT11',nameX:16,box:[500,90,150,300],legs:{'+':'500,140','−':'500,210',S:'500,280'}},line(3,'plus','290,140','500,140'),line(3,'minus','290,210','500,210'),line(4,'sig','290,280','500,280')],
 probe:{tip:'UNO.A1',clip:'UNO.GND 2',names:{'UNO.A1':'A1','UNO.GND 2':'GND'},tag:[420,325],clipTag:[190,360],settings:['100 µs','Trigger','Rising, 2.5 V, Single'],note:'Drawn from typical figures for 40% damp, not measured.',screens:[
  {alt:'After the Uno lets go, the sensor holds the wire low for 80 microseconds and high for 80, then sends its bits.',from:-50,across:100,unit:'µs',trace:t=>window.bench.dhtVolts(t),notes:[[-40,6.5,'Uno lets go'],[70,5.3,'“I’m here”'],[560,5.3,'the first number','middle']]}],steps:[
  {title:'Where to attach',answer:'A1 and GND',lines:['USB unplugged. Pull A1’s pin 2 or 3 mm out of the shield, so some metal shows but it still connects. Hook the tip there.','Put a spare wire in the other GND socket for the clip. Never clip to 5V: it would short the supply.']},
  {title:'Set it up',lines:['Plug in, press Single, and wait two seconds for the next message.']},
  {title:'What you’ll see',lines:['The Uno holds the wire low for 20 ms, then lets go. The sensor answers, then sends 40 bits. A short high is 0, a long high is 1.','The first eight are how damp it is. They should match the screen.']}]},
 code:{text:`#include <LiquidCrystal.h>

LiquidCrystal lcd(8, 9, 4, 5, 6, 7);
const int SENSOR = A1;
float t, h, low = 100, high = -100;
bool ok = false;
unsigned long lastRead = 0;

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
  Serial.begin(9600);
  Serial.println("weather station running");
  lcd.begin(16, 2);
  lcd.print("Starting...");
}

void loop() {
  if (millis() - lastRead >= 2000) {  // the DHT11 is slow
    lastRead = millis();
    ok = readSensor();
    if (ok) {
      if (t < low) low = t;
      if (t > high) high = t;
      Serial.print(t, 1); Serial.print(" C  "); Serial.print(h, 0); Serial.println(" %");
    } else Serial.println("no sensor");
  }
  if (lastRead == 0) return;
  bool held = analogRead(A0) < 900;  // any button held
  lcd.setCursor(0, 0);
  if (!ok) { lcd.print("No sensor       "); lcd.setCursor(0, 1); lcd.print("                "); }
  else {
    lcd.print(held ? "Low  " : "Temp "); lcd.print(held ? low : t, 1); lcd.print(" C     ");
    lcd.setCursor(0, 1);
    lcd.print(held ? "High " : "Hum  "); lcd.print(held ? high : h, held ? 1 : 0); lcd.print(held ? " C     " : " %     ");
  }
  delay(100);
}`,steps:[
  {title:'Wake the sensor',from:'pinMode(SENSOR, OUTPUT)',to:'INPUT_PULLUP',lines:['Hold the wire low for 20 ms, then let go and listen.']},
  {title:'Time 40 pulses',from:'noInterrupts',to:'interrupts();',lines:['Interrupts are off for a moment, so nothing upsets the timing.']},
  {title:'Turn them into numbers',from:'data[i / 8] =',to:'!= data[4]',lines:['Longer than 45 µs is a 1. The last number is a check: if the sum is wrong, throw the reading away.']},
  {title:'Remember the lowest and highest',from:'if (t < low)',to:'if (t > high)',lines:['It forgets them when you unplug it.']},
  {title:'Read the buttons',from:'bool held',lines:['All five share pin A0, and each gives a different voltage. Under 900 means one is held.']}]},
 pages:{
  Goal:{steps:[
    {title:'What it does',lines:['The screen shows the temperature, and how damp the air is. It checks again every two seconds.']},
    {title:'Hold a button',lines:['Any button except Reset shows the lowest and highest since you plugged it in.']},
    {title:'What’s 45%?',lines:['Air can only hold so much water. 45% means it’s holding a bit under half of what it could at that temperature.']},
    {title:'Before you start',answer:'45 min',link:['sensors.html#dht11','DHT11 sensor →'],lines:['The easiest of the Arduino projects: one board plugs onto another, then three wires.']}],
   picture:step=>({svg:step===1?lcd('Low  18.9 C','High 22.4 C','while you hold a button'):step===3?blocks(plan):lcd('Temp 21.0 C','Hum  45 %',step?'45% of what the air could hold':'')})},
  Plan:{steps:[
    {title:'Feel the air',link:['sensors.html#dht11/How','How the sensor works →'],lines:['The DHT11 measures the air and turns it into numbers.']},
    {title:'Send it down one wire',link:['sensors.html#dht11/Bits','Read the bits yourself →'],lines:['The numbers go as long and short pulses. Short is 0, long is 1. The Uno times each one.']},
    {title:'Show it',lines:['The Uno writes on the screen. The shield plugs in on top, so the screen needs no wires.']},
    {title:'Five buttons, one pin',lines:['Each button taps a chain of resistors at a different place, so each gives A0 a different voltage.']}],
   picture:step=>({svg:blocks(plan,[['sensor'],['sensor','uno'],['uno','lcd'],['keys','uno']][step],['Measure','Send','Show','Choose'][step])})},
  Test:{steps:[
    {title:'Breathe on it',lines:['Breathe gently on the sensor. The Hum number should climb within a few readings.']},
    {title:'Hold a button',lines:['You should see Low and High. Let go, and it goes back.']},
    {title:'Is it right?',answer:'± 2 °C',lines:['A normal room is about 18 to 24 °C. This sensor can be 2 °C out, and 5% on damp. It also reads high near a warm computer or your hand.']},
    {title:'When will windows mist up?',sliders:[{id:'damp',name:'Damp, in a 20 °C room',min:20,max:95,step:5,value:50,show:v=>v+' %'}],lines:['Air drops its water on anything cold enough. The damper the air, the less cold it has to be.']}],
   picture:(step,{damp})=>step===3?{svg:chart({alt:`At ${damp} percent, water forms below ${dew(damp).toFixed(1)} degrees.`,x:[20,95,15,'How damp the air is, %'],y:[-5,20,5,'Water forms on anything colder than this, °C'],f:dew,now:damp}),says:`At ${damp}%, water forms on anything below ${dew(damp).toFixed(1)} °C.`}:{svg:[lcd('Temp 21.4 C','Hum  68 %','climbing'),lcd('Low  18.9 C','High 22.4 C','while you hold a button'),monitor('Serial Monitor, 9600',['weather station running','21.0 C  45 %','21.1 C  45 %'],'It sends each reading to your computer too.')][step]}},
  Next:{steps:[
    {title:'Watch it for a day',lines:['Leave it on overnight, then hold a button in the morning to see how cold it got.']},
    {title:'Make it do something',link:['bench-builds.html#warm-fan','Fan that knows it’s warm →'],lines:['The same sensor can switch a fan on when the room warms up.']},
    {title:'More projects',link:['projects.html','All projects →'],lines:['Each one is checked against what’s on the bench.']}],
   picture:step=>({svg:step===0?lcd('Low  15.2 C','High 21.8 C','in the morning'):step===1?blocks({alt:'The sensor, the Uno, then a fan.',boxes:{a:[0,0,'DHT11','feels the air'],b:[1,0,'Uno','decides'],c:[2,0,'Fan','cools you']},joins:['a>b','b>c']}):blocks(plan)})}},
 fix:[
  {title:'The sensor feels hot',lines:['Unplug at once. + and − are swapped. Let it cool, then find them again with the meter, as in Build step 3.'],glow:['plus','minus']},
  {title:'It says “No sensor”',lines:['The signal wire is on the wrong pin, or two of the leads are swapped. S goes to A1, not A0.'],glow:['sig','S']},
  {title:'Lit, but no words',lines:['Turn the small screw on the blue block slowly. The words are there, but too faint to see.'],glow:['UNO']},
  {title:'Dark, and nothing works',lines:['The shield may be one hole out. Unplug, lift it off and look for a bent pin. Then line it up with the end furthest from the USB.'],glow:['UNO']},
  {title:'It doesn’t match my thermometer',lines:['Within 2 °C is normal for this sensor. Move it away from the Uno and the computer, which are warm.'],glow:['S']}]};
})();
