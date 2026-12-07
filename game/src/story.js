// story.js — the tale, the puzzle chain and every line of dialogue.
// The Clockwork Conservatory: Wren, apprentice keeper, must wake the dawn
// bloom before the glass moon sets. Pell the brass gardener remembers
// everything Wren does and comments on it. The chain is causal, not
// combine-everything: crank -> pump -> water -> fern -> seed -> bloom.

export const ITEMS = {
  lens:  { name: 'Pocket lens',   blurb: 'For reading small print and smaller secrets.' },
  can:   { name: 'Watering can',  blurb: 'Empty, and faintly apologetic about it.' },
  fullCan:{ name: 'Full watering can', blurb: 'Rainwater, caught indoors. The conservatory is showing off.' },
  crank: { name: 'Brass crank',   blurb: 'Heavy, warm, and exactly pump-shaped at one end.' },
  pod:   { name: 'Moonseed pod',  blurb: 'It ticks softly, like a heart deciding something.' },
};

export const HOTSPOTS = [
  { id: 'satchel', x: 96,  y: 428, w: 128, h: 96,  standX: 205, mark: [160, 406], label: () => 'Tool satchel' },
  { id: 'pell',    x: 300, y: 300, w: 110, h: 210, standX: 438, mark: [355, 288], label: () => 'Pell, brass gardener' },
  { id: 'pump',    x: 512, y: 330, w: 128, h: 190, standX: 500, mark: [576, 318], label: (s) => s.pumpPrimed ? 'Rain pump (flowing)' : 'Rain pump' },
  { id: 'fern',    x: 700, y: 356, w: 170, h: 168, standX: 712, mark: [785, 360], label: (s) => s.fernOpen && !s.gotPod ? 'Moonseed pod' : 'Humming fern' },
  { id: 'sundial', x: 872, y: 452, w: 92,  h: 84,  standX: 888, mark: [918, 438], label: () => 'Glass sundial' },
  { id: 'bloom',   x: 972, y: 268, w: 236, h: 262, standX: 968, mark: [1090, 262], label: (s) => s.bloomed ? 'The dawn bloom' : 'Sleeping dawn bloom' },
  { id: 'gate',    x: 596, y: 128, w: 120, h: 190, standX: 656, mark: [612, 146], label: () => 'Moon gate' },
];

export function freshState() {
  return {
    inventory: ['lens', 'can'],
    gotCrank: false, pumpPrimed: false, canFull: false,
    fernOpen: false, gotPod: false, planted: false, bloomed: false,
    metPell: false, readSundial: false, talks: 0, refusals: 0, moves: 0,
  };
}

export function objectiveFor(s) {
  if (s.bloomed) return 'The dawn bloom is awake. Morning, kept.';
  if (s.planted) return 'Wind the bloom mechanism with the brass crank.';
  if (s.gotPod) return 'Plant the moonseed pod in the dawn bloom bed.';
  if (s.fernOpen) return 'Take the moonseed pod from the humming fern.';
  if (s.canFull) return 'Water the humming fern.';
  if (s.pumpPrimed) return 'Fill the watering can at the rain pump.';
  if (s.gotCrank) return 'Fit the brass crank to the rain pump.';
  return 'Wake the dawn bloom before the glass moon sets.';
}

export function hintFor(s) {
  if (s.bloomed) return 'You did it. Pell is already composing the incident report.';
  if (s.planted) return 'The crank fits the bloom mechanism too. Machines here share politely.';
  if (s.gotPod) return 'The empty bed under the glass dome is waiting for that pod.';
  if (s.fernOpen) return 'The fern is holding the pod out for you. Take it.';
  if (s.canFull) return 'Ferns hum when thirsty. This one is practically a kettle.';
  if (s.pumpPrimed) return 'Select the watering can, then click the flowing pump.';
  if (s.gotCrank) return 'Select the brass crank, then click the rain pump.';
  return 'Pell knows this place. Talk to him — and check the tool satchel.';
}

const say = (speaker, text) => ({ speaker, text });
const result = (lines, sound = null, extra = {}) => ({ lines, sound, ...extra });

function refuse(s, text) {
  s.refusals++;
  return result([say('Wren', text)], 'refusal');
}

// Pell's memory: his lines track the furthest thing Wren has achieved.
function talkToPell(s) {
  s.talks++;
  if (!s.metPell) {
    s.metPell = true;
    return result([
      say('Pell', 'Keeper Wren. The dawn bloom has overslept, and the glass moon is setting.'),
      say('Wren', 'Then we wake it. What does a bloom need?'),
      say('Pell', 'A moonseed, rainwater, and someone stubborn. I have catalogued you under stubborn.'),
    ], 'blip');
  }
  if (s.bloomed) return result([say('Pell', 'Morning: delivered. I shall polish the sunrise and deny everything.')]);
  if (s.planted) return result([say('Pell', 'Seed planted. Now wind her gently — she startles at enthusiasm.')]);
  if (s.gotPod) return result([say('Pell', 'You carry the moonseed. The bed under the dome has been empty for a century. It noticed.')]);
  if (s.fernOpen) return result([say('Pell', 'The fern opened for you. It never opens for me. I have filed a grievance.')]);
  if (s.canFull) return result([say('Pell', 'Full can, humming fern. Even I can see where this is going, and I am mostly gears.')]);
  if (s.pumpPrimed) return result([say('Pell', 'The pump sings again. Fill your can before it remembers it is plumbing.')]);
  if (s.gotCrank) return result([say('Pell', 'That crank belongs to the rain pump. Mind the third turn; it bites.')]);
  if (s.talks === 2) return result([say('Pell', 'The satchel by the bench. Gardeners hide the useful things where apprentices trip over them.')]);
  return result([say('Pell', 'I remember everything, Keeper. Especially the satchel. Check the satchel.')]);
}

function lookAt(s, id) {
  switch (id) {
    case 'satchel': return result([say('Wren', s.gotCrank
      ? 'Twine, labels, and a biscuit of great antiquity.'
      : 'Twine, labels… and something brass and crank-shaped.')]);
    case 'pell': return result([say('Wren', 'Pell has gardened here for ninety years and gossiped for ninety-one.')]);
    case 'pump': return result([say('Wren', s.pumpPrimed
      ? 'Rainwater, falling upward into the pipes. Show-off.'
      : 'A rain pump with an empty socket. Something crank-shaped goes here.')]);
    case 'fern': return result([say('Wren', s.fernOpen
      ? 'Open like a green hand, holding out the moonseed pod.'
      : 'It hums in B-flat. Thirsty ferns hum; watered ferns share.')]);
    case 'sundial': {
      if (!s.readSundial) {
        s.readSundial = true;
        return result([
          say('Wren', 'Through the lens: “Crank wakes rain. Rain wakes fern. Fern gives seed. Seed, wound gently, wakes dawn.”'),
          say('Pell', 'The sundial only speaks in instructions. We get along famously.'),
        ], 'fernChime');
      }
      return result([say('Wren', 'Crank, rain, fern, seed, dawn. A recipe, if dawn were soup.')]);
    }
    case 'bloom': return result([say('Wren', s.bloomed
      ? 'It smells of warm honey and first light.'
      : s.planted
        ? 'The pod is tucked in. The winding socket waits beside it.'
        : 'A glass dome over an empty bed. The dawn bloom sleeps somewhere else: in a seed.')]);
    case 'gate': return result([say('Wren', 'Beyond the moon gate: night, doing its slow paperwork.')]);
    default: return result([say('Wren', 'Nothing answers.')]);
  }
}

// Using a chosen inventory object on a hotspot: the heart of the chain.
function useItemOn(s, item, id) {
  if (item === 'crank' && id === 'pump') {
    if (s.pumpPrimed) return result([say('Wren', 'Already flowing. Cranking more would be showing off.')]);
    s.pumpPrimed = true;
    return result([
      say('Wren', 'Crank in. One turn… two… mind the third—'),
      say('Pell', 'It bit the last apprentice. You are doing splendidly.'),
      say('Wren', 'Rain! Indoors! The pump is singing.'),
    ], 'water');
  }
  if (item === 'can' && id === 'pump') {
    if (!s.pumpPrimed) return refuse(s, 'Dry pump, empty can. One of us needs a crank first.');
    s.canFull = true;
    s.inventory = s.inventory.map((i) => (i === 'can' ? 'fullCan' : i));
    return result([say('Wren', 'Filled to the brim with indoor rain. The fern is going to love this.')], 'water');
  }
  if (item === 'fullCan' && id === 'fern') {
    if (s.fernOpen) return result([say('Wren', 'The fern is full. It is waving me off with three fronds.')]);
    s.fernOpen = true;
    s.canFull = false;
    s.inventory = s.inventory.map((i) => (i === 'fullCan' ? 'can' : i));
    return result([
      say('Wren', 'Drink up. …Oh. Oh, you were hiding something.'),
      say('Pell', 'A moonseed pod. The fern has guarded it longer than I have guarded the fern.'),
    ], 'fernChime');
  }
  if (item === 'pod' && id === 'bloom') {
    s.planted = true;
    s.inventory = s.inventory.filter((i) => i !== 'pod');
    return result([
      say('Wren', 'In you go. Sleep well; wake up famous.'),
      say('Pell', 'Now wind the mechanism. Gently. She is a dawn, not a doorbell.'),
    ], 'pickup');
  }
  if (item === 'crank' && id === 'bloom') {
    if (s.bloomed) return result([say('Wren', 'She is awake. No more winding; even dawns get dizzy.')]);
    if (!s.planted) return refuse(s, 'Winding an empty bed would just rehearse the morning.');
    s.bloomed = true;
    return result([
      say('Wren', 'One gentle turn…'),
      say('Pell', 'Keeper. Look. She remembers the sun.'),
      say('Wren', 'Morning, kept. We did that, Pell.'),
    ], 'bloom', { won: true });
  }
  if (item === 'lens' && id === 'sundial') return lookAt(s, 'sundial');
  if (item === 'lens') return result([say('Wren', 'Through the lens it is mostly… larger. And smugger.')]);
  if (item === 'fullCan') return refuse(s, 'That would water the wrong thing, and Pell keeps records.');
  return refuse(s, 'Those two have nothing to say to each other.');
}

// Plain click (or verb) on a hotspot, with no object selected.
export function interact(s, id, verb, selectedItem) {
  if (selectedItem) return useItemOn(s, selectedItem, id);
  if (verb === 'look') return lookAt(s, id);
  if (verb === 'talk') {
    if (id === 'pell') return talkToPell(s);
    if (id === 'fern') return result([say('Wren', 'Hello, fern.'), say('Pell', 'It hums back. That is fern for “water”.')]);
    return result([say('Wren', 'It declines to comment.')]);
  }
  switch (id) {
    case 'satchel': {
      if (s.gotCrank) return lookAt(s, id);
      s.gotCrank = true;
      s.inventory.push('crank');
      return result([
        say('Wren', 'A brass crank! Heavy, warm, and exactly pump-shaped at one end.'),
        say('Pell', 'Found it faster than the last apprentice. He is still looking.'),
      ], 'pickup');
    }
    case 'pell': return talkToPell(s);
    case 'pump': {
      if (!s.pumpPrimed) return refuse(s, 'The socket is empty. It wants a crank, not optimism.');
      if (!s.canFull && s.inventory.includes('can')) return useItemOn(s, 'can', 'pump');
      return lookAt(s, id);
    }
    case 'fern': {
      if (s.fernOpen && !s.gotPod) {
        s.gotPod = true;
        s.inventory.push('pod');
        return result([
          say('Wren', 'Got it. It ticks, like a heart deciding something.'),
          say('Pell', 'Plant it under the dome, Keeper. Dawn is punctual about nothing else.'),
        ], 'pickup');
      }
      if (s.canFull) return useItemOn(s, 'fullCan', 'fern');
      return lookAt(s, id);
    }
    case 'bloom': {
      if (s.planted && !s.bloomed) return useItemOn(s, 'crank', 'bloom');
      if (s.gotPod && !s.planted) return useItemOn(s, 'pod', 'bloom');
      return lookAt(s, id);
    }
    default: return lookAt(s, id);
  }
}

// Combining two carried objects: mostly character, one real discovery.
export function combineItems(s, a, b) {
  const pair = [a, b].sort().join('+');
  if (pair === 'lens+pod') {
    return result([say('Wren', 'Through the lens the pod is etched with a tiny sunrise. Someone labelled the dawn.')], 'fernChime');
  }
  if (pair === 'can+crank' || pair === 'crank+fullCan') {
    return refuse(s, 'A crank in a watering can. Pell would write that down.');
  }
  if (pair === 'crank+pod') return refuse(s, 'No. We do not wind seeds directly. Probably.');
  return refuse(s, 'They refuse to become a third, better thing.');
}

export function examineItem(item) {
  return result([say('Wren', ITEMS[item].blurb)]);
}
