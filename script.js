// script.js - Citra & Co. home page

// Ore velaiya pala idathula use panna chinna helpers
const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => document.querySelectorAll(selector);


// ---------- 1. Menu: click panna link "active" aagum ----------
const navLinks = $$('.nav-list a');

navLinks.forEach((link) => {
    link.addEventListener('click', () => {
        navLinks.forEach((other) => other.classList.remove('active'));
        link.classList.add('active');
    });
});


// ---------- 2. Testimonial arrows ----------
// Modhal comment unga HTML-la irukkiradhu. Matha rendum example dhaan, maathikonga.
const reviews = [
    { text: '“The peach vase changed the whole mood of our living room. It feels like golden hour all day long.”', name: '— Amara L., Colombo' },
    { text: '“Sample review two: the packaging smelled of orange peel.”', name: '— Customer name, City' },
    { text: '“Sample review three: the bud vase looks lovely on my desk.”', name: '— Customer name, City' }
];
let reviewIndex = 0;

function showReview(step) {
    // % use panna kadaisiku apram marubadi modhalukku varum
    reviewIndex = (reviewIndex + step + reviews.length) % reviews.length;
    $('.testimonial blockquote p').textContent = reviews[reviewIndex].text;
    $('.testimonial figcaption').textContent = reviews[reviewIndex].name;
}

const [reviewPrev, reviewNext] = $$('.testimonial .arrows button');
reviewPrev.addEventListener('click', () => showReview(-1));
reviewNext.addEventListener('click', () => showReview(1));


// ---------- 3. Small rituals dots ----------
const dots = $$('.dots span');
const items = $$('.items li');

dots.forEach((dot, i) => {
    dot.style.cursor = 'pointer';
    dot.addEventListener('click', () => {
        dots.forEach((d) => d.classList.remove('on'));
        dot.classList.add('on');
        // Select panna item mattum theliva theriyum
        items.forEach((item, j) => (item.style.opacity = i === j ? '1' : '0.4'));
    });
});


// ---------- 4. Fresh picks arrows: orange color maarum ----------
const hues = [0, -20, 25];
let hueIndex = 0;

function changeOrange(step) {
    hueIndex = (hueIndex + step + hues.length) % hues.length;
    $('.big-orange').style.filter = `hue-rotate(${hues[hueIndex]}deg)`;
}

const [freshPrev, freshNext] = $$('.col-fresh .arrows button');
freshPrev.addEventListener('click', () => changeOrange(-1));
freshNext.addEventListener('click', () => changeOrange(1));


// ---------- 5. Add button: Bag count koodum ----------
const bag = $('.bag');
let bagCount = 2;

$('.product-actions .btn').addEventListener('click', (event) => {
    event.preventDefault(); // page jump aagama irukka
    bagCount++;
    bag.lastChild.textContent = `Bag (${bagCount})`;
});


// ---------- 6. Details button: kooda thagaval kaattum / maraikkum ----------
const detailsButton = $('.product-actions .btn-soft');
const extra = document.createElement('p');
extra.className = 'small';
extra.textContent = 'Wipe clean with a soft, damp cloth.'; // unga sondha details podunga
extra.hidden = true;
$('.product-actions').before(extra);

detailsButton.addEventListener('click', (event) => {
    event.preventDefault();
    extra.hidden = !extra.hidden;
    detailsButton.textContent = extra.hidden ? 'Details' : 'Hide';
});


// ---------- 7. Colour swatches ----------
const swatches = $$('.swatches li');

function chooseSwatch(swatch) {
    swatches.forEach((s) => (s.style.outline = 'none'));
    swatch.style.outline = '2px solid #f58220';
    $('.bud').style.background = swatch.style.backgroundColor;
}

swatches.forEach((swatch, i) => {
    swatch.style.cursor = 'pointer';
    swatch.tabIndex = 0; // keyboard-la Tab panni select panna
    swatch.setAttribute('role', 'button');
    swatch.setAttribute('aria-label', `Colour ${i + 1}`);
    swatch.addEventListener('click', () => chooseSwatch(swatch));
    swatch.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            chooseSwatch(swatch);
        }
    });
});


// ---------- 8. Newsletter form ----------
const form = $('.signup');
const message = document.createElement('p');
message.className = 'small';
message.setAttribute('role', 'status');
form.after(message);

form.addEventListener('submit', (event) => {
    event.preventDefault(); // page reload aagama irukka
    message.textContent = `Thank you! (Demo) ${$('#email').value}`;
    form.reset();
});