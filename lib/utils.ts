import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatPrice(price: number): string {
  return new Intl.NumberFormat("es-PE", {
    style: "currency",
    currency: "PEN",
  }).format(price)
}

export function optimizeCloudinaryUrl(url: string | null | undefined, aspect: string = "4:5"): string {
  if (!url) return ""
  if (!url.includes("cloudinary.com")) return url
  
  if (url.includes("/image/upload/")) {
    // Use c_limit instead of c_fill to let CSS object-cover and object-position handle the cropping
    return url.replace("/image/upload/", `/image/upload/c_limit,w_1000,f_auto,q_auto/`)
  }
  return url
}
