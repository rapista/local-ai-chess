import React, { useState } from 'react';
import { Chess } from 'chess.js';
import { ChessPieceSprite } from './ChessSprites';
import { GameTheme } from '../types';
import { playRetroSound } from '../utils/sound';

interface RetroChessBoardProps {
  chess: Chess;
  boardState: any[][];
  userColor: 'w' | 'b';
  theme: GameTheme;
  isAiThinking: boolean;
  soundEnabled: boolean;
  onMove: (from: string, to: string, promotion?: string) => void;
  shakeTrigger: () => void;
  activeSpell: 'blink' | 'fireball' | 'summon' | null;
  setActiveSpell: (spell: 'blink' | 'fireball' | 'summon' | null) => void;
  onCastSpell: (spellType: 'blink' | 'fireball' | 'summon', details: { from?: string; to?: string }) => void;
}

export const RetroChessBoard: React.FC<RetroChessBoardProps> = ({
  chess,
  boardState,
  userColor,
  theme,
  isAiThinking,
  soundEnabled,
  onMove,
  shakeTrigger,
  activeSpell,
  setActiveSpell,
  onCastSpell
}) => {
  const [selectedSquare, setSelectedSquare] = useState<string | null>(null);
  const [draggedSquare, setDraggedSquare] = useState<string | null>(null);
  const [dragOverSquare, setDragOverSquare] = useState<string | null>(null);

  // Get active color system based on selected retro theme
  const getThemeClasses = () => {
    switch (theme) {
      case 'terminal':
        return {
          container: 'bg-[#050505] border-8 border-[#00ff41] shadow-[0_0_30px_rgba(0,255,65,0.25)]',
          lightSquare: 'bg-[#2a2a35]',
          darkSquare: 'bg-[#0d0d12]',
          text: 'text-[#00ff41]',
          selectedGlow: 'ring-4 ring-offset-2 ring-[#00ff41] bg-[#00ff41]/30',
          dotIndicator: 'bg-[#00ff41] border border-black animate-ping',
          coordinateColor: 'text-[#00ff41] font-bold',
        };
      case 'gameboy':
        return {
          container: 'bg-[#9bbc0f] border-8 border-[#306230]',
          lightSquare: 'bg-[#8bac0f]',
          darkSquare: 'bg-[#306230]',
          text: 'text-[#0f380f]',
          selectedGlow: 'ring-4 ring-offset-2 ring-[#0f380f] bg-[#0f380f]/20',
          dotIndicator: 'bg-[#0f380f] border border-[#9bbc0f]',
          coordinateColor: 'text-[#0f380f] font-bold',
        };
      case 'amber':
        return {
          container: 'bg-[#1e1000] border-8 border-[#ffb000]',
          lightSquare: 'bg-[#7a3e00]',
          darkSquare: 'bg-[#1a0a00]',
          text: 'text-[#ffb000] amber-glow',
          selectedGlow: 'ring-4 ring-offset-2 ring-[#ffb000] bg-[#ffb000]/30',
          dotIndicator: 'bg-[#ffb000] border border-[#1a0a00] pixel-blink',
          coordinateColor: 'text-[#ffb000] font-bold',
        };
      case 'cyberpunk':
        return {
          container: 'bg-[#030712] border-8 border-[#ff007f]',
          lightSquare: 'bg-[#1e1b4b]',
          darkSquare: 'bg-[#020617]',
          text: 'text-[#00ffff] cyan-glow',
          selectedGlow: 'ring-4 ring-offset-2 ring-[#00ffff] bg-[#00ffff]/30',
          dotIndicator: 'bg-[#ff007f] border border-[#00ffff]',
          coordinateColor: 'text-[#ff007f] font-bold',
        };
      case 'wood':
        return {
          container: 'bg-[#5c4033] border-8 border-[#3d2b1f] shadow-[0_15px_30px_rgba(0,0,0,0.6)] rounded-sm',
          lightSquare: 'bg-[#f0d9b5]', // Premium realistic Birch/Maple
          darkSquare: 'bg-[#b17a3e]',  // Premium realistic Walnut
          text: 'text-[#fbf0df]',
          selectedGlow: 'ring-4 ring-offset-2 ring-yellow-400 bg-yellow-500/20',
          dotIndicator: 'bg-yellow-400 border border-white shadow-[0_0_8px_rgba(250,204,21,0.6)] animate-pulse',
          coordinateColor: 'text-[#e6c19c] font-bold',
        };
      case 'nes':
      default:
        return {
          container: 'bg-[#d1eaed] border-8 border-[#1f2937]',
          lightSquare: 'bg-[#f3f4f6]', // elegant bone white
          darkSquare: 'bg-[#4b5563]', // slate green gray
          text: 'text-[#111827]',
          selectedGlow: 'ring-4 ring-offset-2 ring-red-500 bg-red-500/10',
          dotIndicator: 'bg-red-500 border border-white',
          coordinateColor: 'text-[#1f2937] font-bold',
        };
    }
  };

  const styleClasses = getThemeClasses();

  // Columns & Rows coordinate tags
  const files = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
  const ranks = ['8', '7', '6', '5', '4', '3', '2', '1'];

  // Board presentation: flip the board if user is playing black
  const displayRanks = userColor === 'b' ? [...ranks].reverse() : ranks;
  const displayFiles = userColor === 'b' ? [...files].reverse() : files;

  // Retrieve valid moves out of the selected square
  const getValidMovesForSelected = (): string[] => {
    if (!selectedSquare) return [];
    const moves = chess.moves({ square: selectedSquare as any, verbose: true }) as any[];
    return moves.map(m => m.to);
  };

  const legalMoves = getValidMovesForSelected();

  // Handle tap square
  const handleSquareClick = (square: string, piece: any) => {
    if (isAiThinking) return;

    // Direct SPELL handling bypass
    if (activeSpell) {
      if (activeSpell === 'fireball') {
        const isValidFireball = piece && piece.color !== userColor && piece.type !== 'k';
        if (isValidFireball) {
          onCastSpell('fireball', { to: square });
          setSelectedSquare(null);
        } else {
          playRetroSound('spell_fail', soundEnabled);
        }
        return;
      }
      
      if (activeSpell === 'summon') {
        const isRankValid = userColor === 'w' 
          ? (square.endsWith('2') || square.endsWith('3'))
          : (square.endsWith('6') || square.endsWith('7'));
        const isValidSummon = !piece && isRankValid;
        if (isValidSummon) {
          onCastSpell('summon', { to: square });
          setSelectedSquare(null);
        } else {
          playRetroSound('spell_fail', soundEnabled);
        }
        return;
      }

      if (activeSpell === 'blink') {
        // Selection phase: click on own Knight
        if (piece && piece.color === userColor && piece.type === 'n') {
          setSelectedSquare(square);
          playRetroSound('select', soundEnabled);
          return;
        }
        
        // Destination phase: if a Knight is selected, blink to empty square
        if (selectedSquare) {
          const selectedPiece = chess.get(selectedSquare as any);
          if (selectedPiece && selectedPiece.type === 'n' && !piece) {
            onCastSpell('blink', { from: selectedSquare, to: square });
            setSelectedSquare(null);
          } else {
            setSelectedSquare(null);
            playRetroSound('spell_fail', soundEnabled);
          }
          return;
        }

        playRetroSound('spell_fail', soundEnabled);
        return;
      }
    }

    // Check if clicking on active selection to cancel it
    if (selectedSquare === square) {
      setSelectedSquare(null);
      playRetroSound('select', soundEnabled);
      return;
    }

    // 1. Piece selection: user clicks their own piece
    if (piece && piece.color === chess.turn() && piece.color === userColor) {
      setSelectedSquare(square);
      playRetroSound('select', soundEnabled);
      return;
    }

    // 2. Move execution: user click on a legal target square
    if (selectedSquare && legalMoves.includes(square)) {
      executeGameMove(selectedSquare, square);
      return;
    }

    // Clicking elsewhere cancels previous selection
    setSelectedSquare(null);
  };

  // Standard move execution
  const executeGameMove = (from: string, to: string) => {
    const originalPiece = chess.get(from as any);
    const targetPiece = chess.get(to as any);

    // Is it a pawn promotion?
    const isPromotion = 
      originalPiece?.type === 'p' && 
      ((originalPiece.color === 'w' && to.endsWith('8')) || 
       (originalPiece.color === 'b' && to.endsWith('1')));

    if (isPromotion) {
      // For retro console feel, automatically trigger promotion to Queen 'q'
      // but let's notify they promoted in 8-bit dialogue
      onMove(from, to, 'q');
    } else {
      onMove(from, to, undefined);
    }

    if (targetPiece) {
      shakeTrigger(); // Screen-shake response for captures!
    }

    setSelectedSquare(null);
  };

  // Drag handlers
  const handleDragStart = (e: React.DragEvent, square: string, piece: any) => {
    if (isAiThinking) {
      e.preventDefault();
      return;
    }
    if (piece && piece.color === chess.turn() && piece.color === userColor) {
      setDraggedSquare(square);
      setSelectedSquare(square);
      
      // Customize standard drag design image slightly if preferred, default carries translucent element standardly
      e.dataTransfer.effectAllowed = 'move';
    } else {
      e.preventDefault();
    }
  };

  const handleDragOver = (e: React.DragEvent, targetSquare: string) => {
    e.preventDefault(); // Required to allow drop!
    if (draggedSquare && draggedSquare !== targetSquare) {
      if (dragOverSquare !== targetSquare) {
        setDragOverSquare(targetSquare);
      }
    }
  };

  const handleDragLeave = (e: React.DragEvent, square: string) => {
    if (dragOverSquare === square) {
      setDragOverSquare(null);
    }
  };

  const handleDragEnd = () => {
    setDraggedSquare(null);
    setDragOverSquare(null);
  };

  const handleDrop = (e: React.DragEvent, targetSquare: string) => {
    e.preventDefault();
    setDragOverSquare(null);
    const originSquare = draggedSquare || selectedSquare;
    if (originSquare && originSquare !== targetSquare) {
      const moves = chess.moves({ square: originSquare as any, verbose: true }) as any[];
      const isValid = moves.some(m => m.to === targetSquare);

      if (isValid) {
        executeGameMove(originSquare, targetSquare);
      } else {
        playRetroSound('error', soundEnabled);
      }
    }
    setDraggedSquare(null);
  };

  return (
    <div className={`p-4 flex flex-col items-center justify-center ${styleClasses.container} select-none pixel-border`}>
      {/* Dynamic board grid */}
      <div className="grid grid-cols-8 relative aspect-square w-full max-w-[480px]">
        {displayRanks.map((rank, rankIdx) => {
          return displayFiles.map((file, fileIdx) => {
            const square = `${file}${rank}`;
            const piece = chess.get(square as any);
            const isSelected = selectedSquare === square;
            const isTargeted = legalMoves.includes(square);
            const isDark = (rankIdx + fileIdx) % 2 === 1;

            // Highlight of last made move in game state (if inCheck, highlight king)
            const isKingInCheck = piece?.type === 'k' && piece.color === chess.turn() && chess.inCheck();

            let squareBg = isDark ? styleClasses.darkSquare : styleClasses.lightSquare;

            return (
              <div
                key={square}
                onClick={() => handleSquareClick(square, piece)}
                onDragOver={(e) => handleDragOver(e, square)}
                onDragLeave={(e) => handleDragLeave(e, square)}
                onDrop={(e) => handleDrop(e, square)}
                className={`relative flex items-center justify-center aspect-square cursor-pointer select-none transition-colors duration-150 ${squareBg}`}
              >
                {/* 8-bit Coordinate Labels (NES visual detail on outer edges) */}
                {fileIdx === 0 && (
                  <span className={`absolute top-1 left-1 text-[8px] font-mono leading-none ${styleClasses.coordinateColor}`}>
                    {rank}
                  </span>
                )}
                {rankIdx === 7 && (
                  <span className={`absolute bottom-1 right-1 text-[8px] font-mono leading-none ${styleClasses.coordinateColor}`}>
                    {file.toUpperCase()}
                  </span>
                )}

                {/* Special overlays */}
                {isSelected && (
                  <div className={`absolute inset-1 border-2 border-black ${styleClasses.selectedGlow}`} />
                )}

                {isKingInCheck && (
                  <div className="absolute inset-0 bg-red-500/40 border-4 border-red-600 animate-pulse" />
                )}

                {activeSpell === 'fireball' && piece && piece.color !== userColor && piece.type !== 'k' && (
                  <div className="absolute inset-0 bg-red-600/35 border-2 border-orange-500 animate-pulse z-30 flex items-center justify-center">
                    <span className="text-[8px] text-orange-200 font-bold bg-black/70 px-1 py-0.5 pointer-events-none rounded-none font-mono uppercase">TARGET</span>
                  </div>
                )}

                {activeSpell === 'summon' && !piece && (userColor === 'w' ? (square.endsWith('2') || square.endsWith('3')) : (square.endsWith('6') || square.endsWith('7'))) && (
                  <div className="absolute inset-0 bg-emerald-600/25 border-2 border-emerald-400 animate-pulse z-30 flex items-center justify-center">
                    <span className="text-[8px] text-emerald-200 font-bold bg-black/70 px-1 py-0.5 pointer-events-none rounded-none font-mono uppercase">SUMMON</span>
                  </div>
                )}

                {activeSpell === 'blink' && !selectedSquare && piece && piece.color === userColor && piece.type === 'n' && (
                  <div className="absolute inset-0 bg-sky-600/25 border-2 border-sky-400 animate-pulse z-30 flex items-center justify-center">
                    <span className="text-[8px] text-sky-200 font-bold bg-black/70 px-1 py-0.5 pointer-events-none rounded-none font-mono uppercase">KNIGHT</span>
                  </div>
                )}

                {activeSpell === 'blink' && selectedSquare && !piece && (
                  <div className="absolute inset-0 bg-purple-600/35 border-2 border-purple-400 animate-pulse z-30 flex items-center justify-center">
                    <span className="text-[8px] text-purple-200 font-bold bg-black/70 px-1 py-0.5 pointer-events-none rounded-none font-mono uppercase">BLINK</span>
                  </div>
                )}

                {/* Drag-over active targets highlight */}
                {dragOverSquare === square && legalMoves.includes(square) && (
                  <div className="absolute inset-0 bg-emerald-500/30 border-2 border-emerald-400 animate-pulse z-20 pointer-events-none" />
                )}
                {dragOverSquare === square && !legalMoves.includes(square) && (
                  <div className="absolute inset-0 bg-red-500/20 border-2 border-red-500/45 z-20 pointer-events-none" />
                )}

                {/* Chess piece visual */}
                {piece && (
                  <div
                    draggable={!isAiThinking && !activeSpell && piece.color === userColor}
                    onDragStart={(e) => handleDragStart(e, square, piece)}
                    onDragEnd={handleDragEnd}
                    className="z-10 cursor-grab active:cursor-grabbing w-full h-full flex items-center justify-center transition-transform hover:scale-105 duration-100"
                  >
                    <ChessPieceSprite
                      type={piece.type}
                      color={piece.color}
                      theme={theme}
                      size={44}
                    />
                  </div>
                )}

                {/* Legal move crosshairs indicator */}
                {isTargeted && (
                  <div className="absolute z-20 flex items-center justify-center inset-0">
                    <div className={`w-3.5 h-3.5 absolute rounded-none ${styleClasses.dotIndicator}`} />
                  </div>
                )}
              </div>
            );
          });
        })}
      </div>
    </div>
  );
};
