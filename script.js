"use strict";

document.addEventListener("DOMContentLoaded", () => {
    console.log("Contenido cargado, window.jspdf es:", window.jspdf);
  const API_URL = "https://fakestoreapi.com/products";

  const productsContainer = document.getElementById("products-container");
  const cartCountSpan = document.getElementById("cart-count");
  const cartItemsContainer = document.getElementById("cart-items");
  const cartTotalSpan = document.getElementById("cart-total");
  const checkoutBtn = document.getElementById("checkoutBtn");
  const checkoutTotalSpan = document.getElementById("checkout-total");
  const checkoutForm = document.getElementById("checkoutForm");
  const alertPlaceholder = document.getElementById("liveAlertPlaceholder");
  const yearSpan = document.getElementById("year");

  const modalProductImage = document.getElementById("modalProductImage");
  const modalProductTitle = document.getElementById("modalProductTitle");
  const modalProductCategory = document.getElementById("modalProductCategory");
  const modalProductDescription = document.getElementById(
    "modalProductDescription"
  );
  const modalProductPrice = document.getElementById("modalProductPrice");
  const modalProductQuantity = document.getElementById("modalProductQuantity");
  const modalAddToCartBtn = document.getElementById("modalAddToCart");

  const productModal = new bootstrap.Modal(
    document.getElementById("productModal")
  );
  const checkoutModal = new bootstrap.Modal(
    document.getElementById("checkoutModal")
  );

  let products = [];
  let cart = [];

  // Año footer
  if (yearSpan) {
    yearSpan.textContent = new Date().getFullYear();
  }

  // Utilidades
  function showAlert(message, type = "success") {
    if (!alertPlaceholder) return;
    const wrapper = document.createElement("div");
    wrapper.innerHTML = `
      <div class="alert alert-${type} alert-dismissible fade show" role="alert">
        <span>${message}</span>
        <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Cerrar"></button>
      </div>
    `;
    alertPlaceholder.append(wrapper);

    setTimeout(() => {
      const alert = bootstrap.Alert.getOrCreateInstance(
        wrapper.querySelector(".alert")
      );
      alert.close();
    }, 4000);
  }

  function truncate(text, maxLength) {
    if (!text) return "";
    return text.length > maxLength
      ? text.slice(0, maxLength - 1) + "…"
      : text;
  }

  // LocalStorage
  function loadCart() {
    try {
      const stored = localStorage.getItem("shopmaster_cart");
      cart = stored ? JSON.parse(stored) : [];
    } catch (e) {
      cart = [];
    }
  }

  function saveCart() {
    localStorage.setItem("shopmaster_cart", JSON.stringify(cart));
  }

  // Carrito
  function calculateTotal() {
    return cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  }

  function updateCartCount() {
    const count = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCountSpan.textContent = count;
  }

  function renderCart() {
    cartItemsContainer.innerHTML = "";

    if (!cart.length) {
      cartItemsContainer.innerHTML =
        '<p class="text-muted text-center mt-3">Tu carrito está vacío 🛒</p>';
      cartTotalSpan.textContent = "$0.00";
      return;
    }

    cart.forEach((item) => {
      const wrapper = document.createElement("div");
      wrapper.className = "cart-item d-flex align-items-start justify-content-between mb-3";
      wrapper.innerHTML = `
        <div class="d-flex align-items-start me-2">
          <img src="${item.image}" alt="${item.title}" class="rounded me-2" />
          <div>
            <p class="mb-1 fw-semibold">${item.title}</p>
            <div class="d-flex align-items-center gap-2">
              <input
                type="number"
                min="1"
                class="form-control form-control-sm cart-qty-input"
                data-id="${item.id}"
                value="${item.quantity}"
                style="width: 72px;"
              />
              <span class="text-muted small">@ $${item.price.toFixed(2)}</span>
            </div>
          </div>
        </div>
        <div class="text-end">
          <p class="mb-1 fw-semibold">$${(item.price * item.quantity).toFixed(
            2
          )}</p>
          <button
            class="btn btn-sm btn-outline-danger cart-remove-btn"
            data-id="${item.id}"
            title="Eliminar"
          >
            <i class="fa-solid fa-trash"></i>
          </button>
        </div>
      `;
      cartItemsContainer.appendChild(wrapper);
    });

    cartTotalSpan.textContent = "$" + calculateTotal().toFixed(2);
  }

  function addToCart(product, quantity = 1) {
    const existing = cart.find((item) => item.id === product.id);
    if (existing) {
      existing.quantity += quantity;
    } else {
      cart.push({
        id: product.id,
        title: product.title,
        price: product.price,
        image: product.image,
        quantity,
      });
    }
    saveCart();
    updateCartCount();
    renderCart();
  }

  // Productos
  function renderProducts(list) {
    productsContainer.innerHTML =
      '<div class="col-12 text-center text-muted">Cargando productos...</div>';

    if (!Array.isArray(list) || !list.length) {
      productsContainer.innerHTML =
        '<div class="col-12"><div class="alert alert-warning">No se encontraron productos.</div></div>';
      return;
    }

    productsContainer.innerHTML = "";
    list.forEach((product) => {
      const col = document.createElement("div");
      col.className = "col-sm-6 col-md-4 col-lg-3 d-flex";
      col.innerHTML = `
        <div class="card product-card flex-fill h-100 shadow-sm border-0">
          <div class="ratio ratio-4x3">
            <img
              src="${product.image}"
              class="card-img-top p-3 object-fit-contain"
              alt="${product.title}"
            />
          </div>
          <div class="card-body d-flex flex-column">
            <h5 class="card-title product-title mb-2">${product.title}</h5>
            <p class="card-text text-muted small mb-3">
              ${truncate(product.description, 90)}
            </p>
            <div class="mt-auto d-flex justify-content-between align-items-center">
              <span class="fw-bold text-success">$${product.price.toFixed(2)}</span>
              <button
                class="btn btn-outline-primary btn-sm btn-view-more"
                data-id="${product.id}"
              >
                Ver más <i class="fa-solid fa-circle-info ms-1"></i>
              </button>
            </div>
          </div>
        </div>
      `;
      productsContainer.appendChild(col);
    });
  }

  function openProductModal(product) {
    modalProductImage.src = product.image;
    modalProductImage.alt = product.title;
    modalProductTitle.textContent = product.title;
    modalProductCategory.textContent = product.category;
    modalProductDescription.textContent = product.description;
    modalProductPrice.textContent = "$" + product.price.toFixed(2);
    modalProductQuantity.value = 1;
    modalAddToCartBtn.dataset.id = String(product.id);

    productModal.show();
  }

  // PDF Ticket (recibo térmico)
  function generateReceiptPDF(customerName) {
    if (!window.jspdf || !window.jspdf.jsPDF) {
      console.error("jsPDF no está disponible.");
      return;
    }

    const { jsPDF } = window.jspdf;

    const total = calculateTotal();
    const pageWidth = 58; // mm, ancho típico de rollo 58mm
    const margin = 4;
    const lineHeight = 4;

    // Estimación de alto según cantidad de líneas
    const linesCount = cart.reduce(
      (acc, item) => acc + 2 + Math.ceil(item.title.length / 24),
      0
    );
    const estimatedHeight = margin + 40 + linesCount * lineHeight;
    const pageHeight = Math.max(80, estimatedHeight);

    const doc = new jsPDF({
      orientation: "p",
      unit: "mm",
      format: [pageWidth, pageHeight],
    });

    doc.setFont("courier", "normal");
    doc.setFontSize(9);

    let y = margin + 2;

    // Encabezado
    doc.text("ShopMaster", pageWidth / 2, y, { align: "center" });
    y += lineHeight;
    doc.setFontSize(7);
    doc.text("Ticket de compra", pageWidth / 2, y, { align: "center" });
    y += lineHeight;

    doc.setFontSize(6);
    doc.text(`Fecha: ${new Date().toLocaleString()}`, margin, y);
    y += lineHeight;
    doc.text(`Cliente: ${customerName}`, margin, y);
    y += lineHeight * 1.5;

    const separator = "-".repeat(28);
    doc.text(separator, margin, y);
    y += lineHeight;

    doc.text("Producto", margin, y);
    y += lineHeight;
    doc.text("Cant  x  Precio   Subtotal", margin, y);
    y += lineHeight;
    doc.text(separator, margin, y);
    y += lineHeight;

    // Detalle de productos
    cart.forEach((item) => {
      const nameLines = doc.splitTextToSize(item.title, pageWidth - margin * 2);
      nameLines.forEach((line) => {
        doc.text(line, margin, y);
        y += lineHeight;
      });

      const subtotal = (item.price * item.quantity).toFixed(2);
      const line = `${String(item.quantity).padEnd(4)} x ${item.price
        .toFixed(2)
        .padEnd(7)} ${subtotal}`;
      doc.text(line, margin, y);
      y += lineHeight;
      doc.text(separator, margin, y);
      y += lineHeight;
    });

    y += lineHeight * 0.5;
    doc.setFontSize(7);
    doc.text(`TOTAL: $${total.toFixed(2)}`, margin, y);
    y += lineHeight * 2;

    doc.setFontSize(6);
    doc.text(
      "Gracias por su compra.",
      pageWidth / 2,
      y,
      { align: "center" }
    );

    doc.save("ticket-shopmaster.pdf");
  }

  // EVENTOS

  // Click en "Ver más"
  productsContainer.addEventListener("click", (e) => {
    const btn = e.target.closest(".btn-view-more");
    if (!btn) return;
    const id = Number(btn.dataset.id);
    const product = products.find((p) => p.id === id);
    if (product) openProductModal(product);
  });

  // Agregar al carrito desde modal
  modalAddToCartBtn.addEventListener("click", () => {
    const id = Number(modalAddToCartBtn.dataset.id);
    const product = products.find((p) => p.id === id);
    if (!product) return;

    let qty = parseInt(modalProductQuantity.value, 10);
    if (isNaN(qty) || qty < 1) qty = 1;

    addToCart(product, qty);
    productModal.hide();
    showAlert("Producto agregado al carrito 🛒", "success");
  });

  // Cambios en cantidades del carrito
  cartItemsContainer.addEventListener("change", (e) => {
    if (!e.target.classList.contains("cart-qty-input")) return;

    const id = Number(e.target.dataset.id);
    let qty = parseInt(e.target.value, 10);
    if (isNaN(qty) || qty < 1) {
      qty = 1;
      e.target.value = 1;
    }

    const item = cart.find((i) => i.id === id);
    if (item) {
      item.quantity = qty;
      saveCart();
      renderCart();
      updateCartCount();
    }
  });

  // Eliminar producto del carrito
  cartItemsContainer.addEventListener("click", (e) => {
    const btn = e.target.closest(".cart-remove-btn");
    if (!btn) return;

    const id = Number(btn.dataset.id);
    cart = cart.filter((item) => item.id !== id);
    saveCart();
    renderCart();
    updateCartCount();
  });

  // Ir a pagar
  checkoutBtn.addEventListener("click", () => {
    if (!cart.length) {
      showAlert(
        "Tu carrito está vacío. Agrega productos antes de pagar.",
        "warning"
      );
      return;
    }

    checkoutTotalSpan.textContent = "$" + calculateTotal().toFixed(2);
    checkoutModal.show();
  });

  // Formulario de pago
  checkoutForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const fullName = document.getElementById("fullName");
    const cardNumber = document.getElementById("cardNumber");
    const cardExpiry = document.getElementById("cardExpiry");
    const cardCvv = document.getElementById("cardCvv");

    const nameVal = fullName.value.trim();
    const cardVal = cardNumber.value.replace(/\s+/g, "");
    const expiryVal = cardExpiry.value.trim();
    const cvvVal = cardCvv.value.trim();

    if (!nameVal || !cardVal || !expiryVal || !cvvVal) {
      showAlert("Por favor completa todos los campos del pago.", "danger");
      return;
    }

    if (!/^\d{13,19}$/.test(cardVal)) {
      showAlert("Número de tarjeta inválido.", "danger");
      return;
    }

    if (!/^\d{2}\/\d{2}$/.test(expiryVal)) {
      showAlert("La fecha de vencimiento debe tener el formato MM/AA.", "danger");
      return;
    }

    if (!/^\d{3,4}$/.test(cvvVal)) {
      showAlert("Código de seguridad inválido.", "danger");
      return;
    }

    // Simulación de pago exitoso
    generateReceiptPDF(nameVal);
    showAlert(
      "Pago realizado con éxito. Tu ticket se ha descargado. ✅",
      "success"
    );

    // Limpiar carrito
    cart = [];
    saveCart();
    renderCart();
    updateCartCount();

    // Reset formulario y cerrar modal
    checkoutForm.reset();
    checkoutModal.hide();

    // Cerrar carrito si está abierto
    const offcanvasEl = document.getElementById("cartOffcanvas");
    const offcanvasInstance = bootstrap.Offcanvas.getInstance(offcanvasEl);
    if (offcanvasInstance) {
      offcanvasInstance.hide();
    }
  });

  // Inicialización
  function init() {
    loadCart();
    renderCart();
    updateCartCount();

    productsContainer.setAttribute("aria-busy", "true");

    fetch(API_URL)
      .then((res) => res.json())
      .then((data) => {
        products = data;
        renderProducts(products);
      })
      .catch((err) => {
        console.error(err);
        productsContainer.innerHTML = `
          <div class="col-12">
            <div class="alert alert-danger">
              Ocurrió un error al cargar los productos. Inténtalo nuevamente.
            </div>
          </div>
        `;
      })
      .finally(() => {
        productsContainer.setAttribute("aria-busy", "false");
      });
  }

  init();
});
