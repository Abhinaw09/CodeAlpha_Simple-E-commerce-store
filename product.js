// public/js/product.js
const productId = qs('id');

async function loadProduct() {
  const container = document.getElementById('productDetail');
  if (!productId) {
    container.innerHTML = `<div class="empty-state"><h3>No product specified</h3></div>`;
    return;
  }

  try {
    const p = await api(`/products/${productId}`);
    const outOfStock = p.stock <= 0;
    const lowStock = p.stock > 0 && p.stock <= 5;

    container.innerHTML = `
      <div class="product-detail">
        <img src="${p.image_url}" alt="${escapeHtml(p.name)}" />
        <div>
          <span class="category-tag">${escapeHtml(p.category)}</span>
          <h1>${escapeHtml(p.name)}</h1>
          <div class="price-tag">${formatPrice(p.price)}</div>
          <p>${escapeHtml(p.description)}</p>
          <p class="stock-note ${lowStock ? 'low' : ''}">
            ${outOfStock ? 'Out of stock' : lowStock ? `Only ${p.stock} left in stock` : `${p.stock} in stock`}
          </p>
          <div class="qty-row">
            <label for="qtyInput" class="mono" style="font-size:0.8rem;">Qty</label>
            <input type="number" id="qtyInput" class="qty-input" value="1" min="1" max="${p.stock}" ${outOfStock ? 'disabled' : ''} />
            <button class="btn btn-primary" id="addToCartBtn" ${outOfStock ? 'disabled' : ''}>Add to cart</button>
          </div>
          <div id="detailAlert" class="alert"></div>
        </div>
      </div>
    `;

    const btn = document.getElementById('addToCartBtn');
    btn.addEventListener('click', async () => {
      const alertBox = document.getElementById('detailAlert');
      const qty = parseInt(document.getElementById('qtyInput').value, 10) || 1;
      btn.disabled = true;
      try {
        await api('/cart', {
          method: 'POST',
          body: JSON.stringify({ productId: p.id, quantity: qty })
        });
        showToast(`Added ${qty} × ${p.name} to your cart`);
        refreshCartCount();
      } catch (e) {
        if (e.message.includes('logged in')) {
          window.location.href = `/login.html?next=/product.html?id=${p.id}`;
          return;
        }
        alertBox.textContent = e.message;
        alertBox.classList.add('show');
      } finally {
        btn.disabled = false;
      }
    });
  } catch (e) {
    container.innerHTML = `<div class="empty-state"><h3>Product not found</h3><p>${escapeHtml(e.message)}</p></div>`;
  }
}

renderUserStatus();
loadProduct();
