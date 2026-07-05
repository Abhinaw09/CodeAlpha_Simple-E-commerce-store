// public/js/main.js — homepage logic
let allCategories = ['All'];
let activeCategory = 'All';
let searchTimeout = null;

async function loadCategories() {
  try {
    const cats = await api('/products/categories');
    allCategories = ['All', ...cats];
    renderFilters();
  } catch (e) {
    /* ignore */
  }
}

function renderFilters() {
  const container = document.getElementById('filters');
  const searchBox = document.getElementById('searchBox');
  container.querySelectorAll('.filter-btn').forEach((b) => b.remove());

  allCategories.forEach((cat) => {
    const btn = document.createElement('button');
    btn.className = 'filter-btn' + (cat === activeCategory ? ' active' : '');
    btn.textContent = cat;
    btn.addEventListener('click', () => {
      activeCategory = cat;
      renderFilters();
      loadProducts();
    });
    container.insertBefore(btn, searchBox);
  });
}

function productCard(p) {
  const outOfStock = p.stock <= 0;
  return `
    <a class="product-card" href="/product.html?id=${p.id}">
      <img src="${p.image_url}" alt="${escapeHtml(p.name)}" loading="lazy" />
      <div class="body">
        <span class="category-tag">${escapeHtml(p.category)}</span>
        <h3>${escapeHtml(p.name)}</h3>
        <div class="price-row">
          <span class="price-tag">${formatPrice(p.price)}</span>
          ${outOfStock ? '<span class="mono" style="font-size:0.75rem;color:#b3392c;">Sold out</span>' : ''}
        </div>
      </div>
    </a>
  `;
}

async function loadProducts() {
  const grid = document.getElementById('productGrid');
  grid.innerHTML = '<p>Loading products&hellip;</p>';

  const params = {};
  if (activeCategory !== 'All') params.category = activeCategory;
  const search = document.getElementById('searchBox').value.trim();
  if (search) params.search = search;

  const query = new URLSearchParams(params).toString();

  try {
    const products = await api(`/products${query ? `?${query}` : ''}`);
    if (products.length === 0) {
      grid.innerHTML = `<div class="empty-state"><h3>No products found</h3><p>Try a different search or category.</p></div>`;
      return;
    }
    grid.innerHTML = products.map(productCard).join('');
  } catch (e) {
    grid.innerHTML = `<div class="empty-state"><h3>Couldn't load products</h3><p>${escapeHtml(e.message)}</p></div>`;
  }
}

document.getElementById('searchBox').addEventListener('input', () => {
  clearTimeout(searchTimeout);
  searchTimeout = setTimeout(loadProducts, 300);
});

renderUserStatus();
loadCategories();
loadProducts();
