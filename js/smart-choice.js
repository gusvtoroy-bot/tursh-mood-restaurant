// Tursh Mood — Smart Choice recommendation engine
// Careful design: hard-filters first (never suggest something the guest
// can't/won't eat), then scores what remains, and transparently relaxes
// filters step-by-step if nothing survives — telling the guest what changed.

const SC = {
  step: 0,
  totalSteps: 4,
  answers: { allergies: [], spice: null, diet: 'none', category: 'surprise' },
};

const ALLERGY_OPTIONS = [
  { id: 'nuts', label: 'Qoz-fındıq' },
  { id: 'dairy', label: 'Süd məhsulları' },
  { id: 'gluten', label: 'Qlüten' },
  { id: 'seafood', label: 'Dəniz məhsulları' },
  { id: 'eggs', label: 'Yumurta' },
  { id: 'none', label: 'Heç biri' },
];
const SPICE_OPTIONS = [
  { id: 'mild', label: 'Yüngül — acı sevmirəm' },
  { id: 'medium', label: 'Orta — bir az acı olsun' },
  { id: 'hot', label: 'Acılı — nə qədər acı olsa, o qədər yaxşı' },
];
const DIET_OPTIONS = [
  { id: 'none', label: 'Xüsusi məhdudiyyətim yoxdur' },
  { id: 'vegetarian', label: 'Vegetarian' },
  { id: 'vegan', label: 'Vegan' },
  { id: 'pescatarian', label: 'Pescatarian (balıqla)' },
];
const CATEGORY_OPTIONS = [
  { id: 'appetizers', label: 'Başlanğıc' },
  { id: 'mains', label: 'Əsas yemək' },
  { id: 'desserts', label: 'Şirniyyat' },
  { id: 'drinks', label: 'İçki' },
  { id: 'surprise', label: 'Fərq etməz — məni təəccübləndirin' },
];

const SPICE_RANK = { mild: 0, medium: 1, hot: 2 };

function scOverlay() { return document.getElementById('sc-overlay'); }
function scContent() { return document.getElementById('sc-content'); }

function openSmartChoice() {
  SC.step = 0;
  SC.answers = { allergies: [], spice: null, diet: 'none', category: 'surprise' };
  scOverlay().style.display = 'flex';
  renderStep();
}
function closeSmartChoice() { scOverlay().style.display = 'none'; }

document.getElementById('open-smart-choice').addEventListener('click', openSmartChoice);
document.getElementById('open-smart-choice-nav').addEventListener('click', (e) => { e.preventDefault(); openSmartChoice(); });
document.getElementById('sc-close').addEventListener('click', closeSmartChoice);
scOverlay().addEventListener('click', (e) => { if (e.target === scOverlay()) closeSmartChoice(); });

function progressHTML() {
  let dots = '';
  for (let i = 0; i < SC.totalSteps; i++) {
    dots += `<span class="${i < SC.step ? 'done' : ''}"></span>`;
  }
  return `<div class="sc-progress">${dots}</div>`;
}

function renderStep() {
  if (SC.step === 0) return renderAllergyStep();
  if (SC.step === 1) return renderSpiceStep();
  if (SC.step === 2) return renderDietStep();
  if (SC.step === 3) return renderCategoryStep();
  return renderResults();
}

function renderAllergyStep() {
  scContent().innerHTML = `
    ${progressHTML()}
    <span class="sc-step-label">Sual 1 / 4</span>
    <h2>Allergiyanız varmı?</h2>
    <div class="sc-options" id="sc-allergy-opts">
      ${ALLERGY_OPTIONS.map(o => `
        <label class="sc-option" data-id="${o.id}">
          <input type="checkbox" value="${o.id}"> ${o.label}
        </label>`).join('')}
    </div>
    <div class="sc-nav-row">
      <span></span>
      <button class="btn btn-primary" id="sc-next">Növbəti</button>
    </div>
  `;
  const opts = document.querySelectorAll('#sc-allergy-opts .sc-option');
  opts.forEach(opt => {
    opt.addEventListener('click', (e) => {
      const cb = opt.querySelector('input');
      if (e.target.tagName !== 'INPUT') cb.checked = !cb.checked;
      const id = opt.dataset.id;
      if (id === 'none' && cb.checked) {
        opts.forEach(o => { if (o.dataset.id !== 'none') { o.querySelector('input').checked = false; o.classList.remove('selected'); } });
      } else if (cb.checked) {
        const noneOpt = [...opts].find(o => o.dataset.id === 'none');
        noneOpt.querySelector('input').checked = false;
        noneOpt.classList.remove('selected');
      }
      opt.classList.toggle('selected', cb.checked);
    });
  });
  document.getElementById('sc-next').addEventListener('click', () => {
    SC.answers.allergies = [...document.querySelectorAll('#sc-allergy-opts input:checked')]
      .map(i => i.value).filter(v => v !== 'none');
    SC.step++;
    renderStep();
  });
}

function renderSpiceStep() {
  scContent().innerHTML = `
    ${progressHTML()}
    <span class="sc-step-label">Sual 2 / 4</span>
    <h2>Acılı yeməyə münasibətiniz?</h2>
    <div class="sc-options" id="sc-spice-opts">
      ${SPICE_OPTIONS.map(o => `
        <label class="sc-option" data-id="${o.id}">
          <input type="radio" name="spice" value="${o.id}"> ${o.label}
        </label>`).join('')}
    </div>
    <div class="sc-nav-row">
      <button class="btn btn-ghost" id="sc-back">Geri</button>
      <button class="btn btn-primary" id="sc-next" disabled>Növbəti</button>
    </div>
  `;
  const opts = document.querySelectorAll('#sc-spice-opts .sc-option');
  const nextBtn = document.getElementById('sc-next');
  opts.forEach(opt => opt.addEventListener('click', () => {
    opts.forEach(o => o.classList.remove('selected'));
    opt.classList.add('selected');
    opt.querySelector('input').checked = true;
    nextBtn.disabled = false;
  }));
  document.getElementById('sc-back').addEventListener('click', () => { SC.step--; renderStep(); });
  nextBtn.addEventListener('click', () => {
    SC.answers.spice = document.querySelector('#sc-spice-opts input:checked').value;
    SC.step++;
    renderStep();
  });
}

function renderDietStep() {
  scContent().innerHTML = `
    ${progressHTML()}
    <span class="sc-step-label">Sual 3 / 4</span>
    <h2>Qidalanma tərziniz?</h2>
    <div class="sc-options" id="sc-diet-opts">
      ${DIET_OPTIONS.map(o => `
        <label class="sc-option ${o.id === 'none' ? 'selected' : ''}" data-id="${o.id}">
          <input type="radio" name="diet" value="${o.id}" ${o.id === 'none' ? 'checked' : ''}> ${o.label}
        </label>`).join('')}
    </div>
    <div class="sc-nav-row">
      <button class="btn btn-ghost" id="sc-back">Geri</button>
      <button class="btn btn-primary" id="sc-next">Növbəti</button>
    </div>
  `;
  const opts = document.querySelectorAll('#sc-diet-opts .sc-option');
  opts.forEach(opt => opt.addEventListener('click', () => {
    opts.forEach(o => o.classList.remove('selected'));
    opt.classList.add('selected');
    opt.querySelector('input').checked = true;
  }));
  document.getElementById('sc-back').addEventListener('click', () => { SC.step--; renderStep(); });
  document.getElementById('sc-next').addEventListener('click', () => {
    SC.answers.diet = document.querySelector('#sc-diet-opts input:checked').value;
    SC.step++;
    renderStep();
  });
}

function renderCategoryStep() {
  scContent().innerHTML = `
    ${progressHTML()}
    <span class="sc-step-label">Sual 4 / 4</span>
    <h2>Nə növ yemək axtarırsınız?</h2>
    <div class="sc-options" id="sc-cat-opts">
      ${CATEGORY_OPTIONS.map(o => `
        <label class="sc-option ${o.id === 'surprise' ? 'selected' : ''}" data-id="${o.id}">
          <input type="radio" name="cat" value="${o.id}" ${o.id === 'surprise' ? 'checked' : ''}> ${o.label}
        </label>`).join('')}
    </div>
    <div class="sc-nav-row">
      <button class="btn btn-ghost" id="sc-back">Geri</button>
      <button class="btn btn-primary" id="sc-finish">Nəticələri Göstər</button>
    </div>
  `;
  const opts = document.querySelectorAll('#sc-cat-opts .sc-option');
  opts.forEach(opt => opt.addEventListener('click', () => {
    opts.forEach(o => o.classList.remove('selected'));
    opt.classList.add('selected');
    opt.querySelector('input').checked = true;
  }));
  document.getElementById('sc-back').addEventListener('click', () => { SC.step--; renderStep(); });
  document.getElementById('sc-finish').addEventListener('click', () => {
    SC.answers.category = document.querySelector('#sc-cat-opts input:checked').value;
    SC.step = 4;
    renderStep();
  });
}

// ---- Recommendation logic ----
function dietSatisfies(userDiet, itemDietTags) {
  if (userDiet === 'none') return true;
  if (userDiet === 'vegan') return itemDietTags.includes('vegan');
  if (userDiet === 'vegetarian') return itemDietTags.includes('vegetarian') || itemDietTags.includes('vegan');
  if (userDiet === 'pescatarian') return itemDietTags.includes('pescatarian') || itemDietTags.includes('vegetarian') || itemDietTags.includes('vegan');
  return true;
}

function computeMatches(answers, relaxLevel) {
  // relaxLevel 0 = strict, 1 = drop category filter, 2 = also allow one spice level above tolerance
  const items = window.MenuState.items;
  return items.filter(item => {
    // allergen hard filter — never relaxed, safety first
    const hasAllergen = (item.allergens || []).some(a => answers.allergies.includes(a));
    if (hasAllergen) return false;

    // diet hard filter — never relaxed
    if (!dietSatisfies(answers.diet, item.diet_type || [])) return false;

    // spice filter
    const maxSpiceRank = SPICE_RANK[answers.spice] + (relaxLevel >= 2 ? 1 : 0);
    if (SPICE_RANK[item.spice_level] > maxSpiceRank) return false;

    // category filter (only if not surprise, and only if relaxLevel is 0)
    if (relaxLevel < 1 && answers.category !== 'surprise' && item.category_slug !== answers.category) return false;

    return true;
  });
}

function scoreItem(item, answers) {
  let score = 0;
  if (item.is_signature) score += 3;
  if (answers.category !== 'surprise' && item.category_slug === answers.category) score += 2;
  if (item.spice_level === answers.spice) score += 1;
  score += Math.random() * 0.5; // gentle variety among ties
  return score;
}

function whyText(item, answers) {
  const reasons = [];
  if (item.is_signature) reasons.push('imza yeməklərimizdən biridir');
  if ((item.diet_type || []).length) reasons.push(item.diet_type.map(d => DIET_LABELS[d] || d).join('/') + ' seçimdir');
  if (item.spice_level === answers.spice) reasons.push(`acılıq səviyyəsi (${SPICE_LABELS[item.spice_level]}) tam istəyinizə uyğundur`);
  else reasons.push(`acılıq səviyyəsi: ${SPICE_LABELS[item.spice_level]}`);
  if (!(item.allergens || []).length) reasons.push('bilinən allergen tərkib yoxdur');
  return reasons.join(', ');
}

function renderResults() {
  let relaxLevel = 0;
  let matches = computeMatches(SC.answers, relaxLevel);
  let note = '';

  if (matches.length === 0) {
    relaxLevel = 1;
    matches = computeMatches(SC.answers, relaxLevel);
    note = 'Seçdiyiniz kateqoriyada tam uyğun seçim tapılmadı, ona görə bütün menyu üzrə axtardıq.';
  }
  if (matches.length === 0) {
    relaxLevel = 2;
    matches = computeMatches(SC.answers, relaxLevel);
    note = 'Ciddi meyarlarla uyğun seçim azdır, ona görə acılıq həddini bir az genişləndirdik. Allergiya və qidalanma tərziniz hər zaman tam nəzərə alınıb.';
  }

  matches.sort((a, b) => scoreItem(b, SC.answers) - scoreItem(a, SC.answers));
  const top = matches.slice(0, 5);

  if (top.length === 0) {
    scContent().innerHTML = `
      <span class="sc-step-label">Nəticə</span>
      <h2>Təəssüf ki uyğun seçim tapılmadı</h2>
      <p style="color:var(--cream-dim);">Cari allergiya və qidalanma məhdudiyyətlərinizə uyğun yemək menyumuzda hələ yoxdur. Zəhmət olmasa ofisiantımızla əlaqə saxlayın — sizin üçün fərdi seçim tapmağa çalışacağıq.</p>
      <div class="sc-nav-row"><span></span><button class="btn btn-primary" id="sc-restart">Yenidən Başlat</button></div>
    `;
    document.getElementById('sc-restart').addEventListener('click', openSmartChoice);
    return;
  }

  scContent().innerHTML = `
    <span class="sc-step-label">Nəticə</span>
    <h2>Sizin üçün seçdiklərimiz</h2>
    ${note ? `<p style="color:var(--cream-dim); font-size:0.85rem;">${note}</p>` : ''}
    <div id="sc-results">
      ${top.map(item => `
        <div class="sc-result-card">
          ${item.image_url ? `<img src="${item.image_url}" alt="${item.name}">` : `<div class="dish-img fallback" style="width:76px;height:76px;border-radius:10px;">TM</div>`}
          <div class="info">
            <h4>${item.name}</h4>
            <p class="why">${whyText(item, SC.answers)}</p>
            <span class="price">₼${Number(item.price).toFixed(2)}</span>
          </div>
        </div>
      `).join('')}
    </div>
    <div class="sc-nav-row">
      <button class="btn btn-ghost" id="sc-restart">Yenidən Başlat</button>
      <button class="btn btn-primary" id="sc-done">Bağla</button>
    </div>
  `;
  document.getElementById('sc-restart').addEventListener('click', openSmartChoice);
  document.getElementById('sc-done').addEventListener('click', closeSmartChoice);
}
