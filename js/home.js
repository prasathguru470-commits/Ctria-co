/* Home page interactions: greeting, finish picker, counters, sliders,
   swatches, journal toggle, newsletter validation, scroll reveal */

const $ = (id) => document.getElementById(id);
const NEWSLETTER_KEY = 'citra_newsletter';

/* ---------- 1. Time-of-day greeting ---------- */
function setGreeting() {
    const h = new Date().getHours();
    const word = h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
    $('greeting').textContent = `${word} · Autumn edit ${new Date().getFullYear()}`;
}

/* ---------- 2. Finish picker (colour dots) ---------- */
const FINISHES = [
    { name: 'Peach clay', color: '#F4B99A' },
    { name: 'Citrus glaze', color: '#F7842B' },
    { name: 'Mineral white', color: '#E9E4DD' }
];
function initFinishPicker() {
    const dots = $('finish-dots');
    const select = (i) => {
        dots.querySelectorAll('button').forEach((b, n) => b.classList.toggle('selected', n === i));
        $('finish-label').textContent = `${FINISHES[i].name} · ${FINISHES.length} finishes`;
        $('hero').style.setProperty('--finish', FINISHES[i].color); // recolours the peach vases
    };
    FINISHES.forEach((f, i) => {
        const b = document.createElement('button');
        b.className = 'swatch-ring w-4 h-4 rounded-full';
        b.style.background = f.color;
        b.setAttribute('aria-label', 'Finish: ' + f.name);
        b.addEventListener('click', () => select(i));
        dots.append(b);
    });
    select(0);
}

/* ---------- 3. Animated counters (start when scrolled into view) ---------- */
function initCounters() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const el = entry.target;
            const target = Number(el.dataset.count);
            const start = performance.now();
            const step = (now) => {
                const t = Math.min((now - start) / 1500, 1);
                el.textContent = Math.round(target * t);
                if (t < 1) requestAnimationFrame(step);
            };
            requestAnimationFrame(step);
            observer.unobserve(el);
        });
    }, { threshold: 0.5 });
    document.querySelectorAll('[data-count]').forEach((el) => observer.observe(el));
}

/* ---------- 4. Generic slider helper (index, next, prev, dots, autoplay) ---------- */
function createSlider({ length, onChange, dotsEl, autoplayMs, hoverEl, dotClass }) {
    let index = 0, timer = null;
    const dotButtons = [];
    const go = (i) => {
        index = (i + length) % length;
        onChange(index);
        dotButtons.forEach((d, n) => {
            d.classList.toggle('opacity-100', n === index);
            d.classList.toggle('opacity-40', n !== index);
        });
    };
    if (dotsEl) {
        for (let i = 0; i < length; i++) {
            const d = document.createElement('button');
            d.className = dotClass || 'w-5 h-[3px] bg-current opacity-40';
            d.setAttribute('aria-label', 'Go to slide ' + (i + 1));
            d.addEventListener('click', () => go(i));
            dotsEl.append(d); dotButtons.push(d);
        }
    }
    const stop = () => clearInterval(timer);
    const start = () => { if (autoplayMs) { stop(); timer = setInterval(() => go(index + 1), autoplayMs); } };
    if (hoverEl) { hoverEl.addEventListener('mouseenter', stop); hoverEl.addEventListener('mouseleave', start); }
    go(0); start();
    return { next: () => go(index + 1), prev: () => go(index - 1) };
}

/* Testimonials */
const TESTIMONIALS = [
    { text: 'Beautifully wrapped, and the dried orange peel in the box smelled amazing. A gift that felt like a hug.', author: 'Nimal P., Galle' },
    { text: 'The Chalk Moon vase is even lovelier in person. It has become the centre of our dining table.', author: 'Amara L., Colombo' },
    { text: 'We booked pottery for two on a Saturday and left with the best date-night story. Thank you!', author: 'Ravi & Sana, Kandy' }
];
function initTestimonials() {
    const slider = createSlider({
        length: TESTIMONIALS.length, dotsEl: $('quote-dots'), autoplayMs: 4500, hoverEl: $('testimonials'),
        onChange: (i) => {
            $('quote-text').textContent = '“' + TESTIMONIALS[i].text + '”';
            $('quote-author').textContent = '— ' + TESTIMONIALS[i].author;
        }
    });
    $('quote-next').addEventListener('click', slider.next);
    $('quote-prev').addEventListener('click', slider.prev);
}

/* Collections (each links to the shop filtered by category) */
const COLLECTIONS = [
    { title: 'Small rituals', text: 'Tableware, candles and trinket dishes for slow mornings.', items: ['Cup', 'Dish', 'Candle'], minis: ['cup', 'dish', 'candle'], cat: 'tableware' },
    { title: 'Quiet botanicals', text: 'Dried stems and garlands that last all year.', items: ['Pampas', 'Olive', 'Garland'], minis: ['stem', 'stem', 'slice'], cat: 'botanicals' },
    { title: 'Glow & scent', text: 'Hand-poured candles in warm citrus notes.', items: ['Amber', 'Neroli', 'Peel'], minis: ['candle', 'tin', 'slice'], cat: 'candles' }
];
function initCollections() {
    const dots = $('col-dots');
    createSlider({
        length: COLLECTIONS.length, dotsEl: dots, dotClass: 'w-1.5 h-1.5 rounded-full bg-current opacity-40',
        onChange: (i) => {
            const c = COLLECTIONS[i];
            $('col-title').textContent = c.title;
            $('col-text').textContent = c.text;
            $('col-link').href = 'shop.html?cat=' + c.cat;
            $('col-items').innerHTML = c.items.map((t, k) => `<span class="flex flex-col items-center gap-1"><span class="block w-9 h-9">${Art.mini(c.minis[k])}</span>${t}</span>`).join('');
        }
    });
    dots.classList.add('text-citrus'); // dots use currentColor
}

/* Fresh picks – cycle through orange varieties */
const ORANGES = [
    { name: 'Valencia', size: 'Medium · 7cm', px: 112, color: '#FF8A1F' },
    { name: 'Blood orange', size: 'Small · 6cm', px: 96, color: '#C9431B' },
    { name: 'Mandarin', size: 'Small · 5cm', px: 80, color: '#FFA94D' },
    { name: 'Navel', size: 'Large · 9cm', px: 136, color: '#F7842B' }
];
function initFreshPicks() {
    const slider = createSlider({
        length: ORANGES.length,
        onChange: (i) => {
            const o = ORANGES[i];
            $('fruit-name').textContent = o.name;
            $('fruit-size').textContent = o.size;
            Object.assign($('fruit').style, { width: o.px * 1.3 + 'px', height: o.px * 1.4 + 'px' });
            $('fruit').innerHTML = Art.orangeBig(o.color);
        }
    });
    $('fruit-next').addEventListener('click', slider.next);
    $('fruit-prev').addEventListener('click', slider.prev);
}

/* ---------- 5. Studio pick swatches ---------- */
const PICK_FINISHES = [
    { name: 'Amber', color: '#D9A173' }, { name: 'Peach', color: '#F4B99A' },
    { name: 'Mist', color: '#DDE3E8' }, { name: 'Stone', color: '#D8D0C6' }, { name: 'Citrus', color: '#F7842B' }
];
function initSwatches() {
    const box = $('swatches');
    const select = (i) => {
        box.querySelectorAll('button').forEach((b, n) => b.classList.toggle('selected', n === i));
        $('pick-vase').innerHTML = Art.budSvg(PICK_FINISHES[i].color);
        $('pick-finish').textContent = 'Finish: ' + PICK_FINISHES[i].name;
    };
    PICK_FINISHES.forEach((f, i) => {
        const b = document.createElement('button');
        b.className = 'swatch-ring w-5 h-5 rounded-sm';
        b.style.background = f.color;
        b.setAttribute('aria-label', 'Finish: ' + f.name);
        b.addEventListener('click', () => select(i));
        box.append(b);
    });
    select(0);
}

/* ---------- 6. Journal "read more" toggle ---------- */
function initJournal() {
    $('journal-toggle').addEventListener('click', (e) => {
        const open = $('journal-more').classList.toggle('hidden') === false;
        e.target.textContent = open ? 'Show less' : 'Read the journal';
        e.target.setAttribute('aria-expanded', open);
        $('read-time').textContent = open ? '08 min' : '05 min';
    });
}

/* ---------- 7. Newsletter validation ---------- */
function initNewsletter() {
    $('newsletter').addEventListener('submit', (e) => {
        e.preventDefault();
        const input = $('news-email');
        const msg = $('news-msg');
        const email = input.value.trim().toLowerCase();
        const list = store.get(NEWSLETTER_KEY, []);
        const setMsg = (text, colour) => { msg.textContent = text; msg.className = 'text-xs mt-2 ' + colour; };

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
            setMsg('Please enter a valid email address.', 'text-red-500');
            input.classList.add('border-red-400', 'shake');
            setTimeout(() => input.classList.remove('shake'), 400); // allow the shake to replay
            return;
        }
        input.classList.remove('border-red-400');
        if (list.includes(email)) return setMsg("You're already on the list. Thank you!", 'text-citrus');
        store.set(NEWSLETTER_KEY, [...list, email]);
        setMsg('Welcome to the Citra letter! Check your inbox for 10% off.', 'text-green-600');
        input.value = '';
        showToast('Subscribed');
    });
}

/* ---------- 8. Scroll fade-in ---------- */
function initReveal() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('visible'); observer.unobserve(en.target); } });
    }, { threshold: 0.1 });
    document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));
}

document.addEventListener('DOMContentLoaded', () => {
    Art.mount(); setGreeting(); initFinishPicker(); initCounters(); initTestimonials();
    initCollections(); initFreshPicks(); initSwatches(); initJournal(); initNewsletter(); initReveal();
});