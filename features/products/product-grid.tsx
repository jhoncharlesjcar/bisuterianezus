import type { Product } from "@/lib/types"
import ProductCard from "@/features/products/product-card"

export const catalogAction = "inline-flex min-h-12 min-w-[min(220px,100%)] max-w-full items-center justify-center border border-black bg-black px-5 py-3 text-center text-sm font-semibold tracking-[0.025rem] text-white transition-colors duration-300 hover:bg-white hover:text-black focus-visible:outline-2 focus-visible:outline-offset-4 active:bg-neutral-200 active:text-black"

export function ProductGrid({ groups }: { groups: Product[][] }) {
  return (
    <div className="grid grid-cols-2 gap-1 md:grid-cols-3 lg:grid-cols-4 lg:gap-[5px]">
      {groups.map(([product, ...alternatives], index) => (
        <ProductCard key={product.id} catalog product={product} index={index} alternatives={alternatives} />
      ))}
    </div>
  )
}
