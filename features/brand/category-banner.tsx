"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useScroll, useTransform } from "framer-motion";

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
  // We'll use the generated image specifically for "pulseras" or general usage if needed
  const isCollares =
    title.toLowerCase().includes("collar") ||
    title.toLowerCase().includes("colgante");
  const isPulseras = title.toLowerCase().includes("pulsera");
  const isAretes = title.toLowerCase().includes("arete");

  // Bright vibrant yellow background matching the Swarovski reference for ALL categories
  const bgColor = "bg-gradient-to-br from-[#FFF4A3] via-[#FFE81E] to-[#FFCC00]";

  const { scrollY } = useScroll();
  const textY = useTransform(scrollY, [0, 600], [0, -250]);

  return (
    <div
      className={`relative w-full min-h-[400px] md:min-h-[500px] lg:min-h-[600px] flex items-end pb-12 md:pb-16 overflow-hidden ${bgColor}`}
    >
      {/* Background Graphic / Image */}
      <div className="absolute inset-0 z-0 flex items-center justify-center overflow-hidden">
        {/* Background Image Layer */}
        {isAretes && (
          <Image
            src="/images/banners/aretes-banner-swarovski.png"
            fill
            className="object-cover object-center mix-blend-multiply opacity-70"
            alt="Aretes"
            priority
          />
        )}
        {isCollares && (
          <Image
            src="/images/banners/collares-banner-swarovski.png"
            fill
            className="object-cover object-center mix-blend-multiply opacity-70"
            alt="Collares y Colgantes"
            priority
          />
        )}
        {isPulseras && (
          <Image
            src="/images/banners/pulseras-banner-swarovski.png"
            fill
            className="object-cover object-center mix-blend-multiply opacity-70"
            alt="Pulseras"
            priority
          />
        )}
        {/* Subtle radial gradient to simulate lighting */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.6)_0%,transparent_80%)]" />
      </div>

      {/* Content overlay */}
      <div className="relative z-10 container mx-auto px-4 md:px-8 lg:px-12 w-full mt-24">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="max-w-2xl"
        >
          {/* Breadcrumbs */}
          <div className="text-black text-[10px] md:text-[11px] font-medium tracking-[0.2em] uppercase mb-10 flex flex-wrap items-center gap-3">
            <Link href="/" className="hover:opacity-70 transition-colors">
              Inicio
            </Link>
            <span>/</span>
            <Link href="/tienda" className="hover:opacity-70 transition-colors">
              {breadcrumbCategory}
            </Link>
            <span>/</span>
            <span className="text-black">{title}</span>
          </div>

          <h1 className="font-serif text-5xl md:text-[80px] leading-tight font-normal tracking-tight text-black mb-8">
            {title}
          </h1>

          <p className="text-sm md:text-base text-black/80 font-normal leading-relaxed max-w-xl">
            {description ||
              "Descubre nuestra fascinante colección. Explora colores llamativos, cortes geométricos y cadenas delicadas en tonos plateados o dorados. Encuentra el complemento perfecto para tu estilo y personalidad únicos."}
          </p>
        </motion.div>
      </div>
    </div>
  );
}
