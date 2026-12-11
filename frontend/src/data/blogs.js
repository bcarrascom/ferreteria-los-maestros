// Artículos del blog. El slug es el identificador que va en la URL: /blogs/mezcla-de-cemento.
// Cada artículo enlaza a los productos del catálogo que se usan para el trabajo (por código).

export const blogs = [
  {
    slug: "mezcla-de-cemento",
    titulo: "Cómo preparar una buena mezcla de cemento",
    resumen: "Proporciones, cantidad de agua y los errores más comunes al preparar mortero para pegar ladrillos o estucar.",
    fecha: "2026-11-20",
    autor: "Jorge Muñoz",
    imagen: "/img/productos/MC001.jpg",
    altImagen: "Saco de cemento gris de 25 kilos",
    introduccion: [
      "Una mezcla mal hecha se nota tarde: el muro se agrieta, el estuco se suelta o el radier se desgrana. La buena noticia es que preparar mortero no es difícil si se respetan tres cosas: la proporción, el agua y el tiempo.",
      "Para pegar ladrillos o estucar, una proporción habitual es 1 parte de cemento por 3 o 4 partes de arena, medidas con el mismo balde. Si tienes dudas sobre una obra en particular, pregúntanos en la tienda.",
    ],
    pasos: [
      "Mezcla en seco el cemento y la arena hasta que el color quede parejo, sin vetas.",
      "Haz un hoyo al centro de la mezcla, como un volcán, y agrega el agua de a poco.",
      "Revuelve desde los bordes hacia el centro. La mezcla está lista cuando queda plástica: se sostiene en la pala sin escurrir.",
      "Usa la mezcla dentro de las 2 horas siguientes. No le agregues agua cuando empiece a endurecer: pierde resistencia.",
      "Mantén húmedo el trabajo terminado durante los primeros días (curado), sobre todo en verano.",
    ],
    consejos: [
      "Guarda los sacos en un lugar seco y sobre un pallet, nunca directo en el suelo.",
      "Usa guantes: el cemento húmedo irrita la piel.",
      "Prepara solo la cantidad que alcanzas a usar. La mezcla que sobra no se recupera.",
    ],
    productos: ["MC001", "MC002"],
  },
  {
    slug: "taladro-percutor",
    titulo: "Cómo elegir y usar un taladro percutor",
    resumen: "Cuándo usar la percusión, qué broca va con cada material y cómo perforar sin trizar la cerámica.",
    fecha: "2026-12-02",
    autor: "Valentina Soto Pizarro",
    imagen: "/img/productos/HE001.jpg",
    altImagen: "Taladro percutor eléctrico",
    introduccion: [
      "El taladro percutor es la herramienta que más nos preguntan en la tienda. Además de girar, golpea la broca hacia adelante, y eso es lo que le permite perforar ladrillo y hormigón.",
      "La percusión solo se usa en materiales duros. En madera, metal o cerámica se apaga: los golpes no ayudan y pueden romper la pieza.",
    ],
    pasos: [
      "Elige la broca según el material: widia (punta de metal duro) para ladrillo y hormigón, acero rápido (HSS) para metal y broca para madera con punta de centrado.",
      "Revisa que no pasen cañerías ni cables por donde vas a perforar, sobre todo cerca de enchufes e interruptores.",
      "Marca el punto con lápiz. En cerámica, pon cinta de papel encima para que la broca no resbale.",
      "Parte a baja velocidad y sin percusión hasta abrir el agujero; después sube la velocidad y activa la percusión si el material es duro.",
      "Usa un tarugo del mismo diámetro que la broca: si la broca es de 6 mm, el tarugo también.",
    ],
    consejos: [
      "Usa lentes de seguridad: el polvo de ladrillo salta directo a los ojos.",
      "Deja que la herramienta trabaje: empujar fuerte calienta la broca y la desafila.",
      "Desenchufa el taladro antes de cambiar la broca.",
    ],
    productos: ["HE001"],
  },
];

// Devuelve el artículo con ese slug, o undefined si no existe
export function buscarBlog(slug) {
  return blogs.find((blog) => blog.slug === slug);
}
