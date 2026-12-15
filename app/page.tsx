import Image from "next/image";
import { ArrowUp, MapPin } from "lucide-react";
import { HeroOrbit } from "@/components/landing/hero-orbit";
import { LandingScrollState } from "@/components/landing/landing-scroll-state";
import { MobileMenu } from "@/components/landing/mobile-menu";
import { ScrollEffects } from "@/components/landing/scroll-effects";
import { Action, Brand, Phone, PhoneScreen, Product } from "@/components/landing/visuals";
import { categories, destinations, navigation, orderHref, sections, steps } from "@/lib/landing-content";

const heroProducts = [
  { name: "hamburguesa", position: "burger" },
  { name: "pizza", position: "pizza" },
  { name: "pollo", position: "chicken" },
  { name: "bebida", position: "drink" },
  { name: "herramientas", position: "drill" },
];

function SiteHeader() {
  return (
    <header className="site-header">
      <div className="site-nav">
        <a href={`#${sections.home}`} className="site-home" aria-label="PídeloEnChinga, inicio"><Brand /></a>
        <nav className="desktop-nav" aria-label="Navegación principal">
          {navigation.map(({ href, label }) => <a key={href} href={href}>{label}</a>)}
        </nav>
        <div className="site-nav-actions">
          <Action href={orderHref} compact>Quiero pedir</Action>
          <MobileMenu />
        </div>
      </div>
    </header>
  );
}

function Hero() {
  return (
    <section id={sections.home} className="hero" aria-labelledby="hero-title">
      <div className="page-shell hero-grid">
        <div className="hero-copy">
          <p className="eyebrow">STREET COMMERCE</p>
          <h1 id="hero-title">¿Se te<br className="hero-break" /> antojó?{" "}<span>PídeloEnChinga.</span></h1>
          <p className="hero-description">Comida, herramientas y eso que te faltó. Pídelo a los comercios de tu barrio y recíbelo en tu puerta.</p>
          <div className="hero-actions">
            <Action href={orderHref}>Quiero pedir</Action>
            <Action href={`#${sections.howItWorks}`} secondary>Conoce cómo funciona</Action>
          </div>
        </div>
        <div className="hero-stage">
          <HeroOrbit>
            <div className="hero-phone" data-orbit-target>
              <div className="hero-phone-entry"><Phone /></div>
            </div>
            {heroProducts.map(({ name, position }) => (
              <div key={name} className={`hero-product hero-product-${position}`} data-orbit-product aria-hidden="true">
                <div className="hero-product-entry">
                  <div className="hero-product-float"><Product name={name} eager={position === "burger"} /></div>
                </div>
              </div>
            ))}
          </HeroOrbit>
        </div>
        <a href={`#${sections.categories}`} className="hero-next">Descubre más</a>
      </div>
    </section>
  );
}

function BreakoutCard({ category }: { category: (typeof categories)[number] }) {
  return (
    <article className="breakout-card" data-category={category.id}>
      <div className="breakout-surface" aria-hidden="true" />
      <div className="breakout-product" aria-hidden="true">
        <div data-drift="12"><Product name={category.product} /></div>
      </div>
      <div className="breakout-copy">
        <h3>{category.title}</h3>
        <p>{category.description}</p>
      </div>
    </article>
  );
}

function Categories() {
  return (
    <section id={sections.categories} className="page-shell section-space" aria-labelledby="categories-title">
      <div className="section-heading category-heading">
        <div>
          <p className="eyebrow">Más que comida</p>
          <h2 id="categories-title">Lo que necesites.<br /><span>Cuando lo necesites.</span></h2>
        </div>
        <p className="section-intro">Del antojo al pendiente. Pide lo que se pueda transportar de forma segura en la caja de un repartidor.</p>
      </div>
      <ScrollEffects scene="categories">
        <div className="bento">
          {categories.map((category) => <BreakoutCard key={category.id} category={category} />)}
        </div>
      </ScrollEffects>
    </section>
  );
}

function StreetCommerce() {
  return (
    <section id={sections.streetCommerce} className="section-space" aria-labelledby="street-title">
      <div className="page-shell street-grid">
        <div className="street-copy">
          <p className="eyebrow"><MapPin className="size-4" aria-hidden="true" /> Street Commerce</p>
          <h2 id="street-title">Tu barrio tiene<br /> de todo.<span>Nosotros te lo acercamos.</span></h2>
          <p>La tiendita, el restaurante y la ferretería de la esquina tienen mucho que ofrecer. Con PídeloEnChinga, los comercios de tu comunidad acercan sus productos a sus vecinos con ayuda de repartidores locales.</p>
          <p>Así, cada pedido mueve al barrio.</p>
        </div>
        <div className="street-image editorial-image">
          <Image src="/landing/barrio.webp" alt="Vitrina iluminada de una tienda de barrio al anochecer" fill sizes="(min-width: 1024px) 54vw, 92vw" />
        </div>
      </div>
    </section>
  );
}

function Experience() {
  return (
    <section id={sections.howItWorks} className="experience section-space" aria-labelledby="experience-title">
      <div className="page-shell">
        <div className="section-heading">
          <p className="eyebrow">Cómo funciona</p>
          <h2 id="experience-title">Del antojo <span>a tu puerta.</span></h2>
        </div>
        <ScrollEffects scene="experience">
          <ol className="story-steps">
            {steps.map((step, index) => (
              <li key={step.id} className="story-step">
                <div className="story-step-copy" data-experience-step>
                  <span className="step-number" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
                  <h3>{step.title}</h3>
                  <p>{step.description}</p>
                </div>
                <div className="story-inline"><Phone screen={step.id} /></div>
              </li>
            ))}
          </ol>
          <div className="story-stage" aria-hidden="true">
            <div className="story-sticky">
              <Phone>
                {steps.map((step) => (
                  <div key={step.id} className="story-panel" data-experience-panel><PhoneScreen screen={step.id} /></div>
                ))}
              </Phone>
            </div>
          </div>
        </ScrollEffects>
      </div>
    </section>
  );
}

const opportunities = [
  {
    title: "¿Tienes un negocio?",
    description: "Acerca tus productos a más personas de tu comunidad.",
    image: "comercio",
    alt: "Comerciante preparando una bolsa de productos en su mostrador",
    action: "Sumar mi negocio",
    href: destinations.merchant,
  },
  {
    title: "¿Quieres repartir?",
    description: "Forma parte de la red de repartidores de PídeloEnChinga.",
    image: "repartidor",
    alt: "Repartidor con casco junto a su motocicleta y caja de entregas",
    action: "Quiero repartir",
    href: destinations.courier,
  },
];

function Opportunities() {
  return (
    <section id={sections.join} className="page-shell section-space" aria-labelledby="opportunities-title">
      <div className="section-heading">
        <p className="eyebrow">Comercios y repartidores</p>
        <h2 id="opportunities-title">Aquí hay chamba<br /> <span>para todos.</span></h2>
      </div>
      <div className="opportunities">
        {opportunities.map(({ title, description, image, alt, action, href }) => (
          <article className="opportunity editorial-image" key={title}>
            <Image src={`/landing/${image}.webp`} alt={alt} fill sizes="(min-width: 768px) 46vw, 92vw" />
            <div className="opportunity-copy">
              <h3>{title}</h3>
              <p>{description}</p>
              {href && <Action href={href}>{action}</Action>}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function FinalCall() {
  return (
    <section id={sections.order} className="final-call" aria-labelledby="final-title">
      <div className="page-shell final-grid">
        <div className="final-copy">
          <h2 id="final-title">Menos vueltas.<span>Más PídeloEnChinga.</span></h2>
          <Action href={orderHref}>Quiero pedir</Action>
        </div>
        <Image className="final-mark" src="/brand/isotipo.webp" width={760} height={530} alt="Isotipo de PídeloEnChinga con una mano haciendo un chasquido" />
      </div>
    </section>
  );
}

function SiteFooter() {
  const { contact, legal, social } = destinations;
  const officialLinks = [...(contact ? [contact] : []), ...legal, ...social];

  return (
    <footer className="site-footer">
      <div className="footer-pattern" aria-hidden="true">
        {[0, 1, 2, 3].map((row) => <span key={row}>PídeloEnChinga. PídeloEnChinga. PídeloEnChinga.</span>)}
      </div>
      <div className="page-shell footer-inner">
        <div className="footer-main">
          <Brand />
          <a className="back-to-top" href={`#${sections.home}`} aria-label="Volver al inicio"><ArrowUp className="size-5" aria-hidden="true" /></a>
        </div>
        <nav className="footer-nav" aria-label="Navegación del pie de página">
          {navigation.map(({ href, label }) => <a key={href} href={href}>{label}</a>)}
        </nav>
        {officialLinks.length > 0 && (
          <nav className="footer-nav" aria-label="Información y redes">
            {officialLinks.map(({ href, label }) => <a key={href} href={href}>{label}</a>)}
          </nav>
        )}
        <p className="footer-note">PídeloEnChinga · Entregas locales en México</p>
      </div>
    </footer>
  );
}

export default function Home() {
  return (
    <>
      <a className="skip-link" href={`#${sections.content}`}>Saltar al contenido</a>
      <LandingScrollState />
      <SiteHeader />
      <main id={sections.content} className="landing-main" tabIndex={-1}>
        <Hero />
        <Categories />
        <StreetCommerce />
        <Experience />
        <Opportunities />
        <FinalCall />
      </main>
      <SiteFooter />
    </>
  );
}
