const STORAGE_KEY = "masterBurguerCart";
const PRODUCT_IMAGE_MAP = Object.assign(
  {},
  window.PRODUCT_IMAGE_MAP || {},
  {
    "lahamburguesa-classico": "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=1600&q=85",
    "lahamburguesa-bacon": "https://images.unsplash.com/photo-1553979459-d2229ba7433b?auto=format&fit=crop&w=1600&q=85",
    "lahamburguesa-veggie": "https://images.unsplash.com/photo-1520072959219-c595dc870360?auto=format&fit=crop&w=1600&q=85",
    "lahamburguesa-picante": "https://images.unsplash.com/photo-1594212699903-ec8a3eca50f5?auto=format&fit=crop&w=1600&q=85",
    coca: "https://images.unsplash.com/photo-1581636625402-29b2a704ef13?auto=format&fit=crop&w=1600&q=85",
    pepsi: "https://images.unsplash.com/photo-1610873167013-2dd675d30ef4?auto=format&fit=crop&w=1600&q=85",
    guarana: "https://images.unsplash.com/photo-1560807707-8cc77767d783?auto=format&fit=crop&w=1600&q=85",
    fanta: "https://images.unsplash.com/photo-1622483767028-3f66f32aef97?auto=format&fit=crop&w=1600&q=85",
    sprite: "https://images.unsplash.com/photo-1624517452488-04869289c4ca?auto=format&fit=crop&w=1600&q=85",
    schweppes: "https://images.unsplash.com/photo-1544145945-f90425340c7e?auto=format&fit=crop&w=1600&q=85",
    "suco-laranja": "https://images.unsplash.com/photo-1613478223719-2ab802602423?auto=format&fit=crop&w=1600&q=85",
    "suco-morango": "https://images.unsplash.com/photo-1553530666-ba11a7da3888?auto=format&fit=crop&w=1600&q=85",
    "suco-maca": "https://images.unsplash.com/photo-1577234286642-fc512a5f8f11?auto=format&fit=crop&w=1600&q=85",
    "suco-limao": "https://images.unsplash.com/photo-1546173159-315724a31696?auto=format&fit=crop&w=1600&q=85",
    "suco-abacaxi": "https://images.unsplash.com/photo-1550258987-190a2d41a8ba?auto=format&fit=crop&w=1600&q=85",
    "suco-maracuja": "https://images.unsplash.com/photo-1623065422902-30a2d299bbe4?auto=format&fit=crop&w=1600&q=85",
    "suco-uva": "https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?auto=format&fit=crop&w=1600&q=85",
    "suco-melancia": "https://images.unsplash.com/photo-1587049352846-4a222e784d38?auto=format&fit=crop&w=1600&q=85",
    "agua-coco": "https://images.unsplash.com/photo-1621263764928-df1444c5e859?auto=format&fit=crop&w=1600&q=85",
    brownie: "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=1600&q=85",
    acai: "açai.webp",
    "açai": "açai.webp",
    "molho-especial": "https://images.unsplash.com/photo-1588137901633-464a99e39aa8?auto=format&fit=crop&w=1600&q=85",
    "molho-barbecue": "https://images.unsplash.com/photo-1606850246025-7fd17e7b0f1f?auto=format&fit=crop&w=1600&q=85",
    "molho-ketchup": "https://images.unsplash.com/photo-1558642452-9d2a7deb7f62?auto=format&fit=crop&w=1600&q=85",
    "molho-mostarda": "https://images.unsplash.com/photo-1600326145552-327f74b9c189?auto=format&fit=crop&w=1600&q=85",
    "molho-maionese": "https://images.unsplash.com/photo-1472476443507-c7a5948772fc?auto=format&fit=crop&w=1600&q=85",
    "molho-sriracha": "https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?auto=format&fit=crop&w=1600&q=85",
    "molho-ranch": "https://images.unsplash.com/photo-1472476443507-c7a5948772fc?auto=format&fit=crop&w=1600&q=85",
  }
);

let cart = [];
let toastTimeout = null;
let lastAddClickTime = 0;

function formatMoney(value) {
  return Number(value || 0).toFixed(2).replace(".", ",");
}

function loadCart() {
  try {
    const storedCart = localStorage.getItem(STORAGE_KEY);
    const parsedCart = storedCart ? JSON.parse(storedCart) : [];

    cart = Array.isArray(parsedCart)
      ? parsedCart.filter((item) => item && item.id && Number.isFinite(Number(item.price)))
      : [];
  } catch (error) {
    console.error("Erro ao carregar carrinho:", error);
    cart = [];
  }

  return cart;
}

function saveCart() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
  } catch (error) {
    console.error("Erro ao salvar carrinho:", error);
  }
}

function getCartTotal() {
  return cart.reduce((sum, item) => sum + Number(item.price) * Number(item.qty), 0);
}

function getCartCount() {
  return cart.reduce((sum, item) => sum + Number(item.qty), 0);
}

function getCartItems() {
  return cart.length;
}

function normalizeProductId(productId) {
  return String(productId || "").split("--")[0];
}

function getProductImage(productId) {
  return PRODUCT_IMAGE_MAP[normalizeProductId(productId)] || "";
}

function syncProductImages() {
  window.PRODUCT_IMAGE_MAP = Object.assign({}, window.PRODUCT_IMAGE_MAP || {}, PRODUCT_IMAGE_MAP);

  document.querySelectorAll(".menu-item").forEach((card) => {
    const button = card.querySelector('button[onclick*="addToCart"]');
    const image = card.querySelector(".item-image img");

    if (!button || !image) {
      return;
    }

    const onclickText = button.getAttribute("onclick") || "";
    const match = onclickText.match(/addToCart\('([^']+)'/);
    const imageUrl = match ? getProductImage(match[1]) : "";

    if (!imageUrl) {
      return;
    }

    image.src = imageUrl;
  });
}

function enhanceCartActions() {
  document.querySelectorAll(".cart-btn-clear").forEach((button) => {
    button.textContent = "Excluir Pedido";
    button.classList.add("cart-btn-delete-order");
  });
}

function getCartThumbMarkup(item) {
  const imageUrl = getProductImage(item.id);

  if (!imageUrl) {
    return '<div class="cart-item-thumb-wrap is-fallback"><span class="cart-item-thumb-fallback">MB</span></div>';
  }

  return [
    '<div class="cart-item-thumb-wrap">',
    '  <img class="cart-item-thumb" src="' + escapeHtml(imageUrl) + '" alt="' + escapeHtml(item.name) + '" loading="lazy" onerror="this.closest(\'.cart-item-thumb-wrap\').classList.add(\'is-fallback\'); this.remove();">',
    "</div>",
  ].join("");
}

function addToCart(productId, productName, productPrice) {
  loadCart();

  const normalizedPrice = Number(productPrice);
  if (!productId || !productName || !Number.isFinite(normalizedPrice)) {
    showNotification("Nao foi possivel adicionar esse item.");
    return;
  }

  const existingItem = cart.find((item) => item.id === productId);

  if (existingItem) {
    existingItem.qty += 1;
    existingItem.updatedAt = Date.now();
  } else {
    cart.push({
      id: productId,
      name: productName,
      price: normalizedPrice,
      qty: 1,
      addedAt: Date.now(),
    });
  }

  saveCart();
  updateCartDisplay();
  showNotification(productName + " adicionado ao carrinho.");
  animateCartIcon();
  highlightProduct(productId);
}

function removeFromCart(productId) {
  loadCart();

  const item = cart.find((cartItem) => cartItem.id === productId);
  cart = cart.filter((cartItem) => cartItem.id !== productId);

  saveCart();
  updateCartDisplay();

  if (item) {
    showNotification(item.name + " removido do carrinho.");
  }
}

function changeQty(productId, delta) {
  loadCart();

  const item = cart.find((cartItem) => cartItem.id === productId);
  if (!item) {
    return;
  }

  item.qty += Number(delta);

  if (item.qty <= 0) {
    removeFromCart(productId);
    return;
  }

  saveCart();
  updateCartDisplay();
  animateQuantityChange(productId);
}

function clearCart() {
  loadCart();

  if (cart.length === 0) {
    showNotification("O carrinho ja esta vazio.");
    return;
  }

  if (!window.confirm("Tem certeza que quer limpar o carrinho?")) {
    return;
  }

  cart = [];
  saveCart();
  updateCartDisplay();
  closeCart();
  showNotification("Carrinho esvaziado.");
}

function getCartContainers() {
  const containers = [];

  document.querySelectorAll(".cart-items").forEach((container) => containers.push(container));

  const cartItemsById = document.getElementById("cartItems");
  if (cartItemsById && !containers.includes(cartItemsById)) {
    containers.push(cartItemsById);
  }

  return containers;
}

function updateCartDisplay() {
  loadCart();

  const total = getCartTotal();
  const count = getCartCount();
  const firstItem = cart[0] || null;

  document.querySelectorAll("#cartCount, .cart-count").forEach((element) => {
    element.textContent = String(count);
    element.classList.remove("bounce");
    void element.offsetWidth;
    element.classList.add("bounce");
  });

  document.querySelectorAll("#cartTotal, .cart-total-value").forEach((element) => {
    element.textContent = formatMoney(total);
  });

  document.querySelectorAll(".cart-summary-count").forEach((element) => {
    const label = count === 1 ? "1 item" : String(count) + " itens";
    element.textContent = label;
  });

  document.querySelectorAll(".cart-preview-title").forEach((element) => {
    element.textContent = firstItem ? firstItem.name : "Seu pedido aparece aqui";
  });

  document.querySelectorAll(".cart-preview-meta").forEach((element) => {
    element.textContent = firstItem
      ? count === 1
        ? "1 item pronto para finalizar"
        : String(count) + " itens prontos para finalizar"
      : "Adicione produtos para liberar o checkout";
  });

  document.querySelectorAll(".cart-checkout-label").forEach((element) => {
    element.textContent = firstItem ? "Ir para pagamento" : "Escolha seus itens";
  });

  document.querySelectorAll(".cart-preview-image").forEach((element) => {
    const imageUrl = firstItem ? getProductImage(firstItem.id) : "";
    const imageWrap = element.closest(".cart-preview-image-wrap");

    element.onerror = () => {
      element.hidden = true;

      if (imageWrap) {
        imageWrap.classList.add("is-empty");
      }
    };

    if (imageUrl) {
      element.src = imageUrl;
      element.alt = firstItem.name;
      element.hidden = false;

      if (imageWrap) {
        imageWrap.classList.remove("is-empty");
      }
    } else {
      element.hidden = true;
      element.removeAttribute("src");
      element.alt = "";

      if (imageWrap) {
        imageWrap.classList.add("is-empty");
      }
    }
  });

  renderCartItems();

  const hasItems = cart.length > 0;

  document.querySelectorAll(".cart-btn-checkout, .cart-btn-delete-order, .cart-btn-clear").forEach((button) => {
    button.disabled = !hasItems;
  });

  getCartContainers().forEach((container) => {
    container.classList.toggle("empty", !hasItems);
  });

  document.querySelectorAll("#cartFloat, .cart-float, .cart-float-panel").forEach((panel) => {
    panel.classList.toggle("empty-cart", !hasItems);
  });
}

function renderCartItems() {
  const containers = getCartContainers();

  if (!containers.length) {
    return;
  }

  if (cart.length === 0) {
    containers.forEach((container) => {
      container.innerHTML = [
        '<div class="cart-empty-state">',
        '  <div class="empty-icon">Carrinho</div>',
        '  <p class="empty-title">Carrinho vazio</p>',
        '  <p class="empty-subtitle">Adicione produtos para comecar.</p>',
        "</div>",
      ].join("");
    });
    return;
  }

  const html = cart
    .map((item) => {
      return [
        '<div class="cart-item" data-product-id="' + escapeHtml(item.id) + '">',
        "  " + getCartThumbMarkup(item),
        '  <div class="cart-item-info">',
        '    <div class="cart-item-name">' + escapeHtml(item.name) + "</div>",
        '    <div class="cart-item-price">R$ ' + formatMoney(item.price) + " × " + item.qty + "</div>",
        "  </div>",
        '  <div class="cart-item-controls">',
        '    <button type="button" onclick="changeQty(\'' + escapeJs(item.id) + '\', -1)" class="qty-btn qty-minus" title="Diminuir quantidade" aria-label="Diminuir">−</button>',
        '    <span class="qty-value">' + String(item.qty) + "</span>",
        '    <button type="button" onclick="changeQty(\'' + escapeJs(item.id) + '\', 1)" class="qty-btn qty-plus" title="Adicionar quantidade" aria-label="Adicionar">+</button>',
        '    <button type="button" onclick="removeFromCart(\'' + escapeJs(item.id) + '\')" class="cart-remove-btn" title="Remover produto" aria-label="Remover">✕</button>',
        "  </div>",
        '  <div class="cart-item-subtotal">R$ ' + formatMoney(item.price * item.qty) + "</div>",
        "</div>",
      ].join("");
    })
    .join("");

  containers.forEach((container) => {
    container.innerHTML = html;
  });
}

function ensureToast() {
  let toast = document.getElementById("cartNotification");

  if (!toast) {
    toast = document.createElement("div");
    toast.id = "cartNotification";
    document.body.appendChild(toast);
  }

  return toast;
}

function showNotification(message) {
  const toast = ensureToast();

  toast.textContent = message;
  toast.style.opacity = "1";
  toast.style.transform = "translateY(0)";

  if (toastTimeout) {
    clearTimeout(toastTimeout);
  }

  toastTimeout = window.setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.transform = "translateY(10px)";
  }, 2500);
}

function highlightProduct(productId) {
  document.querySelectorAll('[data-product-id="' + cssEscape(productId) + '"]').forEach((card) => {
    card.classList.add("highlight-product");

    window.setTimeout(() => {
      card.classList.remove("highlight-product");
    }, 700);
  });
}

function animateCartIcon() {
  document.querySelectorAll(".cart-count, #cartCount").forEach((counter) => {
    counter.classList.add("shake");

    window.setTimeout(() => {
      counter.classList.remove("shake");
    }, 500);
  });
}

function animateQuantityChange(productId) {
  const item = document.querySelector('.cart-item[data-product-id="' + cssEscape(productId) + '"]');

  if (!item) {
    return;
  }

  item.classList.add("qty-update");

  window.setTimeout(() => {
    item.classList.remove("qty-update");
  }, 400);
}

function getCartPanels() {
  const panels = [];

  document.querySelectorAll(".cart-float, .cart-float-panel").forEach((panel) => {
    if (!panels.includes(panel)) {
      panels.push(panel);
    }
  });

  const cartById = document.getElementById("cartFloat");
  if (cartById && !panels.includes(cartById)) {
    panels.push(cartById);
  }

  return panels;
}

function ensureOverlay() {
  let overlay = document.getElementById("cartOverlay");

  if (!overlay) {
    overlay = document.createElement("div");
    overlay.id = "cartOverlay";
    overlay.addEventListener("click", toggleCart);
    document.body.appendChild(overlay);
  }

  return overlay;
}

function openCart() {
  const panels = getCartPanels();
  if (!panels.length) {
    return;
  }

  const overlay = ensureOverlay();

  panels.forEach((panel) => {
    panel.classList.add("show");
    panel.setAttribute("aria-hidden", "false");
  });

  overlay.classList.add("show");
  document.body.style.overflow = "hidden";
}

function closeCart() {
  const panels = getCartPanels();
  const overlay = document.getElementById("cartOverlay");

  panels.forEach((panel) => {
    panel.classList.remove("show");
    panel.setAttribute("aria-hidden", "true");
  });

  if (overlay) {
    overlay.classList.remove("show");
  }

  document.body.style.overflow = "";
}

function toggleCart() {
  const firstPanel = getCartPanels()[0];
  if (!firstPanel) {
    console.warn("Carrinho nao encontrado.");
    return;
  }

  if (firstPanel.classList.contains("show")) {
    closeCart();
  } else {
    openCart();
  }
}

function goToCheckout() {
  loadCart();

  if (cart.length === 0) {
    showNotification("Adicione produtos ao carrinho antes de finalizar.");
    return;
  }

  window.location.href = "pagamento.html";
}

function tagProductCards() {
  document.querySelectorAll("[data-product-id], .product-card, .menu-item").forEach((card) => {
    if (card.dataset.productId) {
      return;
    }

    const button = card.querySelector('button[onclick*="addToCart"]');
    if (!button) {
      return;
    }

    const onclickText = button.getAttribute("onclick") || "";
    const match = onclickText.match(/addToCart\('([^']+)'/);

    if (match) {
      card.dataset.productId = match[1];
    }
  });
}

function bindClickGuard() {
  document.addEventListener(
    "click",
    (event) => {
      if (!event.target.closest('[onclick*="addToCart"], [onclick*="addConfiguredBurger"]')) {
        return;
      }

      const now = Date.now();
      if (now - lastAddClickTime < 300) {
        event.preventDefault();
        event.stopPropagation();
        return;
      }

      lastAddClickTime = now;
    },
    true
  );
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function escapeJs(value) {
  return String(value).replace(/\\/g, "\\\\").replace(/'/g, "\\'");
}

function cssEscape(value) {
  if (window.CSS && typeof window.CSS.escape === "function") {
    return window.CSS.escape(String(value));
  }

  return String(value).replace(/"/g, '\\"');
}

function initCart() {
  loadCart();
  syncProductImages();
  enhanceCartActions();
  tagProductCards();
  updateCartDisplay();

  window.addToCart = addToCart;
  window.removeFromCart = removeFromCart;
  window.changeQty = changeQty;
  window.clearCart = clearCart;
  window.toggleCart = toggleCart;
  window.goToCheckout = goToCheckout;
  window.getCartTotal = getCartTotal;
  window.getCartCount = getCartCount;
  window.getCartItems = getCartItems;
  window.loadCart = loadCart;

  bindClickGuard();
}

document.addEventListener("DOMContentLoaded", initCart);

window.addEventListener("pageshow", () => {
  loadCart();
  updateCartDisplay();
});

window.addEventListener("storage", (event) => {
  if (event.key === STORAGE_KEY) {
    loadCart();
    updateCartDisplay();
  }
});
