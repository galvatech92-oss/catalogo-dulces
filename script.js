const contenedor = document.getElementById("contenedorProductos");
const buscador = document.getElementById("buscador");
const filtroCategoria = document.getElementById("filtroCategoria");
const modal = document.getElementById("modalCarrito");
const cerrarModal = document.getElementById("cerrarModal");
const listaCarrito = document.getElementById("listaCarrito");
const totalCarrito = document.getElementById("totalCarrito");
const contadorCarrito = document.getElementById("contadorCarrito");
const btnCarrito = document.getElementById("btnCarrito");
const btnFinalizar = document.getElementById("btnFinalizar");
const mensajePago = document.getElementById("mensajePago");

let productos = [];
let carrito = [];

// 🧩 Cargar productos
async function cargarProductos() {
  try {
    const respuesta = await fetch("productos.json");
    productos = await respuesta.json();
    mostrarProductos(productos);
  } catch (error) {
    contenedor.innerHTML = "<p style='color:white; text-align:center;'>⚠️ No se pudieron cargar los productos.</p>";
  }
}

// 🎨 Mostrar productos
function mostrarProductos(lista) {
  contenedor.innerHTML = "";

  lista.forEach(p => {
    const tarjeta = document.createElement("div");
    tarjeta.classList.add("tarjeta");

    const imagen = document.createElement("img");
    imagen.src = p.imagen;
    imagen.alt = p.nombre;

    const nombre = document.createElement("h3");
    nombre.textContent = `${p.nombre} - $${p.precioKg}/kg`;

    const selector = document.createElement("select");
    p.presentaciones.forEach(op => {
      const option = document.createElement("option");
      option.value = op.precio;
      option.textContent = `${op.peso} - $${op.precio}`;
      selector.appendChild(option);
    });

    const precio = document.createElement("p");
    precio.textContent = `Precio: $${p.presentaciones[0].precio}`;

    selector.addEventListener("change", () => {
      precio.textContent = `Precio: $${selector.value}`;
    });

    // 🛒 Botón Agregar al carrito
    const btnCarrito = document.createElement("button");
    btnCarrito.textContent = "Agregar al carrito 🛍️";
    btnCarrito.onclick = () => {
      const pesoSeleccionado = selector.options[selector.selectedIndex].text.split(" - ")[0];
      const precioSeleccionado = parseFloat(selector.value);
      agregarAlCarrito(p, pesoSeleccionado, precioSeleccionado);
    };

    // 💬 Botón WhatsApp individual
    const btnWhats = document.createElement("button");
    btnWhats.textContent = "Comprar por WhatsApp 💬";
    btnWhats.onclick = () => {
      const pesoSeleccionado = selector.options[selector.selectedIndex].text.split(" - ")[0];
      const precioSeleccionado = selector.value;
      const mensaje = encodeURIComponent(
        `Hola 👋, quiero comprar ${pesoSeleccionado} de ${p.nombre} (${p.categoria}) a $${precioSeleccionado}.`
      );
      window.open(`https://wa.me/5215650360737?text=${mensaje}`, "_blank");
    };

    tarjeta.appendChild(imagen);
    tarjeta.appendChild(nombre);
    tarjeta.appendChild(selector);
    tarjeta.appendChild(precio);
    tarjeta.appendChild(btnCarrito);
    tarjeta.appendChild(btnWhats);

    contenedor.appendChild(tarjeta);
  });
}

// 🛒 Agregar al carrito
function agregarAlCarrito(producto, peso, precio) {
  const itemExistente = carrito.find(
    i => i.nombre === producto.nombre && i.peso === peso
  );

  if (itemExistente) {
    itemExistente.cantidad += 1;
  } else {
    carrito.push({
      nombre: producto.nombre,
      categoria: producto.categoria,
      imagen: producto.imagen,
      peso,
      precio,
      cantidad: 1
    });
  }

  actualizarCarrito();
}

// 🔄 Actualizar carrito visual
function actualizarCarrito() {
  listaCarrito.innerHTML = "";
  let total = 0;
  let totalItems = 0;

  carrito.forEach((item, index) => {
    const itemDiv = document.createElement("div");
    itemDiv.classList.add("item-carrito");

    const img = document.createElement("img");
    img.src = item.imagen;
    img.alt = item.nombre;

    const info = document.createElement("p");
    info.textContent = `${item.nombre} (${item.peso})`;

    const cantidad = document.createElement("p");
    cantidad.textContent = `x${item.cantidad}`;

    const precio = document.createElement("p");
    const subtotal = item.precio * item.cantidad;
    precio.textContent = `$${subtotal}`;

    total += subtotal;
    totalItems += item.cantidad;

    // Botón eliminar
    const btnEliminar = document.createElement("button");
    btnEliminar.textContent = "❌";
    btnEliminar.style.background = "none";
    btnEliminar.style.border = "none";
    btnEliminar.style.color = "#ff4081";
    btnEliminar.style.cursor = "pointer";
    btnEliminar.onclick = () => {
      carrito.splice(index, 1);
      actualizarCarrito();
    };

    itemDiv.appendChild(img);
    itemDiv.appendChild(info);
    itemDiv.appendChild(cantidad);
    itemDiv.appendChild(precio);
    itemDiv.appendChild(btnEliminar);

    listaCarrito.appendChild(itemDiv);
  });

  totalCarrito.textContent = `Total: $${total}`;
  contadorCarrito.textContent = totalItems;
}

// 🛒 Abrir y cerrar modal del carrito
btnCarrito.onclick = () => modal.style.display = "block";
cerrarModal.onclick = () => modal.style.display = "none";
window.onclick = e => { if (e.target === modal) modal.style.display = "none"; };

// 💬 Finalizar compra (WhatsApp + mensaje de pago)
btnFinalizar.onclick = () => {
  if (carrito.length === 0) {
    alert("Tu carrito está vacío 🛒");
    return;
  }

  let mensaje = "🛒 *Pedido completo:*\n";
  let total = 0;

  carrito.forEach(item => {
    const subtotal = item.precio * item.cantidad;
    mensaje += `- ${item.nombre} (${item.peso}) x${item.cantidad} = $${subtotal}\n`;
    total += subtotal;
  });

  mensaje += `\n💰 *Total general:* $${total}\n\nPor favor confirma tu pedido y tu método de pago.`;

  // Enviar a WhatsApp
  const mensajeCodificado = encodeURIComponent(mensaje);
  window.open(`https://wa.me/5215650360737?text=${mensajeCodificado}`, "_blank");
};

// 🔍 Buscador
buscador.addEventListener("input", () => {
  const texto = buscador.value.toLowerCase();
  const filtrados = productos.filter(p =>
    p.nombre.toLowerCase().includes(texto)
  );
  mostrarProductos(filtrados);
});

// 🧮 Filtro categoría
filtroCategoria.addEventListener("change", () => {
  const categoria = filtroCategoria.value;
  if (categoria === "todos") {
    mostrarProductos(productos);
  } else {
    const filtrados = productos.filter(p => p.categoria === categoria);
    mostrarProductos(filtrados);
  }
});

cargarProductos();
