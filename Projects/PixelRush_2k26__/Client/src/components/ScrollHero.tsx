import React, { useEffect, useRef, useState, useCallback } from 'react';

export const FRAME_COUNT = 103;

export const getFrameUrl = (index: number): string => {
  // Gracefully handles frame 0 through 103 (clamping 0 to 1 to match file sequence)
  const safeIndex = Math.min(FRAME_COUNT, Math.max(1, index <= 0 ? 1 : index));
  const paddedIndex = String(safeIndex).padStart(3, '0');
  return `/PixelRush/ezgif-frame-${paddedIndex}.png`;
};

interface ScrollHeroProps {
  onLoaded?: () => void;
}

export const ScrollHero: React.FC<ScrollHeroProps> = ({ onLoaded }) => {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [loadedCount, setLoadedCount] = useState<number>(0);
  const [isPreloaded, setIsPreloaded] = useState<boolean>(false);
  const [isExiting, setIsExiting] = useState<boolean>(false);
  const [hasError, setHasError] = useState<boolean>(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(false);

  const imagesRef = useRef<HTMLImageElement[]>([]);
  const currentFrameRef = useRef<number>(1);
  const rafIdRef = useRef<number | null>(null);

  // Check prefers-reduced-motion
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mediaQuery.matches);

    const handleChange = (e: MediaQueryListEvent) => {
      setPrefersReducedMotion(e.matches);
    };

    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  // Preload all 103 frames (frames 0-103)
  useEffect(() => {
    let isCancelled = false;
    const images: HTMLImageElement[] = [];
    let loaded = 0;

    const finishLoading = () => {
      if (isCancelled) return;
      setIsExiting(true);
      setTimeout(() => {
        if (!isCancelled) {
          setIsPreloaded(true);
          if (onLoaded) onLoaded();
        }
      }, 400);
    };

    const onImageLoaded = () => {
      if (isCancelled) return;
      loaded += 1;
      setLoadedCount(loaded);
      if (loaded >= FRAME_COUNT) {
        finishLoading();
      }
    };

    const onImageError = () => {
      if (isCancelled) return;
      loaded += 1;
      setLoadedCount(loaded);
      setHasError(true);
      if (loaded >= FRAME_COUNT) {
        finishLoading();
      }
    };

    for (let i = 1; i <= FRAME_COUNT; i++) {
      const img = new Image();
      img.src = getFrameUrl(i);
      img.onload = onImageLoaded;
      img.onerror = onImageError;
      images.push(img);
    }

    imagesRef.current = images;

    // Safety timeout
    const timeoutId = setTimeout(() => {
      if (!isCancelled && loaded < FRAME_COUNT) {
        finishLoading();
      }
    }, 8000);

    return () => {
      isCancelled = true;
      clearTimeout(timeoutId);
    };
  }, [onLoaded]);

  // High-performance, aspect-ratio preserving canvas rendering
  const renderFrame = useCallback((frameIndex: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const arrayIdx = Math.min(FRAME_COUNT - 1, Math.max(0, frameIndex - 1));
    const img = imagesRef.current[arrayIdx];
    if (!img || !img.complete || img.naturalWidth === 0) return;

    const dpr = window.devicePixelRatio || 1;
    const displayWidth = canvas.clientWidth;
    const displayHeight = canvas.clientHeight;

    if (canvas.width !== displayWidth * dpr || canvas.height !== displayHeight * dpr) {
      canvas.width = displayWidth * dpr;
      canvas.height = displayHeight * dpr;
    }

    const cWidth = canvas.width;
    const cHeight = canvas.height;
    const canvasRatio = cWidth / cHeight;
    const imgRatio = img.naturalWidth / img.naturalHeight;

    let sWidth = img.naturalWidth;
    let sHeight = img.naturalHeight;
    let sx = 0;
    let sy = 0;

    if (canvasRatio > imgRatio) {
      sHeight = img.naturalWidth / canvasRatio;
      sy = (img.naturalHeight - sHeight) / 2;
    } else {
      sWidth = img.naturalHeight * canvasRatio;
      sx = (img.naturalWidth - sWidth) / 2;
    }

    ctx.clearRect(0, 0, cWidth, cHeight);
    ctx.drawImage(img, sx, sy, sWidth, sHeight, 0, 0, cWidth, cHeight);
  }, []);

  // Window resize handler
  useEffect(() => {
    const handleResize = () => {
      renderFrame(currentFrameRef.current);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [renderFrame]);

  // Initial draw once preloaded
  useEffect(() => {
    if (isPreloaded) {
      currentFrameRef.current = 1;
      renderFrame(1);
    }
  }, [isPreloaded, renderFrame]);

  // Scroll listener accurately mapping progress to frames 1..103
  useEffect(() => {
    if (!isPreloaded || prefersReducedMotion) return;

    const handleScroll = () => {
      if (!wrapperRef.current) return;
      const rect = wrapperRef.current.getBoundingClientRect();
      const wrapperTop = rect.top;
      const wrapperHeight = rect.height;
      const viewportHeight = window.innerHeight;

      // Compute scroll progress 0.0 -> 1.0
      const progress = Math.min(1, Math.max(0, (0 - wrapperTop) / (wrapperHeight - viewportHeight)));
      const targetFrame = Math.min(FRAME_COUNT, Math.max(1, Math.floor(progress * (FRAME_COUNT - 1)) + 1));

      if (targetFrame !== currentFrameRef.current) {
        currentFrameRef.current = targetFrame;
        if (rafIdRef.current === null) {
          rafIdRef.current = requestAnimationFrame(() => {
            renderFrame(currentFrameRef.current);
            rafIdRef.current = null;
          });
        }
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (rafIdRef.current !== null) {
        cancelAnimationFrame(rafIdRef.current);
      }
    };
  }, [isPreloaded, prefersReducedMotion, renderFrame]);

  const loadPercent = Math.min(100, Math.round((loadedCount / FRAME_COUNT) * 100));

  return (
    <div
      id="scroll-hero-wrapper"
      ref={wrapperRef}
      style={{
        position: 'relative',
        height: prefersReducedMotion ? '100vh' : '300vh',
        background: '#07070A',
        width: '100%',
      }}
      aria-label="PixelRush Scroll Interactive Hero"
    >
      {/* Minimal Minecraft Preloader (fades out completely) */}
      {!isPreloaded && (
        <div
          role="status"
          aria-live="polite"
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 99999,
            backgroundColor: '#0a0806',
            color: '#FFFFFF',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            padding: '24px 20px',
            fontFamily: 'var(--mc-font)',
            transition: 'opacity 0.4s ease',
            opacity: isExiting ? 0 : 1,
            pointerEvents: isExiting ? 'none' : 'auto',
          }}
        >
          <div
            className="mc-panel"
            style={{
              maxWidth: '420px',
              width: '100%',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '16px',
              padding: '24px 20px',
            }}
          >
            <div style={{ fontSize: '13px', color: '#2E2E2E', textShadow: '1px 1px 0 #fff' }}>
              LOADING PIXELRUSH...
            </div>

            {/* XP Track Progress Bar */}
            <div
              style={{
                width: '100%',
                height: '12px',
                backgroundColor: '#000000',
                border: '2px solid #373737',
                position: 'relative',
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  height: '100%',
                  width: `${loadPercent}%`,
                  background: 'linear-gradient(to bottom, #80FF20 0%, #469611 100%)',
                  boxShadow: 'inset 0 2px 0 #AAFFAA',
                  transition: 'width 0.15s ease',
                }}
              />
            </div>

            <div style={{ fontSize: '9px', color: '#444444' }}>
              {loadPercent}% LOADED
            </div>
          </div>
        </div>
      )}

      {/* Sticky Viewport Container: Pure Cinematic Animation, No Text Overlay */}
      <div
        style={{
          position: 'sticky',
          top: 0,
          left: 0,
          width: '100%',
          height: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'hidden',
        }}
      >
        {prefersReducedMotion || hasError ? (
          <img
            src={getFrameUrl(FRAME_COUNT)}
            alt="PixelRush Reveal"
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
        ) : (
          <canvas
            ref={canvasRef}
            style={{
              width: '100%',
              height: '100%',
              display: 'block',
              background: '#07070A',
            }}
            aria-label="PixelRush interactive scroll animation"
          />
        )}
      </div>
    </div>
  );
};
