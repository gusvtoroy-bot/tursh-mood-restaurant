// Tursh Mood — menu rendering
window.MenuState = { items: [], categories: [], activeCat: 'all' };

const DIET_LABELS = { vegetarian: 'Vegetarian', vegan: 'Vegan', pescatarian: 'Pescatarian' };
const ALLERGEN_LABELS = { nuts: 'Qoz-fındıq', dairy: 'Süd məhsulu', gluten: 'Qlüten', seafood: 'Dəniz məhsulu', eggs: 'Yumurta' };
const SPICE_LABELS = { mild: 'Yüngül', medium: 'Orta acı', hot: 'Acılı' };

function dishCardHTML(item, index) {
  const img = item.image_url
    ? `<img class="dish-img" src="${item.image_url}" alt="${item.name}">`
    : `<div class="dish-img fallback">TM</div>`;

  const tags = [];
  if (item.is_signature) tags.push(`<span class="tag signature">İmza yemək</span>`);
  if (item.spice_level === 'hot') tags.push(`<span class="tag spice-hot">${SPICE_LABELS.hot}</span>`);
  else if (item.spice_level === 'medium') tags.push(`<span class="tag spice-medium">${SPICE_LABELS.medium}</span>`);
  (item.diet_type || []).forEach(d => tags.push(`<span class="tag">${DIET_LABELS[d] || d}</span>`));

  const delay = Math.min(index, 8) * 0.06;

  return `
    <div class="dish-card" data-cat="${item.category_slug}" style="animation-delay:${delay}s;">
      ${img}
      <div class="glare"></div>
      <div class="dish-body">
        <div class="dish-top">
          <h3>${item.name}</h3>
          <span class="dish-price">₼${Number(item.price).toFixed(2)}</span>
        </div>
        <p class="dish-desc">${item.description || ''}</p>
        <div class="dish-tags">${tags.join('')}</div>
      </div>
    </div>`;
}

function renderGrid() {
  const grid = document.getElementById('menu-grid');
  const items = window.MenuState.items.filter(i =>
    window.MenuState.activeCat === 'all' || i.category_slug === window.MenuState.activeCat
  );
  if (!items.length) {
    grid.innerHTML = `<p style="grid-column:1/-1; text-align:center; color:var(--cream-dim);">Bu kateqoriyada hələ yemək yoxdur.</p>`;
    return;
  }
  grid.innerHTML = items.map((item, i) => dishCardHTML(item, i)).join('');
}

function renderTabs() {
  const tabsEl = document.getElementById('category-tabs');
  const cats = window.MenuState.categories;
  tabsEl.innerHTML = `<button data-cat="all" class="active">Hamısı</button>` +
    cats.map(c => `<button data-cat="${c.slug}">${c.name}</button>`).join('');

  tabsEl.querySelectorAll('button').forEach(btn => {
    btn.addEventListener('click', () => {
      tabsEl.querySelectorAll('button').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      window.MenuState.activeCat = btn.dataset.cat;
      renderGrid();
      if (window.syncTabIndicator) window.syncTabIndicator();
    });
  });

  if (window.syncTabIndicator) requestAnimationFrame(window.syncTabIndicator);
}

async function loadMenu() {
  const { data: categories, error: catErr } = await sb.from('categories').select('*').order('sort_order');
  const { data: items, error: itemErr } = await sb.from('menu_items').select('*').eq('is_available', true);

  if (catErr || itemErr) {
    document.getElementById('menu-grid').innerHTML =
      `<p style="grid-column:1/-1; text-align:center; color:var(--cream-dim);">Menyu yüklənərkən xəta baş verdi. Zəhmət olmasa səhifəni yeniləyin.</p>`;
    return;
  }

  const catMap = {};
  categories.forEach(c => catMap[c.id] = c.slug);

  window.MenuState.categories = categories;
  window.MenuState.items = items.map(i => ({ ...i, category_slug: catMap[i.category_id] || 'other' }));

  renderTabs();
  renderGrid();
  // let smart-choice.js know data is ready
  document.dispatchEvent(new CustomEvent('menu-data-ready'));
  if (window.rescanReveal) window.rescanReveal();
}

loadMenu();
