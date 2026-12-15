
const WHATSAPP_NUMBER = "";

let products = [];
let cart = [];

const $ = (id) => document.getElementById(id);

const productGrid = $("productGrid");
const searchInput = $("searchInput");
const categoryFilter = $("categoryFilter");
const productTotal = $("productTotal");
const cartItems = $("cartItems");
const cartCount = $("cartCount");
const cartTotal = $("cartTotal");
const whatsappButton = $("whatsappButton");
const menuButton = $("menuButton");
const navigation = $("navigation");

function money(value) {
  return "$" + Number(value).toLocaleString("es-CL");
}

function getPrices(product) {
  return {
    "2 ml": Number(product.price_2ml || 0),
    "5 ml": Number(product.price_5ml || 0),
    "10 ml": Number(product.price_10ml || 0)
  };
}

function renderProducts() {
  const search = searchInput.value.trim().toLowerCase();
  const category = categoryFilter.value;

  const filtered = products.filter(product => {
    const text = [
      product.name,
      product.brand,
      product.description,
      product.category
    ].join(" ").toLowerCase();

    return text.includes(search) &&
      (category === "todos" || product.category === category);
  });

  productTotal.textContent =
    `${filtered.length} ${filtered.length === 1 ? "fragancia" : "fragancias"}`;

  if (!filtered.length) {
    productGrid.innerHTML = `
      <div class="empty-catalog">
        <span>✧</span>
        <h3>${products.length ? "No encontramos ese aroma." : "Estamos preparando algo especial."}</h3>
        <p>${products.length ? "Prueba con otra búsqueda." : "Pronto encontrarás aquí nuestra selección de fragancias."}</p>
      </div>`;
    return;
  }

  productGrid.innerHTML = filtered.map(product => {
    const prices = getPrices(product);
    const formats = Object.entries(prices)
      .filter(([, price]) => price > 0);

    return `
      <article class="product-card">
        ${product.image_url ? `
          <img class="product-image"
            src="${escapeHTML(product.image_url)}"
            alt="${escapeHTML(product.name)}"
            loading="lazy">
        ` : ""}

        <div class="product-info">
          <span class="product-category">${escapeHTML(product.category || "Otros")}</span>
          <h3>${escapeHTML(product.name)}</h3>
          <p class="product-description">${escapeHTML(product.description || "")}</p>

          <label for="format-${product.id}">Formato</label>
          <select id="format-${product.id}" class="format-select">
            ${formats.map(([format, price]) =>
              `<option value="${format}">${format} · ${money(price)}</option>`
            ).join("")}
          </select>

          <button class="add-button" data-add="${product.id}">
            Agregar a mi pedido
          </button>
        </div>
      </article>`;
  }).join("");
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

function addToCart(id) {
  const product = products.find(item => Number(item.id) === Number(id));
  if (!product) return;

  const select = $(`format-${id}`);
  if (!select) return;

  const format = select.value;
  const price = getPrices(product)[format];
  if (!price) return;

  const existing = cart.find(item =>
    Number(item.id) === Number(id) && item.format === format
  );

  if (existing) {
    existing.quantity++;
  } else {
    cart.push({
      id: product.id,
      name: product.name,
      format,
      price,
      quantity: 1
    });
  }

  renderCart();
}

function removeFromCart(id, format) {
  cart = cart.filter(item =>
    !(Number(item.id) === Number(id) && item.format === format)
  );
  renderCart();
}

function renderCart() {
  const quantity = cart.reduce((sum, item) => sum + item.quantity, 0);
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  cartCount.textContent = quantity;
  cartTotal.textContent = money(total);
  whatsappButton.disabled = cart.length === 0;

  if (!cart.length) {
    cartItems.innerHTML = "<p>Tu pedido todavía está vacío.</p>";
    return;
  }

  cartItems.innerHTML = cart.map(item => `
    <div class="cart-row">
      <span>
        ${escapeHTML(item.name)} · ${item.format}
        <br><small>Cantidad: ${item.quantity}</small>
      </span>
      <span>
        ${money(item.price * item.quantity)}
        <button class="remove-button"
          data-remove="${item.id}"
          data-format="${item.format}"
          aria-label="Eliminar producto">✕</button>
      </span>
    </div>
  `).join("");
}

async function loadProducts() {
  productGrid.innerHTML = `
    <div class="empty-catalog">
      <h3>Cargando fragancias...</h3>
    </div>`;

  try {
    const response = await fetch("/api/products", {
      cache: "no-store"
    });

    if (!response.ok) throw new Error("No se pudo cargar el catálogo");

    const data = await response.json();
    products = Array.isArray(data.products) ? data.products : [];

    renderProducts();
  } catch (error) {
    console.error(error);
    productGrid.innerHTML = `
      <div class="empty-catalog">
        <h3>No pudimos cargar el catálogo.</h3>
        <p>Inténtalo nuevamente más tarde.</p>
      </div>`;
  }
}

function sendOrder() {
  if (!WHATSAPP_NUMBER) {
    alert("Todavía falta configurar el WhatsApp de NÓRVE.");
    return;
  }

  if (!cart.length) return;

  const total = cart.reduce((sum, item) =>
    sum + item.price * item.quantity, 0
  );

  let message = "Hola, quiero consultar por este pedido de NÓRVE:\n\n";

  cart.forEach(item => {
    message += `• ${item.name} (${item.format}) x${item.quantity} - ${money(item.price * item.quantity)}\n`;
  });

  message += `\nTotal referencial: ${money(total)}`;
  message += "\nQuisiera confirmar disponibilidad y entrega.";

  window.open(
    `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`,
    "_blank"
  );
}

searchInput.addEventListener("input", renderProducts);
categoryFilter.addEventListener("change", renderProducts);

productGrid.addEventListener("click", event => {
  const button = event.target.closest("[data-add]");
  if (button) addToCart(Number(button.dataset.add));
});

cartItems.addEventListener("click", event => {
  const button = event.target.closest("[data-remove]");
  if (button) {
    removeFromCart(Number(button.dataset.remove), button.dataset.format);
  }
});

menuButton.addEventListener("click", () => {
  const open = navigation.classList.toggle("open");
  menuButton.setAttribute("aria-expanded", String(open));
  menuButton.textContent = open ? "✕" : "☰";
});

navigation.querySelectorAll("a").forEach(link => {
  link.addEventListener("click", () => {
    navigation.classList.remove("open");
    menuButton.setAttribute("aria-expanded", "false");
    menuButton.textContent = "☰";
  });
});

whatsappButton.addEventListener("click", sendOrder);

renderCart();
loadProducts();
                    
