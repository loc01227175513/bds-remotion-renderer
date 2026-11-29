// remotion/PropertyOverlay.tsx - Property details badges and CTA overlay
import React from 'react';
import { interpolate, useCurrentFrame, spring, useVideoConfig } from 'remotion';

interface PropertyOverlayProps {
  title: string;
  price: string;
  address: string;
  area: string;
  phoneContact?: string;
}

export const PropertyOverlay: React.FC<PropertyOverlayProps> = ({
  title,
  price,
  address,
  area,
  phoneContact = '0909.888.999',
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Entrance spring animation for header badges
  const headerSlide = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 90 },
  });

  const headerY = interpolate(headerSlide, [0, 1], [-80, 0]);
  const headerOpacity = interpolate(headerSlide, [0, 1], [0, 1]);

  return (
    <>
      {/* 1. Header Spec Badge (Phần đỉnh video) */}
      <div
        style={{
          position: 'absolute',
          top: 80,
          left: 60,
          right: 60,
          zIndex: 40,
          transform: `translateY(${headerY}px)`,
          opacity: headerOpacity,
        }}
      >
        <div
          style={{
            backgroundColor: 'rgba(25, 28, 30, 0.88)',
            backdropFilter: 'blur(16px)',
            padding: '24px 32px',
            borderRadius: 24,
            border: '1.5px solid rgba(255, 255, 255, 0.15)',
            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4)',
            display: 'flex',
            flexDirection: 'column',
            gap: 12,
          }}
        >
          {/* Tag loại dự án & Giá bán */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span
              style={{
                fontFamily: '"Plus Jakarta Sans", sans-serif',
                fontSize: 22,
                fontWeight: 800,
                color: '#FFFFFF',
                backgroundColor: '#1D68FE',
                padding: '6px 18px',
                borderRadius: 12,
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
              }}
            >
              Căn Hộ Đẳng Cấp
            </span>
            <span
              style={{
                fontFamily: '"Plus Jakarta Sans", sans-serif',
                fontSize: 34,
                fontWeight: 900,
                color: '#10B981',
                textShadow: '0 0 12px rgba(16, 185, 129, 0.5)',
              }}
            >
              {price}
            </span>
          </div>

          {/* Tiêu đề & Thông số diện tích */}
          <h1
            style={{
              fontFamily: '"Plus Jakarta Sans", sans-serif',
              fontSize: 40,
              fontWeight: 800,
              color: '#FFFFFF',
              margin: 0,
              lineHeight: 1.2,
              textShadow: '0 2px 8px rgba(0,0,0,0.6)',
            }}
          >
            {title}
          </h1>

          <div
            style={{
              fontFamily: '"Inter", sans-serif',
              fontSize: 24,
              color: '#E5E7EB',
              display: 'flex',
              gap: 16,
              alignItems: 'center',
            }}
          >
            <span>📐 {area}</span>
            <span>•</span>
            <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              📍 {address}
            </span>
          </div>
        </div>
      </div>

      {/* 2. Bottom CTA Banner (Chân video) */}
      <div
        style={{
          position: 'absolute',
          bottom: 120,
          left: 60,
          right: 60,
          zIndex: 40,
        }}
      >
        <div
          style={{
            backgroundColor: '#1D68FE',
            padding: '20px 32px',
            borderRadius: 20,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            boxShadow: '0 12px 32px rgba(29, 104, 254, 0.45)',
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span
              style={{
                fontFamily: '"Plus Jakarta Sans", sans-serif',
                fontSize: 20,
                fontWeight: 600,
                color: '#EBF5FF',
              }}
            >
              Môi Giới Phụ Trách Dự Án
            </span>
            <span
              style={{
                fontFamily: '"Plus Jakarta Sans", sans-serif',
                fontSize: 28,
                fontWeight: 800,
                color: '#FFFFFF',
              }}
            >
              Hotline: {phoneContact}
            </span>
          </div>
          <div
            style={{
              backgroundColor: '#FFFFFF',
              color: '#1D68FE',
              fontFamily: '"Plus Jakarta Sans", sans-serif',
              fontSize: 22,
              fontWeight: 800,
              padding: '12px 24px',
              borderRadius: 14,
              textTransform: 'uppercase',
              letterSpacing: '0.04em',
            }}
          >
            Nhắn Tin Ngay
          </div>
        </div>
      </div>
    </>
  );
};
