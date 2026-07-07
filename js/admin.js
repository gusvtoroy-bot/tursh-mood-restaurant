// Tursh Mood — Admin panel logic
let ADMIN_PW = null;
let CATEGORIES = [];

const DIET_ALL = ['vegetarian', 'vegan', 'pescatarian'];
const ALLERGEN_ALL = ['nuts', 'dairy', 'gluten', 'seafood', 'eggs'];

document.getElementById('admin-login-btn').addEventListener('click', login);
document.getElementById('admin-password-input').addEventListener('keydown', (e) => { if (e.key === 'Enter') login(); });

async function login() {
  const pw = document.getElementById('admin-password-input').value;
  const errEl = document.getElementById('login-error');
  errEl.textContent = '';
  if (!pw) return;
  const { data, error } = await sb.rpc('verify_admin_password', { pw });
  if (error || !data) {
    errEl.textContent = 'Şifrə yanlışdır.';
    return;
  }
  ADMIN_PW = pw;
  sessionStorage.setItem('tm_admin_pw', pw);
  document.getElementById('admin-gate').style.display = 'none';
  document.getElementById('admin-dashboard').style.display = 'block';
  initDashboard();
}

// auto-login if we already verified this session
(async () => {
  const cached = sessionStorage.getItem('tm_admin_pw');
  if (cached) {
    const { data } = await sb.rpc('verify_admin_password', { pw: cached });
    if (data) {
      ADMIN_PW = cached;
      document.getElementById('admin-gate').style.display = 'none';
      document.getElementById('admin-dashboard').style.display = 'block';
      initDashboard();
    }
  }
})();

async function initDashboard() {
  await loadCategories();
  await loadRestaurantInfo();
  await loadItems();

  document.getElementById('save-info-btn').addEventListener('click', saveRestaurantInfo);
  document.getElementById('change-pw-btn').addEventListener('click', changePassword);
  document.getElementById('add-item-btn').addEventListener('click', addItem);
}

async function loadCategories() {
  const { data } = await sb.from('categories').select('*').order('sort_order');
  CATEGORIES = data || [];
  const sel = document.getElementById('new-category');
  sel.innerHTML = CATEGORIES.map(c => `<option value="${c.id}">${c.name}</option>`).join('');
}

async function loadRestaurantInfo() {
  const { data } = await sb.from('restaurant_info').select('*').eq('id', 1).single();
  if (!data) return;
  document.getElementById('ri-name').value = data.name || '';
  document.getElementById('ri-slogan').value = data.slogan || '';
  document.getElementById('ri-address').value = data.address || '';
  document.getElementById('ri-hours').value = data.working_hours || '';
  document.getElementById('ri-phone').value = data.phone || '';
  document.getElementById('ri-maps').value = data.maps_url || '';
}

async function saveRestaurantInfo() {
  const msg = document.getElementById('info-msg');
  msg.textContent = 'Saxlanılır...';
  msg.className = '';
  const { data, error } = await sb.rpc('admin_update_restaurant_info', {
    pw: ADMIN_PW,
    p_name: document.getElementById('ri-name').value,
    p_slogan: document.getElementById('ri-slogan').value,
    p_address: document.getElementById('ri-address').value,
    p_maps_url: document.getElementById('ri-maps').value,
    p_phone: document.getElementById('ri-phone').value,
    p_working_hours: document.getElementById('ri-hours').value,
  });
  if (error) { msg.textContent = 'Xəta baş verdi.'; msg.className = 'msg-err'; return; }
  msg.textContent = 'Yadda saxlanıldı ✓';
  msg.className = 'msg-ok';
}

async function changePassword() {
  const msg = document.getElementById('pw-msg');
  const oldPw = document.getElementById('old-pw').value;
  const newPw = document.getElementById('new-pw').value;
  if (!oldPw || !newPw) return;
  const { data, error } = await sb.rpc('admin_change_password', { old_pw: oldPw, new_pw: newPw });
  if (error || !data) { msg.textContent = 'Köhnə şifrə yanlışdır.'; msg.className = 'msg-err'; return; }
  ADMIN_PW = newPw;
  sessionStorage.setItem('tm_admin_pw', newPw);
  msg.textContent = 'Şifrə yeniləndi ✓';
  msg.className = 'msg-ok';
  document.getElementById('old-pw').value = '';
  document.getElementById('new-pw').value = '';
}

function checkedValues(containerId) {
  return [...document.querySelectorAll(`#${containerId} input:checked`)].map(i => i.value);
}

async function addItem() {
  const msg = document.getElementById('add-msg');
  const name = document.getElementById('new-name').value.trim();
  const price = parseFloat(document.getElementById('new-price').value);
  if (!name || isNaN(price)) { msg.textContent = 'Ad və qiymət mütləqdir.'; msg.className = 'msg-err'; return; }

  msg.textContent = 'Əlavə edilir...'; msg.className = '';
  const { data, error } = await sb.rpc('admin_insert_item', {
    pw: ADMIN_PW,
    p_category_id: document.getElementById('new-category').value,
    p_name: name,
    p_description: document.getElementById('new-desc').value,
    p_price: price,
    p_image_url: document.getElementById('new-image').value || null,
    p_spice_level: document.getElementById('new-spice').value,
    p_diet_type: checkedValues('new-diet'),
    p_allergens: checkedValues('new-allergens'),
    p_is_signature: document.getElementById('new-signature').checked,
  });
  if (error) { msg.textContent = 'Xəta: ' + error.message; msg.className = 'msg-err'; return; }
  msg.textContent = 'Əlavə edildi ✓'; msg.className = 'msg-ok';
  document.getElementById('new-name').value = '';
  document.getElementById('new-desc').value = '';
  document.getElementById('new-price').value = '';
  document.getElementById('new-image').value = '';
  document.querySelectorAll('#new-diet input, #new-allergens input').forEach(i => i.checked = false);
  document.getElementById('new-signature').checked = false;
  loadItems();
}

async function loadItems() {
  const { data: items } = await sb.from('menu_items').select('*').order('name');
  const listEl = document.getElementById('items-list');
  if (!items || !items.length) { listEl.innerHTML = '<p>Hələ yemək yoxdur.</p>'; return; }

  listEl.innerHTML = items.map(item => rowHTML(item)).join('');

  items.forEach(item => {
    document.getElementById(`save-${item.id}`).addEventListener('click', () => saveItem(item.id));
    document.getElementById(`delete-${item.id}`).addEventListener('click', () => deleteItem(item.id, item.name));
  });
}

function rowHTML(item) {
  const catOptions = CATEGORIES.map(c => `<option value="${c.id}" ${c.id === item.category_id ? 'selected' : ''}>${c.name}</option>`).join('');
  const dietChecks = DIET_ALL.map(d => `<label><input type="checkbox" value="${d}" ${item.diet_type.includes(d) ? 'checked' : ''}> ${d}</label>`).join(' ');
  const allergenChecks = ALLERGEN_ALL.map(a => `<label><input type="checkbox" value="${a}" ${item.allergens.includes(a) ? 'checked' : ''}> ${a}</label>`).join(' ');

  return `
    <div class="admin-section" style="padding:18px; margin-bottom:14px;" id="item-${item.id}">
      <div class="admin-form-grid">
        <div><label>Ad</label><input id="name-${item.id}" value="${item.name.replace(/"/g, '&quot;')}"></div>
        <div><label>Kateqoriya</label><select id="cat-${item.id}">${catOptions}</select></div>
        <div style="grid-column:1/-1;"><label>Təsvir</label><textarea id="desc-${item.id}" rows="2">${item.description || ''}</textarea></div>
        <div><label>Qiymət (₼)</label><input id="price-${item.id}" type="number" step="0.01" value="${item.price}"></div>
        <div><label>Şəkil URL</label><input id="image-${item.id}" value="${item.image_url || ''}"></div>
        <div><label>Acılıq</label>
          <select id="spice-${item.id}">
            <option value="mild" ${item.spice_level === 'mild' ? 'selected' : ''}>Yüngül</option>
            <option value="medium" ${item.spice_level === 'medium' ? 'selected' : ''}>Orta</option>
            <option value="hot" ${item.spice_level === 'hot' ? 'selected' : ''}>Acılı</option>
          </select>
        </div>
        <div style="display:flex; gap:16px; align-items:end;">
          <label style="display:flex;align-items:center;gap:6px;font-size:0.85rem;color:var(--cream-dim);"><input type="checkbox" id="avail-${item.id}" ${item.is_available ? 'checked' : ''}> Mövcuddur</label>
          <label style="display:flex;align-items:center;gap:6px;font-size:0.85rem;color:var(--cream-dim);"><input type="checkbox" id="sig-${item.id}" ${item.is_signature ? 'checked' : ''}> İmza</label>
        </div>
        <div style="grid-column:1/-1;"><label>Qidalanma Növü</label><div class="checkbox-row" id="diet-${item.id}">${dietChecks}</div></div>
        <div style="grid-column:1/-1;"><label>Allergenlər</label><div class="checkbox-row" id="allergens-${item.id}">${allergenChecks}</div></div>
      </div>
      <div style="margin-top:14px; display:flex; gap:10px; align-items:center;">
        <button class="btn btn-primary" id="save-${item.id}" style="padding:9px 20px;">Saxla</button>
        <button class="icon-btn" id="delete-${item.id}">Sil</button>
        <span id="msg-${item.id}"></span>
      </div>
    </div>
  `;
}

async function saveItem(id) {
  const msg = document.getElementById(`msg-${id}`);
  msg.textContent = 'Saxlanılır...'; msg.className = '';
  const { error } = await sb.rpc('admin_update_item', {
    pw: ADMIN_PW,
    p_id: id,
    p_category_id: document.getElementById(`cat-${id}`).value,
    p_name: document.getElementById(`name-${id}`).value,
    p_description: document.getElementById(`desc-${id}`).value,
    p_price: parseFloat(document.getElementById(`price-${id}`).value),
    p_image_url: document.getElementById(`image-${id}`).value || null,
    p_is_available: document.getElementById(`avail-${id}`).checked,
    p_spice_level: document.getElementById(`spice-${id}`).value,
    p_diet_type: [...document.querySelectorAll(`#diet-${id} input:checked`)].map(i => i.value),
    p_allergens: [...document.querySelectorAll(`#allergens-${id} input:checked`)].map(i => i.value),
    p_is_signature: document.getElementById(`sig-${id}`).checked,
  });
  if (error) { msg.textContent = 'Xəta.'; msg.className = 'msg-err'; return; }
  msg.textContent = 'Saxlanıldı ✓'; msg.className = 'msg-ok';
}

async function deleteItem(id, name) {
  if (!confirm(`"${name}" silinsin?`)) return;
  const { error } = await sb.rpc('admin_delete_item', { pw: ADMIN_PW, p_id: id });
  if (error) { alert('Xəta baş verdi.'); return; }
  loadItems();
}
