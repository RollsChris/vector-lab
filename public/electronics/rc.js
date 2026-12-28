// The RC circuit: the thing that sets the 555's speed, on its own. Built with 1 kΩ and 4700 µF, slow enough to time by eye.
(()=>{
const amps=r=>r>=1?r.toFixed(1):r.toFixed(2),E=5,RC=4.7,volts=(t,rc=RC)=>E*(1-Math.exp(-t/rc)),two=n=>n.toFixed(2),ohms=n=>n.toLocaleString('en-GB');
const {T,frame}=window.bench;
// Every graph shares this frame: 0 to 5 V up the side, and `end` across the bottom.
const L=64,W=570,B=440,H=370,Y=v=>B-v*H/5;
const axes=(end,step,unit,name)=>{
 let s='';
 for(let v=0;v<=5;v++)s+=`<path d="M${L} ${Y(v)}H${L+W}" stroke="${v===5?'#ffb45e':'#223040'}" stroke-width="1.5"${v===5?' stroke-dasharray="6 6"':''}/>${T(L-10,Y(v)+5,v+' V','text-anchor:end')}`;
 for(let t=step;t<=end+1e-9;t+=step)s+=`<path d="M${L+t/end*W} ${B}v8" stroke="#5d7182" stroke-width="1.5"/>${T(L+t/end*W,B+28,+t.toFixed(1)+unit,'text-anchor:middle')}`;
 return s+T(L+W/2,B+56,name,'text-anchor:middle;fill:#dbe7ee');
};
const curve=(end,f,colour='#b48cff',o='')=>`<path d="M${Array.from({length:121},(_,i)=>`${(L+i/120*W).toFixed(1)} ${Y(f(i/120*end)).toFixed(1)}`).join('L')}" fill="none" stroke="${colour}" stroke-width="4" stroke-linejoin="round" ${o}/>`;
const point=(x,y,s,side='start',dy=24)=>`<circle cx="${x}" cy="${y}" r="7" fill="#fff"/>${T(x+(side==='start'?12:-12),y+dy,s,`text-anchor:${side};fill:#fff;font-weight:600`)}`;
const line=(step,id,...points)=>({kind:'line',step,id,points}),rail=(sign,...points)=>({kind:'line',step:0,rail:sign,points});
const OHM=[220,470,1000,2200,4700],MICRO=[470,1000,2200,4700],STEPS=[1,2,4,10,100];
// --- The scope experiment. Channel 1 is yellow and channel 2 pink, as on a Siglent.
const KILO=[4.7,8.2,10],NF=[22,47,100],ms=t=>+t.toPrecision(3)+' ms',YELLOW='#ffd84d',PINK='#ff7ad9';
const parts=[{id:'sr',name:'Resistor',min:0,max:2,step:1,value:2,show:i=>KILO[i]+' kΩ'},{id:'sc',name:'Capacitor',min:0,max:2,step:1,value:2,show:i=>NF[i]+' nF'}];
const words=(x,y,s,o='')=>T(x,y,s,'fill:#edf7ff;'+o);
const probe=(x,y,n,colour)=>`<path d="M${x} ${y}V${y-62}" stroke="${colour}" stroke-width="3"/><circle cx="${x}" cy="${y}" r="6" fill="${colour}"/><rect x="${x-62}" y="${y-98}" width="124" height="36" rx="7" fill="#0d141d" stroke="${colour}" stroke-width="2.5"/>${T(x,y-74,'Channel '+n,`text-anchor:middle;font-weight:600;fill:${colour};font-size:18px`)}`;
const bench=frame('A signal generator feeds a resistor, then a capacitor to 0 volts. Channel 1 is on the generator side and channel 2 where the resistor meets the capacitor. Both ground clips are on 0 volts.',
 `<path d="M165 190H285M365 190H470V285M470 299V400H105V250" fill="none" stroke="#b9c6cf" stroke-width="2.5"/><rect x="45" y="140" width="120" height="110" rx="8" fill="#141c27" stroke="#9cb4c6" stroke-width="2.5"/><path d="M75 205v-30h20v30h20v-30h20v30" fill="none" stroke="#8dd4ff" stroke-width="3"/>${words(105,130,'Signal generator','text-anchor:middle')}
<rect x="285" y="177" width="80" height="26" fill="#0d141d" stroke="#8dd4ff" stroke-width="2.5"/>${words(325,232,'10 kΩ','text-anchor:middle;font-weight:600;font-size:18px')}<path d="M446 285h48M446 299h48" stroke="#ffb45e" stroke-width="5"/>${words(510,298,'100 nF','font-weight:600;font-size:18px')}
${probe(240,190,1,YELLOW)}${probe(470,190,2,PINK)}<circle cx="300" cy="400" r="6" fill="#fff"/>${words(300,432,'0 V: both ground clips go here, and only here','text-anchor:middle;font-weight:600;font-size:18px')}`);
const settings=frame('Generator: square wave, 100 hertz, 0 to 5 volts, load on High Z. Scope: 1 volt and 1 millisecond a square, D C, probes on 10 times, trigger on channel 1 rising at 2.5 volts.',
 [['Generator',40,[['Wave','Square'],['Speed','100 Hz'],['Low','0 V'],['High','5 V'],['Load','High Z']]],['Scope',350,[['Up','1 V a square'],['Across','1 ms a square'],['Coupling','DC'],['Probes','10×, both ends'],['Trigger','Ch 1, up, 2.5 V']]]].map(([name,x,list])=>`<rect x="${x-14}" y="60" width="302" height="390" rx="9" fill="#111923" stroke="#304154" stroke-width="2"/>${T(x+6,104,name,'fill:#8dd4ff;font-weight:700;font-size:23px')}${list.map(([a,b],i)=>T(x+6,162+i*62,a,'font-size:18px')+words(x+106,162+i*62,b,'font-weight:600;font-size:20px')).join('')}`).join(''));
// Ten squares across and seven up, 1 V each, with 0 V one square from the bottom. `from` is the time at the left-hand edge.
const screen=(alt,from,square,one,two,extra,foot)=>{
 const x=t=>50+(t-from)/square*57,y=v=>405-v*57,path=(p,colour)=>`<path d="M${p.map(([t,v])=>`${x(t).toFixed(1)} ${y(v).toFixed(1)}`).join('L')}" fill="none" stroke="${colour}" stroke-width="3.5" stroke-linejoin="round"/>`;
 const grid=Array.from({length:11},(_,i)=>`M${50+i*57} 63V462`).join('')+Array.from({length:8},(_,i)=>`M50 ${63+i*57}H620`).join('');
 return frame(alt,`<path d="${grid}" stroke="#223040" stroke-width="1.5"/><path d="M50 405H620" stroke="#5d7182" stroke-width="1.5"/>${T(44,411,'0 V','text-anchor:end;font-size:14px')}${T(44,126,'5 V','text-anchor:end;font-size:14px')}${path(one,YELLOW)}${path(two,PINK)}${extra(x,y)}${T(50,42,foot[0],`fill:${YELLOW};font-weight:600`)}${T(620,42,foot[1],`fill:${PINK};font-weight:600;text-anchor:end`)}${T(335,494,`1 V a square up, ${square} ms a square across`,'text-anchor:middle;fill:#dbe7ee')}`);
};
const cursors=(x,y,a,b,s,at=5.65)=>`<path d="M${x(a)} 63V462M${x(b)} 63V462" stroke="#fff" stroke-width="1.5" stroke-dasharray="5 5"/>${T(x(b)+10,y(at),s,'fill:#fff;font-weight:700;font-size:19px;paint-order:stroke;stroke:#0d141d;stroke-width:6px')}`;
const scope=(step,{sr,sc})=>{
 if(step===0)return {svg:bench};
 if(step===1)return {svg:settings};
 const k=KILO[sr],n=NF[sc],rc=k*n/1000,half=.693*rc;
 if(step===4){
  const high=.693*(k+1)*n/1000,all=high+half,one=[],two=[];
  for(let t=0;t<5;t+=all)for(const [a,long,up] of [[t,high,true],[t+high,half,false]]){
   if(a>=5)break;
   const b=Math.min(5,a+long);one.push([a,up?3.7:.1],[b,up?3.7:.1]);
   for(let i=0;i<=12;i++){const q=a+(b-a)*i/12,g=2**(-(q-a)/long);two.push([q,up?5-10/3*g:10/3*g])}
  }
  return {svg:screen(`In the 555, pin 3 is low for ${ms(half)} and high for ${ms(high)}.`,0,.5,one,two,(x,y)=>cursors(x,y,high,all,ms(half),4.3),['Ch 1: pin 3','Ch 2: pin 6']),says:`Low ${ms(half)}, high ${ms(high)}. ${Math.round(1000/all)} times a second.`};
 }
 const one=[[-1,0],[0,0],[0,5],[5,5],[5,0],[9,0]],two=[[-1,0],[0,0]];
 for(let i=1;i<=80;i++)two.push([i/16,volts(i/16,rc)]);
 for(let i=1;i<=64;i++)two.push([5+i/16,volts(5,rc)*Math.exp(-i/16/rc)]);
 const third=rc*Math.log(1.5),thirds=rc*Math.log(3);
 return step===2?{svg:screen(`Channel 1 jumps to 5 volts. Channel 2 curves up after it, reaching 3.16 volts after ${ms(rc)}.`,-1,1,one,two,(x,y)=>cursors(x,y,0,rc,ms(rc))+`<circle cx="${x(rc)}" cy="${y(3.16)}" r="7" fill="#fff"/>${T(x(rc)+14,y(2.85),'3.16 V','fill:#fff;font-weight:600')}`,['Ch 1: generator','Ch 2: capacitor']),says:`R × C = ${ms(rc)}. Nearly 5 V after about ${ms(5*rc)}.`}
  :{svg:screen(`Channel 2 takes ${ms(half)} to go from 1.67 to 3.33 volts.`,-1,1,one,two,(x,y)=>`<rect x="50" y="${y(10/3)}" width="570" height="${y(5/3)-y(10/3)}" fill="#49ace9" opacity=".13"/>${T(612,y(10/3)-8,'3.33 V','text-anchor:end;fill:#8dd4ff')}${T(612,y(5/3)+20,'1.67 V','text-anchor:end;fill:#8dd4ff')}${cursors(x,y,third,thirds,ms(half))}`,['Ch 1: generator','Ch 2: capacitor']),says:`0.693 × ${ms(rc)} = ${ms(half)}, going up or coming down.`};
};
// --- What goes in, and what an RC really makes of it.
const wave=(t,n)=>Math.sin(2*Math.PI*n*t),jump=t=>t<.15?0:5;
// The circuit, in a row from in to out. `swap` puts the capacitor first.
const parade=(swap,y,big)=>{
 const label=(x,Y,s,name,o='')=>T(x,Y,s,`fill:#edf7ff;font-weight:700;font-size:${big?26:20}px;${o}`)+(big?T(x,Y+26,name,`font-size:18px;${o}`):''),low=y+(big?250:90),mid=(y+low)/2;
 const across=swap?`<path d="M120 ${y}H279M293 ${y}H550" stroke="#b9c6cf" stroke-width="2.5"/><path d="M279 ${y-22}v44M293 ${y-22}v44" stroke="#ffb45e" stroke-width="5"/>`:`<path d="M120 ${y}H245M327 ${y}H550" stroke="#b9c6cf" stroke-width="2.5"/><rect x="245" y="${y-13}" width="82" height="26" fill="#0d141d" stroke="#8dd4ff" stroke-width="2.5"/>`;
 const h=big?34:22,down=swap?`<path d="M440 ${y}V${mid-h}M440 ${mid+h}V${low}" stroke="#b9c6cf" stroke-width="2.5"/><rect x="427" y="${mid-h}" width="26" height="${2*h}" fill="#0d141d" stroke="#8dd4ff" stroke-width="2.5"/>`:`<path d="M440 ${y}V${mid-7}M440 ${mid+7}V${low}" stroke="#b9c6cf" stroke-width="2.5"/><path d="M416 ${mid-7}h48M416 ${mid+7}h48" stroke="#ffb45e" stroke-width="5"/>`;
 return `${across}${down}<path d="M120 ${low}H550" stroke="#b9c6cf" stroke-width="2.5"/><circle cx="440" cy="${y}" r="5" fill="#d5e2ea"/><circle cx="440" cy="${low}" r="5" fill="#d5e2ea"/>${label(286,big?y+46:y-28,swap?'C':'R','resistor','text-anchor:middle')}${label(478,mid+(big?0:7),swap?'R':'C','capacitor')}${[[120,YELLOW],[550,PINK]].map(([x,colour])=>`<circle cx="${x}" cy="${y}" r="7" fill="${colour}"/>`).join('')}${T(102,y+7,'in',`text-anchor:end;font-weight:700;font-size:21px;fill:${YELLOW}`)}${T(568,y+7,'out',`font-weight:700;font-size:21px;fill:${PINK}`)}${T(102,low+6,'0 V','text-anchor:end')}`;
};
// The circuit above, the input and the output below. `rc` is a share of the width. Out is worked out in small steps from in.
const inOut=(alt,f,rc,{also,mark,says,level,from,swap}={})=>{
 const N=1200,X=70,LONG=560,x=t=>X+t*LONG,path=(p,colour,o='')=>`<path d="M${p.map(([t,y])=>`${x(t).toFixed(1)} ${y.toFixed(1)}`).join('L')}" fill="none" stroke="${colour}" stroke-width="3" stroke-linejoin="round" ${o}/>`;
 const yin=v=>322-v*21,yout=v=>(swap?440:482)-v*21,run=k=>{let v=from??f(0);const p=[];for(let i=0;i<=N;i++){const t=i/N,u=f(t);v+=(u-v)*(1-Math.exp(-1/N/k));p.push([t,swap?u-v:v])}return p};
 const out=run(rc),hit=mark&&says&&out.find(([t,v])=>v>=mark),draw=p=>p.map(([t,v])=>[t,yout(v)]);
 const base=(y,s)=>`<path d="M${X} ${y}H${X+LONG}" stroke="#3a4b5c" stroke-width="1.5"/>${T(X-8,y+5,s,'text-anchor:end;font-size:14px')}`;
 return frame(alt,`${parade(swap,64)}${base(yin(0),'0 V')}${base(yout(0),'0 V')}${T(X-8,yin(5)+5,'5 V','text-anchor:end;font-size:14px')}${swap?'':T(X-8,yout(5)+5,'5 V','text-anchor:end;font-size:14px')}${T(X+LONG+6,yin(0)-8,'in',`fill:${YELLOW};font-weight:600`)}${T(X+LONG+4,yout(0)-8,'out',`fill:${PINK};font-weight:600`)}${path(Array.from({length:N+1},(_,i)=>[i/N,yin(f(i/N))]),YELLOW)}${mark?`<path d="M${X} ${yout(mark)}H${X+LONG}" stroke="#fff" stroke-width="1.5" stroke-dasharray="5 6"/>`:''}${level?T(X+LONG,yout(mark)-12,level,'text-anchor:end;fill:#fff;font-weight:700;font-size:18px'):''}${also?path(draw(run(also)),PINK,'stroke-dasharray="7 6"')+T(x(.36),yout(1.6),'twice the R × C','fill:#fff;font-weight:600'):''}${path(draw(out),PINK)}${hit?`<path d="M${x(.15)} ${yin(0)}V${yout(0)}M${x(hit[0])} ${yin(0)}V${yout(0)}" stroke="#fff" stroke-width="1.5" stroke-dasharray="4 5"/><circle cx="${x(hit[0])}" cy="${yout(mark)}" r="7" fill="#fff"/>${T(x(hit[0])+14,yout(mark)+24,says,'fill:#fff;font-weight:700;font-size:18px')}`:''}`);
};
const c={
 tabs:['Basics','Uses','Filling','Build','Curve','Equation','555','Scope'],after:['Curve','See the whole curve'],
 probe:{tip:'e12',clip:'-t17',tag:[120,146],clipTag:[396,170],settings:['2 s','Roll','on'],note:'Worked out, not measured. Yours may be 20% faster or slower, because the capacitor varies.',screens:[
  {alt:'The trace curves up from 0 towards 5 volts over 18 seconds.',from:-2,across:2,trace:t=>t<0?0:volts(t),ghost:()=>5,lines:[0],notes:[[.3,6.5,'supply on'],[2.6,1.7,'fast at first'],[17.6,4.2,'slow near the top','end'],[17.6,5.25,'the supply, 5 V','end']]},
  {alt:'After 4.7 seconds the trace has reached 3.16 volts.',from:-2,across:2,trace:t=>t<0?0:volts(t),ghost:()=>5,lines:[0,RC],dots:[RC],notes:[[2.35,6.5,'4.7 s','middle'],[5.2,2.8,'3.16 V, 63%']]}],steps:[
  {title:'Where to attach',answer:'e12 and − rail',lines:['Supply off, and capacitor empty. Hook the tip on the 1 kΩ’s bare leg at e12, the capacitor’s plus side.','Put the clip on a short wire in the − rail. Only ever clip to 0 V: it joins to earth inside the scope.']},
  {title:'Set it up',lines:['Press Roll, so it draws as it happens. This is too slow to watch the usual way.']},
  {title:'What you’ll see',lines:['Supply on. The line climbs fast, then slower and slower as it nears 5 V.','Press Run/Stop to freeze it.']},
  {title:'Measure one R × C',answer:'4.7 s',lines:['Put one cursor where it starts, and one where it crosses 3.16 V. That’s 63% of 5 V.','1,000 Ω × 0.0047 F = 4.7 s. If yours is 5.2 s, your capacitor is really about 5,200 µF.']}]},
 title:'Watch one fill',columns:20,alt:'A 1 kilohm resistor feeding a 4700 microfarad capacitor from 5 volts.',
 kit:[['1','4700 µF capacitor'],['1','1 kΩ'],['1','wire'],['1','breadboard'],['1','multimeter, on volts'],['1','timer on your phone']],
 steps:[
  {text:'Supply <b>off</b>. Set it to 5.0 V, 50 mA. Its + goes to the top red rail and its − to the top blue rail.',add:[]},
  {text:'<b>Capacitor.</b> The striped side is minus: that leg goes in [a15], the other in [a12]. Check it twice. Backwards, it can burst.',add:[{kind:'can',id:'C',legs:{plus:'a12',minus:'a15'},value:'4700 µF'}]},
  {text:'<b>Way out.</b> A wire from [e15] to the − rail.',add:[{kind:'wire',legs:{a:'e15',b:'-t15'},colour:'black'}]},
  {text:'<b>Way in.</b> 1 kΩ from the + rail to [e12].',add:[{kind:'resistor',id:'R',legs:{a:'+t12',b:'e12'},value:'1 kΩ'}]},
  {text:'<b>Meter.</b> Red on the 1 kΩ’s leg at [e12], black on the − rail. It should read about 0 V before you start.',add:[]},
  {text:'Supply <b>on</b>, and start the timer at the same moment. Read the meter at 5, 10 and 15 seconds.',add:[]}],
 done:'5 s: 3.3 V. 10 s: 4.4 V. 15 s: 4.8 V.',
 wrong:'Yours may be up to 20% faster or slower, because these capacitors vary that much. To empty it: supply off, move the 1 kΩ’s top end to the − rail, and wait 25 seconds.',
 size:[420,520],notes:[[90,64,'+5 V','big'],[90,466,'0 V','big'],[300,266,'red probe here']],
 schematic:[rail('+','130,60','200,60'),rail('-','130,460','200,460'),
  {kind:'can',step:1,id:'C',legs:{plus:'200,300',minus:'200,440'},value:'4700 µF'},line(2,null,'200,440','200,460'),
  {kind:'resistor',step:3,id:'R',legs:{a:'200,60',b:'200,260'},value:'1 kΩ',side:-1},line(3,null,'200,260','200,300')],
 links:[['sensors.html#ne555','← Back to the 555'],['inside-the-transient.html','Harder: put a load on it →']],
 linksOn:'555',
 pages:{
  Basics:{
   steps:[
    {title:'Two parts in a row',lines:['R is a resistor. It only lets charge through slowly.','C is a capacitor. It stores charge, and its voltage rises as it fills.','Join them in a row and you have an RC circuit.']},
    {title:'What it does',lines:['Switch 5 V on at “in”. “Out” doesn’t jump: it climbs.','The capacitor has to fill first, and the resistor holds it back.']},
    {title:'How slow?',lines:['A bigger resistor lets less through. A bigger capacitor needs more to fill it.','Double either one and it takes twice as long. That’s why the time is R × C.']},
    {title:'Why that’s useful',lines:['It turns time into a voltage, so a chip can tell how long it’s been.','And it’s too slow to follow quick changes, so it smooths them out.']}],
   picture:step=>({svg:[
    ()=>frame('A resistor, R, leads from in to out. A capacitor, C, leads from out down to 0 volts.',parade(false,110,true)),
    ()=>inOut('In jumps to 5 volts. Out climbs towards it in a curve.',jump,.13),
    ()=>inOut('With R times C doubled, out climbs half as fast.',jump,.1,{also:.2}),
    ()=>inOut('Out passes 3.3 volts a fixed time after in jumps.',jump,.16,{mark:10/3,says:'It’s been this long'})][step]()})},
  Uses:{
   steps:[
    {title:'Measure time',link:['sensors.html#ne555','See it in the 555 →'],lines:['A chip waits for the voltage to reach a mark. Change R or C and you change the wait. That’s how a 555 blinks.']},
    {title:'Smooth out noise',lines:['Quick wiggles are over before the capacitor can follow, so they fade. The slow, real signal gets through.']},
    {title:'Clean up a button',lines:['A button’s contacts bounce for a few milliseconds, so a chip can count one press as several. This turns it into one climb.']},
    {title:'Make an in-between voltage',lines:['An Uno’s pin is either 0 V or 5 V. Pulse it fast, on 60% of the time, and out settles near 3 V.']},
    {title:'Let only changes through',link:['tone-control.html','See filters in the tone control →'],lines:['Swap R and C round. Now steady voltage is blocked and only wiggles pass. Sound circuits do this all the time.']}],
   picture:step=>({svg:[
    ()=>inOut('Out reaches a mark a fixed time after in jumps.',jump,.16,{mark:10/3,says:'Time’s up'}),
    ()=>inOut('A slow wave covered in fast wiggles goes in. The slow wave comes out almost clean.',t=>2.5+1.5*wave(t,1)+.5*wave(t,31)+.4*wave(t+.02,47),.035),
    ()=>inOut('A bouncing button goes in. One climb comes out.',t=>t<.15?0:t<.3?(Math.floor((t-.15)/.022)%2?0:5):5,.13),
    ()=>inOut('Fast pulses go in. A nearly steady 3 volts comes out.',t=>t*26%1<.6?5:0,.14,{from:0,mark:3,level:'3 V'}),
    ()=>inOut('A wiggle sitting on 3 volts goes in. The same wiggle comes out, centred on 0 volts.',t=>3+1.3*wave(t,5),.2,{swap:true})][step]()})},
  Filling:{
   steps:[
    {title:'Empty',answer:'5 mA',set:{t:0},lines:['The capacitor is at 0 V, so the resistor gets all 5 V.','5 V ÷ 1,000 Ω = 5 mA. It fills fast.']},
    {title:'Half full',answer:'2.5 mA',set:{t:3.3},lines:['The capacitor has 2.5 V, so only 2.5 V is left to push through the resistor.','Half the push, half the current.']},
    {title:'Nearly full',answer:'0.25 mA',set:{t:14},lines:['Hardly any push is left, so it creeps.','That’s the whole idea: the fuller it gets, the slower it fills.']}],
   sliders:[{id:'t',name:'Time since you switched on',min:0,max:25,step:.1,value:0,show:t=>t.toFixed(1)+' s'}],
   picture(_,{t}){
    const v=volts(t),r=E-v,y=n=>450-n*76,now=v.toFixed(1),rest=(5-+now).toFixed(1);
    const share=(from,to,colour,name,n)=>`<rect x="400" y="${y(to)}" width="90" height="${Math.max(0,(to-from)*76)}" fill="${colour}"/>${T(508,(y(from)+y(to))/2+(name==='Capacitor'?14:-2),`${name} ${n} V`,'font-size:19px;font-weight:600;fill:#edf7ff')}`;
    return {svg:schematic({...c,size:[670,520],notes:c.notes.slice(0,2),alt:`After ${t} seconds the capacitor has ${now} volts and the resistor ${rest} volts.`},{glow:[],
      flows:[{kind:r>.05?'big':'tiny',path:['130,60','200,60','200,460','130,460'],at:[270,285],label:amps(r)+' mA'}],
      over:`${share(0,v,'#8a63d8','Capacitor',now)}${share(v,5,'#2f6f9e','Resistor',rest)}<rect x="400" y="70" width="90" height="380" fill="none" stroke="#9cb4c6" stroke-width="2.5"/>${T(445,56,'5 V, shared','text-anchor:middle')}`}),
     says:`${now} V + ${rest} V = 5 V. Current: ${amps(r)} mA.`};
   }},
  Curve:{
   steps:[
    {title:'One RC',answer:'63%',lines:['Resistance × capacitance is a time. After that long, it’s 63% full.']},
    {title:'Each RC after that',answer:'86%, 95%…',lines:['It fills 63% of what was left. Then 63% of what’s left after that.']},
    {title:'Five RCs',answer:'99%',lines:['It never quite gets there, but this is close enough to call full.']}],
   sliders:[{id:'r',name:'Resistor',min:0,max:4,step:1,value:2,show:i=>OHM[i]>=1000?OHM[i]/1000+' kΩ':OHM[i]+' Ω'},{id:'c',name:'Capacitor',min:0,max:3,step:1,value:3,show:i=>MICRO[i]+' µF'}],
   picture(step,{r,c:k}){
    const rc=OHM[r]*MICRO[k]/1e6,end=50,x=t=>L+t/end*W,marks=[1,2,3,4,5].slice(0,[1,3,5][step]).filter(n=>n*rc<=end);
    return {svg:frame(`The capacitor climbs towards 5 volts, reaching 63 percent after ${+rc.toPrecision(3)} seconds.`,`${axes(end,10,' s','Seconds since you switched on')}${curve(end,t=>volts(t,rc))}${marks.map(n=>{const v=volts(n*rc,rc);return `<path d="M${x(n*rc)} ${B}V${Y(v)}" stroke="#fff" stroke-width="1.5" stroke-dasharray="4 5"/>${rc>=2||n===1?point(x(n*rc),Y(v),Math.round(v*20)+'%','start',n<3?24:28):`<circle cx="${x(n*rc)}" cy="${Y(v)}" r="5" fill="#fff"/>`}`}).join('')}`),
     says:`R × C = ${ohms(OHM[r])} × ${MICRO[k]/1e6} = ${+rc.toPrecision(3)} s. Full after about ${+(5*rc).toPrecision(3)} s.`};
   }},
  Equation:{
   steps:[
    {title:'How fast it climbs',lines:['Current = push left ÷ R. Climb = current ÷ C.','Put together: climb = (5 − V) ÷ (R × C).','At the start that’s 5 ÷ 4.7, about 1.1 V a second. Keep it up and you’d be full in exactly one RC.']},
    {title:'Walk it in steps',set:{n:2},lines:['But it slows as it fills. So take a short step, work out the new speed, and step again.'],
     sliders:[{id:'n',name:'Steps in one RC',min:0,max:4,step:1,value:2,show:i=>String(STEPS[i])}]},
    {title:'Where e comes from',set:{n:4},lines:['More steps, less error. The part left over settles: 0.316, 0.349, 0.366, then 0.368.','0.368 is 1 ÷ 2.718. That 2.718 turns up so often it has a name: e.']},
    {title:'The equation',lines:['Part left after time t: e^{−t ÷ RC}. The rest is full:','V = 5 × (1 − e^{−t ÷ RC})'],
     sliders:[{id:'t2',name:'Time, t',min:0,max:25,step:.1,value:4.7,show:t=>t.toFixed(1)+' s'}]},
    {title:'Emptying',lines:['Now what’s left is the voltage itself: V = 5 × e^{−t ÷ RC}','After 4.7 s: 5 × 0.368 = 1.84 V.']}],
   picture(step,{n:i,t2}){
    const end=step===3?25:RC*2.5,x=t=>L+t/end*W,n=STEPS[i],left=(1-1/n)**n,base=step===3?axes(25,5,' s','Seconds'):axes(end,RC,' s','Seconds. Each mark is one RC');
    if(step===0)return {svg:frame('A straight line at the starting speed reaches 5 volts after one RC. The real curve falls away from it.',`${base}${curve(end,volts)}<path d="M${L} ${B}L${x(RC)} ${Y(5)}V${B}" fill="none" stroke="#ffd257" stroke-width="3" stroke-dasharray="8 6"/>${T(x(RC)+12,Y(4.55),'if it never slowed down','fill:#ffd257;font-weight:600')}${T(x(RC*1.35),Y(3.1),'what really happens','fill:#c9a6ff;font-weight:600')}`)};
    if(step===1||step===2){
     const pts=[];for(let k=0;k*RC/n<=end+1e-9;k++)pts.push([x(k*RC/n),Y(5*(1-(1-1/n)**k))]);
     return {svg:frame(`Walking in ${n} steps for each RC. ${left.toFixed(3)} of the gap is left after one.`,`${base}${curve(end,volts,'#b48cff','opacity=".55"')}<path d="M${pts.map(p=>p.map(q=>q.toFixed(1))).join('L')}" fill="none" stroke="#ffd257" stroke-width="3"/>${n<=10?pts.map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="4.5" fill="#ffd257"/>`).join(''):''}<path d="M${x(RC)} ${Y(5)}V${Y(5*(1-left))}" stroke="#fff" stroke-width="3"/>${T(x(RC)+14,Y(5-2.5*left)+6,`left: ${left.toFixed(3)}`,'fill:#fff;font-weight:600;font-size:18px')}`),
      says:step===2?'':n===1?'1 step: it closes the whole gap. Far too simple.':`Each step leaves ${+(1-1/n).toFixed(2)}. ${+(1-1/n).toFixed(2)} multiplied ${n} times = ${left.toFixed(3)}.`};
    }
    if(step===3){const v=volts(t2);return {svg:frame(`After ${t2} seconds it is at ${two(v)} volts.`,`${base}${curve(end,volts)}<path d="M${x(t2)} ${B}V${Y(v)}H${L}" fill="none" stroke="#fff" stroke-width="1.5" stroke-dasharray="4 5"/>${point(x(t2),Y(v),two(v)+' V',t2>20?'end':'start')}`),says:`5 × (1 − e^{−${t2.toFixed(1)} ÷ 4.7}) = 5 × (1 − ${Math.exp(-t2/RC).toFixed(3)}) = ${two(v)} V`}}
    return {svg:frame('The capacitor falls from 5 volts to 1.84 volts after one RC.',`${base}${curve(end,t=>E-volts(t))}<path d="M${x(RC)} ${B}V${Y(1.84)}" stroke="#fff" stroke-width="1.5" stroke-dasharray="4 5"/>${point(x(RC),Y(1.84),'1.84 V','start',-12)}`)};
   }},
  Scope:{
   steps:[
    {title:'Wire it',lines:['Generator, 10 kΩ, 100 nF, 0 V. The clips join to earth inside the scope, so they go on 0 V only.']},
    {title:'Set it up',lines:['Check channel 1 shows 0 to 5 V. If it shows 10 V, the generator’s load isn’t on High Z.']},
    {title:'See the curve',sliders:parts,lines:['Put one cursor on the jump and one where channel 2 crosses 3.16 V. That’s one RC.']},
    {title:'Time the middle',sliders:parts,lines:['Now cursors at 1.67 V and 3.33 V. Write this time down.']},
    {title:'Now the 555',sliders:parts,lines:['Remove the generator. Build the 555 with these in place of its 1 MΩ and 220 nF. Pin 3 is low for the time you wrote down.']}],
   picture:scope},
  555:{
   steps:[
    {title:'It only uses the middle',lines:['The 555 never lets it empty or fill. It goes between a third, 1.7 V, and two thirds, 3.3 V.']},
    {title:'The gap halves',lines:['At 1.7 V it’s 3.3 V short of 5 V. At 3.3 V it’s 1.7 V short.','So one fill is one halving of the gap.']},
    {title:'How long is a halving?',lines:['We need e^{−x} = ½. A calculator gives x = 0.693 (it’s the ln button: ln 2).','So any halving takes 0.693 × R × C.']},
    {title:'Put your parts in',answer:'0.1526 s',lines:['Filling goes through both resistors:','0.693 × 1,001,000 × 0.00000022 = 0.1526 s.','That’s the number on the 555’s Speed tab.']}],
   picture(step){
    const end=2.5,x=t=>L+t/end*W,a=Math.log(1.5),b=Math.log(3),gap=(t,v,s)=>`<path d="M${x(t)} ${Y(5)}V${Y(v)}" stroke="#ffd257" stroke-width="3"/>${T(x(t)+10,Y((5+v)/2)+6,s,'fill:#ffd257;font-weight:600;font-size:18px')}`;
    return {svg:frame('The 555 uses the part of the curve from 1.7 to 3.3 volts, which lasts 0.693 of an RC.',`${axes(end,.5,'','Time, counted in RCs')}<rect x="${L}" y="${Y(10/3)}" width="${W}" height="${Y(5/3)-Y(10/3)}" fill="#49ace9" opacity=".1"/>${curve(end,t=>volts(t,1),'#b48cff','opacity=".45"')}<path d="M${Array.from({length:31},(_,i)=>{const t=a+(b-a)*i/30;return `${x(t).toFixed(1)} ${Y(volts(t,1)).toFixed(1)}`}).join('L')}" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>${T(L+W-8,Y(10/3)+22,'two thirds: 3.3 V','text-anchor:end;fill:#8dd4ff')}${T(L+W-8,Y(5/3)-8,'one third: 1.7 V','text-anchor:end;fill:#8dd4ff')}${step===1?gap(a,5/3,'3.3 V')+gap(b,10/3,'1.7 V'):''}${step>1?`<path d="M${x(a)} ${Y(5/3)}V${Y(.7)}M${x(b)} ${Y(10/3)}V${Y(.7)}" stroke="#fff" stroke-width="1.5" stroke-dasharray="4 5"/><path d="M${x(a)} ${Y(.85)}H${x(b)}" stroke="#ffd257" stroke-width="3"/>${T((x(a)+x(b))/2,Y(.4),step===2?'0.693 × RC':'0.1526 s','text-anchor:middle;fill:#ffd257;font-weight:600;font-size:18px')}`:''}`)};
   }}}};
window.circuits.rc=c;
})();
