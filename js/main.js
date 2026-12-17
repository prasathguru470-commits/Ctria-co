/* Shared logic for all pages: header, footer, bag drawer, toasts, back-to-top.
   Header / drawer / footer are injected here so every page stays identical. */

const FREE_SHIPPING = 80;
const BAG_KEY = 'citra_bag';
const THUMB = { vases: '#E8B08A', tableware: '#E7E3DD', candles: '#F7C9A3', botanicals: '#B7C79A', sets: '#F7842B' };
const PAGES = [
    ['Home', 'index.html'], ['Shop', 'shop.html'], ['Collections', 'shop.html#collections'],
    ['Journal', 'index.html#journal'], ['About', 'index.html#about'], ['Studio', 'studio.html']
];

/* ---------- localStorage helpers (safe against errors) ---------- */
const store = {
    get(key, fallback) {
        try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
    },
    set(key, value) {
        try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage full/blocked */ }
    }
};

/* ---------- Bag data ---------- */
// Bag is saved as [{ id, qty }]; product details come from PRODUCTS.
const getBag = () => store.get(BAG_KEY, []).filter((i) => findProduct(i.id));
let lastOrder = null; // order number shown in the drawer after checkout
const saveBag = (bag) => { store.set(BAG_KEY, bag); renderBag(); };
const findProduct = (id) => PRODUCTS.find((p) => p.id === id);
const money = (n) => '$' + n.toFixed(0);

function addToBag(id, qty = 1) {
    const product = findProduct(id);
    if (!product) return;
    const bag = getBag();
    const line = bag.find((i) => i.id === id);
    line ? (line.qty += qty) : bag.push({ id, qty });
    lastOrder = null;
    saveBag(bag);
    showToast(product.name + ' added to bag');
}

function changeQty(id, delta) {
    const bag = getBag();
    const line = bag.find((i) => i.id === id);
    if (!line) return;
    line.qty += delta;
    saveBag(bag.filter((i) => i.qty > 0));
    showToast('Quantity updated');
}

function removeFromBag(id) {
    saveBag(getBag().filter((i) => i.id !== id));
    showToast('Item removed');
}

/* ---------- Layout injection ---------- */
function buildLayout() {
    const current = location.pathname.split('/').pop() || 'index.html';
    const links = PAGES.map(([label, href]) => {
        const active = href === current;
        return `<a href="${href}" class="${active ? 'text-citrus' : 'text-ink/80 hover:text-citrus'} text-[9.5px] font-medium tracking-[.2em] uppercase">${label}</a>`;
    }).join('');

    document.getElementById('site-header').innerHTML = `
    <header class="sticky top-0 z-30 bg-white">
      <div class="px-7 h-[72px] flex items-center justify-between gap-4">
        <a href="index.html" class="flex items-center gap-2.5" aria-label="Citra & Co. home">
          <span class="bg-citrus text-white font-serif font-bold w-[34px] h-[34px] flex items-center justify-center text-[15px]">C&amp;</span>
          <span class="font-serif font-bold text-[10px] leading-[1.25] tracking-[.28em]">CITRA<br><span class="text-citrus">&amp; CO.</span></span>
        </a>
        <nav class="hidden lg:flex gap-5" aria-label="Main">${links}</nav>
        <div class="flex items-center gap-4">
          <a href="studio.html#booking" class="hidden sm:block text-[9.5px] font-medium tracking-[.2em] uppercase text-ink/80 hover:text-citrus">Book a visit</a>
          <button data-action="open-bag" class="rounded-full border border-citrus text-citrus text-[9px] font-medium tracking-[.2em] px-3 py-1.5">
            ● BAG ( <span id="bag-count">0</span> )
          </button>
          <button id="menu-btn" class="lg:hidden text-xl w-7 text-ink/70" aria-label="Toggle menu" aria-expanded="false">☰</button>
        </div>
      </div>
      <nav id="mobile-menu" class="hidden lg:hidden flex-col gap-4 px-7 py-5 bg-paper" aria-label="Mobile">${links}</nav>
    </header>`;

    document.getElementById('site-footer').innerHTML = `
    <footer class="border-t border-ink/10">
      <div class="px-7 py-5 flex flex-col sm:flex-row justify-between gap-3 text-[8.5px] tracking-[.22em] uppercase text-ink/40">
        <p>© <span id="year"></span> Citra &amp; Co. — handmade with warmth</p>
        <div class="flex gap-5"><a href="shop.html">Shop</a><a href="studio.html">Studio</a><a href="#">Instagram</a><a href="#">Privacy</a></div>
      </div>
    </footer>
    <button id="to-top" class="hidden fixed bottom-5 right-5 z-30 w-11 h-11 rounded-full bg-citrus text-white shadow-lg" aria-label="Back to top">↑</button>
    <div id="bag-backdrop" class="fixed inset-0 z-40 bg-ink/50" data-action="close-bag"></div>
    <aside id="bag-drawer" class="fixed top-0 right-0 z-50 h-full w-full max-w-sm bg-white flex flex-col shadow-2xl" aria-label="Shopping bag" aria-hidden="true">
      <div class="flex items-center justify-between p-4 border-b border-sand">
        <h2 class="font-serif text-lg uppercase">Your bag <span id="drawer-count" class="text-citrus"></span></h2>
        <button data-action="close-bag" class="text-2xl" aria-label="Close bag">×</button>
      </div>
      <div class="px-4 pt-3">
        <p id="ship-msg" class="text-xs text-citrus"></p>
        <div class="h-1.5 bg-sand rounded mt-1"><div id="ship-bar" class="h-full bg-citrus rounded transition-all" style="width:0"></div></div>
      </div>
      <div id="bag-items" class="flex-1 overflow-y-auto p-4 space-y-4"></div>
      <div class="p-4 border-t border-sand">
        <div class="flex justify-between text-sm mb-3"><span class="uppercase tracking-widest text-xs">Subtotal</span><span id="bag-subtotal" class="font-serif text-citrus text-lg">$0</span></div>
        <button id="checkout-btn" data-action="checkout" class="w-full bg-citrus text-white text-xs tracking-widest uppercase py-3 disabled:opacity-40">Checkout</button>
        <button data-action="close-bag" class="w-full text-xs tracking-widest uppercase text-ink/60 mt-2">Continue shopping</button>
      </div>
    </aside>
    <div id="toasts" class="fixed bottom-5 left-1/2 -translate-x-1/2 z-[60] flex flex-col gap-2" aria-live="polite"></div>`;

    document.getElementById('year').textContent = new Date().getFullYear();
}

/* ---------- Render the bag drawer + header counter ---------- */
function renderBag() {
    const bag = getBag();
    const count = bag.reduce((n, i) => n + i.qty, 0);
    const subtotal = bag.reduce((sum, i) => sum + findProduct(i.id).price * i.qty, 0);

    document.getElementById('bag-count').textContent = count;
    document.getElementById('drawer-count').textContent = '(' + count + ')';
    document.getElementById('bag-subtotal').textContent = money(subtotal);
    document.getElementById('checkout-btn').disabled = count === 0;

    // Free-shipping progress bar
    const left = FREE_SHIPPING - subtotal;
    document.getElementById('ship-msg').textContent =
        left > 0 ? `Add ${money(left)} more for free shipping` : 'Yay! Your order ships free';
    document.getElementById('ship-bar').style.width = Math.min(100, (subtotal / FREE_SHIPPING) * 100) + '%';

    document.getElementById('bag-items').innerHTML = bag.length
        ? bag.map((i) => {
            const p = findProduct(i.id);
            return `<div class="flex gap-3">
          <div class="w-9 h-9 rounded-full shrink-0" style="background:${THUMB[p.category] || '#F4B99A'}"></div>
          <div class="flex-1">
            <div class="flex justify-between"><h3 class="font-serif uppercase text-sm">${p.name}</h3>
              <button data-action="remove" data-id="${p.id}" class="text-ink/50" aria-label="Remove ${p.name}">×</button></div>
            <p class="text-[11px] uppercase text-ink/50">${p.category}</p>
            <div class="flex justify-between items-center mt-1">
              <div class="flex items-center border border-sand">
                <button data-action="dec" data-id="${p.id}" class="px-2" aria-label="Decrease">−</button>
                <span class="px-2 text-xs">${i.qty}</span>
                <button data-action="inc" data-id="${p.id}" class="px-2" aria-label="Increase">+</button>
              </div>
              <span class="font-serif text-citrus">${money(p.price * i.qty)}</span>
            </div></div></div>`;
        }).join('')
        : lastOrder
            ? `<div class="text-center mt-10"><p class="font-serif text-xl uppercase text-citrus">Thank you!</p><p class="text-sm mt-2">Your order number is</p><p class="font-semibold tracking-widest mt-1">${lastOrder}</p></div>`
            : '<p class="text-center text-sm text-ink/50 mt-10">Your bag is empty.<br>Add something sunlit.</p>';
}

/* ---------- Drawer open / close ---------- */
function openBag() {
    document.getElementById('bag-drawer').classList.add('open');
    document.getElementById('bag-backdrop').classList.add('open');
    document.getElementById('bag-drawer').setAttribute('aria-hidden', 'false');
}
function closeBag() {
    document.getElementById('bag-drawer').classList.remove('open');
    document.getElementById('bag-backdrop').classList.remove('open');
    document.getElementById('bag-drawer').setAttribute('aria-hidden', 'true');
}

function checkout() {
    const order = 'CC-' + Math.floor(100000 + Math.random() * 900000);
    lastOrder = order;
    saveBag([]);
    showToast('Order ' + order + ' placed. Thank you!');
}

/* ---------- Toast ---------- */
function showToast(message) {
    const toast = document.createElement('div');
    toast.className = 'toast bg-ink text-white text-xs px-4 py-2.5 flex items-center gap-2 shadow-lg';
    toast.innerHTML = '<span class="w-1.5 h-1.5 rounded-full bg-citrus"></span>';
    toast.append(message); // append as text so content is never parsed as HTML
    document.getElementById('toasts').append(toast);
    setTimeout(() => toast.remove(), 2600);
}

/* ---------- Events (one delegated listener; no inline onclick) ---------- */
function bindEvents() {
    document.addEventListener('click', (e) => {
        const el = e.target.closest('[data-action], [data-add]');
        if (!el) return;
        if (el.dataset.add) return addToBag(el.dataset.add);
        const id = el.dataset.id;
        switch (el.dataset.action) {
            case 'open-bag': openBag(); break;
            case 'close-bag': closeBag(); break;
            case 'inc': changeQty(id, 1); break;
            case 'dec': changeQty(id, -1); break;
            case 'remove': removeFromBag(id); break;
            case 'checkout': checkout(); break;
        }
    });

    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeBag(); });

    // Mobile menu: ☰ <-> ×
    const menuBtn = document.getElementById('menu-btn');
    const menu = document.getElementById('mobile-menu');
    menuBtn.addEventListener('click', () => {
        const open = menu.classList.toggle('hidden') === false;
        menu.classList.toggle('flex', open);
        menuBtn.textContent = open ? '×' : '☰';
        menuBtn.setAttribute('aria-expanded', open);
    });

    // Back-to-top button appears after scrolling
    const toTop = document.getElementById('to-top');
    window.addEventListener('scroll', () => toTop.classList.toggle('hidden', window.scrollY < 400));
    toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

    // Keep bag in sync if it changes in another tab
    window.addEventListener('storage', (e) => { if (e.key === BAG_KEY) renderBag(); });
}

document.addEventListener('DOMContentLoaded', () => {
    buildLayout();
    renderBag();
    bindEvents();
});