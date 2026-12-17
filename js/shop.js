/* Shop page: renders products from PRODUCTS, filters, wishlist and quick view */

const WISH_KEY = 'citra_wishlist';
const CATEGORIES = ['vases', 'tableware', 'candles', 'botanicals', 'sets'];
const ART_COLORS = { vases: '#E8B08A', tableware: '#F4F1EE', candles: '#F7C9A3', botanicals: '#9DB27A', sets: '#F7842B' };

// Current filter state – every filter is combined in applyFilters()
const state = { cat: 'all', query: '', sort: 'featured', maxPrice: 100, wishOnly: false };
let quickViewId = null;
let quickViewQty = 1;

const getWishlist = () => store.get(WISH_KEY, []);
const isWished = (id) => getWishlist().includes(id);
function toggleWish(id) {
    const list = getWishlist();
    const next = list.includes(id) ? list.filter((x) => x !== id) : [...list, id];
    store.set(WISH_KEY, next);
    showToast(next.includes(id) ? 'Saved to wishlist' : 'Removed from wishlist');
    renderAll();
}

// Escape text before putting it in innerHTML, then highlight the search term
const escapeHtml = (s) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function highlight(text) {
    const safe = escapeHtml(text);
    if (!state.query) return safe;
    const term = escapeHtml(state.query).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return safe.replace(new RegExp(term, 'gi'), (m) => `<mark class="bg-citrus-soft text-ink">${m}</mark>`);
}

const artHtml = (p) => Art.scene(p.id); // SVG illustration per product

function applyFilters() {
    const q = state.query.toLowerCase();
    const wished = getWishlist();
    let list = PRODUCTS.filter((p) =>
        (state.cat === 'all' || p.category === state.cat) &&
        p.price <= state.maxPrice &&
        (!state.wishOnly || wished.includes(p.id)) &&
        (!q || (p.name + ' ' + p.description + ' ' + p.category).toLowerCase().includes(q)));
    const sorters = {
        'price-asc': (a, b) => a.price - b.price,
        'price-desc': (a, b) => b.price - a.price,
        rating: (a, b) => b.rating - a.rating,
        name: (a, b) => a.name.localeCompare(b.name)
    };
    if (sorters[state.sort]) list = [...list].sort(sorters[state.sort]);
    return list;
}

function renderCategoryButtons() {
    const btn = (key, label, count) => {
        const active = state.cat === key;
        return `<button data-cat="${key}" class="px-3 py-2 text-[11px] tracking-widest uppercase ${active ? 'bg-citrus text-white' : 'bg-mist text-ink/70'}">${label} <span class="opacity-60">${count}</span></button>`;
    };
    document.getElementById('category-buttons').innerHTML =
        btn('all', 'All', PRODUCTS.length) +
        CATEGORIES.map((c) => btn(c, c, PRODUCTS.filter((p) => p.category === c).length)).join('');
}

function renderGrid() {
    const list = applyFilters();
    document.getElementById('product-grid').innerHTML = list.map((p) => `
    <article class="border border-sand flex flex-col">
      <div class="relative bg-mist h-[130px] flex items-center justify-center p-3">
        ${p.badge ? `<span class="absolute top-3 left-3 bg-white text-[8px] tracking-[.18em] uppercase px-2 py-1 text-ink/70">${p.badge}</span>` : ''}
        <button data-wish="${p.id}" class="absolute top-3 right-3 w-7 h-7 rounded-full bg-white text-citrus" aria-label="Toggle wishlist for ${p.name}">${isWished(p.id) ? '♥' : '♡'}</button>
        ${artHtml(p)}
      </div>
      <div class="p-4 flex-1 flex flex-col">
        <div class="flex justify-between text-[10px] tracking-widest uppercase text-ink/50"><span>${p.category}</span><span class="text-citrus">★ ${p.rating}</span></div>
        <h3 class="font-serif uppercase font-bold mt-1">${highlight(p.name)}</h3>
        <p class="text-xs text-ink/60 mt-1 flex-1">${highlight(p.description)}</p>
        <div class="flex items-center justify-between mt-3">
          <span class="font-serif text-xl text-citrus">$${p.price}</span>
          <div class="flex gap-1">
            <button data-view="${p.id}" class="bg-citrus-soft text-citrus text-[10px] tracking-widest uppercase px-3 py-2">View</button>
            <button data-add="${p.id}" class="bg-citrus text-white text-[10px] tracking-widest uppercase px-3 py-2">Add</button>
          </div>
        </div>
      </div>
    </article>`).join('');
    document.getElementById('empty-state').classList.toggle('hidden', list.length > 0);
    document.getElementById('result-count').textContent = `${list.length} of ${PRODUCTS.length} pieces`;
}

function renderAll() {
    renderCategoryButtons();
    renderGrid();
    document.getElementById('wish-count').textContent = getWishlist().length;
    if (quickViewId) updateQuickView();
}

/* ---------- Quick view ---------- */
function updateQuickView() {
    const p = findProduct(quickViewId);
    document.getElementById('qv-qty').textContent = quickViewQty;
    document.getElementById('qv-add').textContent = `Add — $${p.price * quickViewQty}`;
    document.getElementById('qv-wish').textContent = isWished(p.id) ? '♥' : '♡';
}

function openQuickView(id) {
    const p = findProduct(id);
    if (!p) return;
    quickViewId = id;
    quickViewQty = 1;
    document.getElementById('qv-art').innerHTML = artHtml(p, 9);
    document.getElementById('qv-category').textContent = p.category;
    document.getElementById('qv-rating').textContent = '★ ' + p.rating;
    document.getElementById('qv-name').textContent = p.name;
    document.getElementById('qv-price').textContent = '$' + p.price;
    document.getElementById('qv-desc').textContent = p.description;
    document.getElementById('qv-size').textContent = p.size;
    document.getElementById('qv-material').textContent = p.material;
    updateQuickView();
    document.getElementById('quick-view').classList.remove('hidden');
}

function closeQuickView() {
    quickViewId = null;
    document.getElementById('quick-view').classList.add('hidden');
}

/* ---------- Events ---------- */
function bindShopEvents() {
    const $ = (id) => document.getElementById(id);

    $('category-buttons').addEventListener('click', (e) => {
        const b = e.target.closest('[data-cat]');
        if (b) { state.cat = b.dataset.cat; renderAll(); }
    });
    $('search').addEventListener('input', (e) => { state.query = e.target.value.trim(); renderGrid(); });
    $('sort').addEventListener('change', (e) => { state.sort = e.target.value; renderGrid(); });
    $('max-price').addEventListener('input', (e) => {
        state.maxPrice = Number(e.target.value);
        $('max-price-label').textContent = '$' + state.maxPrice;
        renderGrid();
    });
    $('wishlist-only').addEventListener('change', (e) => { state.wishOnly = e.target.checked; renderGrid(); });
    $('clear-filters').addEventListener('click', () => {
        Object.assign(state, { cat: 'all', query: '', sort: 'featured', maxPrice: 100, wishOnly: false });
        $('search').value = ''; $('sort').value = 'featured';
        $('max-price').value = 100; $('max-price-label').textContent = '$100';
        $('wishlist-only').checked = false;
        renderAll();
    });

    // Card buttons (wishlist + view); "Add" is handled by main.js via data-add
    $('product-grid').addEventListener('click', (e) => {
        const wish = e.target.closest('[data-wish]');
        const view = e.target.closest('[data-view]');
        if (wish) toggleWish(wish.dataset.wish);
        if (view) openQuickView(view.dataset.view);
    });

    // Quick-view controls
    $('qv-close').addEventListener('click', closeQuickView);
    $('quick-view').addEventListener('click', (e) => { if (e.target.id === 'quick-view') closeQuickView(); }); // backdrop
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeQuickView(); });
    $('qv-inc').addEventListener('click', () => { quickViewQty = Math.min(quickViewQty + 1, 10); updateQuickView(); });
    $('qv-dec').addEventListener('click', () => { quickViewQty = Math.max(quickViewQty - 1, 1); updateQuickView(); });
    $('qv-add').addEventListener('click', () => { addToBag(quickViewId, quickViewQty); closeQuickView(); });
    $('qv-wish').addEventListener('click', () => toggleWish(quickViewId));
}

document.addEventListener('DOMContentLoaded', () => {
    // URL support: ?cat=vases and ?product=amber-bud-vase
    const params = new URLSearchParams(location.search);
    if (CATEGORIES.includes(params.get('cat'))) state.cat = params.get('cat');
    Art.mount();
    bindShopEvents();
    renderAll();
    if (params.get('product')) openQuickView(params.get('product'));
});