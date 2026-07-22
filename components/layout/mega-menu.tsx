"use client";

import Link from "next/link";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import type { Category } from "@/lib/types";
import { categoryImages } from "@/lib/constants";

interface MegaMenuProps {
  isOpen: boolean;
  categories: Category[];
  onLinkClick: () => void;
}

export function MegaMenu({ isOpen, categories, onLinkClick }: MegaMenuProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, y: 8, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 4, scale: 0.98 }}
          transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
          className="absolute top-full left-1/2 -translate-x-1/2 w-[900px] bg-white border border-black/5 shadow-2xl p-10 overflow-hidden origin-top text-black"
        >
          <div className="grid grid-cols-12 gap-12 relative z-10 text-left">
            <div className="col-span-3 space-y-6">
              <h3 className="text-xs font-medium tracking-[0.2em] uppercase text-black/70 mb-6 border-b border-black/5 pb-4">
                Explorar
              </h3>
              <ul className="space-y-4">
                {categories.filter(c => ["aretes", "collares", "pulseras", "carteras"].includes(c.slug)).map((category) => (
                  <li key={category.id}>
                    <Link
                      href={category.slug === "carteras" ? "/carteras" : `/tienda?category=${category.slug}`}
                      className="text-black hover:text-black/80 transition-all flex items-center gap-3 group/item text-sm font-bold uppercase tracking-widest"
                      onClick={onLinkClick}
                    >
                      {category.name}
                    </Link>
                  </li>
                ))}
                <li className="pt-4 mt-4 border-t border-black/5">
                  <span className="text-[10px] uppercase font-bold tracking-widest text-black/40">Colecciones</span>
                </li>
                {categories.filter(c => !["aretes", "collares", "pulseras", "carteras"].includes(c.slug)).map((category) => (
                  <li key={category.id}>
                    <Link
                      href={`/tienda?category=${category.slug}`}
                      className="text-black hover:text-black/80 transition-all flex items-center gap-3 group/item text-sm font-normal"
                      onClick={onLinkClick}
                    >
                      {category.name}
                    </Link>
                  </li>
                ))}
              </ul>
              <Link
                href="/tienda"
                className="inline-flex items-center gap-2 mt-8 text-black text-xs font-medium uppercase tracking-[0.15em] hover:opacity-70 transition-all border-b border-black pb-1"
                onClick={onLinkClick}
              >
                Ver Todo
              </Link>
            </div>

            <div className="col-span-9 grid grid-cols-4 gap-6">
              {categories
                .filter((c) =>
                  ["aretes", "collares", "pulseras", "carteras"].includes(
                    c.slug,
                  ),
                )
                .slice(0, 4)
                .map((category) => (
                  <Link
                    key={category.id}
                    href={`/tienda?category=${category.slug}`}
                    className="group flex flex-col gap-4"
                    onClick={onLinkClick}
                  >
                    <div className="relative aspect-square bg-[#F5F5F5] overflow-hidden flex items-center justify-center">
                      <Image
                        src={
                          categoryImages[category.slug] ||
                          category.image_url ||
                          "/placeholder.jpg"
                        }
                        alt={category.name}
                        fill
                        sizes="(max-width: 768px) 100vw, 280px"
                        className="object-cover mix-blend-multiply transition-transform duration-700 ease-out group-hover:scale-105"
                      />
                    </div>
                    <h4 className="text-sm font-medium text-black text-center tracking-widest uppercase">
                      {category.name}
                    </h4>
                  </Link>
                ))}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
