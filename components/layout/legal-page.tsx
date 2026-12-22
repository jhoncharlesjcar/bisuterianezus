import type { ReactNode } from "react"
import { Header } from "@/components/layout/header"
import styles from "./legal-page.module.css"

type LegalPageProps = {
  title: string
  updated?: string
  children: ReactNode
}

export function LegalPage({ title, updated, children }: LegalPageProps) {
  return (
    <div className="min-h-screen bg-white text-black">
      <Header variant="solid" />
      <main className={styles.page}>
        <article className="mx-auto max-w-5xl">
          <h1 className="font-serif text-[27px] leading-[1.2] font-medium tracking-normal text-balance min-[1025px]:text-[47px]">
            {title}
          </h1>
          {updated && <p className="font-semibold">Última actualización: {updated}</p>}
          {children}
        </article>
      </main>
    </div>
  )
}
