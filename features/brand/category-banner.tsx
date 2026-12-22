"use client";

import Image from "next/image";
import Link from "next/link";
import { AnimatedTitle } from "@/components/ui/animated-title";
import { categoryImages } from "@/lib/constants";
import { cn } from "@/lib/utils";

interface CategoryBannerProps {
  title: string;
  slug: string;
  description?: string;
  image?: string;
}

export function CategoryBanner({ title, slug, description, image }: CategoryBannerProps) {
  const isShop = slug === "todos";
  const cover = categoryImages[slug] || image || categoryImages.pulseras;
  // The portrait campaign places the earrings in the lower half of the frame.
  const portrait = slug === "edicion-limitada";
  const sizes = portrait
    ? "(min-width: 1420px) 920px, (min-width: 1025px) 65vw, 100vw"
    : "(min-width: 1450px) 1160px, (min-width: 1025px) 80vw, 100vw";

  return (
    <div className={cn("relative isolate", isShop
      ? "bg-[#f2efe9] lg:min-h-[clamp(420px,36.5vw,600px)]"
      : "bg-[#efede4] min-[64.0625rem]:min-h-[520px] min-[64.0625rem]:bg-[#f7f5f0]")}>
      <div className={cn("relative overflow-hidden", isShop
        ? "aspect-[2/1] lg:absolute lg:inset-0 lg:aspect-auto lg:-z-10"
        : "min-[64.0625rem]:absolute min-[64.0625rem]:inset-y-0 min-[64.0625rem]:right-0 min-[64.0625rem]:-z-10 min-[64.0625rem]:h-auto min-[64.0625rem]:[mask-image:linear-gradient(to_right,transparent_1%,#0003_15%,black_44%)]",
        !isShop && (portrait
          ? "h-[clamp(188px,58vw,520px)] min-[64.0625rem]:w-[min(65%,920px)]"
          : "h-[188px] md:h-[236px] min-[64.0625rem]:w-[min(80%,1160px)]"))}>
        <Image
          key={cover}
          src={cover}
          fill
          alt=""
          loading="eager"
          fetchPriority="high"
          sizes={isShop ? "100vw" : sizes}
          className={cn("object-cover", slug === "collares" && "object-[50%_70%]", portrait && "object-[50%_63%]")}
        />
        {isShop && <div className="absolute inset-0 hidden lg:block bg-linear-to-r from-[#f7f5f0] via-[#f7f5f0]/85 via-38% to-transparent to-65%" />}
      </div>
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[calc(var(--store-header,56px)+12px)] bg-linear-to-b from-white/95 via-white/65 via-70% to-transparent lg:h-[calc(var(--store-header,100px)+16px)]" />
      <div className={cn("relative px-[13px]", isShop
        ? "py-4 lg:pl-[5.6%] lg:pr-0 lg:pt-[calc(var(--store-header,100px)+20px)] lg:pb-12 lg:w-[46%]"
        : "mx-auto max-w-[1450px] py-[13px] md:px-[34px] md:py-[21px] min-[64.0625rem]:px-20 min-[64.0625rem]:pt-[calc(var(--store-header,100px)+23px)] min-[64.0625rem]:pb-12")}>
        <nav aria-label="Ruta de navegación" className={cn("hidden flex-wrap items-center gap-3 text-sm tracking-[0.025rem]",
          isShop ? "lg:flex mb-12" : "min-[64.0625rem]:flex mb-[43px]")}>
          <Link href="/" className="hover:underline">Inicio</Link>
          <span aria-hidden="true">/</span>
          {!isShop && (
            <>
              <Link href="/tienda" className="hover:underline">Tienda</Link>
              <span aria-hidden="true">/</span>
            </>
          )}
          <span aria-current="page">{title}</span>
        </nav>
        {isShop ? (
          <AnimatedTitle as="h1" text={title} theme="light"
            className="font-medium text-[20px] lg:text-[clamp(36px,3.3vw,47px)] leading-[1.2] tracking-normal text-left wrap-anywhere" />
        ) : (
          <h1 className="font-serif text-[21px] font-medium leading-[1.2] tracking-normal text-balance wrap-anywhere md:text-[27px] min-[64.0625rem]:max-w-[min(600px,46vw)] min-[64.0625rem]:text-[47px]">
            {title}
          </h1>
        )}
        {description && (
          <p className={cn("text-black text-pretty wrap-anywhere", isShop
            ? "mt-1 lg:mt-6 max-w-xl text-xs lg:text-[13px] leading-[1.4] lg:leading-[1.6] tracking-[0.025rem]"
            : "mt-[5px] min-h-[30px] text-[11px] leading-[1.2] tracking-[0.25px] md:mt-2 md:text-xs min-[64.0625rem]:mt-6 min-[64.0625rem]:max-w-[min(600px,42vw)] min-[64.0625rem]:text-[13px] min-[64.0625rem]:leading-[1.6]")}>
            {description}
          </p>
        )}
      </div>
    </div>
  );
}
