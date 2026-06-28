import Link from "next/link"
import { Header } from "@/components/layout/header"
import { Button } from "@/components/ui/button"

export default function NotFound() {
  return (
    <main className="min-h-screen text-black flex flex-col bg-[#FAFAFA]">
      <Header variant="solid" hideTicker />

      <div className="flex-1 flex items-center justify-center px-4">
        <div className="text-center max-w-lg">
          <div className="select-none">
            <span
              className="font-serif font-thin text-black/5 leading-none block"
              style={{ fontSize: "clamp(8rem, 20vw, 16rem)" }}
              aria-hidden="true"
            >
              404
            </span>
          </div>

          <div className="w-16 h-px bg-black/20 mx-auto mb-8 -mt-8 md:-mt-12" />

          <h1 className="text-3xl md:text-4xl font-serif font-light mb-4 tracking-tight">
            Pagina no encontrada
          </h1>
          <p className="text-black/50 font-light mb-10 leading-relaxed text-sm md:text-base max-w-sm mx-auto">
            La pagina que buscas no existe o fue movida. Explora nuestra coleccion y encuentra tu proxima pieza favorita.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button
              asChild
              className="h-12 px-8 bg-black text-white border border-black hover:bg-white hover:text-black rounded-none uppercase tracking-widest text-[10px] font-medium transition-all duration-300"
            >
              <Link href="/tienda">Ver la tienda</Link>
            </Button>

            <Button
              asChild
              variant="outline"
              className="h-12 px-8 rounded-none border-black/20 hover:border-black hover:bg-transparent uppercase tracking-widest text-[10px] font-medium transition-all duration-300"
            >
              <Link href="/">Ir al inicio</Link>
            </Button>
          </div>
        </div>
      </div>

      <footer className="py-8 text-center">
        <span className="font-serif font-thin text-black/20 text-xl tracking-widest">
          NEZUS
        </span>
      </footer>
    </main>
  )
}