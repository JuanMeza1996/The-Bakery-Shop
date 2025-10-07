// ===== Datos base =====
const MENU = {
  dulce: [
    { nombre: "Tarta de frutillas", precio: 4500 },
    { nombre: "Brownie con nuez", precio: 3800 },
    { nombre: "Alfajor de maicena (x6)", precio: 3200 },
    { nombre: "Cheesecake", precio: 5200 }
  ],
  salado: [
    { nombre: "Chipá (12u)", precio: 3000 },
    { nombre: "Medialunas de jamón y queso (x6)", precio: 3900 },
    { nombre: "Tarta de jamón y queso", precio: 4800 },
    { nombre: "Empanadas de humita (x6)", precio: 4500 }
  ],
  agridulce: [
    { nombre: "Scones de queso y miel (x6)", precio: 3400 },
    { nombre: "Pan brioche con jamón glaseado", precio: 5600 },
    { nombre: "Sandwich agridulce (cerdo + ananá)", precio: 5100 },
    { nombre: "Rolls de canela y bacon (x4)", precio: 4300 }
  ]
};

const SUCURSALES = [
  { id: 1, nombre: "Centro", direccion: "Av. Principal 123" },
  { id: 2, nombre: "Norte",  direccion: "Calle Las Heras 455" },
  { id: 3, nombre: "Sur",    direccion: "Bv. Libertad 789" }
];

const METODOS_PAGO = [
  { id: 1, nombre: "Efectivo",     ajuste: -0.10, detalle: "10% de descuento" },
  { id: 2, nombre: "Transferencia",ajuste: -0.05, detalle: "5% de descuento" },
  { id: 3, nombre: "Tarjeta",      ajuste: +0.12, detalle: "12% de recargo" }
];

// ===== Utilidades =====
function normalizarEntrada(str) {
  return (str || "").trim().toLowerCase();
}
function pedirEntero(mensaje, minimo, maximo) {
  let valor;
  do {
    const raw = prompt(mensaje);
    if (raw === null) return null;
    valor = parseInt(raw, 10);
  } while (Number.isNaN(valor) || valor < minimo || valor > maximo);
  return valor;
}

// ===== Flujo =====
function pedirCategoria() {
  const bienvenida = "¡Bienvenido/a a mi proyecto pastelero!";
  alert(bienvenida);

  let cat;
  do {
    cat = normalizarEntrada(prompt("¿Qué categoría querés hoy?\nEscribí: dulce | salado | agridulce"));
    if (cat === null) return null;
  } while (!["dulce", "salado", "agridulce"].includes(cat));
  console.log("Categoría inicial:", cat);
  return cat;
}

function mostrarMenuDeCategoria(cat) {
  const lista = MENU[cat];
  let texto = `Categoría: ${cat.toUpperCase()}\n\nSeleccioná por número:\n`;
  lista.forEach((item, i) => texto += `${i + 1}) ${item.nombre} — $${item.precio}\n`);
  return texto;
}

function seleccionarProductos(catInicial) {
  let cat = catInicial;
  const carrito = [];

  let seguirAgregando = true;
  while (seguirAgregando) {
    // Elegir item dentro de la categoría actual
    const items = MENU[cat];
    const opcion = pedirEntero(mostrarMenuDeCategoria(cat), 1, items.length);
    if (opcion === null) break;
    const elegido = items[opcion - 1];

    const cantidad = pedirEntero(`"${elegido.nombre}"\n¿Cuántas unidades?`, 1, 99);
    if (cantidad === null) break;

    carrito.push({
      categoria: cat,
      nombre: elegido.nombre,
      precioUnitario: elegido.precio,
      cantidad,
      subtotal: elegido.precio * cantidad
    });

    const masMismaCat = confirm("¿Agregar otro producto de esta categoría?");
    if (masMismaCat) {
      continue; 
    }
    const cambiar = confirm("¿Cambiar de categoría para seguir agregando?");
    if (cambiar) {
      const nueva = (function elegirCat() {
        let c;
        do {
          c = normalizarEntrada(prompt("Elegí nueva categoría: dulce | salado | agridulce"));
          if (c === null) return null;
        } while (!["dulce", "salado", "agridulce"].includes(c));
        return c;
      })();
      if (nueva) {
        cat = nueva;           
        continue;              
      }
    }
    seguirAgregando = false;
  }

  if (!carrito.length) {
    alert("No agregaste productos.");
    return [];
  }
  console.table(carrito);
  return carrito;
}

function elegirSucursal() {
  let texto = "Elegí la sucursal para pagar/retirar:\n";
  for (const s of SUCURSALES) texto += `${s.id}) ${s.nombre} — ${s.direccion}\n`;
  const elegido = pedirEntero(texto, 1, SUCURSALES.length);
  if (elegido === null) return null;
  return SUCURSALES.find(s => s.id === elegido);
}

function elegirMetodoPago() {
  let texto = "Elegí método de pago:\n";
  for (const m of METODOS_PAGO) {
    const signo = m.ajuste > 0 ? "+" : "";
    texto += `${m.id}) ${m.nombre} — ${m.detalle} (${signo}${Math.round(m.ajuste * 100)}%)\n`;
  }
  const elegido = pedirEntero(texto, 1, METODOS_PAGO.length);
  if (elegido === null) return null;
  return METODOS_PAGO.find(m => m.id === elegido);
}

function calcularTotal(carrito) {
  return carrito.reduce((acc, it) => acc + it.subtotal, 0);
}
function aplicarAjuste(total, ajuste) {
  return Math.round(total * (1 + ajuste) * 100) / 100;
}

function mostrarResumen(carrito, sucursal, metodo, subtotal, total) {
  let r = "🧁 Resumen de compra — The Bakery Shop\n\n";
  for (const it of carrito) r += `• ${it.nombre} x${it.cantidad} — $${it.subtotal}\n`;
  r += `\nSubtotal: $${subtotal}\nMétodo de pago: ${metodo.nombre} (${metodo.detalle})\nTotal final: $${total}\n`;
  r += `\nSucursal: ${sucursal.nombre} — ${sucursal.direccion}\n`;
  alert(r);
  console.log({ subtotal, ajuste: metodo, total, carrito });
}

function iniciarSimulador() {
  const categoria = pedirCategoria();
  if (!categoria) return;

  const carrito = seleccionarProductos(categoria);
  if (!carrito.length) return;

  const sucursal = elegirSucursal();
  if (!sucursal) return;

  const metodo = elegirMetodoPago();
  if (!metodo) return;

  const subtotal = calcularTotal(carrito);
  const total = aplicarAjuste(subtotal, metodo.ajuste);
  mostrarResumen(carrito, sucursal, metodo, subtotal, total);

  alert("¡Gracias por elegir The Bakery Shop!");
}

window.addEventListener("load", () => {
  const deseaComenzar = confirm("¡Bienvenido/a a The Bakery Shop! ¿Iniciar ahora?");
  if (deseaComenzar) iniciarSimulador();
  else alert("Podés recargar la página cuando quieras para comenzar.");
});
