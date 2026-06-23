import React, { useEffect, useState } from 'react';

interface GemmaAvatarProps {
  status: 'idle' | 'thinking' | 'victory' | 'defeated' | 'check';
  size?: number;
}

// 12x12 grid representations of Gemma's 8-bit face
const AVATAR_SPRITES: Record<string, string[]> = {
  idle: [
    "..BBBBBBBB..",
    ".BWWWWWWWWb.",
    "BWWXXXXXXWWB",
    "BWXGGXXGGXWB",
    "BWXGGXXGGXWB",
    "BWXXXXXXXXWB",
    "BWXXGGGGXXWB",
    "BWWXXXXXXWWB",
    ".BWWWWWWWWb.",
    "..BXXXXXXB..",
    "...BXXXXB...",
    "....BBBB...."
  ],
  thinking: [
    "..BBBBBBBB..",
    ".BWWWWWWWWb.",
    "BWWXXXXXXWWB",
    "BWXYYYYYYXWB",
    "BWXYYYYYYXWB",
    "BWXXXXXXXXWB",
    "BWXXYYYYXXWB",
    "BWWXXXXXXWWB",
    ".BWWWWWWWWb.",
    "..BXXXXXXB..",
    "...BXXXXB...",
    "....BBBB...."
  ],
  victory: [
    "..BBBBBBBB..",
    ".BWWWWWWWWb.",
    "BWWXXXXXXWWB",
    "BWXPPXXPPXWB",
    "BWXXPXXPXWWB",
    "BWXXXXXXXXWB",
    "BWXXPPPPXXWB",
    "BWWXXXXXXWWB",
    ".BWWWWWWWWb.",
    "..BXXXXXXB..",
    "...BXXXXB...",
    "....BBBB...."
  ],
  defeated: [
    "..BBBBBBBB..",
    ".BWWWWWWWWb.",
    "BWWXXXXXXWWB",
    "BWXRRXXRRXWB",
    "BWXXRXXRXWWB",
    "BWXXXXXXXXWB",
    "BWXRRRRRRXWB",
    "BWWXXXXXXWWB",
    ".BWWWWWWWWb.",
    "..BXXXXXXB..",
    "...BXXXXB...",
    "....BBBB...."
  ],
  check: [
    "..BBBBBBBB..",
    ".BWWWWWWWWb.",
    "BWWXXXXXXWWB",
    "BWXRRXXRRXWB",
    "BWXRRXXRRXWB",
    "BWXXXXXXXXWB",
    "BWXXRRRRXXWB",
    "BWWXXXXXXWWB",
    ".BWWWWWWWWb.",
    "..BXXXXXXB..",
    "...BXXXXB...",
    "....BBBB...."
  ]
};

export const GemmaAvatar: React.FC<GemmaAvatarProps> = ({ status, size = 64 }) => {
  const [pulse, setPulse] = useState(false);

  // Add subtle pulse to thinking state
  useEffect(() => {
    if (status !== 'thinking') return;
    const interval = setInterval(() => {
      setPulse(p => !p);
    }, 200);
    return () => clearInterval(interval);
  }, [status]);

  const sprite = AVATAR_SPRITES[status] || AVATAR_SPRITES.idle;

  // Modern 8-bit dynamic color palette mapping
  const palette: Record<string, string> = {
    '.': 'transparent',
    'B': '#111827', // deep grey outline
    'W': '#f3f4f6', // white robot skin
    'b': '#9ca3af', // shaded skin highlight
    'X': '#1f2937', // screen CRT background
    'G': '#10b981', // glowing gemma green (standard)
    'Y': pulse ? '#fecb00' : '#d97706', // scanning orange
    'P': '#d946ef', // victory neon violet
    'R': '#ef4444', // threat red
  };

  return (
    <div className="flex flex-col items-center">
      <svg
        width={size}
        height={size}
        viewBox="0 0 12 12"
        style={{ imageRendering: 'pixelated' }}
        className="drop-shadow-lg"
      >
        {sprite.map((row, y) => {
          return row.split('').map((char, x) => {
            const fillColor = palette[char] || 'transparent';
            if (fillColor === 'transparent') return null;
            return (
              <rect
                key={`${x}-${y}`}
                x={x}
                y={y}
                width={1}
                height={1}
                fill={fillColor}
              />
            );
          });
        })}
      </svg>
    </div>
  );
};
