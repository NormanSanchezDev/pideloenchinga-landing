type SiteLink = { label: string; href: string };

type SiteDestinations = {
  order?: string;
  merchant?: string;
  courier?: string;
  contact?: SiteLink;
  legal: SiteLink[];
  social: SiteLink[];
};

export const siteUrl = "https://pideloenchinga.com";
export const destinations: SiteDestinations = {
  legal: [],
  social: [],
};

export const orderHref = destinations.order ?? "#como-funciona";

export const navigation: SiteLink[] = [
  { label: "Qué puedes pedir", href: "#categorias" },
  { label: "Street Commerce", href: "#street-commerce" },
  { label: "Cómo funciona", href: "#como-funciona" },
  { label: "Súmate", href: "#sumate" },
];

export const categories = [
  { id: "comida", title: "Comida", description: "De la cocina del barrio a tu mesa.", product: "hamburguesa" },
  { id: "bebidas", title: "Bebidas", description: "Algo frío para el camino.", product: "bebida" },
  { id: "abarrotes", title: "Abarrotes", description: "Lo que faltó en la despensa.", product: "abarrotes" },
  { id: "herramientas", title: "Herramientas", description: "Para arreglar eso de una vez.", product: "herramientas" },
  { id: "mascotas", title: "Mascotas", description: "También hay para tu compañero.", product: "mascotas" },
  { id: "cotidiano", title: "Uso cotidiano", description: "Esos básicos que siempre hacen falta.", product: "cotidiano" },
] as const;

export const steps = [
  { id: "explora", title: "Encuentra lo que necesitas.", description: "Explora los productos de comercios cercanos. Desde algo de comer hasta lo que te falta para terminar un arreglo." },
  { id: "pedido", title: "Realiza tu pedido.", description: "Agrega lo que necesitas, revisa tu pedido y confirma dónde quieres recibirlo." },
  { id: "recorrido", title: "Sigue su recorrido.", description: "Consulta el estado del pedido y sigue el trayecto del repartidor hacia tu dirección." },
  { id: "entrega", title: "Recíbelo.", description: "Recibe tu pedido en la puerta, directo de un comercio de tu comunidad." },
] as const;
