// remotion/KaraokeSubtitle.tsx - Golden Word-by-Word Karaoke Subtitle Pill
import React from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import { SubtitleChunk } from '@/models/Project';

interface KaraokeSubtitleProps {
  subtitles: SubtitleChunk[];
}

export const KaraokeSubtitle: React.FC<KaraokeSubtitleProps> = ({ subtitles }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const currentTime = frame / fps;

  if (!subtitles || subtitles.length === 0) return null;

  // Gom nhóm các từ thành từng cụm câu (phrase) khoảng 5-7 từ
  const WORDS_PER_PHRASE = 6;
  const phrases: SubtitleChunk[][] = [];
  for (let i = 0; i < subtitles.length; i += WORDS_PER_PHRASE) {
    phrases.push(subtitles.slice(i, i + WORDS_PER_PHRASE));
  }

  // Tìm cụm câu đang diễn ra ở thời điểm currentTime
  const currentPhrase =
    phrases.find((phrase) => {
      const phraseStart = phrase[0].start;
      const phraseEnd = phrase[phrase.length - 1].end;
      return currentTime >= phraseStart - 0.2 && currentTime <= phraseEnd + 0.3;
    }) ||
    // Nếu không rơi chính xác, tìm cụm câu gần nhất
    phrases.find((phrase) => currentTime <= phrase[phrase.length - 1].end) ||
    phrases[phrases.length - 1];

  if (!currentPhrase) return null;

  return (
    <div
      style={{
        position: 'absolute',
        bottom: 340, // Đặt ở 1/3 dưới, tránh che UI TikTok/Reels
        left: 60,
        right: 60,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 50,
      }}
    >
      <div
        style={{
          backgroundColor: 'rgba(17, 24, 39, 0.85)',
          backdropFilter: 'blur(16px)',
          padding: '20px 36px',
          borderRadius: 24,
          border: '1.5px solid rgba(255, 255, 255, 0.18)',
          boxShadow: '0 12px 32px rgba(0, 0, 0, 0.5)',
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          alignItems: 'center',
          gap: '12px 16px',
          maxWidth: '100%',
        }}
      >
        {currentPhrase.map((chunk, idx) => {
          const isActive = currentTime >= chunk.start && currentTime <= chunk.end;
          const isPassed = currentTime > chunk.end;

          return (
            <span
              key={`${chunk.text}-${idx}`}
              style={{
                fontFamily: '"Plus Jakarta Sans", sans-serif',
                fontSize: 44,
                lineHeight: 1.3,
                fontWeight: isActive ? 900 : 700,
                color: isActive ? '#FACC15' : isPassed ? '#FFFFFF' : 'rgba(255, 255, 255, 0.55)',
                textShadow: isActive
                  ? '0 0 20px rgba(250, 204, 21, 0.6), 0 2px 4px rgba(0,0,0,0.8)'
                  : '0 2px 4px rgba(0,0,0,0.8)',
                transform: isActive ? 'scale(1.12)' : 'scale(1)',
                transition: 'transform 0.08s ease, color 0.08s ease',
                display: 'inline-block',
                textTransform: 'uppercase',
                letterSpacing: '0.02em',
              }}
            >
              {chunk.text}
            </span>
          );
        })}
      </div>
    </div>
  );
};
