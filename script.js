// ShopEase - Mini E-Commerce App
// Product information is stored in JavaScript objects and rendered dynamically.
const products = [
  {id:1,name:"Studio Wireless Headphones",category:"Tech",price:2499,description:"Comfortable sound for focus, travel and downtime.",emoji:"🎧",bg:"#e8e9e2",tag:"BESTSELLER"},
  {id:2,name:"Everyday Ceramic Mug",category:"Lifestyle",price:599,description:"A minimal ceramic mug for your daily ritual.",emoji:"☕",bg:"#f0e8df",tag:"POPULAR"},
  {id:3,name:"Classic Analog Watch",category:"Accessories",price:1899,description:"A clean, timeless design that goes with everything.",emoji:"⌚",bg:"#e9e9e3",tag:"NEW"},
  {id:4,name:"Portable Bluetooth Speaker",category:"Tech",price:1599,description:"Small in size, big on room-filling sound.",emoji:"🔊",bg:"#e4ebe7",tag:""},
  {id:5,name:"Canvas Everyday Tote",category:"Accessories",price:799,description:"A durable carry-all for your everyday essentials.",emoji:"👜",bg:"#efe8df",tag:"ECO PICK"},
  {id:6,name:"Desk Plant Set",category:"Lifestyle",price:499,description:"A little green touch to brighten your workspace.",emoji:"🪴",bg:"#e7eee4",tag:""},
  {id:7,name:"Mechanical Keyboard",category:"Tech",price:3299,description:"A satisfying typing experience for your setup.",emoji:"⌨️",bg:"#e8e8ed",tag:"FEATURED"},
  {id:8,name:"Minimal Sunglasses",category:"Accessories",price:999,description:"An easy finishing touch for sunny days.",emoji:"🕶️",bg:"#eee9e2",tag:""}
];

let cart = [];
const productGrid = document.getElementById("productGrid");
const cartDrawer = document.getElementById("cartDrawer");
const drawerBackdrop = document.getElementById("drawerBackdrop");
const cartItems = document.getElementById("cartItems");
const cartEmpty = document.getElementById("cartEmpty");
const cartFooter = document.getElementById("cartFooter");
const toast = document.getElementById("toast");

const formatPrice = amount => "₹" + amount.toLocaleString("en-IN");

function renderProducts(list = products) {
  productGrid.innerHTML = "";
  document.getElementById("productSummary").textContent = `${list.length} products to explore`;
  if (!list.length) {
    productGrid.innerHTML = '<div class="no-results">No products found. Try another search.</div>';
    return;
  }
  list.forEach(product => {
    const card = document.createElement("article");
    card.className = "product-card";
    card.innerHTML = `
      <div class="product-visual" style="--product-bg:${product.bg}">
        ${product.tag ? `<span class="product-tag">${product.tag}</span>` : ""}
        <span class="product-emoji" aria-hidden="true">${product.emoji}</span>
      </div>
      <div class="product-info">
        <span class="product-category">${product.category}</span>
        <div class="product-title-row"><span class="product-title">${product.name}</span><span class="product-price">${formatPrice(product.price)}</span></div>
        <p class="product-description">${product.description}</p>
        <button class="add-button" data-add="${product.id}">＋ Add to cart</button>
      </div>`;
    productGrid.appendChild(card);
  });
}

function addToCart(id) {
  const existing = cart.find(item => item.id === id);
  if (existing) existing.quantity += 1;
  else cart.push({id, quantity:1});
  updateCart();
  showToast("Added to your cart");
}

function changeQuantity(id, amount) {
  const item = cart.find(entry => entry.id === id);
  if (!item) return;
  item.quantity += amount;
  if (item.quantity <= 0) cart = cart.filter(entry => entry.id !== id);
  updateCart();
}

function removeFromCart(id) {
  cart = cart.filter(item => item.id !== id);
  updateCart();
}

function updateCart() {
  const count = cart.reduce((sum,item) => sum + item.quantity, 0);
  const total = cart.reduce((sum,item) => {
    const product = products.find(p => p.id === item.id);
    return sum + product.price * item.quantity;
  }, 0);
  document.getElementById("cartCount").textContent = count;
  document.getElementById("cartSubtotal").textContent = formatPrice(total);
  cartItems.innerHTML = "";
  cart.forEach(item => {
    const product = products.find(p => p.id === item.id);
    const row = document.createElement("div");
    row.className = "cart-item";
    row.innerHTML = `
      <div class="cart-thumb" style="--product-bg:${product.bg}">${product.emoji}</div>
      <div><h3>${product.name}</h3><small>${formatPrice(product.price)} each</small>
        <div class="quantity-control">
          <button data-quantity="${product.id}" data-change="-1" aria-label="Decrease quantity">−</button>
          <span>${item.quantity}</span>
          <button data-quantity="${product.id}" data-change="1" aria-label="Increase quantity">＋</button>
        </div>
        <button class="remove-button" data-remove="${product.id}">Remove</button>
      </div>
      <span class="item-price">${formatPrice(product.price * item.quantity)}</span>`;
    cartItems.appendChild(row);
  });
  const isEmpty = cart.length === 0;
  cartEmpty.classList.toggle("visible", isEmpty);
  cartFooter.classList.toggle("hidden", isEmpty);
  if (document.getElementById("checkoutBackdrop").classList.contains("show")) renderCheckout();
}

function openCart() {
  cartDrawer.classList.add("open");
  drawerBackdrop.classList.add("show");
  cartDrawer.setAttribute("aria-hidden","false");
}
function closeCart() {
  cartDrawer.classList.remove("open");
  drawerBackdrop.classList.remove("show");
  cartDrawer.setAttribute("aria-hidden","true");
}
function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove("show"), 2100);
}

function renderCheckout() {
  const lines = document.getElementById("checkoutLines");
  lines.innerHTML = "";
  let total = 0;
  cart.forEach(item => {
    const product = products.find(p => p.id === item.id);
    total += product.price * item.quantity;
    const line = document.createElement("div");
    line.className = "checkout-line";
    line.innerHTML = `<span>${product.name} × ${item.quantity}</span><span>${formatPrice(product.price * item.quantity)}</span>`;
    lines.appendChild(line);
  });
  document.getElementById("checkoutTotal").textContent = formatPrice(total);
}

function openCheckout() {
  if (!cart.length) return;
  renderCheckout();
  document.getElementById("checkoutBackdrop").classList.add("show");
}
function closeCheckout() {
  document.getElementById("checkoutBackdrop").classList.remove("show");
}

productGrid.addEventListener("click", event => {
  const button = event.target.closest("[data-add]");
  if (button) addToCart(Number(button.dataset.add));
});
cartItems.addEventListener("click", event => {
  const quantityButton = event.target.closest("[data-quantity]");
  const removeButton = event.target.closest("[data-remove]");
  if (quantityButton) changeQuantity(Number(quantityButton.dataset.quantity), Number(quantityButton.dataset.change));
  if (removeButton) removeFromCart(Number(removeButton.dataset.remove));
});

document.getElementById("searchInput").addEventListener("input", filterProducts);
document.getElementById("categoryFilter").addEventListener("change", filterProducts);
function filterProducts() {
  const search = document.getElementById("searchInput").value.trim().toLowerCase();
  const category = document.getElementById("categoryFilter").value;
  const filtered = products.filter(product =>
    (category === "All" || product.category === category) &&
    (product.name.toLowerCase().includes(search) || product.description.toLowerCase().includes(search))
  );
  renderProducts(filtered);
}

document.getElementById("cartToggle").addEventListener("click", openCart);
document.getElementById("closeCart").addEventListener("click", closeCart);
document.getElementById("continueShopping").addEventListener("click", closeCart);
drawerBackdrop.addEventListener("click", closeCart);
document.getElementById("checkoutButton").addEventListener("click", openCheckout);
document.getElementById("closeCheckout").addEventListener("click", closeCheckout);
document.getElementById("checkoutBackdrop").addEventListener("click", event => {
  if (event.target.id === "checkoutBackdrop") closeCheckout();
});
document.getElementById("placeDemoOrder").addEventListener("click", () => {
  cart = [];
  updateCart();
  closeCheckout();
  closeCart();
  showToast("Demo order confirmed. Thank you!");
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape") { closeCheckout(); closeCart(); }
});

renderProducts();
updateCart();
