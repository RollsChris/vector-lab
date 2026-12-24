// The one Discovery path: every stop, and how far you've got. Every page that shows either reads it from here.
// A stop with `play` is an experiment to run (src/experiments). The rest open their lessons in discovery.html.
// `leaves` is what a stop settled and the question it hands on. The next stop opens with it.
// Stops follow the dates, except the ones with `early`, which say why they jump the queue.
window.discoveryPath=(()=>{
const eras=[
 {name:'Start with a puzzle',stops:[
  {id:'gilbert',when:'1600',who:'Gilbert',asks:'What makes rubbed amber pull?',lessons:['static'],play:true,early:'Out of order: it’s the puzzle the rest of the path solves.',leaves:'Lots of rubbed things pull, not just amber. But how hard? First you need a way to measure a pull.'}]},
 {name:'Before electricity',stops:[
  {id:'rods',when:'2600 BC',who:'Egypt’s builders',asks:'How long is it, and how heavy?',lessons:['scale','weight'],play:true,leaves:'Count matching stones and you can put a number on a pull. But where you push seems to matter too.'},
  {id:'lever',when:'3rd century BC',who:'Archimedes',asks:'Why does a long arm win?',lessons:['lever'],play:true,leaves:'A small push far out can match a big one close in. So what about pushes in different directions?'},
  {id:'wedge',when:'1586',who:'Stevin',asks:'When do pushes cancel out?',lessons:['balance'],play:true,leaves:'Pushes can cancel, and then nothing moves. So what happens when they don’t?'}]},
 {name:'What a push does',stops:[
  {id:'galileo',when:'Early 1600s',who:'Galileo',asks:'How does a falling thing speed up?',lessons:['motion','speedup'],play:true,leaves:'A steady pull adds the same speed every second. But there’s still no meter for the pull itself.'},
  {id:'hooke',when:'1678',who:'Hooke',asks:'Can a spring measure a push?',lessons:['spring'],play:true,leaves:'A spring’s stretch tells you the size of a pull. Now you can ask what that pull does.'},
  {id:'newton',when:'1687',who:'Newton',asks:'What does a push really do?',lessons:['push','force'],play:true,leaves:'A push changes speed, and more weight means less change. Now you can go back to the amber with proper tools.'}]},
 {name:'A pull with nothing touching',stops:[
  {id:'dufay',when:'1733',who:'Du Fay',asks:'Is there more than one kind of charge?',lessons:['sign'],play:true,leaves:'There are two kinds of charge. Same kinds push apart, different kinds pull together. But how hard?'},
  {id:'coulomb',when:'1785',who:'Coulomb',asks:'How much harder does closer push?',lessons:['twist','share','distance','product'],play:true,leaves:'Twice as close pushes four times as hard. But nothing touches, so what’s in the gap?'},
  {id:'faraday-lines',when:'1840s',who:'Faraday',asks:'What’s in the empty space?',lessons:['field'],play:true,early:'Out of order: it makes voltage easier to see.',leaves:'The space around a charge pushes at every point. So moving a charge through it must take effort.'}]},
 {name:'Charge on the move',stops:[
  {id:'rumford',when:'1798',who:'Rumford',asks:'Where does the effort go?',lessons:['work'],play:true,leaves:'Effort doesn’t vanish. It turns into heat. So could something hand that effort to charge, and keep doing it?'},
  {id:'volta',when:'1800',who:'Volta',asks:'Can you keep charge moving?',lessons:['voltage'],play:true,leaves:'A battery keeps charge moving by giving energy to every bit of it. What does moving charge do?'},
  {id:'orsted',when:'1820',who:'Ørsted',asks:'Does a current do anything to a magnet?',lessons:['needle'],play:true,leaves:'Moving charge turns a compass, so a needle can measure it. But a small current hardly moves it.'},
  {id:'schweigger',when:'1820',who:'Schweigger',asks:'How do you see a tiny current?',lessons:['current'],play:true,leaves:'Loop the wire and the small nudges add up. Now you can measure a current and ask what sets its size.'},
  {id:'ohm',when:'1826',who:'Ohm',asks:'How much gets through a wire?',lessons:['wire'],play:true,leaves:'More push gives more current, and more wire gives less. If a current can move a magnet, can a magnet make a current?'}]},
 {name:'Faraday’s years',stops:[
  {id:'faraday-coil',when:'1831',who:'Faraday',asks:'Can a magnet make a current?',lessons:['coil'],play:true,leaves:'A magnet makes a current, but only while it’s moving. So what if it never stops?'},
  {id:'pixii',when:'1832',who:'Pixii',asks:'What if you keep the magnet spinning?',lessons:['wave'],play:true,leaves:'Keep it spinning and the current runs back and forth. But how much charge has gone past?'},
  {id:'faraday-weigh',when:'1833',who:'Faraday',asks:'Can you weigh electricity?',lessons:['silver'],play:true,leaves:'The metal a current leaves behind tells you how much charge passed. Can you keep some for later?'},
  {id:'jars',when:'1837',who:'Faraday',asks:'How do you store charge?',lessons:['storage'],play:true,leaves:'Two plates can hold charge apart. That’s every basic part. What happens when you join them up?'}]},
 {name:'Circuits',stops:[
  {id:'kirchhoff',when:'1845',who:'Kirchhoff',asks:'What happens where wires join?',lessons:['junction','loop'],play:true,early:'Out of order: his rules explain the next two.',leaves:'What flows into a join flows out, and the volts round a loop are all used up. Now you can design with that.'},
  {id:'poggendorff',when:'1841',who:'Poggendorff',asks:'Can you share out a voltage?',lessons:['divider'],play:true,leaves:'Two resistances in a row share out the voltage. What if they sit side by side?'},
  {id:'wheatstone',when:'1843',who:'Wheatstone',asks:'What do two paths do?',lessons:['parallel','meter'],play:true,leaves:'A second path lets more through. What if the path leads to something that stores charge?'},
  {id:'cable',when:'1858',who:'The Atlantic cable',asks:'Why did the message crawl?',lessons:['rc'],play:true,leaves:'Filling a store through a resistance gets slower as it fills. So far, every part works the same both ways round.'}]},
 {name:'Electronics',stops:[
  {id:'braun',when:'1874',who:'Braun',asks:'Does everything obey Ohm?',lessons:['diode'],play:true,leaves:'Some joins only let current through one way. But what is it that’s actually flowing?'},
  {id:'millikan',when:'1909',who:'Millikan',asks:'What’s the smallest charge there is?',lessons:['drop','count'],play:true,leaves:'Charge comes in equal lumps. Steer them and a small signal can control a big one.'},
  {id:'black',when:'1927',who:'Black',asks:'How do you make a clean amplifier?',lessons:['audio','gain'],play:true,leaves:'Feed a little of the output back and an amplifier stays true. That’s the start of modern electronics.'}]}
];
const stops=eras.flatMap(era=>era.stops);
const saved=key=>{try{return JSON.parse(localStorage.getItem(key))||{}}catch{return {}}};
const lesson=id=>`/electronics/discovery.html#${id}`;
/** Progress, worked out fresh from what the experiments and the lessons each saved. */
function state(){
 const runs=saved('ink.path.v1'),book=saved('ink.discovery.v1');
 // Reaching the end of the steps counts. Nobody has to answer a question to move on.
 const read=id=>!!(book[id]?.read||book[id]?.done);
 const done=s=>s.play?!!runs.done?.includes(s.id):s.lessons.every(read);
 const begun=s=>!done(s)&&(s.play?!!runs.beats?.[s.id]:s.lessons.some(read));
 const href=s=>s.play?`/electronics/experiment.html#${s.id}`:lesson(s.lessons.find(id=>!read(id))??s.lessons[0]);
 const count=stops.filter(done).length,next=stops.find(s=>!done(s));
 return {read,done,begun,href,count,total:stops.length,next,started:!!count||stops.some(begun)};
}
return {eras,stops,state,lesson,holding:id=>stops.find(s=>s.lessons.includes(id)),after:id=>stops[stops.findIndex(s=>s.id===id)+1],before:id=>stops[stops.findIndex(s=>s.id===id)-1]};
})();
