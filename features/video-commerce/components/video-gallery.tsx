'use client'

import { VideoCard } from './video-card'
import { AnimatedTitle } from '@/components/ui/animated-title'
import { useSection } from '@/features/studio/components/shell/use-section'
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
    // Title edited in Studio → Secciones → Video Commerce
    const { title, subtitle } = useSection('videoCommerce')
    if (!videos || videos.length === 0) return null

    return (
        <section className="pt-12 md:pt-24 pb-6 md:pb-10 bg-white relative overflow-hidden">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Single Unique Title */}
                <div className="text-center mb-10 md:mb-14">
                    {subtitle && <p className="collection-caption text-black mb-3">{subtitle}</p>}
                    <AnimatedTitle
                        text={title}
                        theme="light"
                        className="collection-title text-black text-center"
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
