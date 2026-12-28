// One small circuit for each part. Every hole here is checked by tests/circuits.test.ts.
(()=>{
const wire=(a,b,colour,id)=>({kind:'wire',id,legs:{a,b},colour}),resistor=(id,a,b,value)=>({kind:'resistor',id,legs:{a,b},value}),cap=(id,a,b,value)=>({kind:'cap',id,legs:{a,b},value}),led=(id,long,short,colour)=>({kind:'led',id,legs:{long,short},colour}),chip=(id,name,col,pins)=>({kind:'chip',id,name,col,pins,legs:{}});
// The schematic: each symbol shares its id with the real part, and `step` is when it goes in, counting from 0.
const line=(step,id,...points)=>({kind:'line',step,id,points}),rail=(sign,...points)=>({kind:'line',step:0,rail:sign,points}),part=(step,kind,id,a,b,value,side)=>({kind,step,id,legs:{a,b},value,side});
// --- The 555's sums. R is the big resistor in kΩ, and C is a place in this list, in nF.
const CAPS=[47,100,220,470,1000],TOP=1000;
const ohms=n=>n.toLocaleString('en-GB'),farads=n=>(n/1e9).toFixed(9).replace(/0+$/,''),secs=t=>t>=.1?+t.toFixed(4)+' s':+(t*1000).toPrecision(3)+' ms',bare=t=>secs(t).split(' ')[0];
const times=({R,C})=>{const big=R*1000,c=CAPS[C],fill=.693*(TOP+big)*c/1e9,empty=.693*big*c/1e9;return {big,c,fill,empty,blink:fill+empty}};
const kilo=R=>R>=1000?R/1000+' MΩ':R+' kΩ',nano=C=>CAPS[C]>=1000?CAPS[C]/1000+' µF':CAPS[C]+' nF';
const speed={
 sliders:[{id:'R',name:'Big resistor',min:10,max:1000,step:10,value:1000,show:kilo},{id:'C',name:'Capacitor',min:0,max:4,step:1,value:2,show:nano}],
 values:({R,C})=>({RB:kilo(R),C1:nano(C)}),
 steps(set){
  const {big,c,fill,empty,blink}=times(set),rate=1/blink,sum=(r,t)=>`0.693 × ${ohms(r)} × ${farads(c)} = ${secs(t)}`;
  return [
   {title:'Start with R × C',answer:secs(big*c/1e9),glow:['RB','C1'],lines:[`${ohms(big)} × ${farads(c)} = ${secs(big*c/1e9)}`,'That’s how long an empty capacitor takes to get 63% full. The 555 only uses part of it.']},
   {title:'Filling',answer:secs(fill),glow:['RA','RB','link','store','C1'],light:'on',lines:['One third full to two thirds: the gap left to fill halves. Halving always takes 0.693 × R × C.','It fills through both resistors, so add them:',sum(TOP+big,fill)]},
   {title:'Emptying',answer:secs(empty),glow:['C1','store','link','RB','drain'],lines:['Two thirds back to one third is another halving.','It leaves through the big one only, into pin 7:',sum(big,empty)]},
   {title:'One blink',answer:secs(blink),lines:[`${bare(fill)} + ${bare(empty)} = ${secs(blink)}`,`That’s ${rate<10?rate.toFixed(1):rate.toFixed(0)} blinks a second.`,'For any 555 wired like this: 0.693 × (top + 2 × bottom) × C.']}];
 },
 graph(set){
  const {fill,empty,blink}=times(set),x=t=>70+t*640/(2*blink),y=v=>330-v*52,cap=[],out=[],word=(X,Y,s,o='')=>`<text x="${X}" y="${Y}" style="fill:#becfda;font-size:16px;${o}">${s}</text>`,path=(p,colour)=>`<path d="M${p.map(q=>q.map(n=>n.toFixed(1))).join('L')}" fill="none" stroke="${colour}" stroke-width="3.5" stroke-linejoin="round"/>`;
  for(const k of [0,blink]){
   for(let i=0;i<=20;i++)cap.push([x(k+fill*i/20),y(5-10/3*2**(-i/20))]);
   for(let i=0;i<=20;i++)cap.push([x(k+fill+empty*i/20),y(10/3*2**(-i/20))]);
   out.push([x(k),410],[x(k+fill),410],[x(k+fill),465],[x(k+blink),465]);
  }
  const line=(v,s)=>`<path d="M70 ${y(v)}H710" stroke="#2b3c4e" stroke-width="1.5" stroke-dasharray="5 6"/>${word(60,y(v)+5,s,'text-anchor:end')}`;
  return `<svg viewBox="0 0 740 540" role="img" aria-label="Two blinks. The capacitor fills to 3.3 volts while the light is on, then empties to 1.7 volts while it is off."><rect x="2" y="2" width="736" height="536" rx="10" fill="#0d141d" stroke="#2b3c4e"/>${line(5,'5 V')}${line(10/3,'3.3 V')}${line(5/3,'1.7 V')}${line(0,'0 V')}${path(cap,'#b48cff')}${path(out,'#ff5a5a')}${word(70,48,'Voltage on the capacitor','fill:#b48cff;font-weight:600')}${word(70,392,'The light','fill:#ff8080;font-weight:600')}${word(x(fill/2),445,'on','text-anchor:middle')}${word(x(fill+empty/2),445,'off','text-anchor:middle')}${word(390,508,`Two blinks: ${secs(2*blink)}`,'text-anchor:middle')}</svg>`;
 }};
// --- What's inside the 555. The gauge on the left and the three resistors share a scale, so each mark lines up with its voltage.
const inside={
 steps:[
  {part:'marks',title:'Two marks',lines:['Three equal resistors share out the 5 V, a third each.','That gives the chip two marks: 1.7 V and 3.3 V.']},
  {part:'watchers',title:'Two watchers',lines:['Each one compares the capacitor with a mark.','The top one speaks up when it goes above 3.3 V. The bottom one, when it drops below 1.7 V.','The proper name is a comparator.']},
  {part:'memory',title:'A memory',lines:['Between the marks nobody speaks, so the chip has to remember what it heard last.','Top one: “off”. Bottom one: “on”. That’s what pin 3 sends to the light.','The proper name is a flip-flop.']},
  {part:'drain',title:'A drain',lines:['While the memory says off, this switch joins pin 7 to 0 V. The capacitor empties through it.','When it says on, the switch lets go and the capacitor fills again.','It’s a transistor.']},
  {part:'all',title:'Run it',lines:['At each mark, one speaks and it all turns round.']}],
 picture(part,t){
  const up=t<50||t===100,v=t===100?5/3:up?5-10/3*2**(-t/50):10/3*2**(-(t-50)/50),y=n=>430-n*72,low=t===0||t===100,high=t===50,volts=v.toFixed(1)+' V';
  const T=(X,Y,s,o='')=>`<text x="${X}" y="${Y}" style="fill:#dbe7ee;font-size:17px;text-anchor:middle;${o}">${s}</text>`,L=(d,colour='#b9c6cf',o='')=>`<path d="${d}" fill="none" stroke="${colour}" stroke-width="2.5" stroke-linejoin="round" ${o}/>`,dim='fill:#9db2c0;font-size:15px';
  const G=(id,s)=>`<g data-part="${id}" class="bit ${part===id?'now':'in'}">${s}</g>`,dot=(X,Y)=>`<circle cx="${X}" cy="${Y}" r="5" fill="#d5e2ea"/>`,pin=(X,Y,n)=>T(X,Y,n,'fill:#8dd4ff;font-weight:700;font-size:16px');
  const body=m=>`<rect class="lit" x="239" y="${m-27}" width="22" height="54" fill="#0d141d" stroke="#8dd4ff" stroke-width="2.5"/>`,GREEN='#5fe0a0',GREY='#5d7182';
  const watcher=(m,on)=>`<path class="lit" d="M345 ${m-34}V${m+34}L405 ${m}Z" fill="${on?'#174a35':'#141c27'}" stroke="${on?GREEN:'#9cb4c6'}" stroke-width="2.5" stroke-linejoin="round"/>`;
  const says=low?`${volts}: the bottom one says “on”. The light comes on and it starts to fill.`:high?`${volts}: the top one says “off”. The light goes off and it starts to drain.`:up?`${volts} and filling. Nobody speaks. The memory still says on.`:`${volts} and emptying. Nobody speaks. The memory still says off.`;
  return {says,svg:`<svg viewBox="0 0 670 520" role="img" aria-label="Inside the 555. The capacitor is at ${volts}, the memory says ${up?'on':'off'} and it is ${up?'not draining':'draining'}."><rect x="2" y="2" width="666" height="516" rx="10" fill="#0d141d" stroke="#2b3c4e"/><rect x="180" y="40" width="410" height="420" rx="8" fill="#111923" stroke="#9cb4c6" stroke-width="2.5"/>
${L(`M82 ${y(10/3)}H345M82 ${y(5/3)}H345`,'#ffb45e','stroke-dasharray="4 7" opacity=".55"')}
<rect x="28" y="70" width="54" height="360" rx="5" fill="#0a1017" stroke="#5d7182" stroke-width="2"/><rect x="30" y="${y(v)}" width="50" height="${v*72-2}" rx="3" fill="#8a63d8"/>${T(55,y(v)-8,volts,'fill:#c9a6ff;font-weight:700')}${T(72,455,'capacitor',dim)}
${L('M82 415H120M120 165V415M120 165H345M120 335H345','#a987ec')}${dot(120,335)}${pin(166,157,6)}${pin(166,327,2)}
${G('marks',`${L('M250 40V103M250 157V223M250 277V343M250 397V460')}${body(130)}${body(250)}${body(370)}${L('M250 190H345M250 310H345','#ffb45e')}${dot(250,190)}${dot(250,310)}${T(300,214,'3.3 V','fill:#ffb45e;font-weight:600')}${T(300,300,'1.7 V','fill:#ffb45e;font-weight:600')}`)}${pin(264,33,8)}${T(228,33,'5 V',dim)}${pin(264,480,1)}${T(228,480,'0 V',dim)}
${G('watchers',watcher(178,high)+watcher(322,low))}${L('M405 178H430V225H450',high?GREEN:GREY)}${L('M405 322H430V275H450',low?GREEN:GREY)}${T(446,168,'off',`fill:${high?GREEN:'#9db2c0'};font-weight:600`)}${T(446,345,'on',`fill:${low?GREEN:'#9db2c0'};font-weight:600`)}
${G('memory',`<rect class="lit" x="450" y="200" width="92" height="100" rx="6" fill="#141c27" stroke="#8dd4ff" stroke-width="2.5"/>${T(496,232,'memory',dim)}${T(496,272,up?'ON':'OFF',`font-weight:700;font-size:27px;fill:${up?'#ff8080':'#dbe7ee'}`)}`)}
${L('M542 225H632V240',up?'#ff8080':GREY)}${pin(604,217,3)}<circle cx="632" cy="262" r="22" fill="#ff5a5a" fill-opacity="${up?.85:.12}" stroke="#ff5a5a" stroke-width="2.5"/>${T(632,306,'light',dim)}
${L('M542 275H562V372',up?GREY:'#c9a6ff','stroke-dasharray="3 6"')}
${G('drain',`${L('M632 372H575M520 372H500V430H250',up?'#b9c6cf':'#c9a6ff')}<path class="lit" d="${up?'M520 372L568 346':'M520 372H575'}" stroke="${up?'#dbe7ee':'#c9a6ff'}" stroke-width="4" stroke-linecap="round"/><circle cx="520" cy="372" r="5" fill="#d5e2ea"/><circle cx="575" cy="372" r="5" fill="#d5e2ea"/>${T(546,402,up?'not draining':'draining',dim)}`)}${dot(250,430)}${pin(604,364,7)}${T(630,395,'resistors',dim)}
</svg>`};
 }};
// --- Every current, in the light-on half and the light-off half. The chip's own 2 and 3 mA, and what its output drops, are the
// NE555 datasheet's typical figures at 5 V. The LED is taken as 1.8 V. Each big current that goes in at +5 V comes back at 0 V.
const mA=(at,label,...path)=>({kind:'big',at,label,path}),uA=(at,label,...path)=>({kind:'tiny',at,label,path});
const currents=[
 {title:'Light on',answer:'about 4 mA',light:'on',alt:'Light on. About 4 mA goes in: 2 mA through the light and 2 mA to run the chip. The capacitor fills with about 3 microamps.',
  lines:['The light, 2 mA: in at pin 8, out at pin 3, then through the 1 kΩ and the LED. Pin 3 gives about 3.7 V and the LED keeps 1.8 V, so 1.9 V ÷ 1,000 Ω.','The chip itself, 2 mA: pin 8 to pin 1.','The capacitor, 3.3 µA: through both resistors, dropping to 1.7 µA as it fills. That’s about a thousand times less.'],
  flows:[mA([235,38],'4 mA','140,50','320,50','320,120'),mA([540,235],'2 mA','320,120','320,165','400,165','400,240','500,240','500,470','320,470'),mA([358,318],'2 mA','320,165','320,470'),mA([235,500],'4 mA','320,470','140,470'),uA([202,222],'3.3 µA','140,50','140,470')]},
 {title:'Light off',answer:'about 8 mA',light:'',alt:'Light off. About 8 mA goes in: 5 mA through the 1 kilohm into pin 7 and 3 mA to run the chip. The capacitor empties with about 3 microamps.',
  lines:['The light, nothing: pin 3 is at about 0 V, so there’s no push.','The drain, 5 mA: 5 V ÷ 1,000 Ω, through the 1 kΩ into pin 7 and out of pin 1. It does no useful work.','The chip itself, 3 mA: pin 8 to pin 1.','The capacitor, 3.3 µA: back up through the 1 MΩ into pin 7, dropping to 1.7 µA as it empties.'],
  flows:[mA([205,152],'5 mA','140,50','140,170','290,170','290,360','320,360'),mA([235,38],'3 mA','140,50','320,50','320,360'),mA([235,500],'8 mA','320,360','320,470','140,470'),{kind:'big',at:[75,30],label:'8 mA'},uA([202,222],'3.3 µA','140,360','140,170'),{kind:'none',at:[540,235],label:'0 mA'}]}];
// --- The pins, in order. Hold the chip with its notch at the top: 1 is top left.
const pins=[
 {name:'Ground',job:'0 V',what:'The chip’s 0 V. Every other voltage is measured from here.',here:'The supply’s 0 V.',without:'Left off, nothing works. Swapped with pin 8, it can kill the chip.'},
 {name:'Trigger',job:'Starts it',what:'Watches a voltage. When it drops below a third of the supply, it turns pin 3 on.',here:'The timing capacitor, joined to pin 6, to run over and over. For one go, a button that pulls it to 0 V.',without:'Left loose, stray signals can set it off at random.'},
 {name:'Output',job:'On or off',what:'The answer comes out here. It’s either high, about 3.7 V on a 5 V supply, or low, near 0 V.',here:'Whatever you want to switch. An LED always goes through a resistor.',without:'A motor or a bare LED straight on it can take too much current.'},
 {name:'Reset',job:'Low stops it',what:'An off switch. Pull it down to 0 V and pin 3 goes low and stays there, whatever the others say.',here:'The supply’s +, unless you want a way to stop it.',without:'Left loose, stray signals can stop it at random.'},
 {name:'Control',job:'Moves the marks',what:'Joined to the two-thirds mark inside. Your own voltage here moves both marks, and so the speed.',here:'Usually nothing, or 10 nF to 0 V to steady it.',without:'On a rail by mistake, the timing goes wrong.'},
 {name:'Threshold',job:'Ends it',what:'Watches a voltage. When it goes above two thirds of the supply, it turns pin 3 off.',here:'The timing capacitor.',without:'Not on the capacitor, it never sees it fill, so the output never turns off.'},
 {name:'Discharge',job:'The drain',what:'A switch to 0 V. It’s joined to 0 V while pin 3 is low, and to nothing while pin 3 is high.',here:'Between the two timing resistors, so the capacitor can empty through the lower one.',without:'Straight to the supply’s +, it shorts it to 0 V each time it drains.'},
 {name:'Supply',job:'Power in',what:'Power in. The ordinary NE555 runs on anything from 4.5 to 16 V.',here:'The supply’s +. Put 100 nF from here to 0 V, close to the chip.',without:'Swapped with pin 1, it can kill the chip. Check both before you switch on.'}];
// --- The output wave, drawn like a scope. The sliders stop at sizes you can buy.
const OHMS=[1,2.2,4.7,10,22,47,100,220,470,1000],NANO=[10,47,100,220,470,1000,10000],time=t=>t>=.1?+t.toPrecision(3)+' s':t>=1e-4?+(t*1e3).toPrecision(3)+' ms':+(t*1e6).toPrecision(3)+' µs';
const rate=f=>f>=1e4?(f/1e3).toFixed(0)+',000':f>=10?Math.round(f).toLocaleString('en-GB'):f>=1?f.toFixed(1):f.toPrecision(2);
const wave={
 start:'Move a slider and watch which part of the wave stretches.',
 sliders:[
  {id:'top',name:'Top resistor',min:0,max:9,step:1,value:0,show:i=>kilo(OHMS[i]),why:'The top resistor changes only the filling. The on part stretches or shrinks, and the off part stays the same.'},
  {id:'bottom',name:'Bottom resistor',min:0,max:9,step:1,value:9,show:i=>kilo(OHMS[i]),why:'The capacitor fills and empties through the bottom resistor, so both parts change.'},
  {id:'cap',name:'Capacitor',min:0,max:6,step:1,value:3,show:i=>NANO[i]>=1000?NANO[i]/1000+' µF':NANO[i]+' nF',why:'The capacitor stretches on and off by the same amount. The shape stays the same, only faster or slower.'}],
 // The time scale stays put while one and a half to eight blinks fit across, so you can see the wave change.
 read({top,bottom,cap},square){
  const a=OHMS[top]*1e3,b=OHMS[bottom]*1e3,c=NANO[cap]/1e9,on=.693*(a+b)*c,off=.693*b*c,blink=on+off,f=1/blink;
  if(!square||10*square<1.5*blink||10*square>8*blink){
   const least=blink*2.5/10,ten=10**Math.floor(Math.log10(least));
   square=[1,2,5,10].map(n=>n*ten).find(n=>n>=least*.999);
  }
  return {on,off,blink,square,facts:[['On',time(on)],['Off',time(off)],['Blinks',rate(f)+' a second'],['On for',Math.round(100*on/blink)+'%']],fast:f>50};
 },
 graph({on,off,blink,square,fast}){
  const W=58,L=62,x=t=>L+t/square*W,end=10*square,out=[],cap=[],high=3.7,yo=v=>220-v*30,yc=v=>440-v*30;
  // Each part is cut off at the right-hand edge.
  for(let k=0;k<end;k+=blink){
   for(const [from,long,up] of [[k,on,true],[k+on,off,false]]){
    if(from>=end)break;
    const stop=Math.min(end,from+long);
    out.push([x(from),yo(up?high:.1)],[x(stop),yo(up?high:.1)]);
    for(let i=0;i<=16;i++){const t=from+(stop-from)*i/16,g=2**(-(t-from)/long);cap.push([x(t),yc(up?5-10/3*g:10/3*g)])}
   }
  }
  const T=(X,Y,s,o='')=>`<text x="${X}" y="${Y}" style="fill:#9db2c0;font-size:15px;${o}">${s}</text>`,P=(p,colour,name)=>`<path data-trace="${name}" d="M${p.map(q=>q.map(n=>n.toFixed(1)).join(' ')).join('L')}" fill="none" stroke="${colour}" stroke-width="3.5" stroke-linejoin="round"/>`;
  const grid=(y,h)=>`<path d="${Array.from({length:11},(_,i)=>`M${L+i*W} ${y}V${y+h}`).join('')}" stroke="#223040" stroke-width="1.5"/>`,level=(y,s)=>`<path d="M${L} ${y}H${L+580}" stroke="#2b3c4e" stroke-width="1.5" stroke-dasharray="5 6"/>${T(L-8,y+5,s,'text-anchor:end')}`;
  const span=(from,to,s)=>x(to)-x(from)<66?'':`<path d="M${x(from)+3} 98H${x(to)-3}" stroke="#ffd257" stroke-width="1.5"/>${T((x(from)+x(to))/2,91,s,'text-anchor:middle;fill:#ffd257;font-weight:600')}`;
  return `<svg viewBox="0 0 670 520" role="img" aria-label="Pin 3 is high for ${time(on)}, then low for ${time(off)}, over and over. The capacitor climbs to 3.3 volts while it is high and falls to 1.7 volts while it is low."><rect x="2" y="2" width="666" height="516" rx="10" fill="#0d141d" stroke="#2b3c4e"/>${T(L,36,'Output, pin 3','fill:#ff8080;font-weight:600;font-size:17px')}${fast?T(642,36,'Too fast to see: the light just looks on','text-anchor:end'):''}${grid(62,170)}${level(yo(5),'5 V')}${level(yo(0),'0 V')}${span(0,on,'on '+time(on))}${span(on,blink,'off '+time(off))}${P(out,'#ff5a5a','output')}${T(L,274,'Capacitor, pin 6','fill:#b48cff;font-weight:600;font-size:17px')}${grid(286,166)}${level(yc(10/3),'3.3 V')}${level(yc(5/3),'1.7 V')}${level(yc(0),'0 V')}${P(cap,'#b48cff','capacitor')}${T(352,490,'One square across = '+time(square),'text-anchor:middle;fill:#dbe7ee;font-size:16px')}</svg>`;
 }};
// --- What it is, before any circuit.
const {T:word,frame}=window.bench,Y='#ffd84d',PK='#ff7ad9',B='#8dd4ff';
const mid=(x,y,s,o='')=>word(x,y,s,'text-anchor:middle;'+o),bold='fill:#edf7ff;font-weight:700;font-size:20px;';
const trace=(d,colour,o='')=>`<path d="${d}" fill="none" stroke="${colour}" stroke-width="3.5" stroke-linejoin="round" ${o}/>`;
// A square wave: `on` and `off` are widths, starting high.
const square=(x,y,h,on,off,n)=>{let d=`M${x} ${y}`,at=x;for(let i=0;i<n;i++){d+=`V${y-h}H${at+on}V${y}H${at+on+off}`;at+=on+off}return d};
const basics=[
 ()=>frame('A 555 with its output switching on and off, and a light following it.',`<rect x="80" y="80" width="170" height="120" rx="10" fill="#1a222d" stroke="${B}" stroke-width="2.5"/>${mid(165,150,'555','fill:#fff;font-weight:700;font-size:34px')}${trace('M250 140H430',Y)}${mid(340,125,'output','font-size:18px;fill:'+Y)}<circle cx="480" cy="140" r="62" fill="#ff5a5a" opacity=".25"/><circle cx="480" cy="140" r="36" fill="#ff5a5a" fill-opacity=".75" stroke="#ff8080" stroke-width="3"/>${trace(square(70,420,110,90,90,3)+'V310H640',Y)}${[115,295,475].map(x=>mid(x,295,'on',bold)).join('')}${[205,385,565].map(x=>mid(x,450,'off',bold+'fill:#9db2c0;')).join('')}`),
 ()=>{
  const fill=(x0,up)=>Array.from({length:21},(_,i)=>{const g=2**(-i/20);return `${(x0+i*4.6).toFixed(1)} ${(up?60+160*g:300-160*g).toFixed(1)}`}).join('L');
  let c='M'+fill(70,true);for(let k=0;k<3;k++)c+='L'+fill(162+k*184,false)+(k<2?'L'+fill(254+k*184,true):'');
  return frame('A capacitor fills and empties between two marks. The output is on while it fills and off while it empties.',`${word(70,42,'The capacitor','font-weight:700;font-size:18px;fill:'+PK)}${[[140,'full enough'],[220,'empty enough']].map(([y,s],i)=>`<path d="M70 ${y}H625" stroke="#fff" stroke-dasharray="5 6" opacity=".6"/>${word(625,i?y+22:y-8,s,'text-anchor:end;fill:#dbe7ee')}`).join('')}${trace(c,PK)}${mid(100,265,'fills',bold)}${mid(208,265,'empties',bold)}${word(70,335,'The output','font-weight:700;font-size:18px;fill:'+Y)}${trace(square(70,455,80,92,92,3),Y)}${mid(116,490,'on',bold)}${mid(208,490,'off',bold+'fill:#9db2c0;')}`)},
 ()=>frame('Top: the output goes on and off over and over. Bottom: one press gives one timed pulse.',`${word(60,62,'Over and over','font-size:20px;font-weight:700;fill:#edf7ff')}${trace(square(60,200,90,70,70,4),Y)}${word(60,300,'One go','font-size:20px;font-weight:700;fill:#edf7ff')}${trace('M60 430H190V340H440V430H620',Y)}<path d="M190 480V445M182 455L190 443L198 455" stroke="${B}" stroke-width="3" fill="none"/>${mid(190,502,'you press','fill:'+B)}${mid(315,395,'a set time',bold)}`),
 ()=>frame('Four uses: blink a light, make a beep, tick for a counter, and turn a light off by itself.',[['Blink a light','a few times a second',square(0,0,34,28,28,3)],['Make a beep','hundreds a second',square(0,0,34,7,7,12)],['Tick for a counter','one step each tick',square(0,0,34,12,44,3)],['Turn itself off','one go, then off','M0 0V-34H110V0H168']].map(([a,b,d],i)=>{const x=30+(i%2)*312,y=40+(i>>1)*225;return `<rect x="${x}" y="${y}" width="298" height="205" rx="10" fill="#101a25" stroke="#304154"/><g transform="translate(${x+65} ${y+82})">${trace(d,Y)}</g>${mid(x+149,y+135,a,bold)}${mid(x+149,y+165,b)}`}).join('')),
 ()=>frame('The supply can be 4.5 to 16 volts. 5 volts is inside that.',`${mid(335,110,'Supply it can take',bold)}<rect x="75" y="170" width="520" height="46" rx="8" fill="#5b2530"/><rect x="${75+4.5*26}" y="170" width="${11.5*26}" height="46" fill="#2f8f6b"/>${[[0,'0 V'],[4.5,'4.5 V'],[16,'16 V']].map(([v,s])=>mid(75+v*26,248,s,'fill:#edf7ff')).join('')}<path d="M205 162V224" stroke="#fff" stroke-width="3"/>${mid(222,152,'5 V',bold)}${mid(335,330,'LED? Add a resistor.',bold)}${mid(335,365,'Motor? Add a transistor.',bold)}${mid(335,400,'Never swap the two power pins.',bold)}`)];
window.circuits.ne555={lead:'A timer that switches things on and off.',after:['How','How does it do that?'],
 links:[['rc-circuit.html','Why it curves: RC circuit →'],['dice.html','555 project: dice →']],
 pages:{Basics:{steps:[
  {title:'What it does',lines:['A 555 is a timer chip. Its output switches on and off at a speed you choose, with no code.']},
  {title:'Where the time comes from',lines:['It watches a capacitor fill and empty through resistors. Full enough, the output goes off. Empty enough, it comes back on.','Bigger parts take longer, so you set the speed.']},
  {title:'Two ways to use it',lines:['Over and over, like a heartbeat. Or one go: press a button and the output is on for a set time, then off.']},
  {title:'What it’s for',lines:['Blinking lights, beeps, a steady tick for counters, and lights that turn themselves off.']},
  {title:'Be careful of',lines:['Too much voltage, or power the wrong way round. Either can kill it.']}],
  picture:i=>({svg:basics[i]()})}},
 chip:'555',pins,speed,wave,inside,currents,
 currentNote:'Arrows go from + to −. Typical figures, not measured. The 100 nF only gives a quick burst as the chip switches.',
 probe:{tip:'c7',clip:'-b17',tag:[240,150],clipTag:[384,275],settings:['100 ms','Roll','on'],note:'Worked out, not measured. Yours may differ, because the capacitor does.',screens:[
  {alt:'Pin 3 switches between about 0 and 3.7 volts, 153 milliseconds each way.',from:0,across:100,unit:'ms',trace:t=>(t+60)%305<152.5?3.7:.1,lines:[245,397.5],notes:[[321,5.3,'153 ms','middle'],[170,4.1,'LED on','middle'],[620,4.1,'LED on','middle']]},
  {alt:'Pin 6 climbs to 3.33 volts and falls to 1.67 volts, over and over.',from:0,across:100,unit:'ms',trace:t=>{const a=(t+60)%311.6;return a<173?4.545-2.878*Math.exp(-a/200):10/3*Math.exp(-(a-173)/200)},ghost:()=>10/3,notes:[[990,3.6,'3.33 V','end'],[990,1.1,'turns at 1.67 V','end']]}],steps:[
  {title:'Where to attach',answer:'c7 and − rail',lines:['Supply off. Hook the tip on the 1 kΩ’s bare leg at c7. That’s pin 3, the output.','Put the clip on a short wire in the − rail. Only ever clip to 0 V: it joins to earth inside the scope.']},
  {title:'Set it up',lines:['Press Roll, so it draws as it happens. Supply on, then Run/Stop to freeze it.']},
  {title:'What you’ll see',answer:'153 ms each',lines:['Pin 3 jumps between low and about 3.7 V. The LED is on while it’s high.','Put a cursor on each edge of one pulse: 0.693 × 1 MΩ × 220 nF = 153 ms.']},
  {title:'Move the tip to c6',answer:'the capacitor',lines:['Supply off, then hook it on the 1 MΩ’s leg. Now you see the capacitor fill and empty, turning at one third and two thirds of 5 V.','The probe takes a little current too, so this one fills slower: about 173 ms up, 139 ms down.']}]},
 title:'Blink a light',columns:20,beat:.305,
 alt:'A 555 on a breadboard with two timing resistors, a capacitor and a red LED.',
 kit:[['1','555 timer'],['1','red LED'],['2','1 kΩ'],['1','1 MΩ'],['1','220 nF (224)'],['1','100 nF (104)'],['1','breadboard'],['7','wires']],
 steps:[
  {text:'Supply <b>off</b>. Set it to 5.0 V, 50 mA. Its + goes to the top red rail and its − to the top blue rail. Two wires carry both down to the bottom rails.',add:[wire('+t1','+b1','red'),wire('-t2','-b2','black')]},
  {text:'Push the 555 in across the gap, notch to the left. Pin 1 goes in [e5].',add:[chip('U1','555',5,8)]},
  {text:'<b>Power.</b> Pin 8 [j5] to +. Pin 1 [a5] to −.',add:[wire('+t5','j5','red'),wire('a5','-b5','black')]},
  {text:'<b>Reset.</b> Pin 4 [a8] to +, so it’s allowed to run.',add:[wire('a8','+b8','red','pin4')]},
  {text:'<b>Fill.</b> 1 kΩ from + to pin 7 [i6]. Then 1 MΩ from pin 7 [h6] over the chip to pin 2 [c6].',add:[resistor('RA','+t6','i6','1 kΩ'),resistor('RB','h6','c6','1 MΩ')]},
  {text:'<b>Watch.</b> Join pin 6 [g7] to pin 2 [d6].',add:[wire('g7','d6','purple','link')]},
  {text:'<b>Store.</b> 220 nF from pin 6 [j7] to the top − rail. Either way round.',add:[cap('C1','j7','-t8','224')]},
  {text:'<b>Light.</b> 1 kΩ from pin 3 [c7] to [c13]. LED long leg [d13], short leg [d14]. Then [a14] to −.',add:[resistor('R1','c7','c13','1 kΩ'),led('LED','d13','d14','#ff5a5a'),wire('a14','-b14','black')]},
  {text:'<b>Steady.</b> 100 nF across the two top rails, beside the chip.',add:[cap('C4','+t13','-t13','104')]},
  {text:'Check pins 1 and 8 again: swapped, they can kill the chip. Supply <b>on</b>.',add:[]}],
 done:'It should blink about three times a second, like this.',
 wrong:'Nothing? Supply off. Check the LED’s long leg is in d13, then pins 1, 4 and 8.',
 size:[670,520],
 notes:[[108,55,'+5 V','big'],[108,475,'0 V','big'],[380,418,'leave empty']],
 schematic:[
  rail('+','140,50','320,50','380,50','590,50'),rail('-','140,470','215,470','320,470','500,470','590,470'),
  {kind:'chip',step:1,id:'U1',name:'555',nameAt:94,box:[270,120,160,260],legs:{1:'320,380',2:'270,330',3:'430,240',4:'380,120',5:'380,380',6:'270,240',7:'270,170',8:'320,120'},names:{1:'ground',2:'trigger',3:'output',4:'reset',5:'control',6:'threshold',7:'discharge',8:'supply'}},
  line(2,null,'320,120','320,50'),line(2,null,'320,380','320,470'),line(3,'pin4','380,120','380,50'),
  part(4,'resistor','RA','140,50','140,170','1 kΩ',-1),part(4,'resistor','RB','140,170','140,290','1 MΩ',-1),line(4,'drain','140,170','270,170'),line(4,'trig','140,290','210,290','210,330','270,330'),
  line(5,'sense','210,290','210,240','270,240'),
  line(6,'store','140,290','140,360'),part(6,'cap','C1','140,360','140,470','220 nF',-1),
  line(7,null,'430,240','500,240'),part(7,'resistor','R1','500,240','500,345','1 kΩ'),{kind:'led',step:7,id:'LED',legs:{long:'500,345',short:'500,470'},colour:'#ff5a5a'},
  part(8,'cap','C4','590,50','590,470','100 nF')],
 // A second capacitor, for the experiment that adds one.
 extra:{board:[cap('C2','h7','-t11','224')],schematic:[line(-1,'store2','140,360','215,360'),part(-1,'cap','C2','215,360','215,470','220 nF')]},
 change:[
  {do:'Add a second 220 nF beside the first',see:'It blinks half as fast. Twice as much to fill, so it takes twice as long.',extra:true,glow:['C2','store2'],beat:.61},
  // Too fast to blink on the page: at 15 a second it just looks lit.
  {do:'Swap the 1 MΩ for 220 kΩ',see:'About 15 blinks a second, so it flickers. 4.5 times less resistance, so 4.5 times faster.',values:{RB:'220 kΩ'},glow:['RB'],light:'on'},
  {do:'Move pin 4’s wire from + to −',see:'It stops. Pin 4 is the off switch.',glow:['pin4'],light:'off'},
  {do:'Scope on pin 6, probe on 10×',see:'You see it fill and empty, between about 1.7 V and 3.3 V.',glow:['store','link','sense','C1']}]};
})();
