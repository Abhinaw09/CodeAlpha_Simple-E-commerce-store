// public/js/checkout.js

async function loadCheckout() {
  const container = document.getElementById('checkoutContent');
  const user = await renderUserStatus();

  if (!user) {
    window.location.href = '/login.html?next=/checkout.html';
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
      <div class="product-detail">
        <div>
          <h3>Order summary</h3>
          <table class="cart-table">
            <tbody>
              ${cart.items
                .map(
                  (i) => `
                <tr>
                  <td>${escapeHtml(i.name)} <span class="mono" style="color:#6b6558;">&times;${i.quantity}</span></td>
                  <td class="mono" style="text-align:right;">${formatPrice(i.price * i.quantity)}</td>
                </tr>`
                )
                .join('')}
            </tbody>
          </table>
          <div class="summary-row total"><span>Total</span><span>${formatPrice(cart.total)}</span></div>
        </div>
        <div class="form-card" style="margin:0;">
          <h2>Shipping details</h2>
          <p class="form-subtitle">Where should we send your order?</p>
          <div id="checkoutAlert" class="alert"></div>
          <form id="checkoutForm">
            <div class="field">
              <label for="shippingName">Full name</label>
              <input type="text" id="shippingName" required value="${escapeHtml(user.name)}" />
            </div>
            <div class="field">
              <label for="shippingAddress">Shipping address</label>
              <textarea id="shippingAddress" rows="3" required placeholder="Street, city, state, zip"></textarea>
            </div>
            <button type="submit" class="btn btn-accent btn-block" id="placeOrderBtn">Place order &mdash; ${formatPrice(cart.total)}</button>
          </form>
        </div>
      </div>
    `;

    document.getElementById('checkoutForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const alertBox = document.getElementById('checkoutAlert');
      alertBox.classList.remove('show');
      const btn = document.getElementById('placeOrderBtn');
      btn.disabled = true;

      try {
        const order = await api('/orders', {
          method: 'POST',
          body: JSON.stringify({
            shippingName: document.getElementById('shippingName').value.trim(),
            shippingAddress: document.getElementById('shippingAddress').value.trim()
          })
        });
        window.location.href = `/order-confirmation.html?id=${order.orderId}`;
      } catch (err) {
        alertBox.textContent = err.message;
        alertBox.classList.add('show');
        btn.disabled = false;
      }
    });
  } catch (e) {
    container.innerHTML = `<div class="empty-state"><h3>Couldn't load checkout</h3><p>${escapeHtml(e.message)}</p></div>`;
  }
}

loadCheckout();
