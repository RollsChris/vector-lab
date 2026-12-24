// The builds made for parts already on the bench. Shown by bench-builds.html and projects.html.
// needs: see kit-check.js. wires: [from, to, part in between]. code is copied as it stands.
window.buildGuides = [
{
id:'weather',sensor:['dht11','DHT11 sensor'],name:'Room weather station',time:'45 min',level:'Starter',board:'Uno',topic:'Reading a sensor',
goal:'Show the room’s temperature and humidity on a screen, and hold a button to see the highest and lowest so far.',
why:'The DHT11 measures, turns its reading into numbers, and sends them down one wire as long and short pulses. The code times each pulse: short is 0, long is 1. The screen shield’s buttons share a single analogue pin: each one taps a different point on a chain of resistors, so each gives a different voltage.',
needs:[{part:'uno-elegoo',qty:1},{part:'lcd-shield',qty:1},{part:'dht11',qty:1},{part:'dupont',qty:3},{part:'usb',qty:1}],
wires:[['Shield 5V','DHT11 +'],['Shield GND','DHT11 −'],['Shield A1','DHT11 S']],
picture:'wiring-weather.svg',
fitting:{
title:'Fitting the screen shield',picture:'fitting-lcd-shield.svg',
alt:'The shield’s four rows of pins and the matching rows on the Uno. With the USB on the left, all four rows sit against the right-hand end. Two sockets at the left of the top edge and two at the left of the bottom edge stay empty.',
intro:'You don’t connect the pins one by one. The whole board presses on in one go, like a big plug.',
check:'Is it the right screen? The shield has push buttons and black sockets along two edges. A screen with no buttons and one row of 16 holes or pins is a different part and won’t plug on.',
steps:['Unplug the USB. Put the Uno down with its USB socket on your left.','Hold the shield above it, screen facing up, with the buttons along the bottom edge, nearest you.','Look underneath. There are four rows of pins: two along the top edge and two along the bottom.','Line all four rows up with the right-hand end of the Uno’s sockets, the end furthest from the USB.','Check from the side that every pin is over a hole, then press down gently and evenly.'],
note:'Spare sockets are normal. An older shield leaves two empty at the left of the top edge and two at the left of the bottom edge. If it won’t go in, don’t force it: it is probably one hole out, or a pin is bent.'},
caption:'The screen shield plugs straight onto the Uno and uses pins 4 to 10 and A0. The sensor uses A1.',
scope:{
picture:'scope-dht11.svg',alt:'The sensor’s signal: a low and a high of 80 microseconds, then eight bits. Short high pulses are 0 and long ones are 1. 00101000 is 40. Below, the whole exchange: resting high, held low by the Uno for 20 milliseconds, then the message.',
intro:'The signal is digital: the wire is only ever about 5 V or about 0 V. The 1s and 0s are in how long each high pulse lasts. Every two seconds the Uno holds the wire low for 20 ms, then the sensor sends 40 bits. Each bit is about 50 µs low, then high for about 27 µs for a 0 or 70 µs for a 1.',
warning:'The scope’s ground clip is joined to mains earth. Clip it to GND only. On 5V it would short the supply. If the tops of the pulses slope, the probe needs adjusting on the scope’s Cal terminal.',
settings:[['Probe','10×, on the probe and in the scope'],['Vertical','2 V/div, DC coupling, zero line in the middle'],['Timebase','500 µs/div'],['Trigger','Rising edge, about 2.5 V, Single'],['Trigger position','Near the left of the screen']],
steps:['Unplug the USB. Pull the A1 wire’s pin 2 or 3 mm out of the shield, so a little metal shows but it still connects. Hook the probe on there.','Put a spare jumper in the shield’s other GND socket and clip the probe’s ground to it.','Plug the USB back in. Check the screen still shows readings.','Set the scope as in the table, press Single and wait two seconds. The whole message is 4 to 5 ms long.','Go to 200 µs/div and press Single again. After the wide 80 µs answer, the first eight pulses are the humidity in binary: thin is 0, wide is 1.','Read the screen as soon as the scope stops, before the next reading two seconds later. The numbers should match.','Time the pulses. Press Cursors, choose the time cursors, and put one on each edge. Expect about 50 µs for a gap, 27 µs for a 0 and 70 µs for a 1. A few µs either way is normal.','See the start signal. Set 5 ms/div, change the trigger to a falling edge, move the trigger point one square from the left and press Single. The wire rests high, drops for four squares, then sends the whole message in about one square.']},
steps:[
['Stack the shield','USB unplugged. Follow “Fitting the screen shield” above. Make sure nothing metal underneath touches the USB socket.'],
['Find + and −','Many boards only print the S, and swapping + and − can kill the sensor. With nothing connected, set a meter to the setting that beeps. Hold the sensor blue side towards you, pins down. The right-hand long pin should beep with the right-hand silver leg of the blue part: that is −. The middle long pin should beep with the left-hand silver leg: that is +. If either stays silent, stop: your board has a different order.'],
['Wire three leads','USB unplugged. Sensor + to 5V, − to GND, S to A1. Find those names printed on the shield’s own sockets.'],
['Check before power','Trace each wire from end to end once more: + to 5V, − to GND. Then plug in the USB. If the sensor gets hot, unplug it at once.'],
['Upload','Choose Arduino Uno and its port, paste the sketch, upload. The top line should show a temperature within a few seconds.'],
['Fix a blank screen','A lit screen with no text usually needs its contrast set. Turn the small screw on the blue block slowly until letters appear.'],
['Test it','Breathe gently on the sensor. Humidity should climb within a few readings. Hold any button except Reset to see the lowest and highest.']],
code:`#include <LiquidCrystal.h>

LiquidCrystal lcd(8, 9, 4, 5, 6, 7);
const int SENSOR = A1;
float t, h, low = 100, high = -100;
bool ok = false;
unsigned long lastRead = 0;

// The DHT11 sends 40 bits. A short high pulse is 0, a long one is 1.
bool readSensor() {
  byte data[5] = {0}, width[40];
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
  if ((byte)(data[0] + data[1] + data[2] + data[3]) != data[4]) return false;
  h = data[0] + data[1] * 0.1;
  t = data[2] + (data[3] & 0x7F) * 0.1;
  if (data[3] & 0x80) t = -t;
  return true;
}

void setup() {
  Serial.begin(9600);
  Serial.println("weather station running");
  lcd.begin(16, 2);
  lcd.print("Starting...");
}

void loop() {
  if (millis() - lastRead >= 2000) {          // the DHT11 is slow
    lastRead = millis();
    ok = readSensor();
    if (ok) {
      if (t < low) low = t;
      if (t > high) high = t;
      Serial.print(t, 1); Serial.print(" C  "); Serial.print(h, 0); Serial.println(" %");
    } else Serial.println("no sensor");
  }
  if (lastRead == 0) return;
  bool held = analogRead(A0) < 900;           // any button held
  lcd.setCursor(0, 0);
  if (!ok) { lcd.print("No sensor       "); lcd.setCursor(0, 1); lcd.print("                "); }
  else {
    lcd.print(held ? "Low  " : "Temp "); lcd.print(held ? low : t, 1); lcd.print(" C     ");
    lcd.setCursor(0, 1);
    lcd.print(held ? "High " : "Hum  "); lcd.print(held ? high : h, held ? 1 : 0); lcd.print(held ? " C     " : " %     ");
  }
  delay(100);
}`,
test:'A normal room reads roughly 18 to 24 °C. The DHT11 is only good to about ±2 °C and ±5% humidity, so don’t expect it to match another thermometer exactly. It also reads high while it is warm from your hand or sitting next to a computer.',
fault:'“No sensor” means the signal wire is on the wrong pin or two sensor leads are swapped. If the sensor feels hot, unplug the USB at once: + and − are reversed.',
vary:['Humidity in a 20 °C room · %',20,95,5,50,h=>{const g=Math.log(h/100)+17.62*20/(243.12+20);return `Water starts to form on anything below ${(243.12*g/(17.62-g)).toFixed(1)} °C`}]
},
{
id:'parking',sensor:['hcsr04','HC-SR04 sensor'],name:'Parking sensor',time:'60 min',level:'Starter',board:'Uno',topic:'Timing an echo',
goal:'Beep faster as something gets closer, the way a car does, and go solid when it is nearly touching.',
why:'The sensor sends a burst of sound too high to hear and times the echo. Sound covers about 1 cm in 29 µs, and it has to go there and back, so every centimetre adds 58 µs. The buzzer wants more current than an Uno pin should give, so the pin only switches a transistor and the 5 V supply does the work.',
needs:[{part:'uno-elegoo',qty:1},{part:'hcsr04',qty:1},{part:'buz-a',qty:1},{part:'pn2222',qty:1},{part:'res-box',qty:1,name:'1 kΩ resistor',value:true,note:'Anything from 470 Ω to 2.2 kΩ works.'},{part:'bb-elegoo',qty:1},{part:'jumpers',qty:10},{part:'usb',qty:1}],
wires:[['Uno 5V','HC-SR04 VCC'],['Uno GND','HC-SR04 GND'],['Uno 9','HC-SR04 Trig'],['Uno 10','HC-SR04 Echo'],['Uno 6','Transistor base','1 kΩ'],['Uno GND','Transistor emitter'],['Uno 5V','Buzzer +'],['Transistor collector','Buzzer −']],
picture:'wiring-parking.svg',
fitting:{
title:'Which transistor leg is which?',
picture:'transistor-legs.svg',alt:'Hold the transistor with its print facing you and its legs down. The legs are 1, 2 and 3 from the left. With the red probe on leg 2, measure to legs 1 and 3 on diode test. The outer leg with the higher reading is the emitter and the other is the collector.',
intro:'The legs aren’t marked, and makers don’t all use the same order. The base is normally in the middle, but the outer two can be either way round. A meter tells you.',
check:'Do this with the transistor on its own, not in the breadboard.',
steps:['Set the meter to diode test, the arrow hitting a line. Hold the transistor with its print facing you and its legs down.','Hold the red probe on the middle leg, leg 2. Touch the black probe to leg 1 and write the number down.','Keep red on leg 2. Touch black to leg 3 and write that down.','Both should be about 0.6 to 0.7. That makes leg 2 the base.','The outer leg with the higher number is the emitter. The other is the collector. The gap is small, often only a few thousandths, so read every digit.'],
note:'Quicker, or if your meter has no diode test: use the transistor socket marked E B C E. Take the probes out of the meter and choose hFE NPN, on the dial or by using the NPN side of the socket. Push the legs into the first three holes, E B C, and read the number. Turn the transistor round and try again. The much higher number, often 100 to 300, is the right way round, and the holes then name the legs. The 2N2222A on this bench came out as E, B, C, left to right with the print facing you. Check yours: other makers swap the outer two. With the probes: if either reading shows OL or nothing, leg 2 isn’t the base, or the probes are swapped. Stop and check before wiring. If the two numbers are the same, measure again with firmer contact.'},caption:'Take the LCD shield off first: it uses pins 4 to 10, and this build needs 6, 9 and 10. Use the active buzzer: its white sticker says “Remove seal after washing”, and the + on it marks the + leg. The transistor is small and black with one flat side and three legs, printed 2N2222A or PN2222. It beeps by itself when it gets power.',
circuit:{
intro:'Three separate jobs share one 5 V supply. The sensor takes its own current. Pin 6 pushes a small current into the transistor. That small current lets a much bigger one through the buzzer.',
buzzer:30,sensor:15,
needs:[['HC-SR04 sensor','5 V','about 15 mA','While it takes readings. Less in between'],['Buzzer','5 V','about 30 mA','Only while it sounds'],['Transistor base','0.7 V','4.3 mA','Only while pin 6 is on'],['Trig, from pin 9','5 V pulse','well under 1 mA','10 µs, to ask for a reading'],['Echo, to pin 10','5 V pulse','under 1 µA','Its width is the distance'],['The Uno itself','5 V','about 50 mA','All the time']],
total:'Together that is about 100 mA. A USB port can normally give 500 mA, so there is plenty to spare.',
loops:[
['The sensor','5V → HC-SR04 → GND. About 15 mA while it takes readings, whether the buzzer is on or not. It takes less in between.'],
['The signal wires','Pin 9 → Trig, and Echo → pin 10. They do carry current, but a tiny one. An input only looks at the voltage: pin 10 takes under 1 µA, thousands of times less than the buzzer. You can watch both on the scope, further down.'],
['The small loop','Pin 6 → 1 kΩ → base → emitter → GND. This is the control. The base sits about 0.7 V above GND when it is on, so the resistor gets what is left.'],
['The big loop','5V → buzzer → collector → emitter → GND. About 30 mA. The Uno’s pin never carries it: it comes straight from 5V.']],
sums:['The pin gives 5 V. The base keeps about 0.7 V.','5 − 0.7 = 4.3 V left across the resistor.','Current = volts ÷ ohms = 4.3 ÷ 1000 = 0.0043 A, which is 4.3 mA.','Both loops leave through the emitter: 4.3 + 30 = 34.3 mA.','Add the sensor: 34.3 + 15 = 49.3 mA goes back to GND.'],
why:'An Uno pin is happy up to about 20 mA and can be damaged above 40 mA. The buzzer can want about 30 mA, so the pin shouldn’t feed it directly. With the transistor, the pin only gives 4.3 mA.',
measure:[['Pin 6','0 V','about 5 V'],['Base','0 V','about 0.7 V'],['Collector','about 5 V','about 0.2 V or less']],
ask:'With the buzzer on, the collector reads about 0.2 V. How many volts does the buzzer get?',
answer:'About 4.8 V. The top of the buzzer is at 5 V and the bottom is at 0.2 V, and 5 − 0.2 = 4.8. With the pin off, both ends are at about 5 V, so there is no difference to push any current, and it is silent.'},
scope:{
title:'Watch Trig and Echo on the scope',
picture:'scope-echo.svg',alt:'Trig gets a 10 microsecond pulse. About half a millisecond later, Echo goes high for 1160 microseconds. Divided by 58, that is 20 centimetres.',
intro:'The sensor works by itself, so you can do this before the buzzer is wired. Trig is the Uno asking for a reading. Echo is the sensor’s answer, and its width is the distance: divide the width in µs by 58 to get centimetres.',
warning:'The scope’s ground clips are joined to mains earth, and to each other. Clip them to GND only. On 5V they would short the supply.',
settings:[['Probes','10×, on both probes and both channels'],['Channel 1, Trig','2 V/div, DC, zero line one square above the middle'],['Channel 2, Echo','2 V/div, DC, zero line three squares below the middle'],['Trigger','Channel 1, rising edge, about 2.5 V, Normal'],['Trigger position','One square from the left'],['Timebase for Trig','5 µs/div'],['Timebase for both','500 µs/div']],
steps:['Unplug the USB. Leave the four sensor wires as they are.','Put a spare jumper in the same breadboard row as Trig. Hook the channel 1 probe to its free end.','Do the same for Echo with the channel 2 probe. Only got one probe? Do Trig first, then move it to Echo and trigger on that.','Put a spare jumper in a GND row for each ground clip. Keep all the loose ends apart.','Plug the USB back in and hold a book flat, 20 cm from the sensor.','Look at Trig first, at 5 µs/div. Expect one pulse of about 5 V, 10 to 15 µs wide.','Go to 500 µs/div. Trig shrinks to a thin spike. About half a millisecond later, Echo goes high. In that gap the sensor is sending out its sound. If Echo runs off the right-hand edge, nothing came back: face the book square on to the silver cans.','Press Cursors, choose the time cursors, and put one on each edge of the Echo pulse. At 20 cm expect about 1160 µs.','Move the book to 10 cm. Echo should halve, to about 580 µs. Trig stays the same: the question never changes, only the answer.']},
steps:[
['Find the transistor’s legs','Meter on diode test. The base is the leg that reads about 0.6 to 0.7 V to both of the others with the red probe on it. The emitter side reads very slightly higher than the collector side. Check that against the maker’s datasheet.'],
['Wire the sensor','USB unplugged. VCC to 5V, GND to GND, Trig to 9, Echo to 10. Face the two round eyes away from the breadboard.'],
['Wire the buzzer','Pin 6 through 1 kΩ to the base. Emitter to GND. Buzzer + to 5V, buzzer − to the collector.'],
['Upload','Paste the sketch and upload. Open Serial Monitor at 9600.'],
['Check the distance first','Hold a book flat at 20 cm by a ruler. The number should be within a centimetre or so.'],
['Then the beeps','Move the book in. The gaps should shrink, and inside 10 cm it should be one solid tone.']],
code:`const int TRIG = 9, ECHO = 10, BUZZER = 6;

void setup() {
  pinMode(TRIG, OUTPUT);
  pinMode(ECHO, INPUT);
  pinMode(BUZZER, OUTPUT);
  Serial.begin(9600);
}

float distanceCm() {
  digitalWrite(TRIG, LOW);  delayMicroseconds(2);
  digitalWrite(TRIG, HIGH); delayMicroseconds(10);
  digitalWrite(TRIG, LOW);
  unsigned long echo = pulseIn(ECHO, HIGH, 30000);
  return echo ? echo / 58.0 : 999;          // 999 means nothing came back
}

void loop() {
  float cm = distanceCm();
  Serial.println(cm);
  if (cm < 10) {
    digitalWrite(BUZZER, HIGH);
    delay(60);
  } else if (cm < 100) {
    digitalWrite(BUZZER, HIGH); delay(40);
    digitalWrite(BUZZER, LOW);  delay(cm * 6);
  } else {
    digitalWrite(BUZZER, LOW);
    delay(100);
  }
}`,
test:'At 20 cm the echo pulse is about 1.16 ms. You can measure it yourself in “Watch Trig and Echo on the scope” below.',
fault:'Always 999: Trig and Echo are swapped, or there is no 5 V. Jumpy numbers: soft or angled things such as curtains scatter the sound, so test with something flat. Silent buzzer: swap its two legs, then recheck the transistor.',
vary:['Distance · cm',5,200,5,50,x=>`Echo lasts ${(x*58/1000).toFixed(2)} ms · ${x<10?'solid tone':x<100?`${(x*6)} ms between beeps`:'silent'}`]
},
{
id:'radar',sensor:['hcsr04','HC-SR04 sensor'],name:'Sweeping radar',picture:'wiring-radar.svg',time:'60 min',level:'Intermediate',board:'Uno',topic:'Moving and measuring',
goal:'Put the distance sensor on a servo, sweep it across the room and plot what it sees.',
why:'A servo listens to the width of a pulse sent 50 times a second. About 1.5 ms means the middle. Changing it a little with every pulse makes the servo glide, and listening on the way turns one distance sensor into a rough map. A small servo takes a few hundred milliamps while it moves, and more if it jams, so it gets its own supply.',
scope:{own:true,
title:'Watch the servo’s signal on the scope',
picture:'scope-servo.svg',alt:'With a hand at 5 centimetres the pulse is 0.75 milliseconds wide. At 25 centimetres it is 1.47. At 45 or more it is 2.19.',
intro:'The orange wire carries one short pulse after another. The servo ignores how many there are and looks at how wide each one is: that width is the angle. Use the distance needle sketch, so you can change the width by moving your hand.',
warning:'The scope’s ground clip is joined to mains earth. Clip it to GND only. On either +5 V it would short that supply.',
settings:[['Probe','10×, on the probe and on the channel'],['Channel 1','2 V/div, DC, zero line two squares below the middle'],['Trigger','Channel 1, rising edge, about 2.5 V, Normal'],['Trigger position','One square from the left'],['Timebase for one pulse','500 µs/div'],['Timebase for the train of pulses','10 ms/div']],
steps:['Turn the bench supply off and unplug the USB. Put a spare jumper in the same breadboard row as the servo’s orange wire, and hook the probe to its free end. If orange goes straight to the Uno, join them through a breadboard row first.','Clip the ground to the shared GND row and plug the USB in. That is enough to see the signal, because the Uno makes it. Turn the supply on only if you want the servo to move too.','At 500 µs/div, with nothing in front of the sensor, expect one pulse about 5 V tall and about 2.2 ms wide: nearly four and a half squares.','Move your hand slowly in. The pulse should get narrower as the servo turns: about 1.5 ms at 25 cm, and 0.75 ms at 5 cm.','Press Cursors and put a time cursor on each edge to measure the width. To turn it into an angle: take away 544 µs, then divide by 10.3.','Go to 10 ms/div. The pulses come about 20 ms apart, but after every third one there is a longer gap. That is the Uno stopping to take a distance reading.','The voltage never changes, only the width. The wire carries a message, not the power. The motor’s current comes down the red wire.']},
tryFirst:{title:'Test it first: the distance needle',
intro:'The sweep looks the same whether the sensor works or not. This sketch lets you see that it does, with no computer needed: the servo becomes a needle that shows the distance. The wiring stays the same.',
steps:['Keep the sensor off the servo for this. Lay it flat, facing out, with nothing in front.','Upload this sketch, then turn the supply on. The needle should rest at the far end.','Bring your hand slowly from 45 cm to 5 cm in front of the silver cans. The needle should swing right across, and follow your hand back.','If it never leaves the far end, nothing is coming back. Check VCC is on 5V, GND on GND, Trig on 9 and Echo on 10.','When it follows your hand, upload the radar code and carry on.'],
code:`const int TRIG = 9, ECHO = 10, SERVO = 5;
float angle = 160;

// One pulse every 20 ms. Its width sets the angle: about 1.5 ms is the middle.
void point(int degrees, int pulses) {
  int width = map(degrees, 0, 180, 544, 2400);   // microseconds
  for (int i = 0; i < pulses; i++) {
    digitalWrite(SERVO, HIGH); delayMicroseconds(width);
    digitalWrite(SERVO, LOW);  delay(18);
  }
}

float distanceCm() {
  digitalWrite(TRIG, LOW);  delayMicroseconds(2);
  digitalWrite(TRIG, HIGH); delayMicroseconds(10);
  digitalWrite(TRIG, LOW);
  unsigned long echo = pulseIn(ECHO, HIGH, 15000);
  return echo ? echo / 58.0 : 250;               // 250 means nothing came back
}

void setup() {
  pinMode(TRIG, OUTPUT);
  pinMode(ECHO, INPUT);
  pinMode(SERVO, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  float cm = distanceCm();
  // 5 cm away is 20 degrees, 45 cm or more is 160 degrees.
  int target = map(constrain((int)cm, 5, 45), 5, 45, 20, 160);
  angle += (target - angle) / 3;                 // glide there, so one odd reading can't jerk it
  point(angle, 3);
  Serial.print("cm:");     Serial.print(cm);
  Serial.print(",angle:"); Serial.println((int)angle);
}
`},
screen:['radar.html','Open the radar screen'],
learned:{title:'What we found when we ran it',
intro:'Four things that weren’t obvious until the real one was turning.',
steps:['The first version moved 4 degrees, stopped, listened and moved again. It worked, but it was jerky. Moving about 1 degree with every pulse and never stopping is smoother, and faster too: about 2 seconds a pass instead of 3.5.','The same object landed in two places, further left on the way left and further right on the way right. The servo trails behind the angle it is asked for, and it can’t report where it really is. A longer wait at each step made the gap smaller, which is how we knew.','The cure is on the radar screen. With one thing standing still in front, press “Line them up”. It measures the gap between the two passes and shifts each one back by half of it. Do it again if you change speed.','Something small still looks wide, because the sensor hears a cone and not a thin beam. Echoes at the edges of things also come and go.'],
note:'No bench supply to hand? For a short try-out, the servo’s red wire can go to the Uno’s 5V, with the supply’s two wires taken right off the board and no big capacitor. Ours ran like that from a computer’s USB. If the arm keeps jumping back to the middle, the Uno is restarting, and the servo needs its own 5 V.'},
mount:{title:'Fix the sensor to the servo',
picture:'radar-assembled.png',alt:'The servo sits in a printed stand with a tray round it. The printed bracket is screwed to the servo’s arm and holds the sensor upright, silver cans facing out and pins at the top.',
intro:'The servo is light, and its arm lies flat, so two printed parts do the work. A stand holds the servo still, and a bracket on the arm holds the sensor upright.',
check:'Supply off and USB unplugged whenever you are handling it, except while you find the middle. Don’t twist the arm round by hand: it can strip the servo’s small gears.',
steps:['Print the two fit tests first, then the bracket and the stand. They lie the right way up and need no supports.','Put the servo in the middle. With the radar code on the Uno, connect the radar screen and press “Hold the middle”. When the servo settles, press it again, turn the supply off, then unplug the USB. It stays where it stopped.','Feed the servo’s plug down through the stand’s pocket and out of the small window. Lower the servo in until its two ears rest on top. Fill the tray with coins or nuts so it can’t tip.','Push the straight, two-ended arm onto the shaft so it runs front to back. The nearest notch is close enough. Do up the smallest screw, through the middle and into the shaft.','Sit the bracket on the arm, with the tall plate at the front. The arm drops into the groove underneath.','Put the two small pointed screws down through the slots and into the outermost holes in the arm. Stop when they are snug. Up to 8 mm long is safe there. 12 mm would scrape the servo.','Push the sensor’s two silver cans through the holes from behind, with the pins at the top. Push on the edges of the board, not on the parts. It is upside down, but it measures just the same.','Give the four wires plenty of slack. Hold them to the slots in the stand’s back edge with a cable tie.','Upload the radar code. Turn the supply on, keep a hand on its output button, and press Start on the radar screen. Watch one full sweep. If a wire pulls tight or anything scrapes, turn it off and put that right first.'],
note:'The pocket fits a servo body of 23.5 × 12.5 mm, and the groove fits an arm 5 mm wide. Measure yours first. No screws that fit? Use a thin layer of hot glue or foam tape in the groove, and keep glue off the shaft.',
link:['/electronics/radar-bracket.html','Get the four print files, and see it go together step by step in 3D']},
fitting:{
title:'The capacitor: which one, and which way round',
picture:'capacitor-legs.svg',alt:'A can-shaped capacitor. The striped side and shorter leg are minus, and go to 0 V. The longer leg is plus, and goes to 5 V.',
intro:'A servo grabs a gulp of current each time it starts to move, and the 5 V dips. A capacitor beside it is a small store of charge that fills the gap.',
check:'Backwards, it can burst. Check the stripe is on 0 V before you turn the supply on.',
steps:['Pick a can-shaped one with a stripe down one side. The little flat or bead-shaped ones are far too small.','Read its value. The best fit is 4700 µF, but anything from 470 µF up will help one small servo.','Read its voltage. It needs to be 10 V or more. Don’t use a 6.3 V one.','Striped side to the supply’s 0 V.','The other leg to the supply’s +5 V. Keep it close to the servo’s wires.'],
note:'Tried on this build: with the capacitor taken out, the servo looked no different by eye. A good bench supply on short wires can cope with one small servo. Fit it anyway if you have one: it matters more with a weaker supply, long wires or a second servo. Turn the supply off before you take it out or put it back.',
link:['sensors.html#capacitor','Why it only works one way round, how it works, and how to test one']},
needs:[{part:'uno-elegoo',qty:1},{part:'hcsr04',qty:1},{part:'servo',qty:1},{part:'bench-psu',qty:1,name:'Bench power supply, for the servo'},{part:'cap4700',qty:1,note:'Across the servo’s 5 V, striped leg to 0 V. Helps when it starts moving.'},{part:'bb-elegoo',qty:1},{part:'jumpers',qty:10},{part:'usb',qty:1}],
wires:[['Uno 5V','HC-SR04 VCC'],['Uno GND','HC-SR04 GND'],['Uno 9','HC-SR04 Trig'],['Uno 10','HC-SR04 Echo'],['Uno 5','Servo orange'],['Bench +5 V','Servo red'],['Bench 0 V','Servo brown'],['Bench 0 V','Uno GND']],
caption:'The servo gets its own 5 V. The two grounds must be joined, or the Uno’s signal means nothing to the servo. Never join bench +5 V to Uno 5V.',
steps:[
['Set the supply','Output off. Set 5.0 V and an 800 mA limit. Check 5 V with the meter before anything is connected, then turn it off again.'],
['Wire the servo','Unplug USB and keep the supply’s output off. Red to bench +5 V, brown to bench 0 V, orange to Uno pin 5. On some servos orange is yellow or white, and brown is black. Put the 4700 µF capacitor across bench +5 V and 0 V, striped leg to 0 V. Run one wire from bench 0 V to Uno GND.'],
['Wire the sensor','The same as the parking sensor: VCC to 5V, GND to GND, Trig 9, Echo 10. Leave enough slack for the sweep.'],
['Test the sweep bare','Upload the sketch, then turn the supply on. Nothing should move yet. Open the radar screen in Chrome or Edge, connect by USB and press Start. The servo should go to the middle, then sweep back and forth without buzzing at the ends.'],
['Mount the sensor','Supply off. Drop the servo into the printed stand and screw the printed bracket to its arm, facing forward when the servo is in the middle. “Fix the sensor to the servo” on this page has the picture and the steps.'],
['Watch it','On the radar screen, stand a box in front of the sweep and look for the bright bar. Then try “Show only what’s new” and walk past. If left and right are the wrong way round, swap them.']],
code:`const int TRIG = 9, ECHO = 10, SERVO = 5;
const int END = 102;                             // 68 degrees each side of the middle
char mode = 's';                                 // g = sweep, m = hold the middle, s = still
unsigned long lastHeard = 0, nextPulse = 0;
int place = 0, way = 1;                          // place counts in two-thirds of a degree
int glide = 2, wantGlide = 2;                    // how far each pulse moves it: 2 is smooth, 3 is fast

// One pulse, exactly 20 ms after the last one. Its width sets the angle: 1.47 ms is the middle.
void pulse(int where) {
  int width = 1472 + where * 6.874;              // microseconds
  while ((long)(micros() - nextPulse) < 0) {}
  nextPulse = micros() + 20000;
  digitalWrite(SERVO, HIGH); delayMicroseconds(width);
  digitalWrite(SERVO, LOW);
}

// Has to finish before the next pulse is due, so it listens for 13 ms: about 2 m.
float distanceCm() {
  digitalWrite(TRIG, LOW);  delayMicroseconds(2);
  digitalWrite(TRIG, HIGH); delayMicroseconds(10);
  digitalWrite(TRIG, LOW);
  unsigned long echo = pulseIn(ECHO, HIGH, 13000);
  return echo ? echo / 58.0 : -1;                // -1 means nothing came back
}

// The radar screen sends g once a second to sweep, m to hold the middle, s to stop.
// q and f pick a smooth or a fast sweep.
// With nothing for 3 seconds it stops by itself, so closing the screen is safe.
void listen() {
  while (Serial.available()) {
    char c = Serial.read();
    if (c == 'q') wantGlide = 2;
    if (c == 'f') wantGlide = 3;
    if (c != 'g' && c != 'm' && c != 's') continue;
    lastHeard = millis();
    if (c == mode) continue;
    mode = c;
    if (c == 'g') { place = 0; way = 1; for (int i = 0; i < 50; i++) pulse(0); }   // start from the middle
    if (c == 'm') Serial.println("middle");
  }
  if (millis() - lastHeard > 3000) mode = 's';
}

void setup() {
  pinMode(TRIG, OUTPUT);
  pinMode(ECHO, INPUT);
  pinMode(SERVO, OUTPUT);
  Serial.begin(115200);
  Serial.println("ready");
}

void loop() {
  listen();
  if (mode == 's') return;                       // no pulses, so the servo rests
  if (mode == 'm') { pulse(0); return; }
  pulse(place);                                  // a little further each time, never stopping
  if (place % 6 == 0) {                          // every 4 degrees, look while it moves
    float cm = distanceCm();
    Serial.print("angle:");  Serial.print(90 + place / 6 * 4);
    Serial.print(",cm:");    Serial.println(cm, 1);
    Serial.flush();                              // finish sending, so it can't disturb the next pulse
    glide = wantGlide;
    if (place >= END) way = -1;
    if (place <= -END) way = 1;
  }
  place += way * glide;
}
`,
test:'You should see the angle rise and fall as a triangle, with the distance dipping at the same angle on each pass. The sensor sees a cone about 15° wide, so edges look blurred.',
fault:'The servo twitches or the Uno restarts: the grounds aren’t joined, or the servo is taking more power from the Uno than it can give. If the supply hits its limit and stays there, turn it off and look for a jammed horn.',
vary:['Step size · degrees',1,20,1,4,x=>`${Math.floor(140/x)+1} readings a sweep · at least ${((Math.floor(140/x)+1)*0.08).toFixed(1)} s each way`]
},
{
id:'wifi-radar',sensor:['esp8266','NodeMCU board'],also:[['sensors.html#hcsr04','HC-SR04 sensor'],['sensors.html#capacitor','Capacitor'],['bench-builds.html#radar','Servo, on the first radar']],name:'Radar over Wi-Fi',picture:'wiring-wifi-radar.svg',time:'90 min',level:'Intermediate',board:'NodeMCU (ESP8266)',topic:'No cable to the computer',
status:'New, and not built yet. Both programs compile for this board, but they haven’t run on a real one.',
goal:'Move the radar onto a NodeMCU, so it sends its readings, and takes new code, over Wi-Fi.',
why:'The NodeMCU is a small computer with Wi-Fi built in. It hands your browser the radar screen, then streams the readings to it. It also listens for new code, so the USB cable is only needed once. Its pins work at 3.3 V, and the sensor answers with 5 V, so three resistors bring that down first.',
schematic:{title:'The schematic',picture:'schematic-wifi-radar.svg',alt:'VU feeds the sensor. D6 drives Trig. Echo goes through R1 to D5, and R2 and R3 in a row join D5 to ground. D1 drives the servo’s signal. The bench supply feeds the servo, with a 4700 microfarad capacitor across it. All grounds are joined.',
intro:'The same circuit as the wiring picture, drawn the way engineers draw it. Follow one path at a time.',
steps:['Power for the sensor: the charger’s 5 V comes in at the USB socket and out of VU to VCC.','The question: D6 puts 3.3 V on Trig. That is lower than the Uno’s 5 V, but these sensors normally accept it.','The answer: Echo gives 5 V. It passes through R1, then R2 and R3 in a row, to ground. D5 listens at the join after R1.','The sum: all three are 1 kΩ, so each takes a third of the 5 V. Two are below D5, so it sees 5 × 2 ÷ 3 = 3.3 V.','The current through them: 5 V ÷ 3000 Ω = 1.7 mA. That is easy for the sensor.','The servo: its power comes from the bench supply, never from the NodeMCU. D1 only sends the signal.','Ground: everything shares it. Without that, the servo can’t make sense of D1.']},
tryFirst:{title:'Test it first: blink over Wi-Fi',
intro:'Nothing attached, only a USB cable. The first upload goes down the cable. The second goes through the air.',
steps:['In the Arduino IDE, open File, Preferences, and paste this into Additional boards manager URLs: https://arduino.esp8266.com/stable/package_esp8266com_index.json','Open Boards Manager, search for esp8266 and install it. Then choose the board called NodeMCU 1.0 (ESP-12E Module).','Make a second tab in the sketch called wifi_name.h. Put two lines in it: #define WIFI_NAME "your Wi-Fi" and #define WIFI_PASSWORD "your password". Never share that tab. The Wi-Fi has to be 2.4 GHz: this chip can’t use 5 GHz.','Plug the board in. If no port appears, try another cable first: many only charge. If it still doesn’t, install the CH340 driver from WCH, who make the USB chip.','Upload. Open Serial Monitor at 115200, press RST on the board and wait for its address.','Unplug it and plug it into a phone charger at the bench. Back at the computer, look in the port list for “radar”. If Windows asks about the network, allow it on private networks.','Change 500 to 100, choose the radar port and upload. If the light blinks faster, you have changed its code with no cable.'],
code:`#include <ESP8266WiFi.h>
#include <ArduinoOTA.h>
#include "wifi_name.h"                           // your Wi-Fi name and password, in a tab of its own

void setup() {
  pinMode(LED_BUILTIN, OUTPUT);                  // the small blue light on the board
  Serial.begin(115200);
  WiFi.mode(WIFI_STA);
  WiFi.begin(WIFI_NAME, WIFI_PASSWORD);
  while (WiFi.status() != WL_CONNECTED) { delay(500); Serial.print("."); }
  Serial.println();
  Serial.println(WiFi.localIP());                // the board's address on your Wi-Fi
  ArduinoOTA.setHostname("radar");
  ArduinoOTA.begin();
}

void loop() {
  ArduinoOTA.handle();                           // keeps the door open for the next upload
  digitalWrite(LED_BUILTIN, millis() / 500 % 2); // half a second on, half a second off
}
`},
needs:[{part:'esp12n',qty:1},{part:'hcsr04',qty:1},{part:'servo',qty:1},{part:'res-box',qty:3,name:'1 kΩ resistors',value:true},{part:'bench-psu',qty:1,name:'Bench power supply, for the servo'},{part:'cap4700',qty:1,note:'Across the servo’s 5 V, striped leg to 0 V.'},{part:'bb-elegoo',qty:1},{part:'dupont',qty:5,note:'One end with a socket, to push onto the NodeMCU’s pins.'},{part:'jumpers',qty:8},{qty:1,name:'Micro USB cable that carries data',note:'An old phone’s cable may do. Some only charge.'},{qty:1,name:'USB phone charger, 1 A or more',note:'Runs the board at the bench.'}],
wires:[['NodeMCU VU','HC-SR04 VCC'],['NodeMCU G','HC-SR04 GND'],['NodeMCU D6','HC-SR04 Trig'],['NodeMCU D5','HC-SR04 Echo','1 kΩ'],['NodeMCU D5','NodeMCU G','2 kΩ'],['NodeMCU D1','Servo orange'],['Bench +5 V','Servo red'],['Bench 0 V','Servo brown'],['Bench 0 V','NodeMCU G']],
caption:'The board runs from a phone charger, and the servo from the bench supply. Join the grounds, but never join bench +5 V to VU or VIN. The 2 kΩ is two 1 kΩ resistors in a row, end to end.',
steps:[
['Test the bare board','Do “Blink over Wi-Fi” below before you wire anything.'],
['Check VU','Board on USB, nothing else attached. Meter on 20 V DC, black on G, red on VU. Expect about 5 V. Don’t let a probe touch two pins at once. If it reads 0 V, this version doesn’t use that pin: try VIN, and use whichever gives about 5 V.'],
['Leave it off the breadboard','This board is so wide that it covers every hole beside its pins. Rest it on something that doesn’t conduct, not bare metal, and push socket-ended wires onto its pins. The resistors go on the breadboard.'],
['Build the three resistors','USB unplugged. Meter each one first: about 1 kΩ. Put R1 from the Echo row to an empty row. Put R2 from that same row to another empty row, and R3 from there to ground. The row where R1 and R2 meet goes to D5. A small logic level converter board can do this job instead, once pins are soldered onto it: Echo to RXI, RXO on the same channel to D5, and GND to G.'],
['Check it before D5 goes on','Leave the D5 wire off. Unplugged, measure from the Echo row to the join: about 1 kΩ. From the join to ground: about 2 kΩ. If those are swapped, the pin would get only 1.7 V. If R2 or R3 is loose, it would get the full 5 V.'],
['Wire the sensor','USB unplugged. VCC to VU, GND to G, Trig to D6, and the join to D5.'],
['Set the supply and wire the servo','Output off. Set 5.0 V and an 800 mA limit. Red to bench +5 V, brown to bench 0 V, orange to D1. Capacitor across the supply, stripe to 0 V. One wire from bench 0 V to the board’s G.'],
['Send the radar code','In Library Manager, install “WebSockets” by Markus Sattler. Add the same wifi_name.h tab to this sketch. Upload to the radar port, over Wi-Fi.'],
['Open the radar','On a computer on the same Wi-Fi, open http://radar.local or the address you saw in the blink test. Turn the bench supply on and press Start.']],
code:`#include <ESP8266WiFi.h>
#include <ESP8266WebServer.h>
#include <ArduinoOTA.h>
#include <WebSocketsServer.h>
#include <Servo.h>
#include "wifi_name.h"                           // your Wi-Fi name and password, in a tab of its own

const int TRIG = D6, ECHO = D5, SERVO = D1;
const int END = 102;                             // 68 degrees each side of the middle

char mode = 's';                                 // g = sweep, m = hold the middle, s = still
unsigned long lastHeard = 0, nextMove = 0;
int place = 0, way = 1;                          // place counts in two-thirds of a degree
int glide = 2, wantGlide = 2;                    // 2 is smooth, 3 is fast

Servo servo;
ESP8266WebServer web(80);                        // hands out the radar screen
WebSocketsServer readings(81);                   // carries the readings

// The board only holds this small page. It fetches the real radar screen from the website.
const char PAGE[] = R"(<!doctype html><meta charset="utf-8"><body>Loading the radar...<script>
fetch("https://math-lab-delta.vercel.app/electronics/radar.html").then(r => r.text())
  .then(t => { document.open(); document.write(t); document.close(); })
  .catch(() => { document.body.textContent = "This needs the internet to load the radar screen."; });
</script>)";

int widthAt(int where) { return 1472 + where * 6.874; }       // 1.47 ms is the middle

float distanceCm() {
  digitalWrite(TRIG, LOW);  delayMicroseconds(2);
  digitalWrite(TRIG, HIGH); delayMicroseconds(10);
  digitalWrite(TRIG, LOW);
  unsigned long echo = pulseIn(ECHO, HIGH, 13000);
  return echo ? echo / 58.0 : -1;                // -1 means nothing came back
}

void rest() {
  mode = 's';
  servo.detach();                                // no pulses, so the servo rests
}

// The radar screen sends g once a second to sweep, m to hold the middle, s to stop.
void command(char c) {
  if (c == 'q') wantGlide = 2;
  if (c == 'f') wantGlide = 3;
  if (c != 'g' && c != 'm' && c != 's') return;
  lastHeard = millis();
  if (c == mode) return;
  if (c == 's') { rest(); return; }
  mode = c;
  if (!servo.attached()) servo.attach(SERVO, 544, 2400, widthAt(0));
  servo.writeMicroseconds(widthAt(0));           // both others begin in the middle
  place = 0; way = 1;
  nextMove = millis() + 1000;                    // give it a second to get there
  if (c == 'm') readings.broadcastTXT("middle\\n");
}

void heard(uint8_t who, WStype_t type, uint8_t *text, size_t length) {
  if (type == WStype_CONNECTED) readings.sendTXT(who, "ready\\n");
  if (type == WStype_TEXT) for (size_t i = 0; i < length; i++) command(text[i]);
}

void setup() {
  pinMode(TRIG, OUTPUT);
  pinMode(ECHO, INPUT);
  Serial.begin(115200);

  WiFi.mode(WIFI_STA);
  WiFi.setSleepMode(WIFI_NONE_SLEEP);            // answer straight away, so the sweep stays smooth
  WiFi.begin(WIFI_NAME, WIFI_PASSWORD);
  while (WiFi.status() != WL_CONNECTED) { delay(500); Serial.print("."); }
  Serial.println();
  Serial.println(WiFi.localIP());

  ArduinoOTA.setHostname("radar");               // so its address is http://radar.local
  ArduinoOTA.onStart(rest);                      // hold still while new code arrives
  ArduinoOTA.begin();
  web.on("/", []() { web.send(200, "text/html", PAGE); });
  web.begin();
  readings.begin();
  readings.onEvent(heard);
}

void loop() {
  ArduinoOTA.handle();                           // keep this, or the next upload needs the cable
  web.handleClient();
  readings.loop();
  if (mode != 's' && millis() - lastHeard > 3000) rest();
  if (mode != 'g' || (long)(millis() - nextMove) < 0) return;
  nextMove = millis() + 20;
  servo.writeMicroseconds(widthAt(place));       // a little further each time, never stopping
  if (place % 6 == 0) {                          // every 4 degrees, look while it moves
    char line[40];
    snprintf(line, sizeof line, "angle:%d,cm:%.1f\\n", 90 + place / 6 * 4, distanceCm());
    readings.broadcastTXT(line);
    glide = wantGlide;
    if (place >= END) way = -1;
    if (place <= -END) way = 1;
  }
  place += way * glide;
}
`,
test:'Your browser shows the same radar as before, with no cable to the computer. Close the page and the servo should stop within about 3 seconds.',
fault:'No port called radar: check the Wi-Fi name and password, and that it is 2.4 GHz. radar.local won’t open: use the number address instead. Never sees anything: check the join goes to D5, not Echo itself. Servo twitches all the time: check the grounds are joined. A small twitch now and then is likely, because this chip times the pulses while it runs the Wi-Fi. Page won’t load: the computer needs the same Wi-Fi, and internet. Anyone on that Wi-Fi can send the board code, so only use it on one you trust.',
vary:['Resistance below D5 · kΩ',0.5,5,0.5,2,x=>{const v=5*x/(1+x);return `D5 sees ${v.toFixed(1)} V. `+(v>3.4?'Too much: the pin is made for 3.3 V.':v<2.5?'Too little: it may miss the echo.':'Safe, and high enough to count as on.')}]
},
{
id:'dice',sensor:['ne555','555 timer'],also:[['sensors.html#ls90','74LS90 counter'],['sensors.html#nand','NAND gates'],['inside-an-led.html','LED']],name:'Dice with no code',picture:'dice-chips.svg',time:'90 min',level:'Intermediate',board:'No Arduino',topic:'Logic chips',
status:'New, and not built yet. It is worked out from the chips’ pins and limits, but nobody has wired this one up.',
goal:'Hold a button and three lights race. Let go and they stop on a number from 1 to 6.',
why:'The 555 makes a steady tick. While you hold the button, a NAND gate lets the ticks through to the counter. The counter goes 0, 1, 2, 3, 4, 5, then resets itself. It runs so fast that you can’t aim, so where it stops is luck. The other three NAND gates switch the lights.',
schematic:{title:'The schematic',picture:'schematic-dice.svg',alt:'A 555 with RA, RB and C feeds gate A. The button feeds gate A’s other input, with a 1 kilohm resistor to ground. Gate A feeds the counter’s pin 14. Pins 12, 9 and 8 each feed a NAND gate that lights an LED. Pins 9 and 8 also feed the resets.',
intro:'Read it from left to right: tick, gate, count, lights.',
steps:['Tick: C fills through RA and RB, then empties through RB. The 555’s pin 3 flips each time, over and over.','Gate: a NAND’s output is low only when both inputs are high. So the ticks only get past while the button is held.','Count: each time pin 14 drops, the 74LS90 adds one. Pins 12, 9 and 8 are worth 1, 2 and 4.','Join inside the counter: it is really a divide-by-2 and a divide-by-5. The wire from pin 12 to pin 1 makes them one counter.','Stop at five: six is 4 + 2, so pins 8 and 9 both go high. They are wired to the two reset pins, so it jumps straight back to 0.','Lights: these outputs can pull down well but push up weakly. So each one drives a NAND gate with its inputs joined, which flips the signal. The gate pulls its LED’s short leg low, and it lights.','LED current: 5 V, less about 2 V for a red LED and 0.3 V for the gate, leaves 2.7 V. 2.7 V ÷ 1000 Ω = 2.7 mA. That is easy for either NAND chip.']},
needs:[{part:'ne555',qty:1},{part:'ls90',qty:1},{part:'ls00',qty:1,note:'The CD74HCT00E works here too. Same pins.'},{part:'leds',qty:3,name:'Red LEDs'},{part:'buttons',qty:1},{part:'res-box',qty:5,name:'1 kΩ resistors',value:true},{part:'res-box',qty:1,name:'1 MΩ resistor',value:true,note:'RB for the slow test.'},{part:'res-box',qty:1,name:'10 kΩ resistor',value:true,note:'RB for the fast roll.'},{part:'capset',qty:3,name:'220 nF capacitors, side by side',note:'Three make 660 nF. Marked 224.'},{part:'capset',qty:3,name:'100 nF capacitors',note:'One across each chip’s power. Marked 104.'},{part:'bb-elegoo',qty:1},{part:'jumpers',qty:30},{part:'bench-psu',qty:1}],
wires:[['+5 V','555 pins 4 and 8'],['0 V','555 pin 1'],['+5 V','555 pin 7','RA 1k'],['555 pin 7','555 pin 6','RB'],['555 pin 6','555 pin 2'],['555 pin 6','0 V','660 nF'],['555 pin 3','NAND 1'],['+5 V','NAND 2','button'],['NAND 2','0 V','1 kΩ'],['NAND 3','Counter 14'],['Counter 12','Counter 1'],['Counter 12','NAND 4 and 5'],['Counter 9','Counter 2'],['Counter 9','NAND 9 and 10'],['Counter 8','Counter 3'],['Counter 8','NAND 12, 13'],['+5 V','Counter 5'],['0 V','Counter 6, 7, 10'],['+5 V','NAND 14'],['0 V','NAND 7'],['+5 V','LED “1” long leg','1 kΩ'],['LED “1” short','NAND 6'],['+5 V','LED “2” long leg','1 kΩ'],['LED “2” short','NAND 8'],['+5 V','LED “4” long leg','1 kΩ'],['LED “4” short','NAND 11']],
caption:'“Button” means the wire goes through the button. Watch the counter: its power is on pins 5 and 10, not at the corners like most chips. Swapped power can kill a chip.',
steps:[
['Set the supply','Output off. Set 5.0 V and a 100 mA limit. The whole thing should take roughly 30 to 45 mA. More than 5.25 V is too much for these chips.'],
['Fit the chips','Put all three across the middle gap, notches the same way. The legs are often splayed: roll them gently on the table until they are straight. Put a 100 nF capacitor across each chip’s power pins, close to the chip.'],
['Make it tick','Wire the 555 only, with 1 MΩ for RB. For a test, run an LED and a 1 kΩ resistor from pin 3 to 0 V. Supply on. Expect about one blink a second. Supply off, then take the test LED out.'],
['Add the lights','Wire the NAND chip’s power, the three LEDs and their resistors. For now, join pins 4, 5, 9, 10, 12 and 13 to +5 V, and pins 1 and 2 to 0 V. Supply on. All three should light. Supply off, then take those temporary wires out.'],
['Add the counter','Wire the counter, the button and everything else. Check pin 5 is on +5 V and pin 10 is on 0 V before you turn it on.'],
['Watch it count slowly','Hold the button. About once a second the lights should step: off, 1, 2, 2 and 1, 4, 4 and 1, then off again.'],
['Speed it up','Supply off. Swap RB for 10 kΩ. Now it ticks about 100 times a second.'],
['Roll it','Hold, then let go. Add up the lights that are on: 1, 2 and 4. All off means 6.'],
['Check it is fair','Roll it 60 times and tally each number. Expect somewhere around 10 of each, but not exactly. A longer hold makes it more random.']],
test:'While you hold the button the lights blur. Let go and they freeze. You should never see 4 and 2 lit together: that is the six that makes it reset.',
fault:'Nothing at all: check the counter’s power, pins 5 and 10. Lights but no counting: check pin 14, and that pins 6 and 7 are on 0 V. Counts past 5: the resets, pins 2 and 3, aren’t reaching 9 and 8. Counts oddly: check the wire from 12 to 1, and the three 100 nF capacitors. Counts with no button pressed: the 1 kΩ from NAND 2 to 0 V is missing.',
vary:['RB · kΩ',10,1000,10,1000,x=>{const f=1440/((1+2*x)*.66);return `${f<10?f.toFixed(1):f.toFixed(0)} ticks a second. `+(f<4?'Slow enough to follow.':f<25?'Hard to follow.':'Too fast to see.')}]
},
{
id:'warm-fan',sensor:['relay','Relay module'],also:[['sensors.html#dht11','DHT11 sensor'],['inside-a-diode.html','Diode']],name:'Fan that knows it’s warm',picture:'wiring-warm-fan.svg',time:'45 min',level:'Starter',board:'Uno',topic:'Switching with a relay',
status:'New, and not built yet. The code compiles for the Uno, but it hasn’t run on the real parts.',
goal:'Switch a small fan on when the air warms up, and off again when it cools.',
why:'An Uno pin can give about 20 mA. A motor wants far more. So the pin tells a relay what to do, and the relay does the heavy switching with a real metal contact. The fan has its own supply, and nothing electrical joins the two sides.',
needs:[{part:'uno-elegoo',qty:1},{part:'dht11',qty:1},{part:'relay2',qty:1},{part:'fan',qty:1},{part:'diode',qty:1,name:'Rectifier diode',note:'Across the motor. Its stripe goes to the NO side.'},{part:'bench-psu',qty:1,name:'Bench power supply, for the fan'},{part:'bb-elegoo',qty:1},{part:'jumpers',qty:12},{part:'usb',qty:1}],
wires:[['Uno 5V','DHT11 +'],['Uno A1','DHT11 S'],['Uno GND','DHT11 −'],['Uno 5V','Relay VCC'],['Uno 7','Relay IN1'],['Uno GND','Relay GND'],['Bench +5 V','Relay COM'],['Relay NO','Motor'],['Motor','Bench 0 V'],['Bench 0 V','Relay NO','diode']],
caption:'The diode’s striped end goes to NO. The other end goes to 0 V. Leave the little cap on JD-VCC and VCC where it is.',
steps:[
['Find COM and NO','Nothing powered. Each relay has three screw terminals, and many boards don’t label them. Meter on its beep test. The two that beep are COM and NC. The third is NO.'],
['Tell COM from NC','COM is usually the middle one. You will prove it once the relay clicks: COM and NO should beep together then.'],
['Wire the Uno’s side','USB unplugged. Join the sensor and the relay to the Uno as in the picture. Go by the letters printed on your sensor, because the order varies.'],
['Hear it click','Upload the code and open Serial Monitor at 9600. Pinch the sensor’s blue case between two fingers. When it reaches 26 °C, the relay should click and its light should come on.'],
['Prove NO','While it is on, with nothing in the screw terminals, check COM to NO: it should beep. Now you are sure.'],
['Wire the fan’s side','USB unplugged, supply off. Bench +5 V to COM. NO to one motor wire. The other motor wire to bench 0 V. Diode across the motor, stripe to NO.'],
['Set the supply','5.0 V and an 800 mA limit. Keep fingers and wires clear of the blade.'],
['Try it','Supply on, USB in. Warm the sensor, and the fan should start. Let it cool to 24 °C, and it should stop.']],
code:`const int SENSOR = A1, RELAY = 7;
const float ON_AT = 26, OFF_AT = 24;         // the gap stops it clicking on and off
float t, h;
bool fan = false;

// The DHT11 sends 40 bits. A short high pulse is 0, a long one is 1.
bool readSensor() {
  byte data[5] = {0}, width[40];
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
  if ((byte)(data[0] + data[1] + data[2] + data[3]) != data[4]) return false;
  h = data[0] + data[1] * 0.1;
  t = data[2] + (data[3] & 0x7F) * 0.1;
  if (data[3] & 0x80) t = -t;
  return true;
}

void setup() {
  digitalWrite(RELAY, HIGH);                 // HIGH is off on this module
  pinMode(RELAY, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  bool ok = readSensor();
  if (!ok) fan = false;                      // no reading, so play safe
  else if (t >= ON_AT) fan = true;
  else if (t <= OFF_AT) fan = false;
  digitalWrite(RELAY, fan ? LOW : HIGH);
  if (ok) { Serial.print(t, 1); Serial.print(" C  "); }
  else Serial.print("no sensor  ");
  Serial.println(fan ? "fan on" : "fan off");
  delay(2000);                               // the DHT11 is slow
}
`,
test:'A click, then the fan starts. It should stay on until the sensor cools to 24 °C. If the room is already over 24 °C, raise both numbers near the top of the code by the same amount.',
fault:'Clicks but no fan: you have NC and NO mixed up, or the supply is off. The fan runs when it should be off: move the wire from NC to NO. Fan blows backwards: swap the two motor wires, and leave the diode where it is. Supply drops to nothing when the relay clicks: the diode is the wrong way round. No click at all: check the cap is on JD-VCC and VCC.',
vary:['Gap between on and off · °C',0,5,1,2,x=>x===0?'No gap. At the edge, tiny wobbles in the reading would click it on and off every 2 seconds.':`On at 26 °C, off at ${26-x} °C. `+(x<2?'It may still chatter: the sensor is only good to about 2 °C.':'Steady: it has to cool properly before it stops.')]
},
{
id:'door-alarm',name:'Door alarm',time:'50 min',level:'Starter',board:'Uno',topic:'A magnetic switch',
goal:'Sound a buzzer when a door or lid opens, and silence it with a button.',
why:'Inside a reed switch are two thin metal strips that a magnet pulls together. The magnet sits on the door and the switch on the frame, so opening the door lets the strips spring apart. Nothing touches, so nothing wears.',
needs:[{part:'uno-elegoo',qty:1},{part:'linker-mag',qty:1},{qty:1,name:'Small magnet',note:'A fridge magnet will do for a test.'},{part:'buz-a',qty:1},{part:'pn2222',qty:1},{part:'buttons',qty:1},{part:'res-box',qty:1,name:'1 kΩ resistor',value:true},{part:'bb-elegoo',qty:1},{part:'jumpers',qty:10},{part:'usb',qty:1}],
wires:[['Uno 5V','Switch board V'],['Uno GND','Switch board G'],['Uno 2','Switch board S'],['Uno 7','Button'],['Uno GND','Button, other side'],['Uno 6','Transistor base','1 kΩ'],['Uno GND','Transistor emitter'],['Uno 5V','Buzzer +'],['Transistor collector','Buzzer −']],
caption:'Go by the letters printed on the switch board. NC there means not connected. Keep this one on the 5 V Uno, not a Raspberry Pi.',
steps:[
['Wire the switch board','USB unplugged. V to 5V, G to GND, S to pin 2.'],
['Find out which way it works','With only that connected, upload the sketch and open Serial Monitor at 9600. Bring the magnet close and note whether “switch” goes to 1 or 0. If it goes to 0, change MAGNET_NEAR to LOW.'],
['Add the button','One side to pin 7, the other to GND. Use two legs that sit diagonally opposite.'],
['Add the buzzer','The same transistor circuit as the parking sensor: pin 6, 1 kΩ, base; emitter to GND; buzzer between 5V and the collector.'],
['Try it','Magnet close: quiet. Pull it away: the alarm starts and stays on, even if the magnet comes back. Press the button with the magnet in place to reset it.'],
['Fit it','Tape the board to the frame and the magnet to the door, close together when shut. Check it still reads the magnet every time.']],
code:`const int SWITCH = 2, BUTTON = 7, BUZZER = 6;
const int MAGNET_NEAR = HIGH;               // change to LOW if step 2 says so
bool alarm = false;

void setup() {
  pinMode(SWITCH, INPUT);
  pinMode(BUTTON, INPUT_PULLUP);
  pinMode(BUZZER, OUTPUT);
  Serial.begin(9600);
}

void loop() {
  int reading = digitalRead(SWITCH);
  Serial.print("switch "); Serial.println(reading);
  if (reading != MAGNET_NEAR) alarm = true;
  else if (digitalRead(BUTTON) == LOW) alarm = false;
  digitalWrite(BUZZER, alarm && (millis() / 150) % 2);
  delay(20);
}`,
test:'Slide the magnet in slowly and mark where the switch closes, then slide it out and mark where it opens. The two places are different. That gap stops it chattering.',
fault:'Never changes: turn the magnet a quarter turn, as reed switches care about direction. Alarm on from the start: the magnet is too far away, or MAGNET_NEAR needs swapping.',
vary:['Base resistor · kΩ',0.47,10,0.01,1,x=>`${(4.3/x).toFixed(1)} mA from the pin · enough to switch about ${(43/x).toFixed(0)} mA with plenty in hand`]
},
{
id:'bare-chip',name:'Arduino on a breadboard',time:'90 min',level:'Intermediate',board:'Uno + ATmega328P',topic:'What the Uno does for you',
goal:'Run an ATmega328P with no Arduino board round it, using your Uno only to load the program.',
why:'The Uno is mostly this one chip plus USB, a power supply and a clock. The chip has its own 8 MHz clock inside, so for blinking an LED it needs only power, one resistor to hold reset high, and two small capacitors.',
needs:[{part:'atmega328p',qty:1},{part:'uno-elegoo',qty:1},{part:'res-box',qty:1,name:'10 kΩ resistor',value:true},{part:'res-box',qty:1,name:'1 kΩ resistor',value:true},{part:'capset',qty:2,name:'100 nF capacitors',note:'From the Velleman set.'},{part:'leds',qty:1,name:'LED, any colour'},{part:'bb-elegoo',qty:1},{part:'jumpers',qty:12},{part:'usb',qty:1}],
wires:[['Uno 5V','Chip 7 and 20'],['Uno GND','Chip 8 and 22'],['Uno 5V','Chip 1','10 kΩ'],['Uno 10','Chip 1'],['Uno 11','Chip 17'],['Uno 12','Chip 18'],['Uno 13','Chip 19'],['Chip 19','LED + (− to GND)','1 kΩ']],
caption:'Notch at the top: pin 1 is top left, count down the left side to 14, then up the right side to 28. Put 100 nF across 7 and 8, and another across 20 and 22.',
steps:[
['Turn the Uno into a programmer','Nothing on the breadboard yet. In the Arduino IDE open File, Examples, ArduinoISP and upload it to the Uno.'],
['Seat the chip','USB unplugged. Touch something earthed first. Straighten the legs gently and press the chip in across the centre gap.'],
['Power and reset','Pins 7 and 20 to 5 V, 8 and 22 to GND, 10 kΩ from pin 1 to 5 V, and the two capacitors. Check 5 V to GND isn’t shorted with the meter.'],
['Programming wires','Uno 10 to chip 1, 11 to 17, 12 to 18, 13 to 19. LED through 1 kΩ from chip 19 to GND.'],
['Tell the IDE about it','Install the MiniCore boards package by MCUdude. Choose ATmega328, variant 328P, clock Internal 8 MHz, and programmer Arduino as ISP.'],
['Burn the bootloader once','Tools, Burn Bootloader. This sets the chip’s own clock. Read the choices twice before pressing: the wrong clock leaves the chip waiting for a crystal.'],
['Load the blink','Sketch, Upload Using Programmer. The LED blinks once a second.'],
['Set it free','Unplug the USB. Remove the four programming wires. Give the chip 5 V from the bench supply with a 50 mA limit, and it runs on its own.']],
code:`void setup() {
  pinMode(13, OUTPUT);                      // Arduino pin 13 is chip pin 19
}

void loop() {
  digitalWrite(13, HIGH);
  delay(500);
  digitalWrite(13, LOW);
  delay(500);
}`,
test:'Time twenty blinks. If they take about 20 seconds the clock setting is right. If they take 160 seconds the chip is still dividing its clock by eight, so burn the bootloader again.',
fault:'“Invalid device signature” is nearly always a wire: check 1, 17, 18 and 19 against the notch. If the wiring is right, the chip may have been set for a crystal before. It then needs a 16 MHz crystal across pins 9 and 10 with two 22 pF capacitors to answer.',
vary:['LED resistor · kΩ',0.33,4.7,0.01,1,x=>`${(3/x).toFixed(1)} mA through a 2 V LED · pins should stay under 20 mA`]
},
{
id:'wireless',name:'Wireless joystick',time:'90 min',level:'Advanced',board:'Two Unos',topic:'Radio',
goal:'Move a servo from across the room with a joystick and a pair of 2.4 GHz radios.',
why:'The joystick is two potentiometers. One Uno reads a position, the radio sends it as a small packet about 50 times a second, and the other Uno turns it back into a servo angle. If packets stop, the receiver centres the servo instead of carrying on.',
needs:[{part:'uno-elegoo',qty:1},{part:'uno-arduino',qty:1},{part:'nrf24',qty:2},{part:'joystick',qty:1},{part:'servo',qty:1},{part:'bench-psu',qty:1,name:'Bench power supply, for the servo'},{qty:2,name:'10 µF electrolytic capacitor',note:'One across each radio’s power pins. It cures most dropouts.'},{part:'dupont',qty:20},{part:'usb',qty:2}],
wires:[['Uno 3.3V','Radio VCC'],['Uno GND','Radio GND'],['Uno 7','Radio CE'],['Uno 8','Radio CSN'],['Uno 13','Radio SCK'],['Uno 11','Radio MOSI'],['Uno 12','Radio MISO'],['Sender A0','Joystick VRx'],['Receiver 5','Servo orange']],
caption:'Both radios are wired the same. The radio’s power is 3.3 V only: 5 V on VCC kills it. Joystick + goes to 5V. The servo uses bench 5 V with the grounds joined, as in the radar.',
steps:[
['Wire both radios','USB unplugged. Follow the table for each Uno. Check VCC goes to 3.3V, then check it again. Fit 10 µF across VCC and GND, stripe to GND.'],
['Add the library','Library Manager, “RF24” by TMRh20.'],
['Wire the joystick','On the sender: + to 5V, GND to GND, VRx to A0.'],
['Upload to each Uno','Set SENDER to true for the joystick Uno and false for the other. Label them. Open Serial Monitor on each: both should say “radio ok”.'],
['Watch the numbers','On the receiver, Serial Monitor should follow the stick from 0 to 180. Keep the radios a metre apart at first.'],
['Add the servo','Supply off. Red to bench +5 V, brown to 0 V, orange to receiver pin 5, bench 0 V to receiver GND. Set 5 V, 800 mA, then turn it on.'],
['Test the failsafe','Unplug the sender. The servo should return to the middle within half a second.']],
code:`#include <SPI.h>
#include <RF24.h>
#include <Servo.h>

const bool SENDER = true;                   // false for the servo end
RF24 radio(7, 8);
const byte address[6] = "BENCH";
Servo servo;
unsigned long lastHeard = 0;

void setup() {
  Serial.begin(9600);
  if (!radio.begin()) { Serial.println("no radio: check the wiring"); while (true) {} }
  Serial.println("radio ok");
  radio.setPALevel(RF24_PA_LOW);
  if (SENDER) {
    radio.openWritingPipe(address);
    radio.stopListening();
  } else {
    radio.openReadingPipe(1, address);
    radio.startListening();
    servo.attach(5);
  }
}

void loop() {
  byte angle = 90;
  if (SENDER) {
    angle = map(analogRead(A0), 0, 1023, 0, 180);
    radio.write(&angle, sizeof(angle));
    delay(20);
    return;
  }
  if (radio.available()) {
    radio.read(&angle, sizeof(angle));
    servo.write(angle);
    Serial.println(angle);
    lastHeard = millis();
  } else if (millis() - lastHeard > 500) {
    servo.write(90);                        // lost the signal
  }
}`,
test:'Walk the sender away until it starts to stutter and note the distance. Then try RF24_PA_HIGH on both ends and measure again.',
fault:'“no radio” is wiring: CE and CSN are the usual swap. Both say ok but nothing arrives: the two ends need the same address, and the capacitors matter more than they look.',
vary:['Joystick reading',0,1023,1,512,x=>`Servo goes to ${Math.floor(x*180/1023)}°`]
},
{
id:'doorbell-camera',name:'Doorbell camera',time:'75 min',level:'Intermediate',board:'Raspberry Pi 3',topic:'A Pi with eyes',
goal:'Press a button and the Pi takes a photo, named with the date and time.',
why:'The button joins a pin to ground. The Pi holds that pin at 3.3 V through a resistor inside the chip, so a press reads as low. No extra parts are needed. The camera has its own fast connection, so its ribbon does not use the pin header.',
needs:[{part:'pi3',qty:1},{part:'pi-camera',qty:1},{part:'buttons',qty:1},{part:'dupont',qty:2},{qty:1,name:'microSD card, 16 GB or more',note:'Check the SanDisk one first.'},{part:'pi-psu',qty:1}],
wires:[['Pi pin 11 (GPIO17)','Button'],['Pi pin 9 (GND)','Button, other side']],
caption:'Two wires in all. Pi pins are 3.3 V only: never connect 5 V to a GPIO pin.',
steps:[
['Prepare the card','Use Raspberry Pi Imager to write Raspberry Pi OS. Set your own username, password and Wi-Fi in its settings screen. This wipes the card, so check what’s on it first.'],
['Fit the camera','Pi unplugged. Lift the catch on the CAMERA socket, not the DISPLAY one. Slide the ribbon in with its metal contacts facing the HDMI socket, and press the catch down.'],
['Test the camera alone','Power up, open a terminal and run rpicam-hello. A preview should appear for five seconds.'],
['Wire the button','Shut down first. One side to pin 11, the other to pin 9. Use two legs that sit diagonally opposite.'],
['Run the script','Save it as doorbell.py and run python3 doorbell.py. Press the button and look in the photos folder.'],
['Make it last','Leave it running for an hour and press it now and then. Check every press left one photo.']],
code:`from datetime import datetime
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
pause()`,
test:'Time from press to “Saved”. It should be about a second or less. Try it in poor light too, where the picture gets grainy.',
fault:'“No cameras available” is nearly always the ribbon: power off, take it out and check which way the contacts face. Photos with no press: the button is wired across two legs that are always joined, so turn it a quarter turn.',
vary:['Presses a day',1,200,1,20,x=>`About ${(x*30*3/1000).toFixed(1)} GB a month at 3 MB a photo`]
}
];
