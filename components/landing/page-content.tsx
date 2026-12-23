import Image from "next/image";
import { Action } from "@/components/landing/actions";
import { BrowserLocaleRedirect, LocaleLink } from "@/components/landing/locale-link";
import { MobileMenu } from "@/components/landing/mobile-menu";
import { Reveal } from "@/components/landing/reveal";
import { SceneCanvas } from "@/components/landing/scene-canvas";
import { HorizontalLogo, Phone, Product } from "@/components/landing/visuals";
import { categories, destinations, getNavigation, orderHref, sections, steps } from "@/lib/landing-content";
import { locales, type LandingMessages, type Locale } from "@/lib/localizable";

type CopyProps = { copy: LandingMessages };
type LocaleProps = CopyProps & { locale: Locale };

const heroProducts = ["hamburguesa", "bebida", "herramientas"];

const opportunities = [
  { id: "merchant", image: "comercio" },
  { id: "courier", image: "repartidor" },
] as const;

function Heading({ id, heading, accent }: { id: string; heading: string; accent: string }) {
  return (
    <h2 id={id} className="section-title">
      <span>{heading}</span> <span className="accent">{accent}</span>
    </h2>
  );
}

function SiteHeader({ copy, locale }: LocaleProps) {
  const navigation = getNavigation(copy.nav);
  const languageLink = <LocaleLink locale={locale} label={copy.labels.otherLanguage} title={copy.labels.language} />;
  return (
    <header className="site-header">
      <div className="page-shell site-nav">
        <a id="site-home" href={`#${sections.home}`} className="site-home" aria-label={copy.labels.home}>
          <HorizontalLogo name="" />
        </a>
        <nav className="desktop-nav" aria-label={copy.labels.mainNav}>
          {navigation.map(({ href, label }) => <a key={href} href={href}>{label}</a>)}
          {languageLink}
        </nav>
        <div className="site-nav-actions">
          <Action id="header-order" href={orderHref}>{copy.labels.order}</Action>
          <MobileMenu links={navigation} menuLabel={copy.labels.menu} navLabel={copy.labels.mobileNav}>
            {languageLink}
            <Action href={orderHref}>{copy.labels.order}</Action>
          </MobileMenu>
        </div>
      </div>
    </header>
  );
}

function Hero({ copy }: CopyProps) {
  return (
    <section id={sections.home} className="hero" aria-labelledby="hero-title">
      <div className="page-shell hero-grid">
        <div className="hero-copy">
          <p className="eyebrow">{copy.hero.eyebrow}</p>
          <h1 id="hero-title" className="hero-title">
            <span>{copy.hero.heading}</span> <span className="accent">{copy.hero.accent}</span>
          </h1>
          <p className="section-intro">{copy.hero.description}</p>
          <div className="hero-actions">
            <Action href={orderHref}>{copy.labels.order}</Action>
            <Action href={`#${sections.howItWorks}`} secondary>{copy.hero.how}</Action>
          </div>
        </div>
        <div className="hero-art">
          <SceneCanvas scene="ambient" />
          <div className="hero-phone"><Phone copy={copy} /></div>
          <div className="hero-products" aria-hidden="true">
            {heroProducts.map((name) => (
              <div key={name} className="hero-product"><Product name={name} eager priority={name === "hamburguesa"} /></div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function Categories({ copy }: CopyProps) {
  return (
    <section id={sections.categories} className="band band-surface" aria-labelledby="categories-title">
      <div className="page-shell section-stack">
        <p className="eyebrow">{copy.categories.eyebrow}</p>
        <Heading id="categories-title" heading={copy.categories.heading} accent={copy.categories.accent} />
        <p className="section-intro">{copy.categories.intro}</p>
        <Reveal>
          <ul className="category-grid">
            {categories.map((category) => {
              const item = copy.categories.items[category.id];
              return (
                <li key={category.id} className="category-card" data-reveal>
                  <div className="category-image" aria-hidden="true"><Product name={category.product} /></div>
                  <div className="category-copy">
                    <h3>{item.title}</h3>
                    <p>{item.description}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}

function StreetCommerce({ copy }: CopyProps) {
  return (
    <section id={sections.streetCommerce} className="band" aria-labelledby="street-title">
      <Reveal>
        <div className="page-shell street-grid">
          <div className="section-stack" data-reveal>
            <p className="eyebrow">{copy.nav.streetCommerce}</p>
            <Heading id="street-title" heading={copy.street.heading} accent={copy.street.accent} />
            <p className="section-intro">{copy.street.description}</p>
            <p className="street-closing">{copy.street.closing}</p>
          </div>
          <div className="street-image" data-reveal>
            <Image src="/landing/barrio.webp" alt={copy.street.alt} fill sizes="(min-width: 64rem) 37.5rem, 92vw" />
          </div>
        </div>
      </Reveal>
    </section>
  );
}

function Experience({ copy }: CopyProps) {
  return (
    <section id={sections.howItWorks} className="band band-surface" aria-labelledby="experience-title">
      <div className="page-shell section-stack">
        <p className="eyebrow">{copy.nav.howItWorks}</p>
        <Heading id="experience-title" heading={copy.experience.heading} accent={copy.experience.accent} />
        <Reveal>
          <ol className="story-steps">
            {steps.map((step, index) => (
              <li key={step} className="story-step" data-reveal>
                <span className="step-number" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
                <h3>{copy.experience.steps[step].title}</h3>
                <p>{copy.experience.steps[step].description}</p>
                <Phone copy={copy} screen={step} />
              </li>
            ))}
          </ol>
        </Reveal>
      </div>
    </section>
  );
}

function Opportunities({ copy }: CopyProps) {
  return (
    <section id={sections.join} className="band" aria-labelledby="opportunities-title">
      <div className="page-shell section-stack">
        <p className="eyebrow">{copy.join.eyebrow}</p>
        <Heading id="opportunities-title" heading={copy.join.heading} accent={copy.join.accent} />
        <Reveal>
          <div className="opportunities">
            {opportunities.map(({ id, image }) => {
              const { title, description, alt, action } = copy.join.opportunities[id];
              const href = destinations[id];
              return (
                <article className="opportunity" key={id} data-reveal>
                  <div className="opportunity-image">
                    <Image src={`/landing/${image}.webp`} alt={alt} fill sizes="(min-width: 48rem) 37rem, 92vw" />
                  </div>
                  <div className="opportunity-copy">
                    <h3>{title}</h3>
                    <p>{description}</p>
                    {href && <Action href={href}>{action}</Action>}
                  </div>
                </article>
              );
            })}
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function FinalCall({ copy }: CopyProps) {
  return (
    <section id={sections.order} className="band final-call" aria-labelledby="final-title">
      <div className="page-shell final-grid">
        <div className="final-copy">
          <Heading id="final-title" heading={copy.final.heading} accent={copy.final.accent} />
          <Action href={orderHref}>{copy.labels.order}</Action>
        </div>
        <div id="final-fox" className="final-fox">
          <Image src="/brand/fox.svg" width={520} height={184} alt={copy.final.alt} />
          <SceneCanvas scene="fox" />
        </div>
      </div>
    </section>
  );
}

function SiteFooter({ copy, locale }: LocaleProps) {
  const navigation = getNavigation(copy.nav);

  return (
    <footer className="site-footer">
      <div className="page-shell section-stack">
        <HorizontalLogo name={copy.brand} />
        <nav className="footer-nav" aria-label={copy.labels.footerNav}>
          {navigation.map(({ href, label }) => <a key={href} href={href}>{label}</a>)}
          <LocaleLink locale={locale} label={copy.labels.otherLanguage} title={copy.labels.language} />
        </nav>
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
      {locale === "es-MX" && <BrowserLocaleRedirect />}
      <SiteHeader copy={copy} locale={locale} />
      <main id={sections.content} className="landing-main" tabIndex={-1}>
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
