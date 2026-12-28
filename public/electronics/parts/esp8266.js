// The NodeMCU board (ESP8266): a button on a phone lights an LED. The pin map, basics, insides and divider drawn here are used by esp32.js too.
(()=>{
const {bench}=window,{T,frame}=bench;
const KIND={free:['#5ce39a','Free to use'],boot:['#ffd84d','Has a catch'],read:['#b48cff','Measures'],taken:['#8494a2','Leave alone'],five:['#ff6b6b','5 V'],three:['#ff9a3d','3.3 V'],ground:['#b98a5e','Ground']};
/** The whole board with its pins down both sides. `lit` is the names to light; each pin's number is its place in `groups`. */
bench.espPins=({name,left,right,kinds,groups,art,read='Measures'},lit)=>{
 const gap=465/(left.length-1),size=left.length>15?20:22;
 const pin=(n,i,side)=>{
  const y=28+i*gap,on=lit.includes(n),x=side?345:115,[colour]=KIND[Object.keys(kinds).find(k=>kinds[k].includes(n))],g=groups.findIndex(o=>o.includes(n))+1;
  return `<g${g?` data-pin="${g}" style="cursor:pointer"`:''}><rect x="${side?328:18}" y="${y-gap/2}" width="114" height="${gap}" rx="6" fill="${on?'#1d4a70':'#0d141d'}" fill-opacity="${on?1:0}"/><circle cx="${x}" cy="${y}" r="9" fill="${colour}" stroke="${on?'#fff':'#05070d'}" stroke-width="2.5"/>${T(side?x+20:x-20,y+7,n,`text-anchor:${side?'start':'end'};font-weight:700;font-size:${size}px;fill:${on?'#fff':'#dbe7ee'}`)}</g>`;
 };
 const legend=Object.entries(KIND).filter(([k])=>kinds[k]).map(([k,[colour,word]],i)=>`<circle cx="470" cy="${50+i*36}" r="9" fill="${colour}"/>${T(490,56+i*36,k==='read'?read:word,'fill:#dbe7ee;font-size:19px')}`).join('');
 return frame(`${name}. Lit: ${lit.join(', ')||'nothing'}.`,`<rect x="134" y="10" width="192" height="500" rx="12" fill="#1a2430" stroke="#9cb4c6" stroke-width="2.5"/>${art}${left.map((n,i)=>pin(n,i,0)).join('')}${right.map((n,i)=>pin(n,i,1)).join('')}${legend}<rect x="454" y="350" width="200" height="132" rx="9" fill="#2b1218" stroke="#ff6b6b" stroke-width="2"/>${[['3.3 V pins','font-weight:700;font-size:25px;fill:#fff'],['Never put 5 V on','font-size:19px;fill:#ffd5d5'],['a signal pin.','font-size:19px;fill:#ffd5d5']].map(([s,o],i)=>T(554,390+i*32,s,'text-anchor:middle;'+o)).join('')}`);
};
const WIRE='stroke="#b9c6cf" stroke-width="2.5" fill="none" stroke-linejoin="round"';
/** Two resistors sharing 5 V, and what the pin between them sees. */
bench.espDivider={
 sliders:[{id:'top',name:'Top resistor',min:1,max:10,step:1,value:1,show:v=>v+' kΩ'},{id:'low',name:'Bottom resistor',min:1,max:20,step:1,value:2,show:v=>v+' kΩ'}],
 picture({top,low}){
  const v=5*low/(top+low),good=v>=2.5&&v<=3.4,colour=good?'#5ce39a':v>3.4?'#ff6b6b':'#ffd84d',y=n=>450-n*76,big='fill:#eaf6ff;font-weight:700;font-size:22px;',mid='text-anchor:middle;';
  const r=(Y,s)=>`<rect x="137" y="${Y-32}" width="26" height="64" fill="#0d141d" stroke="#8dd4ff" stroke-width="2.5"/>${T(120,Y+7,s,big+'text-anchor:end')}`;
  return {svg:frame(`The pin sees ${v.toFixed(1)} volts.`,`<path d="M150 70V450M150 260H300" ${WIRE}/>${r(165,top+' kΩ')}${r(355,low+' kΩ')}${T(150,54,'5 V signal',big+mid+'fill:#ff8080')}${T(150,482,'Ground',big+mid)}<circle cx="150" cy="260" r="6" fill="#fff"/><circle cx="300" cy="260" r="9" fill="${colour}"/>${T(300,238,'pin',mid+'font-size:20px;fill:#dbe7ee')}${T(300,298,v.toFixed(1)+' V',mid+`font-weight:700;font-size:26px;fill:${colour}`)}
<rect x="440" y="${y(5)}" width="80" height="380" rx="6" fill="#0a1017" stroke="#5d7182" stroke-width="2"/><rect x="442" y="${y(v)}" width="76" height="${v*76-2}" rx="4" fill="${colour}" fill-opacity=".6"/><path d="M425 ${y(3.4)}H535M425 ${y(2.5)}H535" stroke="#5ce39a" stroke-width="2.5" stroke-dasharray="6 5"/>${T(545,y(2.95)+7,'just right','fill:#5ce39a;font-size:19px')}${T(545,y(4.2)+7,'too much','fill:#ff8080;font-size:19px')}${T(545,y(1.2)+7,'too low','fill:#ffd84d;font-size:19px')}${[0,1,2,3,4,5].map(n=>T(420,y(n)+6,n+' V','text-anchor:end')).join('')}${T(480,482,'At the pin',mid)}`),
   says:`5 × ${low} ÷ ${top+low} = ${v.toFixed(1)} V. ${good?'Safe, and it counts as on.':v>3.4?'Too much for a 3.3 V pin.':'Too low: the pin may miss it.'} Current: 5 V ÷ ${(top+low).toLocaleString('en-GB')},000 Ω = ${(5/(top+low)).toFixed(1)} mA.`};
 }};
const map={name:'The NodeMCU from the top, USB at the bottom',
 left:['A0','G','VU','S3','S2','S1','SC','S0','SK','G','3V','EN','RST','G','VIN'],right:['D0','D1','D2','D3','D4','3V','G','D5','D6','D7','D8','RX','TX','G','3V'],
 kinds:{free:['D1','D2','D5','D6','D7'],boot:['D0','D3','D4','D8'],read:['A0'],five:['VU','VIN'],three:['3V'],ground:['G'],taken:['S0','S1','S2','S3','SC','SK','EN','RST','RX','TX']},
 groups:[['D1','D2','D5','D6','D7'],['G'],['VU','VIN'],['3V'],['D0','D3','D4','D8'],['A0'],['S0','S1','S2','S3','SC','SK','EN','RST','RX','TX']],
 art:`<path d="M170 62V30H192V54H214V30H236V54H258V30H280V62" fill="none" stroke="#d5b64f" stroke-width="5"/><rect x="162" y="74" width="136" height="150" rx="6" fill="#c5ced6"/>${T(230,156,'ESP-12N','text-anchor:middle;font-weight:700;font-size:21px;fill:#0b1220')}${T(230,300,'NodeMCU','text-anchor:middle;font-weight:700;font-size:23px;fill:#8dd4ff')}<rect x="180" y="350" width="100" height="44" rx="4" fill="#070b11" stroke="#5d7182"/>${T(230,378,'CH340','text-anchor:middle;fill:#9db2c0')}<rect x="194" y="456" width="72" height="54" rx="5" fill="#b9c4cd"/>${T(230,490,'USB','text-anchor:middle;font-weight:700;font-size:19px;fill:#0b1220')}`};
const pins=[
 {name:'D1, D2, D5, D6, D7',what:'The free pins: use these first. Your code can switch each one between 0 V and 3.3 V, or read whether something else has.',here:'A light through a resistor, a button, or a sensor’s signal.',without:'More than 12 mA from one pin is over its limit. More than 3.3 V into it can kill the chip.'},
 {name:'G: ground',what:'The board’s 0 V. All the G pins are joined.',here:'The 0 V side of everything you attach.',without:'Left off, there’s no way back for the current, so nothing works.'},
 {name:'VU and VIN: 5 V',what:'VU gives out USB’s 5 V. A meter should read about 5 V. VIN is for feeding the board without USB.',here:'VU: the supply pin of a part that needs 5 V.',without:'5 V touching a D pin can kill the chip.'},
 {name:'3V: 3.3 V out',what:'The board makes 3.3 V from USB’s 5 V, and gives you some here. A meter should read about 3.3 V.',here:'The supply pin of a small 3.3 V part.',without:'Joined to G, it shorts the supply. Unplug USB if anything gets hot.'},
 {name:'D0, D3, D4, D8',what:'D3, D4 and D8 are checked as the board starts. D0 works differently inside: fine for a light, not for fast jobs.',here:'Nothing, if you have a free pin left.',without:'The wrong level on D3, D4 or D8 stops it starting.'},
 {name:'A0',what:'The only pin that measures a voltage. The others only see on or off.',here:'A sensor whose voltage goes up and down, such as a light sensor.',without:'0 to 3.3 V only. More can damage it.'},
 {name:'The rest',what:'RX and TX: USB. RST: restart. EN: the chip’s on switch. The S pins: mostly its memory.',here:'Nothing. The board uses these itself.',without:'Wires here can stop it loading code or starting.'}];
const wire=(a,b,colour,id)=>({kind:'wire',id,legs:{a,b},colour}),line=(step,id,...points)=>({kind:'line',step,id,points});
const words=(x,y,s,o='')=>T(x,y,s,'text-anchor:middle;fill:#eaf6ff;font-weight:600;font-size:20px;'+o),dim='font-weight:400;font-size:17px;fill:#9db2c0;';
const arrow=(x,y,to,colour='#ffd257')=>`<path d="M${x} ${y}H${to-12}" stroke="${colour}" stroke-width="5"/><path d="M${to} ${y}l-18 -10v20Z" fill="${colour}"/>`;
const block=(x,y,w,h,on,...s)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="9" fill="${on?'#143049':'#141c27'}" stroke="${on?'#8dd4ff':'#5d7182'}" stroke-width="2.5"/>${s.map((t,i)=>words(x+w/2,y+h/2+7+(i-(s.length-1)/2)*25,t,i?dim:'')).join('')}`;
const lamp=(x,y)=>`<circle cx="${x}" cy="${y}" r="54" fill="#ffd257" opacity=".25"/><circle cx="${x}" cy="${y}" r="34" fill="#ffd257" stroke="#fff3cf" stroke-width="2.5"/>`;
/** What the board does, for someone who has never met one. */
bench.espBasics=(name,step)=>{
 if(step===0)return frame(`A button is pressed. The ${name} reads it, decides, and turns a light on. It also talks to a phone over Wi-Fi.`,`<rect x="290" y="30" width="90" height="120" rx="12" fill="#070b11" stroke="#9cb4c6" stroke-width="3"/>${words(335,98,'phone','font-size:18px')}<path d="M335 158V212" stroke="#8dd4ff" stroke-width="5" stroke-dasharray="3 10" stroke-linecap="round"/>${T(352,192,'Wi-Fi','fill:#8dd4ff;font-size:19px')}
${block(230,220,210,130,1,name,'runs your code')}<rect x="50" y="245" width="84" height="80" rx="9" fill="#2a3441" stroke="#9cb4c6" stroke-width="2.5"/><circle cx="92" cy="285" r="24" fill="#e9b44c"/>${words(92,228,'button')}${arrow(140,285,226)}${arrow(444,285,524)}${lamp(582,285)}${words(582,220,'light')}${[[92,'1 · Reads'],[335,'2 · Decides'],[582,'3 · Acts']].map(([x,s])=>words(x,420,s,'font-size:24px;fill:#8dd4ff')).join('')}`);
 if(step===1)return frame('Pins going in read on or off. Pins going out are switched on or off. On is 3.3 volts and off is 0 volts.',`${block(245,70,180,300,1,name)}${words(110,60,'Goes in','fill:#8dd4ff;font-size:23px')}${words(560,60,'Comes out','fill:#8dd4ff;font-size:23px')}${words(110,120,'a button')}${arrow(40,145,240)}${words(110,215,'a sensor')}${arrow(40,240,240)}${words(560,120,'a light')}${arrow(430,145,630)}${words(560,215,'a signal')}${arrow(430,240,630)}${words(110,310,'Wi-Fi')}${arrow(40,335,240,'#8dd4ff')}${words(560,310,'Wi-Fi')}${arrow(430,335,630,'#8dd4ff')}${words(335,425,'On a pin, 3.3 V means on and 0 V means off','font-size:23px')}${words(335,465,'Some pins can measure in between',dim+'font-size:19px')}`);
 if(step===2){
  const tile=(x,a,b,art)=>`<rect x="${x}" y="95" width="196" height="310" rx="10" fill="#111923" stroke="#304154" stroke-width="2"/>${art}${words(x+98,335,a)}${words(x+98,365,b)}`;
  return frame('Three uses: a room thermometer, a switch on your phone, and a radar that sends its picture over Wi-Fi.',`${tile(22,'Room readings','on a web page',`<rect x="108" y="140" width="24" height="110" rx="12" fill="#0d141d" stroke="#9cb4c6" stroke-width="3"/><rect x="115" y="185" width="10" height="75" fill="#ff6b6b"/><circle cx="120" cy="264" r="22" fill="#ff6b6b" stroke="#9cb4c6" stroke-width="3"/>`)}${tile(237,'A switch','on your phone',`<rect x="290" y="135" width="90" height="150" rx="12" fill="#070b11" stroke="#9cb4c6" stroke-width="3"/><rect x="306" y="190" width="58" height="34" rx="17" fill="#5ce39a"/><circle cx="347" cy="207" r="13" fill="#fff"/>`)}${tile(452,'A small radar','with no cable',`<path d="M475 270A75 75 0 0 1 625 270ZM512 270A38 38 0 0 1 588 270" fill="none" stroke="#5ce39a" stroke-width="3"/><path d="M550 270L600 214" stroke="#5ce39a" stroke-width="4"/><circle cx="522" cy="226" r="6" fill="#ff6b6b"/>`)}`);
 }
 const side=(x,v,ok,a)=>{const colour=ok?'#5ce39a':'#ff6b6b';return `<rect x="${x}" y="90" width="290" height="340" rx="10" fill="#111923" stroke="${colour}" stroke-width="2.5"/>${words(x+145,150,v,`font-size:36px;font-weight:700;fill:${colour}`)}<path d="M${x+145} 172V222" stroke="${colour}" stroke-width="6"/><path d="M${x+145} 240l-13 -22h26Z" fill="${colour}"/>${block(x+65,250,160,70,0,'a pin')}${words(x+145,385,a,`font-size:24px;fill:${colour}`)}`};
 return frame('3.3 volts into a pin is fine. 5 volts into a pin can kill the chip.',side(30,'3.3 V',1,'Fine')+side(350,'5 V',0,'Can kill the chip'));
};
/** What's inside the board. `lit` is the blocks to light. */
bench.espInside=(name,usb,lit)=>{
 const on=(...ids)=>ids.every(i=>lit.includes(i)),go=(d,yes,air)=>`<path d="${d}" fill="none" stroke="${yes?'#ffd257':'#5d7182'}" stroke-width="${yes?4:2.5}" stroke-linejoin="round"${air?' stroke-dasharray="4 8" stroke-linecap="round"':''}/>`,part=(id,x,y,w,h,...s)=>block(x,y,w,h,on(id),...s);
 return frame(`Inside the ${name}: a radio, a chip, a USB chip and a regulator. Lit: ${lit.join(', ')}.`,`<rect x="158" y="40" width="338" height="320" rx="12" fill="#101a24" stroke="#9cb4c6" stroke-width="2.5"/>${words(327,72,name,'fill:#8dd4ff')}
${go('M70 180V245',on('radio'),1)}${go('M122 135H175',on('radio'),1)}${go('M295 135H335',on('radio'))}${go('M235 420V315',on('load'))}${go('M235 338H407V315',on('reg'))}${on('reg')?go('M235 420V338',1):''}${go('M295 280H315V180H335',on('load'))}${go('M407 245V205',on('reg'))}${go('M535 118H480',on('pins'))}${go('M480 180H507V228H535',on('pins'))}
${part('radio',18,105,104,60,'Router')}${part('radio',28,245,84,120,'Phone')}${part('radio',175,100,120,70,'Radio','Wi-Fi')}${part('chip',335,95,145,110,'Chip','your code')}${part('load',175,245,120,70,'USB chip',usb)}${part('reg',335,245,145,70,'Regulator','5 V to 3.3 V')}${block(175,420,120,50,on('load')||on('reg'),'USB')}${part('pins',535,82,118,72,'Pin in','a button')}${part('pins',535,192,118,72,'Pin out','a light')}`);
};
window.circuits.esp8266={tabs:['Basics','Pins','How','Divider','Build','Current','Code','Limits'],unnumbered:true,after:['Current','Where does the current go?'],
 lead:'Runs your code, works pins and joins Wi-Fi.',
 links:[['bench-builds.html#wifi-radar','Project: radar over Wi-Fi →']],
 pins,pinPicture:(c,chosen)=>bench.espPins(map,map.groups[chosen]||[]),
 probe:{tip:'h12',clip:'h6',tag:[200,290],clipTag:[40,290],settings:['1 s','Roll','on'],note:'Worked out, not measured.',screens:[
  {alt:'D1 jumps from 0 to 3.3 volts, then back to 0.',from:0,across:1,trace:t=>t>=2&&t<7?3.3:0,lines:[2,7],notes:[[2.15,6.5,'tap On'],[7.15,6.5,'tap Off'],[4.5,3.7,'3.3 V','middle']]},
  {alt:'On the LED side of the resistor the line only reaches 1.8 volts.',from:0,across:1,trace:t=>t>=2&&t<7?1.8:0,ghost:t=>t>=2&&t<7?3.3:0,notes:[[4.5,3.7,'before: 3.3 V','middle'],[4.5,1.2,'now: 1.8 V','middle'],[7.2,2.4,'1.5 V lost']]}],steps:[
  {title:'Where to attach',answer:'h12 and h6',lines:['USB unplugged. Hook the tip on the 220 Ω’s bare leg at h12, which joins to D1.','Push a short wire into h6, which is 0 V, for the clip. Only ever clip to 0 V: it joins to earth inside the scope.']},
  {title:'Set it up',lines:['Press Roll, so it draws as it happens.']},
  {title:'What you’ll see',answer:'0 or 3.3 V',lines:['Plug in, and tap On. The line jumps to 3.3 V and stays there. Tap Off, and it drops to 0.','There’s nothing in between: a pin is on or off.']},
  {title:'Move the tip to h7',answer:'6.8 mA',lines:['Unplug first, then hook the resistor’s other leg. Now it only reaches about 1.8 V, the LED’s share.','The resistor has the rest: 3.3 − 1.8 = 1.5 V. Then 1.5 V ÷ 220 Ω = 6.8 mA.']}]},
 title:'Light an LED from your phone',columns:14,side:260,beat:1,
 alt:'A NodeMCU beside a breadboard. D1 goes through 220 ohms to a red LED, and the LED goes back to G.',
 kit:[['1','NodeMCU'],['1','USB cable that carries data'],['1','red LED'],['1','220 Ω'],['1','breadboard'],['3','wires']],
 steps:[
  {text:'USB <b>unplugged</b>. Put the NodeMCU beside the breadboard: it’s too wide to plug in. Use wires with a socket on one end to reach its pins.',add:[{kind:'box',id:'MCU',name:'NodeMCU',x:432,y:86,w:200,gap:40,terms:['G','D1']}]},
  {text:'<b>Resistor.</b> 220 Ω from [h12] to [h7]. Either way round.',add:[{kind:'resistor',id:'R1',legs:{a:'h12',b:'h7'},value:'220 Ω'}]},
  {text:'<b>Light.</b> LED long leg in [g7], short leg in [g6].',add:[{kind:'led',id:'LED',legs:{long:'g7',short:'g6'},colour:'#ff5a5a'}]},
  {text:'<b>Way back.</b> [j6] to the top − rail.',add:[wire('j6','-t6','black')]},
  {text:'<b>Ground.</b> NodeMCU G to the same − rail.',add:[wire('MCU.G','-t13','black')]},
  {text:'<b>Signal.</b> NodeMCU D1 to [g12]. Check it isn’t on VU: that’s 5 V.',add:[wire('MCU.D1','g12','yellow','sig')]},
  {text:'Plug in USB and load the sketch from the Code tab. Then open the board’s address on your phone.',add:[]}],
 done:'Tap On and the light comes on.',
 wrong:'Page won’t open? Your phone must be on the same Wi-Fi. Page works but no light? Unplug, then check the LED’s long leg is in g7.',
 size:[670,520],notes:[[160,68,'5 V in from USB',''],[370,145,'0 or 3.3 V',''],[360,450,'0 V','big']],
 schematic:[
  {kind:'box',step:0,id:'MCU',name:'NodeMCU',box:[60,90,200,360],legs:{D1:'260,160',G:'260,420'}},
  {kind:'resistor',step:1,id:'R1',legs:{a:'460,160',b:'460,290'},value:'220 Ω'},
  {kind:'led',step:2,id:'LED',legs:{long:'460,290',short:'460,420'},colour:'#ff5a5a'},
  {kind:'line',step:3,rail:'-',points:['460,420','360,420']},line(4,null,'360,420','260,420'),line(5,'sig','260,160','460,160')],
 currents:[
  {title:'Light on',answer:'about 6.8 mA',light:'on',alt:'Light on. About 6.8 milliamps leaves D1, goes through the resistor and LED, and returns to G.',
   lines:['D1 gives 3.3 V and a red LED keeps about 1.8 V. That leaves 1.5 V across the resistor.','1.5 V ÷ 220 Ω = 0.0068 A, which is 6.8 mA.','One pin’s limit is 12 mA, so this is just over half.'],
   flows:[{kind:'big',at:[360,200],label:'6.8 mA',path:['260,160','460,160','460,420','260,420']}]},
  {title:'Light off',answer:'0 mA',light:'',alt:'Light off. No current flows through the LED.',lines:['D1 is at 0 V, the same as G. With no push, nothing flows.'],flows:[{kind:'none',at:[360,200],label:'0 mA'}]},
  {title:'The chip itself',answer:'about 80 mA',light:'on',alt:'The chip takes about 80 milliamps on average from USB, on its own path.',lines:['It takes about 80 mA on average while it runs, with peaks of about 170 mA while it sends over Wi-Fi.','That comes from USB, not through D1.'],flows:[{kind:'big',at:[160,330],label:'80 mA'}]}],
 currentNote:'Worked out, or from Espressif’s datasheet. Not measured.',
 code:{text:`#include <ESP8266WebServer.h>
ESP8266WebServer web(80);
const char page[] = "<style>button{font-size:8em}</style>"
  "<a href='/on'><button>On</button></a> "
  "<a href='/off'><button>Off</button></a>";
void light(int level) {
  digitalWrite(D1, level);
  web.send(200, "text/html", page);
}
void setup() {
  pinMode(D1, OUTPUT);
  Serial.begin(115200);
  WiFi.mode(WIFI_STA);
  WiFi.begin("your wifi name", "your wifi password");
  while (WiFi.status() != WL_CONNECTED) delay(250);
  Serial.println("\\nhttp://" + WiFi.localIP().toString());
  web.on("/on", [] { light(HIGH); });
  web.on("/off", [] { light(LOW); });
  web.on("/", [] { light(LOW); });
  web.begin(); }
void loop() { web.handleClient(); }`,
  steps:[
   {title:'Put your Wi-Fi in',from:13,to:15,lines:['Use your own name and password, on 2.4 GHz Wi-Fi. Then don’t share the sketch: your password is in it.']},
   {title:'Load it',from:1,to:1,lines:['In the Arduino IDE, choose NodeMCU 1.0 (ESP-12E Module) and the port, then Upload. Not in the list? The radar project shows how to add it.']},
   {title:'Find its address',from:16,to:16,lines:['Open Serial Monitor at 115200 and press RST on the board. Type the address it prints into your phone. Nothing? Check the name and password.']},
   {title:'Two buttons',from:3,to:9,lines:['Each opens an address on the board: /on or /off. The board sets D1, then sends the page back.']},
   {title:'Home Wi-Fi only',from:17,to:21,lines:['The page has no password, so anyone on your Wi-Fi can use it. Never open it to the internet.']}]},
 pages:{
  Basics:{steps:[
   {title:'What does it do?',lines:['It’s a small computer. It runs one program that you write: it reads something, decides, and does something about it.','It has Wi-Fi, so a phone can be part of that.']},
   {title:'What goes in and out?',lines:['Its pins do both jobs. A button or sensor puts a voltage on a pin, and your code reads it. Or your code puts a voltage on a pin, and a light comes on.']},
   {title:'What do people use it for?',lines:['Small things that need Wi-Fi. It does an Uno’s job, but faster and with no cable to your computer.'],link:['bench-builds.html#wifi-radar','Project: radar over Wi-Fi →']},
   {title:'What should I be careful of?',lines:['Its pins take 3.3 V, never 5 V. Unplug USB before you move a wire.']},
   {title:'Is mine working?',lines:['Plug in USB with nothing attached. A new port should appear in the Arduino IDE. If not, try another cable: many only charge.','If the board gets hot, unplug it.']}],
   picture:i=>({svg:i===4?bench.espInside('NodeMCU','CH340',['load']):bench.espBasics('NodeMCU',i)})},
  How:{steps:[
   {title:'Power',lines:['USB brings in 5 V. The regulator drops it to the 3.3 V the chip runs on.']},
   {title:'Load',lines:['Your program comes down the USB cable. A second chip, the CH340, turns USB into signals the main chip can load it from.']},
   {title:'Run',lines:['The chip keeps your program when the power’s off, and runs it each time it starts. Its clock ticks 80 million times a second, against 16 million on an Uno.']},
   {title:'Work the pins',lines:['Your code sets a pin to 3.3 V or 0 V, or reads which of the two something else has put there.']},
   {title:'Talk',lines:['The radio joins your Wi-Fi like a phone does, and your router gives it an address. The gold squiggle on the board is its aerial.']}],
   picture:i=>({svg:bench.espInside('NodeMCU','CH340',[['reg'],['load'],['chip'],['chip','pins'],['radio']][i])})},
  Divider:{sliders:bench.espDivider.sliders,steps:[
   {title:'Why you need it',lines:['Some parts answer with 5 V, which is too much for these pins. Two resistors in a row share it, and the pin sees only the bottom one’s share.']},
   {title:'With 1 kΩ resistors',set:{top:1,low:2},lines:['One on top. Two in a row below make 2 kΩ. The pin gets two thirds of 5 V.'],link:['bench-builds.html#wifi-radar','Used in radar over Wi-Fi →']}],
   picture:(i,v)=>bench.espDivider.picture(v)}},
 specs:[['Pin voltage','What a pin gives, and the most to give it','3.3 V'],['Pin current','The most for one pin','12 mA'],['Wi-Fi','Networks it can join','2.4 GHz only'],['Sending','Short peaks of current','about 170 mA'],['Speed','How fast it runs','80 MHz'],['Bluetooth','','None']]};
})();
