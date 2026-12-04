(function () {
  "use strict";

  var productos = [
    { id: 1, nombre: "Torta de chocolate", cat: "Tortas", precio: 55000, emoji: "🎂", img: "images/productos/torta-chocolate.jpg",
      desc: "Bizcocho húmedo de chocolate cubierto con ganache, virutas de chocolate y fresas frescas." },
    { id: 2, nombre: "Donas rellenas (x6)", cat: "Donas", precio: 21000, emoji: "🍩", img: "images/productos/donas.jpg",
      desc: "Donas esponjosas con azúcar por fuera y rellenas de arequipe, crema o mermelada." },
    { id: 3, nombre: "Dona glaseada rosa", cat: "Donas", precio: 3800, emoji: "🍩", img: "images/productos/dona-rosa.jpg",
      desc: "Clásica, suave y con glaseado de fresa y confeti." },
    { id: 4, nombre: "Dona glaseada celeste", cat: "Donas", precio: 3800, emoji: "🍩", img: "images/productos/dona-azul.jpg",
      desc: "Glaseado de vainilla con chispitas de colores." },
    { id: 5, nombre: "Croissant de mantequilla", cat: "Panadería", precio: 4500, emoji: "🥐", img: "images/productos/croissant.jpg",
      desc: "Hojaldre dorado y crocante, recién horneado." },
    { id: 6, nombre: "Mini croissants (x10)", cat: "Panadería", precio: 16000, emoji: "🥐", img: "images/productos/mini-croissants.jpg",
      desc: "Para picar en reuniones y acompañar el café." },
    { id: 7, nombre: "Dona glaseada de chocolate", cat: "Donas", precio: 3800, emoji: "🍩", img: "images/productos/dona-chocolate.jpg",
      desc: "Cobertura de chocolate oscuro con chispitas de colores sobre una masa suave y esponjosa." },
    { id: 8, nombre: "Torta de vainilla y frutos rojos", cat: "Tortas", precio: 62000, emoji: "🍰", img: "images/productos/torta-frutos-rojos.jpg",
      desc: "Bizcocho de vainilla con crema chantilly, frambuesas, arándanos y hojitas de menta." },
    { id: 9, nombre: "Tres leches (porción)", cat: "Postres", precio: 9500, emoji: "🍮", img: "images/productos/tres-leches.jpg",
      desc: "Bizcocho bañado en tres leches, con capas de crema y coco tostado por encima." },
    { id: 10, nombre: "Cupcakes (x4)", cat: "Postres", precio: 18000, emoji: "🧁", img: "images/productos/cupcakes.jpg",
      desc: "Cupcakes de vainilla cubiertos de chispitas de colores, ideales para regalar." },
    { id: 11, nombre: "Brownies (x4)", cat: "Postres", precio: 14000, emoji: "🍫", img: "images/productos/brownies.jpg",
      desc: "Húmedos por dentro, con corteza crujiente y mucho sabor a chocolate." },
    { id: 12, nombre: "Galletas con chips (x6)", cat: "Postres", precio: 12000, emoji: "🍪", img: "images/productos/galletas.jpg",
      desc: "Galletas grandes de mantequilla con chips de chocolate, doradas por fuera y suaves por dentro." }
  ];
  var carrito = {};
  var categoriaActiva = "Todos";

  var $ = function (id) { return document.getElementById(id); };
  var dinero = function (n) { return "$" + n.toLocaleString("es-CO"); };

  // Convierte el texto en algo seguro: así si alguien escribe etiquetas HTML en el formulario no se ejecutan.
  var esc = function (t) {
    var d = document.createElement("div");
    d.textContent = t;
    return d.innerHTML;
  };

  // Guarda el carrito en el navegador (localStorage) para que no se pierda si recargan la página.
  // Si el navegador no deja guardar, el carrito igual funciona mientras la página esté abierta.
  function guardar() {
    try { localStorage.setItem("kakes_carrito", JSON.stringify(carrito)); } catch (e) {}
  }

  // Lee lo que se guardó antes y borra productos que ya no existan en el catálogo.
  function cargar() {
    try { carrito = JSON.parse(localStorage.getItem("kakes_carrito")) || {}; } catch (e) { carrito = {}; }
    Object.keys(carrito).forEach(function (id) {
      if (!productos.some(function (p) { return p.id == id; })) delete carrito[id];
    });
  }

  function pintarFiltros() {
    var cats = ["Todos"].concat(productos.map(function (p) { return p.cat; })
      .filter(function (c, i, a) { return a.indexOf(c) === i; }));
    $("filtros").innerHTML = cats.map(function (c) {
      return '<button class="filtro' + (c === categoriaActiva ? ' is-active' : '') + '" data-cat="' + c + '">' + c + '</button>';
    }).join("");
  }

  // Dibuja las tarjetas del catálogo según la categoría elegida.
  // Si la foto no carga, se quita la etiqueta img y se queda el emoji de respaldo.
  function pintarProductos() {
    var lista = productos.filter(function (p) { return categoriaActiva === "Todos" || p.cat === categoriaActiva; });
    $("productos").innerHTML = lista.map(function (p) {
      return '<article class="producto">' +
        '<div class="producto__foto">' +
          '<img src="' + p.img + '" alt="' + p.nombre + '" loading="lazy" onerror="this.remove()">' +
          '<span class="producto__emoji" aria-hidden="true">' + p.emoji + '</span>' +
        '</div>' +
        '<div class="producto__info">' +
          '<span class="producto__cat">' + p.cat + '</span>' +
          '<h3>' + p.nombre + '</h3>' +
          '<p>' + p.desc + '</p>' +
          '<div class="producto__pie">' +
            '<strong>' + dinero(p.precio) + '</strong>' +
            '<button class="btn-agregar" data-add="' + p.id + '">Agregar</button>' +
          '</div>' +
        '</div></article>';
    }).join("");
  }

  // Suma o resta unidades de un producto. Si llega a cero, lo sacamos del carrito.
  function cambiar(id, delta) {
    carrito[id] = (carrito[id] || 0) + delta;
    if (carrito[id] <= 0) delete carrito[id];
    guardar();
    pintarCarrito();
  }

  // Recorre el carrito y calcula el total a pagar (precio x cantidad) y cuántas unidades hay en total.
  function totales() {
    var total = 0, unidades = 0;
    Object.keys(carrito).forEach(function (id) {
      var p = productos.find(function (x) { return x.id == id; });
      if (p) { total += p.precio * carrito[id]; unidades += carrito[id]; }
    });
    return { total: total, unidades: unidades };
  }

  // Redibuja el panel del carrito, el total y el numerito rojo del botón flotante.
  // El botón "Hacer pedido" se deshabilita si no hay nada en el carrito.
  function pintarCarrito() {
    var ids = Object.keys(carrito);
    $("itemsCarrito").innerHTML = ids.length ? ids.map(function (id) {
      var p = productos.find(function (x) { return x.id == id; });
      return '<div class="cart-item">' +
        '<span class="cart-item__emoji" aria-hidden="true">' + p.emoji + '</span>' +
        '<div class="cart-item__txt"><strong>' + p.nombre + '</strong><small>' + dinero(p.precio) + ' c/u</small></div>' +
        '<div class="cart-item__qty">' +
          '<button data-menos="' + p.id + '" aria-label="Quitar uno">−</button>' +
          '<span>' + carrito[id] + '</span>' +
          '<button data-mas="' + p.id + '" aria-label="Agregar uno">+</button>' +
        '</div>' +
        '<span class="cart-item__sub">' + dinero(p.precio * carrito[id]) + '</span>' +
      '</div>';
    }).join("") : '<p class="cart-vacio">Tu carrito está vacío. ¡Agrega algo dulce!</p>';

    var t = totales();
    $("totalCarrito").textContent = dinero(t.total);
    $("contador").textContent = t.unidades;
    $("contador").classList.toggle("is-empty", t.unidades === 0);
    $("btnPedir").disabled = t.unidades === 0;
  }

  function abrirCarrito(abrir) {
    $("panelCarrito").classList.toggle("is-open", abrir);
    $("panelCarrito").setAttribute("aria-hidden", String(!abrir));
    $("overlay").hidden = !abrir;
  }

  // Abre el formulario de datos. La fecha mínima de entrega es mañana, para no pedir cosas para hoy mismo.
  function abrirModal() {
    abrirCarrito(false);
    $("vistaForm").hidden = false;
    $("vistaOk").hidden = true;
    $("pError").textContent = "";
    var manana = new Date();
    manana.setDate(manana.getDate() + 1);
    $("pFecha").min = manana.toISOString().slice(0, 10);
    $("modalPedido").hidden = false;
  }

  function cerrarModal() { $("modalPedido").hidden = true; }

  // Valida los datos del formulario y, si todo está bien, muestra el resumen del pedido.
  // Es un pedido simulado: el número se inventa al azar y no se envía nada a ningún servidor.
  function confirmarPedido(e) {
    e.preventDefault();
    var nombre = $("pNombre").value.trim(),
        tel = $("pTelefono").value.replace(/\s/g, ""),
        dir = $("pDireccion").value.trim(),
        fecha = $("pFecha").value,
        nota = $("pNota").value.trim();

    if (nombre.length < 3)     return error("Escribe tu nombre completo.");
    if (!/^\d{10}$/.test(tel)) return error("El teléfono debe tener 10 dígitos.");
    if (dir.length < 5)        return error("Escribe la dirección de entrega.");
    if (!fecha)                return error("Elige la fecha de entrega.");

    var numero = "KK-" + Math.floor(10000 + Math.random() * 90000);
    var lineas = Object.keys(carrito).map(function (id) {
      var p = productos.find(function (x) { return x.id == id; });
      return "<li>" + carrito[id] + " × " + p.nombre + " — " + dinero(p.precio * carrito[id]) + "</li>";
    }).join("");

    $("vistaOk").innerHTML =
      '<h3>¡Pedido recibido! 🎉</h3>' +
      '<p><strong>' + numero + '</strong> · Gracias, ' + esc(nombre) + '.</p>' +
      '<ul class="resumen">' + lineas + '</ul>' +
      '<p class="resumen__total">Total: <strong>' + dinero(totales().total) + '</strong></p>' +
      '<p>Entrega: ' + esc(fecha) + ' en ' + esc(dir) + '<br>Te escribiremos al ' + esc(tel) + '.</p>' +
      (nota ? '<p>Nota: ' + esc(nota) + '</p>' : '') +
      '<button class="btn btn--primary full-width" id="btnCerrarOk">Cerrar</button>';
    $("vistaForm").hidden = true;
    $("vistaOk").hidden = false;

    carrito = {};
    guardar();
    pintarCarrito();
    $("formPedido").reset();
  }

  function error(msg) { $("pError").textContent = msg; return false; }

  // Un solo listener de clicks para toda la página (delegación de eventos).
  // Así los botones que se crean después con innerHTML también funcionan sin volver a asignarles el evento.
  document.addEventListener("click", function (e) {
    var t = e.target.closest("button");
    if (!t) return;
    if (t.dataset.add) {
      cambiar(+t.dataset.add, 1);
      t.textContent = "¡Agregado!";
      setTimeout(function () { t.textContent = "Agregar"; }, 800);
    }
    else if (t.dataset.mas)   cambiar(+t.dataset.mas, 1);
    else if (t.dataset.menos) cambiar(+t.dataset.menos, -1);
    else if (t.dataset.cat)   { categoriaActiva = t.dataset.cat; pintarFiltros(); pintarProductos(); }
    else if (t.id === "btnCarrito")    abrirCarrito(true);
    else if (t.id === "cerrarCarrito") abrirCarrito(false);
    else if (t.id === "btnVaciar")     { carrito = {}; guardar(); pintarCarrito(); }
    else if (t.id === "btnPedir")      abrirModal();
    else if (t.id === "cerrarModal" || t.id === "btnCerrarOk") cerrarModal();
  });

  $("overlay").addEventListener("click", function () { abrirCarrito(false); });
  $("formPedido").addEventListener("submit", confirmarPedido);
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") { abrirCarrito(false); cerrarModal(); }
  });

  cargar();
  pintarFiltros();
  pintarProductos();
  pintarCarrito();
})();

// Como el proyecto no tiene servidor, interceptamos el envío del formulario de contacto
// y respondemos "OK" después de 1.2 segundos para simular que el mensaje se mandó.
if (window.jQuery) {
  jQuery.ajaxTransport("+*", function (o) {
    if (o.url.indexOf("sendEmail.php") < 0) return;
    return {
      send: function (h, done) { setTimeout(function () { done(200, "success", { text: "OK" }); }, 1200); },
      abort: function () {}
    };
  });
  if (jQuery.validator) jQuery.extend(jQuery.validator.messages, {
    required: "Este campo es obligatorio.",
    email: "Escribe un correo válido.",
    minlength: jQuery.validator.format("Escribe al menos {0} caracteres.")
  });
}
