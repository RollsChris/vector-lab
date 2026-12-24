// One entry per part: what it is, how it works, and how to test it with nothing else attached.
window.sensorPages=[
{id:'hcsr04',name:'HC-SR04 distance sensor',project:'parking',projectName:'Parking sensor',also:['radar','Sweeping radar'],picture:'scope-echo.svg',alt:'Trig gets a 10 microsecond pulse. Later, Echo goes high for 1160 microseconds. Divided by 58, that is 20 centimetres.',
lead:'It measures distance with sound too high for you to hear. It shouts, listens for the echo, and tells the Uno how long that took.',
inside:[['Ask','The Uno holds Trig at 5 V for 10 µs.'],['Shout','One silver can sends 8 quick pulses of sound at 40 kHz. You can hear up to about 20 kHz.'],['Wait','The sensor puts Echo at 5 V. The sound flies out, hits something and comes back.'],['Hear','The other can picks up the echo, and Echo drops to 0 V. The time Echo spent high is the travel time.']],
pins:[['VCC','Uno 5V','Power'],['Trig','Uno pin 9','The Uno asks'],['Echo','Uno pin 10','The sensor answers'],['GND','Uno GND','The way back']],
specs:[['Supply','What it needs to run','5 V'],['Working current','What it takes while measuring','about 15 mA'],['Resting current','What it takes between readings','under 2 mA, from one maker'],['Range','Nearest and furthest','2 to 400 cm'],['Beam','How wide it looks','about 15°'],['Time between readings','So old echoes die away','60 ms or more'],['Echo voltage','What the answer pin gives','5 V: too much for a Raspberry Pi or ESP pin']],
seen:{title:'What it looked like on a real scope',picture:'scope-echo-real.svg',alt:'With something 20 centimetres away, Echo is 1180 microseconds wide. With nothing there, Echo never drops on the screen.',
intro:'Both captures were taken on this bench on 22 December 2026, then redrawn. A ruler said 20 cm, and so did the scope.',
results:[['Trig','about 5 V'],['Gap from Trig to Echo','460 µs, by cursors'],['Echo, object at 20 cm','about 1180 µs, which is 20 cm'],['Echo, nothing there','runs off the screen'],['Readings a second, object at 20 cm','6.13'],['Readings a second, nothing there','7.67']],
steps:['The gap is not the distance. The sensor is sending its sound out, so it stays about the same wherever the book is.','The distance is the width of Echo. Put one time cursor where Echo goes high and the other where it drops.','Read ΔX in µs and divide it by 58. That is the distance in cm.','No cursors? Count the squares: 2.36 squares × 500 µs = 1180 µs.','If Echo never drops, nothing came back. Either nothing is there, or it is tilted.','If Echo looks almost flat, check its channel is on 2 V/div, not 20.','The readings-a-second figures are for the parking sensor’s code, which pauses longer when something is further away. With nothing there, it gives up after 30 ms.']},
tests:[
['Run it by itself','Wire only the four pins above and upload the code below. Open Serial Monitor at 9600. Hold a book 20 cm away. Expect about 20.'],
['Check it with a ruler','Measure from the front of the silver cans. Try 10, 20 and 50 cm and write each reading down. Within about 1 cm is good.'],
['Find what fools it','Tilt the book, then try a cushion. A tilted face bounces the sound away and soft things soak it up. Expect jumps, or “nothing came back”.'],
['Find the edge of the beam','Stand a tin 30 cm away and slide it sideways until the reading changes. That is how wide it looks.'],
['Break it on purpose','Unplug USB, take out the Echo wire, then plug in again. Expect “nothing came back”, or random numbers. Now you know what a loose wire looks like.'],
['Check the voltage','Meter on 20 V DC, black on GND, red on VCC. Expect about 5 V.'],
['Measure its current','Unplug USB. Move the meter’s red lead to its mA socket and set it to a DC mA range above 20 mA. Take out the VCC wire and put the meter in that gap, one probe each side. Plug in and read it. A meter shows an average, so expect somewhere between 2 and 15 mA. Never put the probes across 5V and GND like this. Move the red lead back afterwards.'],
['See it on a scope','Trig on channel 1, Echo on channel 2, ground clips on GND. The full steps are on the project page.']],
code:`const int TRIG = 9, ECHO = 10;

void setup() {
  pinMode(TRIG, OUTPUT);
  pinMode(ECHO, INPUT);
  Serial.begin(9600);
}

void loop() {
  digitalWrite(TRIG, LOW);  delayMicroseconds(2);
  digitalWrite(TRIG, HIGH); delayMicroseconds(10);
  digitalWrite(TRIG, LOW);
  unsigned long echo = pulseIn(ECHO, HIGH, 30000);   // width in microseconds
  if (echo == 0) Serial.println("nothing came back");
  else {
    Serial.print(echo); Serial.print(" us = ");
    Serial.print(echo / 58.0, 1); Serial.println(" cm");
  }
  delay(200);                                        // let old echoes die away
}
`},
{id:'dht11',name:'DHT11 temperature and humidity sensor',project:'weather',projectName:'Room weather station',picture:'scope-dht11.svg',alt:'A DHT11 trace: after a start signal, short high pulses are 0 and long high pulses are 1.',
lead:'It measures the air’s temperature and humidity, then sends both down one wire as 40 ones and zeros. It is digital: the numbers arrive ready made.',
inside:[['Feel','A strip that soaks up moisture changes its resistance with humidity. A second part changes its resistance with temperature.'],['Convert','A tiny chip inside turns both into numbers. That is why you don’t need an analogue pin.'],['Ask','The Uno pulls the data wire down to 0 V for about 20 ms, then lets go.'],['Answer','The sensor sends 40 bits. A short high pulse is 0 and a long one is 1. The last 8 bits are a check, so a damaged message is thrown away.']],
pins:[['VCC or +','Uno 5V','Power'],['DATA, OUT or S','Uno A1','Question and answer share it'],['GND or −','Uno GND','The way back']],
pinNote:'The pin order differs between makers. Go by the letters printed on your board, not by position.',
specs:[['Supply','What it needs to run','3.3 to 5.5 V on most copies of the datasheet'],['Current','While measuring','about 0.3 to 2.5 mA, depending on the version'],['Resting current','Between readings','about 0.06 to 0.15 mA'],['Humidity','Range and accuracy','20 to 90 %, within about 5 %'],['Temperature','Range and accuracy','0 to 50 °C, within about 2 °C'],['Time between readings','Any faster and it won’t answer','2 seconds'],['Response','How fast it follows a change','about 10 seconds to get most of the way']],
seen:{title:'What it looked like on a real scope',
intro:'Measured on this bench in December 2026, by reading the 40 bits off the trace by eye.',
results:[['Uno holds the wire low','20 ms'],['Low before each bit','52 to 54 µs'],['High for a 0','24 µs'],['High for a 1','70 µs'],['Humidity read off the trace','51 %'],['Humidity on the LCD','51 to 52 %']],
steps:['Find the long low first. That is the Uno asking.','Skip the sensor’s first low and high. They only mean “I’m here”.','Then read each high pulse: short is 0, long is 1.','The first 8 bits are the humidity. Add up the place values: 128, 64, 32, 16, 8, 4, 2, 1.','A sloping rise is normal. A resistor pulls the wire up gently, but the sensor pulls it down hard.']},
tests:[
['Run it by itself','Unplug USB and take the LCD shield off. Wire only the three pins above and upload the code below. Open Serial Monitor at 9600. Expect a new line every 2 seconds.'],
['Breathe on it','One slow breath from 5 cm. Humidity should jump within a few seconds, then drift back over a minute or two.'],
['Compare the temperature','Put it beside a thermometer for 15 minutes, away from the Uno’s warmth and your hands. Within about 2 °C is as good as it gets.'],
['Check the humidity with salt','Mix table salt with a few drops of water into a wet paste, in a bottle cap. Seal it in a bag with the sensor, wires out through the corner. Don’t let them touch. After a few hours the air settles near 75 %. Expect 70 to 80.'],
['Break it on purpose','Unplug USB, take out the data wire, then plug in again. Expect “no answer”. Now you know what a loose wire looks like.'],
['Check the voltage','Meter on 20 V DC, black on GND. VCC should read about 5 V. The data wire also sits near 5 V, because it rests high between readings.'],
['Measure its current','Unplug USB. Move the meter’s red lead to its mA socket and set it to a DC mA range. Take out the VCC wire and put the meter in that gap, one probe each side. Plug in and read it. Expect 2 mA or less, plus a little more if your board has a power light. Never put the probes across 5V and GND like this. Move the red lead back afterwards.'],
['See it on a scope','Probe on the data wire, ground clip on GND. You can read the 40 bits by eye. The full steps are on the project page.']],
code:`const int SENSOR = A1;

// 40 bits: a short high pulse is 0, a long one is 1.
bool readSensor(byte data[5]) {
  byte width[40];
  for (int i = 0; i < 5; i++) data[i] = 0;
  pinMode(SENSOR, OUTPUT);
  digitalWrite(SENSOR, LOW);
  delay(20);                                 // wake it up
  pinMode(SENSOR, INPUT_PULLUP);
  noInterrupts();
  bool answered = pulseIn(SENSOR, HIGH, 1000) > 0;
  for (int i = 0; answered && i < 40; i++) width[i] = pulseIn(SENSOR, HIGH, 1000);
  interrupts();
  if (!answered) return false;
  for (int i = 0; i < 40; i++) {
    if (width[i] == 0) return false;
    data[i / 8] = (data[i / 8] << 1) | (width[i] > 45);
  }
  return (byte)(data[0] + data[1] + data[2] + data[3]) == data[4];
}

void setup() { Serial.begin(9600); }

void loop() {
  delay(2000);                               // it needs 2 seconds between readings
  byte d[5];
  if (!readSensor(d)) { Serial.println("no answer"); return; }
  if (d[3] & 0x80) Serial.print("-");
  Serial.print(d[2]); Serial.print("."); Serial.print(d[3] & 0x7F); Serial.print(" C   ");
  Serial.print(d[0]); Serial.println(" %");
}
`},
{id:'esp8266',name:'NodeMCU board, ESP8266',project:'wifi-radar',projectName:'Radar over Wi-Fi',picture:'nodemcu-pins.svg',alt:'Pin map, seen from the top with USB on the left. D1, D2, D5, D6 and D7 are free. D0, D3, D4 and D8 have a catch. A0 measures a voltage.',
lead:'A small computer with Wi-Fi and its own USB socket. It does the Uno’s job, runs faster, and needs no cable to talk to your computer.',
inside:[['Run','The chip under the metal can runs your code, like the chip on an Uno, but at 80 MHz instead of 16.'],['Talk','A radio in the same chip joins your Wi-Fi. The gold squiggle at the end of the board is its aerial.'],['Load','A second chip, the CH340, turns USB into the signals the ESP8266 loads code with.'],['Power','USB brings in 5 V. A regulator drops it to the 3.3 V that the chip runs on.']],
pinHead:['Pins','What they are','What to do'],pinTag:'Before you connect anything',pinTitle:'Which pins to use',
pins:[['D1, D2, D5, D6, D7','Free','Use these first'],['D3, D4, D8','Checked as the board starts','Avoid them if you can. The wrong level stops it starting'],['D0','Works differently inside','Fine for a light, not for fast jobs'],['A0','The only one that measures a voltage','0 to 3.3 V only'],['RX, TX','Used by USB','Leave alone'],['SK, S0, SC, S1, S2, S3','Mostly used by the board’s memory','Leave alone'],['VU','5 V from USB, on this wide version','Power for 5 V parts. Meter it first'],['3V','3.3 V from the regulator','Power for small 3.3 V parts'],['G','Ground','The way back']],
pinNote:'It is too wide for one breadboard: it covers every hole beside its pins. Push socket-ended wires onto them instead.',
wireNote:'Never put 5 V on a D pin. They are made for 3.3 V. Unplug USB before you move a wire.',
specs:[['Pin voltage','What a pin gives, and the most it should be given','3.3 V'],['Pin current','The most one pin should drive','12 mA'],['Wi-Fi','Which networks it can join','2.4 GHz only'],['Current on Wi-Fi','Short peaks while it sends','about 170 mA'],['Speed','How fast it runs','80 MHz'],['Bluetooth','','None']],
tests:[
['Power it','Plug it into USB. The blue light may flash once. If the board gets hot, unplug it.'],
['See if the computer finds it','In the Arduino IDE, a new port should appear in the list. If not, try another cable: many only charge.'],
['Check its 5 V','Meter on 20 V DC, black on G, red on VU. Expect about 5 V.'],
['Check its 3.3 V','Move the red probe to 3V. Expect about 3.3 V.'],
['Blink over Wi-Fi','Follow “Test it first” on the project page. It needs nothing attached.']]},
{id:'esp32',name:'ESP32 board, Heltec WiFi Kit 32',picture:'esp32-pins.svg',alt:'Pin map, screen side up with USB on the right. Free pins are green, listen-only pins are purple, pins that affect starting up are yellow, and taken pins are grey.',
lead:'A small computer with Wi-Fi, Bluetooth and a screen. It does the Uno’s job, runs far faster, and needs no cable to talk to your computer.',
inside:[['Run','The square chip runs your code, like the chip on an Uno, but at 240 MHz instead of 16.'],['Talk','A radio in the same chip joins your Wi-Fi. The squiggle of metal at the end of the board is its aerial.'],['Load','A second chip turns USB into the signals the ESP32 loads code with.'],['Power','USB brings in 5 V. A regulator drops it to the 3.3 V that the chip runs on.']],
pinHead:['Pins','What they are','What to do'],pinTag:'Before you connect anything',pinTitle:'Which pins to use',
pins:[['13, 14, 17, 18, 19, 22, 23, 25, 26, 27, 32, 33','Free','Use these first. 25 also drives the LED'],['34 to 39','Listen only','Fine for inputs, can’t switch anything on'],['0, 2, 5, 12','Checked as the board starts','Avoid them if you can'],['4, 15, 16','Wired to the screen','Leave alone'],['21','Turns the screen’s power on','Leave alone'],['RX, TX','Used by USB','Leave alone'],['5V','5 V from USB','Power for 5 V parts'],['3.3','3.3 V from the regulator','Power for small 3.3 V parts']],
pinNote:'The names are printed on the back only. The picture above shows them from the screen side.',
wireNote:'Never put 5 V on a numbered pin. They are made for 3.3 V. Unplug USB before you move a wire.',
specs:[['Pin voltage','What a pin gives, and the most it should be given','3.3 V'],['Pin current','What one pin should drive','12 mA or less, to be gentle'],['Wi-Fi','Which networks it can join','2.4 GHz only'],['Current on Wi-Fi','Short peaks while it sends','about 240 mA'],['Speed','How fast it runs','up to 240 MHz'],['Screen','Built in','0.96", 128 × 64 dots']],
tests:[
['Power it','Plug it into USB. A light should come on. If the board gets hot, unplug it.'],
['See if the computer finds it','In the Arduino IDE, a new port should appear in the list. If not, try another cable: many only charge.'],
['Check its 5 V','Needs pins soldered on. Meter on 20 V DC, black on GND, red on 5V. Expect a little under 5 V.'],
['Check its 3.3 V','Move the red probe to 3.3. Expect about 3.3 V.']],
deeper:{title:'Solder the pins on',picture:'solder-pins.svg',alt:'Seen from the side. The pin strip stands in a breadboard with its long ends down. The board sits on top, screen side up. The iron touches the pin and the metal ring together, and the solder is fed into the joint.',
intro:'New ones come with loose pin strips. USB unplugged while you solder. The tip is about 350 °C: stand it in its holder, let fresh air in, and wash your hands afterwards.',
points:[['Set it up','Push the strips’ long ends into a breadboard and lower the board on, screen side up. If the battery socket underneath touches the breadboard, don’t force it down.'],['One at each end first','Check the board sits flat, then do the rest.'],['Each joint','Hold the iron on the pin and its metal ring for about 2 seconds, feed in a little solder, take the solder away, then the iron. Look for a small shiny cone.'],['Mind the ribbon','The screen’s ribbon runs over the row from 36 to GND. Keep the iron off it. If the pins you need are in the other row, solder only that one.'],['Check for bridges','Meter on its beep test. Each pin against its neighbour: no beep.']]}},
{id:'capacitor',lesson:['choosing-capacitors.html','Not sure which one you need? How to choose a capacitor'],name:'Electrolytic capacitor',project:'radar',projectName:'Sweeping radar',picture:'capacitor-legs.svg',alt:'A can-shaped capacitor. A stripe with minus signs marks the minus side. The shorter leg is minus and goes to 0 V. The longer leg is plus and goes to 5 V.',
lead:'A small store of charge. Put one beside something that grabs current in gulps, such as a servo, and it stops the supply voltage dipping.',
inside:[['Fill','Two rolled-up metal foils sit very close together without touching. Connect 5 V and charge piles up on them.'],['Hold','Take the supply away and the charge stays for a while.'],['Give','If the voltage starts to drop, the charge flows back out at once and holds it up.'],['One way round','The layer between the foils is only safe with plus on the plus leg. Backwards, it breaks down, heats up and can burst.']],
pinHead:['Leg','Goes to','How to spot it'],pinTag:'Before you connect it',pinTitle:'Which leg goes where',
pins:[['Minus','0 V','The striped side. On a new one, the shorter leg'],['Plus','+5 V','The side with no stripe. On a new one, the longer leg']],
wireNote:'Switch the supply off first. A charged one can spark if you short its legs, so empty it through a 1 kΩ resistor for 25 seconds.',
specs:[['Value','How much charge it stores for each volt','4700 µF. Anything from 470 µF will help one small servo'],['Voltage','The most it can take','10 V on this one. For a 5 V supply use 10 V or more, not 6.3 V'],['Tolerance','How far off the value may be','often 20 % either way'],['Type','How it is made','Electrolytic: a can with a stripe, and it only works one way round']],
link:['https://www.adafruit.com/product/1589','The maker’s page for this one: Adafruit 1589, 4700 µF 10 V'],
deeper:{title:'Why it only works one way round',picture:'capacitor-polarity.svg',alt:'Right way round, a thin insulating skin on the plus foil blocks the current. Backwards, the skin leaks, so current flows and makes heat and gas.',
intro:'The two sides look the same from outside, but inside they are not. Only one foil has the insulating layer that makes it a capacitor.',
points:[
['What is inside','Two long strips of aluminium foil with paper between them, rolled up. The paper is soaked in a liquid that conducts electricity.'],
['The skin','The plus foil has a very thin skin of aluminium oxide, grown on it at the factory. Oxide doesn’t conduct. That skin is all that separates the two sides, because the liquid joins up with the minus foil.'],
['Why it is so thin','The closer the two sides are, the more charge they hold for each volt. The skin is only tens of millionths of a millimetre thick. That is how 4700 µF fits in a small can.'],
['Right way round','Plus on the skin’s foil keeps the skin whole. If there is a tiny flaw, the voltage and the liquid grow the oxide back. Only a trickle of current gets through.'],
['Backwards','The skin stops blocking. Even a volt or two the wrong way lets real current through. The liquid heats up and gives off gas, and the pressure builds inside a sealed can.'],
['Why it bursts','Larger cans have grooves pressed into the top. They are a weak spot, made to split and let the pressure out. A smaller can may just pop. Either way hot liquid can come out, so keep your face clear the first time you switch on.'],
['What the stripe tells you','The stripe marks the minus side: the foil without the working skin. On a new part the plus leg is also longer. Trust the stripe, because legs get cut.'],
['What the 10 V means','A thicker skin blocks more voltage. This one is made for up to 10 V. Go over that and the skin can break through, even the right way round. That is why 6.3 V is too close to a 5 V supply that may jump about.'],
['If you ever get it wrong','Supply off, and leave it alone until it is cool. Then throw it away, even if it looks fine. The skin may be damaged.'],
['Do all capacitors have a stripe?','No. The little ceramic ones have a solid insulator instead of a skin, so they work either way round.']]},
tests:[
['Read the can','Find the value in µF and the voltage. Then find the stripe. If you can’t read the voltage, don’t use it.'],
['Fill it','Supply off, set to 5.0 V with a 100 mA limit. Stripe to 0 V, other leg to +5 V. Turn it on. The current jumps for a moment, then falls to almost nothing. If it stays high or the can gets warm, turn it off.'],
['Watch it hold','Meter on 20 V DC across the legs. Turn the supply off and take its wires away. The reading should stay near 5 V and only creep down.'],
['Time it emptying','With the meter still on, put a 1 kΩ resistor across the legs. 1,000 Ω × 0.0047 F = 4.7 seconds. After that long, expect about 1.8 V: 37 % of where it started. A bit faster or slower is normal.'],
['See it do its job','On the finished radar, put a scope probe on the servo’s red wire and its ground clip on 0 V. Watch the 5 V as the servo starts to move. Supply off, take the capacitor out, and look again. Any dips should be deeper without it. Tried by eye on the radar, the servo looked the same with and without it, so you need the scope to see the difference. The dips themselves haven’t been measured yet.']]}];
