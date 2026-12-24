import Image from "next/image";
import { ArrowUp, Bike, Mail, MessageCircle, Store } from "lucide-react";
import { Action } from "@/components/landing/actions";
import { ContactDialog } from "@/components/landing/contact-dialog";
import { HeroTitle } from "@/components/landing/hero-title";
import { BrowserLocaleRedirect } from "@/components/landing/locale-redirect";
import { IslandHeader } from "@/components/landing/island-header";
import { Reveal } from "@/components/landing/reveal";
import { ThemeToggle } from "@/components/landing/theme-toggle";
import { ScreenStack } from "@/components/landing/screen-stack";
import { SceneCanvas } from "@/components/landing/scene-canvas";
import { BrandMark, Phone, Product, StepVisual } from "@/components/landing/visuals";
import { contact } from "@/lib/contact";
import { categories, getNavigation, orderHref, sections, steps } from "@/lib/landing-content";
import { locales, type LandingMessages, type Locale } from "@/lib/localizable";

type CopyProps = { copy: LandingMessages };

const heroProducts = ["hamburguesa", "herramientas", "bebida"];

const opportunities = [
  { id: "merchant", Icon: Store, video: "comercio" },
  { id: "courier", Icon: Bike, video: "repartidor" },
] as const;

function Heading({ id, heading, accent }: { id: string; heading: string; accent: string }) {
  return (
    <h2 id={id} className="section-title">
      <span>{heading}</span> <span className="accent">{accent}</span>
    </h2>
  );
}

function SiteHeader({ copy }: CopyProps) {
  const navigation = getNavigation(copy.nav);
  const themeToggle = <ThemeToggle lightLabel={copy.labels.lightMode} darkLabel={copy.labels.darkMode} />;
  return (
    <IslandHeader
      brand={
        <a id="site-home" href={`#${sections.home}`} className="site-home" aria-label={copy.labels.home}>
          <BrandMark />
        </a>
      }
      bar={
        <>
          <nav className="desktop-nav" aria-label={copy.labels.mainNav}>
            {navigation.map(({ href, label }) => <a key={href} href={href}>{label}</a>)}
          </nav>
          <div className="site-nav-actions">{themeToggle}</div>
        </>
      }
      links={navigation}
      homeHref={`#${sections.home}`}
      homeLabel={copy.labels.home}
      menuLabel={copy.labels.menu}
      navLabel={copy.labels.mobileNav}
    >
      {themeToggle}
    </IslandHeader>
  );
}

function Hero({ copy }: CopyProps) {
  return (
    <section id={sections.home} className="hero" aria-labelledby="hero-title">
      <SceneCanvas scene="ambient" />
      <div className="page-shell hero-grid">
        <div className="hero-copy">
          <p className="eyebrow">{copy.hero.eyebrow}</p>
          <HeroTitle heading={copy.hero.heading} accent={copy.hero.accent} />
          <p className="section-intro">{copy.hero.description}</p>
          <div className="hero-actions">
            <Action href={orderHref}>{copy.labels.order}</Action>
          </div>
        </div>
        <div className="hero-art">
          <div className="hero-phone"><Phone copy={copy} video /></div>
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
    <section id={sections.categories} className="categories band-surface" aria-labelledby="categories-title">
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
            <p className="eyebrow">{copy.street.eyebrow}</p>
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
        <p className="eyebrow">{copy.experience.eyebrow}</p>
        <Heading id="experience-title" heading={copy.experience.heading} accent={copy.experience.accent} />
        <Reveal>
          <ol className="story-steps">
            {steps.map((step, index) => (
              <li key={step} className="story-step" data-reveal>
                <span className="step-number" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
                <h3>{copy.experience.steps[step].title}</h3>
                <p>{copy.experience.steps[step].description}</p>
                <StepVisual copy={copy} step={step} />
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
            {opportunities.map(({ id, Icon, video }) => (
              <div className="opportunity-slot" key={id} data-reveal>
                <ContactDialog kind={id} {...copy.join.opportunities[id]} form={copy.join.form} icon={<Icon aria-hidden="true" />} video={video} />
              </div>
            ))}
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

function SiteFooter({ copy }: CopyProps) {
  const navigation = getNavigation(copy.nav);
  const { footer, join } = copy;

  return (
    <footer className="site-footer">
      <div className="page-shell footer-grid">
        <div className="footer-brand">
          <BrandMark />
          <p>{footer.tagline}</p>
          <div className="footer-contact">
            <a href={`https://wa.me/${contact.whatsapp}`} target="_blank" rel="noreferrer">
              <MessageCircle aria-hidden="true" /> {contact.phoneLabel}
            </a>
            <a href={`mailto:${contact.email}`}>
              <Mail aria-hidden="true" /> {contact.email}
            </a>
          </div>
        </div>
        <nav className="footer-column" aria-label={copy.labels.footerNav}>
          <p className="footer-heading">{footer.explore}</p>
          {navigation.map(({ href, label }) => <a key={href} href={href}>{label}</a>)}
        </nav>
        <div className="footer-column">
          <p className="footer-heading">{footer.join}</p>
          {opportunities.map(({ id }) => <a key={id} href={`#${sections.join}`}>{join.opportunities[id].action}</a>)}
        </div>
      </div>
      <div className="page-shell footer-bottom">
        <p>© {new Date().getFullYear()} {footer.note}</p>
        <div className="footer-actions">
          <ThemeToggle lightLabel={copy.labels.lightMode} darkLabel={copy.labels.darkMode} />
          <a className="island-button" href={`#${sections.home}`} aria-label={footer.backToTop}>
            <ArrowUp className="size-5" aria-hidden="true" />
          </a>
        </div>
      </div>
      <div className="footer-wordmark" aria-hidden="true">
        <Image src="/brand/wordmark.svg" alt="" width={164} height={22} />
      </div>
    </footer>
  );
}

export function LandingPage({ locale }: { locale: Locale }) {
  const copy = locales[locale].messages;
  return (
    <>
      <a className="skip-link" href={`#${sections.content}`}>{copy.labels.skip}</a>
      <BrowserLocaleRedirect locale={locale} />
      <SiteHeader copy={copy} />
      <main id={sections.content} className="landing-main" tabIndex={-1}>
        <div className="snap-mark" />
        <Hero copy={copy} />
        <div className="snap-mark" />
        <Categories copy={copy} />
        <div className="snap-mark" />
        <StreetCommerce copy={copy} />
        <div className="snap-mark" />
        <Experience copy={copy} />
        <div className="snap-mark" />
        <Opportunities copy={copy} />
        <div className="snap-mark" />
        <FinalCall copy={copy} />
      </main>
      <SiteFooter copy={copy} />
      <ScreenStack />
    </>
  );
}
