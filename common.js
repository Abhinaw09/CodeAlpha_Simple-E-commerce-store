// public/js/common.js
// Shared helpers used across all pages.

async function api(path, options = {}) {
  const res = await fetch(`/api${path}`, {
    headers: { 'Content-Type': 'application/json' },
    credentials: 'same-origin',
    ...options
  });
  let data = null;
  try {
    data = await res.json();
  } catch (e) {
    /* no body */
  }
  if (!res.ok) {
    throw new Error((data && data.error) || 'Something went wrong.');
  }
  return data;
}

function showToast(message) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => toast.classList.remove('show'), 2200);
}

function formatPrice(n) {
  return `$${Number(n).toFixed(2)}`;
}

async function refreshCartCount() {
  const el = document.getElementById('cartCount');
  if (!el) return;
  try {
    const cart = await api('/cart');
    const count = cart.items.reduce((sum, i) => sum + i.quantity, 0);
    el.textContent = count;
  } catch (e) {
    el.textContent = '0';
  }
}

async function renderUserStatus() {
  const el = document.getElementById('userStatus');
  if (!el) return;
  try {
    const { user } = await api('/auth/me');
    if (user) {
      el.innerHTML = `Hi, ${escapeHtml(user.name)} <button id="logoutBtn">Log out</button>`;
      document.getElementById('logoutBtn').addEventListener('click', async () => {
        await api('/auth/logout', { method: 'POST' });
        window.location.href = '/index.html';
      });
      refreshCartCount();
    } else {
      el.innerHTML = `<a href="/login.html">Log in</a> &nbsp;/&nbsp; <a href="/register.html">Sign up</a>`;
      const cc = document.getElementById('cartCount');
      if (cc) cc.textContent = '0';
    }
    return user;
  } catch (e) {
    return null;
  }
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

function qs(name) {
  return new URLSearchParams(window.location.search).get(name);
}
