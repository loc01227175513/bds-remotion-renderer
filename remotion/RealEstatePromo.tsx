// remotion/RealEstatePromo.tsx - Main Remotion 9:16 Video Composition
import React from 'react';
import { AbsoluteFill, Audio, Sequence, useVideoConfig } from 'remotion';
import { RealEstatePromoProps } from './types';
import { KenBurnsImage } from './KenBurnsImage';
import { KaraokeSubtitle } from './KaraokeSubtitle';
import { PropertyOverlay } from './PropertyOverlay';

export const RealEstatePromo: React.FC<RealEstatePromoProps> = ({
  title,
  price,
  address,
  area,
  images,
  audioUrl,
  subtitles,
  phoneContact,
}) => {
  const { durationInFrames } = useVideoConfig();

  const validImages =
    images && images.length > 0
      ? images
      : [
          'https://res.cloudinary.com/beu6bc3t/image/upload/v1795936607/luxury_vietnam_apartment_living_room_1795927234550.jpg',
          'https://res.cloudinary.com/beu6bc3t/image/upload/v1795936614/luxury_apartment_living_room_balcony_1795927235829.jpg',
        ];

  const framesPerImage = Math.ceil(durationInFrames / validImages.length);

  return (
    <AbsoluteFill style={{ backgroundColor: '#000000' }}>
      {/* 1. Chuỗi ảnh Ken Burns nối tiếp nhau */}
      {validImages.map((imgUrl, index) => {
        const from = index * framesPerImage;
        const duration = Math.min(framesPerImage + 5, durationInFrames - from); // overlap 5 frames tránh giật
        return (
          <Sequence key={`${imgUrl}-${index}`} from={from} durationInFrames={duration}>
            <KenBurnsImage src={imgUrl} durationInFrames={duration} directionIndex={index} />
          </Sequence>
        );
      })}

      {/* 2. Thông tin BĐS (Header Badge & Chân trang CTA) */}
      <PropertyOverlay
        title={title}
        price={price}
        address={address}
        area={area}
        phoneContact={phoneContact}
      />

      {/* 3. Phụ đề Karaoke vàng sáng chạy theo từng từ */}
      <KaraokeSubtitle subtitles={subtitles} />

      {/* 4. Giọng đọc thuyết minh Hala Rabbit V3 */}
      {audioUrl && <Audio src={audioUrl} />}
    </AbsoluteFill>
  );
};
