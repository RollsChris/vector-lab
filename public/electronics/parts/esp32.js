// The Heltec WiFi Kit 32 (ESP32): touch a bare wire and an LED lights. The pin map, basics, insides and divider are drawn by esp8266.js.
(()=>{
const {bench}=window,{T,frame}=bench;
// From Heltec's V2 pinout. Not used here: 13 can read the battery, 32 and 33 have a crystal, and 4, 15, 16 and 21 run the screen.
const map={name:'The Heltec WiFi Kit 32, screen side up, USB at the top',read:'Listens only',
 left:['GND','3.3','Vext','RST','13','12','14','27','26','25','33','32','35','34','39','38','37','36'],right:['GND','5V','3.3','Vext','TX','RX','15','2','0','4','16','17','5','18','23','19','22','21'],
 kinds:{free:['14','17','18','19','22','23','25','26','27'],boot:['0','2','5','12'],read:['34','35','36','37','38','39'],five:['5V'],three:['3.3','Vext'],ground:['GND'],taken:['4','13','15','16','21','32','33','RX','TX','RST']},
 groups:[['14','17','18','19','22','23','25','26','27'],['GND'],['5V','3.3','Vext'],['0','2','5','12'],['34','35','36','37','38','39'],['4','13','15','16','21','32','33','RX','TX','RST']],
 art:`<rect x="194" y="10" width="72" height="54" rx="5" fill="#b9c4cd"/>${T(230,44,'USB','text-anchor:middle;font-weight:700;font-size:19px;fill:#0b1220')}<rect x="160" y="185" width="140" height="280" rx="6" fill="#05070d" stroke="#5d7182" stroke-width="2"/>${T(230,320,'Screen','text-anchor:middle;font-weight:700;font-size:22px;fill:#8dd4ff')}${[[168,'RST'],[292,'PRG']].map(([x,s])=>`<circle cx="${x}" cy="96" r="11" fill="#2a3441" stroke="#9cb4c6" stroke-width="2"/>${T(x,126,s,'text-anchor:middle;font-size:15px')}`).join('')}${T(230,160,'Heltec','text-anchor:middle;font-weight:700;font-size:20px;fill:#dbe7ee')}`};
const pins=[
 {name:'The free pins',what:'The green ones. Your code can switch or read them. 14 and 27 can also feel a finger. 25 also drives the board’s small light.',here:'A light through a resistor, a button, or a sensor’s signal.',without:'More than 3.3 V into one can kill the chip.'},
 {name:'GND: ground',what:'The board’s 0 V. Both GND pins are joined.',here:'The 0 V side of everything you attach.',without:'Left off, there’s no way back for the current, so nothing works.'},
 {name:'5V, 3.3 and Vext',what:'5V comes from USB. 3.3 is what the chip runs on. Vext is 3.3 V that pin 21 switches on and off.',here:'The supply pin of a part that needs that voltage.',without:'5V touching a numbered pin can kill the chip.'},
 {name:'0, 2, 5 and 12',what:'The chip checks these as it starts. 0 is also the PRG button.',here:'Nothing, if you have a free pin left.',without:'The wrong level can stop it starting.'},
 {name:'34 to 39',what:'Listen only. They can measure a voltage from 0 to 3.3 V. On later boards, 37 reads the battery.',here:'A sensor whose voltage goes up and down.',without:'A light here never comes on: they can’t switch anything.'},
 {name:'The rest',what:'4, 15, 16: the screen. 21: Vext. 13: the battery on some boards. 32, 33: a timing crystal. RX, TX: USB. RST: restart.',here:'Nothing. The board uses these itself.',without:'You’d be fighting what’s already wired to them.'}];
const RED='#ff5a5a',END='#ffd84d',wire=(a,b,colour,id)=>({kind:'wire',id,legs:{a,b},colour}),line=(step,id,...points)=>({kind:'line',step,id,points});
// The touch wire: one end on the pin, the other a bare metal end in the air.
bench.draw.esp32touch=({legs})=>{
 const a=bench.at(legs.a);
 return `<path d="M${a.x} ${a.y}C${a.x-34} ${a.y+20} ${a.x-24} ${a.y+118} ${a.x+34} ${a.y+118}" fill="none" stroke="#05070d" stroke-width="8"/><path class="lit" d="M${a.x} ${a.y}C${a.x-34} ${a.y+20} ${a.x-24} ${a.y+118} ${a.x+34} ${a.y+118}" fill="none" stroke="#b48cff" stroke-width="5"/><rect x="${a.x+32}" y="${a.y+111}" width="26" height="14" rx="3" fill="#10151d" stroke="#b48cff" stroke-width="1.5"/><path class="lit" d="M${a.x+58} ${a.y+118}h34" stroke="${END}" stroke-width="5" stroke-linecap="round"/>${T(a.x+70,a.y+152,'Touch this metal end','text-anchor:middle;fill:#ffd84d;font-weight:600')}`;
};
bench.symbol.esp32touch=o=>{
 const [x,y]=bench.xy(o.legs.a);
 return `<circle class="lit" cx="${x-14}" cy="${y}" r="14" fill="#ffd84d" fill-opacity=".25" stroke="${END}" stroke-width="2.5"/>${T(x-14,y+42,'bare end','text-anchor:middle;fill:#ffd84d;font-size:16px')}`;
};
const words=(x,y,s,o='')=>T(x,y,s,'text-anchor:middle;fill:#eaf6ff;font-weight:600;font-size:20px;'+o);
// --- How a touch is felt. The number of ramps is only there to show the idea.
const ramps=(y,n,colour)=>`<path d="M60 ${y}${Array.from({length:n},(_,i)=>`L${60+(i+.5)*550/n} ${y-90}L${60+(i+1)*550/n} ${y}`).join('')}" fill="none" stroke="${colour}" stroke-width="3.5" stroke-linejoin="round"/>`;
const how=step=>{
 if(step===0)return {svg:bench.espInside('Heltec','for loading',['reg','chip','radio'])};
 if(step===1)return {svg:frame('A finger near a wire. The two act as a tiny capacitor.',`<rect x="40" y="170" width="150" height="150" rx="10" fill="#141c27" stroke="#9cb4c6" stroke-width="2.5"/>${words(115,238,'Touch pin')}${words(115,268,'fills it','font-weight:400;font-size:17px;fill:#9db2c0')}<path d="M190 245H400" stroke="#b48cff" stroke-width="6"/><path d="M400 245H450" stroke="${END}" stroke-width="7" stroke-linecap="round"/>${words(310,225,'wire')}<path d="M640 170H520a75 75 0 0 0 0 150H640" fill="#3a2a22" stroke="#e0a988" stroke-width="3"/>${words(575,252,'finger')}${[205,245,285].map(y=>T(462,y+7,'+','text-anchor:middle;font-size:22px;font-weight:700;fill:#ffd84d')).join('')}${words(335,410,'Metal and finger, side by side: a tiny capacitor')}`)};
 return {svg:frame('Not touched, the pin fills and empties many times. Touched, it manages fewer in the same time.',`${T(60,60,'Not touched: quick to fill, so a high count','fill:#5ce39a;font-weight:600;font-size:20px')}${ramps(180,14,'#5ce39a')}${T(60,270,'Touched: slower to fill, so a lower count','fill:#ffd84d;font-weight:600;font-size:20px')}${ramps(390,8,END)}<path d="M60 190V420M610 190V420" stroke="#5d7182" stroke-width="2" stroke-dasharray="5 6"/><path d="M60 440H610" stroke="#8dd4ff" stroke-width="2.5"/>${words(335,474,'the same short time','fill:#8dd4ff')}${words(335,502,'Drawn to show the idea, not measured','font-weight:400;font-size:16px;fill:#9db2c0')}`)};
};
// --- One joint, from the side.
const joint=step=>{
 const X=[120,240,360,480,600],done=[[],[0],[0,1,4]][step],hot=[-1,4,2][step];
 return frame('Seen from the side: pins stand in a breadboard with the board on top. The iron touches the pin and its metal ring together.',`<rect x="30" y="400" width="610" height="80" rx="8" fill="#c9d1d8"/>${words(335,448,'breadboard','fill:#33434f')}<rect x="50" y="290" width="600" height="24" rx="4" fill="#eef3f7" stroke="#9cb4c6" stroke-width="2"/>${T(56,280,'board','font-size:17px;fill:#dbe7ee')}${X.map((x,i)=>`<rect x="${x-34}" y="314" width="68" height="52" fill="#10151d" stroke="#3a536b" stroke-width="2"/><rect x="${x-24}" y="284" width="48" height="7" fill="#d5b64f"/><rect x="${x-5}" y="250" width="10" height="170" fill="#d5b64f"/>${done.includes(i)||i===hot?`<path d="M${x-24} 288Q${x-6} 280 ${x-5} 254H${x+5}Q${x+6} 280 ${x+24} 288Z" fill="#dfe7ec"/>`:''}`).join('')}${hot<0?'':`<path d="M${X[hot]-12} 276L${X[hot]-85} 170" stroke="#c98b4a" stroke-width="16" stroke-linecap="round"/><path d="M${X[hot]-85} 170L${X[hot]-130} 100" stroke="#49ace9" stroke-width="34" stroke-linecap="round"/>${words(X[hot]-150,58,'iron: on the pin and the ring','font-size:18px')}${hot===2?`<path d="M${X[hot]+14} 278Q${X[hot]+70} 190 ${X[hot]+170} 160" fill="none" stroke="#c9d3da" stroke-width="6" stroke-linecap="round"/>${words(X[hot]+190,146,'solder','font-size:18px')}`:''}`}${step===0?words(335,200,'long ends down, screen side up','fill:#8dd4ff'):''}`);
};
window.circuits.esp32={tabs:['Basics','Pins','How','Divider','Solder','Build','Current','Code','Limits'],unnumbered:true,after:['How','How does it feel a finger?'],
 lead:'Runs your code. Has Wi-Fi and a screen.',
 links:[['bench-builds.html#wifi-radar','A Wi-Fi project, on the NodeMCU →']],
 pins,pinPicture:(c,chosen)=>bench.espPins(map,map.groups[chosen]||[]),
 probe:{tip:'h12',clip:'h6',tag:[200,290],clipTag:[40,290],settings:['1 s','Roll','on'],note:'Worked out, not measured.',screens:[
  {alt:'pin 26 jumps from 0 to 3.3 volts, then back to 0.',from:0,across:1,trace:t=>t>=2&&t<7?3.3:0,lines:[2,7],notes:[[2.15,6.5,'touch'],[7.15,6.5,'let go'],[4.5,3.7,'3.3 V','middle']]},
  {alt:'On the LED side of the resistor the line only reaches 1.8 volts.',from:0,across:1,trace:t=>t>=2&&t<7?1.8:0,ghost:t=>t>=2&&t<7?3.3:0,notes:[[4.5,3.7,'before: 3.3 V','middle'],[4.5,1.2,'now: 1.8 V','middle'],[7.2,2.4,'1.5 V lost']]}],steps:[
  {title:'Where to attach',answer:'h12 and h6',lines:['USB unplugged. Hook the tip on the 220 Ω’s bare leg at h12, which joins to pin 26.','Push a short wire into h6, which is 0 V, for the clip. Only ever clip to 0 V: it joins to earth inside the scope.']},
  {title:'Set it up',lines:['Press Roll, so it draws as it happens. Don’t put the probe on pin 27: the board would feel it, like a finger.']},
  {title:'What you’ll see',answer:'0 or 3.3 V',lines:['Plug in, and hold the wire’s metal end. The line jumps to 3.3 V. Let go, and it drops.','The code looks about 20 times a second, so it reacts almost at once.']},
  {title:'Move the tip to h7',answer:'6.8 mA',lines:['Unplug first, then hook the resistor’s other leg. Now it only reaches about 1.8 V, the LED’s share.','The resistor has the rest: 3.3 − 1.8 = 1.5 V. Then 1.5 V ÷ 220 Ω = 6.8 mA.']}]},
 title:'Touch a wire, light an LED',columns:14,side:260,beat:1,
 alt:'A Heltec board beside a breadboard. Pin 26 goes through 220 ohms to a red LED and back to GND. A wire from pin 27 has a bare end to touch.',
 kit:[['1','Heltec board, pins soldered on'],['1','USB cable that carries data'],['1','red LED'],['1','220 Ω'],['1','breadboard'],['3','wires'],['1','touch wire: a socket one end, a metal pin the other']],
 steps:[
  {text:'USB <b>unplugged</b>. Put the board beside the breadboard. The names are on its back, and the Pins tab shows them from the front.',add:[{kind:'box',id:'HEL',name:'Heltec',x:432,y:62,w:200,gap:40,terms:['GND','26','27']}]},
  {text:'<b>Resistor.</b> 220 Ω from [h12] to [h7]. Either way round.',add:[{kind:'resistor',id:'R1',legs:{a:'h12',b:'h7'},value:'220 Ω'}]},
  {text:'<b>Light.</b> LED long leg in [g7], short leg in [g6].',add:[{kind:'led',id:'LED',legs:{long:'g7',short:'g6'},colour:RED}]},
  {text:'<b>Way back.</b> [j6] to the top − rail.',add:[wire('j6','-t6','black')]},
  {text:'<b>Ground.</b> Board GND to the same − rail.',add:[wire('HEL.GND','-t13','black')]},
  {text:'<b>Signal.</b> Board pin 26 to [g12].',add:[wire('HEL.26','g12','yellow','sig')]},
  {text:'<b>Touch.</b> Push the last wire onto pin 27. Leave its metal end in the air, away from every other pin.',add:[{kind:'esp32touch',id:'T',legs:{a:'HEL.27'}}]},
  {text:'Plug in USB and load the sketch from the Code tab. Keep your hands off the wire while it starts.',add:[]}],
 done:'Hold the metal end and the light comes on.',
 wrong:'Always on, or never? Let go of the wire and press RST, so it measures again. Still no light? Unplug, then check the LED’s long leg is in g7.',
 size:[670,520],notes:[[310,68,'5 V in from USB',''],[465,145,'0 or 3.3 V',''],[465,450,'0 V','big']],
 schematic:[
  {kind:'box',step:0,id:'HEL',name:'Heltec',box:[210,90,200,360],legs:{'26':'410,160','27':'210,160',GND:'410,420'}},
  {kind:'resistor',step:1,id:'R1',legs:{a:'550,160',b:'550,290'},value:'220 Ω'},
  {kind:'led',step:2,id:'LED',legs:{long:'550,290',short:'550,420'},colour:RED},
  {kind:'line',step:3,rail:'-',points:['550,420','480,420']},line(4,null,'480,420','410,420'),line(5,'sig','410,160','550,160'),
  line(6,'lead','210,160','110,160'),{kind:'esp32touch',step:6,id:'T',legs:{a:'110,160'}}],
 currents:[
  {title:'Touched: light on',answer:'about 6.8 mA',light:'on',alt:'Touched. About 6.8 milliamps leaves pin 26, goes through the resistor and LED, and returns to GND.',
   lines:['Pin 26 gives 3.3 V and a red LED keeps about 1.8 V. That leaves 1.5 V across the resistor.','1.5 V ÷ 220 Ω = 0.0068 A, which is 6.8 mA.','A pin is set to give about 20 mA, or 40 mA at its strongest, so this is easy for it.'],
   flows:[{kind:'big',at:[478,200],label:'6.8 mA',path:['410,160','550,160','550,420','410,420']}]},
  {title:'Not touched: light off',answer:'0 mA',light:'',alt:'Not touched. No current flows through the LED.',lines:['Pin 26 is at 0 V, the same as GND. With no push, nothing flows.'],flows:[{kind:'none',at:[478,200],label:'0 mA'}]},
  {title:'Your finger',answer:'tiny',light:'on',alt:'A tiny current flows in and out of the bare end on pin 27.',lines:['Pin 27 fills and empties the wire over and over. The charge is tiny and only 3.3 V pushes it, so you won’t feel it.'],flows:[{kind:'tiny',at:[150,130],label:'tiny',path:['210,160','110,160']}]}],
 currentNote:'Worked out, with pin figures from Espressif’s datasheet. Not measured.',
 code:{text:`const int WIRE = 27;    // the bare wire, on a touch pin
const int LIGHT = 26;   // 220 ohms, then the LED
int rest = 0;           // the count with nobody touching

void setup() {
  pinMode(LIGHT, OUTPUT);
  Serial.begin(115200);
  delay(500);
  long sum = 0;
  for (int i = 0; i < 20; i++) {
    sum += touchRead(WIRE);
    delay(20);
  }
  rest = sum / 20;
}
void loop() {
  int now = touchRead(WIRE);
  digitalWrite(LIGHT, abs(now - rest) > rest / 4);
  Serial.printf("rest %d, now %d\\n", rest, now);
  delay(50);
}`,
  steps:[
   {title:'Load it',from:1,to:3,lines:['In the Arduino IDE, choose Heltec WiFi Kit 32, not V3. Pick the port, then Upload.']},
   {title:'Measure at rest',from:9,to:14,lines:['It takes 20 readings and keeps the average. Your wire and desk change the count, so it measures its own instead of using a fixed number.']},
   {title:'Compare',from:17,to:18,lines:['If the count has moved by more than a quarter, someone is touching it. Up or down both work, as versions of the ESP32 software can differ.']},
   {title:'Watch the numbers',from:19,to:20,lines:['Open Serial Monitor at 115200, then touch the wire.','Light never comes on? Change the 4 to 8. Comes on by itself? Change it to 3.']}]},
 pages:{
  Basics:{steps:[
   {title:'What does it do?',lines:['It’s a small computer. It runs one program that you write: it reads something, decides, and does something about it.','It has Wi-Fi, so a phone can be part of that.']},
   {title:'What goes in and out?',lines:['Its pins do both jobs. A button or sensor puts a voltage on a pin, and your code reads it. Or your code puts a voltage on a pin, and a light comes on.','Some pins can feel a finger too.']},
   {title:'What do people use it for?',lines:['Small things that need Wi-Fi, or a screen of their own. It does an Uno’s job, far faster, with no cable to your computer.']},
   {title:'What should I be careful of?',lines:['Its pins take 3.3 V, never 5 V. Unplug USB before you move a wire.']}],
   picture:i=>({svg:bench.espBasics('Heltec',i)})},
  How:{steps:[
   {title:'What’s inside',lines:['A regulator drops USB’s 5 V to 3.3 V. The chip runs your code at up to 240 MHz, against 16 on an Uno. Its radio does Wi-Fi and Bluetooth.']},
   {title:'Touch: you are a capacitor',lines:['A capacitor is two things that conduct, close together but apart. Metal on a touch pin is one. Your finger is the other.']},
   {title:'Touch: the pin counts',lines:['The chip fills and empties the metal over and over, and counts how often it can in a short time. Your finger gives it more to fill, so the count drops.']}],picture:how},
  Divider:{sliders:bench.espDivider?.sliders,steps:[
   {title:'Why you need it',lines:['Some parts answer with 5 V, which is too much for these pins. Two resistors in a row share it, and the pin sees only the bottom one’s share.']},
   {title:'With 1 kΩ resistors',set:{top:1,low:2},lines:['One on top. Two in a row below make 2 kΩ. The pin gets two thirds of 5 V.']}],
   picture:(i,v)=>bench.espDivider.picture(v)},
  Solder:{steps:[
   {title:'Set it up',lines:['USB unplugged. Strips’ long ends in a breadboard, board on top. If its battery socket touches, don’t force it.','The tip is about 350 °C. Use its holder, let in fresh air, and wash your hands after.']},
   {title:'One at each end first',lines:['Check the board sits flat, then do the rest.']},
   {title:'Each joint',lines:['Hold the iron on the pin and its ring for about 2 seconds. Feed in a little solder. Take the solder away, then the iron. Look for a small shiny cone.']},
   {title:'Mind the ribbon',lines:['The screen’s ribbon covers about 25 to 34. Keep the iron off it.']},
   {title:'Check it',lines:['USB out, meter on beep: each pin against its neighbour, no beep.','USB in, 20 V DC, black on GND: 5V reads a little under 5 V, and 3.3 about 3.3 V. If it gets hot, unplug it.']}],
   picture:i=>({svg:i===3?bench.espPins(map,['25','33','32','35','34']):i===4?bench.espPins(map,['GND','5V','3.3']):joint(i)})}},
 specs:[['Pin voltage','The most to give it','3.3 V'],['Pin current','Normal setting','about 20 mA'],['Wi-Fi','Networks it can join','2.4 GHz only'],['Sending','Short peaks of current','about 240 mA'],['Speed','How fast it runs','up to 240 MHz'],['Screen','Built in','0.96", 128 × 64 dots']]};
})();
