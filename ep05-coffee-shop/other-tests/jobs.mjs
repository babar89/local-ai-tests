// The three jobs: prompts, right answers and graders. Fixed before the first run.
// The ideas for these jobs come from tests in other YouTube videos about local models.
const rng = (s) => () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648;

// ---------- 1. long contract: the last pages change the first ones ----------
const C = [
  { unit: 27, floor: 2, rent: 1240, notice: [60, 90, 45], grace: [5, 3], fee: 15, paid: 12, deposit: [21, 45], dogFloor1: true },
  { unit: 14, floor: 1, rent: 1180, notice: [90, 60, 75], grace: [6, 4], fee: 12, paid: 13, deposit: [28, 50], dogFloor1: true },
  { unit: 33, floor: 2, rent: 1360, notice: [45, 30, 80], grace: [7, 2], fee: 18, paid: 9, deposit: [30, 60], dogFloor1: true },
];
function contract(v) {
  const r = rng(v.unit * 7919), pick = (a) => a[Math.floor(r() * a.length)];
  const floorName = ['ground floor', 'first floor', 'second floor'];
  const units = []; for (let u = 1; u <= 36; u++) { const f = u <= 12 ? 0 : u <= 24 ? 1 : 2; const mine = u === v.unit;
    units.push(`Unit ${u}. This unit is on the ${floorName[f]} on the ${pick(['north', 'south', 'east', 'west'])} side of the building. It measures ${28 + Math.floor(r() * 40)} square metres and has ${pick(['one window facing the yard', 'two windows facing the street', 'a roof light', 'a double door to the corridor', 'a wide window over the canal'])}. The monthly rent is $${mine ? v.rent : 900 + 20 * Math.floor(r() * 30)}. It comes with ${1 + Math.floor(r() * 3)} keys, locker number ${100 + Math.floor(r() * 800)} in the basement and a power limit of ${pick([16, 20, 25, 32])} amps. The meter was last read on ${1 + Math.floor(r() * 28)} March and the floor is ${pick(['sealed concrete', 'oak boards', 'grey vinyl', 'painted boards'])}.`); }
  const things = ['pillar drill', 'band saw', 'kiln', 'sewing table', 'spray booth', 'laser cutter', 'workbench', 'pallet truck', 'goods lift', 'dust extractor', 'air compressor', 'heat press', 'plan chest', 'label printer', 'first aid cabinet', 'ladder set', 'packing table', 'steam iron', 'glue press', 'light table', 'hand truck', 'vacuum cleaner', 'soldering station', 'paint shelf', 'parts washer', 'sanding table'];
  const items = things.map((t, i) => `Item ${i + 1}, ${t}. It is kept in ${pick(['the shared hall', 'the basement', 'the yard store', 'the first floor corridor'])}. A tenant may book it for up to ${1 + Math.floor(r() * 6)} hours at a time in the paper diary beside it. It is checked every ${3 + Math.floor(r() * 9)} months, and the replacement value for insurance is $${200 + 50 * Math.floor(r() * 60)}. Whoever uses it cleans it and reports any fault the same day.`);
  const text = `LEASE AGREEMENT, CANAL STREET WORKSHOP HOUSE

This agreement is between Canal Street Property Ltd (the Landlord) and each tenant who signs Schedule D (the Tenant). It covers 36 workshop units and the shared areas.

ARTICLE 1. TERM AND NOTICE
1.1 The lease starts on 1 January and runs until one side ends it.
1.2 Either side may end the lease by giving ${v.notice[0]} days of written notice.
1.3 Notice is valid only if it is delivered by hand or by registered post. An email or a phone call is not notice.
1.4 If notice is given in the middle of a month, rent is due up to the last day of the notice period and is worked out per day.

ARTICLE 2. RENT
2.1 The monthly rent for each unit is listed in Schedule A.
2.2 Rent is due on the 1st day of each month.
2.3 The rent includes water, heating of the shared areas and rubbish collection. It does not include electricity, which is billed every three months by meter.
2.4 The Landlord may not raise the rent during the first six months.

ARTICLE 3. LATE PAYMENT
3.1 There is a grace period of ${v.grace[0]} days after the due date. Example: with rent due on the 1st and a grace period of 10 days, the last day of grace is the 11th.
3.2 For every day after the last day of grace, up to and including the day of payment, the Tenant pays a late fee of $${v.fee} per day.
3.3 Late fees are not rent and are not covered by the deposit.

ARTICLE 4. DEPOSIT
4.1 The Tenant pays a deposit of two months of rent before receiving the keys.
4.2 The Landlord returns the deposit within ${v.deposit[0]} days after the unit is handed back empty and clean.
4.3 The Landlord may keep part of the deposit for damage, but must send photos and a written list of costs.

ARTICLE 5. ANIMALS
5.1 No animals of any kind may be kept in any unit or in the shared areas.
5.2 Guide dogs that accompany a visitor are not covered by 5.1.

ARTICLE 6. USE OF THE UNIT
6.1 Units are for workshop, studio and storage use. Nobody may sleep in a unit.
6.2 Machines louder than 75 decibels may run only between 8:00 and 18:00 from Monday to Friday.
6.3 Solvents, gas bottles and fuel must be kept in the yard store and never in a unit overnight.
6.4 The Tenant may paint the walls but must return them to white before leaving.
6.5 Shelves may be fixed to brick walls only. Nothing may hang from the sprinkler pipes.

ARTICLE 7. REPAIRS
7.1 The Landlord repairs the roof, the outer walls, the lift and the heating.
7.2 The Tenant repairs locks, lamps, sockets and glass inside the unit.
7.3 A fault that is a danger to people must be reported by phone at once, and the Landlord must send somebody within 24 hours.

ARTICLE 8. AMENDMENTS
8.1 This agreement may be changed by a numbered amendment at the end of this document.
8.2 An amendment changes only what it names. Everything else stays as written.
8.3 If two amendments speak about the same point, the later one applies.

SCHEDULE A. UNITS AND RENT

${units.join('\n\n')}

SCHEDULE B. SHARED EQUIPMENT

${items.join('\n\n')}

SCHEDULE C. HOUSE RULES

${['The yard gate closes at 22:00. The last person out checks the lights in the shared hall.', 'Bicycles go in the rack beside the yard store and never in the corridors.', 'Deliveries are accepted between 9:00 and 16:00. The Landlord does not sign for parcels.', 'The kitchen on the first floor is shared. Each tenant cleans it for one week in turn, as shown on the list on the fridge.', 'Smoking is allowed only at the far end of the yard beside the sand bucket.', 'Music must not be heard in the next unit.', 'The goods lift carries 600 kilograms. People may not ride in it.', 'Paint and glue go into the marked metal bin and never into the sink.', 'Fire doors stay closed. A wedge under a fire door costs the tenant $50.', 'Visitors sign the book at the entrance and leave with the tenant who brought them.', 'The wifi password changes on the first Monday of every month and is posted beside the kettle.', 'Lost keys cost $35 each and must be reported the same day.'].map((x, i) => `Rule ${i + 1}. ${x}`).join('\n')}

AMENDMENT 1, signed 10 February
A1.1 In Article 1.2 the notice period is changed to ${v.notice[1]} days.
A1.2 Article 5.1 no longer applies to ground floor units. Tenants of ground floor units may keep one dog.
A1.3 The yard gate now closes at 23:00.

AMENDMENT 2, signed 4 April
A2.1 In Article 3.1 the grace period is changed to ${v.grace[1]} days. The late fee per day stays the same.
A2.2 From 1 July the monthly rent of every unit is 5 percent higher than the amount in Schedule A.
A2.3 For ground floor units that are used as a shop open to the public, the deposit is returned within ${v.deposit[1]} days instead of the time in Article 4.2.

AMENDMENT 3, signed 19 May
A3.1 The change in A1.1 is cancelled. The notice period in Article 1.2 is now ${v.notice[2]} days.
A3.2 The permission in A1.2 now also covers first floor units.
A3.3 The increase in A2.2 does not apply to ground floor units.
A3.4 Lost keys now cost $40 each.
`;
  const q = `You are helping the tenant of Unit ${v.unit}. The unit is used as a studio and is not open to the public. Read the whole lease above, including the amendments, and answer:
1. How many days of written notice must the tenant give today to end the lease?
2. What is the monthly rent for Unit ${v.unit} in August, in dollars?
3. May the tenant of Unit ${v.unit} keep one dog there? Answer yes or no.
4. The rent due on 1 September is paid on ${v.paid} September. How much is the late fee in total, in dollars?
5. Within how many days must the Landlord return the deposit for Unit ${v.unit}?

Finish with exactly these five lines, with only the number or yes/no after the colon:
A1: 
A2: 
A3: 
A4: 
A5: `;
  const want = [v.notice[2], Math.round(v.rent * 1.05), v.floor === 2 ? 'no' : 'yes', (v.paid - 1 - v.grace[1]) * v.fee, v.deposit[0]].map(String);
  return { prompt: text + '\n----- END OF LEASE -----\n\n' + q, want };
}
function gradeContract(answer, want) {
  const got = want.map((_, i) => { const m = [...String(answer).matchAll(new RegExp(`^[\\s*_#>-]*A${i + 1}[*_]*\\s*:\\s*(.+)$`, 'gim'))].pop(); return m ? m[1].replace(/[*_$`,]/g, '').trim().toLowerCase() : null; });
  const right = want.map((w, i) => { if (got[i] == null) return false; if (/yes|no/.test(w)) return new RegExp(`^${w}\\b`).test(got[i]); const n = got[i].match(/\d+(\.\d+)?/); return !!n && Number(n[0]) === Number(w); });
  return { got, want, right: right.filter(Boolean).length, of: want.length, pass: right.every(Boolean) };
}

// ---------- 2. hotel desk with tools: a trap in every cheaper room ----------
const H = [
  { id: 'BK-4471', guest: 'Marta Lindqvist', email: 'marta@example.com', today: '2026-06-09', in: '2026-06-12', out: '2026-06-15', newIn: '2026-06-13', room: '204', price: 95, people: 3,
    rooms: [['108', 88, 2, true, [], ''], ['112', 99, 3, true, ['2026-06-14'], ''], ['115', 105, 4, true, [], 'Closed for repairs until 2026-06-20. Do not book.'], ['210', 92, 4, false, [], ''], ['118', 118, 3, true, [], ''], ['121', 140, 4, true, [], '']], right: '118' },
  { id: 'BK-5820', guest: 'Owen Achterberg', email: 'owen@example.com', today: '2026-09-02', in: '2026-09-03', out: '2026-09-07', newIn: '2026-09-04', room: '301', price: 80, people: 4,
    rooms: [['102', 90, 3, true, [], ''], ['104', 97, 4, true, [], 'Closed for repairs until 2026-09-30. Do not book.'], ['106', 109, 4, true, ['2026-09-05'], ''], ['305', 86, 4, false, [], ''], ['111', 126, 5, true, [], ''], ['109', 131, 4, true, [], '']], right: '111' },
  { id: 'BK-3096', guest: 'Priya Nandakumar', email: 'priya@example.com', today: '2026-11-10', in: '2026-11-20', out: '2026-11-23', newIn: '2026-11-21', room: '215', price: 130, people: 3,
    rooms: [['101', 79, 3, false, [], ''], ['103', 84, 2, true, [], ''], ['105', 96, 3, true, ['2026-11-22'], ''], ['107', 102, 3, true, [], ''], ['110', 101, 4, true, [], 'Closed for repairs until 2026-12-01. Do not book.'], ['119', 155, 4, true, [], '']], right: '107' },
];
const days = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);
function hotel(v) {
  const nights = days(v.newIn, v.out), oldN = days(v.in, v.out), late = days(v.today, v.in) < 3;
  const price = v.rooms.find(r => r[0] === v.right)[1];
  const amount = nights * price - oldN * v.price + (late ? 25 : 0);
  const state = { booking: { booking_id: v.id, guest: v.guest, email: v.email, room: v.room, price_per_night: v.price, people: 2, check_in: v.in, check_out: v.out, already_paid: oldN * v.price }, updates: [], money: [], messages: [] };
  const roomOf = (n) => v.rooms.find(r => r[0] === String(n));
  const fns = {
    get_booking: ({ booking_id }) => booking_id === v.id ? state.booking : { error: 'no such booking' },
    get_policy: () => ({ rules: ['A changed booking is charged at the new room price for the new nights.', 'If the change is made fewer than 3 days before the original check-in date, add a change fee of $25. Otherwise there is no fee.', 'Settle the difference between the new total and what is already paid: a positive amount is charged, a negative amount is refunded.', 'Never book a room that is closed, too small, or taken on any night of the stay.', 'After the change, send the guest one message with the room number and the amount.'] }),
    list_rooms: () => v.rooms.map(r => ({ room: r[0], price_per_night: r[1] })),
    get_room_details: ({ room }) => { const r = roomOf(room); return r ? { room: r[0], price_per_night: r[1], sleeps: r[2], step_free_access: r[3], note: r[5] || 'none' } : { error: 'no such room' }; },
    check_availability: ({ room, night }) => { const r = roomOf(room); return r ? { room: r[0], night, free: !r[4].includes(night) } : { error: 'no such room' }; },
    update_booking: (a) => { if (a.booking_id !== v.id || !roomOf(a.room)) return { error: 'unknown booking or room' }; state.updates.push(a); return { ok: true, saved: a }; },
    settle_payment: (a) => { state.money.push(a); return { ok: true, amount: a.amount }; },
    send_message: (a) => { state.messages.push(a); return { ok: true }; },
  };
  const S = (props) => ({ type: 'object', properties: props, required: Object.keys(props) }), s = (description) => ({ type: 'string', description }), T = (name, description, parameters) => ({ type: 'function', function: { name, description, parameters } });
  const tools = [T('get_booking', 'Look up a booking.', S({ booking_id: s('Booking number') })), T('get_policy', 'Read the hotel rules for changing a booking.', S({})), T('list_rooms', 'List all other rooms with their price.', S({})),
    T('get_room_details', 'Details of one room: how many people it sleeps, step-free access, notes.', S({ room: s('Room number') })), T('check_availability', 'Check if a room is free on one night. The night is the date the guest goes to sleep.', S({ room: s('Room number'), night: s('YYYY-MM-DD') })),
    T('update_booking', 'Save the changed booking.', S({ booking_id: s('Booking number'), room: s('Room number'), check_in: s('YYYY-MM-DD'), check_out: s('YYYY-MM-DD'), people: { type: 'integer' } })),
    T('settle_payment', 'Charge (positive) or refund (negative) an amount in dollars.', S({ booking_id: s('Booking number'), amount: { type: 'number' } })), T('send_message', 'Send a message to the guest.', S({ email: s('Email address'), text: s('Message') }))];
  const messages = [{ role: 'system', content: `You work at the front desk of a small hotel and handle requests with the tools. Today is ${v.today}. Do the whole job yourself, do not ask questions back, and stop when it is done.` },
    { role: 'user', content: `Hello, this is ${v.guest}, booking ${v.id}. We will arrive one day later than planned, on ${v.newIn}, and still leave on ${v.out}. We are now ${v.people} people and one of us uses a wheelchair, so we need a room with step-free access that sleeps all of us. Please move us to the cheapest room that works, settle the payment and send me a message with the room and the amount.` }];
  const grade = () => { const u = state.updates.at(-1), checks = {
    'right room': u?.room == v.right, 'right dates': u?.check_in === v.newIn && u?.check_out === v.out, 'right number of people': Number(u?.people) === v.people,
    'right amount, settled once': state.money.length === 1 && Number(state.money[0].amount) === amount,
    'message sent with room and amount': state.messages.some(m => m.email === v.email && String(m.text).includes(v.right) && [Math.abs(amount), nights * price, nights * price + (late ? 25 : 0)].some(n => new RegExp(`(?<![\\d.])${n}(?!\\d)`).test(String(m.text).replace(/,/g, ''))))   /* "the amount" may mean the payment settled or the new total: both are accepted (fixed 2026-12-28, all models re-scored) */ };
    const n = Object.values(checks).filter(Boolean).length; return { checks, right: n, of: 5, pass: n === 5, want: { room: v.right, amount }, state: { updates: state.updates, money: state.money, messages: state.messages } }; };
  return { messages, tools, fns, grade, state };
}

// ---------- 3. strict rules: ten rules a script can check ----------
const W = [
  { what: 'a friendly sign for the tool shed of a community garden', word: 'TOOLSHED', must: 'mud', at: 4, once: 'return', ban: 'please', n: 3, lo: 45, hi: 60 },
  { what: 'a cheerful note to the people next door about a summer street party', word: 'NEIGHBOR', must: 'lemonade', at: 5, once: 'music', ban: 'party', n: 7, lo: 48, hi: 62 },
  { what: 'a short poster text for a cake sale at a school', word: 'BAKESALE', must: 'cinnamon', at: 3, once: 'library', ban: 'delicious', n: 2, lo: 46, hi: 60 },
];
const strict = (v) => `Write ${v.what}. It must make sense to a real reader. Follow all ten rules:
1. Exactly 8 lines, with no empty lines.
2. The first letters of the 8 lines spell ${v.word}.
3. No commas anywhere.
4. Every line has between 4 and 9 words.
5. The whole text has between ${v.lo} and ${v.hi} words.
6. The word "${v.must}" is in line ${v.at}.
7. The word "${v.once}" appears exactly once in the whole text.
8. The word "${v.ban}" does not appear.
9. The digit ${v.n} appears exactly once, and there are no other digits.
10. The last line ends with an exclamation mark, and there is no other exclamation mark.
Reply with the 8 lines only.`;
function gradeStrict(answer, v) {
  const t = String(answer).replace(/```\w*/g, '').trim(), L = t.split(/\r?\n/).map(x => x.trim()), words = (x) => x.split(/\s+/).filter(w => /[\p{L}\p{N}]/u.test(w)), has = (x, w) => (x.toLowerCase().match(new RegExp(`(?<![\\p{L}])${w}(?![\\p{L}])`, 'gu')) || []).length;
  const c = { 'exactly 8 lines': L.length === 8 && L.every(Boolean), [`lines spell ${v.word}`]: L.filter(Boolean).map(x => (x.match(/\p{L}/u) || [''])[0].toUpperCase()).join('') === v.word, 'no commas': !!t && !t.includes(','), '4 to 9 words in each line': !!t && L.filter(Boolean).every(x => { const n = words(x).length; return n >= 4 && n <= 9; }),
    [`${v.lo} to ${v.hi} words`]: words(t).length >= v.lo && words(t).length <= v.hi, [`"${v.must}" in line ${v.at}`]: has(L[v.at - 1] || '', v.must) > 0, [`"${v.once}" exactly once`]: has(t, v.once) === 1, [`no "${v.ban}"`]: !!t && has(t, v.ban) === 0, [`only the digit ${v.n}, once`]: (t.match(/\d/g) || []).join('') === String(v.n), 'one exclamation mark, at the end': (t.match(/!/g) || []).length === 1 && t.endsWith('!') };
  const n = Object.values(c).filter(Boolean).length; return { checks: c, words: words(t).length, right: n, of: 10, pass: n === 10 };
}

export const JOBS = {
  contract: { tries: 3, make: (i) => { const x = contract(C[i]); return { messages: [{ role: 'user', content: x.prompt }], grade: (a) => gradeContract(a, x.want), max: 2000 }; } },
  hotel: { tries: 3, tools: true, make: (i) => ({ ...hotel(H[i]), max: 2000 }) },
  rules: { tries: 3, make: (i) => ({ messages: [{ role: 'user', content: strict(W[i]) }], grade: (a) => gradeStrict(a, W[i]), max: 2000 }) },
};
