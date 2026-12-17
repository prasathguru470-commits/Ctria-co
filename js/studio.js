/* Studio page: live opening hours, experience cards, booking form, FAQ */

const BOOKINGS_KEY = 'citra_bookings';
const OPEN_DAYS = [4, 5, 6, 0];                 // Thu, Fri, Sat, Sun (Date.getDay values)
const OPEN_HOUR = 10, CLOSE_HOUR = 18;
const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const EXPERIENCES = [
    { id: 'studio-visit', label: 'Studio visit', eyebrow: 'Drop in', price: 0, perGuest: false, note: 'Tea, a tour of the kiln room and first pick of seconds.', meta: 'Free · 45 min', fee: 'Free' },
    { id: 'pottery-for-two', label: 'Pottery for two', eyebrow: 'Most loved', price: 90, perGuest: false, note: 'Throw your own cups on the wheel. We glaze and post them to you.', meta: '$90 for two · 2 hrs', fee: '$90' },
    { id: 'styling-session', label: 'Styling session', eyebrow: 'One to one', price: 35, perGuest: true, note: "Bring photos of your room and we'll build a still life together.", meta: '$35 · 1 hr', fee: '$35' }
];

const FAQS = [
    ['Do I need to book a studio visit?', 'Walk-ins are always welcome, but booking means we will have tea ready and a seconds shelf set aside for you.'],
    ['What happens to the cups I make?', 'We glaze and fire them for you. They are ready for pick-up or posting in about three weeks.'],
    ['Can I bring children?', 'Yes. Children over 8 can join pottery sessions with an adult. Younger visitors are welcome to browse.'],
    ['How do I cancel or change a booking?', 'Cancel from the Your bookings list on this page, then make a new booking for a better day.'],
    ['Do you ship internationally?', 'Yes, we ship worldwide. Free shipping applies to orders over $80.']
];

const $ = (id) => document.getElementById(id);
const fmtHour = (h) => (h % 12 || 12) + (h < 12 ? 'am' : 'pm');
const parseDate = (str) => { const [y, m, d] = str.split('-').map(Number); return new Date(y, m - 1, d); };
const toIso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const prettyDate = (str) => parseDate(str).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
const getBookings = () => store.get(BOOKINGS_KEY, []);

/* ---------- Opening hours + live status ---------- */
function renderHours() {
    const now = new Date();
    const today = now.getDay();
    // List Monday -> Sunday
    const order = [1, 2, 3, 4, 5, 6, 0];
    $('hours-list').innerHTML = order.map((d) => {
        const open = OPEN_DAYS.includes(d);
        const isToday = d === today;
        return `<li class="flex justify-between py-1.5 border-b border-sand ${isToday ? 'text-citrus font-semibold' : 'text-ink/70'}">
      <span>${DAY_NAMES[d]} ${isToday ? '<span class="ml-1 text-[9px] tracking-widest uppercase bg-citrus-soft px-1.5 py-0.5">Today</span>' : ''}</span>
      <span>${open ? fmtHour(OPEN_HOUR) + ' – ' + fmtHour(CLOSE_HOUR) : 'Closed'}</span></li>`;
    }).join('');

    const hourNow = now.getHours() + now.getMinutes() / 60;
    const openNow = OPEN_DAYS.includes(today) && hourNow >= OPEN_HOUR && hourNow < CLOSE_HOUR;
    const badge = $('status-badge');
    if (openNow) {
        const closingSoon = CLOSE_HOUR - hourNow <= 1;
        badge.textContent = '● Open now';
        badge.className = 'text-[10px] tracking-widest uppercase px-2 py-1 rounded-full bg-green-100 text-green-700';
        $('status-sub').textContent = closingSoon ? 'Closing soon' : 'Closes at ' + fmtHour(CLOSE_HOUR);
    } else {
        badge.textContent = '● Closed';
        badge.className = 'text-[10px] tracking-widest uppercase px-2 py-1 rounded-full bg-citrus-soft text-citrus';
        // Find the next opening: later today, or the next open day
        let offset = OPEN_DAYS.includes(today) && hourNow < OPEN_HOUR ? 0 : 1;
        while (!OPEN_DAYS.includes((today + offset) % 7)) offset++;
        const label = offset === 0 ? 'today' : offset === 1 ? 'tomorrow' : DAY_NAMES[(today + offset) % 7];
        $('status-sub').textContent = `Opens ${label} at ${fmtHour(OPEN_HOUR)}`;
    }
}

/* ---------- Experience cards + select ---------- */
function renderExperiences() {
    $('experience-cards').innerHTML = EXPERIENCES.map((x, i) => `
    <button type="button" data-exp="${x.id}" class="text-left border p-5 transition hover:-translate-y-1 hover:shadow-md ${i === 1 ? 'border-citrus shadow-[0_8px_30px_rgba(247,132,43,.2)]' : 'border-sand'}">
      <p class="text-[10px] tracking-widest uppercase text-ink/50">${x.eyebrow}</p>
      <h3 class="font-serif uppercase text-citrus text-lg">${x.label}</h3>
      <p class="text-xs text-ink/60 mt-1">${x.note}</p>
      <p class="text-[11px] tracking-widest uppercase mt-3 font-semibold">${x.meta}</p>
    </button>`).join('');
    $('experience').innerHTML = '<option value="">Choose one...</option>' +
        EXPERIENCES.map((x) => `<option value="${x.id}">${x.label} (${x.fee})</option>`).join('');
}

function selectExperience(id) {
    $('experience').value = id;
    if (id === 'pottery-for-two') $('guests').value = 2;
    updateTotal();
    $('booking').scrollIntoView({ behavior: 'smooth' });
}

/* ---------- Live total ---------- */
function calcTotal() {
    const x = EXPERIENCES.find((e) => e.id === $('experience').value);
    if (!x) return 0;
    const guests = Math.max(1, parseInt($('guests').value, 10) || 1);
    return x.perGuest ? x.price * guests : x.price;
}
const updateTotal = () => { $('total').textContent = '$' + calcTotal(); };

/* ---------- Time slots (past slots disabled when today is chosen) ---------- */
function renderTimeSlots() {
    const select = $('time');
    const keep = select.value;
    const dateStr = $('date').value;
    const isToday = dateStr && dateStr === toIso(new Date());
    const nowHour = new Date().getHours();
    let html = '<option value="">Choose a time...</option>';
    for (let h = OPEN_HOUR; h < CLOSE_HOUR; h++) {
        const past = isToday && h <= nowHour;
        html += `<option value="${h}" ${past ? 'disabled' : ''}>${fmtHour(h)}${past ? ' (passed)' : ''}</option>`;
    }
    select.innerHTML = html;
    if (keep && !select.querySelector(`option[value="${keep}"]`).disabled) select.value = keep;
}

/* ---------- Validation ---------- */
function validate(data) {
    const errors = {};
    if (data.name.length < 2) errors.name = 'Name looks too short.';
    else if (!/^[A-Za-z][A-Za-z\s'.-]*$/.test(data.name)) errors.name = 'Use letters only in your name.';

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(data.email)) errors.email = "That email address doesn't look right.";

    if (data.phone) {
        const digits = data.phone.replace(/[\s+()-]/g, '');
        if (!/^\d{9,15}$/.test(digits)) errors.phone = 'Phone must be 9 to 15 digits.';
    }

    if (!data.experience) errors.experience = 'Please choose an experience.';

    const guests = Number(data.guests);
    if (!Number.isInteger(guests) || guests < 1 || guests > 6) errors.guests = 'Guests must be between 1 and 6.';
    else if (data.experience === 'pottery-for-two' && guests !== 2) errors.guests = 'Pottery sessions are for exactly 2 people.';

    if (!data.date) errors.date = 'Please choose a date.';
    else {
        const d = parseDate(data.date);
        const todayMidnight = new Date(); todayMidnight.setHours(0, 0, 0, 0);
        if (d < todayMidnight) errors.date = "That date has already passed.";
        else if (!OPEN_DAYS.includes(d.getDay())) errors.date = "We're closed on " + DAY_NAMES[d.getDay()] + 's — choose Thu to Sun.';
        else if (getBookings().some((b) => b.date === data.date)) errors.date = 'You already have a booking on this day.';
    }

    if (!data.time) errors.time = 'Please pick a time.';
    return errors;
}

function showErrors(errors) {
    document.querySelectorAll('[data-error]').forEach((p) => {
        const field = p.dataset.error;
        p.textContent = errors[field] || '';
        const input = $(field);
        input.classList.toggle('border-red-400', Boolean(errors[field]));
        input.classList.toggle('border-sand', !errors[field]);
    });
}

/* ---------- Bookings list ---------- */
function renderBookings() {
    const list = getBookings().sort((a, b) => a.date.localeCompare(b.date));
    $('booking-count').textContent = list.length;
    $('bookings-list').innerHTML = list.length
        ? list.map((b) => `
      <div class="bg-white border border-citrus p-3">
        <div class="flex justify-between"><span class="text-[10px] tracking-widest uppercase text-citrus">${b.experienceLabel}</span><span class="bg-citrus text-white text-[10px] px-1.5">$${b.total}</span></div>
        <p class="font-serif uppercase font-bold">${prettyDate(b.date)}</p>
        <p class="text-[11px] text-ink/60"></p>
        <button data-cancel="${b.id}" class="text-[10px] tracking-widest uppercase text-ink/60 mt-1">Cancel booking</button>
      </div>`).join('')
        : '<div class="bg-white border border-dashed border-sand p-6 text-center text-xs text-ink/60">No bookings yet.<br>Pick an experience to get started.</div>';
    // Fill the user-typed text safely (textContent, not innerHTML)
    $('bookings-list').querySelectorAll('p.text-ink\\/60').forEach((p, i) => {
        const b = list[i];
        p.textContent = `${fmtHour(Number(b.time))} · ${b.guests} guest${b.guests > 1 ? 's' : ''} · ${b.name}`;
    });
}

function handleSubmit(e) {
    e.preventDefault();
    const form = e.target;
    const data = {
        name: form.name.value.trim(), email: form.email.value.trim(), phone: form.phone.value.trim(),
        experience: form.experience.value, guests: form.guests.value, date: form.date.value,
        time: form.time.value, message: form.message.value.trim()
    };
    const errors = validate(data);
    showErrors(errors);
    if (Object.keys(errors).length) return showToast('Please fix the highlighted fields');

    const exp = EXPERIENCES.find((x) => x.id === data.experience);
    const bookings = getBookings();
    bookings.push({ id: Date.now(), ...data, guests: Number(data.guests), experienceLabel: exp.label, total: calcTotal() });
    store.set(BOOKINGS_KEY, bookings);
    showToast(`See you on ${prettyDate(data.date)}, ${data.name.split(' ')[0]}!`);
    form.reset();
    $('guests').value = 1;
    $('msg-count').textContent = '0 / 300';
    renderTimeSlots(); updateTotal(); renderBookings();
}

/* ---------- FAQ accordion ---------- */
function renderFaq() {
    $('faq-list').innerHTML = FAQS.map(([q, a], i) => `
    <div class="border-b border-sand">
      <button type="button" data-faq="${i}" aria-expanded="false" class="w-full flex justify-between items-center py-5 text-left">
        <span class="font-serif uppercase font-bold">${q}</span>
        <span class="faq-icon w-7 h-7 rounded-full border border-citrus text-citrus flex items-center justify-center">+</span>
      </button>
      <p class="faq-answer hidden pb-5 text-xs text-ink/70">${a}</p>
    </div>`).join('');
}

function setFaq(item, open) {
    item.querySelector('button').setAttribute('aria-expanded', open);
    item.querySelector('.faq-answer').classList.toggle('hidden', !open);
    item.querySelector('.faq-icon').textContent = open ? '×' : '+';
}

function updateToggleAllLabel() {
    const allOpen = [...document.querySelectorAll('#faq-list > div')].every((i) => !i.querySelector('.faq-answer').classList.contains('hidden'));
    $('faq-toggle-all').textContent = allOpen ? 'Close all' : 'Open all';
}

/* ---------- Setup ---------- */
document.addEventListener('DOMContentLoaded', () => {
    Art.mount();
    renderHours();
    setInterval(renderHours, 60000);          // keep the Open/Closed badge live
    renderExperiences(); renderTimeSlots(); renderBookings(); renderFaq(); updateTotal();
    $('date').min = toIso(new Date());

    $('experience-cards').addEventListener('click', (e) => {
        const card = e.target.closest('[data-exp]');
        if (card) selectExperience(card.dataset.exp);
    });
    $('experience').addEventListener('change', () => {
        if ($('experience').value === 'pottery-for-two') $('guests').value = 2;
        updateTotal();
    });
    $('guests').addEventListener('input', updateTotal);
    $('date').addEventListener('change', renderTimeSlots);
    $('message').addEventListener('input', (e) => { $('msg-count').textContent = e.target.value.length + ' / 300'; });
    $('booking-form').addEventListener('submit', handleSubmit);

    $('bookings-list').addEventListener('click', (e) => {
        const btn = e.target.closest('[data-cancel]');
        if (!btn) return;
        store.set(BOOKINGS_KEY, getBookings().filter((b) => String(b.id) !== btn.dataset.cancel));
        renderBookings();
        showToast('Booking cancelled');
    });

    // FAQ: one open at a time
    $('faq-list').addEventListener('click', (e) => {
        const btn = e.target.closest('[data-faq]');
        if (!btn) return;
        const item = btn.parentElement;
        const wasOpen = btn.getAttribute('aria-expanded') === 'true';
        document.querySelectorAll('#faq-list > div').forEach((i) => setFaq(i, false));
        setFaq(item, !wasOpen);
        updateToggleAllLabel();
    });
    // Open all / Close all
    $('faq-toggle-all').addEventListener('click', () => {
        const open = $('faq-toggle-all').textContent === 'Open all';
        document.querySelectorAll('#faq-list > div').forEach((i) => setFaq(i, open));
        updateToggleAllLabel();
    });
});