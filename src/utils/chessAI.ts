import { Chess } from 'chess.js';

// Standard 8-bit chess piece evaluation weights
const PIECE_VALUES: Record<string, number> = {
  p: 10,
  n: 30,
  b: 30,
  r: 50,
  q: 90,
  k: 900
};

// Heuristic table rewarding center control for pieces (0-10 scale)
const CENTER_BONUS: Record<string, number> = {
  d4: 5, e4: 5, d5: 5, e5: 5,
  c4: 3, f4: 3, c5: 3, f5: 3,
  d3: 2, e3: 2, d6: 2, e6: 2,
  c3: 1, f3: 1, c6: 1, f6: 1
};

export function getRetroAIMove(chess: Chess, botColor: 'w' | 'b'): { from: string; to: string; promotion?: string } | null {
  const legalMoves = chess.moves({ verbose: true });
  
  if (legalMoves.length === 0) {
    return null; // Checkmate or stalemate
  }

  let bestMoves: typeof legalMoves = [];
  let bestScore = -Infinity;

  // Let's sweep legal moves and find the most valuable ones
  for (const move of legalMoves) {
    let score = 0;

    // 1. Immediate capture reward
    if (move.captured) {
      score += PIECE_VALUES[move.captured] * 10;
    }

    // 2. Promotion reward
    if (move.promotion) {
      score += 80;
    }

    // 3. Positional control (center bonus)
    if (CENTER_BONUS[move.to]) {
      score += CENTER_BONUS[move.to];
    }

    // 4. Prefer moving off threatened squares
    // (A simple sanity check: if the piece is currently attacked, give it a tiny nudge to move)
    const currentAttacked = chess.isAttacked(move.from as any, botColor === 'w' ? 'b' : 'w');
    if (currentAttacked) {
      score += 5;
    }

    // 5. Lookahead: Simulate make move and evaluate board state
    chess.move({ from: move.from, to: move.to, promotion: move.promotion || undefined });
    
    // Check if we put the opponent in check
    if (chess.inCheck()) {
      score += 15;
    }

    // Is it a checkmate? Absolute highest priority!
    if (chess.isGameOver()) {
      if (chess.isCheckmate()) {
        score += 10000;
      } else {
        score -= 50; // Avoid stalemating if we have the upper hand
      }
    }

    // Undo simulation
    chess.undo();

    // Pick top-scoring move
    if (score > bestScore) {
      bestScore = score;
      bestMoves = [move];
    } else if (score === bestScore) {
      bestMoves.push(move);
    }
  }

  // Pick a random move among the best moves to keep the bot dynamic
  const chosenMove = bestMoves[Math.floor(Math.random() * bestMoves.length)];
  return {
    from: chosenMove.from,
    to: chosenMove.to,
    promotion: chosenMove.promotion || undefined
  };
}
