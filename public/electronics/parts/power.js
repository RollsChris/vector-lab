// The breadboard power module: its one-screen page. Shared drawing code is in ../board.js.
// How its parts are joined comes from the published circuit of a near-identical board. The markings are from the photo of ours.
(()=>{
const {draw,symbol,at,xy,text,T,frame}=window.bench,HOT=1;
const n1=v=>String(+v.toFixed(1)),mA=v=>String(+v.toFixed(v<10?1:0))+' mA',watt=v=>v<.1?+(v*1000).toFixed(0)+' mW':v.toFixed(2)+' W';
const RED='#ff6b6b',ORANGE='#ffb45e',GREY='#5d7182',BLUE='#8dd4ff',GREEN='#5fe0a0';
// --- The board on the end of the breadboard. Its value is the two jumpers, top side then bottom: '5', '3.3' or 'off'.
const VOLT={5:'5 V rail',3.3:'3.3 V rail',off:'rail off'};
draw.powerModule=({value='5,3.3'})=>{
 const [top,low]=value.split(','),label=(x,y,s,o='')=>text(x,y,s,'fill:#cfe0ea;font-weight:600;font-size:13px;'+o);
 const jumper=(y,set)=>`<rect x="352" y="${y}" width="28" height="84" rx="4" fill="#0a0f16" stroke="${GREY}" stroke-width="1.5"/>${[12,32,52,72].map(d=>`<circle cx="366" cy="${y+d}" r="4" fill="#d5e2ea"/>`).join('')}${set==='off'?'':`<rect x="355" y="${y+(set==='5'?4:44)}" width="22" height="36" rx="4" fill="#ffd84d" stroke="#05070d" stroke-width="1.5"/>`}${label(348,y+17,'5V','text-anchor:end')}${label(348,y+77,'3.3','text-anchor:end')}`;
 const pins=[318,414].flatMap(x=>[26,50,386,410].map((y,i)=>`<rect x="${x-6}" y="${y-6}" width="12" height="12" rx="2" fill="${i%2?'#6fa8ff':RED}" stroke="#05070d"/>`)).join('');
 const chip=(x,y,s)=>`<rect x="${x}" y="${y}" width="78" height="54" rx="3" fill="#0a0f16" stroke="#9cb4c6" stroke-width="1.5"/>${label(x+39,y+24,s)}${label(x+39,y+42,'regulator','font-size:12px;font-weight:400')}`;
 const tag=(y,set)=>text(228,y,VOLT[set],`fill:${set==='5'?RED:set==='off'?'#9db2c0':ORANGE};font-weight:700;font-size:16px;stroke:#0d141d;stroke-width:6px;paint-order:stroke`);
 return `<path d="M612 60H672" stroke="#3a4b5c" stroke-width="12"/><rect class="lit" x="284" y="8" width="306" height="424" rx="9" fill="#16222f" stroke="${BLUE}" stroke-width="2"/>${pins}${jumper(10,top)}${jumper(346,low)}
<rect x="466" y="26" width="152" height="70" rx="5" fill="#0a0f16" stroke="#9cb4c6" stroke-width="1.5"/>${label(540,57,'jack')}${label(540,76,'7.5 to 9 V in','font-size:12px;font-weight:400')}
<rect x="496" y="112" width="80" height="62" rx="5" fill="#e6edf2"/><circle cx="536" cy="143" r="19" fill="#9cb4c6"/>${label(472,148,'switch')}
${chip(352,190,'5 V')}${chip(352,256,'3.3 V')}<circle cx="512" cy="210" r="8" fill="#dbe7ee"/>${label(526,215,'light','text-anchor:start')}
<rect x="466" y="262" width="136" height="100" rx="4" fill="#9cb4c6" stroke="#d5e2ea"/>${text(534,317,'USB','fill:#05070d;font-weight:700;font-size:15px')}${tag(32,top)}${tag(392,low)}`;
};
// An LED whose brightness is its value: 'lit', 'dim' or 'dark'. With no `now` it waits for the page to switch it on.
const GLOW={lit:1,dim:.5,dark:0},glowing=v=>{const [how,now]=(v||'lit').split(' ');return `fill-opacity="${GLOW[how]}"${now?' style="opacity:.75"':''}`};
draw.powerLed=({legs,colour,value})=>{const a=at(legs.long),b=at(legs.short),x=(a.x+b.x)/2;return draw.led({legs,colour}).replace(/<circle class="glow"[^>]*>/,`<circle class="glow" cx="${x}" cy="${a.y}" r="34" fill="${colour}" opacity="0" ${glowing(value)}/>`)};
symbol.powerLed=o=>{const [x,y]=xy(o.legs.long),[,z]=xy(o.legs.short);return symbol.led(o).replace(/<circle class="glow"[^>]*>/,`<circle class="glow" cx="${x}" cy="${(y+z)/2}" r="36" fill="${o.colour}" opacity="0" ${glowing(o.value)}/>`)};
symbol.powerModule=({value='5,3.3'})=>{
 const side=(y,s,where)=>text(240,y,where,'fill:#9db2c0;font-size:14px')+text(240,y+24,s==='off'?'jumper off':`jumper on ${s==='5'?'5V':'3.3'}`,'fill:#ffd84d;font-weight:600;font-size:16px');
 const [top,low]=value.split(','),term=(y,s)=>text(321,y,s,'text-anchor:end;fill:#eaf6ff;font-weight:600;font-size:15px'),out=s=>s==='off'?'off':s+' V';
 return `<path d="M110 235H150M110 285H150" stroke="#b9c6cf" stroke-width="2.5"/><rect x="16" y="205" width="94" height="110" rx="6" fill="#141c27" stroke="#9cb4c6" stroke-width="2.5"/>${text(63,252,'adapter','fill:#eaf6ff;font-weight:600;font-size:16px')}${text(63,277,'7.5 to 9 V','fill:#9db2c0;font-size:14px')}<rect class="lit" x="150" y="36" width="180" height="448" rx="6" fill="#141c27" stroke="${BLUE}" stroke-width="2.5"/>${text(240,256,'Power','fill:#eaf6ff;font-weight:700;font-size:22px')}${text(240,282,'module','fill:#eaf6ff;font-weight:700;font-size:22px')}${term(65,out(top))}${term(235,'GND')}${term(305,out(low))}${term(465,'GND')}${side(130,top,'top rails')}${side(365,low,'bottom rails')}`;
};
// --- The board's parts, on the photo. `d` is the outline and `at` is where its number goes.
const box=(x,y,w,h)=>`M${x} ${y}h${w}v${h}h${-w}z`;
const pins=[
 {name:'Barrel jack',d:'M458 349H582L613 379V395L592 397V563H477V396L458 395z',at:[534,470],what:'Power from a wall adapter comes in here. The board is printed Vin<12V.',here:'A DC adapter that measures 7.5 to 9 V, with plus in the centre of its plug. Below 6.5 V the 5 V rail sags.',without:'An adapter can read much higher than its label, so measure it first. One labelled 9 V was measured at 14 V.'},
 {name:'Switch and light',d:box(592,391,126,128)+box(774,426,74,53),at:[655,455],what:'Push for on, push again for off. The small light beyond it comes on when the 5 V rail has power.',here:'Nothing. Switch off before you move a jumper or a wire.',without:'The light doesn’t prove the voltages are right. Only a meter does.'},
 {name:'Diode, marked M7',d:box(620,537,99,45),at:[669,559],what:'A one-way valve for current. It uses up about 0.7 V on the way.',here:'Nothing. It’s already between the jack and the regulators, where it blocks an adapter with plus and minus swapped.',without:'It can’t save them from too high a voltage.'},
 {name:'5 V regulator',d:box(760,601,93,119),at:[806,664],what:'Holds the 5 V rail steady. The voltage it doesn’t need turns into heat. Marked AMS1117 5.0.',here:'Nothing. Everything both rails use comes through it, so this is the part that gets hot.',without:'Draw too much and it’s too hot to touch, then it cuts back or shuts down.'},
 {name:'3.3 V regulator',d:box(863,601,94,119),at:[910,664],what:'Makes 3.3 V out of the 5 V rail. Marked AMS1117 3.3.',here:'Nothing. It feeds whichever side has its jumper on 3.3.',without:'Whatever you draw at 3.3 V warms the 5 V regulator too.'},
 {name:'The two jumpers',d:box(415,688,175,47)+box(984,684,167,49),at:[503,712],also:[1067,708],what:'A clip that joins two pins next to each other. Each side has one, and it picks that side’s voltage.',here:'The end marked 5V or the end marked 3.3, to suit what that side will power. On the middle pins, or taken off, that rail is dead.',without:'One clip a side, never two: that joins 5 V to 3.3 V. And 5 V can kill a 3.3 V chip.'},
 {name:'Rail pins',d:box(462,610,75,45)+box(460,743,75,44)+box(1041,602,78,46)+box(1046,736,78,45),at:[499,632],also:[1080,625],what:'These push into the long rails of the breadboard. VCC and + are the same. GND and − are both 0 V.',here:'The + pins go in the red rails and the − pins in the blue ones. Both sides share one 0 V.',without:'Some breadboards print red and blue the other way round. Match + and −, then check with a meter.'},
 {name:'Header block',d:box(647,608,78,149),at:[686,683],what:'Spare pins for jumper wires. Left column: two at 5 V, two at 3.3 V. Right column: four grounds.',here:'Jumper wires to something that isn’t on the breadboard, or a meter probe. The jumpers don’t change these pins.',without:'A clip fitted from left to right here shorts a rail to 0 V.'},
 {name:'USB socket',d:box(863,369,203,204),at:[965,475],what:'In the published circuit it joins straight to the 5 V rail, so it can give 5 V or take it in.',here:'Nothing, until you’ve checked it. We haven’t tested it on our board.',without:'Never plug a computer in here while the jack is powered. Nothing protects it.'},
 {name:'Capacitors, and a fuse?',d:box(770,482,82,99)+box(749,727,182,25)+box(735,486,28,55),at:[811,529],what:'Capacitors store a little charge to steady the rails. The silver one is 10 µF, 25 V.',here:'Nothing. The small part beside the silver one looks like a fuse that resets itself. The photo can’t show what it protects.',without:'Don’t count on that fuse. The board has no current limit you can set.'}];
const pinPicture=(c,chosen)=>`<svg viewBox="402 338 762 490" role="img" aria-label="Photo of the power module from above, jack at the top left. ${pins.map((p,i)=>`${i+1} ${p.name}`).join(', ')}."><rect x="402" y="338" width="762" height="490" rx="10" fill="#0d141d"/><svg x="402" y="338" width="762" height="490" viewBox="402 338 762 490"><image href="elegoo-power-mb-v2.jpg" x="212" y="296" width="1166" height="596" preserveAspectRatio="none"/></svg>${pins.map((p,i)=>{const on=i===chosen;return `<g data-pin="${i+1}" style="cursor:pointer"><path d="${p.d}" fill="${BLUE}" fill-opacity="${on?.22:0}" stroke="${on?'#fff':BLUE}" stroke-opacity="${on?1:.55}" stroke-width="${on?5:2}"/>${[p.at,p.also].filter(Boolean).map(([x,y])=>`<circle cx="${x}" cy="${y}" r="18" fill="${on?'#49ace9':'#05070d'}" stroke="${BLUE}" stroke-width="2"/>${text(x,y+8,i+1,`fill:${on?'#010107':BLUE};font-weight:700;font-size:22px`)}`).join('')}</g>`}).join('')}</svg>`;
// --- What it's for, in pictures.
const photo=(x,y,w)=>`<svg x="${x}" y="${y}" width="${w}" height="${w*490/762}" viewBox="402 338 762 490"><image href="elegoo-power-mb-v2.jpg" x="212" y="296" width="1166" height="596" preserveAspectRatio="none"/></svg>`;
const say=(x,y,s,colour='#eaf6ff',size=19)=>text(x,y,s,`fill:${colour};font-weight:600;font-size:${size}px`),arrow=(x,y,z,colour)=>`<path d="M${x} ${y}V${z-12}" stroke="${colour}" stroke-width="5"/><path d="M${x} ${z}l-11 -16h22z" fill="${colour}"/>`;
const strip=(x,y,w,colour,label)=>`<rect x="${x}" y="${y}" width="${w}" height="34" rx="5" fill="#0a0f16" stroke="${colour}" stroke-width="3"/>${Array.from({length:Math.floor((w-16)/24)},(_,i)=>`<rect x="${x+12+i*24}" y="${y+13}" width="8" height="8" rx="1.5" fill="${colour}" opacity=".6"/>`).join('')}${label?say(x+w/2,y-10,label,colour,20):''}`;
const thing=(x,y,name,colour)=>`<path d="M${x+85} ${y-26}V${y}" stroke="${colour}" stroke-width="4"/><rect x="${x}" y="${y}" width="170" height="50" rx="7" fill="#141c27" stroke="#9cb4c6" stroke-width="2"/>${say(x+85,y+31,name,'#eaf6ff',18)}`;
const PICTURES=[
 ()=>frame('A wall adapter feeds the power module, which gives 5 volts to one strip of the breadboard and 3.3 volts to another.',`<rect x="24" y="88" width="130" height="92" rx="9" fill="#141c27" stroke="#9cb4c6" stroke-width="2.5"/>${say(89,128,'wall plug')}${say(89,155,'7.5 to 9 V','#9db2c0',17)}<path d="M154 134H206" stroke="#d5e2ea" stroke-width="5"/><path d="M222 134l-18 -11v22z" fill="#d5e2ea"/>${photo(226,36,300)}${say(598,128,'power')}${say(598,152,'module')}${arrow(270,232,300,RED)}${arrow(480,232,300,ORANGE)}${strip(40,346,280,RED,'steady 5 V')}${strip(350,346,280,ORANGE,'steady 3.3 V')}${say(335,430,'Power, all the way along the breadboard')}${T(335,460,'one plug in, two voltages out','text-anchor:middle;font-size:18px')}`),
 ()=>frame('Rails are long strips along the breadboard. On this one the strips stop halfway, so the far half is dead until two short wires bridge the gap.',`${strip(40,96,280,RED,'+ rail: 5 V')}${strip(40,170,280,'#6fa8ff')}${say(180,228,'− rail: 0 V','#6fa8ff',20)}${strip(350,96,280,GREY,'dead')}${strip(350,170,280,GREY)}${say(335,58,'break','#fff')}<path d="M335 66V216" stroke="#fff" stroke-width="2" stroke-dasharray="5 6"/>
${strip(40,340,280,RED,'+ rail: 5 V')}${strip(40,414,280,'#6fa8ff')}${strip(350,340,280,RED,'5 V again')}${strip(350,414,280,'#6fa8ff')}<path d="M304 357Q335 318 366 357" stroke="${RED}" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M304 431Q335 470 366 431" stroke="#dbe7ee" stroke-width="6" fill="none" stroke-linecap="round"/>${say(335,492,'two short wires bridge the gap','#fff')}`),
 ()=>frame('Logic chips, a 555 timer and a small amplifier run from the 5 volt rail. Wi-Fi chips and many sensors run from the 3.3 volt rail.',`${strip(40,86,590,RED,'5 V rail')}${thing(50,146,'logic chips',RED)}${thing(250,146,'555 timer',RED)}${thing(450,146,'small amplifier',RED)}${strip(40,316,590,ORANGE,'3.3 V rail')}${thing(140,376,'Wi-Fi chips',ORANGE)}${thing(360,376,'many sensors',ORANGE)}${say(335,474,'Both kinds on one breadboard, from one plug')}`),
 ()=>frame('An adapter labelled 9 volts, with a meter on it reading 14 volts. The board allows less than 12.',`<rect x="60" y="130" width="190" height="150" rx="11" fill="#141c27" stroke="#9cb4c6" stroke-width="2.5"/>${say(155,185,'adapter')}<rect x="95" y="206" width="120" height="44" rx="4" fill="#dbe7ee"/>${say(155,235,'label: 9 V','#05070d',18)}<path d="M250 180H400M250 230H400" stroke="${RED}" stroke-width="4"/><path d="M250 230H400" stroke="#0d141d" stroke-width="5"/><path d="M250 230H400" stroke="#7f93a5" stroke-width="4"/><rect x="400" y="110" width="200" height="190" rx="13" fill="#2b2410" stroke="#ffd257" stroke-width="3"/><rect x="420" y="134" width="160" height="76" rx="5" fill="#c9d6bd"/>${say(500,188,'14 V','#0a0f16',42)}${say(500,254,'meter','#ffd257')}${say(335,376,'The board is printed Vin<12V'.replace('<','&lt;'),'#ff9c9c',22)}${say(335,412,'This one would be too much','#ff9c9c',22)}${T(335,460,'A real reading, with nothing else connected','text-anchor:middle;font-size:18px')}`)];
// --- What's inside: the adapter's voltage steps down through three parts.
const how=(step,{hv})=>{
 const after=hv-.7,on=n=>n===step+1,part=(x,y,w,h,name,sub,hot)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="${hot?'#143049':'#141c27'}" stroke="${hot?'#fff':'#9cb4c6'}" stroke-width="${hot?3.5:2}"/>${text(x+w/2,y+h/2-3,name,'fill:#eaf6ff;font-weight:700;font-size:18px')}${text(x+w/2,y+h/2+19,sub,'fill:#9db2c0;font-size:15px')}`;
 const v=(x,y,s,colour)=>text(x,y,s,`fill:${colour};font-weight:700;font-size:20px`),L=(d,colour,w=3)=>`<path d="${d}" fill="none" stroke="${colour}" stroke-width="${w}" stroke-linejoin="round"/>`;
 const jumper=(x,hot)=>part(x,330,130,62,'jumper',x<300?'on 5V':'on 3.3',hot);
 return {svg:frame(`From a ${hv} volt adapter, the diode leaves ${n1(after)} volts, the first regulator makes 5 volts and the second makes 3.3 volts. A jumper on each side picks one for its rail.`,
 `${L('M120 80H195M305 80H395','#b9c6cf')}${L('M470 115V180',RED)}${L('M80 180H600',RED,4)}${L('M470 180V215',RED)}${L('M470 277V300H165',ORANGE,4)}
${L('M105 180V330',RED)}${L('M165 300V330',ORANGE)}${L('M600 180V330',RED)}${L('M470 300H530V330',ORANGE,4)}${L('M135 392V440',RED)}${L('M565 392V440',ORANGE)}
${part(20,49,100,62,'Adapter',n1(hv)+' V',false)}${part(195,49,110,62,'Diode','uses 0.7 V',on(1))}${part(395,45,150,70,'5 V regulator',`uses ${n1(after-5)} V`,on(2))}${part(395,215,150,62,'3.3 V regulator','uses 1.7 V',on(3))}
${v(350,68,n1(after)+' V','#dbe7ee')}${v(270,168,'5 V, everywhere on this line',RED)}${v(290,290,'3.3 V',ORANGE)}${jumper(70,on(4))}${jumper(500,on(4))}
<rect x="40" y="440" width="190" height="46" rx="6" fill="#2a1518" stroke="${RED}" stroke-width="2"/>${v(135,470,'one side, 5 V','#ff9c9c')}<rect x="455" y="440" width="200" height="46" rx="6" fill="#2a2012" stroke="${ORANGE}" stroke-width="2"/>${v(555,470,'other side, 3.3 V',ORANGE)}${T(335,360,'0 V is one shared','text-anchor:middle')}${T(335,382,'piece of metal','text-anchor:middle')}`),
 says:hv<6.5?'Too low. The 5 V rail sags.':hv>12?'Over the 12 V printed on the board. Don’t use this one.':`${n1(hv)} − 0.7 for the diode − ${n1(after-5)} for the regulator = 5 V.`};
};
// --- Every current. A red LED keeps about 1.8 V, so the 1 kΩ gets the rest.
const TOP=['330,60','520,60','520,240','330,240'],LOW=['330,300','520,300','520,470','330,470'];
const flow=(path,y,i)=>i?{kind:'big',path,at:[425,y],label:mA(i)}:{kind:'none',at:[425,y],label:'0 mA'};
const STATES=[{jump:'5,3.3',leds:['lit','dim'],mA:[3.2,1.5]},{jump:'5,5',leds:['lit','lit'],mA:[3.2,3.2]},{jump:'5,off',leds:['lit','dark'],mA:[3.2,0]},{jump:'5,3.3',leds:['dark','dark'],mA:[0,0]}];
const state=(jump,a,b)=>({M:jump,LED1:a+' now',LED2:b+' now'});
// --- The heat sums. The adapter's extra voltage, times the current, is heat.
const heat=(v,five,three=0)=>(v-5)*five/1000+(v-3.3)*three/1000,most=(v,rail)=>Math.min(700,1000*HOT/(v-rail));
const vin=(id,value=9)=>({id,name:'Adapter, measured',min:6.5,max:14,step:.5,value,show:v=>n1(v)+' V'});
const current=(id,name,value,max=700)=>({id,name,min:0,max,step:10,value,show:v=>v+' mA'});
const verdict=(v,w)=>v>12?'Over the 12 V printed on the board. Don’t use it.':w<=.5?'Barely warm.':w<=HOT+1e-9?'Warm to hot.':'Too hot.';
const chart=(v,rail,i,mark)=>{
 const X=a=>70+a*.8,Y=w=>430-w*175,end=Math.min(700,2.1/(v-rail)*1000),m=most(v,rail),w=(v-rail)*i/1000,off=w>2.1;
 let g='';
 for(const w of [0,.5,1,1.5,2])g+=`<path d="M70 ${Y(w)}H630" stroke="#223040" stroke-width="1.5"/>${T(60,Y(w)+5,w+' W','text-anchor:end')}`;
 for(let a=0;a<=700;a+=100)g+=T(X(a),456,a,'text-anchor:middle');
 return frame(`Heat against current with a ${v} volt adapter on the ${rail} volt rail. It reaches 1 watt at ${Math.round(m)} milliamps.`,
 `<rect x="70" y="60" width="560" height="${Y(1)-60}" fill="${RED}" opacity=".09"/>${g}<path d="M70 ${Y(1)}H630" stroke="${RED}" stroke-width="2" stroke-dasharray="7 6"/>${T(626,84,'too hot to touch','text-anchor:end;fill:#ff9c9c;font-weight:600')}${T(82,42,`Heat in the board, ${n1(v)} V adapter, ${rail} V rail`,'fill:#dbe7ee;font-weight:600')}<path d="M70 430L${X(end)} ${Y((v-rail)*end/1000)}" stroke="#ffd257" stroke-width="4"/>${mark?`<path d="M${X(m)} ${Y((v-rail)*m/1000)}V430" stroke="#fff" stroke-width="2" stroke-dasharray="4 5"/><circle cx="${X(m)}" cy="${Y((v-rail)*m/1000)}" r="8" fill="#fff"/>${T(X(m)+(m>520?-14:14),Y(.22),`${Math.round(m)} mA`,`text-anchor:${m>520?'end':'start'};fill:#fff;font-weight:700;font-size:22px;paint-order:stroke;stroke:#0d141d;stroke-width:6px`)}`:`<circle cx="${X(i)}" cy="${off?66:Y(w)}" r="8" fill="#fff"/>${T(X(i)+(i>480?-14:14),off?128:Y(w)+26,off?watt(w)+', off the top':watt(w),`text-anchor:${i>480?'end':'start'};fill:#fff;font-weight:700;font-size:20px;paint-order:stroke;stroke:#0d141d;stroke-width:6px`)}`}${T(350,490,'Current you draw, in mA','text-anchor:middle;fill:#dbe7ee')}`);
};
const bothRails=(v,a,b)=>{
 const wa=heat(v,a),wb=heat(v,0,b),Y=w=>430-Math.min(w,2.1)*175,bar=(x,from,to,colour)=>`<rect x="${x}" y="${Y(to)}" width="110" height="${Math.max(0,Y(from)-Y(to))}" fill="${colour}"/>`,lab=(x,s,w)=>T(x,458,s,'text-anchor:middle;fill:#dbe7ee')+T(x,482,watt(w),'text-anchor:middle;fill:#fff;font-weight:700;font-size:18px');
 return frame(`The 5 volt rail makes ${watt(wa)} of heat and the 3.3 volt rail ${watt(wb)}, ${watt(wa+wb)} together.`,`${[0,.5,1,1.5,2].map(w=>`<path d="M70 ${Y(w)}H630" stroke="#223040" stroke-width="1.5"/>${T(60,Y(w)+5,w+' W','text-anchor:end')}`).join('')}${bar(110,0,wa,'#c94f55')}${bar(290,0,wb,'#d18a3a')}${bar(470,0,wa,'#c94f55')}${bar(470,wa,wa+wb,'#d18a3a')}<path d="M70 ${Y(1)}H630" stroke="${RED}" stroke-width="2" stroke-dasharray="7 6"/>${T(626,48,wa+wb>2.1?'goes off the top':'','text-anchor:end;fill:#ff9c9c')}${T(82,48,'above the dashed line: too hot','fill:#ff9c9c;font-weight:600')}${lab(165,'5 V rail',wa)}${lab(345,'3.3 V rail',wb)}${lab(525,'Together',wa+wb)}`);
};
const OHM=[47,100,150,220,330,470,1000],KEEPS=[0,1.8,3],load=({lv,lr,lo,ll})=>{
 const rail=lr?5:3.3,R=OHM[lo],led=KEEPS[ll],i=(rail-led)/R,rows=[['Diode',.7,GREY],[lr?'5 V regulator':'Both regulators',lv-rail-.7,'#c94f55'],[R+' Ω resistor',rail-led,'#2f6f9e'],...(led?[['LED',led,'#8a63d8']]:[])];
 let y=66;const tall=370/lv,inR=(rail-led)*i,board=(lv-rail)*i;
 return {svg:frame(`${lv} volts shared out round the loop, with ${mA(i*1000)} through every part.`,`${T(150,48,`Adapter, ${n1(lv)} V`,'text-anchor:middle;fill:#dbe7ee;font-weight:600')}${rows.map(([name,v,colour])=>{const h=v*tall,m=y+h/2,s=`<rect x="80" y="${y}" width="140" height="${h}" fill="${colour}" stroke="#0d141d" stroke-width="2"/><path d="M220 ${m}H242" stroke="${GREY}" stroke-width="1.5"/>${T(250,m+6,name,'fill:#edf7ff;font-weight:600;font-size:18px')}${T(480,m+6,n1(v)+' V','text-anchor:end;font-size:18px')}${T(610,m+6,watt(v*i),'text-anchor:end;fill:#ffd257;font-weight:600;font-size:18px')}`;y+=h;return s}).join('')}${T(480,48,'voltage it keeps','text-anchor:end')}${T(610,48,led?'power':'heat','text-anchor:end')}${T(335,482,`${mA(i*1000)} goes through all of them`,'text-anchor:middle;fill:#fff;font-weight:700;font-size:20px')}`),
  says:lv>12?verdict(lv,0):`${led?`(${rail} − ${led})`:rail} ÷ ${R} = ${mA(i*1000)}. The board makes ${watt(board)}. ${led&&i>.02?'Over 20 mA is too much for most small LEDs.':inR>.25?'A ¼ W resistor would burn.':inR>.125?'A ¼ W resistor would run hot.':'Fine for a ¼ W resistor.'}`};
};
// --- What it can run. `most` is the rail's limit at 9 V in.
const RUNS=[['Powered speaker',30,70,250],['Three white LEDs',35,35,250],['ESP-12N Wi-Fi',80,80,175],['One MG90S servo',250,700,250],['Two servos, a Pi…',900,900,250]];
const runs=step=>({svg:frame('How much each thing takes, against the most the board should give from a 9 volt adapter.',`${T(30,42,'Current each one takes, in mA','fill:#dbe7ee;font-weight:600')}${T(640,42,'white line: the most, at 9 V in','text-anchor:end')}${RUNS.map(([name,usual,peak,limit],i)=>{const y=66+i*86,X=a=>30+Math.min(a,760)*.8,on=i===step,colour=i===4?RED:i===3?ORANGE:GREEN;return `<g opacity="${on?1:.5}">${T(30,y+18,name,`fill:${on?'#fff':'#dbe7ee'};font-weight:600;font-size:18px`)}<rect x="30" y="${y+28}" width="610" height="26" rx="4" fill="#141c27"/><rect x="30" y="${y+28}" width="${X(peak)-30}" height="26" rx="4" fill="${colour}" opacity=".35"/><rect x="30" y="${y+28}" width="${X(usual)-30}" height="26" rx="4" fill="${colour}"/><path d="M${X(limit)} ${y+22}v38" stroke="#fff" stroke-width="3"/>${T(640,y+18,['30, peaks 70','35','80, bigger bursts','120 to 250, jammed 700','far too much'][i],'text-anchor:end;font-size:17px')}</g>`}).join('')}`)});
// --- The powered speaker. Each block opens its own build.
const CHAIN=[['Power module','5 V and 0 V',null],['Amplifier','about 28 mA','speaker-amplifier.html'],['Tone control','shares the preamp’s chip','tone-control.html'],['Preamp','0.3 mA for both','op-amp-preamp.html'],['Buffer','0.8 mA','transistor-buffer.html'],['Volume','sound comes in','volume-control.html']];
const LIT=[[0,1,2,3,4,5],[1,2,3,4,5],[0],[0,1],[1],[0,1]];
const speaker=step=>({svg:frame('Along the breadboard: power module, amplifier, tone control, preamp, buffer, volume control. Power runs one way and sound the other.',
 `<path d="M40 74H620" stroke="${RED}" stroke-width="4"/><path d="M620 74l-14 -9v18z" fill="${RED}"/>${T(330,54,'5 V power, away from the module','text-anchor:middle;fill:#ff9c9c;font-weight:600')}<path d="M630 446H50" stroke="${BLUE}" stroke-width="4"/><path d="M50 446l14 -9v18z" fill="${BLUE}"/>${T(330,482,'sound, back towards it','text-anchor:middle;fill:#8dd4ff;font-weight:600')}${CHAIN.map(([name,sub,to],i)=>{const x=24+i%3*212,y=i<3?104:286,on=LIT[step].includes(i),s=`<rect x="${x}" y="${y}" width="198" height="112" rx="8" fill="${on?'#143049':'#141c27'}" stroke="${on?BLUE:GREY}" stroke-width="2.5"/>${text(x+99,y+36,`${i+1} · ${name}`,'fill:#eaf6ff;font-weight:700;font-size:19px')}${text(x+99,y+62,sub,'fill:#9db2c0;font-size:16px')}${to?text(x+99,y+92,'open its build →','fill:#49ace9;font-size:15px'):''}`;return to?`<a href="${to}">${s}</a>`:s}).join('')}${T(335,258,'They sit in this order along the breadboard','text-anchor:middle')}`)});

const wire=(a,b)=>({kind:'wire',legs:{a,b},colour:'black'}),line=(step,...points)=>({kind:'line',step,points}),ohm=(id,a,b)=>({kind:'resistor',id,legs:{a,b},value:'1 kΩ'}),red='#ff5a5a',led=(id,long,short,value)=>({kind:'powerLed',id,legs:{long,short},colour:red,value});
const c=window.circuits.power={
 tabs:['Basics','Pins','How','Heat','Runs','Build','Current','Change','Project'],after:['Current','See where the current goes'],
 lead:'Gives a breadboard steady 5 V and 3.3 V.',
 pins,pinPicture,unnumbered:true,
 probe:{tip:'+t3',clip:'-t8',tag:[140,200],clipTag:[186,115],settings:['5 ms','Trigger','Auto'],note:'What it should read, not a measurement.',screens:[
  {alt:'A flat line at 5 volts.',from:0,across:5,unit:'ms',trace:()=>5,notes:[[25,5.4,'flat, 4.9 to 5.1 V','middle']]},
  {alt:'A flat line at 3.3 volts.',from:0,across:5,unit:'ms',trace:()=>3.3,notes:[[25,3.7,'flat, 3.2 to 3.4 V','middle']]}],steps:[
  {title:'Where to attach',answer:'the two top rails',lines:['Switch off. Hook the tip on the top 1 kΩ’s bare leg, where it goes into the + rail.','Put the clip on a short wire in the − rail. Only ever clip to 0 V: it joins to earth inside the scope.']},
  {title:'Set it up',lines:['Auto draws a line even when nothing is changing.']},
  {title:'What you’ll see',answer:'5 V',lines:['Switch on. A flat line at 5 V. Flat is good: a supply should hold still.','To hunt for ripple, set coupling to AC and go down to 20 mV a square. Any fuzz you see is riding on the 5 V.']},
  {title:'Now the bottom rail',answer:'3.3 V',lines:['Switch off, and move the tip to the bottom 1 kΩ’s leg at the + rail. Leave the clip where it is: both − rails are 0 V.','Switch on, and the line sits lower, at 3.3 V.']}]},
 title:'Light both rails',columns:16,side:230,light:'on',
 alt:'A power module on the end of a breadboard. One red LED with a 1 kilohm resistor on the 5 volt rail and one on the 3.3 volt rail.',
 kit:[['1','power module'],['1','DC adapter'],['2','red LED'],['2','1 kΩ'],['2','wires'],['1','breadboard'],['1','bench supply'],['1','multimeter']],
 steps:[
  {text:'<b>Measure the adapter</b> first: it can read much higher than its label. Red probe inside the plug, black on the outside, tips never touching. You want 7.5 to 9 V, with no minus sign.',add:[]},
  {text:'<b>Top light.</b> 1 kΩ from the top + rail to [i3]. LED long leg [g3], short leg [g4]. Wire [j4] to the top − rail.',add:[ohm('R1','+t3','i3'),led('LED1','g3','g4','lit'),wire('j4','-t4')]},
  {text:'<b>Bottom light.</b> 1 kΩ from the bottom + rail to [b3]. LED long leg [d3], short leg [d4]. Wire [a4] to the bottom − rail.',add:[ohm('R2','+b3','b3'),led('LED2','d3','d4','dim'),wire('a4','-b4')]},
  {text:'<b>Bench supply first.</b> The module has no current limit you can set. Set 5.0 V, 20 mA. Try the top rails, then the bottom. Each LED should light. Then disconnect the supply.',add:[]},
  {text:'<b>Jumpers.</b> Adapter unplugged. On the jack’s side, the clip goes on the end marked [5V]. On the other side, the end marked [3.3].',add:[]},
  {text:'<b>Fit the module</b> on the end, its 5 V side on the top rails. Match + to red and − to blue.',add:[{kind:'powerModule',id:'M',legs:{'5V':'+t16',GND:'-t16','3.3V':'+b16',GND2:'-b16'}}]},
  {text:'Plug the adapter in and switch <b>on</b>. Meter on DC volts, black on a − rail. Red on the top + should read 4.9 to 5.1 V, and on the bottom + 3.2 to 3.4 V.',add:[]}],
 done:'Both light. The bottom one is dimmer.',
 wrong:'Dark? Switch off. Check that LED’s long leg, then that side’s jumper. Module’s own light out or dim? Unplug it: there may be a short.',
 links:[['5-v-supply.html','Build your own 5 V supply →'],['https://alessandra-flammini.unibs.it/EG_FED/EG_AA2324/FE/Laboratorio/Datasheet%20componenti/alimentatore%20per%20breadboard%20mb102-ps.pdf','The published circuit of a near twin →']],
 size:[670,520],notes:[],
 schematic:[
  {kind:'line',step:0,rail:'+',points:['330,60','520,60']},{kind:'line',step:0,rail:'-',points:['330,240','520,240']},
  {...ohm('R1','520,60','520,150'),step:1},{...led('LED1','520,150','520,240','lit'),step:1},
  line(0,'330,300','520,300'),line(2,'520,470','330,470'),{...ohm('R2','520,300','520,385'),step:2},{...led('LED2','520,385','520,470','dim'),step:2},
  {kind:'powerModule',step:5,id:'M',legs:{'5V':'330,60',GND:'330,240','3.3V':'330,300',GND2:'330,470'}}],
 change:[
  {do:'Move the bottom jumper from 3.3 to 5V',see:'The bottom LED gets as bright as the top one. Its rail is now 5 V.',values:state('5,5','lit','lit'),glow:['M','LED2']},
  {do:'Move the top jumper from 5V to 3.3',see:'Both are dim. Both rails are now 3.3 V.',values:state('3.3,3.3','dim','dim'),glow:['M','LED1']},
  {do:'Take the bottom jumper off',see:'The bottom LED goes out and the top one carries on. That rail is off.',values:state('5,off','lit','dark'),glow:['M','LED2']},
  {do:'Put both back. Red probe on the top +, black on the bottom +',see:'About 1.7 V. Both rails start from the same 0 V, so you see the gap: 5 − 3.3.',values:state('5,3.3','lit','dim'),glow:['M']}],
 pages:{
  Basics:{
   steps:[
    {title:'What does it do?',lines:['It turns the power from one wall plug into steady 5 V and 3.3 V, and feeds them along a breadboard.']},
    {title:'What’s a rail?',lines:['A long metal strip held at one voltage. Plug in anywhere along it. What each part takes adds up.','Long breadboards often have a break halfway along the rails. If the far half is dead, look there first.']},
    {title:'What’s it for?',lines:['Running small projects from a wall plug, with no bench supply. And using 5 V and 3.3 V parts side by side.']},
    {title:'Be careful of one thing',lines:['Measure the adapter first. It can read much higher than its label, and too much voltage can ruin the board.']}],
   picture:step=>({svg:PICTURES[step]()})},
  How:{
   sliders:[{id:'hv',name:'Adapter',min:6,max:14,step:.5,value:9,show:v=>n1(v)+' V'}],
   steps:[
    {title:'The diode',lines:['Lets current through one way only, so an adapter with plus and minus swapped is blocked.']},
    {title:'The 5 V regulator',lines:['Lets through just enough to hold 5 V. The extra voltage becomes heat.']},
    {title:'The 3.3 V regulator',lines:['Does the same, fed from the 5 V rail. That’s how a near twin is wired. Ours isn’t checked.']},
    {title:'The jumpers',lines:['Each one joins its rail to 5 V, to 3.3 V, or to nothing.']}],
   picture:how},
  Current:{
   steps:[
    {title:'As you built it',answer:'4.7 mA',lines:['A red LED keeps about 1.8 V. The 1 kΩ gets the rest.','Top: (5 − 1.8) ÷ 1,000 = 3.2 mA. Bottom: (3.3 − 1.8) ÷ 1,000 = 1.5 mA.']},
    {title:'Bottom jumper on 5V',answer:'6.4 mA',lines:['Now both have 3.2 V to push through 1 kΩ: 3.2 mA each.']},
    {title:'Bottom jumper off',answer:'3.2 mA',lines:['That rail isn’t joined to anything, so nothing flows there.']},
    {title:'Switched off',answer:'0 mA',lines:['The switch cuts the input, so both rails are dead.']}],
   picture(step){
    const s=STATES[step];
    return {svg:window.schematic({...c,alt:`${mA(s.mA[0])} through the top LED and ${mA(s.mA[1])} through the bottom one.`},{glow:[],bare:true,values:state(s.jump,...s.leds),flows:[flow(TOP,155,s.mA[0]),flow(LOW,390,s.mA[1])]}),says:'Worked out, not measured. The module’s own light and chips take some too.'};
   }},
  Heat:{
   sliders:[vin('v'),current('i','Current you draw',250)],
   steps:[
    {title:'How hot?',set:{v:9,i:250},lines:['Heat = (adapter − 5 V) × current. Keep it under about 1 W.']},
    {title:'The most you can draw',set:{v:9,mr:1},sliders:[{id:'mr',name:'Rail',min:0,max:1,step:1,value:1,show:n=>n?'5 V':'3.3 V'},vin('v')],lines:['1 W ÷ (adapter − 5 V). 9 V in gives 250 mA in total, 7.5 V gives 400 mA. From the 3.3 V rail it’s less.']},
    {title:'Both at once',set:{v:9},sliders:[vin('v'),current('a','From 5 V',150,400),current('b','From 3.3 V',50,300)],lines:['Work out each rail’s heat and add them.']},
    {title:'Any resistor or LED',sliders:[{id:'lr',name:'Rail',min:0,max:1,step:1,value:1,show:n=>n?'5 V':'3.3 V'},vin('lv'),{id:'lo',name:'Resistor',min:0,max:6,step:1,value:3,show:n=>OHM[n]>=1000?'1 kΩ':OHM[n]+' Ω'},{id:'ll',name:'LED',min:0,max:2,step:1,value:0,show:n=>['none','red, 1.8 V','white, 3 V'][n]}],lines:['Current first, then the heat in each part.']}],
   picture(step,g){
    const {v,i,a,b,mr}=g;
    if(step===3)return load(g);
    if(step===2){const w=heat(v,a,b);return {svg:bothRails(v,a,b),says:`${n1(v-5)} × ${a/1000} + ${n1(v-3.3)} × ${b/1000} = ${w.toFixed(2)} W. ${verdict(v,w)}`}}
    if(step===0){const w=heat(v,i);return {svg:chart(v,5,i),says:`(${n1(v)} − 5) × ${i/1000} A = ${w.toFixed(2)} W. ${verdict(v,w)}`}}
    const rail=mr?5:3.3,m=most(v,rail);
    return {svg:chart(v,rail,m,true),says:v>12?verdict(v,0):`1 ÷ (${n1(v)} − ${rail}) = ${(1/(v-rail)).toFixed(3)} A, so about ${Math.round(m)} mA.`};
   }},
  Runs:{
   steps:[
    {title:'A small powered speaker',answer:'yes',lines:['On the 5 V rail. The Project tab shows how.']},
    {title:'Three white LEDs',answer:'yes',lines:['On the 5 V rail, with a 150 Ω resistor for each.']},
    {title:'ESP-12N Wi-Fi chip',answer:'yes',lines:['On the 3.3 V rail, never 5 V. Put 470 µF right beside it for the bursts.']},
    {title:'One MG90S servo',answer:'for tests',lines:['Red to 5 V, brown to 0 V, orange to an Uno pin. Join the two 0 Vs, never the two 5 Vs. If it jams, switch off.']},
    {title:'Two servos, a Pi 3, a phone',answer:'no',lines:['Nor an LED strip. Give each its own supply.']}],
   picture:runs},
  Project:{
   steps:[
    {title:'One plug for the speaker',lines:['The module replaces the bench supply and the L7805CV. About 30 mA, so (9 − 5) × 0.03 = 0.12 W.']},
    {title:'Prove each build',lines:['On the bench supply at 5 V. Limits: buffer 30 mA, preamp and tone 40 mA, amplifier 100 mA. Then take it and the L7805CV away.']},
    {title:'Set the module',lines:['Adapter: a true 9 V, 500 mA or more. Both jumpers on 5V. Both sides should read 4.9 to 5.1 V.']},
    {title:'Place and ground',lines:['Amplifier nearest the module. The speaker’s ground gets its own wire to GND on the header block.']},
    {title:'Dummy first',lines:['8.2 Ω in place of the speaker, volume down, generator off. After 5 s: amplifier pin 5 about 2.5 V, under 50 mV across the 8.2 Ω. If not, switch off.']},
    {title:'Listen',lines:['Off, fit the 8 Ω speaker, on, volume up gently. Stay under 1 V peak to peak. After 5 minutes: still 4.9 to 5.1 V, barely warm. Hum? Check the grounds.']}],
   picture:step=>({...speaker(step),says:'Worked out. Not built on this module yet.'})}}};
})();
