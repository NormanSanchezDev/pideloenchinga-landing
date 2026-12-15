import type { ReactNode } from "react";
import { preload } from "react-dom";
import Image from "next/image";
import {
  ArrowUpRight, Check, Home, MapPin, PackageCheck, Search, ShoppingBag, Store, Truck,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { steps } from "@/lib/landing-content";

export function Brand({ className }: { className?: string }) {
  return (
    <span className={cn("brand", className)}>
      <Image src="/brand/isotipo-sm.webp" alt="" width={112} height={78} />
      <span>PídeloEnChinga<span className="text-primary">.</span></span>
    </span>
  );
}

export function Action({ href, children, secondary = false, compact = false }: {
  href: string;
  children: ReactNode;
  secondary?: boolean;
  compact?: boolean;
}) {
  return (
    <a
      className={cn("landing-action", secondary && "landing-action-secondary", compact && "landing-action-compact")}
      href={href}
    >
      {children}
      {secondary ? <span aria-hidden="true">↓</span> : <ArrowUpRight className="size-4" aria-hidden="true" />}
    </a>
  );
}

export function Product({ name, eager = false }: { name: string; eager?: boolean }) {
  const source = `/landing/${name}.webp`;
  const smallSource = `/landing/${name}-sm.webp`;
  const smallViewport = "(width < 48rem)";

  if (eager) {
    preload(smallSource, { as: "image", media: smallViewport, fetchPriority: "high" });
    preload(source, { as: "image", media: "(width >= 48rem)", fetchPriority: "high" });
  }

  return (
    <picture>
      <source media={smallViewport} srcSet={smallSource} />
      <Image
        src={source}
        alt=""
        width={480}
        height={480}
        loading={eager ? "eager" : "lazy"}
        fetchPriority={eager ? "high" : undefined}
      />
    </picture>
  );
}

type Screen = (typeof steps)[number]["id"];

function PhoneScreen({ screen }: { screen: Screen }) {
  switch (screen) {
    case "explora":
      return (
        <>
          <p className="mock-location"><MapPin size={13} /> Entregas cerca de ti</p>
          <p className="mock-heading">¿Qué se te<br />antoja hoy?</p>
          <div className="mock-search"><Search size={14} /> Busca un producto</div>
          <div className="mock-category-row"><span>Comida</span><span>Bebidas</span><span>Más</span></div>
          <div className="mock-feature">
            <p>Del barrio<br />a tu puerta.</p>
            <Product name="hamburguesa" />
          </div>
        </>
      );
    case "pedido":
      return (
        <>
          <p className="mock-location"><ShoppingBag size={13} /> Tu pedido</p>
          <p className="mock-heading">Todo listo.</p>
          <div className="mock-line"><Product name="hamburguesa" /><span>Hamburguesa</span><Check size={14} /></div>
          <div className="mock-line"><Product name="bebida" /><span>Bebida fría</span><Check size={14} /></div>
          <div className="mock-line"><MapPin size={16} /><span>Dirección de entrega</span></div>
          <span className="mock-button">Confirmar pedido</span>
        </>
      );
    case "recorrido":
      return (
        <>
          <p className="mock-location"><Truck size={13} /> Sigue tu pedido</p>
          <p className="mock-heading">Va en camino.</p>
          <div className="mock-map">
            <svg viewBox="0 0 180 120" aria-hidden="true">
              <path className="mock-streets" d="M5 19H175M5 47H175M5 77H175M5 105H175M27 0V120M67 0V120M111 0V120M153 0V120" />
              <path className="mock-route" d="M27 105V77H67V47H111V19H153" />
              <circle cx="153" cy="19" r="6" />
            </svg>
          </div>
          <div className="mock-line"><MapPin size={16} /><span>Rumbo a tu puerta</span></div>
        </>
      );
    case "entrega":
      return (
        <>
          <p className="mock-location"><PackageCheck size={13} /> Estado del pedido</p>
          <div className="mock-delivered"><PackageCheck size={42} /></div>
          <p className="mock-heading">Ya llegó.</p>
          <p className="mock-location">Tu pedido fue entregado.</p>
        </>
      );
  }
}

export function Phone({ screen = "explora" }: { screen?: Screen }) {
  return (
    <div className="phone" role="img" aria-label="Vista ilustrativa de PídeloEnChinga">
      <div className="phone-top"><span>PídeloEnChinga.</span><span className="phone-camera" /></div>
      <div className="phone-screen"><PhoneScreen screen={screen} /></div>
      <div className="phone-bottom">
        <Home size={14} /><Search size={14} /><Store size={14} /><ShoppingBag size={14} />
      </div>
      <span className="phone-caption">Vista ilustrativa</span>
    </div>
  );
}
