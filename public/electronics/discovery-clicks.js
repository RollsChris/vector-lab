// The heart of each Discovery lesson: a few small steps, one line of maths each, then the click.
//   so     what the lesson before left you with
//   but    what that still can’t do: the reason this lesson exists. The big question running through the first half is
//          “how much harder does the ruler pull when it’s closer?”, answered in ‘distance’
//   move   the one new thing you can do with numbers after this lesson
//   steps  say: one short sentence · math: one line, “ ← id” when it reuses an earlier lesson · show: the picture
//          show is 'step.view' of that lesson's pictures in discovery.html, {x,y} for a setting, or {art,args} for a drawing
//   aha    the sentence that makes it obvious
//   past   the real experiment: when, who, what they did, what they saw, and their own readings if we could check them.
//          Lessons run in the order of `year`. `aside` says why one is out of order; `none` says there is no famous one
//   inside the unit opened up a layer at a time, down to mass, length, time and charge
//   key    what the letters in the formula stand for
// Never show the number the lesson asks you to predict. tests/discoveryClicks.test.ts redoes every sum.
window.discoveryClicks = {
  static: {
    past: {
      year: 1600,
      when: "1600",
      who: "William Gilbert",
      did: "People had known since ancient Greece that rubbed amber picks up light things. Gilbert balanced a light needle on a point, so it could swing freely, and held rubbed objects near it.",
      saw: "The needle turned towards lots of different rubbed materials, not just amber. A magnet wasn’t needed.",
      link: ["Gilbert’s needle", "https://en.wikipedia.org/wiki/Versorium"],
      aside: "This one jumps the queue. It’s the puzzle that everything else gets built to solve." },
    so: 'This path ends at volts, amps and ohms, but it’s built from pushes, distance and time. It starts with something odd you can try at home.',
    but: 'Nothing touches the paper, so what moves it?',
    move: 'More or less. No numbers yet.', steps: [
    { say: 'Hold a plain ruler near some hanging paper. Nothing happens.', math: 'no rub → no pull', show: '0.0' },
    { say: 'Rub the ruler and hold it in the same place. The paper leans in, untouched.', math: 'rub → pull', show: '0.1' },
    { say: 'Move it further away. Same ruler, much weaker pull.', math: 'closer → stronger', show: '4.1' },
    { say: 'Now look inside the paper. The ruler’s minuses shove the paper’s minuses back a touch, so its pluses end up nearer.', math: 'near pull − far push = a bit of pull', show: '3.1' }],
    aha: 'The paper isn’t charged at all. Its pluses are just slightly closer than its minuses, and closer wins.' },

  scale: {
    past: {
      year: -2600,
      when: "About 2600 BC",
      who: "Egypt’s builders",
      did: "They measured with rods marked in cubits, about 52 cm each. One that survives belonged to Tutankhamun’s treasurer.",
      saw: "Everyone who used the same rod got the same length, wherever they started measuring from.",
      link: ["Cubit rods", "https://en.wikipedia.org/wiki/Cubit"] },
    so: 'The ruler pulls harder when it’s closer. How much harder is our first big question.',
    but: 'To answer it we need two numbers: how close, and how hard. “How close” is the easy one.',
    move: 'Subtract: take one position from another.', steps: [
    { say: 'Back to the paper and the rubbed ruler. Closer pulls harder, but “closer” isn’t a number. So measure the gap.', math: 'gap = ? ← static', show: { art: 'tape', args: [7], tell: 'A tape measure laid underneath' } },
    { say: 'The paper is at 7. The ruler is at 10. Neither of those is the gap. They only say where each thing is.', math: 'paper 7 · ruler 10', show: { art: 'tape', args: [7], tell: 'Two positions, one gap' } },
    { say: 'Count the steps between them: 7 to 8, 8 to 9, 9 to 10.', math: '10 − 7 = 3', show: { art: 'tape', args: [7], tell: 'Three equal steps' } },
    { say: 'Slide the tape so the paper is at 0. Both numbers change. The gap doesn’t.', math: '3 − 0 = 3', show: { art: 'tape', args: [0], tell: 'Same paper, same ruler, same gap' } },
    { say: 'It works for anything with two ends. Here are two tiles, each 3 wide, starting at 7.', math: '7 + 2 × 3 = 13 · 13 − 7 = 6', show: { x: 2, y: 13 } }],
    aha: 'A mark only tells you where something is. It takes two marks to tell you how far apart things are.' },

  weight: {
    past: {
      year: -2600,
      when: "About 2600 BC",
      who: "Egyptian traders",
      did: "They used a beam with a pan at each end, and stones of an agreed weight called debens. Weights survive from the reign of King Sneferu.",
      saw: "Add stones until the beam sits level, then count the stones. That count is the weight.",
      link: ["The oldest scales", "https://en.wikipedia.org/wiki/Weighing_scale"] },
    so: 'Now we can put a number on how close.',
    but: '“How hard” is trickier. You can’t lay a tape measure along a pull. But there’s one pull people have measured for thousands of years: weight.',
    move: 'Multiply: so many lots of the same.', steps: [
    { say: 'Put an apple on one side of a beam and add washers to the other until it’s level. Now the two pulls match.', math: 'level → left pull = right pull', show: '0.0' },
    { say: 'So one apple weighs three washers. You’ve just measured a pull by counting.', math: '1 apple = 3 washers', show: '0.0' },
    { say: 'Two apples, two lots of three.', math: '2 × 3 = 6', show: '0.1' },
    { say: 'Three apples, three lots.', math: '3 × 3 = 9', show: '0.2' }],
    aha: 'You don’t need to know how hard the Earth pulls. Pick something to count in, and count.' },

  lever: {
    past: {
      year: -250,
      when: "3rd century BC",
      who: "Archimedes",
      did: "He asked where to hang two different weights so a beam still balances, and proved the rule the way you’d prove something in geometry.",
      saw: "They balance when each weight times its distance comes out the same.",
      link: ["Archimedes on levers", "https://en.wikipedia.org/wiki/On_the_Equilibrium_of_Planes"] },
    so: 'We can measure a pull by counting weights.',
    but: 'But the ruler’s pull on the paper is far too weak to tip a pair of scales. We need a way to make a tiny pull count for more.',
    move: 'A trade: double one, halve the other.', steps: [
    { say: 'Push a door beside its hinge and it’s hard work. Out at the handle it’s easy. Distance is helping you.', math: 'further out → less push', show: { art: 'story', args: ['lever', 1], tell: 'Close to the hinge takes a hard push' } },
    { say: 'Put a number on it. To balance the left side, one weight must hang 48 cm out.', math: '1 × 48 = 48', show: '0.0' },
    { say: 'Two weights only need half the distance.', math: '2 × 24 = 48', show: '0.1' },
    { say: 'Four weights, half again. The answer never moves.', math: '4 × 12 = 48', show: '0.2' }],
    aha: 'Weight and distance are swapping places. What turns the stick is the two multiplied together.' },

  balance: {
    past: {
      year: 1586,
      when: "1586",
      who: "Simon Stevin",
      did: "He pictured a loop of equal balls draped over a wedge: more balls on the long gentle side, fewer on the short steep side. This was a thought experiment.",
      saw: "The loop can’t spin for ever by itself. So the pulls on the two sides must cancel, even with different numbers of balls.",
      link: ["Stevin’s loop of balls", "https://en.wikipedia.org/wiki/De_Beghinselen_Der_Weeghconst"] },
    so: 'When scales sit level, the pulls on them cancel.',
    but: 'The paper does the same. It swings over, then just hangs there, leaning. The ruler is still pulling it, so why has it stopped?',
    move: 'Minus means “the other way”.', steps: [
    { say: 'The ruler pulls the paper one way. Something must be pulling it back the other way.', math: 'pull one way, pull the other ← static', show: { art: 'ruler', args: [5, 100], tell: 'Leaning, but not moving' } },
    { say: 'A tug of war is the same thing with numbers. Five pull left, two pull right. Pair them off. Three are left over.', math: '5 − 2 = 3', show: '0.0' },
    { say: 'Five against five. Everyone has a partner. The rope is tight, but it goes nowhere.', math: '5 − 5 = 0', show: '1.0' },
    { say: 'Five against six. Now one is left over on the right. The sum tells you that by going below zero.', math: '5 − 6 = −1', show: { x: 6, y: -1 } }],
    aha: 'Standing still doesn’t mean nothing is pushing. It means the pushes add up to nothing.' },

  motion: {
    past: {
      year: 1604,
      when: "Early 1600s",
      who: "Galileo",
      did: "He rolled a bronze ball down a groove in a board 12 cubits long. He had no stopwatch, so he let water run into a cup during each roll and weighed the water.",
      saw: "More water meant more time. Now he had a number for distance and a number for time, for the same roll.",
      link: ["Two New Sciences", "https://en.wikipedia.org/wiki/Two_New_Sciences"] },
    so: 'When the pulls cancel, the paper stays put.',
    but: 'And when they don’t, it starts to move. To say what a pull does, we first need a number for moving.',
    move: 'Divide: how much for just one?', steps: [
    { say: 'Roll a trolley past the tape measure. Same trick as before: end mark minus start mark. It took 2 seconds.', math: '4 − 0 = 4 m in 2 s ← scale', show: '0.0' },
    { say: 'Another trolley goes 6 m, but it had 3 seconds. Further, with longer to do it. You can’t compare them yet.', math: '6 m in 3 s', show: '0.1' },
    { say: 'So make the times match. How far did the first one go in just one second?', math: '4 m ÷ 2 s = 2 m each second', show: '0.0' },
    { say: 'And the second?', math: '6 m ÷ 3 s = 2 m each second', show: '0.1' },
    { say: 'Same speed. And once you know one second, you can build any number of them back up.', math: '2 × 3 = 6 m', show: '0.1' }],
    aha: 'Shrink every trip to one second and you can compare anything. That’s all speed is.',
    key: 'v = d ÷ t · v speed, d distance, t time' },

  speedup: {
    past: {
      year: 1604,
      when: "Early 1600s",
      who: "Galileo",
      did: "One page of his notes lists where a ball had got to after each of eight equal beats of time.",
      saw: "In every beat it rolled further than in the last, and by roughly the same extra each time.",
      link: ["Galileo’s page, folio 107v", "https://www.mpiwg-berlin.mpg.de/Galileo_Prototype/HTML/F107_V/F107_V.HTM"],
      data: { head: ["Beat", "Reached", "Rolled in this beat", "More than last time"],
        rows: [[1, 33, 33, "–"], [2, 130, 97, 64], [3, 298, 168, 71], [4, 526, 228, 60], [5, 824, 298, 70], [6, 1192, 368, 70], [7, 1620, 428, 60], [8, 2104, 484, 56]],
        note: "In punti, a unit of a bit under 1 mm. The last two columns are our subtraction. Most historians read the page as ramp measurements, but not all agree." } },
    so: 'Speed tells you how far something goes each second.',
    but: 'But the paper was still, and then it moved. Its speed changed. We need a number for that too.',
    move: 'Do the same division again, on the speed.', steps: [
    { say: 'A bike rolls downhill. Every second it covers more ground than the last. The speed itself is changing.', math: '1 s → 3 m/s · 3 s → 9 m/s', show: { art: 'story', args: ['speedup', 1], tell: 'Each gap is bigger than the one before' } },
    { say: 'How much speed did it gain between those two moments? Take one from the other.', math: '9 − 3 = 6 m/s gained ← scale', show: '0.2' },
    { say: 'How long did that take?', math: '3 − 1 = 2 s ← scale', show: '0.2' },
    { say: 'Now ask the speed question about speed: how much for just one second?', math: '6 ÷ 2 = 3 m/s each second ← motion', show: '0.1' }],
    aha: 'Speed is how quickly distance grows. Acceleration is how quickly speed grows. It’s one sum, used twice.',
    key: 'a = v ÷ t from a standing start · a acceleration, v speed gained, t time' },

  push: {
    past: {
      year: 1638,
      when: "1638, then 1687",
      who: "Galileo, then Newton",
      did: "Galileo rolled a ball down one slope and up another. It climbed to nearly the same height. Make the second slope gentler and the ball has to go further to get there.",
      saw: "So on a flat, perfectly smooth track it would never stop. That last step is imagined, because nobody has a track with no rub. Newton made it his first law.",
      link: ["Galileo’s two slopes", "https://www.pbs.org/wgbh/nova/galileo/expe_inpl_1.html"] },
    so: 'We can say how quickly a speed is changing.',
    but: 'But what makes it change? It’s easiest to see with something slowing down.',
    move: 'Halve one thing, halve the other.', steps: [
    { say: 'Slide a puck over carpet. Nothing pushes it forwards any more, and the carpet rubs against it. It loses 4 m/s every second.', math: 'rub 8 → loses 4 ← speedup', show: '0.0' },
    { say: 'Wood rubs half as hard. It takes away half as much.', math: '8 ÷ 2 = 4 · 4 ÷ 2 = 2', show: '0.1' },
    { say: 'Stone halves it again. The speed lost is always half the rub.', math: 'speed lost = rub ÷ 2', show: '0.2' },
    { say: 'So what’s slowing the puck down? Only the rub. Keep shrinking it and see where this is heading.', math: '4 → 2 → 1 → ?', show: '0.2' }],
    aha: 'Moving things don’t run out of motion. Something takes it off them.' },

  spring: {
    past: {
      year: 1678,
      when: "1678",
      who: "Robert Hooke",
      did: "He tested springs and stretched wires. He’d already published the answer as a scrambled Latin puzzle, to claim it before anyone else did.",
      saw: "Unscrambled, it says “as the stretch, so the force”.",
      link: ["Hooke", "https://mathshistory.st-andrews.ac.uk/Biographies/Hooke/"] },
    so: 'A push or a pull changes how something moves.',
    but: 'But by how much? We’d have to read the pull while the thing is moving, and scales can’t do that. We need a meter that works in any direction.',
    move: 'Multiply one way, divide to come back.', steps: [
    { say: 'Hang a weight you already know on a spring. The end drops from 80 to 90.', math: '90 − 80 = 10 mm ← scale', show: '0.0' },
    { say: 'Two weights, twice the stretch.', math: '2 × 10 = 20 mm ← weight', show: '0.1' },
    { say: 'Three weights, three times. It never breaks the pattern.', math: '3 × 10 = 30 mm', show: '0.2' },
    { say: 'So run it backwards. Pull by hand until it stretches 20 mm. How hard are you pulling?', math: '20 ÷ 10 = 2 weights', show: '2.0' }],
    aha: 'If the pull decides the stretch, the stretch can tell you the pull. That’s a pull-meter.' },

  force: {
    past: {
      year: 1687,
      when: "1687, tested 1784",
      who: "Newton, then George Atwood",
      did: "Newton wrote the rule. Atwood built a machine to test it: two equal weights over a pulley, plus a quarter of an ounce extra on one side. The extra pull was tiny, so everything moved slowly enough to time.",
      saw: "A steady pull added the same speed every second.",
      link: ["Atwood’s machine", "https://arxiv.org/pdf/1204.2984"],
      data: { head: ["Time", "Speed", "Gained"],
        rows: [["1 s", 6, 6], ["2 s", 12, 6], ["3 s", 18, 6]],
        note: "Speed in inches per second, as Atwood gives them in his 1784 book." } },
    inside: { unit: 'newton', layers: [
      ['1 N', 'a push'],
      ['1 kg × 1 m/s, every second', 'how much speed it gives a kilogram'],
      ['1 kg × 1 m ÷ 1 s ÷ 1 s', 'a mass, a length and a clock. Nothing else.']] },
    so: 'A spring puts a number on any pull.',
    but: 'Now put pulls and movement together. If you know the pull, can you say how much speed it gives?',
    move: 'Letters: one line that covers every case.', steps: [
    { say: 'One pull on one block. It gains 6 m/s every second.', math: '1 kg × 6 = 6 ← speedup', show: '4.0' },
    { say: 'Same pull, two blocks. They have to share it, so each gains half as much.', math: '6 ÷ 2 = 3', show: '4.1' },
    { say: 'Multiply the mass by the gain and you’re back at 6. That 6 is the pull.', math: '2 kg × 3 = 6', show: '4.1' },
    { say: 'Want two blocks to keep up with one? Give them two pulls.', math: '2 kg × 6 = 12 = 2 × 6', show: '3.1' }],
    aha: 'Every kilogram needs its own share of the push. More kilograms, thinner shares.',
    key: 'F force in newtons, m mass in kg, a acceleration in m/s²' },

  sign: {
    past: {
      year: 1733,
      when: "1733",
      who: "Charles du Fay",
      did: "He rubbed glass and he rubbed resin, then watched what each one did to other charged things.",
      saw: "Whatever the glass pushed away, the resin pulled in. So there had to be two kinds. We now call them plus and minus.",
      link: ["Du Fay", "https://lindahall.org/charles-du-fay"] },
    so: 'Distance, time, mass and force. That’s Newton’s whole kit.',
    but: 'Now take it back to the ruler. It pulled the paper without touching it, so what is doing the pulling?',
    move: 'Add plus and minus together.', steps: [
    { say: 'Six pluses and three minuses. Pair them off, like the tug of war.', math: '6 − 3 = 3 ← balance', show: '0.0' },
    { say: 'Six of each. The total is zero, but the charges are all still in there.', math: '6 − 6 = 0', show: '0.1' },
    { say: 'One minus too many, and the total goes below zero.', math: '6 − 7 = −1', show: { x: 7, y: -1 } },
    { say: 'Now the paper makes sense. Its total was zero, but it still had charges to shift around.', math: '3 − 3 = 0, and still pulled ← static', show: { art: 'zoom', args: [100], tell: 'Three of each inside. Neutral, but not empty.' } }],
    aha: 'Neutral doesn’t mean no charge. It means equal amounts of both.' },

  twist: {
    past: {
      year: 1784,
      when: "1784",
      who: "Charles-Augustin de Coulomb",
      did: "He hung a bar from a thin wire and measured how hard it was to twist.",
      saw: "Twice the twist took twice the push. So a wire could be a meter for pushes far too small to feel.",
      link: ["Coulomb", "https://mathshistory.st-andrews.ac.uk/Biographies/Coulomb/"] },
    so: 'Charge does the pulling, and it comes in two kinds.',
    but: 'To find its rule we have to measure that pull, and it’s far too weak for a spring. We need something very easy to turn that still pushes back.',
    move: 'Turn a reading back into a cause.', steps: [
    { say: 'Hang a pencil from a string and push one end. The string winds up and pushes back. Harder push, bigger turn.', math: 'more push → more turn ← lever', show: { art: 'rod', args: [120, 8], tell: 'Looking down on it: it turns until the string pushes back equally' } },
    { say: 'Pull with a known pull of 1. It turns 4°.', math: '1 × 4 = 4°', show: '0.0' },
    { say: 'Pull with 3. It turns three times as far. This is the spring again, wound instead of stretched.', math: '3 × 4 = 12° ← spring', show: '0.2' },
    { say: 'So run it backwards. A turn of 12° must be a pull of 3.', math: '12 ÷ 4 = 3', show: '1.1' }],
    aha: 'A thread is a spring you wind up. It’s so easy to twist that it can feel pushes your finger never could.' },

  share: {
    past: {
      year: 1785,
      when: "1785",
      who: "Coulomb",
      did: "He needed two balls with equal charge and no way to count it. So he let two matching balls touch, then touched both with one charged pin.",
      saw: "Matching balls have no reason to take different amounts. They ended up equal, without him knowing how much either had.",
      link: ["Coulomb’s own account, translated", "https://skullsinthestars.com/2026/03/19/coulombs-remarkable-experiment-in-electricity-1785/"] },
    so: 'Now we have a meter that can feel a tiny push.',
    but: 'For a fair test we also have to set how much charge there is. But we can’t see it or count it yet.',
    move: 'Halve it, then halve it again.', steps: [
    { say: 'A has 32 extra units. B is identical and has none.', math: '32 + 0 = 32 ← sign', show: '0.0' },
    { say: 'Join them. They’re identical, so there’s no reason for one to get more than the other.', math: '32 ÷ 2 = 16', show: '0.1' },
    { say: 'Swap in a fresh, empty B. Halve again.', math: '16 ÷ 2 = 8', show: '1.2' },
    { say: 'And once more. Three halvings leave an eighth of what you started with.', math: '32 ÷ 2 ÷ 2 ÷ 2 = 4', show: '2.0' }],
    aha: 'You never needed to know it was 32. Half is half, whatever you start with.' },

  distance: {
    past: {
      year: 1785,
      when: "1785",
      who: "Coulomb",
      did: "He hung one charged ball on a fine wire beside a fixed one. They pushed apart. Then he twisted the wire to force them closer, and read how much twist it took.",
      saw: "Half the gap took four times the twist. He halved it again, near enough, and it took four times as much again.",
      link: ["Coulomb’s own account, translated", "https://skullsinthestars.com/2026/03/19/coulombs-remarkable-experiment-in-electricity-1785/"],
      data: { head: ["Gap", "Twist needed"],
        rows: [["36°", 36], ["18°", 144], ["8½°", "575½"]],
        note: "Only three readings. People who have repeated it find it very hard to get results this neat." } },
    so: 'We can measure a gap, read a tiny push, and keep the charge fixed.',
    but: 'That’s the whole kit. Time to answer our first big question: how much does distance matter?',
    move: 'Square: use the same number twice.', steps: [
    { say: 'Put one charged ball on the thread’s arm and another one step away. Read the push off the twist.', math: 'distance 1 → push 36 ← twist', show: '1.0' },
    { say: 'Twice as far. You’d guess half, 18. It’s only 9. You have to divide by 2 twice.', math: '36 ÷ 2 ÷ 2 = 9 ← share', show: '1.1' },
    { say: 'Three times as far. Divide by 3 twice.', math: '36 ÷ 3 ÷ 3 = 4', show: '1.2' },
    { say: 'Why twice? Picture the push spreading out like light from a torch. Three times as far, it’s three times as wide and three times as tall.', math: '3 × 3 = 3² = 9 · 36 ÷ 3² = 4', show: { art: 'spread', args: [], tell: 'Same push, spread over 1, 4, then 9 squares' } }],
    aha: 'It spreads both ways, across and up. So distance gets to thin it out twice.' },

  product: {
    past: {
      year: 1785,
      when: "1785",
      who: "Coulomb",
      did: "He put the two charges into the same law as the distance.",
      saw: "We haven’t found readings of his for this half, so the numbers in this lesson are a model and not his.",
      link: ["Coulomb’s law", "https://en.wikipedia.org/wiki/Coulomb%27s_law"] },
    so: 'Distance is settled: divide by it twice.',
    but: 'But we divided 36, and we never asked where the 36 came from. We haven’t touched the charges yet.',
    move: 'Two changes multiply.', steps: [
    { say: 'Two balls with 3 units each, one step apart. The push is 36.', math: '3 and 3 → 36 ← distance', show: '0.0' },
    { say: 'Double one of them. The push doubles.', math: '36 × 2 = 72', show: '0.1' },
    { say: 'Double the other as well. It doubles again.', math: '72 × 2 = 144', show: '0.2' },
    { say: 'So the push follows one charge times the other. The 4 is just what our units need.', math: '4 × 3 × 3 = 36 · 4 × 6 × 6 = 144', show: '2.0' }],
    aha: 'Every bit of one ball pushes on every bit of the other. Count the pairs and you’re multiplying.',
    key: 'F push, q₁ and q₂ the two charges, r distance between them, k a fixed number that suits your units' },

  field: {
    past: {
      year: 1845,
      when: "1830s to 1840s",
      who: "Michael Faraday",
      did: "He pictured lines of force filling the space around magnets and charges, like the pattern iron filings make around a magnet.",
      saw: "The space itself had something going on in it, even with nothing there to be pushed.",
      link: ["Faraday", "https://en.wikipedia.org/wiki/Michael_Faraday"],
      aside: "Out of order: this came about 50 years after Coulomb. It’s here because it makes voltage much easier to see." },
    so: 'The push depends on both charges.',
    but: 'That’s awkward. Test the same spot with a different charge and you get a different answer. We want a number for the spot itself.',
    move: 'Divide something out so it stops mattering.', steps: [
    { say: 'Put a test charge of 2 at one spot. It feels a push of 6.', math: '6 ÷ 2 = 3 for each unit ← product', show: '0.0' },
    { say: 'Same spot, bigger test charge. Bigger push, but the same for each unit.', math: '9 ÷ 3 = 3 for each unit ← motion', show: '0.1' },
    { say: 'So that 3 belongs to the spot, not to what you put there. Turn it round and it predicts any charge.', math: '3 × 1 = 3 · push = 3 × charge', show: '1.0' }],
    aha: 'Divide out the visitor and what’s left describes the place. That’s a field.',
    key: 'E field, F push, q charge you put there' },

  work: {
    past: {
      year: 1798,
      when: "1798",
      who: "Count Rumford",
      did: "He had horses turn a blunt borer inside a cannon, sitting in a box of cold water.",
      saw: "In about two and a half hours the water boiled. As long as the horses kept pushing, the heat kept coming.",
      link: ["Rumford’s cannon", "https://en.wikipedia.org/wiki/An_Inquiry_Concerning_the_Source_of_the_Heat_Which_Is_Excited_by_Friction"],
      note: "Rumford didn’t put a number on it. James Joule did, in the 1840s, and the unit is named after him." },
    inside: { unit: 'joule', layers: [
      ['1 J', 'some energy'],
      ['1 N × 1 m', 'a push, kept up for a distance'],
      ['1 kg × 1 m ÷ 1 s ÷ 1 s × 1 m', 'still only mass, length and time']] },
    so: 'A field pushes on any charge you put in it.',
    but: 'A push can do a job: it can move things. Before we try that with charge, what does it cost to push anything along?',
    move: 'Multiply two different things together.', steps: [
    { say: 'Drag a block one metre with a pull of 3 newtons. Call the energy that costs 3 joules.', math: '3 N × 1 m = 3 J ← force', show: '0.0' },
    { say: 'Drag it another metre. Same pull, so the same cost again.', math: '3 N × 2 m = 6 J', show: '0.1' },
    { say: 'And another.', math: '3 N × 3 m = 9 J', show: { r: 2 } },
    { say: 'The block never sped up, so where did it go? Into rubbing. The floor and the block got warmer.', math: '9 J in − 9 J of heat = 0 left for speed ← balance', show: { r: 2 } }],
    aha: 'Every metre costs the same, so you pay the pull once per metre.',
    key: 'W energy in joules, F force in newtons, d distance in metres' },

  voltage: {
    past: {
      year: 1800,
      when: "1800",
      who: "Alessandro Volta",
      did: "He stacked discs of two metals in pairs, with salt-water-soaked card between the pairs.",
      saw: "It pushed charge steadily, instead of in one spark. Every pair he added made the push stronger.",
      link: ["Volta’s pile", "https://en.wikipedia.org/wiki/Voltaic_pile"],
      note: "Volta had the thing before anyone had the meaning. “Energy for each coulomb” came decades later." },
    inside: { unit: 'volt', layers: [
      ['1 V', 'a voltage'],
      ['1 J ÷ 1 C', 'energy, for each coulomb'],
      ['1 N × 1 m ÷ 1 C', 'a push, over a distance, for each coulomb'],
      ['1 kg × 1 m ÷ 1 s ÷ 1 s × 1 m ÷ 1 C', 'Newton’s mass, length and time. Charge is the only new thing in it.']] },
    so: 'Pushing something along costs push times distance. That’s energy.',
    but: 'Now let a field do the pushing. We count charge in coulombs, so how much energy does each coulomb get?',
    move: 'Put one formula inside another and cancel.', steps: [
    { say: 'The field pushes each coulomb with 10 newtons.', math: 'F = E × q = 10 × 1 = 10 N ← field', show: '1.0' },
    { say: 'It pushes for half a metre. Force times distance is energy.', math: '10 N × 0.5 m = 5 J ← work', show: '1.0' },
    { say: 'Two coulombs take twice the energy. Share it out and each still gets 5.', math: '10 J ÷ 2 C = 5 J each ← motion', show: '0.0' },
    { say: 'In letters, the charge cancels. It never mattered how much you sent.', math: 'E × q × d ÷ q = E × d', show: '0.0' }],
    aha: 'Voltage is the energy each coulomb gets. Send one or a million, they all get the same.',
    key: 'V voltage, W energy in joules, Q charge in coulombs' },

  needle: {
    past: {
      year: 1820,
      when: "1820",
      who: "Hans Christian Ørsted",
      did: "He ran a current through a wire near a compass.",
      saw: "The needle swung. For the first time you could see that something was flowing.",
      link: ["Ørsted", "https://en.wikipedia.org/wiki/Hans_Christian_%C3%98rsted"],
      note: "Nobody knew about electrons until 1897. We draw them because it’s easier to see." },
    so: 'Voltage is the energy each coulomb gets. That’s the first of our three numbers.',
    but: 'Join a battery’s ends through a small bulb and charge moves. (Never just a wire: it can burn you.) That’s the second, current. But how do you count something that’s jiggling both ways?',
    move: 'Subtract two flows.', steps: [
    { say: 'Nine bits of charge cross left, four cross right. Cancel them in pairs.', math: '9 − 4 = 5 ← balance', show: '0.0' },
    { say: 'Nine each way. Eighteen crossings, and nothing got anywhere.', math: '9 − 9 = 0', show: '0.1' },
    { say: 'Nine left, ten right. One more went right than left.', math: '9 − 10 = −1', show: { x: 10, y: -1 } }],
    aha: 'Current isn’t movement. It’s what’s left over once the to-and-fro cancels.' },

  current: {
    past: {
      year: 1820,
      when: "September 1820",
      who: "Johann Schweigger",
      did: "He took Ørsted’s compass and wound the wire round it in a coil, so a small current gave a bigger swing.",
      saw: "A bigger current swung the needle further. Now current had a meter.",
      link: ["The first current meters", "https://en.wikipedia.org/wiki/Galvanometer"] },
    inside: { unit: 'amp', layers: [
      ['1 A', 'a current'],
      ['1 C ÷ 1 s', 'charge, and a clock. It’s speed again, with charge instead of metres.']] },
    so: 'Current is the flow left over once the jiggling cancels.',
    but: 'Left over in how long, though? A flow needs a clock, just like speed did.',
    move: 'Turn a formula round.', steps: [
    { say: 'A counter shows how much charge has gone past. After 1 second, 2.5 mC.', math: '2.5 mC ÷ 1 s = 2.5 each second', show: { r: 0 } },
    { say: 'After 3 seconds the total is bigger. The rate isn’t.', math: '7.5 mC ÷ 3 s = 2.5 each second ← motion', show: '0.0' },
    { say: 'Turn it round. If you know the rate, multiply by the time to get the total back.', math: 'I = Q ÷ t, so Q = I × t', show: '0.0' }],
    aha: 'Watch for longer and more goes past. It isn’t going past any faster.',
    key: 'I current in amps, Q charge in coulombs, t time in seconds' },

  wire: {
    past: {
      year: 1826,
      when: "1826",
      who: "Georg Ohm",
      did: "Batteries of the time kept fading, so he used a joint of copper and bismuth, which gives a steady voltage when one end is hot. He put in wires of different lengths and read the current with a needle on a twisting wire.",
      saw: "A longer wire let less through, and one simple formula fitted the lot: reading = a ÷ (b + length).",
      link: ["Ohm’s law", "https://en.wikipedia.org/wiki/Ohm%27s_law"],
      note: "That’s Coulomb’s twisting wire and Ørsted’s needle in one meter. We couldn’t check Ohm’s own table, so the numbers in this lesson are a model." },
    inside: { unit: 'ohm', layers: [
      ['1 Ω', 'a resistance'],
      ['1 V ÷ 1 A', 'how many volts it takes to get one amp through'],
      ['(1 J ÷ 1 C) ÷ (1 C ÷ 1 s)', 'energy for each coulomb, over coulombs each second'],
      ['(1 N × 1 m ÷ 1 C) ÷ (1 C ÷ 1 s)', 'a push, a distance, a clock and some charge. That’s all of electricity so far.']] },
    so: 'Voltage is the energy each coulomb gets. Current is how many coulombs pass each second.',
    but: 'Put them together and you get the third number, resistance. Turn one up and what happens to the other?',
    move: 'One relationship, three ways round.', steps: [
    { say: 'Push with 1 volt. 1 milliamp flows.', math: '1 V ÷ 1 mA = 1 kΩ ← voltage,current', show: { r: 1 } },
    { say: 'Push harder and more flows, always in step. The volts and amps both change, but the ratio doesn’t. So the ratio is the part.', math: '2 V ÷ 2 mA = 1 kΩ · 3 V ÷ 3 mA = 1 kΩ', show: { r: 3 } },
    { say: 'Ohm couldn’t see why. We can. A field pushes an electron along, and bumping into the metal drags it back. It’s the puck on the carpet.', math: 'push one way, drag the other ← push', show: { art: 'drag', args: [1], tell: 'A simple model of one electron in the metal' } },
    { say: 'The faster it drifts, the more it’s dragged. So it settles where the two cancel. Twice the push settles at twice the drift.', math: 'push − drag = 0 → steady drift ← balance,voltage', show: { art: 'drag', args: [2], tell: 'Twice the push, twice the drift' } },
    { say: 'Turn it round, just as you did with speed, and find whichever one you’re missing.', math: 'V = I × R · I = V ÷ R', show: '3.0' }],
    aha: 'Voltage sets Newton’s push. Resistance is the drag. Current is the steady flow where the two balance.',
    key: 'R resistance in ohms, V voltage in volts, I current in amps' },

  coil: {
    past: {
      year: 1831,
      when: "1831",
      who: "Michael Faraday",
      did: "He pushed a magnet into a coil of wire joined to a current meter.",
      saw: "The needle kicked as the magnet moved. With the magnet sitting still inside, nothing.",
      link: ["Faraday’s generator", "https://www.rigb.org/explore-science/explore/collection/michael-faradays-generator"] },
    so: 'That’s volts, amps and ohms. On the way, we saw a current turn a compass, so electricity can make magnetism.',
    but: 'Does it work the other way round?',
    move: 'The same change, squeezed into less time.', steps: [
    { say: 'Push a magnet towards a coil in 4 ms. You get 2 volts.', math: '2 V × 4 ms = 8', show: '0.2' },
    { say: 'Same move in half the time. Twice the voltage.', math: '4 V × 2 ms = 8 ← lever', show: '0.1' },
    { say: 'Halve it again. The same trade as the see-saw.', math: '8 V × 1 ms = 8', show: '0.0' },
    { say: 'So 8 is the change itself, and the voltage is how fast you make it.', math: '8 ÷ 1 ms = 8 V · 8 ÷ 2 ms = 4 V ← motion', show: '0.1' }],
    aha: 'The magnet doesn’t make the voltage. The changing does. Hold it still and you get nothing, however strong it is.' },

  wave: {
    past: {
      year: 1832,
      when: "1832",
      who: "Hippolyte Pixii",
      did: "A year after Faraday, he built a machine with a handle that spun a magnet past a coil.",
      saw: "The current went one way, then the other, twice every turn. People thought that was a fault, so a switch was added to straighten it out.",
      link: ["Pixii’s machine", "https://en.wikipedia.org/wiki/Hippolyte_Pixii"] },
    so: 'A changing magnetic field makes a voltage. Go the other way and the voltage flips.',
    but: 'But the change stops when the magnet does. How do you keep it changing? Spin it.',
    move: 'One-over: flip it.', steps: [
    { say: 'Spin a loop between magnets. Each turn makes one wave. Two turns in two seconds is one a second.', math: '2 ÷ 2 = 1 Hz ← motion', show: { r: 0 } },
    { say: 'Four turns in the same time is two a second.', math: '4 ÷ 2 = 2 Hz', show: '0.0' },
    { say: 'If two waves share one second, each gets half of it.', math: '1 ÷ 2 = 0.5 s', show: '0.0' },
    { say: 'And its height is just top minus bottom, like the ends of a tile.', math: '0.5 − (−0.5) = 1 V peak-to-peak ← scale', show: '3.0' }],
    aha: '“How many in a second” and “how long for one” are the same fact, upside down.',
    key: 'f frequency in hertz, and one wave lasts T = 1 ÷ f' },

  silver: {
    past: {
      year: 1833,
      when: "1833",
      who: "Michael Faraday",
      did: "He passed current through different liquids and weighed what came out at the ends.",
      saw: "The weight followed the total charge and nothing else. He also decided that electricity from rubbing, batteries and magnets is all the same stuff.",
      link: ["Faraday’s laws of electrolysis", "https://en.wikipedia.org/wiki/Faraday%27s_laws_of_electrolysis"] },
    so: 'A rubbed ruler, a battery and a spinning magnet can all move charge.',
    but: 'Is it the same stuff each time? You can’t see it, so weigh what it leaves behind.',
    move: 'Rate × time = amount.', steps: [
    { say: 'You can’t see charge. But run it through a silver solution and it leaves silver behind, which you can weigh.', math: '1 s → 1.118 mg', show: '0.0' },
    { say: 'Twice as long, twice the silver. So twice the charge went through.', math: '2 × 1.118 = 2.236 mg', show: '0.1' },
    { say: 'Five seconds, five lots.', math: '5 × 1.118 = 5.59 mg', show: { r: 2 } },
    { say: 'For years this is how the amp was pinned down. And a flow of 1 amp moves 1 coulomb every second.', math: '1 A × 5 s = 5 C ← current', show: { r: 2 } }],
    aha: 'It’s speed × time = distance, with charge instead of metres.',
    key: 'Q charge in coulombs, I current in amps, t time in seconds' },

  storage: {
    past: {
      year: 1837,
      when: "1745, measured in 1837",
      who: "Von Kleist and Van Musschenbroek, then Faraday",
      did: "Two people separately charged a jar of water and got a nasty shock from it later. About 90 years on, Faraday compared two matching metal globes, each with a gap inside.",
      saw: "With air in both gaps, they shared charge equally. Fill one gap with something solid and that one took more.",
      link: ["Faraday’s globes", "https://collection.sciencemuseumgroup.org.uk/objects/co6668/faradays-specific-inductive-capacity-apparatus-1837-replica"] },
    so: 'We can measure out charge as it flows past.',
    but: 'Can you keep some for later? A wire lets it straight through. What if there’s a gap it can’t cross?',
    move: 'Meet “per” again: charge per volt.', steps: [
    { say: 'A battery drags charge off one plate and onto the other. One goes up, the other goes down.', math: '100 − 100 = 0 ← sign', show: '2.0' },
    { say: 'That took 1 volt. To move twice as much, it takes 2 volts.', math: '200 µC ÷ 2 V = 100 µC per volt ← voltage', show: '0.0' },
    { say: 'It’s always 100 for each volt. That number is the size of the capacitor. Turn it round as usual.', math: '100 µF × 2 V = 200 µC ← current', show: '3.0' }],
    aha: 'A capacitor isn’t filled with charge. It’s charge moved from one side to the other, and the voltage tells you how much.',
    key: 'Q charge on one plate, C capacitance, V voltage' },

  junction: {
    past: {
      year: 1845,
      when: "1845",
      who: "Gustav Kirchhoff",
      did: "Ohm’s law handled one wire. Kirchhoff asked what happens in a whole network of them.",
      saw: "What flows into a join flows out. It’s a rule about charge, so it works whatever the parts are.",
      link: ["Kirchhoff’s rules", "https://en.wikipedia.org/wiki/Kirchhoff%27s_circuit_laws"] },
    so: 'Every part has its own rule. For a resistor it’s volts for each amp. For a capacitor it’s charge for each volt.',
    but: 'Is anything true whatever the parts are? Start with the charge, where a wire splits in two.',
    move: 'Both sides of = must match.', steps: [
    { say: '6 mA arrives at a split. If 1 goes one way, the other 5 must go the other.', math: '1 + 5 = 6 ← current', show: '0.0' },
    { say: 'Send 2 the first way instead.', math: '2 + 4 = 6', show: '0.1' },
    { say: 'So if you know two of the wires, you know the third.', math: '6 − 2 = 4', show: '0.1' }],
    aha: 'Charge can’t pile up at the dot and it can’t vanish. What goes in comes out.' },

  loop: {
    past: {
      year: 1845,
      when: "1845",
      who: "Gustav Kirchhoff",
      did: "This is the other half of the same work: follow the voltage round any closed loop.",
      saw: "The rises and drops cancel. Two rules, and any network can be worked out.",
      link: ["Kirchhoff’s rules", "https://en.wikipedia.org/wiki/Kirchhoff%27s_circuit_laws"] },
    so: 'At a split, the charge always adds up.',
    but: 'Does the energy always add up as well? Follow one coulomb all the way round.',
    move: 'Go all the way round and you’re back at zero.', steps: [
    { say: 'The battery lifts each coulomb by 5 volts. The first part uses 2.', math: '5 − 2 = 3 V left ← voltage', show: '0.0' },
    { say: 'The second part uses the rest. You’re back where you started.', math: '5 − 2 − 3 = 0', show: '1.0' },
    { say: 'Change the first part to 3. The second has to make up the difference.', math: '5 − 3 − 2 = 0', show: { x: 3, y: 2 } }],
    aha: 'Walk round any hill and you end at the height you started. The ups must equal the downs.' },

  divider: {
    past: {
      year: 1841,
      when: "1841",
      who: "Johann Poggendorff",
      did: "He slid a contact along a wire until its voltage exactly matched the battery he was testing. No current flowed out of that battery, so measuring didn’t disturb it.",
      saw: "Where the contact ended up told him the voltage. It’s a share of the whole, set by position.",
      link: ["The first potentiometer", "https://en.wikipedia.org/wiki/Potentiometer_(measuring_instrument)"],
      aside: "Four years before Kirchhoff. His rules come first here because they explain why it works." },
    so: 'Current is the same all along one path, and the voltages add up to the supply.',
    but: 'Put those together with Ohm’s law and we should be able to predict a voltage before we measure it.',
    move: 'A share is a fraction of the whole.', steps: [
    { say: 'Two resistors, one path. There’s no way off, so the same current goes through both.', math: 'same I in both ← junction', show: '0.0' },
    { say: 'The battery has to push through both of them.', math: '4 V ÷ (1 + 1) kΩ = 2 mA ← loop,wire', show: '0.0' },
    { say: 'So the bottom one gets its own bit of that.', math: '2 mA × 1 kΩ = 2 V ← wire', show: '0.0' },
    { say: 'Skip the middle step. The bottom is 1 part out of 3 here, so it gets a third of the voltage.', math: '3 V × 1 ÷ (2 + 1) = 1 V', show: '2.0' }],
    aha: 'Same current, so the bigger resistor takes the bigger share. The middle voltage is just a fraction.',
    key: 'X voltage at the middle, Vs supply, R₁ top resistor, R₂ bottom resistor' },

  parallel: {
    past: {
      year: 1843,
      when: "1843",
      who: "Samuel Christie, then Charles Wheatstone",
      did: "They fed one battery into two paths side by side, with a meter joining the middles.",
      saw: "When the meter read zero, both paths were splitting the voltage the same way. That gave them an unknown resistance. Christie had the idea in 1833 and Wheatstone made it famous.",
      link: ["Wheatstone’s bridge", "https://en.wikipedia.org/wiki/Wheatstone_bridge"],
      aside: "Two years before Kirchhoff, for the same reason as the last lesson." },
    so: 'That worked because the current had only one path.',
    but: 'What changes if we give it a second one?',
    move: 'Add one-overs.', steps: [
    { say: 'One 1 kΩ path across 2 volts lets 2 mA through.', math: '2 V ÷ 1 kΩ = 2 mA ← wire', show: '0.0' },
    { say: 'Add a second path. It gets the same 2 volts, so it lets another 2 mA through.', math: '2 + 2 = 4 mA ← junction', show: '0.1' },
    { say: 'What single resistor would do that? Half of 1 kΩ.', math: '2 V ÷ 4 mA = 0.5 kΩ ← wire', show: '1.1' },
    { say: 'Now 1 kΩ and 3 kΩ. Each path’s ease is one-over its resistance, and it’s the ease that adds up.', math: '1 ÷ 1 + 1 ÷ 3 = 4 ÷ 3', show: '2.0' },
    { say: 'Flip that back over to get the resistance. It’s the two multiplied, over the two added.', math: '3 ÷ 4 = 1 × 3 ÷ (1 + 3) = 0.75 kΩ', show: '2.1' }],
    aha: 'Open a second door and more people get through, even if it’s a narrow one. Another path can only make it easier.',
    key: 'R what both paths act like, R₁ and R₂ the two paths' },

  meter: {
    past: {
      none: "There’s no famous experiment for this one. It’s a puzzle from your own bench." },
    so: 'Two paths side by side act like one smaller resistor.',
    but: 'That explains something strange from the bench: a good 1 kΩ resistor that read 600.',
    move: 'Use a formula to explain a surprise.', steps: [
    { say: 'Clip a meter across a 1 kΩ resistor on its own. It reads what you’d expect.', math: 'one path → 1,000 Ω', show: '1.1' },
    { say: 'Leave another 1 kΩ path connected. Now it reads half.', math: '1,000 × 1,000 ÷ 2,000 = 500 Ω ← parallel', show: { r: 0 } },
    { say: 'Even a 3 kΩ path drags the reading down.', math: '1,000 × 3,000 ÷ 4,000 = 750 Ω', show: { r: 1 } }],
    aha: 'The resistor is fine and so is the meter. It just measures every way round, not only the part you’re looking at.' },

  rc: {
    past: {
      year: 1858,
      when: "1858",
      who: "William Thomson and the Atlantic cable",
      did: "A telegraph cable was laid under the Atlantic. Thomson had warned that a long cable has to fill with charge through its own resistance, so signals would crawl.",
      saw: "Queen Victoria’s message was 98 words. It took 16 hours, which is about 6 words an hour.",
      link: ["The 1858 cable", "https://en.wikipedia.org/wiki/Transatlantic_telegraph_cable"] },
    so: 'A capacitor’s voltage rises as you move charge onto it.',
    but: 'In a real circuit, that charge has to get there through a resistor. So how does it fill up?',
    move: 'The answer changes the question.', steps: [
    { say: 'The capacitor starts empty, so the resistor gets all 5 volts.', math: '(5 − 0) V ÷ 1 kΩ = 5 mA ← loop,wire', show: '0.0' },
    { say: 'That current starts filling it. Now it has 1 volt of its own, which leaves 4.', math: '(5 − 1) V ÷ 1 kΩ = 4 mA', show: { r: 1 } },
    { say: 'At 2 volts, only 3 are left to push with.', math: '(5 − 2) V ÷ 1 kΩ = 3 mA', show: '0.1' },
    { say: 'Every volt still needs 100 µC. Less current, so each one takes longer.', math: '100 µC ÷ 5 mA = 20 ms · 100 µC ÷ 3 mA ≈ 33.3 ms ← storage,current', show: '0.1' }],
    aha: 'The fuller it gets, the less push is left to fill it. It slows itself down.',
    key: 'I current right now, Vs supply, Vc voltage already on the capacitor, R resistor' },

  diode: {
    past: {
      year: 1874,
      when: "1874",
      who: "Ferdinand Braun",
      did: "He pressed a metal point onto a crystal called galena and sent current through it, one way and then the other.",
      saw: "It flowed easily one way and hardly at all the other. Ohm’s law didn’t fit.",
      link: ["Braun’s crystal", "https://www.computerhistory.org/siliconengine/semiconductor-point-contact-rectifier-effect-is-discovered/"] },
    so: 'Resistors and capacitors play fair. Double one thing and another doubles.',
    but: 'Is everything like that?',
    move: 'Growing by multiplying, not adding.', steps: [
    { say: 'Turn the voltage up one small step. The current goes up by 0.2.', math: '0.3 − 0.1 = 0.2', show: '0.1' },
    { say: 'Same step again. A resistor would add 0.2 again. This adds 0.6.', math: '0.9 − 0.3 = 0.6', show: '0.2' },
    { say: 'So adding is the wrong idea. Try multiplying, and it fits both times.', math: '0.1 × 3 = 0.3 · 0.3 × 3 = 0.9', show: '0.2' },
    { say: 'Its “resistance” won’t stay put, so it hasn’t really got one.', math: '0.5 V ÷ 0.1 mA = 5 kΩ · 0.6 V ÷ 0.9 mA ≈ 0.667 kΩ ← wire', show: '1.1' }],
    aha: 'A resistor adds the same amount each step. A diode multiplies. That’s why a tiny bit too much voltage can kill an LED.' },

  drop: {
    past: {
      year: 1909,
      when: "1909 to 1913",
      who: "Robert Millikan and Harvey Fletcher",
      did: "They sprayed tiny oil drops between two metal plates and used the voltage to hold them up against their own weight.",
      saw: "The charge on each drop was always a whole number of the same small lump. They got 1.592 × 10⁻¹⁹ coulombs. Today’s value is 1.602 × 10⁻¹⁹.",
      link: ["Millikan’s drops", "https://en.wikipedia.org/wiki/Oil_drop_experiment"],
      note: "His 1913 paper reported 58 drops. His notebooks show more that he left out, and people still argue about that." },
    so: 'We’ve pushed charge, timed it, weighed what it leaves and stored it. We still don’t know what it is.',
    but: 'Is it smooth, like water, or made of pieces? To find out, look at the smallest amount we can.',
    move: 'Find the number you can’t see.', steps: [
    { say: 'A charged drop of oil hangs still. So the pull up must equal its weight.', math: 'lift − weight = 0 ← balance', show: '0.0' },
    { say: 'The lift is the field times the drop’s charge.', math: '3 × 3.2 = 9.6 ← field', show: '0.0' },
    { say: 'Same drop, different charge, and now it takes a field of 2. The weight is still 9.6, so you can work the charge out.', math: '9.6 ÷ 2 = 4.8', show: '0.1' },
    { say: 'Look at the two charges. Both are whole lots of the same small number.', math: '2 × 1.6 = 3.2 · 3 × 1.6 = 4.8', show: '2.1' }],
    aha: 'Charge comes in lumps. You never saw one, but nothing in between ever turns up.',
    key: 'q charge on the drop, E field' },

  count: {
    past: {
      none: "No new experiment here. This is the sum you can do once Millikan has given you the size of one lump." },
    so: 'Charge comes in lumps, all the same size.',
    but: 'So how many lumps are in one coulomb?',
    move: 'Divide by something smaller than 1.', steps: [
    { say: 'Each packet is 0.2. Five of them fill one whole.', math: '5 × 0.2 = 1', show: '0.0' },
    { say: '“How many fit?” is a division.', math: '1 ÷ 0.2 = 5', show: '0.0' },
    { say: 'Two wholes hold twice as many.', math: '2 ÷ 0.2 = 10', show: { r: 1 } },
    { say: 'An electron is the same sum with a far smaller packet. So the answer is far bigger.', math: '1 ÷ (1.602 × 10⁻¹⁹) ≈ 6.24 × 10¹⁸ ← drop', show: { r: 0 } }],
    aha: 'The smaller the pieces, the more of them fit. Tiny packet, enormous count.',
    key: 'N how many packets, Q total charge, e charge of one electron' },

  audio: {
    past: {
      none: "There’s no famous experiment for this one. It’s what happens when you plug something into a volume knob." },
    so: 'So that’s what flows in every wire. Now put it to work: a sound signal is just a voltage that keeps swinging.',
    but: 'A volume knob is a divider that makes the swing smaller. So why does halfway give less than half?',
    move: 'A formula inside a formula.', steps: [
    { say: 'A volume knob set halfway is a divider with two equal halves.', math: '500 × 5 ÷ (5 + 5) = 250 ← divider', show: '1.0' },
    { say: 'Plug something in and it sits beside the bottom half. Two paths, so the bottom gets smaller.', math: '5 × 11 ÷ (5 + 11) = 3.44 kΩ ← parallel', show: '1.1' },
    { say: 'Same divider, smaller bottom.', math: '500 × 3.44 ÷ (5 + 3.44) = 203.7', show: '1.1' }],
    aha: 'The knob hasn’t moved. Plugging something in shrank the bottom half, so it gets a smaller share.',
    key: 'W voltage at the wiper, Vin signal in' },

  gain: {
    past: {
      year: 1927,
      when: "1927",
      who: "Harold Black",
      did: "Every amplifier in a long phone line added its own distortion. On the ferry to work, Black had the idea of feeding some of the output back to the input. He sketched it on his New York Times.",
      saw: "Give away some of the gain and the amplifier corrects itself. Later tests showed many of them could be chained across a simulated continent.",
      link: ["Harold Black", "https://en.wikipedia.org/wiki/Harold_Stephen_Black"] },
    so: 'A divider can only ever make a signal smaller.',
    but: 'A speaker needs it bigger. An amplifier can do that, but how does it know when to stop?',
    move: 'Flip a fraction to work backwards.', steps: [
    { say: 'Two resistors send a slice of the output back to the amplifier. 10 parts out of 30, so a third.', math: '30 × 10 ÷ (20 + 10) = 10 ← divider', show: '1.0' },
    { say: 'The input is 15. The slice is only 10, too small, so the amplifier pushes its output up.', math: '15 − 10 = 5 short', show: '1.0' },
    { say: 'Too far. A third of 60 is 20, too big, so it backs off.', math: '60 ÷ 3 = 20', show: '1.1' },
    { say: 'It settles where the slice matches the input.', math: '45 ÷ 3 = 15', show: '1.2' },
    { say: 'A third of the output equals the input. So flip it.', math: 'output = 3 × input · 3 × 15 = 45', show: '1.2' }],
    aha: 'It only ever sees a third of its own output. To make that third match, the whole has to be three times bigger.',
    key: 'R₁ from output to the − input, R₂ from there to 0 V' }
};
