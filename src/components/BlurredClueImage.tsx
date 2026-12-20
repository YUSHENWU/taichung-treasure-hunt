import React, { useEffect, useRef } from 'react';

interface BlurredClueImageProps {
  src: string;
  alt: string;
  solved: boolean;
}

/**
 * 未解開前透過 Canvas 降解析度重繪出真實模糊影像，
 * 防止手機長按拖曳圖片時透過瀏覽器預覽看到清晰原圖。
 */
export const BlurredClueImage: React.FC<BlurredClueImageProps> = ({
  src,
  alt,
  solved,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (solved) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let cancelled = false;
    const img = new Image();
    img.onload = () => {
      if (cancelled) return;
      const targetW = 600;
      const targetH = 450;
      canvas.width = targetW;
      canvas.height = targetH;

      // 先繪製到極小畫布再放大回原尺寸，確保全平台（含 iOS Safari）皆為不可逆低解析模糊
      const smallW = 96;
      const smallH = 72;
      const offscreen = document.createElement('canvas');
      offscreen.width = smallW;
      offscreen.height = smallH;
      const offCtx = offscreen.getContext('2d');
      if (!offCtx) return;

      offCtx.imageSmoothingEnabled = true;
      offCtx.imageSmoothingQuality = 'low';
      offCtx.drawImage(img, 0, 0, smallW, smallH);

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(offscreen, 0, 0, smallW, smallH, 0, 0, targetW, targetH);
    };
    img.src = src;

    return () => {
      cancelled = true;
    };
  }, [src, solved]);

  if (solved) {
    return (
      <img
        src={src}
        alt={alt}
        loading="lazy"
        className="w-full h-full object-cover"
      />
    );
  }

  return (
    <canvas
      ref={canvasRef}
      aria-label={alt}
      onContextMenu={(e) => e.preventDefault()}
      className="w-full h-full object-cover pointer-events-none select-none"
      style={{ WebkitTouchCallout: 'none' }}
    />
  );
};
