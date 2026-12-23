import { preload } from "react-dom";
import Image from "next/image";
import { ArrowRight, Check, MapPin, Search } from "lucide-react";
import type { LandingMessages } from "@/lib/localizable";
import { steps } from "@/lib/landing-content";

export function HorizontalLogo({ name }: { name: string }) {
  return <Image className="logo-horizontal" src="/brand/logo-horizontal.svg" alt={name} width={307} height={40} />;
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
          <p className="mock-location">{browse.location}</p>
          <p className="mock-heading">{browse.heading}</p>
          <p className="mock-search"><Search aria-hidden="true" /> {browse.search}</p>
          <p className="mock-chips">
            <span>{copy.categories.items.comida.title}</span>
            <span>{copy.categories.items.bebidas.title}</span>
            <span>{browse.more}</span>
          </p>
          <div className="mock-feature"><Product name="hamburguesa" /></div>
          <p className="mock-strong">{browse.feature}</p>
        </>
      );
    case "pedido":
      return (
        <>
          <p className="mock-location">{order.location}</p>
          <p className="mock-heading">{order.heading}</p>
          <p className="mock-line"><Product name="hamburguesa" /><span>{order.burger}</span></p>
          <p className="mock-line"><Product name="bebida" /><span>{order.drink}</span></p>
          <p className="mock-location">{order.address}</p>
          <p className="mock-button">{order.confirm} <ArrowRight aria-hidden="true" /></p>
        </>
      );
    case "recorrido":
      return (
        <>
          <p className="mock-location">{tracking.location}</p>
          <p className="mock-heading">{tracking.heading}</p>
          <div className="mock-status" data-status="tracking"><MapPin aria-hidden="true" /></div>
          <p className="mock-strong">{tracking.destination}</p>
        </>
      );
    case "entrega":
      return (
        <>
          <p className="mock-location">{delivered.location}</p>
          <p className="mock-heading">{delivered.heading}</p>
          <div className="mock-status" data-status="delivered"><Check aria-hidden="true" /></div>
          <p className="mock-strong">{delivered.description}</p>
        </>
      );
  }
}

export function Phone({ copy, screen = "explora" }: PhoneCopy & { screen?: Screen }) {
  return (
    <div className="phone" role="img" aria-label={copy.phone.label}>
      <Image className="phone-wordmark" src="/brand/wordmark.svg" alt="" width={164} height={22} />
      <PhoneScreen copy={copy} screen={screen} />
      <p className="phone-caption">{copy.phone.caption}</p>
    </div>
  );
}
