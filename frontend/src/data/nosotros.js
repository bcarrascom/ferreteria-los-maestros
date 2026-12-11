// Contenido de la página Nosotros. Está separado del componente para que Nosotros.jsx
// solo se encargue de mostrarlo (cada lista se recorre con map y una key).

export const historia = [
  {
    anio: 2004,
    titulo: "Abrimos en Rengifo 320",
    texto: "Jorge Muñoz abre la ferretería con un mesón, una bodega pequeña y unos 300 productos para los maestros del barrio.",
  },
  {
    anio: 2010,
    titulo: "Llegan los materiales de construcción",
    texto: "Ampliamos la bodega y sumamos cemento, fierro y áridos, para que una obra completa se pudiera abastecer en un solo lugar.",
  },
  {
    anio: 2016,
    titulo: "La segunda generación",
    texto: "Alex Muñoz se suma a la administración y empieza a ordenar el inventario, que hasta entonces vivía en cuadernos.",
  },
  {
    anio: 2020,
    titulo: "Pedidos por teléfono y WhatsApp",
    texto: "Llegamos a recibir entre 30 y 50 llamadas al día preguntando si había stock. Ahí supimos que necesitábamos algo mejor.",
  },
  {
    anio: 2026,
    titulo: "Tienda en línea",
    texto: "Lanzamos este sitio: el stock se ve en tiempo real, se compra en línea y se retira en la tienda.",
  },
];

export const equipo = [
  {
    nombre: "Jorge Muñoz",
    cargo: "Fundador",
    descripcion: "Maestro carpintero por más de 15 años antes de abrir la ferretería. Todavía atiende los sábados.",
  },
  {
    nombre: "Alex Muñoz Herrera",
    cargo: "Administración",
    descripcion: "Segunda generación. Está a cargo del inventario, los proveedores y la tienda en línea.",
  },
  {
    nombre: "Valentina Soto Pizarro",
    cargo: "Ventas",
    descripcion: "Prepara los pedidos para retiro y asesora a quien no sabe qué material necesita.",
  },
];

export const valores = [
  {
    nombre: "De maestro a maestro",
    descripcion: "Recomendamos lo que nosotros usaríamos en nuestra propia obra, no lo más caro.",
  },
  {
    nombre: "Honestidad con el stock",
    descripcion: "Si no lo tenemos, lo decimos. Por eso el sitio muestra el stock real de cada producto.",
  },
  {
    nombre: "Cercanía",
    descripcion: "Somos una ferretería de barrio: conocemos a nuestros clientes y sus obras.",
  },
  {
    nombre: "Calidad",
    descripcion: "Trabajamos con marcas y proveedores que conocemos desde hace años.",
  },
];

// Video de YouTube embebido (se verificó que permite insertarse en otros sitios)
export const video = {
  id: "0kYt6H7r_ew",
  titulo: "Morteros y mezclas de cemento correctos",
  autor: "Arquitecto Marcelo Seia",
};
