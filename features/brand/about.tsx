"use client"

import Image from "next/image"
import Link from "next/link"
import { AnimatedTitle } from "@/components/ui/animated-title"

import { useScrollReveal } from "@/hooks/use-scroll-reveal"
import { useSection } from "@/features/studio/components/shell/use-section"
import { aboutContent } from "@/features/studio/lib/section-content"

/** The home layout may place this existing introduction immediately after the campaign. */
export function AboutIntro() {
  const { section, title, subtitle } = useSection("about")
  const reveal = useScrollReveal()
  const { intro } = aboutContent(section)

  return (
    <div id="nosotros" className="bg-[#efeee6] text-center px-[13px] md:px-10 pt-3 md:pt-7 pb-[68px] md:pb-[100px]">
      <div className="mx-auto max-w-[1024px]">
        {subtitle && <p className="collection-caption mb-1">{subtitle}</p>}
        <AnimatedTitle text={title} className="collection-title" />
        <p ref={reveal}
          className="campaign-copy mt-8 whitespace-pre-line"
        >
          {intro}
        </p>
      </div>
    </div>
  )
}

export function About({ includeIntro = true }: { includeIntro?: boolean }) {

  const reveal = useScrollReveal()
  // Texts and image edited in Studio → Secciones → Sobre Nosotros
  const { section } = useSection("about")
  const content = aboutContent(section)

  return (
    <section className="relative overflow-hidden">
      {includeIntro && <AboutIntro />}

      {/* Split Grid - Full Width */}
      <div ref={reveal} data-reveal="campaign" className="campaign-grid grid lg:grid-cols-2 gap-0 items-stretch w-full">

        {/* Left Column: Tall Campaign Image */}
        <div
          className="relative lg:min-h-[min(50vw,56rem)] bg-[#EAEAEA] overflow-hidden"
        >
          <div className="absolute inset-0">
            <Image
              src={content.image}
              alt={content.imageAlt}
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
          </div>
        </div>

        {/* Right Column: Beige/Cream Panel */}
        <div
          className="campaign-panel bg-white"
        >
          <span className="collection-caption text-black">{content.label}</span>
          <h2 className="campaign-title text-black">
            {content.heading}
          </h2>
          <p className="campaign-copy text-black whitespace-pre-line">
            {content.body}
          </p>
          <Link
            href={content.ctaHref}
            className="campaign-link text-black hover:opacity-70"
          >
            {content.ctaLabel}
          </Link>
        </div>

      </div>
    </section>
  )
}
