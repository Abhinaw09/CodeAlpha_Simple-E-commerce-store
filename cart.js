// public/js/cart.js

function cartRow(item) {
  return `
    <tr data-id="${item.cart_item_id}">
      <td>
        <div class="cart-item-info">
          <img src="${item.image_url}" alt="${escapeHtml(item.name)}" />
          <div>
            <a href="/product.html?id=${item.product_id}"><strong>${escapeHtml(item.name)}</strong></a><br/>
            <span class="mono" style="font-size:0.82rem;color:#6b6558;">${formatPrice(item.price)} each</span>
          </div>
        </div>
      </td>
      <td>
        <div class="qty-controls">
          <button class="qty-dec" aria-label="Decrease quantity">&minus;</button>
          <span class="mono">${item.quantity}</span>
          <button class="qty-inc" aria-label="Increase quantity">&plus;</button>
        </div>
      </td>
      <td class="mono">${formatPrice(item.price * item.quantity)}</td>
      <td><button class="remove-link">Remove</button></td>
    </tr>
  `;
}

async function loadCart() {
  const container = document.getElementById('cartContent');
  const user = await renderUserStatus();

  if (!user) {
    container.innerHTML = `
      <div class="empty-state">
        <h3>Please log in to view your cart</h3>
        <p><a href="/login.html?next=/cart.html" class="btn btn-primary" style="margin-top:1rem;display:inline-flex;">Log in</a></p>
      </div>`;
    return;
  }

  try {
    const cart = await api('/cart');
    if (cart.items.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <h3>Your cart is empty</h3>
          <p><a href="/index.html" class="btn btn-primary" style="margin-top:1rem;display:inline-flex;">Browse products</a></p>
        </div>`;
      return;
    }

    container.innerHTML = `
      <table class="cart-table">
        <thead>
          <tr><th>Product</th><th>Quantity</th><th>Subtotal</th><th></th></tr>
        </thead>
        <tbody id="cartRows">
          ${cart.items.map(cartRow).join('')}
        </tbody>
      </table>
      <div class="cart-summary">
        <div class="summary-box">
          <div class="summary-row"><span>Items</span><span class="mono">${cart.items.reduce((s, i) => s + i.quantity, 0)}</span></div>
          <div class="summary-row total"><span>Total</span><span>${formatPrice(cart.total)}</span></div>
          <a href="/checkout.html" class="btn btn-accent btn-block" style="margin-top:1rem;">Proceed to checkout</a>
        </div>
      </div>
    `;

    document.getElementById('cartRows').addEventListener('click', async (e) => {
      const row = e.target.closest('tr');
      if (!row) return;
      const cartItemId = row.dataset.id;

      if (e.target.classList.contains('remove-link')) {
        await api(`/cart/${cartItemId}`, { method: 'DELETE' });
        showToast('Item removed');
        loadCart();
        refreshCartCount();
      } else if (e.target.classList.contains('qty-inc') || e.target.classList.contains('qty-dec')) {
        const qtySpan = row.querySelector('.qty-controls span');
        let qty = parseInt(qtySpan.textContent, 10);
        qty += e.target.classList.contains('qty-inc') ? 1 : -1;
        try {
          await api(`/cart/${cartItemId}`, {
            method: 'PUT',
            body: JSON.stringify({ quantity: qty })
          });
          loadCart();
          refreshCartCount();
        } catch (err) {
          showToast(err.message);
        }
      }
    });
  } catch (e) {
    container.innerHTML = `<div class="empty-state"><h3>Couldn't load cart</h3><p>${escapeHtml(e.message)}</p></div>`;
  }
}

loadCart();
