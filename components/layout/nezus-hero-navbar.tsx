"use client";

import { useState, useEffect, useRef } from "react";
import { motion, useScroll, useTransform, AnimatePresence } from "framer-motion";
import Link from "next/link";

// ── Íconos inline ─────────────────────────────────────────────────────────────
const IconSearch = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
  </svg>
);
const IconBag = ({ count = 0 }: { count?: number }) => (
  <span className="relative inline-flex" aria-label={`Bolsa, ${count} items`}>
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/>
      <line x1="3" y1="6" x2="21" y2="6"/>
      <path d="M16 10a4 4 0 0 1-8 0"/>
    </svg>
    {count > 0 && (
      <span className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-[#0f0d0b] text-white text-[9px] font-semibold flex items-center justify-center leading-none">
        {count}
      </span>
    )}
  </span>
);
const IconMenu = ({ open }: { open: boolean }) => (
  <span className="flex flex-col gap-[5px] w-5" aria-hidden="true">
    <span className={`block h-px bg-current transition-all duration-300 origin-center ${open ? "rotate-45 translate-y-[6px]" : ""}`} />
    <span className={`block h-px bg-current transition-all duration-300 ${open ? "opacity-0 scale-x-0" : ""}`} />
    <span className={`block h-px bg-current transition-all duration-300 origin-center ${open ? "-rotate-45 -translate-y-[6px]" : ""}`} />
  </span>
);

// ── Config ────────────────────────────────────────────────────────────────────
const NAV_LINKS = [
  { label: "Inicio",    href: "/" },
  { label: "Aretes",   href: "/tienda?category=aretes" },
  { label: "Collares", href: "/tienda?category=collares" },
  { label: "Pulseras", href: "/tienda?category=pulseras" },
  { label: "Carteras", href: "/tienda?category=carteras" },
  { label: "Tienda",   href: "/tienda", hasDropdown: true },
  { label: "Nosotros", href: "/nosotros" },
  { label: "Contacto", href: "/#contacto" },
];

interface NezusHeroNavbarProps {
  cartCount?: number;
  announcementText?: string;
  heroImage?: string | null;
  heroTitle?: string;
  heroSubtitle?: string;
  heroCTA?: string;
}

// ── Componente principal ──────────────────────────────────────────────────────
export default function NezusHeroNavbar({
  cartCount = 0,
  announcementText = "Envío gratuito en compras mayores a S/ 200",
  heroImage = null,         // URL de tu imagen hero
  heroTitle = "Nueva Colección",
  heroSubtitle = "Bisutería artesanal de autor",
  heroCTA = "Explorar",
}: NezusHeroNavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [announcementVisible, setAnnouncement] = useState(true);
  const heroRef = useRef<HTMLElement>(null);

  // Detectar scroll para disparar transición
  useEffect(() => {
    const onScroll = () => {
      const threshold = window.innerHeight * 0.35;
      setScrolled(window.scrollY > threshold);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Cerrar menú mobile al hacer scroll
  useEffect(() => {
    if (scrolled) setMobileOpen(false);
  }, [scrolled]);

  return (
    <>
      {/* ══════════════════════════════════════════════════════════════
          ANNOUNCEMENT BAR
      ══════════════════════════════════════════════════════════════ */}
      <AnimatePresence>
        {announcementVisible && (
          <motion.div
            initial={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="relative bg-[#0f0d0b] text-white overflow-hidden"
            style={{ zIndex: 60 }}
          >
            <div className="flex items-center justify-center px-4 py-2.5 gap-4">
              <p
                className="text-center"
                style={{ fontSize: "11px", letterSpacing: "0.12em", fontFamily: "'Montserrat', sans-serif" }}
              >
                {announcementText}
              </p>
              <button
                onClick={() => setAnnouncement(false)}
                className="absolute right-4 opacity-60 hover:opacity-100 transition-opacity"
                aria-label="Cerrar anuncio"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                  <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                </svg>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ══════════════════════════════════════════════════════════════
          NAVBAR — sticky, cambia al scroll
      ══════════════════════════════════════════════════════════════ */}
      <header
        className="sticky top-0 w-full"
        style={{
          zIndex: 50,
          background: scrolled ? "#faf9f7" : "transparent",
          borderBottom: scrolled ? "0.5px solid #e2dfd8" : "none",
          transition: "background 0.4s ease, border-color 0.4s ease",
          fontFamily: "'Montserrat', sans-serif",
        }}
      >
        {/* ── ESTADO SCROLLED: navbar compacto con logo izquierda ── */}
        <div
          style={{
            opacity: scrolled ? 1 : 0,
            pointerEvents: scrolled ? "auto" : "none",
            transform: scrolled ? "translateY(0)" : "translateY(-8px)",
            transition: "opacity 0.35s ease, transform 0.35s ease",
            height: scrolled ? "56px" : "0px",
            overflow: "hidden",
          }}
        >
          <div className="max-w-screen-xl mx-auto px-6 lg:px-10 h-14 flex items-center">
            {/* Logo pequeño izquierda */}
            <Link
              href="/"
              className="mr-auto text-[#0f0d0b] hover:text-[#b8965c] transition-colors duration-200"
              style={{
                fontFamily: "'Cormorant Garamond', Georgia, serif",
                fontSize: "20px",
                fontWeight: 300,
                letterSpacing: "0.16em",
                textTransform: "uppercase",
                textDecoration: "none",
              }}
              aria-label="Nezus — inicio"
            >
              NEZUS
            </Link>

            {/* Links desktop */}
            <nav className="hidden lg:flex items-center mx-8" aria-label="Navegación principal">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.label}
                  href={link.href}
                  className="relative px-3 text-[#1a1714] hover:text-[#b8965c] transition-colors duration-150 group"
                  style={{ fontSize: "11px", letterSpacing: "0.06em", lineHeight: "56px", textDecoration: "none", whiteSpace: "nowrap" }}
                >
                  {link.label}
                  {link.hasDropdown && (
                    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="inline ml-1 -mt-0.5" aria-hidden="true">
                      <polyline points="6 9 12 15 18 9"/>
                    </svg>
                  )}
                  {/* Underline hover dorado */}
                  <span
                    className="absolute bottom-0 left-3 right-3 h-px bg-[#b8965c] scale-x-0 group-hover:scale-x-100 transition-transform duration-200 origin-left"
                    aria-hidden="true"
                  />
                </Link>
              ))}
            </nav>

            {/* Íconos */}
            <div className="flex items-center gap-4 text-[#1a1714]">
              <button className="hidden lg:flex hover:text-[#b8965c] transition-colors duration-150 p-1" aria-label="Buscar">
                <IconSearch />
              </button>
              <button className="hover:text-[#b8965c] transition-colors duration-150 p-1">
                <IconBag count={cartCount} />
              </button>
              {/* Hamburguesa mobile */}
              <button
                className="lg:hidden p-1 hover:text-[#b8965c] transition-colors duration-150"
                onClick={() => setMobileOpen(!mobileOpen)}
                aria-label={mobileOpen ? "Cerrar menú" : "Abrir menú"}
                aria-expanded={mobileOpen}
              >
                <IconMenu open={mobileOpen} />
              </button>
            </div>
          </div>
        </div>

        {/* ── ESTADO HERO: solo links debajo del logo grande ── */}
        <div
          style={{
            opacity: scrolled ? 0 : 1,
            pointerEvents: scrolled ? "none" : "auto",
            transform: scrolled ? "translateY(-8px)" : "translateY(0)",
            transition: "opacity 0.35s ease, transform 0.35s ease",
            height: scrolled ? "0px" : "auto",
            overflow: "hidden",
          }}
        >
          {/* Fila superior: links utilitarios */}
          <div className="max-w-screen-xl mx-auto px-6 lg:px-10 py-3 flex items-center justify-between">
            <span style={{ fontSize: "11px", letterSpacing: "0.08em", color: "rgba(255,255,255,0.85)", textDecoration: "none" }}>
              {/* espacio reservado izquierda */}
            </span>
            {/* Links desktop */}
            <nav className="hidden lg:flex items-center gap-1" aria-label="Navegación principal hero">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.label}
                  href={link.href}
                  className="relative px-3 py-1 text-white/90 hover:text-white transition-colors duration-150 group"
                  style={{ fontSize: "11px", letterSpacing: "0.06em", textDecoration: "none", whiteSpace: "nowrap" }}
                >
                  {link.label}
                  {link.hasDropdown && (
                    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="inline ml-0.5 -mt-0.5" aria-hidden="true">
                      <polyline points="6 9 12 15 18 9"/>
                    </svg>
                  )}
                  <span className="absolute bottom-0 left-3 right-3 h-px bg-white/70 scale-x-0 group-hover:scale-x-100 transition-transform duration-200 origin-left" aria-hidden="true"/>
                </Link>
              ))}
            </nav>
            {/* Íconos hero */}
            <div className="flex items-center gap-4 text-white/90">
              <button className="hidden lg:flex hover:text-white transition-colors p-1" aria-label="Buscar">
                <IconSearch />
              </button>
              <button className="hover:text-white transition-colors p-1">
                <IconBag count={cartCount} />
              </button>
              <button
                className="lg:hidden p-1"
                onClick={() => setMobileOpen(!mobileOpen)}
                aria-label={mobileOpen ? "Cerrar menú" : "Abrir menú"}
                aria-expanded={mobileOpen}
              >
                <IconMenu open={mobileOpen} />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* ══════════════════════════════════════════════════════════════
          HERO SECTION — logo grande centrado
      ══════════════════════════════════════════════════════════════ */}
      <section
        ref={heroRef}
        className="relative w-full flex flex-col"
        style={{
          minHeight: "100svh",
          marginTop: "-56px", // compensar altura del sticky header en hero state
          fontFamily: "'Montserrat', sans-serif",
        }}
      >
        {/* Imagen de fondo */}
        <div className="absolute inset-0 overflow-hidden">
          {heroImage ? (
            <img
              src={heroImage}
              alt=""
              className="w-full h-full object-cover object-center"
              style={{ transform: "scale(1.03)" }}
              aria-hidden="true"
            />
          ) : (
            /* Placeholder degradado cuando no hay imagen */
            <div
              className="w-full h-full"
              style={{ background: "linear-gradient(135deg, #1a1410 0%, #2d2218 40%, #3d2e1e 70%, #1a1410 100%)" }}
              aria-hidden="true"
            />
          )}
          {/* Overlay semitransparente */}
          <div
            className="absolute inset-0"
            style={{ background: "linear-gradient(to bottom, rgba(0,0,0,0.25) 0%, rgba(0,0,0,0.05) 50%, rgba(0,0,0,0.55) 100%)" }}
            aria-hidden="true"
          />
        </div>

        {/* ── LOGO GRANDE centrado ──────────────────────────────── */}
        <div
          className="relative flex-1 flex flex-col items-center justify-start pt-16 lg:pt-20"
          style={{ zIndex: 1 }}
        >
          <motion.a
            href="/"
            aria-label="Nezus — inicio"
            style={{
              fontFamily: "'Cormorant Garamond', Georgia, serif",
              textTransform: "uppercase",
              textDecoration: "none",
              color: "white",
              display: "block",
              textAlign: "center",
              // Escala responsive: grande en desktop, adaptado en mobile
              fontSize: "clamp(56px, 12vw, 140px)",
              fontWeight: 300,
              letterSpacing: "0.06em",
              lineHeight: 1,
              opacity: scrolled ? 0 : 1,
              transform: scrolled ? "scale(0.85) translateY(-20px)" : "scale(1) translateY(0)",
              transition: "opacity 0.45s cubic-bezier(0.4,0,0.2,1), transform 0.45s cubic-bezier(0.4,0,0.2,1)",
              pointerEvents: scrolled ? "none" : "auto",
            }}
          >
            NEZUS
          </motion.a>
        </div>

        {/* ── Contenido hero inferior ──────────────────────────── */}
        <div
          className="relative px-6 lg:px-16 pb-12 lg:pb-16 max-w-screen-xl mx-auto w-full"
          style={{ zIndex: 1 }}
        >
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.7 }}
            style={{
              fontSize: "11px",
              letterSpacing: "0.2em",
              textTransform: "uppercase",
              color: "rgba(255,255,255,0.75)",
              marginBottom: "0.5rem",
            }}
          >
            {heroSubtitle}
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.7 }}
            style={{
              fontFamily: "'Cormorant Garamond', Georgia, serif",
              fontSize: "clamp(36px, 5vw, 64px)",
              fontWeight: 300,
              color: "white",
              lineHeight: 1.1,
              marginBottom: "1.5rem",
              maxWidth: "600px",
            }}
          >
            {heroTitle}
          </motion.h1>
          <motion.a
            href="/tienda"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.55, duration: 0.6 }}
            className="inline-flex items-center gap-3 group"
            style={{
              background: "white",
              color: "#0f0d0b",
              padding: "13px 36px",
              fontSize: "10px",
              fontWeight: 600,
              letterSpacing: "0.22em",
              textTransform: "uppercase",
              textDecoration: "none",
              borderRadius: "1px",
              fontFamily: "'Montserrat', sans-serif",
              transition: "background 0.25s, color 0.25s, letter-spacing 0.25s",
            }}
            onMouseEnter={e => { e.currentTarget.style.background = "#0f0d0b"; e.currentTarget.style.color = "#d4a853"; e.currentTarget.style.letterSpacing = "0.3em"; }}
            onMouseLeave={e => { e.currentTarget.style.background = "white"; e.currentTarget.style.color = "#0f0d0b"; e.currentTarget.style.letterSpacing = "0.22em"; }}
          >
            {heroCTA}
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true">
              <line x1="5" y1="12" x2="19" y2="12"/>
              <polyline points="12 5 19 12 12 19"/>
            </svg>
          </motion.a>
        </div>

        {/* Dots de carrusel (decorativos) */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2" aria-hidden="true">
          {[0, 1].map((i) => (
            <span key={i} className="w-1.5 h-1.5 rounded-full" style={{ background: i === 0 ? "white" : "rgba(255,255,255,0.35)" }} />
          ))}
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════
          MENÚ MOBILE OVERLAY
      ══════════════════════════════════════════════════════════════ */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, x: "100%" }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: "100%" }}
            transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
            className="fixed inset-0 bg-[#faf9f7] flex flex-col"
            style={{ zIndex: 55, fontFamily: "'Montserrat', sans-serif" }}
            role="dialog"
            aria-label="Menú de navegación"
            aria-modal="true"
          >
            {/* Header del menú */}
            <div className="flex items-center justify-between px-6 h-14 border-b" style={{ borderColor: "#e2dfd8" }}>
              <span
                style={{
                  fontFamily: "'Cormorant Garamond', serif",
                  fontSize: "20px",
                  fontWeight: 300,
                  letterSpacing: "0.16em",
                  textTransform: "uppercase",
                  color: "#0f0d0b",
                }}
              >
                NEZUS
              </span>
              <button
                onClick={() => setMobileOpen(false)}
                className="p-2 text-[#0f0d0b] hover:text-[#b8965c] transition-colors"
                aria-label="Cerrar menú"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
                  <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                </svg>
              </button>
            </div>

            {/* Links */}
            <nav className="flex-1 overflow-y-auto py-2">
              {NAV_LINKS.map((link, i) => (
                <motion.a
                  key={link.label}
                  href={link.href}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.06, duration: 0.3 }}
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-between px-6 hover:text-[#b8965c] transition-colors duration-150 border-b"
                  style={{
                    minHeight: "56px",
                    fontSize: "13px",
                    letterSpacing: "0.1em",
                    color: "#1a1714",
                    textDecoration: "none",
                    textTransform: "uppercase",
                    borderColor: "#f0ede6",
                  }}
                >
                  {link.label}
                  {link.hasDropdown ? (
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
                      <polyline points="6 9 12 15 18 9"/>
                    </svg>
                  ) : (
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
                      <line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>
                    </svg>
                  )}
                </motion.a>
              ))}
            </nav>

            {/* CTA inferior mobile */}
            <div className="px-6 py-6 border-t" style={{ borderColor: "#e2dfd8" }}>
              <Link
                href="/tienda"
                onClick={() => setMobileOpen(false)}
                style={{
                  display: "block",
                  width: "100%",
                  textAlign: "center",
                  padding: "14px",
                  background: "#0f0d0b",
                  color: "#d4a853",
                  fontSize: "10px",
                  fontWeight: 600,
                  letterSpacing: "0.22em",
                  textTransform: "uppercase",
                  textDecoration: "none",
                  borderRadius: "1px",
                }}
              >
                Ver Colección
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
