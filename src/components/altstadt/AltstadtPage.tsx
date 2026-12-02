"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { m, type Transition, type Variants } from "framer-motion";
import { ArrowDown, ArrowUpRight, Check, MapPin, BookOpen, SquareCheck, Plus, type LucideIcon } from "lucide-react";
import BrandMark from "@/components/BrandMark";
import BrandWordmark from "@/components/BrandWordmark";
import { useLanguage } from "@/context/LanguageContext";
import { usePrefersCalm } from "@/hooks/usePrefersCalm";
import { pagePath } from "@/lib/locales";
import { altstadt, altstadtCopy as c, altstadtPriceLine, euro } from "@/lib/altstadt";
// The landing pages share one shell: top bar, sections, buttons, FAQ, closing
// call, phone bar and legal footer are /punkte's. Only what this page adds
// lives in its own stylesheet.
import shell from "../punkte/PunktePage.module.css";
import styles from "./AltstadtPage.module.css";

const EASE = [0.16, 1, 0.3, 1] as const;
const BENEFIT_ICONS: LucideIcon[] = [MapPin, BookOpen, SquareCheck];
/** Guide pages are A5 portrait (148:210), exported 760 px wide. */
const A5 = { width: 760, height: 1076 } as const;

/**
 * The buy button. With a Tentary link it leaves the site in a new tab and
 * says so; without one (`altstadt.checkout` still null) it is shown switched
 * off, so a preview can never send anyone to a checkout that does not exist.
 */
function Buy({ className, label = c.cta }: { className: string; label?: string }) {
  if (!altstadt.checkout) {
    return (
      <span className={`${className} ${styles.off}`} aria-disabled="true" title={c.pending}>
        {label}
      </span>
    );
  }
  return (
    <a href={altstadt.checkout} target="_blank" rel="noopener noreferrer" className={className}>
      {label}
      <ArrowUpRight size={15} aria-hidden="true" />
      <span className={shell.srOnly}> ({c.newTab})</span>
    </a>
  );
}

/**
 * /altstadt — the sales page for „Altstädte Deutschland · Band 1“.
 *
 * Visitors arrive from a reel of the series, on a phone. One action matters:
 * get the guide. The page follows the order of the sales sheet: what it is,
 * the problem it solves, three benefits, a look inside, one story, the twelve
 * months, who made it, questions, and the call again.
 *
 * Copy, link and price: src/lib/altstadt.ts (German only, see there).
 */
export default function AltstadtPage() {
  const { t, activeLang } = useLanguage();
  const calm = usePrefersCalm();

  const actionsRef = useRef<HTMLDivElement>(null);
  const finalRef = useRef<HTMLElement>(null);
  const [barVisible, setBarVisible] = useState(false);

  // The phone bar shows whenever the opening's own button is not on screen
  // and steps aside where the closing call to action is.
  useEffect(() => {
    const opening = actionsRef.current;
    const final = finalRef.current;
    if (!opening || !final) return;
    const inView = new Map<Element, boolean>([
      [opening, false],
      [final, false],
    ]);
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) inView.set(entry.target, entry.isIntersecting);
      setBarVisible(!inView.get(opening) && !inView.get(final));
    });
    observer.observe(opening);
    observer.observe(final);
    return () => observer.disconnect();
  }, []);

  const at = (delay: number, duration = 0.9): Transition =>
    calm ? { duration: 0 } : { duration, ease: EASE, delay };
  // Starts soft and low, never hidden: the copy is readable at first paint.
  const rise = (delay: number) => ({
    initial: { opacity: 0.35, y: 16 },
    animate: { opacity: 1, y: 0 },
    transition: at(delay),
  });
  const reveal = (delay = 0) => ({
    initial: { opacity: 0, y: 24 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, margin: "0px 0px -80px 0px" },
    transition: at(delay, 0.8),
  });

  // The fan: the pass and a chapter opener start behind the cover and open.
  const back = (side: -1 | 1, delay: number): Variants => ({
    stack: { rotate: 0, x: "0%", y: "0%" },
    rest: { rotate: side * 9, x: `${side * 34}%`, y: "5%", transition: at(delay, 1.2) },
  });
  const front: Variants = {
    stack: { rotate: 0, y: "2%" },
    rest: { rotate: 0, y: "0%", transition: at(0.2, 1.2) },
  };

  const price = altstadt.price;

  return (
    <>
      <header className={shell.topbar}>
        <div className={`container ${shell.topbarInner}`}>
          <Link href={pagePath("home", activeLang)} className={shell.brand}>
            <BrandMark className={shell.brandMark} />
            <BrandWordmark className={shell.wordmark} />
          </Link>
          <Link href={pagePath("home", activeLang)} className={shell.homeLink}>
            {t("pkg_home")}
          </Link>
        </div>
      </header>

      <main className={shell.page}>
        {/* ---------- Opening ---------- */}
        <section className={shell.opening}>
          <div className={`container ${shell.openingGrid}`}>
            <div className={shell.openingCopy}>
              <m.p className={shell.adLabel} {...rise(0.05)}>
                {c.adLabel}
              </m.p>
              <m.p className={shell.eyebrow} {...rise(0.1)}>
                {c.heroEyebrow}
              </m.p>
              <h1 className={shell.headline}>
                <m.span className={shell.headlineLine} {...rise(0.2)}>
                  {c.heroTitle}
                </m.span>
              </h1>
              <m.p className={shell.lead} {...rise(0.4)}>
                {c.heroLead}
              </m.p>
              <m.div ref={actionsRef} className={shell.actions} {...rise(0.52)}>
                <Buy className={shell.primary} label={price ? `${c.cta} · ${euro(price.intro)}` : c.cta} />
                <a href="#innen" className={shell.secondary}>
                  {c.heroSecondary}
                  <ArrowDown size={14} aria-hidden="true" />
                </a>
              </m.div>
              {!altstadt.checkout && (
                <p className={styles.pending}>{c.pending}</p>
              )}
              <m.p className={shell.facts} {...rise(0.62)}>
                {c.heroFacts}
              </m.p>
              {price && (
                <m.p className={styles.priceBig} {...rise(0.66)}>
                  <s>{euro(price.regular)}</s>
                  <strong>{euro(price.intro)}</strong>
                </m.p>
              )}
              {altstadtPriceLine && (
                <m.p className={styles.priceLine} {...rise(0.7)}>
                  {altstadtPriceLine}
                </m.p>
              )}
            </div>

            <div className={shell.visual}>
              <m.div className={styles.fan} initial={calm ? "rest" : "stack"} animate="rest">
                <span className={styles.halo} aria-hidden="true" />
                <m.div className={`${styles.sheet} ${styles.sheetBack}`} variants={back(-1, 0.45)} aria-hidden="true">
                  <Image src="/altstadt/pass.webp" alt="" {...A5} sizes="(max-width: 640px) 38vw, 240px" />
                </m.div>
                <m.div className={`${styles.sheet} ${styles.sheetBack}`} variants={back(1, 0.55)} aria-hidden="true">
                  <Image src="/altstadt/monschau.webp" alt="" {...A5} sizes="(max-width: 640px) 38vw, 240px" />
                </m.div>
                <m.div className={`${styles.sheet} ${styles.sheetFront}`} variants={front}>
                  <Image
                    src="/altstadt/cover.webp"
                    alt={c.coverAlt}
                    width={900}
                    height={1275}
                    priority
                    sizes="(max-width: 640px) 42vw, 260px"
                  />
                </m.div>
                <span className={styles.tag}>
                  <strong>{c.tagTop}</strong>
                  <span>{c.tagBottom}</span>
                </span>
              </m.div>
            </div>
          </div>
        </section>

        {/* ---------- The problem ---------- */}
        <section className={`${shell.section} ${shell.tinted}`}>
          <div className="container">
            <m.p className={styles.problem} {...reveal()}>
              {c.problem}
            </m.p>
          </div>
        </section>

        {/* ---------- Three benefits ---------- */}
        <section className={shell.section} aria-labelledby="benefits-title">
          <div className="container">
            <m.div className={shell.sectionHead} {...reveal()}>
              <p className={shell.eyebrow}>{c.benefitsEyebrow}</p>
              <h2 id="benefits-title" className={shell.sectionTitle}>
                {c.benefitsTitle}
              </h2>
              <span className={shell.divider} aria-hidden="true" />
            </m.div>

            <ul className={styles.benefits}>
              {c.benefits.map((benefit, i) => {
                const Icon = BENEFIT_ICONS[i];
                return (
                  <m.li key={benefit.title} className={styles.benefit} {...reveal(i * 0.1)}>
                    <Icon size={26} strokeWidth={1.4} aria-hidden="true" className={styles.benefitIcon} />
                    <h3 className={shell.stepTitle}>{benefit.title}</h3>
                    <p className={shell.stepText}>{benefit.text}</p>
                  </m.li>
                );
              })}
            </ul>
          </div>
        </section>

        {/* ---------- A look inside ---------- */}
        <section id="innen" className={`${shell.section} ${shell.tinted}`} aria-labelledby="inside-title">
          <div className="container">
            <m.div className={shell.sectionHead} {...reveal()}>
              <p className={shell.eyebrow}>{c.insideEyebrow}</p>
              <h2 id="inside-title" className={shell.sectionTitle}>
                {c.insideTitle}
              </h2>
              <span className={shell.divider} aria-hidden="true" />
            </m.div>

            <div className={styles.pages}>
              {c.pages.map((page, i) => (
                <m.figure key={page.src} className={styles.pageFigure} {...reveal(i * 0.08)}>
                  <Image
                    src={`/altstadt/${page.src}.webp`}
                    alt={page.alt}
                    {...A5}
                    sizes="(max-width: 640px) 74vw, (max-width: 1024px) 31vw, 360px"
                    className={styles.pageImage}
                  />
                  <figcaption className={styles.pageCaption}>{page.caption}</figcaption>
                </m.figure>
              ))}
              {c.details.map((page, i) => (
                <m.figure key={page.src} className={`${styles.pageFigure} ${styles.detail}`} {...reveal(i * 0.08)}>
                  <span className={styles.detailCrop}>
                    <Image
                      src={`/altstadt/${page.src}.webp`}
                      alt={page.alt}
                      {...A5}
                      sizes="(max-width: 640px) 74vw, (max-width: 1024px) 47vw, 560px"
                      className={styles.pageImage}
                    />
                  </span>
                  <figcaption className={styles.pageCaption}>{page.caption}</figcaption>
                </m.figure>
              ))}
            </div>

            <m.ul className={styles.contents} {...reveal(0.1)}>
              {c.contents.map((item) => (
                <li key={item}>
                  <Check size={16} aria-hidden="true" />
                  {item}
                </li>
              ))}
            </m.ul>

            <m.div className={shell.center} {...reveal(0.15)}>
              <Buy className={shell.primary} />
              {altstadtPriceLine && <p className={shell.smallNote}>{altstadtPriceLine}</p>}
            </m.div>
          </div>
        </section>

        {/* ---------- One story ---------- */}
        <section className={styles.story} aria-labelledby="story-title">
          <div className={`container ${styles.storyGrid}`}>
            <m.div className={styles.storyPage} {...reveal()}>
              <Image
                src="/altstadt/quedlinburg.webp"
                alt={c.storyAlt}
                {...A5}
                sizes="(max-width: 900px) 60vw, 340px"
              />
            </m.div>
            <m.div {...reveal(0.12)}>
              <p className={shell.eyebrowInk}>{c.storyEyebrow}</p>
              <h2 id="story-title" className={styles.storyTitle}>
                {c.storyTitle}
              </h2>
              <p className={styles.storyText}>{c.storyText}</p>
              <p className={styles.storyNote}>{c.storyNote}</p>
            </m.div>
          </div>
        </section>

        {/* ---------- Twelve months ---------- */}
        <section className={shell.section} aria-labelledby="cities-title">
          <div className="container">
            <m.div className={shell.sectionHead} {...reveal()}>
              <p className={shell.eyebrow}>{c.citiesEyebrow}</p>
              <h2 id="cities-title" className={shell.sectionTitle}>
                {c.citiesTitle}
              </h2>
              <span className={shell.divider} aria-hidden="true" />
            </m.div>

            <ol className={styles.months}>
              {c.months.map((entry, i) => (
                <m.li key={entry.city} className={styles.month} {...reveal((i % 4) * 0.05)}>
                  <span className={styles.monthName}>{entry.month}</span>
                  <span className={styles.monthCity}>{entry.city}</span>
                </m.li>
              ))}
            </ol>
            <m.p className={styles.bonus} {...reveal(0.1)}>
              <span className={styles.bonusLabel}>{c.bonus.month}</span>
              <span className={styles.monthCity}>{c.bonus.city}</span>
            </m.p>

            <div className={styles.openers}>
              {c.openers.map((opener, i) => (
                <m.div key={opener.src} className={styles.opener} {...reveal(i * 0.06)}>
                  <Image
                    src={`/altstadt/${opener.src}.webp`}
                    alt={opener.alt}
                    {...A5}
                    sizes="(max-width: 640px) 56vw, (max-width: 1024px) 30vw, 220px"
                  />
                </m.div>
              ))}
            </div>
          </div>
        </section>

        {/* ---------- Author ---------- */}
        <section className={`${shell.section} ${shell.tinted}`} aria-labelledby="author-title">
          <div className={`container ${shell.author}`}>
            <m.div className={shell.portraitFrame} {...reveal()}>
              <Image
                src="/roadmap/atilla.webp"
                alt=""
                width={720}
                height={720}
                sizes="(max-width: 900px) 70vw, 380px"
                className={shell.portrait}
              />
            </m.div>
            <m.div {...reveal(0.12)}>
              <p className={shell.eyebrow}>{c.authorEyebrow}</p>
              <h2 id="author-title" className={shell.sectionTitle}>
                Atilla Barbarossa
              </h2>
              <p className={shell.authorText}>{c.authorText}</p>
            </m.div>
          </div>
        </section>

        {/* ---------- FAQ ---------- */}
        <section className={shell.section} aria-labelledby="faq-title">
          <div className={`container ${shell.faqWrap}`}>
            <m.div className={shell.sectionHead} {...reveal()}>
              <p className={shell.eyebrow}>{c.faqEyebrow}</p>
              <h2 id="faq-title" className={shell.sectionTitle}>
                {c.faqTitle}
              </h2>
              <span className={shell.divider} aria-hidden="true" />
            </m.div>
            <div className={shell.faq}>
              {c.faq.map((item) => (
                <details key={item.q} className={shell.faqItem}>
                  <summary className={shell.faqQuestion}>
                    {item.q}
                    <Plus size={18} aria-hidden="true" className={shell.faqIcon} />
                  </summary>
                  <p className={shell.faqAnswer}>{item.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* ---------- Closing call to action ---------- */}
        <section ref={finalRef} className={shell.final} aria-labelledby="final-title">
          <m.div className={`container ${shell.finalInner}`} {...reveal()}>
            <h2 id="final-title" className={shell.finalTitle}>
              {c.finalTitle}
            </h2>
            <p className={shell.finalText}>{c.finalText}</p>
            <Buy className={shell.primary} />
            {price && (
              <p className={`${styles.priceBig} ${styles.priceBigFinal}`}>
                <s>{euro(price.regular)}</s>
                <strong>{euro(price.intro)}</strong>
              </p>
            )}
            {altstadtPriceLine && <p className={styles.finalPrice}>{altstadtPriceLine}</p>}
            <p className={shell.transparency}>{c.finalNote}</p>
          </m.div>
        </section>
      </main>

      <div className={shell.bar} data-visible={barVisible} inert={!barVisible}>
        <span className={shell.barText}>{price ? `${c.barLabel} · ${euro(price.intro)}` : c.barLabel}</span>
        <Buy className={shell.barButton} />
      </div>

      {/* Imprint and privacy notice must be reachable from every page. */}
      <footer className={shell.footer}>
        <div className={`container ${shell.footerInner}`}>
          <span>{t("footer_copyright")}</span>
          <nav className={shell.footerLinks} aria-label={t("legal_nav")}>
            <Link href="/impressum">{t("footer_imprint")}</Link>
            <Link href={pagePath("privacy", activeLang)}>{t("footer_privacy")}</Link>
          </nav>
        </div>
      </footer>
    </>
  );
}
