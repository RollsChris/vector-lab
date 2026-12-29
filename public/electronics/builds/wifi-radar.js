// Radar over Wi-Fi: its one-screen page. Shared drawing code is in ../board.js.
(()=>{
const {T,frame,blocks,monitor,chart}=window.bench;
const wire=(a,b,colour,id,bow)=>({kind:'wire',id,legs:{a,b},colour,bow}),line=(step,id,...points)=>({kind:'line',step,id,points}),rail=(sign,...points)=>({kind:'line',step:0,rail:sign,points});
const plan={alt:'The NodeMCU aims the servo, asks the sensor, and sends the readings to your browser over Wi-Fi.',boxes:{servo:[0,0,'Servo','turns the sensor'],mcu:[1,0,'NodeMCU','runs it all'],web:[2,0,'Your browser','draws the map'],sensor:[0,1,'Sensor','answers with 5 V'],div:[1,1,'3 resistors','5 V down to 3.3'],router:[2,1,'Your Wi-Fi','carries it']},joins:['mcu>servo','sensor>div','div>mcu','mcu>web','router>web']};
const pin=k=>5*k/(1+k),low={id:'low',name:'Resistance below D5',min:.5,max:5,step:.5,value:2,show:v=>v+' kΩ'};
window.circuits['wifi-radar']={
 project:true,back:['projects.html','All projects'],name:'Radar over Wi-Fi',lead:'The same radar, with no cable to your computer.',
 tabs:['Goal','Parts','Plan','Build','Code','Test','Fix','Next'],off:'Supply off and USB unplugged first.',safe:'The supply stays off and the USB unplugged until it says so.',
 title:'Test the board, then the resistors, then the rest',columns:16,side:436,
 alt:'A NodeMCU, a sensor, a servo and a bench supply round a breadboard. Three resistors bring Echo down to 3.3 volts.',
 kit:[['1','NodeMCU'],['1','USB cable that carries data'],['1','USB phone charger, 1 A'],['1','HC-SR04'],['1','small servo'],['3','1 kΩ'],['1','4700 µF, 10 V or more'],['1','bench supply'],['1','breadboard'],['15','wires']],
 steps:[
  {text:'<b>Blink over Wi-Fi first.</b> Nothing attached, only USB. The Code tab’s first two steps show how. Do this before you wire anything.',add:[]},
  {text:'<b>Check VU.</b> Board on USB, nothing else on it. Meter on 20 V DC, black on G, red on VU. Expect about 5 V. Reads 0? Try VIN, and use that. Then <b>unplug</b>.',link:['sensors.html#esp8266/Pins','Find the pins →'],add:[{kind:'box',id:'MCU',name:'NodeMCU',x:490,y:246,w:150,gap:28,terms:['D1','G','D5'],rights:['VU','D6','G 2']}]},
  {text:'<b>Three resistors.</b> Meter each one: about 1 kΩ. [c4] to [c8], then [b8] to [b12], then [c12] to [c16]. Last, [d16] to the − rail.',add:[{kind:'resistor',id:'R1',legs:{a:'c4',b:'c8'},value:'1 kΩ'},{kind:'resistor',id:'R2',legs:{a:'b8',b:'b12'},value:'1 kΩ'},{kind:'resistor',id:'R3',legs:{a:'c12',b:'c16'},value:'1 kΩ'},wire('d16','-t16','black','r0')]},
  {text:'<b>Measure before you join D5.</b> [a4] to [a8] should be about 1 kΩ. [a8] to the − rail, about 2 kΩ. If R2 or R3 is loose, the pin would get the full 5 V.',add:[]},
  {text:'<b>Join it up.</b> NodeMCU D5 to [e8]. NodeMCU G to the − rail. The board is too wide for the breadboard, so use wires with a socket on one end.',add:[wire('MCU.D5','e8','purple','d5'),wire('MCU.G','-t15','black','gnd')]},
  {text:'<b>Sensor.</b> VCC to VU, Trig to D6, GND to G. Echo goes to [a4], never straight to the board.',add:[{kind:'box',id:'S',name:'HC-SR04',x:740,y:246,w:120,gap:28,terms:['VCC','Trig','GND','Echo']},wire('MCU.VU','S.VCC','red','vcc'),wire('MCU.D6','S.Trig','yellow','trig'),wire('MCU.G 2','S.GND','black'),wire('S.Echo','a4','purple','echo',-56)]},
  {text:'<b>Bench supply.</b> Output <b>off</b>, 5.0 V, 800 mA limit. + to the + rail, 0 V to the − rail. Never join its + to VU or VIN.',add:[{kind:'box',id:'BENCH',name:'Bench supply',x:490,y:12,w:150,gap:28,terms:['+5 V','0 V']},wire('BENCH.+5 V','+t16','red'),wire('BENCH.0 V','-t14','black')]},
  {text:'<b>Capacitor.</b> Long leg in [g4], striped leg in [g6]. Then [j4] to + and [j6] to −. Check the stripe is on 0 V: backwards, it can burst.',add:[{kind:'can',id:'C',legs:{plus:'g4',minus:'g6'},value:'4700 µF'},wire('j4','+t4','red'),wire('j6','-t6','black')]},
  {text:'<b>Servo.</b> Red to +, brown to −. Orange to [h13], then NodeMCU D1 to [g13].',add:[{kind:'box',id:'SERVO',name:'Servo',x:490,y:114,w:150,gap:28,terms:['red','brown','orange']},wire('SERVO.red','+t13','red'),wire('SERVO.brown','-t12','black'),wire('SERVO.orange','h13','yellow','sig'),wire('MCU.D1','g13','yellow','sig')]},
  {text:'<b>Send the radar code.</b> Power the board from the phone charger. Then upload to the port called “radar”, over Wi-Fi.',add:[]},
  {text:'<b>Open the radar.</b> On a computer on the same Wi-Fi, go to http://radar.local. Turn the bench supply on, and press Start.',add:[]}],
 done:'The same radar as before, with no cable to your computer.',wrong:'No page, or no echoes? Go to the Fix tab.',
 size:[840,530],notes:[[60,56,'Bench +5 V','big'],[60,498,'0 V','big'],[535,462,'from a USB charger','']],
 schematic:[rail('+','110,50','210,50','310,50'),rail('-','110,480','210,480','310,480','430,480','640,480'),
  {kind:'box',step:1,id:'MCU',name:'NodeMCU',nameAt:150,box:[410,110,150,290],legs:{D1:'410,220',G:'430,400',VU:'560,150',D6:'560,190',D5:'560,335','G 2':'560,230'}},
  {kind:'resistor',step:2,id:'R1',legs:{a:'640,270',b:'640,335'},value:'1 kΩ'},{kind:'resistor',step:2,id:'R2',legs:{a:'640,335',b:'640,400'},value:'1 kΩ'},{kind:'resistor',step:2,id:'R3',legs:{a:'640,400',b:'640,465'},value:'1 kΩ'},line(2,'r0','640,465','640,480'),
  line(4,'d5','560,335','640,335'),line(4,'gnd','430,400','430,480'),
  {kind:'box',step:5,id:'S',name:'HC-SR04',nameAt:30,box:[700,90,120,220],legs:{VCC:'700,150',Trig:'700,190',Echo:'700,270',GND:'700,230'}},line(5,'vcc','560,150','700,150'),line(5,'trig','560,190','700,190'),line(5,'echo','700,270','640,270'),line(5,null,'560,230','700,230'),
  {kind:'box',step:6,id:'BENCH',name:'Bench',nameAt:92,box:[50,170,120,170],legs:{'+5 V':'110,170','0 V':'110,340'}},line(6,null,'110,50','110,170'),line(6,null,'110,340','110,480'),
  {kind:'can',step:7,id:'C',legs:{plus:'210,50',minus:'210,480'},value:''},
  {kind:'box',step:8,id:'SERVO',name:'Servo',nameAt:92,box:[260,170,110,170],legs:{red:'310,170',brown:'310,340',orange:'370,220'}},line(8,null,'310,50','310,170'),line(8,null,'310,340','310,480'),line(8,'sig','370,220','410,220')],
 currents:[
  {title:'Echo is high',answer:'1.7 mA',alt:'1.7 milliamps flows from Echo through the three resistors to 0 volts.',lines:['5 V ÷ 3,000 Ω = 1.7 mA. That’s easy for the sensor.','Each resistor takes a third of the 5 V. Two are below D5, so it sees 5 × 2 ÷ 3 = 3.3 V.'],flows:[{kind:'big',at:[600,440],label:'1.7 mA',path:['700,270','640,270','640,480']},{kind:'none',at:[600,324],label:'≈ 0'}]},
  {title:'Echo is low',answer:'0 mA',alt:'Echo is at 0 volts, so nothing flows.',lines:['Echo is at 0 V, so nothing flows and D5 sees 0 V.'],flows:[{kind:'none',at:[600,440],label:'0 mA'}]}],
 currentNote:'Worked out, not measured. The servo’s current comes from the bench supply, on its own path.',
 probe:{tip:'d8',clip:'-t9',tag:[190,395],clipTag:[230,110],settings:['500 µs','Trigger','Rising, 1.5 V, Normal'],note:'Worked out, not measured.',screens:[
  {alt:'At D5 the echo only reaches 3.3 volts.',from:-500,across:500,unit:'µs',trace:t=>t>=0&&t<1160?3.33:0,ghost:t=>t>=0&&t<1160?5:0,lines:[0,1160],notes:[[580,2.4,'3.3 V','middle'],[1300,4.8,'Echo itself: 5 V']]}],steps:[
  {title:'Where to attach',answer:'d8 and − rail',lines:['Unplugged. Push a short wire into d8, where the first two resistors meet, and hook the tip on it.','Put the clip on a short wire in the − rail. Only ever clip to 0 V: it joins to earth inside the scope.']},
  {title:'Set it up',lines:['Power up, and hold a book 20 cm away.']},
  {title:'What you’ll see',answer:'3.3 V',lines:['The pulse is as wide as before, but only 3.3 V tall. That’s safe for D5.','Near 5 V? Unplug at once: R2 or R3 is loose.']}]},
 code:{first:`#include <ESP8266WiFi.h>
#include <ArduinoOTA.h>
// your Wi-Fi name and password, in a tab of its own
#include "wifi_name.h"

void setup() {
  // the small blue light on the board
  pinMode(LED_BUILTIN, OUTPUT);
  Serial.begin(115200);
  WiFi.mode(WIFI_STA);
  WiFi.begin(WIFI_NAME, WIFI_PASSWORD);
  while (WiFi.status() != WL_CONNECTED) { delay(500); Serial.print("."); }
  Serial.println();
  // the board's address on your Wi-Fi
  Serial.println(WiFi.localIP());
  ArduinoOTA.setHostname("radar");
  ArduinoOTA.begin();
}

void loop() {
  // keeps the door open for the next upload
  ArduinoOTA.handle();
  // half a second on, half a second off
  digitalWrite(LED_BUILTIN, millis() / 500 % 2);
}`,main:`#include <ESP8266WiFi.h>
#include <ESP8266WebServer.h>
#include <ArduinoOTA.h>
#include <WebSocketsServer.h>
#include <Servo.h>
// your Wi-Fi name and password, in a tab of its own
#include "wifi_name.h"

const int TRIG = D6, ECHO = D5, SERVO = D1;
const int END = 102;  // 68 degrees each side of the middle

char mode = 's';  // g = sweep, m = hold the middle, s = still
unsigned long lastHeard = 0, nextMove = 0;
// place counts in two-thirds of a degree
int place = 0, way = 1;
int glide = 2, wantGlide = 2;  // 2 is smooth, 3 is fast

Servo servo;
ESP8266WebServer web(80);  // hands out the radar screen
WebSocketsServer readings(81);  // carries the readings

// The board only holds this small page. It fetches the real radar screen from the website.
const char PAGE[] = R"(<!doctype html><meta charset="utf-8"><body>Loading the radar...<script>
fetch("https://math-lab-delta.vercel.app/electronics/radar.html").then(r => r.text())
  .then(t => { document.open(); document.write(t); document.close(); })
  .catch(() => { document.body.textContent = "This needs the internet to load the radar screen."; });
</script>)";

// 1.47 ms is the middle
int widthAt(int where) { return 1472 + where * 6.874; }

float distanceCm() {
  digitalWrite(TRIG, LOW);  delayMicroseconds(2);
  digitalWrite(TRIG, HIGH); delayMicroseconds(10);
  digitalWrite(TRIG, LOW);
  unsigned long echo = pulseIn(ECHO, HIGH, 13000);
  // -1 means nothing came back
  return echo ? echo / 58.0 : -1;
}

void rest() {
  mode = 's';
  servo.detach();  // no pulses, so the servo rests
}

// The radar screen sends g once a second to sweep, m to hold the middle, s to stop.
void command(char c) {
  if (c == 'q') wantGlide = 2;
  if (c == 'f') wantGlide = 3;
  if (c != 'g' && c != 'm' && c != 's') return;
  lastHeard = millis();
  if (c == mode) return;
  if (c == 's') { rest(); return; }
  mode = c;
  if (!servo.attached()) servo.attach(SERVO, 544, 2400, widthAt(0));
  // both others begin in the middle
  servo.writeMicroseconds(widthAt(0));
  place = 0; way = 1;
  // give it a second to get there
  nextMove = millis() + 1000;
  if (c == 'm') readings.broadcastTXT("middle\\n");
}

void heard(uint8_t who, WStype_t type, uint8_t *text, size_t length) {
  if (type == WStype_CONNECTED) readings.sendTXT(who, "ready\\n");
  if (type == WStype_TEXT) for (size_t i = 0; i < length; i++) command(text[i]);
}

void setup() {
  pinMode(TRIG, OUTPUT);
  pinMode(ECHO, INPUT);
  Serial.begin(115200);

  WiFi.mode(WIFI_STA);
  // answer straight away, so the sweep stays smooth
  WiFi.setSleepMode(WIFI_NONE_SLEEP);
  WiFi.begin(WIFI_NAME, WIFI_PASSWORD);
  while (WiFi.status() != WL_CONNECTED) { delay(500); Serial.print("."); }
  Serial.println();
  Serial.println(WiFi.localIP());

  // so its address is http://radar.local
  ArduinoOTA.setHostname("radar");
  // hold still while new code arrives
  ArduinoOTA.onStart(rest);
  ArduinoOTA.begin();
  web.on("/", []() { web.send(200, "text/html", PAGE); });
  web.begin();
  readings.begin();
  readings.onEvent(heard);
}

void loop() {
  // keep this, or the next upload needs the cable
  ArduinoOTA.handle();
  web.handleClient();
  readings.loop();
  if (mode != 's' && millis() - lastHeard > 3000) rest();
  if (mode != 'g' || (long)(millis() - nextMove) < 0) return;
  nextMove = millis() + 20;
  // a little further each time, never stopping
  servo.writeMicroseconds(widthAt(place));
  // every 4 degrees, look while it moves
  if (place % 6 == 0) {
    char line[40];
    snprintf(line, sizeof line, "angle:%d,cm:%.1f\\n", 90 + place / 6 * 4, distanceCm());
    readings.broadcastTXT(line);
    glide = wantGlide;
    if (place >= END) way = -1;
    if (place <= -END) way = 1;
  }
  place += way * glide;
}`,steps:[
  {title:'Add the board, once',sketch:'first',copy:'Copy the blink sketch',from:'#include <ESP8266WiFi.h>',lines:['In Preferences, paste https://arduino.esp8266.com/stable/package_esp8266com_index.json. In Boards Manager, install esp8266. Choose NodeMCU 1.0.']},
  {title:'Your Wi-Fi’s name',answer:'keep it private',sketch:'first',copy:'Copy the blink sketch',from:'wifi_name.h',lines:['Add a wifi_name.h tab: #define WIFI_NAME "yours", then #define WIFI_PASSWORD "yours". 2.4 GHz only.']},
  {title:'Blink, then blink faster',sketch:'first',copy:'Copy the blink sketch',from:'void loop',to:'digitalWrite',lines:['Upload by cable. Change 500 to 100, then upload to the port called “radar”.']},
  {title:'Then the radar',sketch:'main',copy:'Copy the radar sketch',from:'#include <ESP8266WiFi.h>',to:'wifi_name.h',lines:['Install the “WebSockets” library by Markus Sattler, and add the same wifi_name.h tab.']},
  {title:'Send each reading',sketch:'main',copy:'Copy the radar sketch',from:'if (place % 6 == 0)',to:'readings.broadcastTXT(line)',lines:['Every 4 degrees it measures, and sends the angle and distance to every open browser.']}]},
 pages:{
  Goal:{steps:[
    {title:'What it does',lines:['The same radar, but the board has Wi-Fi. It hands your browser the radar screen, then streams the readings to it.']},
    {title:'New code through the air',lines:['After the first time, you can send it new code over Wi-Fi too. No cable.']},
    {title:'Before you start',answer:'90 min',lines:['Not built yet. Both programs compile for this board, but they haven’t run on a real one. Build the ordinary radar first.'],link:['bench-builds.html#radar','Sweeping radar →']}],
   picture:step=>({svg:blocks(plan,step===1?['mcu','web','router']:undefined)})},
  Plan:{steps:[
    {title:'One board does it all',lines:['It aims the servo and asks the sensor, just as the Uno did.'],link:['sensors.html#esp8266','NodeMCU board →']},
    {title:'The catch: 5 V',lines:['The sensor answers with 5 V. This board’s pins are made for 3.3 V.'],link:['sensors.html#hcsr04','HC-SR04 sensor →']},
    {title:'Three resistors fix it',sliders:[low],lines:['All three are 1 kΩ, in a row. D5 listens after the first, so it gets two thirds of the 5 V.'],link:['sensors.html#esp8266/Divider','How a divider works →']},
    {title:'Over the Wi-Fi',lines:['Your browser asks the board for the page, then keeps a line open for the readings.']}],
   picture:(step,{low:k})=>step===2?{svg:chart({alt:`${k} kilohms below D5 gives ${pin(k).toFixed(1)} volts.`,x:[.5,5,.5,'Resistance below D5, kΩ (1 kΩ above it)'],y:[0,5,1,'What D5 sees, V'],f:pin,now:k}),says:`5 × ${k} ÷ ${1+k} = ${pin(k).toFixed(1)} V. `+(pin(k)>3.4?'Too much: the pin is made for 3.3 V.':pin(k)<2.5?'Too little: it may miss the echo.':'Safe, and high enough to count as on.')}:{svg:blocks(plan,[['mcu','servo'],['sensor'],[],['mcu','web','router']][step],['The board','5 V is too much','','The Wi-Fi'][step])}},
  Test:{steps:[
    {title:'Did it join the Wi-Fi?',lines:['Open Serial Monitor at 115200 and press RST. It prints dots, then its address.']},
    {title:'Open the page',lines:['Go to http://radar.local, or type that address. You should see the radar screen.']},
    {title:'Close the page',answer:'3 seconds',lines:['The servo should stop by itself within about 3 seconds.']}],
   picture:step=>({svg:step===0?monitor('Serial Monitor, 115200',['.....','192.168.1.50'],'Yours will be a different number.'):blocks(plan,step===1?['mcu','web','router']:['mcu','servo'],step===1?'The board hands out the page':'No browser, no sweep')})},
  Next:{steps:[
    {title:'Try the ordinary radar’s tricks',link:['radar.html','The radar screen →'],lines:['“Show only what’s new” and “Line them up” both work here too.']},
    {title:'Only on Wi-Fi you trust',lines:['Anyone on the same Wi-Fi can send this board new code.']},
    {title:'More projects',link:['projects.html','All projects →'],lines:['Each one is checked against what’s on the bench.']}],
   picture:step=>({svg:blocks(plan,step===1?['mcu','router']:undefined)})}},
 fix:[
  {title:'No port called “radar”',lines:['Check the Wi-Fi name and password, and that it’s 2.4 GHz. The first upload has to go by cable.'],glow:['MCU']},
  {title:'radar.local won’t open',lines:['Use the number address instead. Your computer needs the same Wi-Fi, and internet.'],glow:['MCU']},
  {title:'It never sees anything',lines:['Check D5 goes to e8, where the first two resistors meet, and Echo goes to a4.'],glow:['d5','echo','R1']},
  {title:'It twitches all the time',lines:['Check the grounds are joined. A small twitch now and then is likely: this chip times the pulses while it runs the Wi-Fi.'],glow:['gnd','SERVO']},
  {title:'No port at all, by cable',lines:['Try another cable: many only charge. Still nothing? Install the CH340 driver from WCH, who make the USB chip.'],glow:['MCU']}]};
})();
