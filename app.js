const API_URL = "https://dummyjson.com/products";

let products = [];
let cart = [];

const productListEl = document.querySelector("#product-list");
const statusMessageEl = document.querySelector("#status-message");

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

async function initApp() {
    products = await fetchProducts();
    renderProducts(products);
}

initApp();