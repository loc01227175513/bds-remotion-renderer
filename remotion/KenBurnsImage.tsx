// remotion/KenBurnsImage.tsx - Ken Burns zoom and pan effect for property photos
import React from 'react';
import { interpolate, useCurrentFrame, Easing } from 'remotion';

interface KenBurnsImageProps {
  src: string;
  durationInFrames: number;
  directionIndex?: number;
}

export const KenBurnsImage: React.FC<KenBurnsImageProps> = ({
  src,
  durationInFrames,
  directionIndex = 0,
}) => {
  const frame = useCurrentFrame();

  // Luân phiên các kiểu chuyển động: Zoom in, Zoom out, Pan nhẹ
  const mode = directionIndex % 3;

  let scale = 1;
  let translateX = 0;
  let translateY = 0;

  if (mode === 0) {
    // Zoom in nhẹ từ 1.0 đến 1.15
    scale = interpolate(frame, [0, durationInFrames], [1.0, 1.15], {
      easing: Easing.out(Easing.quad),
      extrapolateRight: 'clamp',
    });
  } else if (mode === 1) {
    // Zoom out từ 1.15 xuống 1.05 kết hợp pan nhẹ sang phải
    scale = interpolate(frame, [0, durationInFrames], [1.15, 1.05], {
      extrapolateRight: 'clamp',
    });
    translateX = interpolate(frame, [0, durationInFrames], [-20, 20], {
      extrapolateRight: 'clamp',
    });
  } else {
    // Zoom in nhẹ từ 1.05 đến 1.20 kết hợp pan nhẹ từ dưới lên
    scale = interpolate(frame, [0, durationInFrames], [1.05, 1.20], {
      extrapolateRight: 'clamp',
    });
    translateY = interpolate(frame, [0, durationInFrames], [20, -20], {
      extrapolateRight: 'clamp',
    });
  }

  return (
    <div
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        overflow: 'hidden',
        backgroundColor: '#000000',
      }}
    >
      <img
        src={src}
        alt="Property"
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          transform: `scale(${scale}) translate(${translateX}px, ${translateY}px)`,
          transformOrigin: 'center center',
        }}
      />
      {/* Lớp phủ gradient tạo độ tương phản cho phụ đề và thông tin BĐS */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          background:
            'linear-gradient(to bottom, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0.1) 25%, rgba(0,0,0,0.1) 65%, rgba(0,0,0,0.85) 100%)',
        }}
      />
    </div>
  );
};
