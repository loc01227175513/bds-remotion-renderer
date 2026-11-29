// remotion/types.ts - Remotion video composition prop types
import { SubtitleChunk } from '@/models/Project';

export interface RealEstatePromoProps {
  title: string;
  price: string;
  address: string;
  area: string;
  images: string[];
  audioUrl: string;
  durationInSeconds: number;
  subtitles: SubtitleChunk[];
  phoneContact?: string;
}
