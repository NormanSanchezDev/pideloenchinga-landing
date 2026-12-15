import type { LandingMessages } from "./localizable/es-MX";

type SiteDestinations = {
  order?: string;
  merchant?: string;
  courier?: string;
};

export const siteUrl = "https://pideloenchinga.com";
export const destinations: SiteDestinations = {};

export const sections = {
  home: "home",
  content: "content",
  categories: "categories",
  streetCommerce: "street-commerce",
  howItWorks: "how-it-works",
  join: "join",
  order: "order",
} as const;

export const orderHref = destinations.order ?? `#${sections.howItWorks}`;

export function getNavigation(labels: LandingMessages["nav"]) {
  return (["categories", "streetCommerce", "howItWorks", "join"] as const).map((id) => ({
    label: labels[id],
    href: `#${sections[id]}`,
  }));
}

export const categories = [
  { id: "comida", product: "hamburguesa" },
  { id: "bebidas", product: "bebida" },
  { id: "abarrotes", product: "abarrotes" },
  { id: "herramientas", product: "herramientas" },
  { id: "mascotas", product: "mascotas" },
  { id: "cotidiano", product: "cotidiano" },
] as const;

export const steps = ["explora", "pedido", "recorrido", "entrega"] as const;
