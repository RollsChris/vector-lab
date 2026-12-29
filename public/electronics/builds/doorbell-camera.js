// Doorbell camera: its one-screen page. Shared drawing code is in ../board.js.
(()=>{
const {T,frame,blocks,monitor,chart}=window.bench,mid='text-anchor:middle;';
const wire=(a,b,colour,id,bow)=>({kind:'wire',id,legs:{a,b},colour,bow}),line=(step,id,...points)=>({kind:'line',step,id,points}),rail=(sign,...points)=>({kind:'line',step:0,rail:sign,points});
const plan={alt:'The button tells the Pi, the camera takes the picture and the Pi saves it on the card.',boxes:{button:[0,0,'Button','someone’s here'],pi:[1,0,'Raspberry Pi','runs the script'],cam:[2,0,'Camera','takes the photo'],card:[1,1,'microSD card','keeps the photos']},joins:['button>pi','pi>cam','pi>card']};
const presses={id:'presses',name:'Presses a day',min:1,max:200,step:1,value:20,show:v=>v},gb=n=>n*30*3/1000;
const photoOf=(name,dark)=>frame(`A photo called ${name}`,`<rect x="135" y="90" width="400" height="270" rx="8" fill="#16212d" stroke="#8dd4ff" stroke-width="2.5"/><path d="M135 360V300L235 215L315 290L390 235L535 330V360Z" fill="#23405a"/><circle cx="440" cy="150" r="26" fill="#ffd257"/><circle cx="330" cy="215" r="34" fill="#d9a77c"/><path d="M265 360C265 290 295 262 330 262S395 290 395 360Z" fill="#2f6f9e"/>${dark?'<rect x="135" y="90" width="400" height="270" rx="8" fill="#05070d" opacity=".72"/>':''}${T(335,410,name,mid+'fill:#fff;font-size:22px;font-family:Consolas,monospace')}`);
window.circuits['doorbell-camera']={
 project:true,back:['projects.html','All projects'],name:'Doorbell camera',lead:'Press the button and it takes a photo.',
 tabs:['Goal','Parts','Plan','Build','Code','Test','Fix','Next'],off:'Shut the Pi down and unplug it first.',safe:'Shut the Pi down and unplug it before you touch the pins. They take 3.3 V only.',
 title:'The camera first, then two wires',canvas:[720,400],ground:'PI.GND',
 alt:'A Raspberry Pi with a camera on its ribbon, and a push button on pins 11 and 9.',
 kit:[['1','Raspberry Pi 3 and its supply'],['1','Pi camera and ribbon'],['1','microSD, 16 GB or more'],['1','push button'],['2','wires with sockets']],
 steps:[
  {text:'<b>Prepare the card.</b> Check what’s on it first: this wipes it. Use Raspberry Pi Imager to write Raspberry Pi OS. Set your own username, password and Wi-Fi there.',add:[]},
  {text:'<b>Camera.</b> Pi <b>unplugged</b>. Lift the catch on the CAMERA socket, not DISPLAY. Slide the ribbon in, metal contacts facing the HDMI socket. Press the catch down.',add:[{kind:'box',id:'PI',name:'Raspberry Pi 3',x:60,y:60,w:230,gap:54,terms:[],rights:['CAMERA','GPIO17','GND','GND 2'],labels:{GPIO17:'pin 11 · GPIO17',GND:'pin 9 · GND','GND 2':'pin 6 · GND'}},{kind:'box',id:'CAM',name:'Camera',x:500,y:20,w:160,gap:54,terms:['ribbon']},wire('PI.CAMERA','CAM.ribbon','purple','ribbon')]},
  {text:'<b>Test the camera by itself.</b> Power up, open a terminal and run rpicam-hello. You should see a preview for five seconds.',add:[]},
  {text:'<b>Find the pins.</b> Shut down and unplug. Pin 1 is the corner nearest the microSD card. Odd numbers run along the inner row: 1, 3, 5, 7, <b>9, 11</b>.',add:[]},
  {text:'<b>Button.</b> One leg to pin 11, the leg diagonally opposite to pin 9. Never put 5 V on a GPIO pin: pins 2 and 4 are 5 V, so stay clear of them.',add:[{kind:'box',id:'B1',name:'Push button',x:500,y:180,w:160,gap:54,terms:['a','b'],labels:{a:'one leg',b:'opposite leg'}},wire('PI.GPIO17','B1.a','yellow','sig'),wire('PI.GND','B1.b','black','gnd')]},
  {text:'<b>Run it.</b> Power up. Save the script from the Code tab as doorbell.py, then run python3 doorbell.py.',add:[]}],
 done:'Press the button, then look in the photos folder.',wrong:'“No cameras available”, or no photo? Go to the Fix tab.',after:['Test','Now test it'],
 size:[720,480],notes:[],
 schematic:[{kind:'box',step:1,id:'PI',name:'Pi 3',nameX:-60,nameAt:170,box:[60,80,240,320],labels:{GPIO17:'pin 11, GPIO17',GND:'pin 9, GND','GND 2':'pin 6, GND'},legs:{CAMERA:'300,130',GPIO17:'300,220',GND:'300,310','GND 2':'300,370'}},{kind:'box',step:1,id:'CAM',name:'Camera',nameX:16,nameAt:56,box:[480,80,170,100],legs:{ribbon:'480,130'}},line(1,'ribbon','300,130','480,130'),
  {kind:'button',step:4,id:'B1',legs:{a:'480,220',b:'480,310'}},line(4,'sig','300,220','480,220'),line(4,'gnd','300,310','480,310')],
 currents:[
  {title:'Not pressed',answer:'0 mA',alt:'The button is open and pin 11 sits at 3.3 volts.',lines:['A resistor inside the Pi holds pin 11 up at 3.3 V. Nothing flows, because there’s nowhere to go.'],flows:[{kind:'none',at:[390,208],label:'0 mA'}]},
  {title:'Pressed',answer:'about 0.07 mA',alt:'A tiny current comes out of pin 11 through the button to ground.',lines:['The button joins pin 11 to 0 V. The resistor inside is about 50 kΩ, so 3.3 V ÷ 50,000 Ω = 0.07 mA. The pin reads low, and that’s a press.'],flows:[{kind:'tiny',at:[390,208],label:'0.07 mA',path:['300,220','480,220','480,310','300,310']}]}],
 currentNote:'Worked out from a typical figure, not measured.',
 probe:{tip:'B1.a',clip:'PI.GND 2',names:{'B1.a':'one leg','PI.GND 2':'pin 6'},tag:[340,150],clipTag:[330,355],settings:['1 ms','Trigger','Falling, 1.5 V, Single'],note:'A made-up press. Yours will bounce differently.',screens:[
  {alt:'The pin drops from 3.3 volts to 0 when pressed, with a few quick bounces.',from:-2,across:1,unit:'ms',trace:t=>t<0||(t>.4&&t<.7)||(t>1.1&&t<1.25)?3.3:0,lines:[0],notes:[[-1.8,3.7,'3.3 V'],[.75,4.4,'bounces'],[4.5,.4,'0 V: pressed','middle']]}],steps:[
  {title:'Where to attach',answer:'button and pin 6',lines:['Pi off. Hook the tip on the button’s leg that goes to pin 11.','Put a spare wire on pin 6 for the clip. Count twice: pin 4 beside it is 5 V, and the clip would short it to earth.']},
  {title:'Set it up',lines:['Power up, press Single on the scope, then press the button once.']},
  {title:'What you’ll see',answer:'3.3 V to 0',lines:['It drops from 3.3 V to 0. The metal inside often bounces for a moment, so it may flicker first.','The script waits a tenth of a second, so one press still takes one photo.']}]},
 code:{text:`from datetime import datetime
from pathlib import Path
from signal import pause

from gpiozero import Button
from picamera2 import Picamera2

folder = Path.home() / "photos"
folder.mkdir(exist_ok=True)

camera = Picamera2()
camera.configure(camera.create_still_configuration())
camera.start()

def ring():
    name = folder / f"{datetime.now():%Y-%m-%d_%H-%M-%S}.jpg"
    camera.capture_file(str(name))
    print("Saved", name)

button = Button(17, bounce_time=0.1)
button.when_pressed = ring
print("Ready. Press the button, or Ctrl+C to stop.")
pause()`,copy:'Copy the script',steps:[
  {title:'Somewhere to keep them',from:'folder = Path.home()',to:'folder.mkdir',lines:['It makes a folder called photos, if there isn’t one yet.']},
  {title:'Wake the camera',from:'camera = Picamera2()',to:'camera.start()',lines:['It starts once and stays ready, so there’s no wait when somebody presses.']},
  {title:'What a press does',from:'def ring()',to:'print("Saved"',lines:['It names the photo with the date and time, then saves it.']},
  {title:'Watch the button',from:'button = Button(17',to:'button.when_pressed',lines:['17 is the GPIO number, not the pin number: it’s pin 11. bounce_time ignores the flicker as the metal settles.']}]},
 pages:{
  Goal:{steps:[
    {title:'What it does',lines:['Somebody presses the button. The Pi takes a photo, and names it with the date and time.']},
    {title:'Only two wires',lines:['The button needs no other parts. The camera has its own ribbon.']},
    {title:'Before you start',answer:'75 min',lines:['No soldering, and no breadboard. Most of the time goes on setting up the card. Ask people before you point a camera at them.']}],
   picture:step=>({svg:step===1?window.bench.svg(window.circuits['doorbell-camera']):step===2?blocks(plan):photoOf('2026-06-14_16-05-32.jpg')})},
  Plan:{steps:[
    {title:'Notice the press',lines:['The Pi holds a pin at 3.3 V through a resistor inside the chip. The button joins that pin to 0 V, so a press reads as low.']},
    {title:'Take the picture',lines:['The camera sends its picture down the ribbon. That’s much faster than the pins could manage.']},
    {title:'Keep it',lines:['The Pi saves it on the microSD card, in the photos folder.']}],
   picture:step=>({svg:blocks(plan,[['button','pi'],['pi','cam'],['pi','card']][step],['Notice','Look','Keep'][step])})},
  Test:{steps:[
    {title:'Press it',lines:['It should print “Saved”, and the name of the photo.']},
    {title:'Time it',answer:'about 1 s',lines:['Count from the press to “Saved”. It should be about a second or less.']},
    {title:'Try it in poor light',lines:['The picture gets grainy, because less light reaches the camera.']},
    {title:'Leave it for an hour',lines:['Press it now and then. Each press should leave exactly one photo.']}],
   picture:step=>({svg:step===2?photoOf('2026-06-14_21-40-09.jpg',true):monitor('Terminal',['Ready. Press the button, or','Ctrl+C to stop.','Saved …/2026-06-14_16-05-32.jpg'],'An example, not a recording.')})},
  Next:{steps:[
    {title:'Will the card fill up?',sliders:[presses],lines:['A photo is about 3 MB. Slide it to see how much a month takes.']},
    {title:'Use a door switch instead',link:['bench-builds.html#door-alarm','Door alarm →'],lines:['The door alarm notices a door by itself. Its switch board runs on 5 V though, so don’t join it to a Pi pin.']},
    {title:'More projects',link:['projects.html','All projects →'],lines:['Each one is checked against what’s on the bench.']}],
   picture:(step,{presses:n})=>step===0?{svg:chart({alt:`${n} presses a day fills ${gb(n).toFixed(1)} gigabytes a month.`,x:[0,200,40,'Presses a day'],y:[0,20,5,'GB a month'],f:gb,now:n}),says:`${n} × 30 days × 3 MB = ${gb(n).toFixed(1)} GB a month.`}:{svg:blocks(plan)}}},
 fix:[
  {title:'“No cameras available”',lines:['Nearly always the ribbon. Power off, take it out and check the contacts face the HDMI socket. Is it in CAMERA, not DISPLAY?'],glow:['ribbon','CAM']},
  {title:'It takes photos by itself',lines:['The wires are on two legs that are always joined. Move one to the leg diagonally opposite.'],glow:['B1']},
  {title:'Pressing does nothing',lines:['Count the pins again. The wires go on 11 and 9, in the inner row.'],glow:['sig','gnd']},
  {title:'Two photos from one press',lines:['The button is bouncing for longer. Change bounce_time from 0.1 to 0.3.'],glow:['B1']}]};
})();
