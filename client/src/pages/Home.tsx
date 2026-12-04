import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRightIcon } from 'lucide-react';
import CircularCarousel from '../components/CircularCarousel';
import type { CarouselItem } from '../components/CircularCarousel';
import Pricing from '../components/Pricing';
import Faq from '../components/Faq';
import ad1 from '../assets/carousel/ad-1.mp4';
import ad2 from '../assets/carousel/ad-2.mp4';
import ad3 from '../assets/carousel/ad-3.mp4';
import ad4 from '../assets/carousel/ad-4.mp4';
import ad5 from '../assets/carousel/ad-5.mp4';

const BASE_VIDEOS: CarouselItem[] = [
    { src: ad1, title: 'Campaign 01', mediaType: 'video' },
    { src: ad2, title: 'Campaign 02', mediaType: 'video' },
    { src: ad3, title: 'Campaign 03', mediaType: 'video' },
    { src: ad4, title: 'Campaign 04', mediaType: 'video' },
    { src: ad5, title: 'Campaign 05', mediaType: 'video' },
];

export default function Home() {
    const navigate = useNavigate();
    const [cardWidth, setCardWidth] = useState(250);

    useEffect(() => {
        const updateSize = () => {
            const w = window.innerWidth;
            if (w < 640) setCardWidth(155);
            else if (w < 1024) setCardWidth(205);
            else setCardWidth(250);
        };
        updateSize();
        window.addEventListener('resize', updateSize);
        return () => window.removeEventListener('resize', updateSize);
    }, []);

    // Repeat the 5 uploaded videos into a 10-card ring so the 3D cylinder spans the viewport cleanly
    const carouselItems = useMemo<CarouselItem[]>(
        () => [...BASE_VIDEOS, ...BASE_VIDEOS],
        []
    );

    return (
        <main className="relative w-full bg-transparent text-white">
            {/* Hero — 3D rotating video carousel with centered branding */}
            <section className="relative h-screen w-full overflow-hidden">
                {/* Full-viewport 3D rotating video carousel */}
                <div className="absolute inset-0 z-10">
                    <CircularCarousel
                        items={carouselItems}
                        preset="cylinder"
                        intro="rise"
                        cardWidth={cardWidth}
                        aspectRatio={9 / 16}
                        gap={26}
                        curve={0}
                        tilt={-6}
                        perspective={2200}
                        autoplay="drift"
                        speed={11}
                        direction="left"
                        draggable={true}
                        momentum={0.65}
                        snap={false}
                        pauseOnHover={false}
                        focusOnClick={false}
                        parallax={0.35}
                        stretch={0.45}
                        depthFade={0.65}
                        fadeColor="#000000"
                        innerShade={0.65}
                        cornerRadius={18}
                        captions={false}
                    />
                </div>

                {/* Subtle radial scrim keeping central typography crisp over rotating videos */}
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 z-20 bg-[radial-gradient(circle_at_center,rgba(0,0,0,0.72)_0%,rgba(0,0,0,0.34)_38%,transparent_70%)]"
                />

                {/* Stationary centered branding and primary CTA above the carousel */}
                <div className="pointer-events-none relative z-30 flex h-full w-full flex-col items-center justify-center px-6 text-center">
                    <h1 className="text-4xl sm:text-6xl md:text-7xl font-semibold tracking-[-0.03em] text-white drop-shadow-[0_8px_36px_rgba(0,0,0,0.95)] select-none">
                        Weave Your AD
                    </h1>

                    <button
                        type="button"
                        onClick={() => navigate('/generate')}
                        className="pointer-events-auto group mt-6 sm:mt-8 inline-flex items-center gap-2.5 rounded-full border border-white/25 bg-white/[0.08] px-7 py-3.5 text-sm sm:text-base font-medium text-white backdrop-blur-md shadow-[0_12px_36px_rgba(0,0,0,0.65)] transition-all duration-300 hover:scale-[1.04] hover:border-white hover:bg-white hover:text-black active:scale-[0.98]"
                    >
                        <span>Create Yours</span>
                        <ArrowRightIcon className="size-4 transition-transform duration-300 group-hover:translate-x-1" />
                    </button>
                </div>
            </section>

            {/* Pricing & FAQ sections below hero */}
            <div className="relative z-10 pb-28">
                <Pricing />
                <Faq />
            </div>
        </main>
    );
}
