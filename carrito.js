(() => {
  const claveCarrito = 'quiteña-carrito-v1';
  const telefonoTienda = '593995629133';
  const productos = {
    camiseta: { nombre: 'Camiseta Oversize', precio: 20 },
    vestido: { nombre: 'Vestido corto', precio: 35 }
  };

  const formulario = document.getElementById('formulario-pedido');
  const listaCarrito = document.getElementById('lista-carrito');
  const mensajeCarrito = document.getElementById('mensaje-carrito');

  function leerCarrito() {
    const guardado = localStorage.getItem(claveCarrito);
    if (!guardado) return [];

    const carrito = JSON.parse(guardado);
    if (!Array.isArray(carrito)) {
      throw new Error('El carrito guardado no tiene un formato valido.');
    }

    return carrito.map((articulo) => {
      if (
        !articulo ||
        !productos[articulo.id] ||
        !Number.isInteger(articulo.cantidad) ||
        articulo.cantidad < 1
      ) {
        throw new Error('Hay un articulo invalido en el carrito.');
      }

      return { id: articulo.id, cantidad: articulo.cantidad };
    });
  }

  function guardarCarrito(carrito) {
    localStorage.setItem(claveCarrito, JSON.stringify(carrito));
    actualizarPagina();
  }

  function actualizarPagina() {
    const carrito = leerCarrito();
    const cantidadTotal = carrito.reduce((suma, articulo) => suma + articulo.cantidad, 0);

    document.querySelectorAll('[data-contador-carrito]').forEach((contador) => {
      contador.textContent = cantidadTotal;
    });

    if (!listaCarrito) return;

    listaCarrito.replaceChildren();
    const carritoVacio = document.getElementById('carrito-vacio');
    const total = document.getElementById('total-carrito');
    const botonEnviar = formulario && formulario.querySelector('[type="submit"]');
    let precioTotal = 0;

    carrito.forEach((articulo) => {
      const producto = productos[articulo.id];
      const subtotal = producto.precio * articulo.cantidad;
      precioTotal += subtotal;

      const fila = document.createElement('li');
      fila.className = 'linea-carrito';

      const descripcion = document.createElement('span');
      descripcion.textContent = `${producto.nombre} x ${articulo.cantidad} — $${subtotal}`;

      const controles = document.createElement('div');
      controles.className = 'controles-cantidad';
      controles.append(
        crearBoton('−', 'cambiar-cantidad', articulo.id, -1, `Quitar una unidad de ${producto.nombre}`),
        crearBoton('+', 'cambiar-cantidad', articulo.id, 1, `Agregar una unidad de ${producto.nombre}`),
        crearBoton('Quitar', 'quitar-producto', articulo.id, null, `Quitar ${producto.nombre} del carrito`)
      );

      fila.append(descripcion, controles);
      listaCarrito.append(fila);
    });

    if (carritoVacio) carritoVacio.hidden = carrito.length > 0;
    if (total) total.textContent = `Total: $${precioTotal}`;
    if (botonEnviar) botonEnviar.disabled = carrito.length === 0;
  }

  function crearBoton(texto, accion, id, cambio, etiqueta) {
    const boton = document.createElement('button');
    boton.type = 'button';
    boton.textContent = texto;
    boton.setAttribute('aria-label', etiqueta);
    boton.dataset.accionCarrito = accion;
    boton.dataset.productoId = id;
    if (cambio !== null) boton.dataset.cambio = cambio;
    return boton;
  }

  document.querySelectorAll('[data-agregar-carrito]').forEach((boton) => {
    boton.addEventListener('click', () => {
      const id = boton.dataset.agregarCarrito;
      if (!productos[id]) throw new Error(`Producto desconocido: ${id}`);

      const carrito = leerCarrito();
      const existente = carrito.find((articulo) => articulo.id === id);
      if (existente) {
        existente.cantidad += 1;
      } else {
        carrito.push({ id, cantidad: 1 });
      }

      guardarCarrito(carrito);
      if (mensajeCarrito) mensajeCarrito.textContent = 'Producto agregado al carrito.';
    });
  });

  if (listaCarrito) {
    listaCarrito.addEventListener('click', (evento) => {
      const boton = evento.target.closest('[data-accion-carrito]');
      if (!boton) return;

      const { accionCarrito, productoId } = boton.dataset;
      let carrito = leerCarrito();

      if (accionCarrito === 'quitar-producto') {
        carrito = carrito.filter((articulo) => articulo.id !== productoId);
      } else {
        const articulo = carrito.find((item) => item.id === productoId);
        if (!articulo) return;
        articulo.cantidad += Number(boton.dataset.cambio);
        if (articulo.cantidad < 1) {
          carrito = carrito.filter((item) => item.id !== productoId);
        }
      }

      guardarCarrito(carrito);
    });
  }

  if (formulario) {
    formulario.addEventListener('submit', (evento) => {
      evento.preventDefault();
      const carrito = leerCarrito();
      if (carrito.length === 0) return;

      const datos = new FormData(formulario);
      const total = carrito.reduce(
        (suma, articulo) => suma + productos[articulo.id].precio * articulo.cantidad,
        0
      );
      const mensaje = [
        'Hola, quiero realizar este pedido en QUITEÑA +593:',
        ...carrito.map((articulo) => {
          const producto = productos[articulo.id];
          return `- ${producto.nombre} x ${articulo.cantidad}: $${producto.precio * articulo.cantidad}`;
        }),
        `Total: $${total}`,
        `Nombre: ${datos.get('nombre')}`,
        `WhatsApp: ${datos.get('whatsapp')}`,
        `Direccion: ${datos.get('direccion')}`
      ].join('\n');

      window.open(
        `https://wa.me/${telefonoTienda}?text=${encodeURIComponent(mensaje)}`,
        '_blank',
        'noopener,noreferrer'
      );
    });
  }

  actualizarPagina();
})();
