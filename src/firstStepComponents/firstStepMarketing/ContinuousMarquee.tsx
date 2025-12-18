import React from 'react';
import { Box } from '@mui/material';

interface ContinuousMarqueeProps {
    className?: string;
    folder: string;
    title: string;
    logos: string[];
}

const MarqueeRow: React.FC<{
    logos: string[];
    direction: 'left' | 'right';
    folder: string;
    speed?: number; // Pixels per second
}> = ({ logos, direction, folder, speed = 50 }) => { // Default to 50px/s for smooth reading
    const rowRef = React.useRef<HTMLDivElement>(null);
    const [duration, setDuration] = React.useState(0);

    // We need enough logos to fill the screen width in ONE track.
    // Duplicating 3 times is usually safe for all screen sizes.
    const oneTrackLogos = [...logos, ...logos, ...logos];

    const animationName = direction === 'left' ? 'marquee-left' : 'marquee-right';

    React.useLayoutEffect(() => {
        const calculateDuration = () => {
            if (rowRef.current) {
                const width = rowRef.current.scrollWidth;
                if (width > 0) {
                    // Duration = Distance / Speed
                    setDuration(width / speed);
                }
            }
        };

        calculateDuration();

        // Recalculate on resize
        window.addEventListener('resize', calculateDuration);

        // Also recalculate after a short delay to ensure assets/fonts affect layout if needed
        // (Though we use fixed sizes for cards, gaps might shift)
        const timeoutId = setTimeout(calculateDuration, 500);

        return () => {
            window.removeEventListener('resize', calculateDuration);
            clearTimeout(timeoutId);
        };
    }, [logos, speed]);

    return (
        <Box
            sx={{
                width: '100%',
                overflow: 'hidden',
                position: 'relative',
                display: 'flex',
                py: 2,
            }}
        >
            {/* 
        We render TWO identical tracks. 
        Both move -100% (or +100%).
      */}
            {[0, 1].map((key) => (
                <Box
                    key={key}
                    ref={key === 0 ? rowRef : null} // Measure the first track
                    className="accordion-track"
                    sx={{
                        display: 'flex',
                        alignItems: 'center',
                        // Gap between logos
                        gap: { xs: 2, sm: 3, md: 4 },
                        // Padding right matches gap to ensure perfect spacing between Track 1 Last Item and Track 2 First Item
                        paddingRight: { xs: 2, sm: 3, md: 4 },
                        animation: duration > 0 ? `${animationName} ${duration}s linear infinite` : 'none',
                        width: 'max-content', // Let content define width
                        flexShrink: 0, // Prevent shrinking
                        willChange: 'transform',
                        backfaceVisibility: 'hidden',
                        perspective: 1000,
                        WebkitFontSmoothing: 'antialiased',
                    }}
                >
                    {oneTrackLogos.map((logo, index) => (
                        <Box
                            key={`${key}-${logo}-${index}`}
                            sx={{
                                flexShrink: 0,
                                width: { xs: 160, sm: 220 }, // Slightly wider to accommodate padding
                                height: { xs: 90, sm: 110 },
                                borderRadius: '9999px', // Fully pill-shaped
                                backgroundColor: '#ffffff', // Pure white
                                boxShadow: '0 8px 24px rgba(0, 0, 0, 0.08)', // Stronger shadow
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                padding: '20px 28px', // Exact padding requested
                                border: '1px solid rgba(0, 0, 0, 0.08)', // Distinct border
                                transition: 'all 0.3s ease', // Smooth transition
                                '&:hover': {
                                    transform: 'translateY(-6px)',
                                    boxShadow: '0 16px 40px rgba(0, 0, 0, 0.12)', // Deep hover shadow
                                    borderColor: 'rgba(0, 0, 0, 0.08)', // Keep border
                                },
                            }}
                        >
                            <img
                                src={`/${folder.replace(/ /g, '%20')}/${logo}`}
                                alt={logo.split('.')[0].replace(/-/g, ' ')}
                                style={{
                                    maxWidth: '100%',
                                    maxHeight: '100%',
                                    objectFit: 'contain',
                                    opacity: 0.9,
                                }}
                                loading="lazy"
                            />
                        </Box>
                    ))}
                </Box>
            ))}
        </Box>
    );
};

const ContinuousMarquee: React.FC<ContinuousMarqueeProps> = ({ className, folder, title, logos }) => {
    // Both rows use the FULL set of logos as requested
    // No splitting/slicing

    return (
        <div className={`py-4 sm:py-8 ${className || ''}`}>
            {title && (
                <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-center mb-6 sm:mb-8 text-primary-dark px-4">
                    {title}
                </h2>
            )}

            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3, position: 'relative' }}>
                {/* Left Blur Overlay */}
                <Box
                    sx={{
                        position: 'absolute',
                        left: 0,
                        top: 0,
                        bottom: 0,
                        width: { xs: '20%', md: '28%' }, // 28% as requested on desktop
                        zIndex: 10,
                        pointerEvents: 'none',
                        background: 'linear-gradient(to right, rgba(255,255,255,1) 0%, rgba(255,255,255,0) 100%)', // Match page bg? Actually user might want white fade if cards are white.
                        // Wait, if I change bg to transparent, the fade should probably match the page bg?
                        // But usually overlays fade to transparent.
                        // If the background is #f5f9fa, fading from white to transparent might look weird at the edge if it's supposed to blend with the page.
                        // However, the user specifically asked for "Background: pure white" for cards.
                        // And "Left overlay... Gradient: opaque -> transparent". Opaque usually means the background color. 
                        // If I remove bg-white from the section, the overlay should probably fade from the *page* background color, or keep white if that's the desired "fog".
                        // Let's stick to the card styling first. The overlay gradient was "rgba(255,255,255,1)" in previous code.
                        // I will assume the "blur" is the main thing.
                        // Let's keep the overlay as white-to-transparent for now, it usually looks okay on light backgrounds.
                        // Actually, if I remove bg-white, the container is transparent.
                        backdropFilter: 'blur(14px)',
                        WebkitBackdropFilter: 'blur(14px)',
                        maskImage: 'linear-gradient(to right, black 20%, transparent 100%)',
                        WebkitMaskImage: 'linear-gradient(to right, black 20%, transparent 100%)',
                    }}
                />


                {/* Right Blur Overlay */}
                <Box
                    sx={{
                        position: 'absolute',
                        right: 0,
                        top: 0,
                        bottom: 0,
                        width: { xs: '20%', md: '28%' },
                        zIndex: 10,
                        pointerEvents: 'none',
                        background: 'linear-gradient(to left, rgba(255,255,255,1) 0%, rgba(255,255,255,0) 100%)',
                        backdropFilter: 'blur(14px)',
                        WebkitBackdropFilter: 'blur(14px)',
                        maskImage: 'linear-gradient(to left, black 20%, transparent 100%)',
                        WebkitMaskImage: 'linear-gradient(to left, black 20%, transparent 100%)',
                    }}
                />

                {/* Row 1: Right to Left */}
                <MarqueeRow
                    logos={logos}
                    direction="left"
                    folder={folder}
                    speed={50} // 50px/sec 
                />

                {/* Row 2: Left to Right */}
                <MarqueeRow
                    logos={logos}
                    direction="right"
                    folder={folder}
                    speed={50} // 50px/sec
                />
            </Box>
        </div>
    );
};

export default ContinuousMarquee;
