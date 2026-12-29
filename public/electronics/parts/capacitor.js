// capacitor: its one-screen page. Shared drawing code is in ../board.js.
(()=>{
const {T}=window.bench,WIRE='#b9c6cf',GOLD='#ffd257',BLUE='#8dd4ff',GREY='#5d7182',RED='#ff6b6b',VIOLET='#b48cff',mid='text-anchor:middle;';
const wire=(a,b,colour,id)=>({kind:'wire',id,legs:{a,b},colour}),line=(step,id,...points)=>({kind:'line',step,id,points}),rail=(sign,...points)=>({kind:'line',step:0,rail:sign,points});
const L=(d,colour=WIRE,w=2.5,o='')=>`<path d="${d}" fill="none" stroke="${colour}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${o}/>`;
// The picture sits at the top of its space, level with the words beside it.
const frame=(alt,inside)=>window.bench.frame(alt,inside).replace('<svg ','<svg preserveAspectRatio="xMidYMin meet" ');
// On the finished page the LED fades instead of blinking.
if(typeof document!=='undefined')document.head.append(Object.assign(document.createElement('style'),{textContent:'.blink [data-id="CAPLED"] .glow{animation:capacitorFade var(--beat) linear infinite}@keyframes capacitorFade{0%{opacity:0}8%{opacity:.5}30%{opacity:.5}45%{opacity:.25}60%{opacity:.12}80%{opacity:.04}100%{opacity:0}}@media(prefers-reduced-motion:reduce){.blink [data-id="CAPLED"] .glow{animation:none;opacity:.45}}@media(max-width:860px){.deck:has(#which) #picture svg{max-height:28dvh}}'}));
// --- The sums. The LED is taken as a steady 1.8 V, so it takes nothing until the capacitor passes that.
const C=.0047,IN=220,OUT=1000,DROP=1.8,HOLD=5,FULL=(5/IN+DROP/OUT)/(1/IN+1/OUT),START=-IN*C*Math.log(1-DROP/5),BOTH=C*IN*OUT/(IN+OUT);
const held=t=>t<START?5*(1-Math.exp(-t/(IN*C))):FULL-(FULL-DROP)*Math.exp(-(t-START)/BOTH),top=held(HOLD),volts=t=>t<=HOLD?held(t):DROP+(top-DROP)*Math.exp(-(t-HOLD)/(OUT*C)),lamp=t=>Math.max(0,volts(t)-DROP)/OUT*1000;
// --- The can, standing up. Plus on the left, stripe on the right.
const pins=[
 {name:'Plus leg',what:'The side with no stripe. On a new one it’s the longer leg.',here:'The side with the higher voltage, such as a supply’s +5 V.',without:'On the lower side, it’s backwards. It heats up and can burst.'},
 {name:'Minus leg',what:'The striped side. Trust the stripe, not the length, because legs get cut.',here:'The side with the lower voltage. That’s nearly always 0 V.',without:'Powered it backwards? Supply off, let it cool, then throw it away, even if it looks fine.'},
 {name:'What’s printed',what:'µF, or microfarads, is how much charge it stores for each volt. V is the most volts it can take.',here:'Less than the voltage printed on it, with room to spare. On a 5 V supply, use one marked 10 V or more.',without:'Over its voltage it can break down, even the right way round. If you can’t read it, don’t use it.'}];
const pinPicture=(_,chosen)=>{
 const on=n=>n===chosen+1,tap=(n,s)=>`<g data-pin="${n}" class="bit ${on(n)?'now':'in'}" style="cursor:pointer">${s}</g>`,word=(x,y,a,b,n)=>T(x,y,a,`${mid}font-weight:700;font-size:25px;fill:${on(n)?'#fff':'#eaf6ff'}`)+T(x,y+27,b,mid+'font-size:21px');
 return frame('An electrolytic capacitor standing on its two legs. The striped side is minus and has the shorter leg. The other side is plus.',`
${tap(1,`<rect x="60" y="334" width="250" height="170" fill="transparent"/><path class="lit" d="M295 334V490" stroke="${on(1)?BLUE:'#c8d3da'}" stroke-width="9" stroke-linecap="round"/>${word(170,400,'Plus','the longer leg',1)}`)}
${tap(2,`<rect x="350" y="334" width="260" height="140" fill="transparent"/><path class="lit" d="M375 334V445" stroke="${on(2)?BLUE:'#c8d3da'}" stroke-width="9" stroke-linecap="round"/>${word(500,400,'Minus','the shorter leg',2)}`)}
${tap(3,`<rect class="${on(3)?'lit':''}" x="235" y="40" width="200" height="292" rx="16" fill="#243447" stroke="${on(3)?BLUE:'#9cb4c6'}" stroke-width="${on(3)?4:2.5}"/>${T(307,170,'4700 µF',mid+'font-weight:700;font-size:28px;fill:#fff')}${T(307,206,'10 V',mid+'font-weight:700;font-size:28px;fill:#fff')}${T(222,168,'how much it stores','text-anchor:end;fill:#eaf6ff;font-size:22px')}${T(222,204,'the most volts','text-anchor:end;fill:#eaf6ff;font-size:22px')}`)}
${tap(2,`<rect class="${on(2)?'lit':''}" x="381" y="44" width="42" height="284" fill="${on(2)?'#e6f5ff':'#c4d2dc'}"/>${[70,130,190,250,300].map(y=>`<path d="M392 ${y}h20" stroke="#05070d" stroke-width="5"/>`).join('')}${T(452,140,'the stripe:','fill:#eaf6ff;font-size:22px')}${T(452,168,'this side is minus','fill:#eaf6ff;font-size:22px')}`)}`);
};
// --- What it does: it fills from a supply, then runs a light by itself.
const word=(x,y,s,o='')=>T(x,y,s,`${mid}fill:#edf7ff;font-weight:600;font-size:21px;${o}`);
const does=()=>{
 const store=(x,level,arrow)=>`<rect x="${x}" y="130" width="100" height="220" rx="12" fill="#0a1017" stroke="#9cb4c6" stroke-width="3"/><rect x="${x+5}" y="${345-level}" width="90" height="${level}" rx="8" fill="#8a63d8"/>${L(arrow,'#fff',5)}`,small='font-size:19px;font-weight:400;fill:#becfda';
 return frame('On the left a supply fills the capacitor. On the right the supply is gone, and the capacitor lights a lamp.',`${L('M335 40V480','#2b3c4e',2)}${word(168,66,'It fills','font-size:27px')}${word(502,66,'It gives it back','font-size:27px')}
${L('M75 200V160H200M75 280V320H200')}${L('M118 160h48m-14 -10l14 10l-14 10M166 320h-48m14 -10l-14 10l14 10',GOLD,4)}<rect x="28" y="200" width="94" height="80" rx="8" fill="#141c27" stroke="${BLUE}" stroke-width="2.5"/>${word(75,247,'supply')}${store(200,130,'M250 325V240m-16 16l16 -16l16 16')}
${L('M470 160H590V205M470 320H590V275')}${L('M506 160h48m-14 -10l14 10l-14 10M554 320h-48m14 -10l-14 10l14 10',GOLD,4)}<circle cx="590" cy="240" r="54" fill="#ffd257" opacity=".22"/><circle cx="590" cy="240" r="35" fill="#ffd257" stroke="#fff0b8" stroke-width="3"/>${store(370,130,'M420 240V325m-16 -16l16 16l16 -16')}
${word(250,384,'capacitor')}${word(420,384,'capacitor')}${word(168,440,'Supply on:',small)}${word(168,466,'charge goes in',small)}${word(502,440,'Supply gone:',small)}${word(502,466,'the charge runs a light',small)}`);
};
// --- Two foils. Each + on the left has a − facing it on the right.
const plates=()=>{
 const signs=(x,s,colour)=>Array.from({length:7},(_,i)=>T(x,132+i*36,s,`${mid}font-weight:700;font-size:28px;fill:${colour}`)).join('');
 return frame('Two metal foils with a gap between them. Plus charge has gathered on one and minus on the other.',`${L('M272 240H130V330M398 240H540V330')}${L('M175 240h50m-14 -9l14 9l-14 9M445 240h50m-14 -9l14 9l-14 9',GOLD,4)}${word(130,360,'supply +')}${word(540,360,'supply −')}<rect x="272" y="90" width="38" height="290" rx="4" fill="#8a9cab"/><rect x="360" y="90" width="38" height="290" rx="4" fill="#8a9cab"/>${signs(291,'+','#8f1320')}${signs(379,'−','#0b3f86')}${word(245,70,'metal foil')}${word(425,70,'metal foil')}${L('M335 440V398M328 406l7 -10l7 10',GOLD,3)}${word(335,468,'a gap: no charge crosses it',`fill:${GOLD}`)}`);
};
// --- Its common jobs. Grey is without a capacitor, violet is with one.
const jobs=()=>{
 const trace=(f,colour,o='',w=3.5)=>L(`M${Array.from({length:301},(_,i)=>`${310+i*1.08} ${f(i/300).toFixed(1)}`).join('L')}`,colour,w,o),dash='stroke-dasharray="6 6"',dips=t=>[.2,.5,.8].reduce((s,a)=>s+Math.exp(-(((t-a)/.03)**2)),0),row=(y,name,a)=>`${T(36,y+48,name,'fill:#edf7ff;font-weight:700;font-size:23px')}${T(36,y+76,a,'font-size:20px')}${y<370?L(`M28 ${y+116}H642`,'#223040',1.5):''}`;
 const slow=t=>-20*Math.sin(2*Math.PI*t),fuzz=t=>10*Math.sin(2*Math.PI*37*t)+6*Math.sin(2*Math.PI*23*t),fast=t=>-15*Math.sin(2*Math.PI*5*t);
 return frame('Four jobs. It steadies a supply, makes a delay, smooths out noise, and blocks a steady voltage while changes pass.',`${T(310,34,'grey: without it','fill:#9cb4c6;font-size:20px')}${T(480,34,'violet: with it',`fill:${VIOLET};font-weight:600;font-size:20px`)}
${row(44,'Steady a supply','when a motor takes a gulp')}${trace(t=>75+62*dips(t),'#7f93a5',dash,2.5)}${trace(t=>75+9*dips(t),VIOLET)}
${row(160,'Make a delay','it takes time to fill')}${L('M310 256H353V184H634','#7f93a5',2.5,dash)}${trace(t=>t<.133?256:184+72*Math.exp(-(t-.133)/.22),VIOLET)}
${row(276,'Smooth out noise','quick changes fade away')}${trace(t=>333+slow(t)+fuzz(t),'#7f93a5','',1.8)}${trace(t=>333+slow(t-.02),VIOLET)}
${row(392,'Block a steady voltage','only the changes pass')}${L('M310 482H634','#3a4b5c',1.5)}${T(302,487,'0 V','text-anchor:end;font-size:15px')}${trace(t=>425+fast(t),'#7f93a5','',2.5)}${trace(t=>482+fast(t),VIOLET)}`);
};
// --- The one thing to get right.
const ways=()=>{
 const can=(x,bad)=>{const c=bad?RED:'#5fe0a0';return `<rect x="${x-70}" y="110" width="140" height="210" rx="12" fill="#243447" stroke="${c}" stroke-width="3"/><rect x="${x+28}" y="113" width="30" height="204" fill="#c4d2dc"/>${[145,195,245,295].map(y=>`<path d="M${x+36} ${y}h14" stroke="#05070d" stroke-width="4"/>`).join('')}${L(`M${x-40} 322V390M${x+40} 322V390`,'#c8d3da',7)}${word(x-44,420,bad?'0 V':'plus')}${word(x+44,420,bad?'plus':'0 V')}${word(x,72,bad?'Backwards':'Right way round',`font-size:26px;fill:${c}`)}${word(x,474,bad?'it can burst':'stripe to 0 V',`fill:${c}`)}`};
 return frame('Right way round, the striped side goes to 0 volts. Backwards, with the stripe on plus, it can burst.',`${L('M335 40V480','#2b3c4e',2)}${can(168)}${can(502,true)}`);
};
// --- Voltage and the light, for one press.
const fade=(step,{ft})=>{
 const x=t=>72+t*18.2,y=v=>330-v*50,z=i=>470-i*28,run=(f,Y,colour)=>`<path d="M${Array.from({length:301},(_,i)=>`${x(i/10).toFixed(1)} ${Y(f(i/10)).toFixed(1)}`).join('L')}" fill="none" stroke="${colour}" stroke-width="4" stroke-linejoin="round"/>`,v=volts(ft),i=lamp(ft);
 const grid=[0,1,2,3,4,5].map(n=>L(`M72 ${y(n)}H618`,'#223040',1.5)+T(62,y(n)+5,n+' V','text-anchor:end')).join('');
 return {svg:frame(`After ${ft.toFixed(1)} seconds the capacitor has ${v.toFixed(1)} volts and the LED ${i.toFixed(1)} milliamps.`,`<rect x="72" y="60" width="${HOLD*18.2}" height="410" fill="#e9b44c" opacity=".1"/>${T(x(2.5),46,'held',mid+'fill:#e9b44c;font-weight:600')}${T(x(5)+10,46,'let go','fill:#edf7ff;font-weight:600')}${T(612,46,'with 4700 µF, worked out, not measured','text-anchor:end')}${grid}${step===2?L(`M72 ${y(DROP)}H618`,'#ff8080',2,'stroke-dasharray="6 6"')+T(190,y(DROP)+24,'the LED’s share, about 1.8 V','fill:#ff9d9d'):''}${T(612,104,'Capacitor, volts',`text-anchor:end;fill:${VIOLET};font-weight:600`)}${T(612,384,'Current in the light','text-anchor:end;fill:#ff8080;font-weight:600')}${L('M72 470H618',GREY,1.5)}${run(volts,y,VIOLET)}${run(lamp,z,'#ff5a5a')}${[0,5,10,15,20,25,30].map(t=>T(x(t),492,t+' s',mid+'font-size:15px')).join('')}
${L(`M${x(ft)} 60V470`,'#fff',1.5,'stroke-dasharray="4 5"')}<circle cx="${x(ft)}" cy="${y(v)}" r="7" fill="#fff"/><circle cx="${x(ft)}" cy="${z(i)}" r="7" fill="#fff"/>`),
 says:`At ${ft.toFixed(1)} s: capacitor ${v.toFixed(1)} V, light ${i<.05?'under 0.05':i.toFixed(1)} mA.`};
};
// --- Filling and emptying through a resistor. Time is counted in R × Cs, so one curve does for every pair.
const OHMS=[220,1000,1e4,1e5,1e6],MICRO=[1,10,100,1000,4700],time=s=>s<.001?+(s*1e6).toPrecision(3)+' µs':s<.1?+(s*1000).toPrecision(3)+' ms':s<100?+s.toPrecision(3)+' s':+(s/60).toPrecision(3)+' min';
const charge=(step,{res,cap})=>{
 const R=OHMS[res],F=MICRO[cap]/1e6,rc=R*F,emptying=step===2,x=t=>86+t*102,y=v=>420-v*66,f=t=>5*(emptying?Math.exp(-t):1-Math.exp(-t)),mark=[1,5,5,null][step],name=['63%, 3.16 V','99%: charged','1% left: empty',''][step];
 const curve=L(`M${Array.from({length:101},(_,i)=>`${x(i/20).toFixed(1)} ${y(f(i/20)).toFixed(1)}`).join('L')}`,VIOLET,4);
 const spot=mark===null?T(180,330,'fast at first','fill:#dbe7ee;font-size:20px')+T(400,150,'slow near the top','fill:#dbe7ee;font-size:20px'):`${L(`M86 ${y(f(mark))}H${x(mark)}V420`,GOLD,2,'stroke-dasharray="6 6"')}<circle cx="${x(mark)}" cy="${y(f(mark))}" r="8" fill="${GOLD}"/>${T(x(mark)+(step===0?16:-14),y(f(mark))+(step===0?24:emptying?-20:34),name,`fill:${GOLD};font-weight:700;font-size:20px;${step===0?'':'text-anchor:end'}`)}`;
 const sum=`${R.toLocaleString('en-GB')} Ω × ${+F.toFixed(7)} F = ${time(rc)}`,says=[`${sum}, so it’s 63% full at ${time(rc)}.`,`${sum}. Five of those: charged in ${time(5*rc)}.`,`${sum}. Five of those: empty in ${time(5*rc)}.`,`${sum}. More of either, and it takes longer.`][step];
 return {svg:frame(emptying?'The voltage falls fast, then slowly.':'The voltage climbs fast, then slowly.',`${[0,1,2,3,4,5].map(v=>L(`M86 ${y(v)}H606`,'#223040',1.5)+T(74,y(v)+5,v+' V','text-anchor:end')+T(x(v),446,v,mid)).join('')}${T(86,52,emptying?'Voltage on it, emptying':'Voltage on it, from a 5 V supply','fill:#edf7ff;font-weight:600;font-size:18px')}${T(346,488,'Time, counted in R × C',mid+'fill:#dbe7ee')}${curve}${spot}`),says};
};
const SIZE=[100,220,470,1000,2200,4700];
// --- The skin on the plus foil. Yellow is the skin, and it isn't to scale.
const skin=step=>{
 const back=step===3||step===4,bare=step===0,thin=step===1,word=(x,y,s,o='')=>T(x,y,s,mid+o),foil=(x,s)=>`<rect x="${x}" y="80" width="110" height="300" fill="#8a9cab"/>${word(x+55,226,s,'fill:#05070d;font-weight:700;font-size:20px')}${word(x+55,250,'foil','fill:#05070d;font-weight:700;font-size:20px')}`;
 const yellow=bare?'':back?[[80,52],[162,60],[252,48],[330,50]].map(([y,h])=>`<rect x="190" y="${y}" width="20" height="${h}" fill="#ffd84d"/>`).join(''):`<rect class="${thin?'lit':''}" x="190" y="80" width="20" height="300" fill="#ffd84d"/>`;
 const leak=back?[147,241,315].map(y=>L(`M450 ${y}H168m14 -9l-14 9l14 9`,RED,5)).join('')+[[260,110,9],[310,190,13],[400,275,10],[290,280,7],[380,115,7],[250,355,10],[430,360,12]].slice(0,step===4?7:4).map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#eaf6ff" stroke-width="3"/>`).join(''):'';
 const foot=['Two foils, with wet paper between them','Yellow is the skin, drawn far too thick','The skin holds: almost no current','The skin leaks: current, heat and gas','The gas has nowhere to go','Up to the printed voltage, the skin holds'][step];
 return frame(foot,`<rect x="190" y="80" width="290" height="300" fill="#12405c"/>${foil(80,'Plus')}${foil(480,'Minus')}${yellow}${leak}${back?'':word(345,226,'Conducting','fill:#eaf6ff;font-weight:600;font-size:20px')+word(345,250,'liquid','fill:#eaf6ff;font-weight:600;font-size:20px')}${bare?'':T(200,62,'the skin',`${mid}fill:#ffd84d;font-weight:600;font-size:18px`)}${bare||thin?'':L('M135 380V416',back?'#b98a5e':RED,6)+L('M535 380V416',back?RED:'#b98a5e',6)+word(135,444,back?'0 V':step===5?'up to its limit':'plus',`fill:${back?'#d9ab80':'#ff8f8f'};font-weight:700;font-size:21px`)+word(535,444,back?'plus':'0 V',`fill:${back?'#ff8f8f':'#d9ab80'};font-weight:700;font-size:21px`)}${word(335,492,foot,`font-weight:600;font-size:20px;fill:${back?'#ff8f8f':'#dbe7ee'}`)}`);
};
const big=(at,label,...path)=>({kind:'big',at,label,path});
// --- The example comes two ways: a big can that runs an LED, or a small ceramic you watch on the scope. The row above the Example's steps sets which, and its size.
const NANO=[1,2.2,4.7,10,22,47,100,220,440],CODE=['102','222','472','103','223','473','104','224','224'],KEPT='ink.capacitor.v1',chosen={kind:0,can:5,ceramic:7};
try{const was=JSON.parse(localStorage.getItem(KEPT))||{};for(const [k,n] of [['kind',2],['can',SIZE.length],['ceramic',NANO.length]])if(Number.isInteger(was[k])&&was[k]>=0&&was[k]<n)chosen[k]=was[k]}catch{}
const near=(s,n=2)=>time(+s.toPrecision(n));
// What the scope draws from the moment you let go. It takes the first setting, going 1, 2, 5, that leaves room to see the fall.
const letGo=(from,end,tau)=>{
 const d=[1,10,100,1000].flatMap(k=>[k*.1,k*.2,k*.5]).concat(1000,2000,5000).find(d=>d>=tau*499),long=d>=1000,k=long?1:1000,unit=long?'s':'ms',a=+(long?d/1000:d).toPrecision(1),trace=t=>t<0?from:end+(from-end)*Math.exp(-t/(tau*k)),one=tau*k,mark=trace(one),low=end?'flattens near 1.8 V':'heads for 0 V';
 return {across:`${a} ${unit}`,screens:[
  {alt:`The trace sits at ${from.toFixed(1)} volts, then falls when the button is let go, fast at first and then slowly.`,from:-2*a,across:a,unit,trace,lines:[0],notes:[[.15*a,6.5,'let go'],[-1.9*a,from+.35,`about ${from.toFixed(1)} V`],[2.6*a,3.6,'fast, then slower'],[7.8*a,end+.8,low,'end']]},
  {alt:`One cursor is where the trace starts to fall, at ${from.toFixed(1)} volts. The other is ${near(tau)} later, at ${mark.toFixed(1)} volts.`,from:-2*a,across:a,unit,trace,lines:[0,one],dots:[0,one],notes:[[-.2*a,from+.35,from.toFixed(1)+' V','end'],[one+.25*a,mark+.2,mark.toFixed(1)+' V'],[one+.25*a,6.5,near(tau)]]}]};
};
const MAYBE='Worked out, not measured. Yours may differ by 20% or more, because the capacitor does.';
const START_LINE='Supply <b>off</b>. Set it to 5.0 V, 50 mA. Its + goes to the top red rail and its − to the top blue rail.';
const ALIKE={title:'Fill it, then watch it empty',columns:18,size:[640,520],notes:[[90,38,'+5 V','big'],[90,497,'0 V','big']]};
// Both have the same button and the same 220 Ω to fill through.
const fillBoard=[
  {text:'<b>Button.</b> Push it in across the gap, legs in columns 5 and 7.',add:[{kind:'button',id:'SW',legs:{a:'e5',a2:'f5',b:'e7',b2:'f7'}}]},
  {text:'<b>Power.</b> A wire from the top + rail to [j5].',add:[wire('+t5','j5','red')]},
  {text:'<b>Fill.</b> 220 Ω from [d7] to [d13]. It keeps the first rush of current down.',add:[{kind:'resistor',id:'R1',legs:{a:'d7',b:'d13'},value:'220 Ω'}]}];
const fillDrawn=[rail('+','60,50','170,50'),rail('-','60,470','360,470','540,470'),line(2,null,'360,450','360,470'),
  {kind:'button',step:3,id:'SW',legs:{a:'170,70',a2:'170,70',b:'170,160',b2:'170,160'}},line(4,null,'170,50','170,70'),
  {kind:'resistor',step:5,id:'R1',legs:{a:'170,160',b:'170,270'},value:'220 Ω'},line(5,null,'170,270','360,270'),line(6,null,'360,270','540,270')];
const RUSH=big([265,250],'23 mA','60,50','170,50','170,270','360,270','360,350'),RUSH_BACK=big([0,0],'','360,370','360,470','60,470');
const bigCan=n=>{
 const micro=SIZE[n],usual=micro===4700,F=micro/1e6,rc=OUT*F,value=micro+' µF',empty=Math.max(5,Math.ceil(rc)*5),fall=letGo(FULL,DROP,rc);
 return {...ALIKE,beat:Math.max(1.5,10*micro/4700),
 alt:`A button fills a ${micro} microfarad capacitor through 220 ohms. An LED and 1 kilohm empty it.`,
 kit:[['1',usual?'4700 µF 10 V capacitor':value+' capacitor, marked 10 V or more'],['1','push button'],['1','red LED'],['1','220 Ω'],['2','1 kΩ (one is for emptying it)'],['1','breadboard'],['3','wires']],
 steps:[
  {text:START_LINE,add:[]},
  {text:'<b>Capacitor.</b> The striped side is minus: that leg goes in [a16], the other in [a13]. Check it twice. Backwards, it can burst.',add:[{kind:'can',id:'C',legs:{plus:'a13',minus:'a16'},value}]},
  {text:'<b>Back to 0 V.</b> A wire from [e16] to the top − rail.',add:[wire('e16','-t18','black')]},
  ...fillBoard,
  {text:'<b>Empty.</b> 1 kΩ from [e13] over the gap to [i13]. It keeps the LED safe, and makes the fade slow.',add:[{kind:'resistor',id:'R2',legs:{a:'e13',b:'i13'},value:'1 kΩ'}]},
  {text:'<b>Light.</b> LED long leg in [j13], short leg in [j15].',add:[{kind:'led',id:'CAPLED',legs:{long:'j13',short:'j15'},colour:'#ff5a5a'}]},
  {text:'<b>Back to 0 V.</b> A wire from [h15] to the top − rail.',add:[wire('h15','-t17','black')]},
  {text:'Check the stripe again: it’s on the 0 V side. Keep your face clear. Supply <b>on</b>, then hold the button for 5 seconds.',add:[]}],
 done:`Let go, and the light fades over about ${usual?'15 seconds':near(3*rc)}.`,
 wrong:`No light? Check the LED’s long leg is in j13. Can getting warm? Supply off at once: it’s backwards. To empty it: supply off, then hold the spare 1 kΩ across its legs for ${empty} seconds.`,
 schematic:[...fillDrawn,{kind:'can',step:1,id:'C',legs:{plus:'360,270',minus:'360,450'},value},
  {kind:'resistor',step:6,id:'R2',legs:{a:'540,270',b:'540,365'},value:'1 kΩ'},{kind:'led',step:7,id:'CAPLED',legs:{long:'540,365',short:'540,450'},colour:'#ff5a5a'},line(8,null,'540,450','540,470')],
 currents:[
  {title:'Just pressed',answer:'23 mA',light:'',alt:'Just pressed. 23 milliamps rushes into the capacitor. The LED gets none.',
   lines:['The capacitor is empty, at 0 V, so the 220 Ω gets all 5 V: 5 ÷ 220 = 23 mA.',`The LED gets nothing yet. It needs about 1.8 V, which takes ${usual?'half a second':near(-IN*F*Math.log(1-DROP/5),1)}.`],
   flows:[RUSH,RUSH_BACK,{kind:'none',at:[455,250],label:'0 mA'}]},
  {title:'Full',answer:'2.6 mA',light:'on',alt:'Full. 2.6 milliamps goes through the LED and none into the capacitor.',
   lines:['It stops at about 4.4 V, and no more goes in.','What still flows goes past it, through both resistors and the LED: (5 − 1.8) ÷ 1,220 = 2.6 mA.'],
   flows:[big([455,250],'2.6 mA','60,50','170,50','170,270','540,270','540,470','60,470'),{kind:'none',at:[425,410],label:'0 mA'}]},
  {title:'Let go',answer:'2.6 mA, falling',light:'on',alt:'Let go. The capacitor now feeds the LED, starting at 2.6 milliamps and falling.',
   lines:['The supply is cut off, so the capacitor feeds the light. Current comes out of the plus leg.',`After ${near(rc)} it’s down to about 1 mA.`],
   flows:[big([455,250],'2.6 mA','360,350','360,270','540,270','540,470','360,470','360,370'),{kind:'none',at:[265,250],label:'0 mA'}]}],
 currentNote:'Arrows go from + to −. Worked out, not measured, taking the LED as 1.8 V.',
 probe:{tip:'d13',clip:'d16',tag:[186,130],settings:usual?['2 s','Roll','on']:[fall.across,'Trigger','Normal, falling, 4 V'],screens:usual?[
   {alt:'The trace climbs quickly from 0 to 4.4 volts while the button is held, then falls slowly after it is let go.',from:-2,across:2,trace:t=>t<0?0:volts(t),lines:[0,HOLD],notes:[[.3,6.5,'press'],[5.3,6.5,'let go'],[1.1,2.4,'fills fast'],[9,3.6,'fades slowly'],[5.3,4.75,'about 4.4 V'],[17.7,1.2,'flattens near 1.8 V','end']]},
   {alt:`One cursor is where the trace starts to fall, at ${top.toFixed(1)} volts. The other is 4.7 seconds later, at 2.8 volts.`,from:-2,across:2,trace:t=>t<0?0:volts(t),lines:[HOLD,HOLD+OUT*C],dots:[HOLD,HOLD+OUT*C],notes:[[4.7,4.75,top.toFixed(1)+' V','end'],[10.1,3,volts(HOLD+OUT*C).toFixed(1)+' V'],[7.35,6.5,'4.7 s','middle']]}]:fall.screens,
  note:MAYBE,steps:[
  {title:'Where to attach',answer:'d13 and d16',lines:['Supply off. Hook the tip on the 220 Ω’s bare leg at d13, the capacitor’s plus side. Push a short wire into d16, its 0 V side, and put the clip on that.','Only ever clip to 0 V: the clip joins to earth inside the scope.']},
  {title:'Set it up',lines:[usual?'Press Roll, so it draws as it happens. This is too slow to watch the usual way.':'The trigger tells it when to draw: as the voltage falls past 4 V. That’s just after you let go.']},
  {title:'What you’ll see',lines:usual?['Supply on, and hold the button for 5 seconds. It jumps up fast, then levels off. Let go, and it slides down.','Press Run/Stop to freeze it.']:['Supply on, and hold the button for 5 seconds. Let go, and it draws the fall.']},
  {title:'Measure the fade',answer:near(rc),lines:[`Put one cursor where it starts to fall, and one ${near(rc)} later. That’s one R × C: 1,000 Ω × ${+F.toFixed(6)} F.`,'It’s falling towards the LED’s 1.8 V, not 0. So 63% of that 2.6 V drop has gone.']}]}};
};
const ceramic=n=>{
 const two=NANO[n]===440,value=NANO[n]+' nF',one=two?'220 nF':value,code=CODE[n],F=NANO[n]/1e9,rc=1e6*F,seen=rc/1.1,fall=letGo(5,0,seen);
 return {...ALIKE,beat:1,
 alt:`A button fills ${two?'two 220 nanofarad capacitors, side by side,':`a ${NANO[n]} nanofarad capacitor`} through 220 ohms. 1 megohm empties ${two?'them':'it'}.`,
 kit:[two?['2','220 nF ceramics, printed 224']:['1',`${value} ceramic, printed ${code}`],['1','push button'],['1','220 Ω'],['1','1 MΩ'],['1','breadboard'],['3','wires'],['1','oscilloscope']],
 steps:[
  {text:START_LINE,add:[]},
  {text:`<b>Capacitor.</b> The one printed ${code}. Its legs go in [a13] and [a15]. Either way round: this kind has no plus or minus.`,add:[{kind:'cap',id:'C',legs:{a:'a13',b:'a15'},value:code}]},
  ...two?[{text:'<b>Second capacitor.</b> Right beside the first: legs in [b13] and [b15]. Now both ends of the two are joined.',add:[{kind:'cap',id:'C2',legs:{a:'b13',b:'b15'},value:code}]}]:[],
  {text:'<b>Back to 0 V.</b> A wire from [e15] to the top − rail.',add:[wire('e15','-t17','black')]},
  ...fillBoard,
  {text:'<b>Empty.</b> 1 MΩ from [e13] over the gap to [i13]. It lets the charge out slowly enough to see.',add:[{kind:'resistor',id:'R2',legs:{a:'e13',b:'i13'},value:'1 MΩ'}]},
  {text:'<b>Back to 0 V.</b> A wire from [j13] to the top − rail.',add:[wire('j13','-t13','black')]},
  {text:'Check nothing joins + straight to −. Supply <b>on</b>. Nothing lights up on this one: the scope shows it working.',add:[]}],
 done:`Press, and it fills at once. Let go, and it’s empty about ${near(5*seen)} later.`,
 wrong:'Trace stays at 0 V? Check the red wire is in j5 and the 220 Ω is in d7 and d13. Never falls? Check the 1 MΩ, and its wire from j13 to −. It empties itself, so there’s nothing to do afterwards.',
 schematic:[...fillDrawn.map(o=>two&&o.step>1?{...o,step:o.step+1}:o),{kind:'cap',step:1,id:'C',legs:{a:'360,270',b:'360,450'},value:one,side:-1},
  ...two?[line(2,null,'360,270','450,270'),{kind:'cap',step:2,id:'C2',legs:{a:'450,270',b:'450,450'},value:one,side:-1},line(2,null,'450,450','450,470','360,470')]:[],
  {kind:'resistor',step:two?7:6,id:'R2',legs:{a:'540,270',b:'540,450'},value:'1 MΩ'},line(two?8:7,null,'540,450','540,470')],
 currents:[
  {title:'Just pressed',answer:'23 mA',light:'',alt:`Just pressed. 23 milliamps rushes into the capacitor${two?'s':''}, and none through the 1 megohm.`,
   lines:['Empty means 0 V, so all 5 V is across the 220 Ω: 5 ÷ 220 = 0.023 A, or 23 mA. The 1 MΩ gets 0 V, so nothing flows in it.',`As ${two?'they fill':'it fills'}, less voltage is left for the 220 Ω, so the current drops. Full after 5 × 220 Ω × ${value} = ${near(5*IN*F)}.`],
   flows:[RUSH,RUSH_BACK,...two?[big([0,0],'','360,270','450,270','450,350'),big([0,0],'','450,370','450,470','360,470')]:[]]},
  {title:'Full, still holding',answer:'5 µA',light:'',alt:`Full. 5 microamps goes through both resistors and none into the capacitor${two?'s':''}.`,
   lines:['No more goes in. What’s left goes through both resistors, one after the other: 220 + 1,000,000 = 1,000,220 Ω.','5 ÷ 1,000,220 = 0.000005 A, or 5 µA. It keeps flowing for as long as you hold the button.'],
   flows:[big([455,250],'5 µA','60,50','170,50','170,270','540,270','540,470','60,470'),{kind:'none',at:[two?405:425,430],label:'0'}]},
  ...[['Let go','5 µA','5 µA',[`The supply is cut off, so the capacitor${two?'s push':' pushes'} the current instead. At first that’s 5 V ÷ 1 MΩ = 5 µA.`,two?'Two don’t push more current. They hold twice the charge, so it lasts twice as long.':'A bigger capacitor wouldn’t push more current. It holds more charge, so it would last longer.']],
   [near(rc)+' after letting go','1.84 µA','1.84 µA',[`${two?'Side by side they add up: 220 + 220 = 440 nF. ':''}One R × C is 1 MΩ × ${value} = ${near(rc)}. By then 63% has gone and 36.8% is left: 5 × 0.368 = 1.84 V.`,'1.84 V ÷ 1 MΩ = 1.84 µA. Less voltage pushes less current, so it keeps slowing down.']]].map(([title,answer,label,lines])=>({title,answer,light:'',lines,alt:`${title}. The capacitor${two?'s feed':' feeds'} the 1 megohm: ${label.replace('µA','microamps')}.`,
   flows:[big([455,250],label,'360,350','360,270','540,270','540,470','360,470','360,370'),...two?[big([0,0],'','450,350','450,270'),big([0,0],'','450,470','450,370')]:[],{kind:'none',at:[265,250],label:'0'}]}))],
 currentNote:'Arrows go from + to −. Worked out, not measured, with no scope attached.',
 probe:{tip:'d13',clip:'d15',tag:[186,130],settings:[fall.across,'Trigger','Normal, falling, 4 V'],screens:fall.screens,note:MAYBE,steps:[
  {title:'Where to attach',answer:'d13 and d15',lines:['Supply off. Hook the tip on the 220 Ω’s bare leg at d13. Push a short wire into d15, the 0 V side, and put the clip on that.','Only ever clip to 0 V: the clip joins to earth inside the scope.']},
  {title:'Set it up',lines:['The trigger tells it when to draw: as the voltage falls past 4 V. That’s just after you let go.']},
  {title:'What you’ll see',lines:['Supply on. Press the button, then let go. It draws the fall: fast at first, then slower.']},
  {title:'Measure the fall',answer:near(seen),lines:[`One R × C is 1 MΩ × ${value} = ${near(rc)}. By then 63% has gone, so 5 × 0.368 = 1.84 V is left.`,`Expect nearer ${near(seen)}. The probe is 10 MΩ beside your 1 MΩ, which acts like 0.91 MΩ: 0.91 MΩ × ${value} = ${near(seen)}.`]}]}};
};
const example=()=>chosen.kind?ceramic(chosen.ceramic):bigCan(chosen.can);
const keep=()=>{Object.assign(window.circuits.capacitor,example());try{localStorage.setItem(KEPT,JSON.stringify(chosen))}catch{}};
// The choice sits at the top of the Example tab, whichever view is open. It goes back in each time the page redraws its panel.
const chooser=()=>{
 const panel=document.querySelector('#panel');
 if(!location.hash.startsWith('#capacitor')||panel?.querySelector('#which')||document.querySelector('#tabExample')?.getAttribute('aria-selected')!=='true')return;
 const sizes=chosen.kind?NANO.map((n,i)=>n===440?'440 nF: two 224s side by side':`${n} nF, printed ${CODE[i]}`):SIZE.map(n=>n+' µF'),view=()=>history.state?.tab||'Build';
 panel.insertAdjacentHTML('afterbegin',`<div id="which" style="display:flex;flex-wrap:wrap;gap:8px;align-items:center"><div class="views" role="group" aria-label="Which capacitor">${['Big can','Ceramic'].map((s,i)=>`<button data-kind="${i}" aria-pressed="${i===chosen.kind}">${s}</button>`).join('')}</div><select aria-label="Capacitor size" style="flex:1 1 130px;min-width:0;padding:7px 10px;font-size:14px;background:#0d141d;color:#edf7ff;border:1px solid #304154;border-radius:7px">${sizes.map((s,i)=>`<option value="${i}"${i===(chosen.kind?chosen.ceramic:chosen.can)?' selected':''}>${s}</option>`).join('')}</select></div>`);
 const box=panel.querySelector('#which');
 box.onclick=e=>{
  e.stopPropagation();
  const b=e.target.closest('button');if(!b||+b.dataset.kind===chosen.kind)return;
  const tab=view(),open=panel.querySelector('[data-pick][aria-pressed=true]')?.dataset.pick;
  chosen.kind=+b.dataset.kind;keep();
  // The other circuit starts from the top, so you never land half way through it.
  try{localStorage.setItem('ink.build.capacitor.v2',0)}catch{}
  window.partPage(document.querySelector('main'),window.sensorPages.find(s=>s.id==='capacitor'));window.openTab(tab,open);
  chooser();document.querySelector(`#which [data-kind="${chosen.kind}"]`).focus();
 };
 box.querySelector('select').onchange=e=>{chosen[chosen.kind?'ceramic':'can']=+e.target.value;keep();window.openTab(view());chooser();document.querySelector('#which select').focus()};
};
if(typeof document!=='undefined')new MutationObserver(chooser).observe(document.querySelector('main'),{childList:true,subtree:true});
// --- Which type, and what size. Sizes are in farads; the ones you can buy go 1, 2.2, 4.7 and then ten times bigger.
const TWO_PI=2*Math.PI,plain=n=>n.toLocaleString('en-GB',{maximumSignificantDigits:3}),farads=F=>F<.9995e-9?plain(F*1e12)+' pF':F<.9995e-6?plain(F*1e9)+' nF':+(F*1e6).toPrecision(3)+' µF';
const SHOP=[-12,-11,-10,-9,-8,-7,-6,-5,-4,-3,-2].flatMap(p=>[1,2.2,4.7].map(n=>+(n+'e'+p))),nextUp=F=>SHOP.find(s=>s>=F*.999),nearest=F=>SHOP.reduce((a,b)=>Math.abs(Math.log(b/F))<Math.abs(Math.log(a/F))?b:a);
const TYPES=[
 {name:'Ceramic',from:1e-12,to:1e-5,colour:BLUE,good:['Beside a chip’s power pins','Smoothing fast noise','Calming a bouncing button'],bad:'Exact timing, unless marked C0G',art:`<path d="M118 178V262M172 178V262" stroke="#c8d3da" stroke-width="7" stroke-linecap="round"/><circle cx="145" cy="135" r="55" fill="#c9822f" stroke="#ffc07a" stroke-width="3"/>${T(145,145,'104',mid+'fill:#190d00;font-weight:700;font-size:28px')}`},
 {name:'Electrolytic',from:1e-6,to:1e-2,colour:'#ffb45e',good:['Steadying motors and servos','Smoothing a power supply','Passing sound to a speaker'],bad:'Exact timing, or running on AC',art:`<path d="M122 218V270M168 218V256" stroke="#c8d3da" stroke-width="7" stroke-linecap="round"/><rect x="95" y="66" width="100" height="152" rx="10" fill="#243447" stroke="#ffb45e" stroke-width="3"/><rect x="164" y="69" width="22" height="146" fill="#c4d2dc"/>${[92,132,172].map(y=>`<path d="M169 ${y}h12" stroke="#05070d" stroke-width="4"/>`).join('')}`},
 {name:'Film',from:1e-9,to:1e-5,colour:'#5fe0a0',good:['Setting an exact time','Filters','Good sound, in audio'],bad:'Tight spaces: it’s big for its value',art:`<path d="M108 190V262M182 190V262" stroke="#c8d3da" stroke-width="7" stroke-linecap="round"/><rect x="85" y="90" width="120" height="100" rx="7" fill="#7a2f3a" stroke="#e58a96" stroke-width="3"/>${T(145,150,'0.1 µF',mid+'fill:#fff;font-weight:700;font-size:24px')}`}];
const ranges=lit=>{const x=F=>165+(Math.log10(F)+12)*47;return `${[['1 pF',1e-12],['1 nF',1e-9],['1 µF',1e-6],['1000 µF',1e-3]].map(([s,F])=>L(`M${x(F)} 352V466`,'#2b3c4e',1.5)+T(x(F),490,s,mid+'font-size:17px')).join('')}${TYPES.map((t,i)=>{const on=lit===null||lit===i;return T(152,374+i*38,t.name,`text-anchor:end;font-size:19px;fill:${on?'#edf7ff':'#8fa6b7'}`)+`<rect x="${x(t.from)}" y="${356+i*38}" width="${x(t.to)-x(t.from)}" height="24" rx="5" fill="${t.colour}" opacity="${on?1:.25}"/>`}).join('')}`};
const pickType=()=>{
 const ask=(y,q,yes,colour)=>`<rect x="36" y="${y}" width="330" height="70" rx="9" fill="#141c27" stroke="#9cb4c6" stroke-width="2.5"/>${word(201,y+43,q)}${L(`M366 ${y+35}h70m-14 -9l14 9l-14 9`,GOLD,4)}${T(398,y+22,'yes',`${mid}fill:${GOLD};font-weight:600`)}<rect x="442" y="${y}" width="196" height="70" rx="9" fill="#0d141d" stroke="${colour}" stroke-width="3"/>${word(540,y+43,yes,`fill:${colour}`)}`,no=y=>L(`M201 ${y}v38m-9 -12l9 12l9 -12`,GOLD,4)+T(220,y+25,'no',`fill:${GOLD};font-weight:600`);
 return frame('Must the value be exact? Use film. If not, is it 1 microfarad or more? Use electrolytic. If not, use ceramic.',`${ask(34,'Must the value be exact?','Film',TYPES[2].colour)}${no(106)}${ask(148,'Is it 1 µF or more?','Electrolytic',TYPES[1].colour)}${no(220)}<rect x="103" y="262" width="196" height="62" rx="9" fill="#0d141d" stroke="${BLUE}" stroke-width="3"/>${word(201,301,'Ceramic',`fill:${BLUE}`)}${ranges(null)}`);
};
const rare=()=>frame('Tantalum packs a lot into a small space, and must go the right way round. A supercapacitor keeps a clock running with the power off.',`${L('M335 40V480','#2b3c4e',2)}${word(168,72,'Tantalum','font-size:27px')}${word(502,72,'Supercapacitor','font-size:27px')}
<path d="M145 235V320M191 235V300" stroke="#c8d3da" stroke-width="7" stroke-linecap="round"/><path d="M168 110C225 110 228 235 191 240H145C108 235 111 110 168 110Z" fill="#d9a72c" stroke="#ffe08a" stroke-width="3"/>${T(142,218,'+','fill:#190d00;font-weight:700;font-size:34px')}
<path d="M462 235V320M542 235V320" stroke="#c8d3da" stroke-width="7" stroke-linecap="round"/><rect x="427" y="130" width="150" height="105" rx="16" fill="#243447" stroke="#9cb4c6" stroke-width="3"/>${T(502,192,'1 F 5.5 V',mid+'fill:#fff;font-weight:700;font-size:23px')}
${word(168,376,'a lot in a small space')}${word(168,410,'+ mark goes to plus',`fill:${GOLD}`)}${word(168,440,'backwards, it can catch fire',`fill:${RED};font-size:19px`)}${word(502,376,'keeps a clock going')}${word(502,410,'with the power off')}${word(502,440,'low voltage only',`fill:${GOLD};font-size:19px`)}`);
const typePicture=step=>{
 if(step===0)return {svg:pickType()};
 if(step===4)return {svg:rare()};
 const i=step-1,t=TYPES[i];
 return {svg:frame(`${t.name}. Good for: ${t.good.join(', ')}. Not for: ${t.bad}.`,`${t.art}${T(268,72,'Good for',`fill:${t.colour};font-weight:700;font-size:22px`)}${t.good.map((s,n)=>L(`M270 ${104+n*38}l7 8l13 -17`,'#5fe0a0',4)+T(302,112+n*38,s,'fill:#edf7ff;font-size:22px')).join('')}${T(268,244,'Not for',`fill:${RED};font-weight:700;font-size:22px`)}${L('M271 266l16 16m0 -16l-16 16',RED,4)}${T(302,282,t.bad,'fill:#edf7ff;font-size:19px')}${L('M28 322H642','#223040',1.5)}${ranges(i)}`)};
};
// --- Three sums, each with a picture of what the size does.
const WAIT=[.001,.01,.05,.1,.22,.5,1],THROUGH=[1000,1e4,1e5,1e6],INTO=[8,1000,1e4,1e5],NOTE=[20,50,100,200,500,1000];
const ohm=n=>n>=1e6?n/1e6+' MΩ':n>=1000?n/1000+' kΩ':n+' Ω',kind=F=>F>=.999e-6?'electrolytic':'ceramic';
const graph=(alt,up,title,foot,ticks,inside)=>frame(alt,`${up.map(([y,s])=>L(`M86 ${y}H620`,'#223040',1.5)+T(76,y+5,s,'text-anchor:end')).join('')}${T(86,44,title,'fill:#edf7ff;font-weight:600;font-size:19px')}${ticks.map(([x,s])=>T(x,448,s,mid)).join('')}${T(353,490,foot,mid+'fill:#dbe7ee')}${inside}`);
const sizePicture=(step,{amps:mA,sag,wait,through,into,note})=>{
 if(step===0){
  const F=mA/1000*.001/sag,buy=nextUp(F),y=v=>420-v*68,x=t=>86+t*106,fall=mA/1000*.001/buy;
  return {svg:graph(`With ${farads(buy)} the 5 volts dips by ${fall.toFixed(2)} volts in 1 millisecond.`,[0,1,2,3,4,5].map(v=>[y(v),v+' V']),'The 5 V supply during the gulp','Time since the motor started',[0,1,2,3,4,5].map(t=>[x(t),t+' ms']),
   `<rect x="86" y="${y(5)}" width="534" height="${sag*68}" fill="#5fe0a0" opacity=".14"/>${T(612,y(5-sag)+22,`the dip you’ll allow: ${sag.toFixed(1)} V`,'text-anchor:end;fill:#5fe0a0;font-size:18px')}${L(`M86 ${y(5)}L${x(1)} ${y(5-fall)}H620`,BLUE,4)}<circle cx="${x(1)}" cy="${y(5-fall)}" r="8" fill="${GOLD}"/>${T(x(1),y(5-fall)+(sag>.6?-16:58),(5-fall).toFixed(2)+' V',`fill:${GOLD};font-weight:700;font-size:20px`)}`),
  says:`${mA/1000} A × 0.001 s ÷ ${sag.toFixed(1)} V = ${plain(F)} F = ${farads(F)}. Buy ${farads(buy)}, ${kind(buy)}.`};
 }
 if(step===1){
  const t=WAIT[wait],R=THROUGH[through],F=t/R,buy=nearest(F),real=R*buy,span=t*5,y=v=>420-v*68,x=s=>86+s/span*534;
  return {svg:graph(`With ${farads(buy)} it reaches 3.16 volts after ${near(real)}.`,[0,1,2,3,4,5].map(v=>[y(v),v+' V']),'Voltage on it, filling from 5 V','Time',[0,1,2,3,4,5].map(n=>[x(n*t),n?time(+(n*t).toPrecision(3)):'0']),
   `${L(`M${Array.from({length:101},(_,i)=>`${x(i/100*span).toFixed(1)} ${y(5*(1-Math.exp(-i/100*span/real))).toFixed(1)}`).join('L')}`,VIOLET,4)}${L(`M86 ${y(3.16)}H${x(real)}V420`,GOLD,2,'stroke-dasharray="6 6"')}<circle cx="${x(real)}" cy="${y(3.16)}" r="8" fill="${GOLD}"/>${T(x(real)+16,y(3.16)+26,'63%, at '+near(real),`fill:${GOLD};font-weight:700;font-size:20px`)}`),
  says:`${plain(t)} s ÷ ${R.toLocaleString('en-GB')} Ω = ${plain(F)} F = ${farads(F)}. Nearest you can buy: ${farads(buy)}, ${kind(buy)}.`};
 }
 if(step===2){
  const R=INTO[into],f=NOTE[note],F=1/(TWO_PI*R*f),buy=nextUp(F),corner=1/(TWO_PI*R*buy),x=h=>86+Math.log10(h/10)*178,y=g=>420-g*340;
  return {svg:graph(`With ${farads(buy)}, notes above about ${Math.round(corner)} hertz get through.`,[[y(0),'none'],[y(.5),'half'],[y(1),'all']],'How much of each note gets through','low notes on the left, high notes on the right',[[x(10),'10 Hz'],[x(100),'100 Hz'],[x(1000),'1 kHz'],[x(10000)-14,'10 kHz']],
   `${L(`M${Array.from({length:101},(_,i)=>{const h=10**(1+i*.03);return `${x(h).toFixed(1)} ${y(1/Math.hypot(1,corner/h)).toFixed(1)}`}).join('L')}`,VIOLET,4)}${L(`M${x(f)} 80V420`,GOLD,2,'stroke-dasharray="6 6"')}<circle cx="${x(f)}" cy="${y(1/Math.hypot(1,corner/f))}" r="8" fill="${GOLD}"/>${T(x(f)+(f>300?-14:14),400,`your lowest: ${f} Hz`,`fill:${GOLD};font-weight:700;font-size:20px;paint-order:stroke;stroke:#0d141d;stroke-width:6px;${f>300?'text-anchor:end':''}`)}`),
  says:`1 ÷ (6.28 × ${R.toLocaleString('en-GB')} × ${f}) = ${plain(F)} F = ${farads(F)}. Buy ${farads(buy)}, ${kind(buy)}.`};
 }
 return {svg:frame('A chip with a 100 nanofarad ceramic capacitor right beside it, from its power pin to its 0 volt pin.',`<rect x="190" y="150" width="190" height="230" rx="8" fill="#1a2430" stroke="#9cb4c6" stroke-width="3"/>${word(285,275,'a chip','font-size:26px')}${[190,240,290,340].map(y=>L(`M190 ${y}h-34`,'#c8d3da',9)+L(`M380 ${y}h34`,'#c8d3da',9)).join('')}${L('M414 190H520V245M414 340H520V285','#b9c6cf',4)}<circle cx="520" cy="265" r="34" fill="#c9822f" stroke="#ffc07a" stroke-width="3"/>${T(520,273,'104',mid+'fill:#190d00;font-weight:700;font-size:23px')}${word(470,170,'power pin',`fill:${RED}`)}${word(470,376,'0 V pin',`fill:${BLUE}`)}${word(585,262,'100 nF','text-anchor:start;font-size:19px').replace('x="585"','x="562"')}${word(335,450,'as close to the chip as you can get it',`fill:${GOLD}`)}`),says:'One for each chip. It’s printed 104.'};
};
window.circuits.capacitor={
 lead:'Stores charge, then gives it back when it’s needed.',
 tabs:['Basics','Pins','How','Charge','Build','Fade','Types','Size','Limits'],after:['Fade','Why does it fade?'],
 links:[['two-lights.html','Project: two lights →'],['bench-safety.html#Empty','Empty one safely →'],['choosing-capacitors.html','How to choose a capacitor →'],['rc-circuit.html','RC circuit →'],['bench-builds.html#radar','Project: sweeping radar →'],['https://www.adafruit.com/product/1589','This one: Adafruit 1589 →']],
 pins,unnumbered:true,pinPicture,
 ...example(),
 specs:[['Value','Charge this one stores for each volt','4700 µF'],['Voltage','The most this one takes','10 V'],['On 5 V','What to choose','10 V or more, not 6.3 V'],['One servo','What helps a small one','470 µF or more'],['Tolerance','How far off it may be','often 20%']],
 pages:{
  Basics:{steps:[
    {title:'What it does',lines:['It stores electric charge. Connect a supply and it fills. Take the supply away, and it can give that charge back.','It fills and empties far faster than a battery, but holds far less.']},
    {title:'How it holds it',lines:['Inside are two sheets of metal, very close but never touching. Plus charge gathers on one, minus on the other.','Take the supply away and the charge stays.']},
    {title:'What it’s for',link:['choosing-capacitors.html','How to choose a capacitor →'],lines:['It steadies a supply, times things, smooths out noise, and blocks a steady voltage while letting sound through.']},
    {title:'Be careful: one way round',lines:['This kind has a plus and a minus. The striped side goes to 0 V. Backwards, it heats up and can burst.']}],
   picture:step=>({svg:[does,plates,jobs,ways][step]()})},
  Fade:{steps:[
    {title:'Filling',answer:'about 1 s',set:{ft:1},lines:['220 Ω × 0.0047 F = 1.03 s, to get 63% of the way.','The light takes a share, so it stops near 4.4 V, not 5 V.']},
    {title:'Fading',answer:'about 15 s',set:{ft:9.7},lines:['Now it empties through 1 kΩ: 1,000 × 0.0047 = 4.7 s.','Every 4.7 s, the current drops to 37% of what it was. After three of those, 5% is left.']},
    {title:'Why that’s an estimate',set:{ft:20},link:['rc-circuit.html','Why it curves: RC circuit →'],lines:['An LED isn’t a resistor. It keeps about 1.8 V, and less as it dims, so a faint glow can last longer.']},
    {title:'Empty it',answer:'25 s',set:{ft:30},lines:['The light leaves over 1 V behind. Supply off, then 1 kΩ across the legs for 25 seconds. Never short them: it can spark.']}],
   sliders:[{id:'ft',name:'Time since you pressed',min:0,max:30,step:.1,value:1,show:t=>t.toFixed(1)+' s'}],picture:fade},
  Charge:{steps:[
    {title:'One R × C',answer:'63%',lines:['Multiply the resistor it fills through by the capacitor, and you get a time. After that long it’s 63% full, nearly two thirds.']},
    {title:'How long to charge?',answer:'5 × R × C',lines:['To get close to 100%, wait for five of them. Five is the first whole number past 99%, so people call that full.']},
    {title:'How long to discharge?',answer:'5 × R × C',lines:['The same sum, but now R is the resistor it empties through. That’s often a different one, so the two times can differ.']},
    {title:'Why it slows down',lines:['Filling, the gap below the supply does the pushing, and it shrinks. Emptying, its own voltage pushes, and that drops too.']}],
   sliders:[{id:'res',name:'Resistor, R',min:0,max:4,step:1,value:2,show:i=>['220 Ω','1 kΩ','10 kΩ','100 kΩ','1 MΩ'][i]},{id:'cap',name:'Capacitor, C',min:0,max:4,step:1,value:2,show:i=>MICRO[i]+' µF'}],picture:charge},
  Types:{steps:[
    {title:'Which one do I need?',lines:['Work out the size first, on the Size tab. Then ask these two questions.','Last, the voltage: pick one marked for about twice your supply, so 10 V on 5 V.']},
    {title:'Ceramic',answer:'small and fast',lines:['The everyday one. It reacts quickest, so it goes right beside chips. It fits either way round. The Velleman set is all ceramic.']},
    {title:'Electrolytic',answer:'big and cheap',lines:['For when you need lots of charge. Stripe to 0 V. Its value can be 20% out, and it’s too slow for very fast noise.']},
    {title:'Film',answer:'accurate',lines:['For when the value is the answer, like a timer that has to be right. It hardly drifts, and fits either way round.']},
    {title:'Two you’ll rarely need',link:['choosing-capacitors.html','Every job and type, side by side →'],lines:['Tantalum and supercapacitors do special jobs. Skip them until a project asks for one.']}],
   picture:typePicture},
  Size:{steps:[
    {title:'Steady a supply',answer:'I × t ÷ dip',set:{amps:500,sag:.5},lines:['A motor grabs current for about 1 ms before the supply catches up. How far may the voltage dip? Multiply current by time, then divide by the dip. Round up.'],sliders:[{id:'amps',name:'Gulp',min:100,max:1000,step:50,value:500,show:n=>n+' mA'},{id:'sag',name:'Dip allowed',min:.1,max:1,step:.1,value:.5,show:n=>n.toFixed(1)+' V'}]},
    {title:'Set a time',answer:'t ÷ R',set:{wait:4,through:3},lines:['R × C is the time to 63%. So turn it round: divide the time you want by the resistor. That’s how the ceramic example gets 0.22 s. Must it be exact? Use film.'],sliders:[{id:'wait',name:'Time',min:0,max:WAIT.length-1,step:1,value:4,show:i=>time(WAIT[i])},{id:'through',name:'Resistor',min:0,max:THROUGH.length-1,step:1,value:3,show:i=>ohm(THROUGH[i])}]},
    {title:'Pass sound, block DC',answer:'1 ÷ (6.28 × R × f)',set:{into:0,note:2},lines:['R is what it feeds: 8 Ω for a speaker. f is the lowest note you want. Too small, and you lose the bass. Round up.'],sliders:[{id:'into',name:'Feeds',min:0,max:INTO.length-1,step:1,value:0,show:i=>ohm(INTO[i])},{id:'note',name:'Lowest note',min:0,max:NOTE.length-1,step:1,value:2,show:i=>NOTE[i]+' Hz'}]},
    {title:'Beside a chip',answer:'100 nF',lines:['No sum needed. A chip takes tiny, very fast sips, and 100 nF ceramic is the usual answer.']}],
   picture:sizePicture},
  How:{steps:[
    {title:'What’s in the can',lines:['Two strips of aluminium foil, rolled up with paper between them. The paper is soaked in a liquid that conducts.']},
    {title:'The skin is the gap',lines:['Aluminium oxide on the plus foil. It doesn’t conduct. It’s only tens of millionths of a millimetre thick, and a thinner gap holds more charge.']},
    {title:'Right way round',lines:['Plus on that foil keeps the skin whole. The voltage and the liquid even grow it back over tiny flaws.']},
    {title:'Backwards',lines:['The skin stops blocking. Even a volt or two the wrong way lets real current through, and the liquid heats up.']},
    {title:'Why it bursts',lines:['Gas builds up in a sealed can. Larger ones have grooves on top, made to split. Hot liquid can come out.']},
    {title:'What the voltage means',lines:['A thicker skin blocks more volts. Go over the number printed on it and the skin can break through.']}],
   picture:step=>({svg:skin(step)})}}};
})();
