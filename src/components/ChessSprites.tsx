import React from 'react';
import { GameTheme } from '../types';

interface ChessPieceSpriteProps {
  type: 'p' | 'r' | 'n' | 'b' | 'q' | 'k';
  color: 'w' | 'b';
  theme: GameTheme;
  size?: number;
}

// 12x12 pixel art matrices for Chess Pieces
const PIXEL_SPRITES: Record<string, string[]> = {
  p: [
    "....BBBB....",
    "...BXXXXB...",
    "..BXXXXXXB..",
    "..BXXOOXXB..",
    "...BXXXXB...",
    "....BXXB....",
    "....BXXB....",
    "...BXXXXB...",
    "..BXXXXXXB..",
    ".BXXXXXXXXB.",
    "BXXXXXXXXXXB",
    "BBBBBBBBBBBB"
  ],
  r: [
    "BXXBXXXXBXXB",
    "BXXBXXXXBXXB",
    "BXXXXXXXXXXB",
    ".BXXXXXXXXB.",
    "..BXXOOXXB..",
    "..BXXXXXXB..",
    "..BXXXXXXB..",
    "..BXXXXXXB..",
    "..BXXXXXXB..",
    ".BXXXXXXXXB.",
    "BXXXXXXXXXXB",
    "BBBBBBBBBBBB"
  ],
  n: [
    "....BBBBB...",
    "...BXXXXXXB.",
    "..BXXXXXOXXB",
    ".BXXOXXXXXXB",
    "BXXXXXXXXXXB",
    "BXXOOXXXXXXB",
    "BBBBBXXXXXXB",
    "....BXXXXXXB",
    "....BXXXXXXB",
    "...BXXXXXXXXB",
    "..BXXXXXXXXXXB",
    "..BBBBBBBBBBBB"
  ],
  b: [
    ".....BB.....",
    "....BXXB....",
    "...BXXXXB...",
    "...BXXXXB...",
    "..BXXXXXXB..",
    "..BXXOOXXB..",
    "..BXXXXXXB..",
    "...BXXXXB...",
    "...BXXXXB...",
    "..BXXXXXXB..",
    ".BXXXXXXXXB.",
    "BBBBBBBBBBBB"
  ],
  q: [
    "BXB.BXB.BXB.",
    "BXXBXXBXXB..",
    "BXXXXXXXXXXB",
    "BXXXXXXXXXXB",
    ".BXXOOXXB...",
    ".BXXXXXXB...",
    "..BXXXXXXB..",
    "..BXXXXXXB..",
    "..BXXXXXXB..",
    ".BXXXXXXXXB.",
    "BXXXXXXXXXXB",
    "BBBBBBBBBBBB"
  ],
  k: [
    ".....BB.....",
    "....BXXB....",
    "...BBXXBB...",
    "..BXXXXXXB..",
    "BXXXXXXXXXXB",
    "BXXOOOOOOXXB",
    "BXXXXXXXXXXB",
    ".BXXXXXXXXB.",
    ".BXXXXXXXXB.",
    ".BXXXXXXXXB.",
    "BXXXXXXXXXXB",
    "BBBBBBBBBBBB"
  ]
};

export const ChessPieceSprite: React.FC<ChessPieceSpriteProps> = ({
  type,
  color,
  theme,
  size = 40
}) => {
  if (theme === 'wood') {
    const isWhite = color === 'w';
    const mainFill = isWhite ? 'url(#ivory-grad)' : 'url(#mahogany-grad)';
    const strokeColor = isWhite ? '#4a3319' : '#f5deb3';
    const strokeWidth = isWhite ? '1.5' : '1.8';
    const dropShadow = 'drop-shadow-[0_4px_6px_rgba(0,0,0,0.45)]';

    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 100 100"
        className={`select-none pointer-events-none transition-transform duration-100 ease-out ${dropShadow}`}
      >
        <defs>
          <linearGradient id="ivory-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fffaec" />
            <stop offset="60%" stopColor="#f3dfb6" />
            <stop offset="100%" stopColor="#dfca9c" />
          </linearGradient>
          <linearGradient id="mahogany-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#633215" />
            <stop offset="50%" stopColor="#3d1c08" />
            <stop offset="100%" stopColor="#220a02" />
          </linearGradient>
          <filter id="wood-glow" x="-10%" y="-10%" width="120%" height="120%">
            <feDropShadow dx="0" dy="2" stdDeviation="1.5" floodColor="#000" floodOpacity="0.5" />
          </filter>
        </defs>

        <g fill={mainFill} stroke={strokeColor} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" filter="url(#wood-glow)">
          {type === 'p' && (
            <>
              {/* Pawn Head Ball */}
              <circle cx="50" cy="28" r="14" />
              {/* Collar intermediate ring */}
              <path d="M 37,45 C 37,43 63,43 63,45 C 63,47 37,47 37,45 Z" fill={isWhite ? '#ebd4a7' : '#2b1409'} />
              {/* Bell Shape Body */}
              <path d="M 38,45 C 44,55 45,67 33,80 L 67,80 C 55,67 56,55 62,45 Z" />
              {/* Double tiered base footer */}
              <path d="M 23,80 C 23,78 77,78 77,80 L 80,88 C 80,90 20,90 20,88 Z" />
            </>
          )}

          {type === 'r' && (
            <>
              {/* Castellated battlements */}
              <path d="M 25,20 L 32,20 L 32,28 L 41,28 L 41,20 L 50,20 L 50,28 L 59,28 L 59,20 L 68,20 L 68,28 L 77,28 L 77,20 L 84,20 L 84,38 L 25,38 Z" />
              {/* Main tower build */}
              <path d="M 30,38 C 34,54 32,68 27,80 L 73,80 C 68,68 66,54 70,38 Z" />
              {/* Double nested base */}
              <path d="M 20,80 C 20,78 80,78 80,80 L 83,88 C 83,90 17,90 17,88 Z" />
            </>
          )}

          {type === 'n' && (
            <>
              {/* Stylized noble Horse outline */}
              <path d="M 22,80 C 22,80 20,68 25,56 C 22,58 17,54 19,48 C 21,42 27,33 32,32 C 34,32 32,28 30,24 C 27,24 24,31 22,34 M 22,80 L 78,80 C 78,80 77,65 72,50 C 68,28 58,14 47,10 C 44,8 41,11 42,15 C 45,21 44,28 35,26 C 29,24 26,35 24,42 C 22,46 26,49 28,47 C 26,53 23,62 26,70 C 28,73 35,76 38,73 C 39,75 22,80 22,80 Z" />
              {/* Detailed mane hair lines inside */}
              <path d="M 60,25 C 65,30 68,40 68,52 M 52,18 C 58,24 61,35 60,45" fill="none" stroke={strokeColor} strokeWidth="1.5" />
              {/* Horse eyes */}
              <circle cx="34" cy="34" r="2.5" fill={isWhite ? '#4a3319' : '#fff'} stroke="none" />
              {/* Sturdy base footer */}
              <path d="M 21,80 C 21,78 79,78 79,80 L 82,88 C 82,90 18,90 18,88 Z" />
            </>
          )}

          {type === 'b' && (
            <>
              {/* Bishop Mitre Top ball finial */}
              <circle cx="50" cy="14" r="4.5" fill={isWhite ? '#febb07' : '#ffd700'} />
              {/* Bishop oval Mitre dome */}
              <path d="M 50,19 C 34,30 34,58 50,66 C 66,58 66,30 50,19 Z" />
              {/* Mitre slice cut-out line */}
              <path d="M 45,30 L 55,38 M 41,45 L 59,45" fill="none" stroke={strokeColor} strokeWidth="2.5" />
              {/* Waist neck spacer */}
              <path d="M 38,66 C 38,66 43,62 50,62 C 57,62 62,66 62,66 Z" fill={isWhite ? '#ebd4a7' : '#2b1409'} />
              {/* Flared bottom robe dress */}
              <path d="M 37,66 C 36,70 32,74 27,80 L 73,80 C 68,74 64,70 63,66 Z" />
              {/* Rugged base ring */}
              <path d="M 21,80 C 21,78 79,78 79,80 L 82,88 C 82,90 18,90 18,88 Z" />
            </>
          )}

          {type === 'q' && (
            <>
              {/* High spiked glorious crown */}
              <path d="M 22,25 L 29,48 L 38,28 L 41,48 L 50,22 L 59,48 L 62,28 L 71,48 L 78,25 L 74,54 L 26,54 Z" />
              {/* Mini jewel orbs on the crown spikes */}
              <circle cx="22" cy="24" r="3" fill="#ffd700" />
              <circle cx="38" cy="27" r="3" fill="#ffd700" />
              <circle cx="50" cy="21" r="3" fill="#ffd700" />
              <circle cx="63" cy="27" r="3" fill="#ffd700" />
              <circle cx="78" cy="24" r="3" fill="#ffd700" />
              {/* Hourglass dress corsage body */}
              <path d="M 32,54 C 36,66 32,74 27,80 L 73,80 C 68,74 64,66 68,54 Z" />
              {/* Golden dynamic dress sash ornament */}
              <path d="M 29,54 C 38,58 62,58 71,54" fill="none" stroke="#ffd700" strokeWidth="2" />
              {/* Heavy base footer foundation */}
              <path d="M 19,80 C 19,78 81,78 81,80 L 84,88 C 84,90 16,90 16,88 Z" />
            </>
          )}

          {type === 'k' && (
            <>
              {/* Crown Maltese Cross Finial */}
              <path d="M 46,14 L 54,14 M 50,10 L 50,18 M 47,11 L 53,17 M 47,17 L 53,11" fill="none" stroke="#ffd700" strokeWidth="2.5" />
              {/* King royal arched dome cap */}
              <path d="M 50,19 C 32,23 32,44 50,48 C 68,44 68,23 50,19 Z" />
              {/* Golden crown band filled with round jewel studs */}
              <rect x="30" y="44" width="40" height="7" rx="2" fill="#ffd700" stroke={strokeColor} strokeWidth="1" />
              <circle cx="35" cy="47.5" r="1.5" fill="#ef4444" stroke="none" />
              <circle cx="50" cy="47.5" r="1.5" fill="#3b82f6" stroke="none" />
              <circle cx="65" cy="47.5" r="1.5" fill="#ef4444" stroke="none" />
              {/* Broad stately tunic gown body */}
              <path d="M 35,51 C 38,65 32,74 26,80 L 74,80 C 68,74 62,65 65,51 Z" />
              {/* Broadest solid base footer pedestal */}
              <path d="M 18,80 C 18,78 82,78 82,80 L 85,88 C 85,90 15,90 15,88 Z" />
            </>
          )}
        </g>
      </svg>
    );
  }

  const spriteRows = PIXEL_SPRITES[type.toLowerCase()] || PIXEL_SPRITES.p;

  // Custom 8-bit palette based on active theme
  const getColors = () => {
    switch (theme) {
      case 'terminal':
        return {
          B: '#000000', // black
          X: color === 'w' ? '#00ff41' : '#113311', // glowing matrix green vs deep dark green
          O: color === 'w' ? '#ffffff' : '#00aa22', // white highlights vs medium green shadows
        };
      case 'gameboy':
        return {
          B: '#0f380f', // deep dark green border
          X: color === 'w' ? '#8bac0f' : '#306230', // light green vs medium green
          O: color === 'w' ? '#9bbc0f' : '#1f4c1f', // highlight green vs shadow green
        };
      case 'amber':
        return {
          B: '#000000', // black
          X: color === 'w' ? '#f59e0b' : '#3f2100', // glowing orange vs dark rust
          O: color === 'w' ? '#fedea3' : '#1e1000', // bright cream-amber vs shadow deep-rust
        };
      case 'cyberpunk':
        return {
          B: '#000000',
          X: color === 'w' ? '#00ffff' : '#ff007f', // electric cyan vs neon magenta
          O: color === 'w' ? '#e0ffff' : '#ffccd5', // pastel cyan highlight vs pastel magenta highlight
        };
      case 'nes':
      default:
        return {
          B: '#000000', // black outline
          X: color === 'w' ? '#ffffff' : '#4b5563', // pure white vs retro dark grey
          O: color === 'w' ? '#d1d5db' : '#1f2937', // light silver highlight vs deep gray shadow
        };
    }
  };

  const palette = getColors();

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 12 12"
      style={{ imageRendering: 'pixelated' }}
      className="select-none pointer-events-none drop-shadow-md transition-transform duration-100 ease-out"
    >
      {spriteRows.map((row, y) => {
        return row.split('').map((char, x) => {
          if (char === '.' || !palette[char as keyof typeof palette]) {
            return null;
          }
          const fillColor = palette[char as keyof typeof palette];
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
  );
};
