import Image from "next/image";
import { MapPin } from "lucide-react";
import { Action, DiscoverLink } from "@/components/landing/actions";
import { HeroScene } from "@/components/landing/hero-scene";
import { HeroTitle } from "@/components/landing/hero-title";
import { LandingScrollState } from "@/components/landing/landing-scroll-state";
import { BrowserLocaleRedirect, LocaleLink } from "@/components/landing/locale-link";
import { MobileMenu } from "@/components/landing/mobile-menu";
import { RouteLine } from "@/components/landing/route-line";
import { ScrollEffects } from "@/components/landing/scroll-effects";
import { Brand, Phone, PhoneScreen, Product } from "@/components/landing/visuals";
import { categories, destinations, getNavigation, orderHref, sections, steps } from "@/lib/landing-content";

import { locales, type LandingMessages, type Locale } from "@/lib/localizable";

type CopyProps = { copy: LandingMessages };
type LocaleProps = CopyProps & { locale: Locale };

const heroProducts = [
  { name: "hamburguesa", position: "burger" },
  { name: "pizza", position: "pizza" },
  { name: "pollo", position: "chicken" },
  { name: "bebida", position: "drink" },
  { name: "herramientas", position: "drill" },
];

function SiteHeader({ copy }: CopyProps) {
  const navigation = getNavigation(copy.nav);
  return (
    <header className="site-header">
      <div className="site-nav">
        <a href={`#${sections.home}`} id="site-home" className="site-home" aria-label={copy.labels.home}>
          <Brand name="" />
          <Image className="site-home-compact-logo" src="/brand/logotype-no-accent.svg" alt="" width={960} height={337} />
        </a>
        <nav className="desktop-nav" aria-label={copy.labels.mainNav}>
          {navigation.map(({ href, label }) => <a key={href} href={href}>{label}</a>)}
        </nav>
        <div className="site-nav-actions">
          <Action id="header-order" href={orderHref} compact>{copy.labels.order}</Action>
          <MobileMenu links={navigation} menuLabel={copy.labels.menu} navLabel={copy.labels.mobileNav} />
        </div>
      </div>
    </header>
  );
}

function Hero({ copy }: CopyProps) {
  return (
    <section id={sections.home} className="hero" aria-labelledby="hero-title">
      <div className="page-shell hero-layout">
        <div className="hero-grid">
          <div className="hero-copy">
            <p className="eyebrow">{copy.hero.eyebrow}</p>
            <HeroTitle start={copy.hero.headingStart} end={copy.hero.headingEnd} brand={copy.brand} />
            <p className="hero-description">{copy.hero.description}</p>
            <div className="hero-actions">
              <Action href={orderHref}>{copy.labels.order}</Action>
              <Action href={`#${sections.howItWorks}`} secondary>{copy.hero.how}</Action>
            </div>
            <DiscoverLink href={`#${sections.categories}`}>{copy.hero.discover}</DiscoverLink>
          </div>
          <div className="hero-stage">
            <HeroScene>
              <div className="hero-phone" data-orbit-target data-route-origin>
                <div className="hero-phone-entry"><Phone copy={copy} /></div>
              </div>
              {heroProducts.map(({ name, position }) => (
                <div key={name} className={`hero-product hero-product-${position}`} data-orbit-product aria-hidden="true">
                  <div className="hero-product-entry">
                    <div className="hero-product-float"><Product name={name} eager priority={position === "burger"} /></div>
                  </div>
                </div>
              ))}
            </HeroScene>
          </div>
        </div>
      </div>
    </section>
  );
}

function BreakoutCard({ category, copy }: CopyProps & { category: (typeof categories)[number] }) {
  const item = copy.categories.items[category.id];
  return (
    <article className="breakout-card" data-category={category.id} data-route-card>
      <div className="breakout-surface" aria-hidden="true" />
      <div className="breakout-product" aria-hidden="true">
        <div data-drift="12"><Product name={category.product} /></div>
      </div>
      <div className="breakout-copy">
        <h3>{item.title}</h3>
        <p>{item.description}</p>
      </div>
    </article>
  );
}

function Categories({ copy }: CopyProps) {
  return (
    <section id={sections.categories} className="page-shell section-space" aria-labelledby="categories-title" data-route-cards>
      <div className="section-heading category-heading" data-route-bypass>
        <div>
          <p className="eyebrow">{copy.categories.eyebrow}</p>
          <h2 id="categories-title">{copy.categories.heading}<br /><span>{copy.categories.accent}</span></h2>
        </div>
        <p className="section-intro">{copy.categories.intro}</p>
      </div>
      <ScrollEffects scene="categories">
        <div className="bento-container">
          <div className="bento">
            {categories.map((category) => <BreakoutCard key={category.id} category={category} copy={copy} />)}
          </div>
        </div>
      </ScrollEffects>
    </section>
  );
}

function StreetCommerce({ copy }: CopyProps) {
  return (
    <section id={sections.streetCommerce} className="street section-space" aria-labelledby="street-title">
      <ScrollEffects scene="reveal">
        <div className="page-shell street-grid" data-route-cards>
          <div data-route-bypass>
            <div className="street-copy" data-reveal>
              <p className="eyebrow"><MapPin className="size-4" aria-hidden="true" /> {copy.nav.streetCommerce}</p>
              <h2 id="street-title">{copy.street.headingStart}<br /> {copy.street.headingEnd}<span>{copy.street.accent}</span></h2>
              <p>{copy.street.description}</p>
              <p>{copy.street.closing}</p>
            </div>
          </div>
          <div className="street-image editorial-image" data-parallax data-route-card>
            <Image src="/landing/barrio.webp" alt={copy.street.alt} fill sizes="(min-width: 1024px) 54vw, 92vw" />
          </div>
        </div>
      </ScrollEffects>
    </section>
  );
}

function Experience({ copy }: CopyProps) {
  return (
    <section id={sections.howItWorks} className="experience section-space" aria-labelledby="experience-title" data-route-lane>
      <div className="page-shell story-container">
        <div className="section-heading">
          <p className="eyebrow">{copy.nav.howItWorks}</p>
          <h2 id="experience-title">{copy.experience.heading} <span>{copy.experience.accent}</span></h2>
        </div>
        <ScrollEffects scene="experience">
          <ol className="story-steps">
            {steps.map((step, index) => (
              <li key={step} className="story-step">
                <div className="story-step-copy" data-experience-step>
                  <span className="step-number" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
                  <h3>{copy.experience.steps[step].title}</h3>
                  <p>{copy.experience.steps[step].description}</p>
                </div>
                <div className="story-inline"><Phone copy={copy} screen={step} /></div>
              </li>
            ))}
          </ol>
          <div className="story-stage" aria-hidden="true">
            <div className="story-sticky">
              <Phone copy={copy}>
                {steps.map((step) => (
                  <div key={step} className="story-panel" data-experience-panel><PhoneScreen copy={copy} screen={step} /></div>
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
  { id: "merchant", image: "comercio" },
  { id: "courier", image: "repartidor" },
] as const;

function Opportunities({ copy }: CopyProps) {
  return (
    <section id={sections.join} className="page-shell section-space" aria-labelledby="opportunities-title" data-route-cards>
      <div className="section-heading" data-route-bypass>
        <p className="eyebrow">{copy.join.eyebrow}</p>
        <h2 id="opportunities-title">{copy.join.heading}<br /> <span>{copy.join.accent}</span></h2>
      </div>
      <ScrollEffects scene="reveal">
        <div className="opportunities">
          {opportunities.map(({ id, image }) => {
            const { title, description, alt, action } = copy.join.opportunities[id];
            const href = destinations[id];
            return (
              <article className="opportunity editorial-image" key={title} data-parallax data-route-card>
                <Image src={`/landing/${image}.webp`} alt={alt} fill sizes="(min-width: 768px) 46vw, 92vw" />
                <div className="opportunity-copy">
                  <h3>{title}</h3>
                  <p>{description}</p>
                  {href && <Action href={href}>{action}</Action>}
                </div>
              </article>
            );
          })}
        </div>
      </ScrollEffects>
    </section>
  );
}

function FinalCall({ copy }: CopyProps) {
  return (
    <section id={sections.order} className="final-call" aria-labelledby="final-title">
      <ScrollEffects scene="reveal">
        <div className="page-shell final-grid">
          <div className="final-copy" data-reveal>
            <h2 id="final-title">{copy.final.heading}<span>{copy.final.accent}</span></h2>
            <Action href={orderHref}>{copy.labels.order}</Action>
          </div>
          <div className="final-arrival" data-route-end>
            <Image className="final-mark" src="/brand/pet.svg" width={1007} height={810} alt={copy.final.alt} />
          </div>
        </div>
      </ScrollEffects>
    </section>
  );
}

function SiteFooter({ copy, locale }: LocaleProps) {
  const navigation = getNavigation(copy.nav);

  return (
    <footer className="site-footer">
      <div className="footer-pattern" aria-hidden="true">
        {Array.from({ length: 12 }, (_, row) => <span key={row}>{(`${copy.brand}. `).repeat(10)}</span>)}
      </div>
      <div className="page-shell footer-inner">
        <div className="footer-main">
          <div className="footer-brand">
            <Image className="footer-pet" src="/brand/pet.svg" width={1007} height={810} alt="" />
            <Brand name={copy.brand} />
          </div>
        </div>
        <nav className="footer-nav" aria-label={copy.labels.footerNav}>
          {navigation.map(({ href, label }) => <a key={href} href={href}>{label}</a>)}
        </nav>
        <LocaleLink locale={locale} label={copy.labels.otherLanguage} title={copy.labels.language} />
        <p className="footer-note">{copy.footer.note}</p>
      </div>
    </footer>
  );
}

export function LandingPage({ locale }: { locale: Locale }) {
  const copy = locales[locale].messages;
  return (
    <>
      <a className="skip-link" href={`#${sections.content}`}>{copy.labels.skip}</a>
      <LandingScrollState />
      {locale === "es-MX" && <BrowserLocaleRedirect />}
      <SiteHeader copy={copy} />
      <main id={sections.content} className="landing-main" tabIndex={-1}>
        <RouteLine />
        <Hero copy={copy} />
        <Categories copy={copy} />
        <StreetCommerce copy={copy} />
        <Experience copy={copy} />
        <Opportunities copy={copy} />
        <FinalCall copy={copy} />
      </main>
      <SiteFooter copy={copy} locale={locale} />
    </>
  );
}
