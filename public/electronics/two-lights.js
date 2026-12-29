// Two lights and a capacitor: one light shows it filling, the other shows it emptying. Shared drawing code is in board.js.
(()=>{
const {svg,T,frame}=window.bench,BLUE='#8dd4ff',GOLD='#ffd257',RED='#ff5a5a',VIOLET='#b48cff',WIRE='#b9c6cf',mid='text-anchor:middle;';
const L=(d,colour=WIRE,w=2.5,o='')=>`<path d="${d}" fill="none" stroke="${colour}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${o}/>`,word=(x,y,s,o='')=>T(x,y,s,`${mid}fill:#edf7ff;font-weight:600;font-size:21px;${o}`);
const wire=(a,b,colour,id)=>({kind:'wire',id,legs:{a,b},colour}),ohm=(id,a,b,value)=>({kind:'resistor',id,legs:{a,b},value}),led=(id,long,short)=>({kind:'led',id,legs:{long,short},colour:RED});
const line=(step,id,...points)=>({kind:'line',step,id,points}),rail=(sign,...points)=>({kind:'line',step:0,rail:sign,points});
// --- The sums. Each red LED is taken as a steady 1.8 V. Volts, kilohms and milliamps, with time in seconds.
const C=.0047,DROP=1.8,FILL=1000,DUMP=220,TOP=5-DROP,PRESS=20,FREE=24;
const LEVEL=(TOP/FILL+DROP/DUMP)/(1/FILL+1/DUMP),QUICK=C*FILL*DUMP/(FILL+DUMP),SLOW=C*FILL;
const climb=(from,t)=>TOP-(TOP-from)*Math.exp(-t/SLOW),drop=t=>LEVEL+(climb(0,PRESS)-LEVEL)*Math.exp(-t/QUICK);
const volts=t=>t<=0?0:t<=PRESS?climb(0,t):t<=FREE?drop(t-PRESS):climb(drop(FREE-PRESS),t-FREE),held=t=>t>=PRESS&&t<=FREE;
const first=t=>(TOP-volts(t))/FILL*1000,second=t=>held(t)?(volts(t)-DROP)/DUMP*1000:0;
const ma=i=>i<.1?'under 0.1 mA':i.toFixed(1)+' mA',glow=i=>i<.05?0:Math.min(1,.15+.85*Math.sqrt(i/6.4));
if(typeof document!=='undefined')document.head.append(Object.assign(document.createElement('style'),{textContent:`.twolights [data-id="L1"] .glow{animation:lightFill 12s linear infinite}.twolights [data-id="L2"] .glow{animation:lightEmpty 12s linear infinite}
@keyframes lightFill{0%{opacity:.35}25%{opacity:.18}50%{opacity:.08}74%{opacity:.03}76%{opacity:.2}85%{opacity:.3}100%{opacity:.35}}@keyframes lightEmpty{0%,74%{opacity:0}75%{opacity:.6}83%{opacity:.38}92%{opacity:.28}99%{opacity:.26}100%{opacity:0}}
.bothlit .glow{opacity:.25}.firstlit [data-id="L1"] .glow,.secondlit [data-id="L2"] .glow{opacity:.5}@media(prefers-reduced-motion:reduce){.twolights [data-id] .glow{animation:none;opacity:.3}}`}));
// --- The whole idea in one picture: a store in the middle, with a light on the way in and one on the way out.
const scene=(v,i1,i2,pressed,note)=>{
 const h=v/5*230,lamp=(x,i,name)=>`<circle cx="${x}" cy="200" r="58" fill="${RED}" opacity="${(glow(i)*.35).toFixed(2)}"/><circle cx="${x}" cy="200" r="32" fill="${RED}" fill-opacity="${(.12+.88*glow(i)).toFixed(2)}" stroke="${RED}" stroke-width="3"/>${word(x,290,name)}${word(x,320,ma(i),`fill:${i<.1?'#9db2c0':GOLD}`)}`,arrow=(x,on)=>L(`M${x} 200h34m-13 -9l13 9l-13 9`,on?GOLD:'#304154',4);
 return frame(`The capacitor is at ${v.toFixed(1)} volts. The filling light has ${ma(i1)} and the emptying light ${ma(i2)}.`,`${L('M20 200H98M162 200H275M395 200H508M572 200H650','#3a4b5c',3)}${lamp(130,i1,'filling light')}${lamp(540,i2,'emptying light')}${arrow(216,i1>=.1)}${pressed?arrow(456,i2>=.1):''}
<rect x="275" y="85" width="120" height="240" rx="14" fill="#0a1017" stroke="#9cb4c6" stroke-width="3"/><rect x="280" y="${(320-h).toFixed(1)}" width="110" height="${h.toFixed(1)}" rx="9" fill="#8a63d8"/>${word(335,358,'capacitor')}${word(335,60,v.toFixed(1)+' V',`font-size:30px;fill:${VIOLET}`)}${word(48,176,'+5 V',`fill:#ff6b6b;font-size:19px`)}${word(626,176,'0 V',`fill:#6fa8ff;font-size:19px`)}
<circle cx="426" cy="200" r="15" fill="${pressed?GOLD:'#101722'}" stroke="${GOLD}" stroke-width="3"/>${word(430,160,pressed?'held':'button',`fill:${GOLD};font-size:19px`)}${word(335,440,note,'font-size:25px')}`);
};
const moment=(t,note)=>scene(volts(t),first(t),second(t),held(t),note);
// --- The same thing against time: volts above, both currents below.
const graph=t=>{
 const x=s=>76+s*13.5,y=v=>300-v*50,z=i=>470-i*18,run=(f,Y,colour)=>L(`M${Array.from({length:801},(_,i)=>`${x(i/20).toFixed(1)} ${Y(f(i/20)).toFixed(1)}`).join('L')}`,colour,3.5),v=volts(t),a=first(t),b=second(t);
 return {svg:frame(`At ${t.toFixed(1)} seconds the capacitor is at ${v.toFixed(1)} volts.`,`<rect x="${x(PRESS)}" y="66" width="${x(FREE)-x(PRESS)}" height="404" fill="#e9b44c" opacity=".13"/>${word((x(PRESS)+x(FREE))/2,56,'held','fill:#e9b44c;font-size:18px')}${[0,1,2,3,4].map(n=>L(`M76 ${y(n)}H616`,'#223040',1.5)+T(66,y(n)+5,n+' V','text-anchor:end')).join('')}${T(80,56,'Capacitor, volts',`fill:${VIOLET};font-weight:600;font-size:18px`)}${T(80,338,'Filling light',`fill:${BLUE};font-weight:600;font-size:18px`)}${T(x(FREE)+12,372,'Emptying light',`fill:${GOLD};font-weight:600;font-size:18px`)}${L('M76 470H616','#5d7182',1.5)}${[0,3,6].map(n=>T(66,z(n)+5,n+' mA','text-anchor:end;font-size:15px')).join('')}${run(volts,y,VIOLET)}${run(first,z,BLUE)}${L(`M${x(PRESS)} 470${Array.from({length:81},(_,i)=>`L${x(PRESS+i/20).toFixed(1)} ${z(second(PRESS+i/20)).toFixed(1)}`).join('')}V470`,GOLD,3.5)}${[0,10,20,30,40].map(n=>T(x(n),494,n+' s',mid)).join('')}${L(`M${x(t)} 66V470`,'#fff',1.5,'stroke-dasharray="4 5"')}<circle cx="${x(t)}" cy="${y(v)}" r="7" fill="#fff"/>`),
 says:`At ${t.toFixed(1)} s: capacitor ${v.toFixed(1)} V. Filling light ${ma(a)}, emptying light ${b?ma(b):'off'}.`};
};
const SWAP=[470,1000,2200,4700],ohms=n=>n.toLocaleString('en-GB')+' Ω',big=(at,label,...path)=>({kind:'big',at,label,path});
const c=window.circuits.twolights={
 project:true,back:['projects.html','All projects'],name:'Watch a capacitor fill and empty',lead:'One light shows it filling, one shows it emptying.',
 tabs:['Goal','Parts','Plan','Build','Watch','Fix','Next'],after:['Watch','What to watch for'],
 title:'Build it in two halves: fill, then empty',columns:32,light:'twolights',
 alt:'A 4700 microfarad capacitor on a breadboard. A red LED and 1 kilohm fill it. A button, 220 ohms and a second red LED empty it.',
 kit:[['1','4700 µF 10 V capacitor'],['2','red LEDs'],['1','push button'],['2','1 kΩ (one is for emptying it)'],['1','220 Ω'],['1','breadboard'],['4','wires']],
 steps:[
  {text:'Supply <b>off</b>. Set it to 5.0 V. Its + goes to the top red rail and its − to the top blue rail. If it has a current limit, set 50 mA.',add:[]},
  {text:'<b>Capacitor.</b> The striped side is minus: that leg goes in [a16], the other in [a13]. Check it twice. Backwards, it can burst.',add:[{kind:'can',id:'C',legs:{plus:'a13',minus:'a16'},value:'4700 µF'}]},
  {text:'<b>Its 0 V.</b> A wire from [e16] to the top − rail.',add:[wire('e16','-t18','black','zero')]},
  {text:'<b>Filling light.</b> 1 kΩ from the + rail to [i5]. LED long leg in [g5], short leg in [g7].',add:[ohm('R1','+t5','i5','1 kΩ'),led('L1','g5','g7')]},
  {text:'<b>Join it on.</b> A wire from [f7] to [e13], the capacitor’s plus side.',add:[wire('f7','e13','purple','fill')]},
  {text:'<b>Test the first half.</b> Stripe on the 0 V side? Face clear? Supply <b>on</b>. The light starts bright and fades over about 15 seconds. Supply <b>off</b>, then hold the spare 1 kΩ across the capacitor’s legs for 25 seconds.',add:[]},
  {text:'<b>Button.</b> Across the gap, legs in columns 20 and 22. A wire from [d13] to [d20] joins it to the capacitor.',add:[{kind:'button',id:'SW',legs:{a:'e20',a2:'f20',b:'e22',b2:'f22'}},wire('d20','d13','yellow','press')]},
  {text:'<b>Emptying light.</b> 220 Ω from [h22] to [h27]. LED long leg in [j27], short leg in [j29]. A wire from [g29] to the top − rail.',add:[ohm('R2','h22','h27','220 Ω'),led('L2','j27','j29'),wire('g29','-t31','black','back')]},
  {text:'Check the stripe once more. Supply <b>on</b>, and wait 20 seconds for the first light to fade. Then hold the button for 4 seconds.',add:[]}],
 done:'The second light should flash bright, then dim.',
 wrong:'Nothing? Supply off, and go to the Fix tab. When you finish, supply off, then the spare 1 kΩ across the capacitor’s legs for 25 seconds.',
 size:[700,610],notes:[[84,36,'+5 V','big'],[84,596,'0 V','big']],
 schematic:[rail('+','60,50','150,50'),rail('-','60,570','330,570','520,570'),
  {kind:'can',step:1,id:'C',legs:{plus:'330,250',minus:'330,540'},value:'4700 µF'},line(2,'zero','330,540','330,570'),
  {...ohm('R1','150,50','150,145','1 kΩ'),step:3},{...led('L1','150,145','150,225'),step:3},line(4,'fill','150,225','150,250','330,250'),
  line(6,'press','330,250','520,250'),{kind:'button',step:6,id:'SW',legs:{a:'520,250',a2:'520,250',b:'520,340',b2:'520,340'}},
  {...ohm('R2','520,340','520,440','220 Ω'),step:7},{...led('L2','520,440','520,540'),step:7},line(7,'back','520,540','520,570')],
 currents:[
  {title:'Just switched on',answer:'3.2 mA',light:'firstlit',alt:'3.2 milliamps goes through the filling light into the capacitor.',lines:['The capacitor starts at 0 V. The light takes 1.8 V, so the 1 kΩ gets the other 3.2 V: 3.2 ÷ 1,000 = 3.2 mA.'],
   flows:[big([240,232],'3.2 mA','60,50','150,50','150,250','330,250','330,380'),{kind:'big',at:[0,0],path:['330,412','330,570','60,570']},{kind:'none',at:[425,232],label:'0 mA'}]},
  {title:'Full',answer:'almost 0',light:'',alt:'Hardly any current flows anywhere.',lines:['It’s at about 3.2 V, and the light needs the other 1.8 V. That’s all 5 V used up, so nothing is left to push current.'],
   flows:[{kind:'none',at:[240,232],label:'almost 0'},{kind:'none',at:[425,232],label:'0 mA'}]},
  {title:'Button just pressed',answer:'6.4 mA',light:'secondlit',alt:'6.4 milliamps comes out of the capacitor through the emptying light.',lines:['The capacitor runs the second light by itself. (3.2 − 1.8) ÷ 220 = 6.4 mA, twice what filled it.'],
   flows:[big([425,232],'6.4 mA','330,380','330,250','520,250','520,570','330,570','330,412'),{kind:'none',at:[240,232],label:'almost 0'}]},
  {title:'Still holding it',answer:'1.1 mA',light:'bothlit',alt:'1.1 milliamps goes from the supply through both lights, past the capacitor.',lines:['The supply now feeds both lights: (5 − 1.8 − 1.8) ÷ 1,220 = 1.1 mA. So the second goes dim, not out.'],
   flows:[big([240,232],'1.1 mA','60,50','150,50','150,250','520,250','520,570','60,570'),{kind:'none',at:[385,440],label:'0 mA'}]}],
 currentNote:'Arrows go from + to −. Worked out, not measured, taking each LED as 1.8 V.',
 probe:{tip:'c13',clip:'c16',tag:[130,330],clipTag:[560,320],settings:['5 s','Roll','on'],note:'Worked out, not measured. A real LED takes less as it dims, so yours may creep a little higher.',screens:[
  {alt:'It climbs slowly to 3.2 volts, drops quickly to about 2.1 volts while the button is held, then climbs again.',from:-3,across:5,trace:volts,lines:[PRESS,FREE],notes:[[0,6.4,'on'],[PRESS-.6,6.4,'press','end'],[FREE+.6,6.4,'let go'],[4,1.2,'slow climb'],[25.5,1.2,'climbs again'],[11,3.7,'about 3.2 V']]},
  {alt:'It drops from 3.2 to about 2.1 volts, most of it in the first second.',from:PRESS-2,across:1,trace:volts,lines:[PRESS,FREE],notes:[[PRESS+.1,6.4,'press'],[FREE+.1,6.4,'let go'],[PRESS+.8,3,'quick drop'],[PRESS+1.6,1.5,'about 2.1 V']]}],steps:[
  {title:'Where to attach',answer:'c13 and c16',lines:['Supply off. Push a short wire into c13, the capacitor’s plus side, and hook the tip on it.','The clip goes on a short wire in c16. Only ever clip to 0 V: it joins to earth inside the scope.']},
  {title:'Set it up',lines:['Press Roll, so it draws as it happens. Then switch the supply on.']},
  {title:'Slow climb, quick drop',lines:['It takes about 15 seconds to climb. Press at 20 seconds, hold for 4, then let go.']},
  {title:'The drop, close up',answer:'1 s a square',lines:['Change it to 1 s a square and press again. Most of the drop is over in the first second.']}]},
 pages:{
  Goal:{steps:[
    {title:'Watch it fill',lines:['Switch on, and the first light starts bright. As the capacitor fills, it fades, over about 15 seconds.']},
    {title:'Watch it empty',lines:['Hold the button. The second light flashes on, powered by the capacitor, then dims in about 2 seconds.']},
    {title:'Is it safe?',answer:'yes, at 5 V',link:['bench-safety.html#Before','The six checks →'],lines:['It’s 5 V, and a resistor limits the current in both paths. Two rules: stripe to 0 V, and never short its legs.']},
    {title:'Before you start',answer:'30 min',lines:['Nobody has built this one yet. The times are worked out, so expect yours to be 20% out or more.','Use red for both lights. Blue and white ones need more volts than there are.']}],
   picture:step=>({svg:step===0?moment(1,'filling'):step===1?moment(20.2,'emptying'):step===2?scene(3.2,0,0,false,'3.2 V at most'):scene(0,0,0,false,'ready to build')})},
  Plan:{steps:[
    {title:'Filling is slow',answer:'4.7 s',lines:['It fills through 1 kΩ. 1,000 Ω × 0.0047 F = 4.7 s, to get 63% of the way. After three of those, it’s 95% there.']},
    {title:'It stops at 3.2 V',answer:'5 − 1.8',lines:['A red light keeps about 1.8 V for itself. So the capacitor only gets the other 3.2 V, and the light goes out.']},
    {title:'Emptying is quick',answer:'about 1 s',lines:['It empties through 220 Ω, which is much smaller. 220 Ω × 0.0047 F = 1.03 s.']},
    {title:'It never gets to 0 V',answer:'about 2.1 V',lines:['The second light keeps its 1.8 V too, and the supply keeps topping it up while you hold the button. So it settles near 2.1 V.']}],
   picture:step=>({svg:step===0?moment(4.7,'63% of the way'):step===1?moment(19.9,'full, so no light'):step===2?moment(20.4,'emptying'):moment(23.9,'both lights dim')})},
  Watch:{sliders:[{id:'tt',name:'Time since you switched on',min:0,max:40,step:.1,value:4.7,show:t=>t.toFixed(1)+' s'}],steps:[
    {title:'The first fill',answer:'0 to 3.2 V',set:{tt:4.7},lines:['The voltage climbs as the first light fades. The light shows how fast it’s filling, not how full it is.']},
    {title:'Press and hold',answer:'6.4 mA, then 1.1',set:{tt:20},lines:['The second light flashes, then dims. The first comes back on, because the supply is trying to refill it.']},
    {title:'Let go',answer:'fills again',set:{tt:26},lines:['It climbs from about 2.1 V, not 0. So the first light starts dimmer than at switch-on.']},
    {title:'Finished? Empty it',answer:'25 s',set:{tt:40},lines:['Supply off. Hold the spare 1 kΩ across its legs for 25 seconds.']}],picture:(_,{tt})=>graph(tt)},
  Next:{steps:[
    {title:'Change how fast it fills',sliders:[{id:'slow',name:'The 1 kΩ, swapped for',min:0,max:SWAP.length-1,step:1,value:2,show:i=>ohms(SWAP[i])}],lines:['Supply off, empty it, then swap the 1 kΩ from the + rail to i5. Bigger is slower, and the light is dimmer.']},
    {title:'Watch it on the scope',lines:['Open the Build tab and choose Scope. You’ll see the slow climb and the quick drop as one line.']},
    {title:'Why does it curve?',link:['rc-circuit.html','RC circuit →'],lines:['The fuller it gets, the less there is left to push more in. The RC page shows it with no lights in the way.']},
    {title:'Make it blink by itself',link:['sensors.html#ne555','The 555 timer →'],lines:['A 555 fills and empties a capacitor over and over, with no button.']}],
   picture:(step,{slow})=>{
    if(step===0){const R=SWAP[slow];return {svg:svg(c,{glow:['R1'],values:{R1:R>=1000?R/1000+' kΩ':R+' Ω'}}),says:`3 × ${ohms(R)} × 0.0047 F = ${(3*R*C).toFixed(R<1000?1:0)} s to nearly full. It starts at ${(TOP/R*1000).toFixed(1)} mA.`}}
    return step===1?graph(20):step===2?{svg:moment(8,'slower and slower')}:{svg:moment(20.4,'over and over')};
   }}},
 fix:[
  {title:'The capacitor is getting warm',lines:['Supply off at once, and move back. It’s probably backwards: the striped leg belongs in a16. Let it cool, then throw it away.'],glow:['C','zero']},
  {title:'The first light never comes on',lines:['Turn it round: the long leg goes in g5. Then check the 1 kΩ, the wire from f7 to e13, and the black wire from e16.','Did you just switch off and on? It may still be full. Empty it first.'],glow:['L1','R1','fill','zero']},
  {title:'Both lights stay on, not pressed',lines:['The button is a quarter turn out, so it’s always joined. Turn it, with its legs in columns 20 and 22.'],glow:['SW']},
  {title:'The button does nothing',lines:['Wait 20 seconds for it to fill first. Then check the second LED: long leg in j27. Then the 220 Ω and the two wires.'],glow:['L2','R2','press','back']},
  {title:'The first light never quite goes out',lines:['That’s normal. This kind of capacitor leaks a little, and a red LED can glow faintly on very little current.'],glow:['L1','C']}]};
})();
