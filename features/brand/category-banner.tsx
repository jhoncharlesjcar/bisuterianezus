"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { AnimatedTitle } from "@/components/ui/animated-title";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

import { useStudioConfig } from "@/features/studio/components/shell/studio-preview-provider";

interface CategoryBannerProps {
  title: string;
  description?: string;
  breadcrumbCategory?: string;
}

export function CategoryBanner({
  title,
  description,
  breadcrumbCategory = "Fashion Jewelry",
}: CategoryBannerProps) {
  const bannerRef = useRef<HTMLDivElement>(null);
  const imageContainerRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLDivElement>(null);

  // We'll use the generated image specifically for "pulseras" or general usage if needed
  const isCollares =
    title.toLowerCase().includes("collar") ||
    title.toLowerCase().includes("colgante");
  const isPulseras = title.toLowerCase().includes("pulsera");
  const isAretes = title.toLowerCase().includes("arete");
  const isCarteras = title.toLowerCase().includes("cartera") || title.toLowerCase().includes("bolso");

  // Bright vibrant yellow background for jewellery, and soft studio pastel for carteras
  const defaultBgColor = "bg-gradient-to-br from-[#FFF4A3] via-[#FFE81E] to-[#FFCC00]";
  const carterasBgColor = "bg-gradient-to-r from-[#FDE8E9] via-[#F8F4F0] to-[#E5EFF5]";
  const activeBgColor = isCarteras ? carterasBgColor : defaultBgColor;

  const { config: studioConfig } = useStudioConfig();
  const motionConfig = studioConfig.motion;

  useGSAP(
    () => {
      if (!imageContainerRef.current || !imageRef.current) return;

      if (!motionConfig.enabled) {
        gsap.set(imageContainerRef.current, { clipPath: "inset(0% 0% 0% 0%)" });
        return;
      }

      // Reveal mask vertical sweep (clipPath)
      gsap.fromTo(
        imageContainerRef.current,
        { clipPath: "inset(0% 0% 100% 0%)" },
        {
          clipPath: "inset(0% 0% 0% 0%)",
          duration: motionConfig.defaultDuration * 1.4,
          ease: motionConfig.defaultEase === 'luxury' ? "power3.out" : "power2.out",
          scrollTrigger: motionConfig.scrollTrigger ? {
            trigger: imageContainerRef.current,
            start: "top 85%",
            toggleActions: "play none none reverse",
          } : undefined,
        }
      );

      // Subtle parallax vertical offset (6% travel)
      gsap.fromTo(
        imageRef.current,
        { yPercent: -6 },
        {
          yPercent: 6,
          ease: "none",
          scrollTrigger: motionConfig.scrollTrigger ? {
            trigger: bannerRef.current,
            start: "top bottom",
            end: "bottom top",
            scrub: 1.2,
          } : undefined,
        }
      );
    },
    { dependencies: [motionConfig], scope: bannerRef }
  );

  return (
    <div
      ref={bannerRef}
      className={`relative w-full pt-52 md:pt-60 lg:pt-65 min-h-85 md:min-h-105 flex items-end pb-12 md:pb-16 overflow-hidden ${activeBgColor}`}
    >
      {/* Background Graphic / Image */}
      <div
        ref={imageContainerRef}
        className="absolute inset-0 z-0 flex items-center justify-center overflow-hidden"
        style={{ clipPath: "inset(0% 0% 100% 0%)" }}
      >
        {/* Background Image Layer (Parallax Container) */}
        <div ref={imageRef} className="absolute inset-[-10%] w-[120%] h-[120%]">
          {isAretes && (
            <Image
              src="/images/banners/aretes-banner-premium.png"
              fill
              className="object-cover object-center mix-blend-multiply opacity-100"
              alt="Aretes"
              priority
            />
          )}
          {isCollares && (
            <Image
              src="/images/banners/collares-banner-premium.png"
              fill
              className="object-cover object-center mix-blend-multiply opacity-100"
              alt="Collares y Colgantes"
              priority
            />
          )}
          {isPulseras && (
            <Image
              src="/images/banners/pulseras-banner-premium.png"
              fill
              className="object-cover object-center mix-blend-multiply opacity-100"
              alt="Pulseras"
              priority
            />
          )}
          {isCarteras && (
            <Image
              src="/images/banners/carteras-banner-premium.png"
              fill
              className="object-cover object-center opacity-100"
              alt="Carteras y Bolsos"
              priority
            />
          )}
          {/* Subtle radial gradient to simulate lighting */}
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.6)_0%,transparent_80%)] z-20 pointer-events-none" />
        </div>
      </div>

      {/* Content overlay */}
      <div className="relative z-10 container mx-auto px-4 max-w-7xl w-full">
        <div className="max-w-2xl">
          {/* Breadcrumbs */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-black text-[10px] md:text-[11px] font-medium tracking-[0.2em] uppercase mb-10 flex flex-wrap items-center gap-3"
          >
            <Link href="/" className="hover:opacity-70 transition-colors">
              Inicio
            </Link>
            <span>/</span>
            <Link href="/tienda" className="hover:opacity-70 transition-colors">
              {breadcrumbCategory}
            </Link>
            <span>/</span>
            <span className="text-black">{title}</span>
          </motion.div>

          {/* Animated Category Title (Editorial Mask Reveal) */}
          <AnimatedTitle
            as="h1"
            text={title}
            theme="light"
            className="font-serif text-5xl md:text-[60px] leading-tight font-bold tracking-tight text-black mb-2 text-left"
            duration={1.1}
            stagger={0.03}
            ease="power3.out"
          />

          <motion.p
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="text-sm md:text-base text-black/80 font-normal leading-relaxed max-w-xl"
          >
            {description ||
              "Descubre nuestra fascinante colección. Explora colores llamativos, cortes geométricos y cadenas delicadas en tonos plateados o dorados. Encuentra el complemento perfecto para tu estilo y personalidad únicos."}
          </motion.p>
        </div>
      </div>
    </div>
  );
}
