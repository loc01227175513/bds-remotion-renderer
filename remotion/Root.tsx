// remotion/Root.tsx - Remotion Root Composition Registration
import React from 'react';
import { Composition } from 'remotion';
import { RealEstatePromo } from './RealEstatePromo';
import { RealEstatePromoProps } from './types';

const defaultProps: RealEstatePromoProps = {
  title: 'Penthouse The River Thủ Thiêm',
  price: '14.5 TỶ',
  address: 'Khu Đô Thị Mới Thủ Thiêm, TP. Thủ Đức',
  area: '82m² • 2PN',
  images: [
    'https://res.cloudinary.com/beu6bc3t/image/upload/v1795927234/luxury_vietnam_apartment_living_room_1795927234550.jpg',
    'https://res.cloudinary.com/beu6bc3t/image/upload/v1795927235/luxury_apartment_living_room_balcony_1795927235829.jpg',
  ],
  audioUrl: '',
  durationInSeconds: 15,
  subtitles: [
    { text: 'Siêu', start: 0.1, end: 0.4 },
    { text: 'phẩm', start: 0.4, end: 0.7 },
    { text: 'The', start: 0.7, end: 1.0 },
    { text: 'River', start: 1.0, end: 1.4 },
    { text: 'Thủ', start: 1.4, end: 1.7 },
    { text: 'Thiêm', start: 1.7, end: 2.1 },
    { text: 'view', start: 2.1, end: 2.4 },
    { text: 'sông', start: 2.4, end: 2.8 },
    { text: 'triệu', start: 2.8, end: 3.1 },
    { text: 'đô', start: 3.1, end: 3.6 },
  ],
};

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="RealEstatePromo"
      component={RealEstatePromo}
      durationInFrames={30 * 15} // 15 giây mặc định
      fps={30}
      width={1080}
      height={1920}
      defaultProps={defaultProps}
    />
  );
};
