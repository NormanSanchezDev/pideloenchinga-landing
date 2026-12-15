import type { ReactNode } from "react";
import { preload } from "react-dom";
import Image from "next/image";
import {
  Check, Home, MapPin, PackageCheck, Search, ShoppingBag, Store, Truck,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { LandingMessages } from "@/lib/localizable";
import { steps } from "@/lib/landing-content";

export function Brand({ name, className }: { name: string; className?: string }) {
  return (
    <span className={cn("brand", className)}>
      <Image src="/brand/isotipo-sm.webp" alt="" width={112} height={78} />
      <span>{name}<span className="text-primary">.</span></span>
    </span>
  );
}

export function Action({ href, children, secondary = false, compact = false, id }: {
  href: string;
  id?: string;
  children: ReactNode;
  secondary?: boolean;
  compact?: boolean;
}) {
  return (
    <a
      className={cn("landing-action", secondary && "landing-action-secondary", compact && "landing-action-compact")}
      href={href}
      id={id}
    >
      {children}
    </a>
  );
}

export function Product({ name, eager = false, priority = false }: { name: string; eager?: boolean; priority?: boolean }) {
  const source = `/landing/${name}.webp`;
  const smallSource = `/landing/${name}-sm.webp`;
  const smallViewport = "(width < 48rem)";

  if (priority) {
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
        loading={eager || priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : undefined}
      />
    </picture>
  );
}

type Screen = (typeof steps)[number];
type PhoneCopy = { copy: LandingMessages };

export function PhoneScreen({ screen, copy }: PhoneCopy & { screen: Screen }) {
  const { browse, order, tracking, delivered } = copy.phone;
  switch (screen) {
    case "explora":
      return (
        <>
          <p className="mock-location"><MapPin size={13} /> {browse.location}</p>
          <p className="mock-heading">{browse.headingStart}<br />{browse.headingEnd}</p>
          <div className="mock-search"><Search size={14} /> {browse.search}</div>
          <div className="mock-category-row"><span>{copy.categories.items.comida.title}</span><span>{copy.categories.items.bebidas.title}</span><span>{browse.more}</span></div>
          <div className="mock-feature">
            <p>{browse.featureStart}<br />{browse.featureEnd}</p>
            <Product name="hamburguesa" />
          </div>
        </>
      );
    case "pedido":
      return (
        <>
          <p className="mock-location"><ShoppingBag size={13} /> {order.location}</p>
          <p className="mock-heading">{order.heading}</p>
          <div className="mock-line"><Product name="hamburguesa" /><span>{order.burger}</span><Check size={14} /></div>
          <div className="mock-line"><Product name="bebida" /><span>{order.drink}</span><Check size={14} /></div>
          <div className="mock-line"><MapPin size={16} /><span>{order.address}</span></div>
          <span className="mock-button">{order.confirm}</span>
        </>
      );
    case "recorrido":
      return (
        <>
          <p className="mock-location"><Truck size={13} /> {tracking.location}</p>
          <p className="mock-heading">{tracking.heading}</p>
          <div className="mock-map">
            <svg viewBox="0 0 180 120" aria-hidden="true">
              <path className="mock-streets" d="M5 19H175M5 47H175M5 77H175M5 105H175M27 0V120M67 0V120M111 0V120M153 0V120" />
              <path className="mock-route" d="M27 105V77H67V47H111V19H153" />
              <circle cx="153" cy="19" r="6" />
            </svg>
          </div>
          <div className="mock-line"><MapPin size={16} /><span>{tracking.destination}</span></div>
        </>
      );
    case "entrega":
      return (
        <>
          <p className="mock-location"><PackageCheck size={13} /> {delivered.location}</p>
          <div className="mock-delivered"><PackageCheck size={42} /></div>
          <p className="mock-heading">{delivered.heading}</p>
          <p className="mock-location">{delivered.description}</p>
        </>
      );
  }
}

export function Phone({ copy, screen = "explora", children }: PhoneCopy & { screen?: Screen; children?: ReactNode }) {
  return (
    <div className="phone" role="img" aria-label={copy.phone.label}>
      <div className="phone-top"><span>{copy.brand}.</span><span className="phone-camera" /></div>
      <div className="phone-screen">{children ?? <PhoneScreen copy={copy} screen={screen} />}</div>
      <div className="phone-bottom">
        <Home size={14} /><Search size={14} /><Store size={14} /><ShoppingBag size={14} />
      </div>
      <span className="phone-caption">{copy.phone.caption}</span>
    </div>
  );
}
