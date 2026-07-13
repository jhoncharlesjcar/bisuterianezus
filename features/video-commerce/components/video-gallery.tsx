'use client'

import { VideoCard } from './video-card'
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselPrevious,
  CarouselNext,
} from '@/components/ui/carousel'

interface VideoGalleryProps {
    videos: any[]
}

export function VideoGallery({ videos }: VideoGalleryProps) {
    if (!videos || videos.length === 0) return null

    return (
        <section className="py-20 bg-white border-t border-neutral-100 relative overflow-hidden">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
                    <div>
                        <span className="text-[#D4AF37] text-[10px] font-semibold tracking-[0.2em] uppercase font-sans">
                            Lookbook en Movimiento
                        </span>
                        <h2 className="text-neutral-900 text-2xl md:text-3xl font-light font-serif mt-2 tracking-wide">
                            Video Commerce
                        </h2>
                    </div>
                    <p className="text-neutral-500 text-xs max-w-sm md:text-right font-sans leading-relaxed">
                        Descubre el brillo, la caída y la delicadeza de nuestras piezas de bisutería fina artesanal talladas a mano.
                    </p>
                </div>

                {/* Horizontal Carousel */}
                <div className="relative px-4 sm:px-10">
                    <Carousel
                        opts={{
                            align: 'start',
                            loop: false,
                        }}
                        className="w-full"
                    >
                        <CarouselContent className="-ml-6">
                            {videos.map((video) => (
                                <CarouselItem
                                    key={video.id}
                                    className="pl-6 basis-full sm:basis-1/2 md:basis-1/3 lg:basis-1/4"
                                >
                                    <VideoCard video={video} />
                                </CarouselItem>
                            ))}
                        </CarouselContent>
                        <CarouselPrevious className="left-0 -translate-x-2 sm:-translate-x-1/2 bg-white/80 hover:bg-neutral-50 text-neutral-800 border-neutral-200" />
                        <CarouselNext className="right-0 translate-x-2 sm:translate-x-1/2 bg-white/80 hover:bg-neutral-50 text-neutral-800 border-neutral-200" />
                    </Carousel>
                </div>
            </div>
        </section>
    )
}
