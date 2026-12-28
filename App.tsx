import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft, ArrowRight, ArrowUpRight, ChevronDown, ChevronLeft, ChevronRight,
  Mail, MapPin, Menu, MessageCircle, Quote, X,
} from "lucide-react";
import Hero3D from "./components/Hero3D";
import { Reveal, ImgReveal } from "./components/Reveal";
import Calculator, { type CalcResult } from "./sections/Calculator";
import EnquiryForm, { type EnquiryPrefill } from "./sections/EnquiryForm";
import { BUSINESS, PACKAGES, whatsappLink } from "./config/business";
import { SERVICES, WEDDING_CATEGORIES, PROJECTS, PROCESS, REPRESENTATIVE_NOTE, type Project } from "./data/content";

type Route =
  | { kind: "home" }
  | { kind: "service"; slug: string }
  | { kind: "wedding"; slug: string }
  | { kind: "project"; id: string };

type Lightbox = { images: { src: string; alt: string }[]; index: number } | null;

const NAV = [
  { label: "Home", target: "top" },
  { label: "About", target: "story" },
  { label: "Services", target: "services" },
  { label: "Weddings", target: "weddings" },
  { label: "Portfolio", target: "portfolio" },
  { label: "Packages", target: "packages" },
  { label: "Corporate Events", target: "corporate" },
  { label: "Contact", target: "contact" },
];

export default function App() {
  const [route, setRoute] = useState<Route>({ kind: "home" });
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [lightbox, setLightbox] = useState<Lightbox>(null);
  const [filter, setFilter] = useState("all");
  const enquiryRef = useRef<{ prefill: (p: EnquiryPrefill) => void }>(null);
  const pendingSection = useRef<string | null>(null);

  useEffect(() => { const t = setTimeout(() => setLoading(false), 1150); return () => clearTimeout(t); }, []);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = menuOpen || lightbox ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [menuOpen, lightbox]);

  useEffect(() => {
    if (route.kind === "home" && pendingSection.current) {
      const id = pendingSection.current; pendingSection.current = null;
      const t = setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" }), 90);
      return () => clearTimeout(t);
    }
    if (route.kind !== "home") window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }, [route]);

  useEffect(() => {
    if (!lightbox) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightbox(null);
      if (e.key === "ArrowRight") setLightbox((l) => l && { ...l, index: (l.index + 1) % l.images.length });
      if (e.key === "ArrowLeft") setLightbox((l) => l && { ...l, index: (l.index - 1 + l.images.length) % l.images.length });
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightbox]);

  const goSection = useCallback((id: string) => {
    setMenuOpen(false);
    if (id === "top") { setRoute({ kind: "home" }); pendingSection.current = null; setTimeout(() => window.scrollTo({ top: 0, behavior: "smooth" }), 60); return; }
    pendingSection.current = id;
    setRoute({ kind: "home" });
    if (window.location.pathname) document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  }, []);

  const openService = (slug: string) => { setMenuOpen(false); setRoute({ kind: "service", slug }); };
  const openWedding = (slug: string) => { setMenuOpen(false); setRoute({ kind: "wedding", slug }); };
  const openProject = (id: string) => setRoute({ kind: "project", id });
  const openLightbox = (images: { src: string; alt: string }[], index: number) => setLightbox({ images, index });

  const useCalcInEnquiry = (r: CalcResult) => {
    enquiryRef.current?.prefill({ budgetSummary: r.summary, guests: Number(r.summary.match(/~([\d,]+) guests/)?.[1]?.replace(",", "") ?? 0) || undefined });
    document.getElementById("enquire")?.scrollIntoView({ behavior: "smooth" });
  };

  const solid = scrolled || route.kind !== "home";
  const filters = ["all", ...Array.from(new Set(PROJECTS.map((p) => p.categoryLabel)))];
  const visibleProjects = PROJECTS.filter((p) => filter === "all" || p.categoryLabel === filter);

  return (
    <div className="min-h-screen bg-ivory text-atlas-950" id="top">
      {/* ── loading veil ── */}
      <AnimatePresence>
        {loading && (
          <motion.div exit={{ opacity: 0 }} transition={{ duration: 0.7, ease: "easeInOut" }}
            className="fixed inset-0 z-[100] grid place-items-center bg-atlas-950 text-ivory" aria-hidden="true">
            <div className="text-center">
              <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.8 }}
                className="mx-auto grid h-20 w-20 place-items-center rounded-full border border-core/60">
                <span className="font-display text-4xl text-core">W</span>
              </motion.div>
              <p className="mt-5 text-[0.65rem] uppercase tracking-[0.5em] text-linen/80">The Wedders · Karachi</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── skip link ── */}
      <a href="#services" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[120] focus:bg-core focus:px-4 focus:py-2 focus:text-atlas-950">Skip to services</a>

      {/* ── navigation ── */}
      <header className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${solid ? "bg-ivory/95 shadow-[0_1px_0_rgba(139,121,94,0.25)] backdrop-blur" : "bg-transparent"}`}>
        <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-8" aria-label="Main navigation">
          <button type="button" onClick={() => goSection("top")} className="flex items-center gap-3 text-left" aria-label="The Wedders — home">
            <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-full border ${solid ? "border-atlas-500 text-atlas-800" : "border-core/70 text-core"}`}>
              <span className="font-display text-2xl leading-none">W</span>
            </span>
            <span>
              <span className={`block whitespace-nowrap text-sm font-medium uppercase tracking-[0.34em] ${solid ? "text-atlas-950" : "text-ivory"}`}>The Wedders</span>
              <span className={`block text-[0.6rem] uppercase tracking-[0.42em] ${solid ? "text-atlas-500" : "text-core"}`}>Karachi, Pakistan</span>
            </span>
          </button>

          <div className="hidden items-center gap-7 xl:flex">
            {NAV.map((n) => (
              <button key={n.label} type="button" onClick={() => goSection(n.target)}
                className={`link-line whitespace-nowrap text-[0.72rem] font-medium uppercase tracking-[0.22em] transition ${solid ? "text-atlas-800 hover:text-atlas-950" : "text-ivory/90 hover:text-core"}`}>
                {n.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <button type="button" onClick={() => goSection("enquire")}
              className={`hidden items-center gap-2 whitespace-nowrap px-5 py-2.5 text-[0.7rem] font-medium uppercase tracking-[0.22em] transition sm:flex ${solid ? "bg-atlas-950 text-ivory hover:bg-atlas-800" : "border border-core/80 text-core hover:bg-core hover:text-atlas-950"}`}>
              Plan Your Event <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
            <button type="button" onClick={() => setMenuOpen(true)} aria-label="Open menu" aria-expanded={menuOpen}
              className={`grid h-11 w-11 place-items-center rounded-full border xl:hidden ${solid ? "border-atlas-400 text-atlas-950" : "border-ivory/40 text-ivory"}`}>
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </nav>
      </header>

      {/* ── mobile menu ── */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.4 }}
            className="fixed inset-0 z-[90] flex flex-col bg-atlas-950/[0.985] text-ivory" role="dialog" aria-modal="true" aria-label="Menu">
            <div className="flex items-center justify-between px-5 py-4 sm:px-8">
              <span className="text-sm uppercase tracking-[0.34em]">The Wedders</span>
              <button type="button" onClick={() => setMenuOpen(false)} aria-label="Close menu" className="grid h-11 w-11 place-items-center rounded-full border border-linen/30"><X className="h-5 w-5" /></button>
            </div>
            <nav className="flex flex-1 flex-col justify-center gap-1 px-8" aria-label="Mobile navigation">
              {NAV.map((n, i) => (
                <motion.button key={n.label} type="button" onClick={() => goSection(n.target)}
                  initial={{ opacity: 0, x: -24 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.06 * i, duration: 0.5 }}
                  className="font-display border-b border-linen/10 py-3 text-left text-4xl font-light transition hover:text-core">
                  {n.label}
                </motion.button>
              ))}
              <motion.button type="button" onClick={() => goSection("enquire")}
                initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.55 }}
                className="mt-8 bg-core py-4 text-sm font-medium uppercase tracking-[0.25em] text-atlas-950">
                Plan Your Event
              </motion.button>
              <p className="mt-6 text-center text-xs tracking-widest text-linen/60">{BUSINESS.email} · {BUSINESS.whatsappDisplay}</p>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ══════════════ ROUTES ══════════════ */}
      {route.kind === "service" && (() => { const s = SERVICES.find((x) => x.slug === route.slug)!; return <ServicePage s={s} goSection={goSection} openService={openService} openProject={openProject} />; })()}
      {route.kind === "wedding" && (() => { const c = WEDDING_CATEGORIES.find((x) => x.slug === route.slug)!; return <WeddingPage c={c} goSection={goSection} openWedding={openWedding} openLightbox={openLightbox} />; })()}
      {route.kind === "project" && (() => { const p = PROJECTS.find((x) => x.id === route.id)!; return <ProjectPage p={p} goSection={goSection} openProject={openProject} openLightbox={openLightbox} />; })()}

      {route.kind === "home" && (
        <main>
          {/* ── HERO ── */}
          <section className="grain relative flex min-h-[100svh] flex-col overflow-hidden bg-atlas-950" aria-label="Hero — live 3D wedding stage">
            <img src="/images/hero-stage.jpg" alt="" aria-hidden="true" className="absolute inset-0 h-full w-full object-cover opacity-45" fetchPriority="high" />
            <div className="absolute inset-0"><Hero3D /></div>
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_55%_at_50%_50%,rgba(38,34,28,0.82),rgba(38,34,28,0.35)_70%,rgba(38,34,28,0.1)_100%)]" />
            <div className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-atlas-950/70 to-transparent" />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-atlas-950 to-transparent" />

            <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 flex-col items-center justify-center px-5 pb-24 pt-36 text-center sm:px-8">
              <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.9, duration: 0.9 }}
                className="eyebrow eyebrow-light">Luxury Wedding &amp; Event Management · Karachi</motion.p>
              <h1 className="font-display mt-7 max-w-5xl text-[2.9rem] font-light leading-[0.98] text-ivory sm:text-7xl lg:text-[6.2rem]">
                {["We Create Moments", "That Last", "Forever."].map((line, i) => (
                  <span key={line} className="block overflow-hidden pb-1">
                    <motion.span className="block" initial={{ y: "110%" }} animate={{ y: 0 }} transition={{ delay: 1.05 + i * 0.16, duration: 1.05, ease: [0.19, 1, 0.22, 1] }}>
                      {line === "Forever." ? <span className="italic text-core">{line}</span> : line}
                    </motion.span>
                  </span>
                ))}
              </h1>
              <motion.p initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.6, duration: 0.9 }}
                style={{ textShadow: "0 2px 18px rgba(38,34,28,0.9)" }}
                className="mt-7 max-w-2xl text-base font-normal leading-relaxed text-ivory sm:text-lg">
                From extraordinary weddings to unforgettable celebrations, we transform
                your vision into beautifully executed experiences.
              </motion.p>
              <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.8, duration: 0.9 }}
                className="mt-10 flex flex-col items-center gap-3 sm:flex-row">
                <button type="button" onClick={() => goSection("enquire")} className="group flex items-center gap-3 bg-core px-9 py-4 text-xs font-semibold uppercase tracking-[0.28em] text-atlas-950 transition hover:bg-atlas-100">
                  Plan Your Event <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
                </button>
                <button type="button" onClick={() => goSection("portfolio")} className="border border-ivory/40 px-9 py-4 text-xs font-medium uppercase tracking-[0.28em] text-ivory backdrop-blur-sm transition hover:border-core hover:text-core">
                  Explore Our Work
                </button>
              </motion.div>
              <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2.2 }} className="mt-8 hidden text-[0.65rem] uppercase tracking-[0.35em] text-linen/50 md:block">
                ✦ Live 3D stage — move your pointer to look around ✦
              </motion.p>
            </div>

            <div className="vertical-text absolute right-5 top-1/2 z-10 hidden -translate-y-1/2 rotate-180 text-[0.62rem] uppercase tracking-[0.5em] text-linen/50 lg:block">
              The Wedders — Weddings · Décor · Catering · Corporate
            </div>

            <div className="relative z-10 mx-auto flex w-full max-w-7xl items-end justify-between px-5 pb-8 sm:px-8">
              <p className="hidden text-[0.65rem] uppercase tracking-[0.35em] text-linen/60 sm:block">{BUSINESS.locationShort}<br />Pakistan</p>
              <button type="button" onClick={() => goSection("story")} aria-label="Scroll down" className="mx-auto flex flex-col items-center gap-2 text-linen/70 transition hover:text-core sm:mx-0">
                <span className="text-[0.6rem] uppercase tracking-[0.4em]">Scroll</span>
                <span className="grid h-11 w-6 place-items-start justify-center rounded-full border border-linen/40 pt-1.5"><span className="scroll-dot h-2 w-1 rounded-full bg-core" /></span>
              </button>
              <p className="hidden text-right text-[0.65rem] uppercase tracking-[0.35em] text-linen/60 sm:block">Weddings &amp; Events<br />By Consultation</p>
            </div>
          </section>

          {/* ── services ticker ── */}
          <div className="overflow-hidden border-y border-atlas-950/10 bg-cream py-4" aria-hidden="true">
            <div className="flex w-max animate-[tick_36s_linear_infinite] gap-0 whitespace-nowrap">
              {[0, 1].map((k) => (
                <span key={k} className="font-display text-lg italic text-atlas-600">
                  {["Wedding Planning", "Wedding Décor", "Catering", "Venue Management", "Corporate Events", "Karachi"].map((w) => (
                    <span key={w} className="mx-6">{w} <span className="ml-10 not-italic text-core">✦</span></span>
                  ))}
                </span>
              ))}
            </div>
            <style>{`@keyframes tick { to { transform: translateX(-50%); } }`}</style>
          </div>

          {/* ── STORY ── */}
          <section id="story" className="relative overflow-hidden bg-ivory" aria-label="About The Wedders">
            <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-24 sm:px-8 lg:grid-cols-2 lg:gap-20 lg:py-36">
              <div className="relative">
                <Reveal>
                  <ImgReveal src="/images/gallery/stage-ivory.jpg" alt="Ivory draped wedding stage with florals and candlelight" className="aspect-[4/5] w-[82%]" />
                </Reveal>
                <Reveal delay={0.18} className="absolute -bottom-10 right-0 w-[52%] shadow-2xl">
                  <ImgReveal src="/images/tablescape.jpg" alt="Champagne wedding tablescape with white roses and candles" className="aspect-[4/5] border-[6px] border-ivory" />
                </Reveal>
                <div className="spin-slow absolute -left-4 -top-6 hidden h-28 w-28 md:block" aria-hidden="true">
                  <svg viewBox="0 0 100 100" className="h-full w-full text-atlas-500">
                    <defs><path id="circ" d="M50,50 m-38,0 a38,38 0 1,1 76,0 a38,38 0 1,1 -76,0" /></defs>
                    <text fontSize="9.5" letterSpacing="3" fill="currentColor"><textPath href="#circ">THE WEDDERS · KARACHI · WEDDINGS &amp; EVENTS ·</textPath></text>
                  </svg>
                </div>
              </div>
              <div className="pt-10 lg:pt-0">
                <Reveal>
                  <p className="eyebrow">Our Story — Editorial</p>
                  <h2 className="font-display mt-5 text-4xl font-light leading-[1.05] sm:text-6xl">
                    A studio for celebrations<br /><span className="italic text-atlas-500">that feel inevitable.</span>
                  </h2>
                </Reveal>
                <Reveal delay={0.12}>
                  <p className="mt-7 font-light leading-[1.9] text-atlas-800">
                    The Wedders is a wedding and event management company based in DHA Phase 6, Karachi.
                    We plan and produce weddings, celebrations and corporate events — bringing together
                    planning, décor, catering and venue management under one considered direction, so
                    nothing about your day is left to chance.
                  </p>
                  <p className="mt-5 font-light leading-[1.9] text-atlas-800">
                    Our work begins with listening: your traditions, your colours, the feeling you want
                    in the room. From there we design, coordinate and execute — the stage, the florals,
                    the light, the flow of guests — until the celebration looks and feels exactly as
                    imagined. Serving DHA, Clifton, Bahria Town and Karachi by consultation.
                  </p>
                </Reveal>
                <Reveal delay={0.2}>
                  <div className="mt-9 grid grid-cols-2 gap-6">
                    {[
                      ["Wedding Planning", "Concept, timeline & execution"],
                      ["Décor & Styling", "Stage, florals, tables & light"],
                      ["Catering", "Menus & event dining"],
                      ["Venue Management", "Layout, logistics & guests"],
                    ].map(([t, d]) => (
                      <div key={t} className="border-t border-atlas-300/60 pt-4">
                        <p className="font-display text-xl text-atlas-950">{t}</p>
                        <p className="mt-1 text-sm font-light text-atlas-600">{d}</p>
                      </div>
                    ))}
                  </div>
                  <button type="button" onClick={() => goSection("services")} className="group mt-10 inline-flex items-center gap-3 text-xs font-medium uppercase tracking-[0.28em] text-atlas-950">
                    <span className="link-line">Discover our services</span> <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
                  </button>
                </Reveal>
              </div>
            </div>
          </section>

          {/* ── SERVICES ── */}
          <section id="services" className="bg-cream" aria-label="Our services">
            <div className="mx-auto max-w-7xl px-5 py-24 sm:px-8 lg:py-32">
              <Reveal className="flex flex-wrap items-end justify-between gap-6">
                <div>
                  <p className="eyebrow">What we do</p>
                  <h2 className="font-display mt-5 text-4xl font-light leading-[1.05] sm:text-6xl">Our <span className="italic text-atlas-500">Services</span></h2>
                </div>
                <p className="max-w-sm font-light leading-relaxed text-atlas-700">
                  Five disciplines, one production. Choose a single service — or let us carry the whole celebration.
                </p>
              </Reveal>

              <div className="mt-14">
                {SERVICES.map((s, i) => (
                  <Reveal key={s.slug} delay={i * 0.05}>
                    <button type="button" onClick={() => openService(s.slug)}
                      className="group grid w-full grid-cols-[auto_1fr_auto] items-center gap-4 border-t border-atlas-400/40 py-6 text-left transition hover:bg-paper/60 sm:gap-8 sm:px-4"
                      aria-label={`View ${s.title} service details`}>
                      <span className="font-display text-lg italic text-atlas-400 sm:text-2xl">{s.index}</span>
                      <span>
                        <span className="font-display block text-3xl font-light text-atlas-950 transition group-hover:italic sm:text-5xl">{s.title}</span>
                        <span className="mt-1 block max-w-xl text-sm font-light text-atlas-700">{s.short}</span>
                      </span>
                      <span className="flex items-center gap-4">
                        <span className="img-zoom hidden h-20 w-28 overflow-hidden md:block lg:h-24 lg:w-40">
                          <img src={s.image} alt={s.alt} loading="lazy" className="h-full w-full object-cover" />
                        </span>
                        <span className="grid h-11 w-11 place-items-center rounded-full border border-atlas-400 transition group-hover:border-atlas-950 group-hover:bg-atlas-950 group-hover:text-ivory"><ArrowUpRight className="h-4 w-4" /></span>
                      </span>
                    </button>
                  </Reveal>
                ))}
                <div className="border-t border-atlas-400/40" />
              </div>
              <p className="mt-6 text-xs text-atlas-600">Service inclusions shown are our proposed structure — final scope is confirmed with you in consultation.</p>
            </div>
          </section>

          {/* ── SIGNATURE WEDDINGS ── */}
          <section id="weddings" className="bg-atlas-950 text-ivory" aria-label="Signature weddings by celebration type">
            <div className="mx-auto max-w-7xl px-5 py-24 sm:px-8 lg:py-32">
              <Reveal>
                <p className="eyebrow eyebrow-light">Signature Weddings</p>
                <h2 className="font-display mt-5 max-w-3xl text-4xl font-light leading-[1.05] sm:text-6xl">
                  Every ritual,<br /><span className="italic text-core">beautifully staged.</span>
                </h2>
              </Reveal>
              <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {WEDDING_CATEGORIES.map((c, i) => (
                  <Reveal key={c.slug} delay={(i % 3) * 0.1} className={i === 0 ? "sm:col-span-2 lg:col-span-1 lg:row-span-2" : ""}>
                    <button type="button" onClick={() => openWedding(c.slug)} className="group relative block h-full w-full overflow-hidden text-left" aria-label={`Explore ${c.title} celebrations`}>
                      <ImgReveal src={c.images[0].src} alt={c.images[0].alt} className={`w-full ${i === 0 ? "aspect-[4/3] lg:aspect-auto lg:h-full lg:min-h-[520px]" : "aspect-[4/3]"}`} />
                      <span className="absolute inset-0 bg-gradient-to-t from-atlas-950/90 via-atlas-950/10 to-transparent" />
                      <span className="absolute inset-x-0 bottom-0 p-6">
                        <span className="font-display block text-3xl font-light">{c.title}</span>
                        <span className="mt-1 block text-sm font-light italic text-core">{c.urduNote}</span>
                        <span className="mt-3 flex translate-y-1 items-center gap-2 text-[0.68rem] uppercase tracking-[0.28em] text-ivory/85 opacity-0 transition duration-500 group-hover:translate-y-0 group-hover:opacity-100">View gallery <ArrowRight className="h-3.5 w-3.5" /></span>
                      </span>
                    </button>
                  </Reveal>
                ))}
              </div>
            </div>
          </section>

          {/* ── PORTFOLIO ── */}
          <section id="portfolio" className="bg-ivory" aria-label="Portfolio of styling studies">
            <div className="mx-auto max-w-7xl px-5 py-24 sm:px-8 lg:py-32">
              <Reveal className="flex flex-wrap items-end justify-between gap-6">
                <div>
                  <p className="eyebrow">Luxury Portfolio</p>
                  <h2 className="font-display mt-5 text-4xl font-light leading-[1.05] sm:text-6xl">Selected <span className="italic text-atlas-500">Work</span></h2>
                </div>
                <p className="max-w-sm font-light leading-relaxed text-atlas-700">
                  Editorial styling studies in the Wedders palette. Select any feature to view it in full.
                </p>
              </Reveal>

              <Reveal delay={0.1}>
                <div className="mt-10 flex flex-wrap gap-2" role="group" aria-label="Filter portfolio by category">
                  {filters.map((f) => (
                    <button key={f} type="button" onClick={() => setFilter(f)} aria-pressed={filter === f}
                      className={`rounded-full border px-5 py-2 text-xs uppercase tracking-[0.2em] transition ${filter === f ? "border-atlas-950 bg-atlas-950 text-ivory" : "border-atlas-400/70 text-atlas-800 hover:border-atlas-950"}`}>
                      {f === "all" ? "All Work" : f}
                    </button>
                  ))}
                </div>
              </Reveal>

              <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {visibleProjects.map((p, i) => (
                  <Reveal key={p.id} delay={(i % 3) * 0.08} className={i % 5 === 0 ? "lg:row-span-2" : ""}>
                    <button type="button" onClick={() => openProject(p.id)} className="group relative block w-full overflow-hidden text-left" aria-label={`Open project: ${p.title}`}>
                      <ImgReveal src={p.images[0].src} alt={p.images[0].alt}
                        className={`w-full ${i % 5 === 0 ? "aspect-[3/4] lg:aspect-auto lg:h-full lg:min-h-[560px]" : "aspect-[4/3]"}`} />
                      <span className="absolute inset-0 bg-gradient-to-t from-atlas-950/85 via-transparent to-transparent opacity-90 transition group-hover:opacity-100" />
                      <span className="absolute left-5 top-5 bg-ivory/90 px-3 py-1 text-[0.62rem] uppercase tracking-[0.25em] text-atlas-900">{p.categoryLabel}</span>
                      <span className="absolute inset-x-0 bottom-0 p-6 text-ivory">
                        <span className="font-display block text-3xl font-light">{p.title}</span>
                        <span className="mt-1 block text-sm font-light text-linen/85">{p.feature}</span>
                        <span className="mt-3 flex items-center gap-2 text-[0.65rem] uppercase tracking-[0.28em] text-core">View feature <ArrowRight className="h-3.5 w-3.5" /></span>
                      </span>
                    </button>
                  </Reveal>
                ))}
              </div>
              {visibleProjects.length === 0 && <p className="mt-10 font-light text-atlas-700">No features in this category yet — new authorised photography is added as it is supplied.</p>}
              <p className="mt-8 border-l-2 border-core bg-cream px-5 py-4 text-sm font-light leading-relaxed text-atlas-800">
                <strong className="font-medium">A note on imagery:</strong> {REPRESENTATIVE_NOTE}
              </p>
            </div>
          </section>

          {/* ── PACKAGES ── */}
          <section id="packages" className="bg-cream" aria-label="Packages and pricing">
            <div className="mx-auto max-w-7xl px-5 py-24 sm:px-8 lg:py-32">
              <Reveal className="text-center">
                <p className="eyebrow">Packages &amp; Pricing</p>
                <h2 className="font-display mx-auto mt-5 max-w-3xl text-4xl font-light leading-[1.05] sm:text-6xl">
                  Begin with a package,<br /><span className="italic text-atlas-500">then make it yours.</span>
                </h2>
                <p className="mx-auto mt-6 max-w-2xl font-light leading-relaxed text-atlas-700">
                  Every celebration is scoped in consultation. These catalogue packages show what a
                  partnership includes — your proposal follows a conversation about your event, guests and venue.
                </p>
              </Reveal>

              <div className="mt-14 grid gap-6 lg:grid-cols-3">
                {PACKAGES.filter((p) => p.published).map((p, i) => (
                  <Reveal key={p.id} delay={i * 0.12}>
                    <article className={`flex h-full flex-col border p-8 transition hover:-translate-y-1.5 hover:shadow-[0_24px_60px_-24px_rgba(71,65,56,0.45)] duration-500 ${i === 1 ? "border-atlas-950 bg-atlas-950 text-ivory" : "border-atlas-400/50 bg-paper"}`}>
                      {i === 1 && <p className="mb-4 w-fit bg-core px-3 py-1 text-[0.62rem] font-semibold uppercase tracking-[0.25em] text-atlas-950">Most complete</p>}
                      <h3 className="font-display text-3xl font-light">{p.name}</h3>
                      <p className={`mt-2 text-sm font-light italic ${i === 1 ? "text-core" : "text-atlas-500"}`}>{p.audience}</p>
                      <p className="font-display mt-6 text-2xl">{p.priceLabel}</p>
                      <div className="hairline my-6" />
                      <ul className="flex-1 space-y-3 text-sm font-light">
                        {p.inclusions.map((inc) => (
                          <li key={inc} className="flex gap-3"><span className="mt-0.5 text-core">✦</span><span className={i === 1 ? "text-linen/90" : "text-atlas-800"}>{inc}</span></li>
                        ))}
                      </ul>
                      {p.note && <p className={`mt-6 text-xs ${i === 1 ? "text-linen/60" : "text-atlas-600"}`}>{p.note}</p>}
                      <button type="button" onClick={() => goSection("enquire")} className={`mt-8 py-3.5 text-xs font-medium uppercase tracking-[0.25em] transition ${i === 1 ? "bg-core text-atlas-950 hover:bg-atlas-100" : "border border-atlas-950 text-atlas-950 hover:bg-atlas-950 hover:text-ivory"}`}>
                        Enquire about this package
                      </button>
                    </article>
                  </Reveal>
                ))}
              </div>

              {/* unpublished historical draft — clearly marked, never advertised */}
              {PACKAGES.filter((p) => !p.published).map((p) => (
                <Reveal key={p.id} delay={0.1}>
                  <article className="mt-8 border border-dashed border-atlas-500/70 bg-paper/60 p-6 sm:p-8" aria-label="Unpublished draft package">
                    <p className="flex flex-wrap items-center gap-3 text-[0.65rem] font-semibold uppercase tracking-[0.28em] text-atlas-600">
                      <span className="bg-atlas-500 px-2.5 py-1 text-ivory">Unpublished draft</span> Not currently offered
                    </p>
                    <h3 className="font-display mt-4 text-2xl font-light text-atlas-800">{p.name} — <span className="italic">{p.priceLabel}</span></h3>
                    <p className="mt-2 max-w-3xl text-sm font-light leading-relaxed text-atlas-700">
                      {p.note} This dated figure is retained in the editable catalogue
                      (<code className="text-xs">src/config/business.ts</code>) only until the business confirms a current package.
                      It is not available for booking and is shown here solely for internal review.
                    </p>
                  </article>
                </Reveal>
              ))}
              <p className="mt-6 text-center text-xs text-atlas-600">
                Package catalogue is owner-editable in <code>src/config/business.ts</code> — update prices and inclusions there; the site follows.
              </p>
            </div>
          </section>

          {/* ── CALCULATOR ── */}
          <Calculator onUseInEnquiry={useCalcInEnquiry} />

          {/* ── PROCESS ── */}
          <section className="bg-ivory" aria-label="Our process">
            <div className="mx-auto max-w-7xl px-5 py-24 sm:px-8 lg:py-32">
              <Reveal>
                <p className="eyebrow">How we work</p>
                <h2 className="font-display mt-5 text-4xl font-light leading-[1.05] sm:text-6xl">From first conversation<br /><span className="italic text-atlas-500">to final farewell.</span></h2>
              </Reveal>
              <div className="relative mt-16 grid gap-10 md:grid-cols-5 md:gap-6">
                <div className="absolute left-0 right-0 top-6 hidden h-px bg-gradient-to-r from-transparent via-atlas-300 to-transparent md:block" aria-hidden="true" />
                {PROCESS.map((s, i) => (
                  <Reveal key={s.n} delay={i * 0.12}>
                    <div className="group relative">
                      <span className="font-display relative z-10 grid h-12 w-12 place-items-center rounded-full border border-atlas-400 bg-ivory text-lg italic text-atlas-700 transition group-hover:border-atlas-950 group-hover:bg-atlas-950 group-hover:text-core">{s.n}</span>
                      <h3 className="font-display mt-5 text-2xl font-light uppercase tracking-wide">{s.title}</h3>
                      <p className="mt-3 text-sm font-light leading-relaxed text-atlas-700">{s.text}</p>
                    </div>
                  </Reveal>
                ))}
              </div>
            </div>
          </section>

          {/* ── CORPORATE ── */}
          <section id="corporate" className="relative overflow-hidden" aria-label="Corporate events">
            <div className="grid lg:grid-cols-2">
              <div className="relative min-h-[380px]">
                <ImgReveal src="/images/gallery/corporate-1.jpg" alt="Opulent corporate gala ballroom with chandeliers" className="absolute inset-0 h-full" />
                <span className="absolute inset-0 bg-gradient-to-r from-transparent to-atlas-950/30" />
              </div>
              <div className="bg-atlas-950 px-5 py-20 text-ivory sm:px-12 lg:py-28">
                <Reveal>
                  <p className="eyebrow eyebrow-light">Corporate Events</p>
                  <h2 className="font-display mt-5 text-4xl font-light leading-[1.05] sm:text-5xl">
                    Brand occasions,<br /><span className="italic text-core">produced beautifully.</span>
                  </h2>
                  <p className="mt-6 max-w-lg font-light leading-[1.9] text-linen/85">
                    Corporate celebrations, brand events and business gatherings deserve the same
                    design discipline as a great wedding — a composed room, impeccable flow and
                    production that runs to the minute.
                  </p>
                  <ul className="mt-8 grid gap-3 text-sm font-light text-linen/85 sm:grid-cols-2">
                    {["Corporate celebrations", "Brand events", "Business gatherings", "Event production"].map((x) => (
                      <li key={x} className="flex gap-2.5"><span className="text-core">✦</span>{x}</li>
                    ))}
                  </ul>
                  <div className="mt-10 flex flex-wrap gap-3">
                    <button type="button" onClick={() => openService("corporate-events")} className="bg-core px-7 py-3.5 text-xs font-medium uppercase tracking-[0.25em] text-atlas-950 transition hover:bg-atlas-100">Explore corporate production</button>
                    <button type="button" onClick={() => goSection("enquire")} className="border border-linen/40 px-7 py-3.5 text-xs uppercase tracking-[0.25em] transition hover:border-core hover:text-core">Discuss your event</button>
                  </div>
                </Reveal>
              </div>
            </div>
          </section>

          {/* ── TESTIMONIALS (honest placeholder — no fabricated reviews) ── */}
          <section className="bg-cream" aria-label="Client testimonials">
            <div className="mx-auto max-w-4xl px-5 py-24 text-center sm:px-8 lg:py-32">
              <Reveal>
                <Quote className="mx-auto h-8 w-8 text-atlas-400" aria-hidden="true" />
                <p className="eyebrow mt-5">Client Words</p>
                <h2 className="font-display mt-5 text-4xl font-light leading-[1.1] sm:text-5xl">
                  Genuine words, <span className="italic text-atlas-500">when our clients share them.</span>
                </h2>
                <p className="mx-auto mt-6 max-w-2xl font-light leading-relaxed text-atlas-700">
                  We publish only authorised client testimonials — never invented reviews.
                  If we've had the honour of producing your celebration, we'd love to hear
                  how it felt, in your words.
                </p>
                <div className="mt-9 flex flex-wrap justify-center gap-3">
                  {BUSINESS.whatsappInternational && (
                    <a href={whatsappLink("Assalam-o-Alaikum, I'd like to share feedback about my event with The Wedders:")} target="_blank" rel="noreferrer"
                      className="flex items-center gap-2 bg-atlas-950 px-7 py-3.5 text-xs font-medium uppercase tracking-[0.25em] text-ivory transition hover:bg-atlas-800">
                      <MessageCircle className="h-4 w-4" /> Share feedback on WhatsApp
                    </a>
                  )}
                  <a href={`mailto:${BUSINESS.email}?subject=${encodeURIComponent("Client feedback — The Wedders")}`} className="border border-atlas-950 px-7 py-3.5 text-xs font-medium uppercase tracking-[0.25em] transition hover:bg-atlas-950 hover:text-ivory">
                    Share by Email
                  </a>
                </div>
                <p className="mt-5 text-xs text-atlas-600">Published here only with the client's permission. Old office copies are editable in <code>src/data/content.ts</code>.</p>
              </Reveal>
            </div>
          </section>

          <EnquiryForm ref={enquiryRef} />

          {/* ── CONTACT ── */}
          <section id="contact" className="bg-ivory" aria-label="Contact and location">
            <div className="mx-auto max-w-7xl px-5 py-24 sm:px-8 lg:py-32">
              <Reveal>
                <p className="eyebrow">Visit · Write · Celebrate</p>
                <h2 className="font-display mt-5 text-4xl font-light leading-[1.05] sm:text-6xl">Find <span className="italic text-atlas-500">the studio.</span></h2>
              </Reveal>
              <div className="mt-12 grid gap-8 lg:grid-cols-[1.4fr_1fr]">
                <Reveal>
                  <div className="overflow-hidden border border-atlas-300/50">
                    <iframe title="Map — DHA Phase 6, Karachi (area map; exact studio address shared on consultation)"
                      src={`https://www.google.com/maps?q=${BUSINESS.mapQuery}&z=13&output=embed`}
                      className="h-[380px] w-full grayscale-[35%] sepia-[18%]" loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen />
                  </div>
                  <a href={`https://www.google.com/maps/dir/?api=1&destination=${BUSINESS.mapQuery}`} target="_blank" rel="noreferrer"
                    className="group mt-4 inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.25em] text-atlas-950">
                    <span className="link-line">Get directions to DHA Phase 6</span> <ArrowUpRight className="h-4 w-4 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </a>
                </Reveal>
                <Reveal delay={0.15}>
                  <ul className="space-y-7">
                    <li className="flex gap-4">
                      <MapPin className="mt-1 h-5 w-5 shrink-0 text-atlas-500" />
                      <div>
                        <p className="text-xs uppercase tracking-[0.28em] text-atlas-500">Studio location</p>
                        <p className="font-display mt-2 text-2xl font-light">{BUSINESS.locationPublic}</p>
                        <p className="mt-1 text-sm font-light text-atlas-700">Exact street address is shared when your consultation is confirmed.</p>
                      </div>
                    </li>
                    <li className="flex gap-4">
                      <Mail className="mt-1 h-5 w-5 shrink-0 text-atlas-500" />
                      <div>
                        <p className="text-xs uppercase tracking-[0.28em] text-atlas-500">Email enquiries</p>
                        <a href={`mailto:${BUSINESS.email}`} className="font-display mt-2 block text-2xl font-light link-line w-fit">{BUSINESS.email}</a>
                      </div>
                    </li>
                    {BUSINESS.whatsappInternational && (
                      <li className="flex gap-4">
                        <MessageCircle className="mt-1 h-5 w-5 shrink-0 text-atlas-500" />
                        <div>
                          <p className="text-xs uppercase tracking-[0.28em] text-atlas-500">WhatsApp</p>
                          <a href={whatsappLink("Assalam-o-Alaikum, I would like to enquire about an event with The Wedders.")} target="_blank" rel="noreferrer" className="font-display mt-2 block text-2xl font-light link-line w-fit">{BUSINESS.whatsappDisplay}</a>
                          <p className="mt-1 text-sm font-light text-atlas-700">Fastest for event questions and consultations.</p>
                        </div>
                      </li>
                    )}
                    <li className="border border-atlas-300/50 bg-cream p-5">
                      <p className="text-xs uppercase tracking-[0.28em] text-atlas-500">Areas we serve</p>
                      <p className="mt-3 text-sm font-light leading-relaxed text-atlas-800">{BUSINESS.areasServed.join(" · ")}</p>
                    </li>
                  </ul>
                  <button type="button" onClick={() => goSection("enquire")} className="group mt-8 flex w-full items-center justify-center gap-3 bg-atlas-950 py-4 text-xs font-medium uppercase tracking-[0.28em] text-ivory transition hover:bg-atlas-800">
                    Book a consultation <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
                  </button>
                </Reveal>
              </div>
            </div>
          </section>
        </main>
      )}

      {/* ── FOOTER ── */}
      <footer className="grain relative bg-atlas-950 text-linen" aria-label="Footer">
        <div className="relative mx-auto max-w-7xl px-5 pb-10 pt-20 sm:px-8">
          <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
            <div>
              <div className="flex items-center gap-3">
                <span className="grid h-12 w-12 place-items-center rounded-full border border-core/60 text-core"><span className="font-display text-2xl">W</span></span>
                <div>
                  <p className="text-sm uppercase tracking-[0.34em] text-ivory">The Wedders</p>
                  <p className="text-[0.6rem] uppercase tracking-[0.42em] text-core">Karachi, Pakistan</p>
                </div>
              </div>
              <p className="font-display mt-6 text-2xl font-light italic leading-snug text-ivory">“We create moments<br />that last forever.”</p>
              <p className="mt-5 max-w-sm text-sm font-light leading-relaxed text-linen/70">
                Luxury wedding planning, décor, catering, venue management and corporate
                events — produced from our studio in DHA Phase 6, Karachi.
              </p>
              <button type="button" onClick={() => goSection("enquire")} className="mt-7 bg-core px-6 py-3 text-xs font-medium uppercase tracking-[0.25em] text-atlas-950 transition hover:bg-atlas-100">Plan Your Event</button>
            </div>

            <nav aria-label="Explore">
              <p className="text-xs uppercase tracking-[0.3em] text-core">Explore</p>
              <ul className="mt-5 space-y-3 text-sm font-light">
                {NAV.map((n) => <li key={n.label}><button type="button" onClick={() => goSection(n.target)} className="link-line hover:text-core">{n.label}</button></li>)}
                <li><button type="button" onClick={() => goSection("calculator")} className="link-line hover:text-core">Budget Calculator</button></li>
              </ul>
            </nav>

            <nav aria-label="Services">
              <p className="text-xs uppercase tracking-[0.3em] text-core">Services</p>
              <ul className="mt-5 space-y-3 text-sm font-light">
                {SERVICES.map((s) => <li key={s.slug}><button type="button" onClick={() => openService(s.slug)} className="link-line hover:text-core">{s.title}</button></li>)}
              </ul>
              <p className="mt-7 text-xs uppercase tracking-[0.3em] text-core">Weddings</p>
              <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-sm font-light">
                {WEDDING_CATEGORIES.map((c) => <li key={c.slug}><button type="button" onClick={() => openWedding(c.slug)} className="link-line hover:text-core">{c.title}</button></li>)}
              </ul>
            </nav>

            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-core">Contact</p>
              <ul className="mt-5 space-y-3 text-sm font-light">
                <li className="flex gap-2.5"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-atlas-300" />{BUSINESS.locationPublic}</li>
                <li className="flex gap-2.5"><Mail className="mt-0.5 h-4 w-4 shrink-0 text-atlas-300" /><a href={`mailto:${BUSINESS.email}`} className="link-line break-all">{BUSINESS.email}</a></li>
                {BUSINESS.whatsappInternational && <li className="flex gap-2.5"><MessageCircle className="mt-0.5 h-4 w-4 shrink-0 text-atlas-300" /><a href={whatsappLink("Assalam-o-Alaikum, I would like to enquire about an event with The Wedders.")} target="_blank" rel="noreferrer" className="link-line">WhatsApp · {BUSINESS.whatsappDisplay}</a></li>}
              </ul>
              <p className="mt-7 text-xs uppercase tracking-[0.3em] text-core">Follow</p>
              <ul className="mt-4 space-y-3 text-sm font-light">
                {BUSINESS.socials.facebook && <li><a href={BUSINESS.socials.facebook} target="_blank" rel="noreferrer" className="link-line hover:text-core">Facebook</a></li>}
                {BUSINESS.socials.instagram && <li><a href={BUSINESS.socials.instagram} target="_blank" rel="noreferrer" className="link-line hover:text-core">Instagram</a></li>}
                {BUSINESS.website && <li><a href={BUSINESS.website} className="link-line hover:text-core">thewedders.com.pk</a></li>}
              </ul>
            </div>
          </div>

          <div className="mt-16 flex flex-col items-center justify-between gap-4 border-t border-linen/15 pt-7 text-xs font-light text-linen/55 sm:flex-row">
            <p>© {new Date().getFullYear()} The Wedders · {BUSINESS.locationShort}. All imagery marked representative is styling photography to be replaced with authorised project photos.</p>
            <button type="button" onClick={() => goSection("top")} className="flex items-center gap-2 uppercase tracking-[0.3em] hover:text-core">Back to top <ChevronDown className="h-3.5 w-3.5 rotate-180" /></button>
          </div>
        </div>
      </footer>

      {/* floating WhatsApp */}
      {BUSINESS.whatsappInternational && (
        <a href={whatsappLink("Assalam-o-Alaikum, I would like to enquire about an event with The Wedders.")} target="_blank" rel="noreferrer"
          aria-label="Chat with The Wedders on WhatsApp"
          className="group fixed bottom-5 right-5 z-[60] flex items-center gap-2.5 rounded-full bg-atlas-950 py-3 pl-4 pr-5 text-ivory shadow-[0_16px_40px_-12px_rgba(71,65,56,0.7)] transition hover:bg-atlas-800">
          <span className="relative">
            <MessageCircle className="h-6 w-6 text-core" />
            <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-emerald-400 ring-2 ring-atlas-950" />
          </span>
          <span className="text-xs font-medium uppercase tracking-[0.18em]">WhatsApp us</span>
        </a>
      )}

      {/* ── LIGHTBOX ── */}
      <AnimatePresence>
        {lightbox && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[95] flex flex-col bg-atlas-950/[0.97] text-ivory" role="dialog" aria-modal="true" aria-label="Image viewer">
            <div className="flex items-center justify-between px-5 py-4 sm:px-8">
              <p className="text-xs uppercase tracking-[0.3em] text-linen/70">{lightbox.index + 1} / {lightbox.images.length} — {lightbox.images[lightbox.index].alt}</p>
              <button type="button" onClick={() => setLightbox(null)} aria-label="Close viewer" className="grid h-11 w-11 place-items-center rounded-full border border-linen/30 transition hover:border-core hover:text-core"><X className="h-5 w-5" /></button>
            </div>
            <div className="relative flex flex-1 items-center justify-center px-4 pb-6 sm:px-20">
              <AnimatePresence mode="wait">
                <motion.img key={lightbox.images[lightbox.index].src} src={lightbox.images[lightbox.index].src} alt={lightbox.images[lightbox.index].alt}
                  initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.99 }} transition={{ duration: 0.45, ease: [0.19, 1, 0.22, 1] }}
                  className="max-h-[72vh] w-auto max-w-full object-contain shadow-2xl" />
              </AnimatePresence>
              <button type="button" aria-label="Previous image" onClick={() => setLightbox((l) => l && { ...l, index: (l.index - 1 + l.images.length) % l.images.length })}
                className="absolute left-3 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full border border-linen/30 bg-atlas-950/60 backdrop-blur transition hover:border-core hover:text-core sm:left-6"><ChevronLeft className="h-5 w-5" /></button>
              <button type="button" aria-label="Next image" onClick={() => setLightbox((l) => l && { ...l, index: (l.index + 1) % l.images.length })}
                className="absolute right-3 top-1/2 grid h-12 w-12 -translate-y-1/2 place-items-center rounded-full border border-linen/30 bg-atlas-950/60 backdrop-blur transition hover:border-core hover:text-core sm:right-6"><ChevronRight className="h-5 w-5" /></button>
            </div>
            <div className="flex justify-center gap-2 pb-6">
              {lightbox.images.map((im, i) => (
                <button key={im.src} type="button" onClick={() => setLightbox({ ...lightbox, index: i })} aria-label={`View image ${i + 1}`}
                  className={`h-14 w-20 overflow-hidden border transition ${i === lightbox.index ? "border-core" : "border-transparent opacity-50 hover:opacity-90"}`}>
                  <img src={im.src} alt="" className="h-full w-full object-cover" loading="lazy" />
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ───────────────────────── detail pages ───────────────────────── */

function DetailHero({ eyebrow, title, sub, image, alt, onBack }: { eyebrow: string; title: string; sub: string; image: string; alt: string; onBack: () => void }) {
  return (
    <section className="grain relative flex min-h-[68svh] items-end overflow-hidden bg-atlas-950 text-ivory" aria-label={title}>
      <ImgReveal src={image} alt={alt} eager className="absolute inset-0 h-full w-full opacity-70" />
      <span className="absolute inset-0 bg-gradient-to-t from-atlas-950 via-atlas-950/35 to-atlas-950/30" />
      <div className="relative mx-auto w-full max-w-7xl px-5 pb-16 pt-40 sm:px-8">
        <button type="button" onClick={onBack} className="group mb-8 flex items-center gap-2 text-xs uppercase tracking-[0.28em] text-linen/85 transition hover:text-core">
          <ArrowLeft className="h-4 w-4 transition group-hover:-translate-x-1" /> Back to home
        </button>
        <motion.p initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }} className="eyebrow eyebrow-light">{eyebrow}</motion.p>
        <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.1 }} className="font-display mt-4 max-w-3xl text-5xl font-light leading-[1.02] sm:text-7xl">{title}</motion.h1>
        <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.22 }} className="mt-5 max-w-2xl font-light italic text-linen/90 font-display text-2xl">{sub}</motion.p>
      </div>
    </section>
  );
}

function ServicePage({ s, goSection, openService, openProject }: { s: (typeof SERVICES)[number]; goSection: (id: string) => void; openService: (slug: string) => void; openProject: (id: string) => void }) {
  const related = PROJECTS.filter((p) => p.category === s.slug || (s.slug === "wedding-decor" && p.category === "baraat") || (s.slug === "catering" && p.categoryLabel.includes("Catering"))).slice(0, 3);
  const shown = related.length ? related : PROJECTS.slice(0, 3);
  return (
    <main>
      <DetailHero eyebrow={`Service ${s.index} — The Wedders`} title={s.title} sub={s.short} image={s.image} alt={s.alt} onBack={() => goSection("services")} />
      <section className="bg-ivory">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 py-20 sm:px-8 lg:grid-cols-[1.2fr_1fr] lg:py-28">
          <Reveal>
            <p className="font-light text-lg leading-[1.9] text-atlas-800">{s.description}</p>
            <p className="mt-5 text-sm font-light leading-relaxed text-atlas-600">
              This service structure reflects the offerings published for The Wedders. Your final scope,
              inclusions and pricing are confirmed with you in consultation — nothing here is a binding quote.
            </p>
            <div className="mt-10 flex flex-wrap gap-3">
              <button type="button" onClick={() => goSection("enquire")} className="bg-atlas-950 px-8 py-4 text-xs font-medium uppercase tracking-[0.25em] text-ivory transition hover:bg-atlas-800">Enquire about {s.title}</button>
              {BUSINESS.whatsappInternational && (
                <a href={whatsappLink(`Assalam-o-Alaikum, I'd like to enquire about ${s.enquiryService} with The Wedders.`)} target="_blank" rel="noreferrer" className="flex items-center gap-2 border border-atlas-950 px-8 py-4 text-xs font-medium uppercase tracking-[0.25em] transition hover:bg-atlas-950 hover:text-ivory">
                  <MessageCircle className="h-4 w-4" /> WhatsApp enquiry
                </a>
              )}
            </div>
            <ImgReveal src={s.image} alt={s.alt} className="mt-12 aspect-[16/10] w-full" />
          </Reveal>
          <Reveal delay={0.15}>
            <p className="eyebrow">What's included</p>
            <ul className="mt-6 divide-y divide-atlas-300/50 border-y border-atlas-300/50">
              {s.includes.map((inc, i) => (
                <li key={inc} className="flex items-baseline gap-4 py-5">
                  <span className="font-display italic text-atlas-400">{String(i + 1).padStart(2, "0")}</span>
                  <span className="font-display text-2xl font-light">{inc}</span>
                </li>
              ))}
            </ul>
            <p className="eyebrow mt-12">Our process</p>
            <ol className="mt-6 space-y-4">
              {PROCESS.map((p) => (
                <li key={p.n} className="flex gap-4">
                  <span className="font-display text-xl italic text-atlas-500">{p.n}</span>
                  <span><strong className="font-medium uppercase tracking-wider text-sm">{p.title}</strong><span className="block text-sm font-light text-atlas-700">{p.text}</span></span>
                </li>
              ))}
            </ol>
            <p className="eyebrow mt-12">Other services</p>
            <div className="mt-5 flex flex-wrap gap-2">
              {SERVICES.filter((x) => x.slug !== s.slug).map((x) => (
                <button key={x.slug} type="button" onClick={() => openService(x.slug)} className="rounded-full border border-atlas-400/70 px-4 py-2 text-sm transition hover:border-atlas-950 hover:bg-atlas-950 hover:text-ivory">{x.title}</button>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      <section className="bg-cream" aria-label="Related styling features">
        <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8">
          <Reveal><h2 className="font-display text-4xl font-light sm:text-5xl">Related <span className="italic text-atlas-500">features</span></h2></Reveal>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {shown.map((p) => (
              <button key={p.id} type="button" onClick={() => openProject(p.id)} className="group relative overflow-hidden text-left" aria-label={`Open ${p.title}`}>
                <ImgReveal src={p.images[0].src} alt={p.images[0].alt} className="aspect-[4/3] w-full" />
                <span className="absolute inset-0 bg-gradient-to-t from-atlas-950/85 to-transparent" />
                <span className="absolute inset-x-0 bottom-0 p-5 text-ivory"><span className="font-display block text-2xl font-light">{p.title}</span><span className="mt-1 flex items-center gap-2 text-[0.65rem] uppercase tracking-[0.25em] text-core">View feature <ArrowRight className="h-3.5 w-3.5" /></span></span>
              </button>
            ))}
          </div>
          <p className="mt-6 text-xs text-atlas-600">{REPRESENTATIVE_NOTE}</p>
        </div>
      </section>
    </main>
  );
}

function WeddingPage({ c, goSection, openWedding, openLightbox }: { c: (typeof WEDDING_CATEGORIES)[number]; goSection: (id: string) => void; openWedding: (slug: string) => void; openLightbox: (images: { src: string; alt: string }[], index: number) => void }) {
  return (
    <main>
      <DetailHero eyebrow="Signature Weddings — The Wedders" title={c.title} sub={c.urduNote} image={c.images[0].src} alt={c.images[0].alt} onBack={() => goSection("weddings")} />
      <section className="bg-ivory">
        <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:py-28">
          <div className="grid gap-10 lg:grid-cols-[1fr_1.4fr]">
            <Reveal>
              <p className="text-lg font-light leading-[1.9] text-atlas-800">{c.description}</p>
              <p className="eyebrow mt-10">Styling details</p>
              <ul className="mt-5 space-y-3">
                {c.stylingNotes.map((n) => <li key={n} className="flex gap-3 font-light text-atlas-800"><span className="text-core">✦</span>{n}</li>)}
              </ul>
              <button type="button" onClick={() => goSection("enquire")} className="mt-10 bg-atlas-950 px-8 py-4 text-xs font-medium uppercase tracking-[0.25em] text-ivory transition hover:bg-atlas-800">Plan your {c.title}</button>
            </Reveal>
            <div className="grid gap-4 sm:grid-cols-2">
              {c.images.map((im, i) => (
                <Reveal key={im.src} delay={i * 0.08} className={i === 0 ? "sm:col-span-2" : ""}>
                  <button type="button" onClick={() => openLightbox(c.images, i)} className="group block w-full" aria-label={`Enlarge image: ${im.alt}`}>
                    <ImgReveal src={im.src} alt={im.alt} className={`w-full ${i === 0 ? "aspect-[16/9]" : "aspect-[4/3]"}`} />
                    <span className="mt-2 block text-left text-xs font-light text-atlas-600">{im.alt}</span>
                  </button>
                </Reveal>
              ))}
            </div>
          </div>
          <Reveal>
            <p className="mt-12 border-l-2 border-core bg-cream px-5 py-4 text-sm font-light text-atlas-800">{REPRESENTATIVE_NOTE}</p>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="eyebrow mt-14">Other celebrations</p>
            <div className="mt-5 flex flex-wrap gap-2">
              {WEDDING_CATEGORIES.filter((x) => x.slug !== c.slug).map((x) => (
                <button key={x.slug} type="button" onClick={() => openWedding(x.slug)} className="rounded-full border border-atlas-400/70 px-4 py-2 text-sm transition hover:border-atlas-950 hover:bg-atlas-950 hover:text-ivory">{x.title}</button>
              ))}
            </div>
          </Reveal>
        </div>
      </section>
    </main>
  );
}

function ProjectPage({ p, goSection, openProject, openLightbox }: { p: Project; goSection: (id: string) => void; openProject: (id: string) => void; openLightbox: (images: { src: string; alt: string }[], index: number) => void }) {
  const next = PROJECTS[(PROJECTS.findIndex((x) => x.id === p.id) + 1) % PROJECTS.length];
  return (
    <main>
      <DetailHero eyebrow={`${p.categoryLabel} — Editorial Feature`} title={p.title} sub={p.feature} image={p.images[0].src} alt={p.images[0].alt} onBack={() => goSection("portfolio")} />
      <section className="bg-ivory">
        <div className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:py-28">
          <div className="grid gap-12 lg:grid-cols-[1.5fr_1fr]">
            <div>
              <Reveal>
                <button type="button" onClick={() => openLightbox(p.images, 0)} className="block w-full" aria-label={`Enlarge main image: ${p.images[0].alt}`}>
                  <ImgReveal src={p.images[0].src} alt={p.images[0].alt} className="aspect-[16/10] w-full" />
                </button>
              </Reveal>
              <div className="mt-4 grid grid-cols-2 gap-4">
                {p.images.slice(1).map((im, i) => (
                  <Reveal key={im.src} delay={0.1 + i * 0.08}>
                    <button type="button" onClick={() => openLightbox(p.images, i + 1)} className="block w-full" aria-label={`Enlarge image: ${im.alt}`}>
                      <ImgReveal src={im.src} alt={im.alt} className="aspect-[4/3] w-full" />
                    </button>
                  </Reveal>
                ))}
              </div>
            </div>
            <Reveal delay={0.15}>
              <p className="font-light text-lg leading-[1.9] text-atlas-800">{p.tone}</p>
              <p className="eyebrow mt-10">Styling details</p>
              <ul className="mt-5 divide-y divide-atlas-300/50 border-y border-atlas-300/50">
                {p.styling.map((s, i) => (
                  <li key={s} className="flex items-baseline gap-4 py-4">
                    <span className="font-display italic text-atlas-400">{String(i + 1).padStart(2, "0")}</span>
                    <span className="text-atlas-800">{s}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-8 bg-cream p-5 text-sm font-light leading-relaxed text-atlas-800">
                <p><strong className="font-medium">Celebration:</strong> {p.categoryLabel}</p>
                <p className="mt-2"><strong className="font-medium">Note:</strong> {REPRESENTATIVE_NOTE}</p>
              </div>
              <button type="button" onClick={() => goSection("enquire")} className="mt-8 w-full bg-atlas-950 py-4 text-xs font-medium uppercase tracking-[0.25em] text-ivory transition hover:bg-atlas-800">Enquire about a similar celebration</button>
              <button type="button" onClick={() => goSection("calculator")} className="mt-3 w-full border border-atlas-950 py-4 text-xs font-medium uppercase tracking-[0.25em] transition hover:bg-atlas-950 hover:text-ivory">Estimate your budget</button>
            </Reveal>
          </div>

          <Reveal>
            <button type="button" onClick={() => openProject(next.id)} className="group mt-20 flex w-full items-center justify-between border-t border-atlas-300/60 pt-8 text-left" aria-label={`Next feature: ${next.title}`}>
              <span>
                <span className="text-[0.65rem] uppercase tracking-[0.3em] text-atlas-500">Next feature</span>
                <span className="font-display mt-2 block text-4xl font-light sm:text-5xl">{next.title}</span>
              </span>
              <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full border border-atlas-400 transition group-hover:bg-atlas-950 group-hover:text-core"><ArrowRight className="h-5 w-5" /></span>
            </button>
          </Reveal>
        </div>
      </section>
    </main>
  );
}
