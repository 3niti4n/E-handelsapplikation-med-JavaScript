const API_URL = "https://dummyjson.com/products";

let products = [];
let cart = [];

const productListEl = document.querySelector("#product-list");
const statusMessageEl = document.querySelector("#status-message");
const cartCountEl = document.querySelector("#cart-count");
const cartItemsEl = document.querySelector("#cart-items");
const cartTotalEl = document.querySelector("#cart-total");
const clearCartBtn = document.querySelector("#clear-cart-btn");
const cartToggleBtn = document.querySelector("#cart-toggle-btn");
const cartPanelEl = document.querySelector("#cart-panel");
const categoryFilter = document.getElementById("category-filter");
const sortSelect = document.getElementById("sort-select");


function setStatusMessage(message, type = "info") {
    statusMessageEl.textContent = message;

    if (!message) {
        statusMessageEl.className = "";
        return;
    }

    statusMessageEl.className = type === "error" ? "status-error" : "status-info";
}

async function fetchProducts(url = API_URL) {
    setStatusMessage("Hämtar produkter...", "info");

    try {
        const response = await fetch(url);

        if (!response.ok) {
            throw new Error(`HTTP-fel: ${response.status} ${response.statusText}`);
        }

        const data = await response.json();

        if (!data || !Array.isArray(data.products)) {
            throw new Error("Oväntat format i JSON-svaret från API:et");
        }

        setStatusMessage("");
        return data.products;
      } catch (error) {
        console.error("Fel vid hämtning av produkter:", error);
        setStatusMessage("Kunde inte ladda produkterna just nu. Kontrollera anslutningen och försök igen.", "error");
        return [];
    }
}

function renderProducts(productArray) {
    productListEl.innerHTML = "";

    if (productArray.length === 0) {
        productListEl.innerHTML = "<p>Inga produkter att visa.</p>";
        return;
    }

    for (const product of productArray) {
        const card = document.createElement("article");
        card.className = "product-card";
        card.innerHTML = `
            <img src="${product.thumbnail}" alt="${product.title}" loading="lazy" />
            <h3>${product.title}</h3>
            <p class="category">${product.category}</p>
            <p class="price">${product.price} $</p>
            <button type="button" data-id="${product.id}">Lägg i varukorg</button>
            `;
        productListEl.appendChild(card);
    }
}


const CART_STORAGE_KEY = "webshop_cart";

function loadCart() {
    try {
        const saved = localStorage.getItem(CART_STORAGE_KEY);
        return saved ? JSON.parse(saved) : [];
      } catch (error) {
        console.error("Kunde inte läsa varukorgen från localStorage:", error);
        return []; 
    }
}

function saveCart() {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
}

function addToCart(productId) {
    const id = Number(productId);
    const product = products.find((item) => item.id === id);
    if (!product) return;

    const existingItem = cart.find((item) => item.id === id);
    
    if (existingItem) {
        existingItem.quantity += 1;
      } else {
        cart.push({
            id: product.id,
            title: product.title,
            price: product.price,
            quantity: 1,
        });
    }

    saveCart();
    renderCart();
}

function updateCartQuantity(productId, delta) {
    const id = Number(productId);
    const item = cart.find((entry) => entry.id === id);
    if (!item) return;

    item.quantity += delta;

    if (item.quantity <= 0) {
        removeFromCart(id);
        return;
    }

    saveCart();
    renderCart();
}

function removeFromCart(productId) {
    const id = Number(productId);
    cart = cart.filter((item) => item.id !== id);
    saveCart();
    renderCart();
}

function clearCart() {
    cart = [];
    saveCart();
    renderCart();
}

function calculateCartTotal() {
    return cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
}

function renderCart() {
    if (!cartItemsEl || !cartTotalEl) return;

    const totalCount = cart.reduce((sum, item) => sum + item.quantity, 0);
    if (cartCountEl) cartCountEl.textContent = String(totalCount);

    cartItemsEl.innerHTML = "";

    if (cart.length === 0) {
        cartItemsEl.innerHTML = "<li class='cart-empty'>Varukorgen är tom.</li>";
        cartTotalEl.textContent = "Totalt: 0$";
        return;
    }

    for (const item of cart) {
        const li = document.createElement("li");
        li.className = "cart-item";
        const rowTotal = (item.price * item.quantity).toFixed(2);

        li.innerHTML = `
          <div class="cart-item-info">
            <strong>${item.title}</strong>
            <span>${item.price} $ × ${item.quantity} = ${rowTotal} $</span>
          </div>
          <div class="cart-item-actions">
        <button type="button" data-action="decrease" data-id="${item.id}" aria-label="Minska antal">-</button>
        <span>${item.quantity}</span>
        <button type="button" data-action="increase" data-id="${item.id}" aria-label="Öka antal">+</button>
        <button type="button" data-action="remove" data-id="${item.id}" aria-label="Ta bort vara">Ta bort</button>
      </div>
     `;
     cartItemsEl.appendChild(li);
    }

    const total = calculateCartTotal().toFixed(2);
    cartTotalEl.textContent = `Totalt: ${total} $`;
}

productListEl.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-id]");
    if (!button) return;
    addToCart(button.dataset.id);
});

cartItemsEl.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-action]");
    if (!button) return;
    
    const { action, id } = button.dataset;

    if (action === "increase") {
        updateCartQuantity(id, 1);
      } else if (action === "decrease") {
        updateCartQuantity(id, -1);
      } else if (action === "remove") {
        removeFromCart(id);
      }
});

if (clearCartBtn) {
    clearCartBtn.addEventListener("click", clearCart);
}

if (cartToggleBtn && cartPanelEl) {
    cartToggleBtn.addEventListener("click", () => {
        cartPanelEl.classList.toggle("is-open");
        cartPanelEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });
}

function populateCategories(productList) {
    const categories = [...new Set(productList.map((product) => product.category))];

    categories.forEach((category) => {
        const option = document.createElement("option");
        option.value = category;
        option.textContent = category.charAt(0).toUpperCase() + category.slice(1);
        categoryFilter.appendChild(option);
    });
}

function getFilteredAndSortedProducts() {
    const selectedCategory = categoryFilter.value;
    const sortOption = sortSelect.value;

    let result = 
      selectedCategory === "all"
         ? [...products]
         : products.filter((product) => product.category === selectedCategory);


    switch (sortOption) {
        case "price-asc":
            result.sort((a, b) => a.price - b.price);
            break;
        case "price-desc":
            result.sort((a, b) => b.price - a.price);
            break;
        case "title-asc":
            result.sort((a, b) => a.title.localeCompare(b.title, "sv"));
            break;
        case "title-desc":
            result.sort((a, b) => b.title.localeCompare(a.title, "sv"));
            break;
    }

    return result;
}

function updateProductView() {
    const filteredProducts = getFilteredAndSortedProducts();
    renderProducts(filteredProducts);
}

async function initApp() {
    cart = loadCart();
    renderCart();
    
    products = await fetchProducts();
    renderProducts(products);
    populateCategories(products);

    if (categoryFilter) {
        categoryFilter.addEventListener("change", updateProductView);
    }
    if (sortSelect) {
    sortSelect.addEventListener("change", updateProductView);
    }
}

initApp();

 