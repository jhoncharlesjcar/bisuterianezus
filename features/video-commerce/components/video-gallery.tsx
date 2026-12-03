'use client'

import { VideoCard } from './video-card'
import { AnimatedTitle } from '@/components/ui/animated-title'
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
        <section className="py-16 md:py-24 bg-white border-t border-neutral-100 relative overflow-hidden">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Single Unique Title */}
                <div className="text-center mb-10 md:mb-14">
                    <AnimatedTitle
                        text="NEZUS REELS"
                        theme="light"
                        className="text-3xl md:text-4xl lg:text-5xl font-serif text-black font-normal tracking-wide text-center uppercase"
                        duration={1.1}
                        stagger={0.03}
                        ease="power3.out"
                    />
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
