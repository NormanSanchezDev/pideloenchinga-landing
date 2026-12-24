import { preload } from "react-dom";
import Image from "next/image";
import { Check, MapPin, Search } from "lucide-react";
import { BrandFace } from "@/components/landing/brand-face";
import { FeatureVideo } from "@/components/landing/feature-video";
import { OrderDemo } from "@/components/landing/order-demo";
import { RouteMap } from "@/components/landing/route-map";
import type { LandingMessages } from "@/lib/localizable";
import { steps } from "@/lib/landing-content";

export function BrandMark() {
  return (
    <span className="brand-mark">
      <BrandFace />
      <Image className="brand-wordmark" src="/brand/wordmark.svg" alt="" width={164} height={22} />
    </span>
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

/**
 * Illustrative app home shown in the hero.
 */
export function Phone({ copy, video = false }: PhoneCopy & { video?: boolean }) {
  const { browse, label } = copy.phone;
  return (
    <div className="phone" role="img" aria-label={label}>
      <Image className="phone-wordmark" src="/brand/wordmark.svg" alt="" width={164} height={22} />
      <p className="mock-location">{browse.location}</p>
      <p className="mock-heading">{browse.heading}</p>
      <p className="mock-search"><Search aria-hidden="true" /> {browse.search}</p>
      <p className="mock-chips">
        <span>{copy.categories.items.comida.title}</span>
        <span>{copy.categories.items.bebidas.title}</span>
        <span>{browse.more}</span>
      </p>
      <div className="mock-feature">
        {video ? <FeatureVideo source="/landing/hamburguesa.mp4" poster="/landing/hamburguesa-poster.jpg" /> : <Product name="hamburguesa" />}
      </div>
      <p className="mock-strong">{browse.feature}</p>
    </div>
  );
}

function StepContent({ step, copy }: PhoneCopy & { step: "recorrido" | "entrega" }) {
  const { tracking, delivered } = copy.phone;
  switch (step) {
    case "recorrido":
      return (
        <>
          <RouteMap />
          <p className="step-address"><MapPin aria-hidden="true" /> {tracking.destination}</p>
        </>
      );
    case "entrega":
      return (
        <div className="step-delivered">
          <span className="step-seal">
            <Product name="abarrotes" />
            <span className="step-seal-check"><Check aria-hidden="true" /></span>
          </span>
          <p className="mock-heading">{delivered.heading}</p>
          <p className="step-note">{delivered.description}</p>
        </div>
      );
  }
}

/**
 * Card that illustrates a single step with only the element that explains it.
 */
export function StepVisual({ step, copy }: PhoneCopy & { step: Screen }) {
  if (step === "explora" || step === "pedido") return <OrderDemo step={step} copy={copy} />;
  return (
    <div className="step-visual" data-step={step} role={step === "recorrido" ? "group" : "img"} aria-label={copy.phone.label}>
      <StepContent step={step} copy={copy} />
    </div>
  );
}
