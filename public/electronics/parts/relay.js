// relay: its one-screen page. Shared drawing code is in ../board.js.
(()=>{
const {T,frame,symbol}=window.bench,WIRE='#b9c6cf',GOLD='#ffd257',BLUE='#8dd4ff',GREY='#5d7182',RED='#ff6b6b',GREEN='#5fe0a0',mid='text-anchor:middle;';
const wire=(a,b,colour,id)=>({kind:'wire',id,legs:{a,b},colour}),line=(step,id,...points)=>({kind:'line',step,id,points}),rail=(sign,...points)=>({kind:'line',step:0,rail:sign,points});
const L=(d,colour=WIRE,w=2.5,o='')=>`<path d="${d}" fill="none" stroke="${colour}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${o}/>`,spot=(x,y,r=5)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#d5e2ea"/>`,word=(x,y,s,o='')=>T(x,y,s,`${mid}fill:#edf7ff;font-weight:600;font-size:20px;${o}`),box=(x,y,w,h,colour='#9cb4c6',fill='#141c27')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="${fill}" stroke="${colour}" stroke-width="2.5"/>`;
const warning=y=>`<rect x="150" y="${y}" width="370" height="44" rx="7" fill="#3a1118" stroke="${RED}" stroke-width="2.5"/>${T(335,y+29,'Low voltage only. Never mains.',mid+'fill:#ffc9c9;font-weight:700;font-size:22px')}`;
const lamp=(x,y,on,r=26)=>`${on?`<circle cx="${x}" cy="${y}" r="${r*1.6}" fill="${GOLD}" opacity=".22"/>`:''}<circle cx="${x}" cy="${y}" r="${r}" fill="${on?GOLD:'#141c27'}" stroke="${on?'#fff0b8':GREY}" stroke-width="3"/>`;
const turns=(x,y,on,rx=26,n=4)=>Array.from({length:n},(_,i)=>`<ellipse cx="${x}" cy="${y+(i-(n-1)/2)*17}" rx="${rx}" ry="7" fill="none" stroke="${on?'#ff9a3d':'#7a5a3c'}" stroke-width="4"/>`).join('');
// --- What it does, with the signal off and on.
const does=()=>{
 const row=(c,on)=>`${T(30,c-88,on?'Signal on: click, the switch closes':'Signal off: the switch is open',`fill:${on?GOLD:'#edf7ff'};font-weight:600;font-size:22px`)}
${box(30,c-28,112,56,on?GOLD:GREY)}${word(86,c+7,'signal')}${L(`M142 ${c}H206`,on?GOLD:GREY,3)}${on?L(`M166 ${c-9}l14 9l-14 9`,GOLD,4):''}
${box(206,c-72,164,144,'#6fb3ee','#12263c')}${word(288,c+64,'relay','font-size:17px;fill:#a9d4f7')}${turns(244,c-8,on)}${L(`M282 ${c-8}H${on?316:300}`,on?BLUE:GREY,2.5,'stroke-dasharray="3 6"')}
${L(`M328 ${c-26}V${c-50}H414M534 ${c-50}H600V${c-26}M600 ${c+26}V${c+50}H328V${c+26}`,on?GOLD:WIRE,3)}${L(on?`M328 ${c+26}V${c-26}`:`M328 ${c+26}L352 ${c-18}`,'#ff8080',6)}${spot(328,c-26)}${spot(328,c+26)}
${box(414,c-72,120,44)}${word(474,c-44,'its supply','font-size:18px')}${lamp(600,c,on)}`;
 return frame('A small signal goes into a relay. With the signal off its switch is open and the lamp is dark. With the signal on the switch closes and the lamp lights from its own supply.',`${row(124,false)}${row(336,true)}${warning(452)}`);
};
// --- The two sides, with only a magnet between them.
const sides=()=>frame('On the left, current in a coil makes a magnet. On the right, a metal arm is pulled across to close a switch. No wire joins the two.',`
${word(165,64,'The signal’s side','font-size:23px')}${word(505,64,'The switch’s side','font-size:23px')}${L('M335 90V390',GREY,2.5,'stroke-dasharray="7 8"')}
${L('M60 165H165M60 315H165',GOLD,3)}${L('M88 156l14 9l-14 9M116 306l-14 9l14 9',GOLD,4)}${L('M165 165V180M165 300V315',GOLD,3)}${turns(165,240,true,46,7)}${word(165,362,'a coil')}
${L('M232 200q20 40 0 80M256 186q30 54 0 108M280 172q40 68 0 136',BLUE,3.5)}
${L('M430 240H400V120H610M520 320H610',WIRE,3)}${L('M430 240L510 200',GREY,6,'stroke-dasharray="6 9"')}${L('M430 240L512 314','#ff8080',8)}${spot(430,240,7)}${spot(520,320,7)}${L('M478 222q18 22 8 46m-9 -9l9 9l9 -9','#fff',3)}${word(505,362,'a metal arm')}
${word(335,440,'Only the magnet’s pull crosses over.',`fill:${BLUE};font-size:23px`)}`);
// --- Three things people switch with one.
const uses=()=>{
 const row=(y,name,sub,art)=>`${T(34,y+62,name,'fill:#edf7ff;font-weight:700;font-size:24px')}${T(34,y+92,sub,'font-size:20px')}${art}${y<300?L(`M28 ${y+155}H642`,'#223040',1.5):''}`,small=y=>`${box(372,y+50,82,54,'#6fb3ee','#12263c')}${word(413,y+84,'relay','font-size:18px')}`,to=(d)=>L(d,GOLD,3);
 return frame('Three uses. Running a fan or motor, switching a different voltage such as a 12 volt light strip, and swapping between two things.',`
${row(12,'Run a motor or fan','it needs more than a pin gives',`${small(12)}${to('M454 89H536')}<circle cx="582" cy="89" r="44" fill="#141c27" stroke="#9cb4c6" stroke-width="2.5"/>${[0,120,240].map(a=>`<ellipse cx="582" cy="68" rx="10" ry="20" fill="#ff9a3d" transform="rotate(${a} 582 89)"/>`).join('')}<circle cx="582" cy="89" r="6" fill="#fff"/>`)}
${row(167,'Switch another voltage','such as a 12 V light strip',`${small(167)}${to('M454 244H494')}${box(494,222,146,44)}${[517,550,583,616].map(x=>lamp(x,244,true,9)).join('')}`)}
${row(322,'Swap between two','one on at rest, one when it clicks',`${small(322)}${L('M454 390H500L520 364H560',GREY,3)}${to('M454 408H500L520 434H560')}${lamp(588,364,false,20)}${lamp(588,434,true,20)}`)}`);
};
const careful=()=>frame('Low voltage from a battery or bench supply is fine. A wall socket is never safe with this board.',`${L('M335 40V400','#2b3c4e',2)}${word(168,72,'Fine',`font-size:28px;fill:${GREEN}`)}${word(502,72,'Never',`font-size:28px;fill:${RED}`)}
<rect x="88" y="150" width="150" height="86" rx="8" fill="#1d3b2e" stroke="${GREEN}" stroke-width="3"/><rect x="238" y="176" width="14" height="34" fill="${GREEN}"/>${word(118,204,'−','font-size:34px')}${word(208,204,'+','font-size:34px')}${word(168,300,'batteries, or a')}${word(168,328,'low-voltage DC supply')}
<rect x="432" y="122" width="140" height="140" rx="12" fill="#1a222d" stroke="${RED}" stroke-width="3"/><rect x="494" y="148" width="16" height="34" fill="#05070d"/><rect x="456" y="206" width="30" height="16" fill="#05070d"/><rect x="518" y="206" width="30" height="16" fill="#05070d"/>${L('M418 108L586 276M586 108L418 276',RED,7)}${word(502,300,'mains, from a')}${word(502,328,'wall socket')}
${warning(420)}`);
// --- The module from above. NO and NC aren't printed on it, so the picture says to check them.
const pins=[
 {name:'VCC',what:'5 V to run the module.',here:'A steady 5 V: a supply, or an Uno’s 5V pin.',without:'Swapped with GND, it can ruin the module. Check both before you switch on.'},
 {name:'GND',what:'The module’s 0 V. It’s printed twice, and one is enough.',here:'0 V of the same supply, shared with whatever sends the signal.',without:'Left off, nothing clicks.'},
 {name:'IN1',what:'The signal for relay 1. Low means on: join it to 0 V and the relay clicks.',here:'An output pin, or a button that joins it to 0 V.',without:'Low when you meant high, it works the wrong way round. Left loose, the relay should stay off.'},
 {name:'IN2',what:'The same job for relay 2.',here:'Another signal. Leave it empty if you only need one relay.',without:'Use the wrong one and the other relay clicks.'},
 {name:'JD-VCC',what:'Power for the coils. A small cap joins it to the VCC pin beside it.',here:'Leave the cap on, so one 5 V supply runs everything.',without:'Lose the cap and the coils have no power, so nothing clicks.'},
 {name:'COM',what:'Short for common: the arm that moves. It’s usually the middle screw.',here:'The plus of the supply for whatever you’re switching.',without:'Never put mains on it. There’s bare solder under the board.'},
 {name:'NO',what:'Normally open. “Normally” means with no power. It joins COM only when the relay clicks.',here:'The thing you want to switch on.',without:'Mix it up with NC, and it’s on until the relay clicks.'},
 {name:'NC',what:'Normally closed. It’s joined to COM at rest, and lets go when the relay clicks.',here:'Something that should be on at rest. Usually left empty.',without:'Mix it up with NO, and things are on at rest. With no power, a meter’s beep test beeps between COM and NC.'}];
const pinPicture=(_,chosen)=>{
 const on=n=>n===chosen+1,tap=(n,x,y,w,h,s)=>`<g data-pin="${n}" class="bit ${on(n)?'now':'in'}" style="cursor:pointer"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="7" fill="#143049" fill-opacity="${on(n)?1:0}"/>${s}</g>`,name=(n,x,y,s)=>T(x,y,s,`${mid}font-weight:700;font-size:21px;fill:${on(n)?'#fff':'#eaf6ff'}`);
 const screw=(x,lit)=>`<rect class="${lit?'lit':''}" x="${x-30}" y="118" width="60" height="50" rx="3" fill="${lit?BLUE:'#2467a8'}"/><circle cx="${x}" cy="143" r="14" fill="#c8d3da"/><path d="M${x-8} 143h16M${x} 135v16" stroke="#3a4652" stroke-width="3"/>`,pin=(x,lit)=>`<rect class="${lit?'lit':''}" x="${x-8}" y="368" width="16" height="30" rx="2" fill="${lit?BLUE:'#d7b46a'}"/>`;
 const relay=x=>`<rect x="${x}" y="180" width="216" height="130" rx="5" fill="#1f5f9f" stroke="#6fb3ee" stroke-width="2"/>${T(x+108,238,'SONGLE',mid+'fill:#dcefff;font-weight:700;font-size:20px')}${T(x+108,266,'SRD-05VDC-SL-C',mid+'fill:#dcefff;font-size:17px')}`;
 const top=[[7,99,'NO *'],[6,171,'COM'],[8,243,'NC *']].map(([n,x,s])=>tap(n,x-35,66,70,108,name(n,x,98,s)+screw(x,on(n)))).join('');
 const low=[[5,92,'JD-VCC'],[1,176,'VCC'],[2,248,'GND'],[2,392,'GND'],[3,460,'IN1'],[4,528,'IN2'],[1,596,'VCC']].map(([n,x,s])=>tap(n,x-(n===5?46:32),360,n===5?90:64,80,pin(x,on(n))+name(n,x,428,s))).join('');
 return frame('The relay module from above. Three screws for each relay along the top: COM in the middle, NO and NC either side. Pins along the bottom: JD-VCC, VCC, GND, then GND, IN1, IN2, VCC.',`<rect x="30" y="112" width="610" height="330" rx="8" fill="#171c24" stroke="#9cb4c6" stroke-width="2.5"/>${T(335,40,'* These two may be the other way round. Check with a meter.',mid+'font-size:20px')}${[427,499,571].map(x=>screw(x)).join('')}${T(499,98,'the same, for the other relay',mid+'font-size:19px')}${relay(63)}${relay(391)}${top}${low}<rect x="82" y="356" width="104" height="20" rx="4" fill="#05070d" stroke="#9cb4c6" stroke-width="2" pointer-events="none"/>${T(134,344,'the cap',mid+'font-size:19px')}${warning(460)}`);
};
// --- What happens inside, a step at a time. The arm only moves at the click.
const inside=step=>{
 const lit=step<3,coil=step===1||step===2,click=step===2,part=(n,x,w,name)=>`<rect x="${x}" y="110" width="${w}" height="120" rx="6" fill="#111923" stroke="${step===n?BLUE:'#9cb4c6'}" stroke-width="${step===n?4:2}"/>${word(x+w/2,94,name,`font-size:19px;${step===n?'':'fill:#9db2c0;font-weight:400'}`)}`;
 return frame(['IN1 is joined to 0 volts and a small light comes on inside a chip.','A transistor sends current through the coil.','The arm moves from NC to NO and the lamp lights.','The signal has gone. The arm is back on NC and the lamp is off.'][step],`
${part(0,40,136,'light chip')}<path d="M62 150h32l-16 28zM62 180h32" fill="#c9a6ff" fill-opacity="${lit?.8:.1}" stroke="#c9a6ff" stroke-width="2.5" stroke-linejoin="round"/>${lit?L('M102 158h22m-7 -5l7 5l-7 5M102 176h22m-7 -5l7 5l-7 5',GOLD):''}<rect x="134" y="144" width="26" height="46" rx="4" fill="${lit?'#7a5f14':'#1a222d'}" stroke="${GOLD}" stroke-width="2"/>
${L('M176 170H216',lit?GOLD:GREY)}${part(1,216,96,'transistor')}${word(264,178,coil?'on':'off',`font-size:23px;fill:${coil?GREEN:'#9db2c0'}`)}${L('M312 170H350',coil?GOLD:GREY)}
${part(2,350,96,'coil')}${turns(398,170,coil,30,5)}${word(398,258,coil?'71 mA':'0 mA',`fill:${coil?GOLD:'#9db2c0'}`)}${coil?L('M456 150q10 20 0 40M468 142q14 28 0 56',BLUE,3):''}
${L('M500 170V330','#ff8080')}${word(490,356,'supply +')}${word(500,128,'COM','font-size:18px')}<path d="M500 170L592 ${click?226:114}" stroke="${click||step===3?'#fff':'#ff8080'}" stroke-width="8" stroke-linecap="round"/>${spot(500,170,7)}${spot(600,108,7)}${spot(600,232,7)}${T(612,114,'NC','fill:#edf7ff;font-weight:700;font-size:18px')}${T(612,238,'NO','fill:#edf7ff;font-weight:700;font-size:18px')}
${L('M600 232V324M600 376V436',click?'#ff8080':WIRE)}${lamp(600,350,click)}${word(600,462,'supply −')}
${L('M108 230V310M108 360V436',lit?'#c9a6ff':WIRE)}${T(120,272,'IN1','fill:#edf7ff;font-weight:700;font-size:19px')}${spot(108,310)}${spot(108,360)}${L(lit?'M108 310V360':'M108 360L84 318','#e9b44c',5)}${T(126,341,lit?'signal on':'signal off','fill:#edf7ff;font-size:19px')}${word(108,462,'0 V')}`);
};
// --- What the coils take. The coil is 70 Ω. It clicks by 75% of 5 V and stands up to 120%, from Songle's datasheet.
const coils=(_,{rv,rn})=>{
 const one=rv/70*1000,all=one*rn,x=v=>70+(v-3)*180,X=m=>70+m*2.7;
 return {svg:frame(`${rv.toFixed(1)} volts on the coil, ${rn} on, ${all.toFixed(0)} milliamps in all.`,`${T(70,52,'Voltage on the coil','fill:#edf7ff;font-weight:600;font-size:21px')}<rect x="70" y="92" width="540" height="40" fill="#141c27"/><rect x="${x(3.75)}" y="92" width="${x(6)-x(3.75)}" height="40" fill="#1f6b4a"/>${T(306,119,'sure to click',mid+'fill:#c9f5df;font-weight:600;font-size:19px')}${T((x(3)+x(3.75))/2,119,'may not',mid+'font-size:19px')}${[3,4,5,6].map(v=>L(`M${x(v)} 132v8`,GREY)+T(x(v),162,v+' V',mid+'font-size:18px')).join('')}<path d="M${x(rv)} 82V142" stroke="#fff" stroke-width="5"/><path d="M${x(rv)-9} 70h18l-9 14z" fill="#fff"/>
${T(70,232,'Current for the coils, mA','fill:#edf7ff;font-weight:600;font-size:21px')}<rect x="70" y="256" width="540" height="64" fill="#141c27"/>${rn>0?`<rect x="70" y="256" width="${one*2.7-2}" height="64" fill="#d99a2b"/>`:''}${rn>1?`<rect x="${X(one)}" y="256" width="${one*2.7}" height="64" fill="#b87a1c"/>`:''}${[0,50,100,150,200].map(m=>L(`M${X(m)} 320v8`,GREY)+T(X(m),350,m+'',mid+'font-size:18px')).join('')}
${L(`M${X(20)} 246V400`,BLUE,2.5,'stroke-dasharray="6 5"')}${T(X(20)+10,400,'20 mA: about what an Uno pin gives',`fill:${BLUE};font-weight:600;font-size:19px`)}${T(340,464,`${rn} × ${one.toFixed(1)} mA = ${all.toFixed(0)} mA`,mid+`fill:${GOLD};font-weight:700;font-size:26px`)}`),
 says:`${rv.toFixed(1)} V ÷ 70 Ω = ${one.toFixed(1)} mA each. `+(!rn?'Neither is on.':rv>5.95?'6 V is the coil’s limit.':rv>=3.75?'Enough to click.':'It may not click.')};
};
// --- The schematic's module. Its arm follows the light: .on in Currents, .blink on the finished page.
const moves='<style>.relayOn{opacity:0}.on .relayOn{opacity:1}.on .relayOff{opacity:0}.blink .relayOn{animation:relayOn var(--beat) steps(1) infinite}.blink .relayOff{animation:relayOff var(--beat) steps(1) infinite}@keyframes relayOn{0%{opacity:1}50%{opacity:0}}@keyframes relayOff{0%{opacity:0}50%{opacity:1}}@media(prefers-reduced-motion:reduce){.blink .relayOn{animation:none;opacity:1}.blink .relayOff{animation:none;opacity:0}}</style>';
symbol.relayModule=()=>`${moves}<rect class="lit" x="190" y="110" width="230" height="260" rx="6" fill="#12303a" stroke="#5fd0c0" stroke-width="2.5"/>
${L('M270 110V190M270 270V302M270 336V370M270 135H220V196M220 222V290H190M420 170H345V275M392 240H420M392 310H420')}${spot(270,135,4)}
<path d="M207 196h26l-13 22zM207 221h26" fill="#c9a6ff" fill-opacity=".35" stroke="#c9a6ff" stroke-width="2.5" stroke-linejoin="round"/>
<rect x="254" y="190" width="32" height="80" fill="#0d141d" stroke="${GOLD}" stroke-width="2.5"/>${L('M254 256L286 204',GOLD)}${T(293,236,'coil',`fill:${GOLD};font-weight:600`)}
<g class="relayOff">${L('M270 336L252 306')}${L('M345 275L390 307','#ff8080',5)}</g><g class="relayOn">${L('M270 336V302')}${L('M345 275L390 243','#ff8080',5)}</g>${spot(270,302,4)}${spot(270,336,4)}${spot(345,275)}${spot(392,240)}${spot(392,310)}
${[[282,130,'VCC'],[282,362,'GND'],[374,162,'COM'],[388,226,'NO'],[388,334,'NC']].map(([x,y,s])=>T(x,y,s,'fill:#bff0e8;font-weight:600')).join('')}${T(182,280,'IN1','text-anchor:end;fill:#bff0e8;font-weight:600')}${T(360,394,'Relay module',mid+'fill:#eaf6ff;font-weight:700')}`;
const big=(at,label,...path)=>({kind:'big',at,label,path}),none=at=>({kind:'none',at,label:'0 mA'});
// The switched side as the contacts close: two bounces, in µs. Between them the LED drains the wire to about 1.6 V, then lets go.
const bounce=t=>{const gap=[[150,500],[800,950]].find(([a,b])=>t>=a&&t<b);return t<0?0:gap?1.6*Math.exp((gap[0]-t)/600):5};
window.circuits.relay={
 lead:'A small signal switches something bigger on or off.',
 tabs:['Basics','Pins','How','Coil','Build','Change','Limits'],after:['How','What just clicked?'],
 links:[['bench-builds.html#warm-fan','Project: fan that knows it’s warm →'],['inside-a-diode.html','Diode →']],
 pins,unnumbered:true,pinPicture,
 probe:{tip:'c14',clip:'-b14',tag:[450,325],clipTag:[450,400],settings:['500 µs','Trigger','Rising, 2.5 V, Single'],note:'An example of bouncing, not a measurement. Every press is different.',screens:[
  {alt:'The voltage jumps to 5 volts, drops out twice as the contacts bounce, then stays at 5 volts.',from:-500,across:500,unit:'µs',trace:bounce,lines:[0],notes:[[60,6.5,'first touch'],[700,.35,'bounces','middle'],[2600,5.3,'closed for good']]},
  {alt:'From the first touch to the last is 950 microseconds in this example.',from:-500,across:500,unit:'µs',trace:bounce,lines:[0,950],dots:[0,950],notes:[[1050,6.5,'950 µs here']]}],steps:[
  {title:'Where to attach',answer:'c14 and − rail',lines:['Supply off. Hook the tip on the 1 kΩ’s bare leg at c14. NO feeds that leg.','Put the clip on a short wire in the − rail. Only ever clip to 0 V: it joins to earth inside the scope.']},
  {title:'Set it up',lines:['Single means it waits, catches one press, then stops. Press Single again before each try.']},
  {title:'What you’ll see',lines:['Supply on, and press the button. It jumps to 5 V, but not cleanly: the contacts hit, bounce apart, and hit again.','Your eye sees one click. The scope sees several.']},
  {title:'Measure the bounce',lines:['Put one cursor on the first jump and one on the last. Try five presses and compare them.','This is why a chip counting presses can count one as several.']}]},
 title:'Switch a light with a click',columns:14,side:196,beat:2,
 alt:'A button joins the relay module’s IN1 to 0 volts. The relay then feeds an LED through COM and NO.',
 kit:[['1','2-channel relay module'],['1','push button'],['1','red LED'],['1','1 kΩ'],['1','breadboard'],['9','wires'],['1','multimeter']],
 steps:[
  {text:'Supply <b>off</b>. Set it to 5.0 V, 200 mA. Its + goes to the top red rail and its − to the top blue rail. Two wires carry both down to the bottom rails.',add:[wire('+t1','+b1','red'),wire('-t2','-b2','black')]},
  {text:'<b>Power.</b> Leave the cap on JD-VCC and VCC. In the row of four pins, VCC goes to + and GND to −.',add:[{kind:'box',id:'RELAY',name:'Relay module',x:430,y:14,w:146,terms:['VCC','GND','IN1','NO','COM','NC']},wire('RELAY.VCC','+t14','red'),wire('RELAY.GND','-t13','black')]},
  {text:'<b>Button.</b> Push it in across the gap, legs in columns 10 and 12.',add:[{kind:'button',id:'SW',legs:{a:'e12',a2:'f12',b:'e10',b2:'f10'}}]},
  {text:'<b>Signal.</b> IN1 to [i12]. Then [a10] to the bottom − rail. Pressing now joins IN1 to 0 V.',add:[wire('RELAY.IN1','i12','yellow','ask'),wire('a10','-b10','black')]},
  {text:'<b>Which relay?</b> Supply on. Press, and note which one clicks. Supply <b>off</b>. On that relay, find the two screws that beep on the meter: COM and NC. The third is NO.',add:[]},
  {text:'<b>Resistor.</b> 1 kΩ from [c14] to [c8]. It keeps the LED safe.',add:[{kind:'resistor',id:'R1',legs:{a:'c14',b:'c8'},value:'1 kΩ'}]},
  {text:'<b>Light.</b> LED long leg in [d8], short leg in [d7].',add:[{kind:'led',id:'LED',legs:{long:'d8',short:'d7'},colour:'#ff5a5a'}]},
  {text:'<b>Back to 0 V.</b> A wire from [a7] to the bottom − rail.',add:[wire('a7','-b7','black')]},
  {text:'<b>Switched side.</b> A wire from NO to [e14].',add:[wire('RELAY.NO','e14','purple','no')]},
  {text:'<b>Its supply.</b> COM, usually the middle screw, to the bottom + rail. Leave NC empty. Check VCC and GND again, then supply <b>on</b> and press.',add:[wire('RELAY.COM','+b13','red','com')]}],
 done:'Hold the button: it clicks and lights. Let go: it clicks off.',
 wrong:'Lit until you press? You’re on NC, so move that wire to NO. No click? Check the cap. Still none? A few modules want 5 V, not 0 V: supply off, and move the a10 wire from − to +.',
 size:[650,520],notes:[[84,38,'+5 V','big'],[84,497,'0 V','big']],
 schematic:[rail('+','60,50','270,50','480,50'),rail('-','60,470','110,470','270,470','560,470'),
  {kind:'relayModule',step:1,id:'RELAY',legs:{VCC:'270,110',GND:'270,370',IN1:'190,290',NO:'420,240',COM:'420,170',NC:'420,310'}},line(1,null,'270,50','270,110'),line(1,null,'270,370','270,470'),
  {kind:'button',step:2,id:'SW',legs:{a:'110,310',a2:'110,310',b:'110,440',b2:'110,440'}},
  line(3,'ask','190,290','110,290','110,310'),line(3,null,'110,440','110,470'),
  {kind:'resistor',step:5,id:'R1',legs:{a:'560,240',b:'560,340'},value:'1 kΩ'},{kind:'led',step:6,id:'LED',legs:{long:'560,340',short:'560,450'},colour:'#ff5a5a'},line(7,null,'560,450','560,470'),
  line(8,'no','420,240','560,240'),line(9,'com','420,170','480,170','480,50')],
 currents:[
  {title:'Button held',answer:'71 mA in the coil',light:'on',alt:'Button held. The coil takes 71 milliamps, IN1 under 5 and the LED about 3.',
   lines:['The coil: 5 V ÷ 70 Ω = 71 mA. Nearly all of it goes here.','IN1: under 5 mA, through the button to 0 V. It only runs a tiny light in a chip.','The LED: it keeps about 1.8 V, so 3.2 V ÷ 1,000 Ω = 3.2 mA.'],
   flows:[big([312,440],'71 mA','60,50','270,50','270,470','60,470'),{kind:'tiny',at:[96,270],label:'under 5 mA',path:['270,135','220,135','220,290','110,290','110,470']},big([500,222],'3.2 mA','270,50','480,50','480,170','345,170','345,275'),{kind:'big',at:[0,0],path:['392,240','560,240','560,470','270,470']}]},
  {title:'Button up',answer:'0 mA',light:'',alt:'Button up. No current in the coil, IN1 or the LED.',
   lines:['IN1 has no way to 0 V, so the coil is off.','A spring holds the arm on NC. NO touches nothing, so no current reaches the LED.'],
   flows:[none([312,440]),none([96,270]),none([500,222])]}],
 currentNote:'Arrows go from + to −. Worked out, not measured. The 5 mA is from a shop that sells this kind of module.',
 change:[
  {do:'Move the wire from NO to NC',see:'The light is on until you press. NC is joined at rest.',glow:['no'],light:'on'},
  {do:'Take the wire out of COM',see:'It still clicks, but no light. The coil and the switch are separate.',glow:['com'],light:'off'},
  {do:'Move the wire from IN1 to IN2',see:'The other relay clicks. The light stays off, because it’s on the first one.',glow:['ask'],light:'off'},
  {do:'Take the cap off JD-VCC, then put it back',see:'No click without it. The coils get their 5 V through it.',glow:['RELAY'],light:'off'}],
 specs:[['Mains','The case says 250 V, but this board has bare solder','Never'],['Coil','What it’s made for','5 V, 71 mA'],['Sure to click','The most it needs','3.75 V'],['Coil’s limit','Don’t go over it','6 V'],['Contacts','The case says 10 A at 30 V DC, the datasheet less','7 A at 28 V DC'],['Speed','The longest it takes','10 ms on, 5 ms off']],
 pages:{
  Basics:{steps:[
    {title:'What it does',lines:['It’s a switch you work with a signal instead of a finger. A small signal goes in, it clicks, and something bigger turns on.']},
    {title:'How it does it',lines:['The signal turns on a magnet. The magnet pulls a metal arm across, and that closes the switch.','The arm only touches its own side, so the two can use different supplies.']},
    {title:'What it’s for',link:['bench-builds.html#warm-fan','Project: fan that knows it’s warm →'],lines:['An Arduino Uno’s pin is far too weak to run a motor. It can work a relay, and the relay does the heavy switching.']},
    {title:'Be careful: never mains',lines:['The relay’s case says 250 V. Don’t use it: the board has bare solder underneath. Stay with low-voltage DC.']}],
   picture:step=>({svg:[does,sides,uses,careful][step]()})},
  How:{steps:[
    {title:'Ask',lines:['Join IN1 to 0 V. A tiny light comes on inside a small black chip, and a sensor beside it sees it.','The signal crosses as light. The chip’s proper name is an optocoupler.']},
    {title:'Pull',lines:['The sensor turns on a transistor, a switch with no moving parts. It lets 71 mA through the coil.','A coil with current in it is a magnet.']},
    {title:'Click',lines:['The magnet pulls a metal arm off NC and onto NO. That’s the click.','Now COM and NO are joined, and the lamp comes on.']},
    {title:'Let go',link:['inside-a-diode.html','How a diode does that →'],lines:['No current, no magnet. A spring pulls the arm back to NC.','A coil kicks out a burst of voltage as it stops. A diode on the board soaks it up.']}],
   picture:step=>({svg:inside(step)})},
  Coil:{steps:[
    {title:'One coil',answer:'71 mA',set:{rv:5,rn:1},lines:['The coil is a long wire of about 70 Ω. Volts ÷ ohms gives the current: 5 ÷ 70 = 0.071 A, or 71 mA.']},
    {title:'Both on',answer:'143 mA',set:{rv:5,rn:2},lines:['Twice the current, so the 5 V supply must be able to give it.']},
    {title:'Why not straight from a pin?',set:{rv:5,rn:1},lines:['An Uno pin gives about 20 mA. One coil needs over three times that, so the module has its own transistors.']},
    {title:'Will it click?',set:{rv:3.7,rn:1},lines:['It’s sure to by 3.75 V, three quarters of 5 V. Less voltage means less current, and a weaker magnet.']}],
   sliders:[{id:'rv',name:'Coil voltage',min:3,max:6,step:.1,value:5,show:v=>v.toFixed(1)+' V'},{id:'rn',name:'Relays on',min:0,max:2,step:1,value:1,show:String}],
   picture:coils}}};
})();
