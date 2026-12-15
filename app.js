
/* =================================
   NÓRVE - FRAGRANCE BOUTIQUE
   Aplicación principal
================================= */

// CONFIGURACIÓN
const WHATSAPP_NUMBER = ""; // Agrega tu número con código de país, sin + ni espacios.

// Catálogo inicial de demostración.
// Los precios son ejemplos, no precios reales.
const products = [
  {
    id: 1,
    name: "Aroma de muestra",
    category: "Frescos",
    description: "Una fragancia fresca para descubrir.",
    image: "https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=700&q=85",
    prices: { "2 ml": 1500, "5 ml": 3000, "10 ml": 5000 }
  },
  {
    id: 2,
    name: "Esencia nocturna",
    category: "Nocturnos",
    description: "Un carácter profundo y elegante.",
    image: "https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?auto=format&fit=crop&w=700&q=85",
    prices: { "2 ml": 1800, "5 ml": 3500, "10 ml": 6000 }
  },
  {
    id: 3,
    name: "Dulce encuentro",
    category: "Dulces",
    description: "Un perfil cálido y envolvente.",
    image: "https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=700&q=85",
    prices: { "2 ml": 1600, "5 ml": 3200, "10 ml": 5500 }
  }
];

// ESTADO
let cart = [];

// ELEMENTOS
const productGrid = document.getElementById("productGrid");
const searchInput = document.getElementById("searchInput");
const categoryFilter = document.getElementById("categoryFilter");
const productTotal = document.getElementById("productTotal");
const cartItems = document.getElementById("cartItems");
const cartCount = document.getElementById("cartCount");
const cartTotal = document.getElementById("cartTotal");
const whatsappButton = document.getElementById("whatsappButton");
const menuButton = document.getElementById("menuButton");
const navigation = document.getElementById("navigation");

// FORMATO DE PRECIO
function money(value) {
  return "$" + value.toLocaleString("es-CL");
}

// MOSTRAR CATÁLOGO
function renderProducts() {
  const search = searchInput.value.trim().toLowerCase();
  const category = categoryFilter.value;

  const filtered = products.filter(product => {
    const matchesSearch =
      product.name.toLowerCase().includes(search) ||
      product.description.toLowerCase().includes(search) ||
      product.category.toLowerCase().includes(search);

    const matchesCategory =
      category === "todos" || product.category === category;

    return matchesSearch && matchesCategory;
  });

  productTotal.textContent =
    `${filtered.length} ${filtered.length === 1 ? "fragancia" : "fragancias"}`;

  if (filtered.length === 0) {
    productGrid.innerHTML = `
      <div class="empty-catalog">
        <span>✧</span>
        <h3>No encontramos ese aroma.</h3>
        <p>Prueba con otra búsqueda.</p>
      </div>
    `;
    return;
  }

  productGrid.innerHTML = filtered.map(product => `
    <article class="product-card">
      <img
        class="product-image"
        src="${product.image}"
        alt="${product.name}"
        loading="lazy"
      >

      <div class="product-info">
        <span class="product-category">${product.category}</span>
        <h3>${product.name}</h3>
        <p class="product-description">${product.description}</p>

        <label for="format-${product.id}">Formato</label>
        <select id="format-${product.id}" class="format-select">
          ${Object.entries(product.prices).map(([format, price]) => `
            <option value="${format}">
              ${format} · ${money(price)}
            </option>
          `).join("")}
        </select>

        <button
          class="add-button"
          onclick="addToCart(${product.id})"
        >
          Agregar a mi pedido
        </button>
      </div>
    </article>
  `).join("");
}

// AGREGAR AL CARRITO
function addToCart(id) {
  const product = products.find(item => item.id === id);
  const formatSelect = document.getElementById(`format-${id}`);
  const format = formatSelect.value;
  const price = product.prices[format];

  const existing = cart.find(item =>
    item.id === id && item.format === format
  );

  if (existing) {
    existing.quantity++;
  } else {
    cart.push({
      id,
      name: product.name,
      format,
      price,
      quantity: 1
    });
  }

  renderCart();

  const button = document.querySelector(
    `.product-card button[onclick="addToCart(${id})"]`
  );

  if (button) {
    const original = button.textContent;
    button.textContent = "¡Agregado!";
    setTimeout(() => button.textContent = original, 1000);
  }
}

// ELIMINAR DEL CARRITO
function removeFromCart(id, format) {
  cart = cart.filter(item =>
    !(item.id === id && item.format === format)
  );

  renderCart();
}

// ACTUALIZAR CARRITO
function renderCart() {
  const quantity = cart.reduce(
    (sum, item) => sum + item.quantity, 0
  );

  const total = cart.reduce(
    (sum, item) => sum + item.price * item.quantity, 0
  );

  cartCount.textContent = quantity;
  cartTotal.textContent = money(total);
  whatsappButton.disabled = cart.length === 0;

  if (cart.length === 0) {
    cartItems.innerHTML = "<p>Tu pedido todavía está vacío.</p>";
    return;
  }

  cartItems.innerHTML = cart.map(item => `
    <div class="cart-row">
      <span>
        ${item.name} · ${item.format}
        <br>
        <small>Cantidad: ${item.quantity}</small>
      </span>

      <span>
        ${money(item.price * item.quantity)}
        <button
          class="remove-button"
          onclick="removeFromCart(${item.id}, '${item.format}')"
          aria-label="Eliminar producto"
        >✕</button>
      </span>
    </div>
  `).join("");
}

// ENVIAR PEDIDO POR WHATSAPP
function sendOrder() {
  if (!WHATSAPP_NUMBER) {
    alert("Todavía falta configurar el WhatsApp de NÓRVE.");
    return;
  }

  if (cart.length === 0) return;

  const total = cart.reduce(
    (sum, item) => sum + item.price * item.quantity, 0
  );

  let message = "Hola, quiero consultar por este pedido de NÓRVE:\n\n";

  cart.forEach(item => {
    message += `• ${item.name} (${item.format}) x${item.quantity} - ${money(item.price * item.quantity)}\n`;
  });

  message += `\nTotal referencial: ${money(total)}`;
  message += "\nQuisiera confirmar disponibilidad y entrega.";

  const url =
    `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;

  window.open(url, "_blank");
}

// BUSCADOR Y FILTROS
searchInput.addEventListener("input", renderProducts);
categoryFilter.addEventListener("change", renderProducts);

// MENÚ MÓVIL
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

// WHATSAPP
whatsappButton.addEventListener("click", sendOrder);

// INICIAR APLICACIÓN
renderProducts();
renderCart();

console.log("NÓRVE Boutique iniciada correctamente.");
      
