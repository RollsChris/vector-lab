// The one Discovery path: every stop, and how far you've got. Every page that shows either reads it from here.
// A stop with `play` is an experiment to run (src/experiments). The rest open their lessons in discovery.html.
// Stops follow the dates, except the ones with `early`, which say why they jump the queue.
window.discoveryPath=(()=>{
const eras=[
 {name:'Start with a puzzle',stops:[
  {id:'gilbert',when:'1600',who:'Gilbert',asks:'What makes rubbed amber pull?',lessons:['static'],play:true,early:'Out of order: it’s the puzzle the rest of the path solves.'}]},
 {name:'Before electricity',stops:[
  {id:'rods',when:'2600 BC',who:'Egypt’s builders',asks:'How long is it, and how heavy?',lessons:['scale','weight']},
  {id:'lever',when:'3rd century BC',who:'Archimedes',asks:'Why does a long arm win?',lessons:['lever']},
  {id:'wedge',when:'1586',who:'Stevin',asks:'When do pushes cancel out?',lessons:['balance']}]},
 {name:'What a push does',stops:[
  {id:'galileo',when:'Early 1600s',who:'Galileo',asks:'How does a falling thing speed up?',lessons:['motion','speedup'],play:true},
  {id:'hooke',when:'1678',who:'Hooke',asks:'Can a spring measure a push?',lessons:['spring'],play:true},
  {id:'newton',when:'1687',who:'Newton',asks:'What does a push really do?',lessons:['push','force'],play:true}]},
 {name:'A pull with nothing touching',stops:[
  {id:'dufay',when:'1733',who:'Du Fay',asks:'Is there more than one kind of charge?',lessons:['sign'],play:true},
  {id:'coulomb',when:'1785',who:'Coulomb',asks:'How much harder does closer push?',lessons:['twist','share','distance','product'],play:true},
  {id:'faraday-lines',when:'1840s',who:'Faraday',asks:'What’s in the empty space?',lessons:['field'],early:'Out of order: it makes voltage easier to see.'}]},
 {name:'Charge on the move',stops:[
  {id:'rumford',when:'1798',who:'Rumford',asks:'Where does the effort go?',lessons:['work']},
  {id:'volta',when:'1800',who:'Volta',asks:'Can you keep charge moving?',lessons:['voltage'],play:true},
  {id:'orsted',when:'1820',who:'Ørsted',asks:'Does a current do anything to a magnet?',lessons:['needle'],play:true},
  {id:'schweigger',when:'1820',who:'Schweigger',asks:'How do you see a tiny current?',lessons:['current']},
  {id:'ohm',when:'1826',who:'Ohm',asks:'How much gets through a wire?',lessons:['wire'],play:true}]},
 {name:'Faraday’s years',stops:[
  {id:'faraday-coil',when:'1831',who:'Faraday',asks:'Can a magnet make a current?',lessons:['coil'],play:true},
  {id:'pixii',when:'1832',who:'Pixii',asks:'What if you keep the magnet spinning?',lessons:['wave']},
  {id:'faraday-weigh',when:'1833',who:'Faraday',asks:'Can you weigh electricity?',lessons:['silver']},
  {id:'jars',when:'1837',who:'Faraday',asks:'How do you store charge?',lessons:['storage']}]},
 {name:'Circuits',stops:[
  {id:'kirchhoff',when:'1845',who:'Kirchhoff',asks:'What happens where wires join?',lessons:['junction','loop'],early:'Out of order: his rules explain the next two.'},
  {id:'poggendorff',when:'1841',who:'Poggendorff',asks:'Can you share out a voltage?',lessons:['divider']},
  {id:'wheatstone',when:'1843',who:'Wheatstone',asks:'What do two paths do?',lessons:['parallel','meter']},
  {id:'cable',when:'1858',who:'The Atlantic cable',asks:'Why did the message crawl?',lessons:['rc']}]},
 {name:'Electronics',stops:[
  {id:'braun',when:'1874',who:'Braun',asks:'Does everything obey Ohm?',lessons:['diode']},
  {id:'millikan',when:'1909',who:'Millikan',asks:'What’s the smallest charge there is?',lessons:['drop','count']},
  {id:'black',when:'1927',who:'Black',asks:'How do you make a clean amplifier?',lessons:['audio','gain']}]}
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
return {eras,stops,state,lesson,holding:id=>stops.find(s=>s.lessons.includes(id)),after:id=>stops[stops.findIndex(s=>s.id===id)+1]};
})();
