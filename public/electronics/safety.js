// Bench safety: its one-screen page. Shared drawing code is in board.js.
(()=>{
const {T,frame}=window.bench,GOLD='#ffd257',BLUE='#8dd4ff',RED='#ff6b6b',GREEN='#5fe0a0',VIOLET='#b48cff',mid='text-anchor:middle;';
const L=(d,colour='#b9c6cf',w=2.5,o='')=>`<path d="${d}" fill="none" stroke="${colour}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${o}/>`,word=(x,y,s,o='')=>T(x,y,s,`${mid}fill:#edf7ff;font-weight:600;font-size:21px;${o}`);
const plain=n=>n.toLocaleString('en-GB',{maximumSignificantDigits:3}),ohm=n=>n.toLocaleString('en-GB')+' Ω';
// --- The checks to tick off. They stay ticked in this browser until you start again.
const KEPT='ink.safety.v1',CHECKS=['Supply off while I wire','Stripes on the 0 V side','Nothing joins + straight to −','Voltage set, 12 V or less','Something limits the current','Glasses on, face clear'];
let done=[];try{const was=JSON.parse(localStorage.getItem(KEPT));if(Array.isArray(was))done=was.filter(i=>Number.isInteger(i)&&i>=0&&i<CHECKS.length)}catch{}
let looking=0;
const tally=()=>done.length===CHECKS.length?'All six done. Switch on.':`${done.length} of ${CHECKS.length} ticked. Tap each one on the picture as you check it.`;
const list=()=>frame('Checks before you switch on. Tick each one.',`${T(36,48,'Before you switch on','fill:#edf7ff;font-weight:700;font-size:25px')}<g data-tick="-1" role="button" tabindex="0" aria-label="Start the checks again" style="cursor:pointer"><rect x="494" y="18" width="150" height="44" rx="8" fill="#101722" stroke="#304154" stroke-width="2"/>${word(569,47,'Start again','font-size:19px;font-weight:400')}</g>${CHECKS.map((s,i)=>{const on=done.includes(i),y=76+i*71;return `<g data-tick="${i}" role="checkbox" aria-checked="${on}" aria-label="${s}" tabindex="0" style="cursor:pointer"><rect x="26" y="${y}" width="618" height="62" rx="9" fill="${on?'#10291f':'#111923'}" stroke="${i===looking?BLUE:on?GREEN:'#304154'}" stroke-width="${i===looking?3.5:2}"/><rect x="44" y="${y+14}" width="34" height="34" rx="6" fill="${on?GREEN:'#05070d'}" stroke="${on?GREEN:'#9cb4c6'}" stroke-width="2.5"/>${on?L(`M52 ${y+31}l8 9l14 -18`,'#05070d',5):''}${T(98,y+39,s,`fill:${on?'#c9f3dd':'#edf7ff'};font-weight:600;font-size:24px`)}</g>`}).join('')}`);
const tick=e=>{
 const g=e.target.closest?.('[data-tick]');if(!g||e.type==='keydown'&&e.key!=='Enter'&&e.key!==' ')return;
 e.preventDefault();
 const i=+g.dataset.tick;done=i<0?[]:done.includes(i)?done.filter(n=>n!==i):[...done,i];
 try{localStorage.setItem(KEPT,JSON.stringify(done))}catch{}
 document.querySelector('#picture').innerHTML=list();document.querySelector('#picture svg').setAttribute('preserveAspectRatio','xMidYMin meet');document.querySelector('#says').textContent=tally();document.querySelector(`[data-tick="${i}"]`).focus();
};
if(typeof document!=='undefined'){document.addEventListener('click',tick);document.addEventListener('keydown',tick)}
// --- How dangerous is it? Voltage along the bottom, with what's stored beside it.
const VOLTS=[3.3,5,9,12,24,50,300],MICRO=[100,470,1000,4700,18800];
const danger=(_,{sv,sc})=>{
 const V=VOLTS[sv],C=MICRO[sc],J=.5*C/1e6*V*V,x=v=>60+Math.log10(v/3)*250,[colour,big,small]=V>=50?[RED,'Stop. This can kill.','Don’t build it, open it or touch it.']:V>12?[GOLD,'More than you need here','A short gets hot fast. Keep to 12 V.']:J>=.2?[GOLD,'No shock, but a hot spark if shorted','Empty it through a resistor.']:[GREEN,'Won’t shock dry skin','A short can still spark and burn.'];
 return {svg:frame(`${V} volts on ${C} microfarads stores ${plain(J)} joules. ${big}`,`<rect x="60" y="110" width="${x(12)-60}" height="54" fill="${GREEN}" opacity=".55"/><rect x="${x(12)}" y="110" width="${x(50)-x(12)}" height="54" fill="${GOLD}" opacity=".55"/><rect x="${x(50)}" y="110" width="${620-x(50)}" height="54" fill="${RED}" opacity=".6"/>${T(60,50,'Voltage','fill:#edf7ff;font-weight:700;font-size:23px')}${[[5,'5 V'],[12,'12 V'],[50,'50 V'],[300,'300 V']].map(([v,s])=>L(`M${x(v)} 164v12`,'#9cb4c6')+T(x(v),200,s,mid+'font-size:19px')).join('')}${L(`M${x(V)} 78V164`,'#fff',5)}<path d="M${x(V)-14} 76h28l-14 20Z" fill="#fff"/>
<rect x="60" y="238" width="560" height="112" rx="10" fill="#0a1017" stroke="${colour}" stroke-width="3"/>${word(340,286,big,`fill:${colour};font-size:27px`)}${word(340,324,small,'font-weight:400')}
${word(200,410,V+' V','font-size:30px')}${word(200,442,'on it','font-weight:400;font-size:19px')}${word(480,410,plain(J)+' J',`font-size:30px;fill:${VIOLET}`)}${word(480,442,'stored in it','font-weight:400;font-size:19px')}`),
 says:`0.5 × ${plain(C/1e6)} F × ${V} V × ${V} V = ${plain(J)} J.`};
};
// --- What a shock does. Ohm's law on a person, with rough figures for 50 Hz mains-type current lasting about a second.
// Low volts: 100,000 ohms dry, 1,000 wet (NIOSH). Skin gives way as volts rise: about 2,500 at 50 V and 1,350 at 230 V, even dry (IEC 60479).
const PUSH=[5,12,50,230],DRY=[100000,100000,2500,1350],WET=1000;
const shock=(_,{pv,ps})=>{
 const V=PUSH[pv],R=ps?WET:DRY[pv],mA=V/R*1000,shown=mA.toLocaleString('en-GB',{maximumSignificantDigits:2}),x=i=>50+Math.log10(Math.min(Math.max(i,.05),900)/.03)*126,[colour,big]=mA<1?[GREEN,'You won’t feel it']:mA<10?[GOLD,'It tingles, then it hurts']:mA<30?['#ff9f43','Your muscles can lock']:[RED,'Your heart can stop'];
 const zones=[[.03,1,GREEN],[1,10,GOLD],[10,30,'#ff9f43'],[30,900,RED]].map(([a,b,c])=>{const l=a===.03?50:x(a);return `<rect x="${l.toFixed(1)}" y="118" width="${(x(b)-l).toFixed(1)}" height="54" fill="${c}" opacity=".6"/>`}).join('');
 return {svg:frame(`${V} volts on ${ps?'wet':'dry'} skin pushes roughly ${shown} milliamps through you. ${big}.`,`${T(50,46,'Current through you','fill:#edf7ff;font-weight:700;font-size:23px')}${zones}${[1,10,30,300].map(i=>L(`M${x(i).toFixed(1)} 172v12`,'#9cb4c6')+T(x(i),208,i+(i===300?' mA':''),mid+'font-size:19px')).join('')}${L(`M${x(mA).toFixed(1)} 86V172`,'#fff',5)}<path d="M${(x(mA)-14).toFixed(1)} 82h28l-14 20Z" fill="#fff"/>
<rect x="50" y="238" width="570" height="86" rx="10" fill="#0a1017" stroke="${colour}" stroke-width="3"/>${word(335,291,big,`fill:${colour};font-size:29px`)}
${word(130,398,V+' V','font-size:34px')}${word(130,432,'pushes','font-weight:400;font-size:19px')}${word(232,396,'÷')}${word(335,398,ohm(R),`font-size:30px;fill:${BLUE}`)}${word(335,432,ps?'wet skin':pv>1?'dry, but it gives way':'dry skin','font-weight:400;font-size:19px')}${word(438,396,'=')}${word(545,398,shown+' mA',`font-size:32px;fill:${colour}`)}${word(545,432,'gets through','font-weight:400;font-size:19px')}`),
 says:`${V} V ÷ ${ohm(R)} = ${shown} mA. Rough, for mains. Steady DC is milder.`};
};
// --- Tesla: the same push, but switching far too fast for a nerve to follow.
const tesla=step=>{
 const wave=(y,n,colour)=>L(`M60 ${y}${Array.from({length:n*24},(_,i)=>`L${(60+(i+1)/(n*24)*550).toFixed(1)} ${(y-44*Math.sin((i+1)/24*2*Math.PI)).toFixed(1)}`).join('')}`,colour,n>9?2:4);
 const rows=(title,list)=>`${word(335,60,title,'font-size:27px')}${list.map(([a,b,colour],i)=>`<rect x="40" y="${100+i*126}" width="590" height="104" rx="10" fill="#111923" stroke="${colour}" stroke-width="2.5"/>${T(64,143+i*126,a,`fill:${colour};font-weight:700;font-size:25px`)}${T(64,181+i*126,b,'fill:#dbe7ee;font-size:22px')}`).join('')}`;
 if(step<2)return {svg:frame('Mains changes direction slowly enough for a nerve to fire each time. A Tesla coil changes far too fast.',`${T(60,48,'Mains: 50 waves a second',`fill:${RED};font-weight:700;font-size:23px`)}${wave(120,2,RED)}${T(60,204,'Nerves and muscles fire on every one.','fill:#dbe7ee;font-size:21px')}${L('M40 244H630','#2b3c4e',2)}${T(60,292,'Tesla’s coil: many thousands a second',`fill:${VIOLET};font-weight:700;font-size:23px`)}${wave(364,34,VIOLET)}${T(60,448,'Over before a nerve can fire.','fill:#dbe7ee;font-size:21px')}${T(60,486,'Not to scale','font-size:17px')}`),says:''};
 return {svg:step===2?frame('High volts are deadly when enough current can follow.',rows('Thousands of volts, but how much behind it?',[['Static from a carpet','hardly any charge: over in an instant',GREEN],['Tesla’s coil','a tiny current, switching very fast',GOLD],['A microwave oven','plenty of current: it kills',RED]])):frame('What a Tesla coil can still do.',rows('What a coil can still do',[['Burn you','deep down, before you feel it',GOLD],['Upset a pacemaker','if one is close by',GOLD],['Kill you','if you touch the side that feeds it',RED]])),says:''};
};
// --- Emptying one through a resistor, from 5 V.
const OHMS=[220,1000,10000];
const empty=(step,{er,ec})=>{
 const R=OHMS[er],C=MICRO[ec]/1e6,rc=R*C,end=6,x=t=>86+t/end*534,y=v=>420-v*68,time=s=>s<1?plain(s*1000)+' ms':s<100?plain(s)+' s':plain(s/60)+' min';
 if(step===3)return {svg:frame('Never join its two legs with a wire or a screwdriver. Use a resistor.',`${L('M335 40V480','#2b3c4e',2)}${word(168,70,'Never','font-size:27px;fill:'+RED)}${word(502,70,'Instead','font-size:27px;fill:'+GREEN)}${[168,502].map(c=>`<rect x="${c-55}" y="110" width="110" height="160" rx="10" fill="#243447" stroke="#9cb4c6" stroke-width="3"/><rect x="${c+20}" y="113" width="24" height="154" fill="#c4d2dc"/>${L(`M${c-30} 270V372M${c+30} 270V372`,'#c8d3da',7)}`).join('')}${L('M118 372H218',RED,9)}${L('M168 334l-16 26h32l-16 26',GOLD,5)}${L('M472 372h12M520 372h12','#c8d3da',5)}<rect x="484" y="358" width="36" height="28" rx="6" fill="#2f6f9e" stroke="${BLUE}" stroke-width="2.5"/>${word(168,426,'a wire or screwdriver')}${word(168,458,'sparks, burns, hot metal',`fill:${RED};font-size:19px`)}${word(502,426,'1 kΩ across its legs')}${word(502,458,'slow and cool',`fill:${GREEN};font-size:19px`)}`),says:''};
 return {svg:frame(`It empties from 5 volts, and counts as empty after ${time(5*rc)}.`,`${[0,1,2,3,4,5].map(v=>L(`M86 ${y(v)}H620`,'#223040',1.5)+T(76,y(v)+5,v+' V','text-anchor:end')).join('')}${T(86,48,'Voltage left on it, starting at 5 V','fill:#edf7ff;font-weight:600;font-size:19px')}${[1,2,3,4,5].map(t=>T(x(t),448,time(t*rc),mid)).join('')}${T(353,488,'Time since you put the resistor on',mid+'fill:#dbe7ee')}<rect x="${x(5)}" y="80" width="${620-x(5)}" height="340" fill="${GREEN}" opacity=".14"/>${L(`M${Array.from({length:101},(_,i)=>`${x(i*.06).toFixed(1)} ${y(5*Math.exp(-i*.06)).toFixed(1)}`).join('L')}`,VIOLET,4)}${L(`M${x(5)} 80V420`,GREEN,2,'stroke-dasharray="6 6"')}${T(x(5)-12,112,'empty','text-anchor:end;fill:'+GREEN+';font-weight:700;font-size:21px')}`),
 says:`5 × ${ohm(R)} × ${plain(C)} F = ${time(5*rc)}.`};
};
// --- Why 5 V won't jump a gap.
const arc=(step,{gap})=>{
 const need=gap*3000,at=x=>`<rect x="${x}" y="200" width="150" height="30" rx="6" fill="#8a9cab"/>`,half=30+gap*14;
 if(step===1)return {svg:frame('Four capacitors side by side still have 5 volts across them.',`${[0,1,2,3].map(i=>{const x=130+i*130;return `<rect x="${x-38}" y="180" width="76" height="120" rx="9" fill="#243447" stroke="#9cb4c6" stroke-width="3"/><rect x="${x+10}" y="183" width="18" height="114" fill="#c4d2dc"/>${L(`M${x-20} 180V120M${x+20} 300V360`,'#c8d3da',4)}`}).join('')}${L('M70 120H560',RED,5)}${L('M70 360H560',BLUE,5)}${word(610,128,'5 V',`fill:${RED}`)}${word(610,368,'0 V',`fill:${BLUE}`)}${word(335,64,'Four side by side: still 5 V','font-size:27px')}${word(335,424,'four times the charge',`fill:${GOLD}`)}${word(335,458,'no better at jumping a gap','font-weight:400')}`),says:''};
 if(step===2)return {svg:frame('A camera flash holds about 300 volts. A microwave oven holds thousands. Leave both shut.',`${word(335,64,'Leave these shut','font-size:27px;fill:'+RED)}${[['Camera flash','about 300 V'],['Microwave oven','thousands of volts'],['Old tube TV','thousands of volts'],['Mains power supply','about 300 V']].map(([a,b],i)=>`<rect x="40" y="${94+i*82}" width="590" height="66" rx="9" fill="#1d1117" stroke="${RED}" stroke-width="2"/>${T(64,135+i*82,a,'fill:#edf7ff;font-weight:700;font-size:24px')}${T(606,135+i*82,b,`text-anchor:end;fill:${GOLD};font-weight:600;font-size:22px`)}`).join('')}${word(335,462,'They can stay charged after you unplug them')}`),says:''};
 return {svg:frame(`A ${gap} millimetre gap needs roughly ${plain(need)} volts.`,`${word(335,70,'To jump this gap through air','font-size:25px')}${at(335-half-150)}${at(335+half)}${L(`M${335-half} 262v26M${335+half} 262v26M${335-half} 275H${335+half}`,GOLD,3)}${word(335,322,gap+' mm',`fill:${GOLD};font-size:25px`)}${word(168,392,'it needs roughly','font-weight:400')}${word(168,432,plain(need)+' V',`font-size:36px;fill:${RED}`)}${word(502,392,'you have','font-weight:400')}${word(502,432,'5 V',`font-size:36px;fill:${GREEN}`)}`),says:`${gap} mm × 3,000 V for each mm = ${plain(need)} V.`};
};
// --- What to do if it goes wrong.
const HELP=[['Hot, hissing or smelly',RED,['Supply off. Don’t touch the part.','Move back and let it cool.','Bin it, even if it looks fine.']],['A burn',GOLD,['Cool running water, straight away.','Keep it there for 20 minutes.','Burnt by electricity? 999 or A&amp;E.']],['Something in your eye',BLUE,['Hold it open under clean water.','Keep going for at least 20 minutes.','Then go to A&amp;E, or call 999.']],['Someone’s had a shock',RED,['Don’t touch them yet.','Turn the power off first.','Then call 999.']]];
const help=step=>{const [name,colour,lines]=HELP[step];return {svg:frame(`${name}. ${lines.join(' ')}`,`${T(40,72,name,`fill:${colour};font-weight:700;font-size:32px`)}${lines.map((s,i)=>`<circle cx="70" cy="${165+i*118}" r="30" fill="none" stroke="${colour}" stroke-width="3.5"/>${word(70,175+i*118,i+1,'font-size:28px')}${T(122,175+i*118,s,'fill:#edf7ff;font-weight:600;font-size:27px')}`).join('')}`)}};
window.circuits.safety={
 lead:'Six checks before you switch on, and what can really hurt you.',
 tabs:['Before','Shock','Tesla','Voltage','Empty','Sparks','Help'],back:['index.html#lessons','All lessons'],kit:[],steps:[],
 pages:{
  Before:{steps:[
    {title:'Supply off',lines:['Turn it off before you move any wire, every time. Most mistakes happen while you’re moving one.']},
    {title:'Stripes to 0 V',lines:['A can with a stripe only goes one way round. Backwards, it can burst. Ceramic ones don’t mind.']},
    {title:'No short',lines:['Follow every wire from +. Each must go through a part before it reaches 0 V.']},
    {title:'Voltage',lines:['Set it before you connect it. Stay under the number printed on every capacitor.']},
    {title:'Current',lines:['Set the supply’s limit, such as 50 mA. No limit on yours? Make sure every path has a resistor.']},
    {title:'Eyes',lines:['A can that bursts throws hot liquid upwards. Never lean over one as you switch on.']}],
   picture:step=>{looking=step;return {svg:list(),says:tally()}}},
  Shock:{sliders:[{id:'pv',name:'Voltage',min:0,max:PUSH.length-1,step:1,value:0,show:i=>PUSH[i]+' V'},{id:'ps',name:'Skin',min:0,max:1,step:1,value:0,show:i=>i?'wet':'dry'}],steps:[
    {title:'Voltage or current?',answer:'current kills',set:{pv:0,ps:0},lines:['Current through your chest does the harm. But voltage is what pushes it there, so high voltage is still the warning sign.']},
    {title:'What holds it back?',answer:'your skin',set:{pv:1,ps:1},lines:['Dry skin blocks low volts well. Wet skin lets about 100 times more through, so keep your hands dry.']},
    {title:'Why the mains kills',answer:'230 V',set:{pv:3,ps:0},lines:['It breaks through even dry skin. Your hand can clamp on, so it keeps flowing, and your heart loses its rhythm.']},
    {title:'How to work safely',answer:'4 habits',set:{pv:0,ps:0},lines:['Stay at 12 V or less. Dry hands. Supply off before you touch. Never open anything that plugs into the wall.']}],picture:shock},
  Tesla:{sliders:[],steps:[
    {title:'What did he do?',lines:['In the 1890s, Tesla put hundreds of thousands of volts through his own body on stage, and glowed.']},
    {title:'Why it didn’t kill him',answer:'two reasons',lines:['His coil could only push a tiny current. And it switched too fast for nerves and muscles, so his heart kept its beat.']},
    {title:'Did it stay on his skin?',answer:'no',lines:['That’s the old story, and it’s wrong. It does go through you. What matters is how much current there is, and how fast it switches.']},
    {title:'So is a coil safe?',answer:'no',lines:['He’d built his own and understood it. One stage trick doesn’t prove it’s safe, and your mini coil kit can burn you too.']}],picture:tesla},
  Voltage:{sliders:[{id:'sv',name:'Voltage',min:0,max:VOLTS.length-1,step:1,value:1,show:i=>VOLTS[i]+' V'},{id:'sc',name:'Capacitor',min:0,max:MICRO.length-1,step:1,value:3,show:i=>i===4?'four 4700 µF':MICRO[i]+' µF'}],steps:[
    {title:'Why 5 V won’t shock you',set:{sv:1,sc:3},lines:['Dry skin holds back low voltages, so 5 V won’t shock you. From about 50 V it can push enough current through you to kill.']},
    {title:'What a capacitor stores',answer:'0.06 J',set:{sv:1,sc:3},lines:['Half, times C, times V, times V again. It’s measured in joules. Your 4700 µF at 5 V holds very little.']},
    {title:'Four side by side',answer:'4 times',set:{sv:1,sc:4},lines:['Four times the C, so four times the energy. The voltage hasn’t changed.']},
    {title:'Twice the voltage',answer:'4 times',set:{sv:4,sc:3},lines:['V is in the sum twice, so going from 12 V to 24 V also gives four times the energy. That’s why voltage matters most.']}],picture:danger},
  Empty:{sliders:[{id:'er',name:'Resistor',min:0,max:OHMS.length-1,step:1,value:1,show:i=>ohm(OHMS[i])},{id:'ec',name:'Capacitor',min:0,max:MICRO.length-1,step:1,value:3,show:i=>i===4?'four 4700 µF':MICRO[i]+' µF'}],steps:[
    {title:'Supply off isn’t empty',lines:['A capacitor keeps its charge when the supply goes off. Empty it before you touch the wiring.']},
    {title:'Put a resistor across it',answer:'5 × R × C',lines:['Hold 1 kΩ across its two legs and wait for five lots of R × C. That suits anything up to 12 V.']},
    {title:'Check it',answer:'under 0.1 V',lines:['Measure across its legs. If the meter shows a low battery, don’t trust it: use the scope, with its clip on 0 V.']},
    {title:'Never short it',sliders:[],lines:['A wire straight across dumps it all at once. It can spit hot metal, even at 5 V, and it damages the capacitor.']}],picture:empty},
  Sparks:{sliders:[],steps:[
    {title:'Can 5 V jump a gap?',answer:'no',lines:['Air blocks it. Jumping even 1 mm takes roughly 3,000 V.'],sliders:[{id:'gap',name:'Gap',min:1,max:5,step:1,value:1,show:n=>n+' mm'}]},
    {title:'Would more capacitors help?',answer:'no',lines:['Side by side, they hold more charge at the same voltage. It’s voltage that jumps a gap.']},
    {title:'So why not use more volts?',answer:'it can kill',lines:['Capacitors charged to hundreds of volts can stop your heart in one touch. That’s why this site has no arc to build.']},
    {title:'See it safely',link:['sensors.html#capacitor/Example','Build the capacitor example →'],lines:['Watch one fill and empty on the scope instead. You see the whole thing, not just a flash.']}],picture:(step,v)=>step===3?window.circuits.safety.trace():arc(step,v)},
  Help:{steps:[
    {title:'A part gets hot',lines:['Swollen, hissing or smelly counts too. Turn it off at the supply, not by pulling wires off the part.']},
    {title:'A burn',link:['https://www.nhs.uk/conditions/burns-and-scalds/','NHS: burns and scalds →'],lines:['No ice, no creams. Take rings off near it before it swells.']},
    {title:'Something in your eye',link:['https://www.nhs.uk/conditions/eye-injuries/','NHS: eye injuries →'],lines:['The liquid from a burst capacitor can burn. Start rinsing first, then get help.']},
    {title:'A shock',lines:['If you touch someone who’s still connected, it can get you too. Get checked after a mains shock, even if you feel fine.']}],picture:help}},
 trace:()=>({svg:frame('Voltage on a capacitor: it fills fast, then empties slowly.',`${[0,1,2,3,4,5].map(v=>L(`M86 ${420-v*68}H620`,'#223040',1.5)+T(76,425-v*68,v+' V','text-anchor:end')).join('')}${T(86,48,'What the scope shows','fill:#edf7ff;font-weight:600;font-size:19px')}${L(`M86 420H150${Array.from({length:21},(_,i)=>`L${150+i*5} ${(420-340*(1-Math.exp(-i/3))).toFixed(1)}`).join('')}${Array.from({length:75},(_,i)=>`L${250+i*5} ${(420-340*Math.exp(-i/15)).toFixed(1)}`).join('')}`,'#ffd84d',4)}${word(200,456,'fills')}${word(430,456,'empties')}`),says:''})};
})();
