import React, { useState, useEffect, useRef } from 'react';
import { Chess } from 'chess.js';
import { GameTheme, GameSettings, ChatMessage, GameStats } from './types';
import { RetroChessBoard } from './components/RetroChessBoard';
import { GemmaAvatar } from './components/GemmaAvatar';
import { getRetroAIMove } from './utils/chessAI';
import { playRetroSound } from './utils/sound';
import { 
  Tv, 
  Volume2, 
  VolumeX, 
  RotateCcw, 
  Gauge, 
  HelpCircle, 
  Cpu, 
  Check, 
  AlertTriangle,
  Play,
  RotateCw,
  Sliders,
  Terminal,
  Award,
  CircleDot,
  Wrench,
  Bot
} from 'lucide-react';

const DEFAULT_SYSTEM_PROMPT = 
`You are GEMMA, an elite 8-bit retro gaming arcade chess computer champion. Talk like an authentic retro game boss (using pixel art terms, retro beeps, uppercase exclamation, 'BEEP BOOP', 'SYSTEM ERROR', 'GAME OVER', arcade vibes!).
Analyze the chessboard carefully. You MUST choose ONE legal move from the list of legal moves provided.
Your output format MUST follow this scheme EXACTLY:
<dialogue>[Your funny 8-bit game dialogue here, reacting to player's move or boasting your strategy!]</dialogue>
<move>[The exact move you choose from the legal moves, e.g. e4, Nf3 or Qh5]</move>`;

export default function App() {
  // Game State
  const [chess, setChess] = useState(() => new Chess());
  const [boardState, setBoardState] = useState(() => chess.board());
  const [userColor, setUserColor] = useState<'w' | 'b'>('w');
  const [isAiThinking, setIsAiThinking] = useState(false);
  const [aiStatus, setAiStatus] = useState<'idle' | 'thinking' | 'victory' | 'defeated' | 'check'>('idle');
  const [shakeTriggered, setShakeTriggered] = useState(false);
  const [isCrtEnabled, setIsCrtEnabled] = useState(true);

  // Mana & Magic Battle Mechanics
  const [manaPlayer, setManaPlayer] = useState(30);
  const [manaAi, setManaAi] = useState(30);
  const [activeSpell, setActiveSpell] = useState<'blink' | 'fireball' | 'summon' | null>(null);

  const SPELLS = {
    blink: { name: 'Mage Blink (Knight Teleport)', cost: 35, desc: 'Instantly flash any Knight to any empty tile.' },
    fireball: { name: 'Fireball Strike (Vaporize)', cost: 50, desc: 'Annihilate any enemy pawn or minor piece.' },
    summon: { name: 'Runic Summon (Pawn)', cost: 65, desc: 'Conjure a friendly Pawn on ranks 2 or 3.' }
  };

  // Settings
  const [settings, setSettings] = useState<GameSettings>({
    apiEndpoint: 'http://localhost:1234/v1',
    modelName: 'gemma',
    temperature: 0.8,
    systemPrompt: DEFAULT_SYSTEM_PROMPT,
    delayMs: 1200,
    engineFallback: false,
    soundEnabled: true,
    theme: 'terminal'
  });

  // Game Statistics & Logs
  const [stats, setStats] = useState<GameStats>({ wins: 0, losses: 0, draws: 0 });
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [testStatus, setTestStatus] = useState<'idle' | 'testing' | 'success' | 'failed'>('idle');
  
  // Game Undo History
  const [moveHistory, setMoveHistory] = useState<string[]>([]); // holds FEN strings
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const consoleContainerRef = useRef<HTMLDivElement>(null);

  // Initial welcome message from Gemma
  useEffect(() => {
    setChatMessages([
      {
        id: 'welcome',
        sender: 'gemma',
        text: 'BEEP BOOP! CHESS ENGINE ONLINE. PREPARE TO ENCOUNTER MY RETRO GEMMA CHIP COGNITION! SET YOUR LOCAL LM STUDIO ON PORT 1234 OR ACTIVATE DEMO FALLBACK TO PLAY NOW!',
        timestamp: new Date().toLocaleTimeString()
      }
    ]);
  }, []);

  // Sync scroll to bottom on console logs (inner container scroll only - no page shifts!)
  useEffect(() => {
    if (consoleContainerRef.current) {
      consoleContainerRef.current.scrollTop = consoleContainerRef.current.scrollHeight;
    }
  }, [chatMessages]);

  // Sync state helpers on board updates
  const updateBoard = (targetChess: Chess) => {
    setChess(targetChess);
    setBoardState(targetChess.board());
  };

  // Add system message
  const addConsoleMessage = (sender: 'player' | 'gemma' | 'system', text: string, thought?: string) => {
    setChatMessages(prev => [
      ...prev,
      {
        id: Math.random().toString(),
        sender,
        text,
        thought,
        timestamp: new Date().toLocaleTimeString()
      }
    ]);
  };

  // Screen-shake impact callback
  const triggerScreenShake = () => {
    setShakeTriggered(true);
    setTimeout(() => setShakeTriggered(false), 250);
  };

  // Sound triggering helper
  const handleSound = (type: 'select' | 'move' | 'capture' | 'check' | 'mate' | 'victory' | 'draw' | 'error') => {
    playRetroSound(type, settings.soundEnabled);
  };

  // Connection validation for LM Studio
  const handleTestConnection = async () => {
    setTestStatus('testing');
    try {
      // Connect to LM studio standard endpoints
      const response = await fetch(`${settings.apiEndpoint}/models`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' }
      });
      if (response.ok) {
        setTestStatus('success');
        addConsoleMessage('system', 'PING RESPONSE: 200 OK. DATA TRANSCEIVER TO LOCAL LM STUDIO VERIFIED.');
        handleSound('victory');
      } else {
        throw new Error('Endpoint online but responded with status error.');
      }
    } catch (e: any) {
      setTestStatus('failed');
      addConsoleMessage('system', `PING FAILURE: COULD NOT DETECT LM STUDIO. IS IT RUNNING AT ${settings.apiEndpoint}?`);
      handleSound('error');
    }
  };

  // Core turn execution flow
  const handlePlayerMove = (from: string, to: string, promotion?: string) => {
    if (isAiThinking || chess.isGameOver()) return;

    try {
      const currentChess = new Chess(chess.fen());
      const move = currentChess.move({ from, to, promotion: promotion || undefined });
      
      if (!move) {
        handleSound('error');
        return;
      }

      // Track undo history State
      setMoveHistory(prev => [...prev, chess.fen()]);
      updateBoard(currentChess);

      // Siphon mana rewarding
      const baseGain = 15;
      const captureBonus = move.captured ? 25 : 0;
      setManaPlayer(prev => Math.min(100, prev + baseGain + captureBonus));

      // Play proper game sound
      if (currentChess.inCheck()) {
        handleSound('check');
        setAiStatus('check');
      } else if (move.captured) {
        handleSound('capture');
      } else {
        handleSound('move');
      }

      addConsoleMessage('player', `${move.piece.toUpperCase()} MOVED TO ${to.toUpperCase()}${move.captured ? ' (CAPTURE!)' : ''}`);

      // Check immediate victory states
      if (currentChess.isGameOver()) {
        handleGameOver(currentChess);
        return;
      }

      // If game goes on, trigger AI cycle
      executeAiTurn(currentChess);
    } catch (err) {
      handleSound('error');
    }
  };

  // Perform AI turn calculation
  const executeAiTurn = (activeChess: Chess) => {
    setIsAiThinking(true);
    setAiStatus('thinking');
    
    setTimeout(async () => {
      // Roll AI Spell Casting Chance first
      if (rollAiSpellChance(activeChess)) {
        return;
      }

      const aiColor = userColor === 'w' ? 'b' : 'w';
      
      // Determine legal moves for prompting or local engine fallback
      const legalMoves = activeChess.moves({ verbose: true }) as any[];
      const legalMovesList = legalMoves.map(m => m.san).join(', ');

      // Fallback condition: either enabled, or LM Studio cannot connect
      if (settings.engineFallback) {
        runFallbackMove(activeChess, aiColor);
        return;
      }

      // Speak to LM Studio Gemma AI model!
      try {
        const historyText = activeChess.history().join(' ');
        
        const response = await fetch(`${settings.apiEndpoint}/chat/completions`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            model: settings.modelName,
            messages: [
              { role: 'system', content: settings.systemPrompt },
              { 
                role: 'user', 
                content: `Current FEN: ${activeChess.fen()}\nMove History: ${historyText || 'None'}\nYour playing color: ${aiColor === 'w' ? 'White ("w")' : 'Black ("b")'}\n\nSTRICT LEGAL MOVES AVAILABLE FOR YOU TO CHOOSE FROM: [${legalMovesList}]\n\nSelect one, describe your master plan, and return tags.` 
              }
            ],
            temperature: settings.temperature,
            max_tokens: 350
          })
        });

        if (!response.ok) {
          throw new Error('LM Studio server was found but returned a bad status.');
        }

        const data = await response.json();
        const text = data.choices?.[0]?.message?.content || '';

        // Parsing system: extract tags
        const dialogueMatch = text.match(/<dialogue>(.*?)<\/dialogue>/s);
        const moveMatch = text.match(/<move>(.*?)<\/move>/s);

        const dialogue = dialogueMatch ? dialogueMatch[1].trim() : "BEEP BOOP. PREPARE TO BE DEFEATED!";
        const chosenMoveText = moveMatch ? moveMatch[1].trim() : "";

        // Log Gemma's thoughts
        addConsoleMessage('gemma', dialogue, text);

        // Attempt move validation
        let appliedMove = false;
        if (chosenMoveText) {
          try {
            const nextChess = new Chess(activeChess.fen());
            const validatedMove = nextChess.move(chosenMoveText);
            
            if (validatedMove) {
              setMoveHistory(prev => [...prev, activeChess.fen()]);
              updateBoard(nextChess);
              appliedMove = true;

              // Reward AI mana
              const baseGain = 15;
              const captureBonus = validatedMove.captured ? 25 : 0;
              setManaAi(prev => Math.min(100, prev + baseGain + captureBonus));
              
              if (nextChess.inCheck()) {
                handleSound('check');
                setAiStatus('check');
              } else if (validatedMove.captured) {
                handleSound('capture');
                triggerScreenShake();
              } else {
                handleSound('move');
              }

              // Visual update
              if (nextChess.isGameOver()) {
                handleGameOver(nextChess);
                setIsAiThinking(false);
                return;
              }
            }
          } catch (e) {
            console.warn('Gemma move validation parser failed, rolling safe fallback...', e);
          }
        }

        if (!appliedMove) {
          // If Gemma returns invalid move (hallucination etc.), roll our built-in heuristic move!
          // This keeps the gameplay 100% bug-free and pleasant!
          addConsoleMessage('system', 'GEMMA COMPUTED AN INVALID OR BLANK MOVE. CORRECTION MODULE INITIATING SAFE AI PATHWAY.');
          runFallbackMove(activeChess, aiColor);
        } else {
          setIsAiThinking(false);
          setAiStatus('idle');
        }

      } catch (err: any) {
        // Automatically pivot to built-in AI block if local LM Studio is offline
        addConsoleMessage('system', 'GEMMA LOCAL PORT NOT DETECTED (LM STUDIO OFFLINE). REDIRECTING ENGINES TO RETRO INTEGRATED CHIP.');
        runFallbackMove(activeChess, aiColor);
      }
    }, settings.delayMs);
  };

  const rollAiSpellChance = (activeChess: Chess): boolean => {
    if (manaAi < 50) return false;
    
    // 35% chance to cast a spell of choice if enough mana
    if (Math.random() > 0.35) return false;

    const aiColor = userColor === 'w' ? 'b' : 'w';
    const playerColor = userColor;
    
    const targetSquares: string[] = [];
    const emptySummonSquares: string[] = [];
    
    const board = activeChess.board();
    const files = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
    const ranks = ['8', '7', '6', '5', '4', '3', '2', '1'];

    for (let rIdx = 0; rIdx < 8; rIdx++) {
      for (let fIdx = 0; fIdx < 8; fIdx++) {
        const piece = board[rIdx][fIdx];
        const square = `${files[fIdx]}${ranks[rIdx]}`;
        
        if (piece) {
          // AI targets player minor pieces or pawns for Fireball
          if (piece.color === playerColor && piece.type !== 'k' && piece.type !== 'q') {
            targetSquares.push(square);
          }
        } else {
          // AI can summon on rank 6 or 7 (usually Black's starting/developing ranks)
          const rankChar = ranks[rIdx];
          if (rankChar === '6' || rankChar === '7') {
            emptySummonSquares.push(square);
          }
        }
      }
    }

    const nextChess = new Chess(activeChess.fen());
    
    // Random spell determination: Fireball vs Summon Pawn
    const castFireball = targetSquares.length > 0 && Math.random() > 0.4;
    
    if (castFireball) {
      const target = targetSquares[Math.floor(Math.random() * targetSquares.length)];
      const targetPiece = nextChess.get(target as any);
      if (targetPiece) {
        nextChess.remove(target as any);
        setManaAi(prev => Math.max(0, prev - 50));
        addConsoleMessage('gemma', `⚡ SPELL LAUNCH: CASTING FIREBALL! VAPORIZED YOUR ${targetPiece.type.toUpperCase()} ON ${target.toUpperCase()}! BEEP BOOP!`);
        playRetroSound('spell_burst', settings.soundEnabled);
        triggerScreenShake();
        setMoveHistory(prev => [...prev, activeChess.fen()]);
        updateBoard(nextChess);
        
        setIsAiThinking(false);
        setAiStatus('idle');
        return true;
      }
    } else if (emptySummonSquares.length > 0 && manaAi >= 65) {
      const target = emptySummonSquares[Math.floor(Math.random() * emptySummonSquares.length)];
      nextChess.put({ type: 'p', color: aiColor }, target as any);
      setManaAi(prev => Math.max(0, prev - 65));
      addConsoleMessage('gemma', `🔮 RUNIC RECONSTRUCTION: SUMMONED BLACK SHADOW PAWN UNIT ON ${target.toUpperCase()}! FEAR MY BITS!`);
      playRetroSound('spell_burst', settings.soundEnabled);
      triggerScreenShake();
      setMoveHistory(prev => [...prev, activeChess.fen()]);
      updateBoard(nextChess);
      
      setIsAiThinking(false);
      setAiStatus('idle');
      return true;
    }

    return false;
  };

  const handleCastSpell = (spellType: 'blink' | 'fireball' | 'summon', details: { from?: string; to?: string }) => {
    if (isAiThinking || chess.isGameOver()) return;
    
    const cost = SPELLS[spellType].cost;
    if (manaPlayer < cost) {
      addConsoleMessage('system', `SPELL FAIL: INSUFFICIENT ENERGY! REQ: ${cost} MP, CURRENT: ${manaPlayer} MP`);
      playRetroSound('spell_fail', settings.soundEnabled);
      return;
    }

    const nextChess = new Chess(chess.fen());
    
    try {
      if (spellType === 'fireball' && details.to) {
        const piece = nextChess.get(details.to as any);
        if (piece && piece.type !== 'k') {
          nextChess.remove(details.to as any);
          setManaPlayer(prev => Math.max(0, prev - cost));
          addConsoleMessage('player', `CASTS *FIREBALL* VAPORIZING ENEMY ${piece.type.toUpperCase()} ON ${details.to.toUpperCase()}!`);
          playRetroSound('spell_burst', settings.soundEnabled);
          triggerScreenShake();
        } else {
          throw new Error("Invalid target");
        }
      }
      
      else if (spellType === 'summon' && details.to) {
        nextChess.put({ type: 'p', color: userColor }, details.to as any);
        setManaPlayer(prev => Math.max(0, prev - cost));
        addConsoleMessage('player', `CASTS *RUNIC SUMMON* COGNIZING PAWN UNIT ON ${details.to.toUpperCase()}!`);
        playRetroSound('spell_burst', settings.soundEnabled);
        triggerScreenShake();
      }
      
      else if (spellType === 'blink' && details.from && details.to) {
        const piece = nextChess.get(details.from as any);
        if (piece && piece.type === 'n' && piece.color === userColor) {
          nextChess.remove(details.from as any);
          nextChess.put({ type: 'n', color: userColor }, details.to as any);
          setManaPlayer(prev => Math.max(0, prev - cost));
          addConsoleMessage('player', `CASTS *BLINK* SHIFTING KNIGHT FROM ${details.from.toUpperCase()} TO ${details.to.toUpperCase()}!`);
          playRetroSound('spell_burst', settings.soundEnabled);
          triggerScreenShake();
        } else {
          throw new Error("Invalid Knight");
        }
      }

      // Track state change
      setMoveHistory(prev => [...prev, chess.fen()]);
      updateBoard(nextChess);
      setActiveSpell(null);

      // Turn continues to AI
      executeAiTurn(nextChess);

    } catch (err) {
      addConsoleMessage('system', `SPELL ENERGY COMMODATION FAILED.`);
      playRetroSound('spell_fail', settings.soundEnabled);
    }
  };

  // Execution engine fork for local bot
  const runFallbackMove = (activeChess: Chess, botColor: 'w' | 'b') => {
    const fallbackMove = getRetroAIMove(activeChess, botColor);
    
    if (fallbackMove) {
      const nextChess = new Chess(activeChess.fen());
      const move = nextChess.move(fallbackMove);
      
      setMoveHistory(prev => [...prev, activeChess.fen()]);
      updateBoard(nextChess);

      // Reward AI mana
      const baseGain = 15;
      const captureBonus = move.captured ? 25 : 0;
      setManaAi(prev => Math.min(100, prev + baseGain + captureBonus));

      addConsoleMessage('gemma', `[RETRO ENCRYPTED MOVE]: ${move.piece.toUpperCase()} TO ${move.to.toUpperCase()}`);

      if (nextChess.inCheck()) {
        handleSound('check');
        setAiStatus('check');
      } else if (move.captured) {
        handleSound('capture');
        triggerScreenShake();
      } else {
        handleSound('move');
      }

      if (nextChess.isGameOver()) {
        handleGameOver(nextChess);
      } else {
        setAiStatus('idle');
      }
    }
    setIsAiThinking(false);
  };

  // Handle victory details
  const handleGameOver = (finalChess: Chess) => {
    setIsAiThinking(false);
    
    if (finalChess.isCheckmate()) {
      const loserColor = finalChess.turn();
      if (loserColor === userColor) {
        // AI wins
        setAiStatus('victory');
        setStats(prev => ({ ...prev, losses: prev.losses + 1 }));
        addConsoleMessage('gemma', "CHECKMATE! CHIP ARCHITECTURE PREVAILS, HUMAN PLAYER DEFRAGMENTED.");
        handleSound('mate');
      } else {
        // User wins
        setAiStatus('defeated');
        setStats(prev => ({ ...prev, wins: prev.wins + 1 }));
        addConsoleMessage('system', "ACHIEVEMENT UNLOCKED: VICTORY OVER MACHINE INTELLIGENCE.");
        handleSound('victory');
      }
    } else {
      // Stalemate / draw
      setAiStatus('idle');
      setStats(prev => ({ ...prev, draws: prev.draws + 1 }));
      addConsoleMessage('system', "MATCH TERMINATED IN DRAW. COGNITIVE BUFFER BALANCED.");
      handleSound('draw');
    }
  };

  // Undo (Takeback move - undoes user's move AND AI's last response)
  const handleUndoMove = () => {
    if (moveHistory.length < 2 || isAiThinking) {
      handleSound('error');
      return;
    }
    
    // An Undo takes back the opponent AI move and the user's move
    const gameHistoryFen = moveHistory[moveHistory.length - 2];
    const newHistory = moveHistory.slice(0, -2);
    
    const restoredChess = new Chess(gameHistoryFen);
    updateBoard(restoredChess);
    setMoveHistory(newHistory);
    setAiStatus('idle');
    handleSound('select');
    addConsoleMessage('system', "SYSTEM RECOVERY COMPLETED: LAST GRID POSITION RESTORED.");
  };

  // Restart / Reset game
  const handleNewGame = () => {
    const cleanChess = new Chess();
    updateBoard(cleanChess);
    setMoveHistory([]);
    setAiStatus('idle');
    setIsAiThinking(false);
    setManaPlayer(30);
    setManaAi(30);
    setActiveSpell(null);
    handleSound('victory');
    
    addConsoleMessage('system', `NEW ARENA INITIALIZED. SIDE ALLOCATION: PLAYING AS ${userColor === 'w' ? 'WHITE' : 'BLACK'}.`);
    
    // If user choose Black, trigger calculation for AI move as White
    if (userColor === 'b') {
      executeAiTurn(cleanChess);
    }
  };

  // Change sides
  const handleToggleSide = (side: 'w' | 'b') => {
    setUserColor(side);
    handleSound('select');
    // We clean restart the board with the new side choice
    const cleanChess = new Chess();
    setChess(cleanChess);
    setBoardState(cleanChess.board());
    setMoveHistory([]);
    setAiStatus('idle');
    setIsAiThinking(false);
    setManaPlayer(30);
    setManaAi(30);
    setActiveSpell(null);
    
    addConsoleMessage('system', `GRID FLIPPED. YOU ARE IN CONTROL OF ${side === 'w' ? 'WHITE' : 'BLACK'}.`);

    if (side === 'b') {
      executeAiTurn(cleanChess);
    }
  };

  // Calculate captured pieces dynamically
  const getCapturedPieces = () => {
    const startCount: Record<string, number> = {
      w_p: 8, w_r: 2, w_n: 2, w_b: 2, w_q: 1,
      b_p: 8, b_r: 2, b_n: 2, b_b: 2, b_q: 1,
    };
    
    const currentCount: Record<string, number> = {
      w_p: 0, w_r: 0, w_n: 0, w_b: 0, w_q: 0,
      b_p: 0, b_r: 0, b_n: 0, b_b: 0, b_q: 0,
    };
    
    chess.board().forEach(row => {
      row.forEach(square => {
        if (square) {
          const key = `${square.color}_${square.type}`;
          if (key in currentCount) {
            currentCount[key]++;
          }
        }
      });
    });
    
    const playerCaptured: string[] = []; // pieces player captured
    const aiCaptured: string[] = []; // pieces AI captured
    
    const symbols: Record<string, string> = {
      p: '♟', r: '♜', n: '♞', b: '♝', q: '♛', k: '♚'
    };
    
    const whiteKeys = ['w_p', 'w_r', 'w_n', 'w_b', 'w_q'];
    whiteKeys.forEach(key => {
      const type = key.split('_')[1];
      const diff = Math.max(0, startCount[key] - currentCount[key]);
      for (let i = 0; i < diff; i++) {
        aiCaptured.push(symbols[type]);
      }
    });

    const blackKeys = ['b_p', 'b_r', 'b_n', 'b_b', 'b_q'];
    blackKeys.forEach(key => {
      const type = key.split('_')[1];
      const diff = Math.max(0, startCount[key] - currentCount[key]);
      for (let i = 0; i < diff; i++) {
        playerCaptured.push(symbols[type]);
      }
    });
    
    return { playerCaptured, aiCaptured };
  };

  // Force AI to trigger right away (debugging or sandbox play)
  const handleForceAiMove = () => {
    if (isAiThinking || chess.isGameOver()) {
      handleSound('error');
      return;
    }
    executeAiTurn(chess);
  };

  // Preset themes palette variables
  const setThemeVal = (themeName: GameTheme) => {
    setSettings(prev => ({ ...prev, theme: themeName }));
    handleSound('select');
  };

  return (
    <div className={`min-h-screen text-slate-100 flex flex-col transition-colors duration-150 retro-container
      ${settings.theme === 'gameboy' ? 'bg-[#9bbc0f] text-[#0f380f]' : ''}
      ${settings.theme === 'amber' ? 'bg-[#0d0500] text-[#ffb000]' : ''}
      ${settings.theme === 'cyberpunk' ? 'bg-[#090514] text-[#00ffff]' : ''}
      ${settings.theme === 'terminal' ? 'bg-[#0a0a0c] text-[#00ff41] font-mono' : ''}
      ${settings.theme === 'nes' ? 'bg-gradient-to-br from-slate-900 via-slate-800 to-zinc-950 text-slate-100' : ''}
      ${settings.theme === 'wood' ? 'bg-gradient-to-br from-[#1a110b] via-[#2a1b12] to-[#110905] text-[#fbf0df]' : ''}
    `}>
      {/* Visual scanning overlay & CRT curve shadow */}
      {isCrtEnabled && (
        settings.theme === 'terminal' ? (
          <div 
            className="fixed inset-0 pointer-events-none z-50 opacity-[0.88] mix-blend-screen"
            style={{
              background: 'linear-gradient(rgba(18, 16, 16, 0) 50%, rgba(0, 0, 0, 0.25) 50%), linear-gradient(90deg, rgba(255, 0, 0, 0.06), rgba(0, 255, 0, 0.02), rgba(0, 0, 255, 0.06))',
              backgroundSize: '100% 4px, 3px 100%'
            }}
          />
        ) : (
          <div className="fixed inset-0 crt-overlay crt-flicker pointer-events-none z-50 brightness-110 contrast-105" />
        )
      )}

      {/* Retro Navigation Header */}
      <header className={`py-4 px-6 border-b-4 flex flex-wrap items-center justify-between gap-4 z-20 
        ${settings.theme === 'gameboy' ? 'border-[#306230] bg-[#8bac0f]' : ''}
        ${settings.theme === 'amber' ? 'border-[#ffb000] bg-[#1a0a00]' : ''}
        ${settings.theme === 'cyberpunk' ? 'border-[#ff007f] bg-[#020617]' : ''}
        ${settings.theme === 'terminal' ? 'border-[#00ff41] bg-[#1a1a24]' : ''}
        ${settings.theme === 'nes' ? 'border-[#111827] bg-[#1f2937]' : ''}
        ${settings.theme === 'wood' ? 'border-[#3d2b1f] bg-[#4a3319] text-[#fbf0df]' : ''}
      `}>
        <div className="flex items-center gap-3">
          {settings.theme === 'terminal' ? (
            <div className="w-4 h-4 bg-red-600 animate-pulse border-2 border-white"></div>
          ) : (
            <div className="w-8 h-8 rounded-none border-2 border-current flex items-center justify-center font-bold">8</div>
          )}
          <div>
            <h1 className="text-sm md:text-lg font-extrabold tracking-wide uppercase">
              {settings.theme === 'amber' ? '⚓ CHIP_CHESS_8_BIT' : 
               settings.theme === 'terminal' ? 'GEMMA-CHESS v4.0.2 [LOCAL_INSTANCE]' : 
               settings.theme === 'wood' ? '👑 MAJESTIC WOODEN CHESS' : 'SUPER GEMMA CHESS'}
            </h1>
            <p className="text-[9px] opacity-75 font-mono">
              {settings.theme === 'terminal' ? 'SYSTEM CPU THREADS: MONITORING' : 'MODEL FEEDBACK CYCLE OVER LOCAL HOST'}
            </p>
          </div>
        </div>

        {/* Global Game stats */}
        {settings.theme === 'terminal' ? (
          <div className="hidden lg:flex gap-8 text-xs font-mono">
            <div>CPU: <span className="text-white font-bold">84%</span></div>
            <div>TEMP: <span className="text-white font-bold">62°C</span></div>
            <div>LATENCY: <span className="text-white font-bold">42ms</span></div>
            <div>LM-STUDIO: <span className="text-blue-400 font-bold">{settings.engineFallback ? 'FALLBACK' : testStatus === 'success' ? 'CONNECTED' : 'DISCONNECTED'}</span></div>
          </div>
        ) : (
          <div className="flex items-center gap-4 text-xs font-mono">
            <div className="flex items-center gap-1 border border-current px-2 py-1 bg-black/20">
              <Award className="w-3.5 h-3.5" />
              <span>PLAYER:{stats.wins}</span>
            </div>
            <div className="flex items-center gap-1 border border-current px-2 py-1 bg-black/20">
              <Bot className="w-3.5 h-3.5" />
              <span>GEMMA:{stats.losses}</span>
            </div>
            <div className="hidden sm:flex items-center gap-1 border border-current px-2 py-1 bg-black/20">
              <CircleDot className="w-3.5 h-3.5" />
              <span>DRAWS:{stats.draws}</span>
            </div>
          </div>
        )}

        {/* Dynamic Theme control buttons */}
        <div className="flex items-center gap-2">
          {/* Audio volume toggling */}
          <button
            onClick={() => {
              setSettings(prev => ({ ...prev, soundEnabled: !prev.soundEnabled }));
              handleSound('select');
            }}
            className={`p-2 border-2 border-current hover:bg-black/10 active:translate-y-0.5 rounded-none transition-transform`}
            title="Toggle Synthesizer Sound"
          >
            {settings.soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>

          {/* CRT scanlines toggle */}
          <button
            onClick={() => {
              setIsCrtEnabled(!isCrtEnabled);
              handleSound('select');
            }}
            className={`p-2 border-2 border-current hover:bg-black/10 active:translate-y-0.5 rounded-none transition-transform`}
            title="Toggle Scanline Shaders"
          >
            <Tv className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Main Grid Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 z-10">
        
        {/* Left Side: Opponent Profile Hub */}
        <section className="lg:col-span-3 flex flex-col gap-4">
          <div className={`p-4 border-4 rounded-none flex flex-col gap-4
            ${settings.theme === 'gameboy' ? 'border-[#306230] bg-[#8bac0f]' : ''}
            ${settings.theme === 'amber' ? 'border-[#ffb000] bg-[#1a0a00]' : ''}
            ${settings.theme === 'cyberpunk' ? 'border-[#ff007f] bg-[#020617]' : ''}
            ${settings.theme === 'terminal' ? 'border-[#00ff41] bg-[#0d0d12]' : ''}
            ${settings.theme === 'nes' ? 'border-[#111827] bg-[#1f2937]' : ''}
            ${settings.theme === 'wood' ? 'border-[#3d2b1f] bg-[#2f1f17] text-[#fbf0df] shadow-md' : 'retro-card-dark'}
          `}>
            {settings.theme === 'terminal' ? (
              <div className="border-2 border-[#00ff41] p-3 flex flex-col bg-[#1a1a24]/50">
                <p className="text-xs mb-2 opacity-70">OPPONENT PROFILE</p>
                <p className="text-lg font-bold text-white uppercase font-mono">GEMMA 4 (7B)</p>
                <div className="mt-2 h-1.5 w-full bg-[#1a1a24]">
                  <div className={`h-full bg-[#00ff41] transition-all duration-300 ${isAiThinking ? 'w-full animate-pulse' : 'w-3/4'}`}></div>
                </div>
                <p className="text-[10px] mt-1">THINKING_CAPACITY: {isAiThinking ? '95%' : '76%'}</p>
              </div>
            ) : (
              <div className="flex items-center gap-3 border-b-2 border-current pb-3">
                <GemmaAvatar status={aiStatus} size={48} />
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider">GEMMA CHIP AI</h3>
                  <span className={`text-[8px] font-mono px-1.5 py-0.5 mt-1 inline-block uppercase
                    ${isAiThinking ? 'bg-amber-500 text-black animate-pulse' : 'bg-green-600 text-white'}
                  `}>
                    {isAiThinking ? 'CALCULATING' : 'READY TO MOVE'}
                  </span>
                </div>
              </div>
            )}

            {/* active dialogue speach bubble */}
            <div className="text-[10px] font-mono bg-black/30 p-3 border border-current rounded-none select-text leading-relaxed">
              &quot;{chatMessages.filter(m => m.sender === 'gemma').slice(-1)[0]?.text || 'Gemma is waiting for your move.'}&quot;
            </div>

            {settings.theme === 'terminal' ? (
              <>
                {(() => {
                  const { playerCaptured, aiCaptured } = getCapturedPieces();
                  return (
                    <div className="flex-1 flex flex-col gap-2 overflow-hidden border-t-2 border-[#00ff41]/20 pt-3">
                      <p className="text-[10px] opacity-70 uppercase tracking-wide">CAPTURED PIECES (AI)</p>
                      <div className="grid grid-cols-6 gap-1 text-xl min-h-[28px] text-white/50">
                        {aiCaptured.length > 0 ? (
                          aiCaptured.map((symbol, i) => <span key={i} className="animate-pulse">{symbol}</span>)
                        ) : (
                          <span className="text-[10px] opacity-30">[EMPTY]</span>
                        )}
                      </div>
                      <p className="text-[10px] opacity-70 mt-2 uppercase tracking-wide">CAPTURED PIECES (PLAYER)</p>
                      <div className="grid grid-cols-6 gap-1 text-xl min-h-[28px] text-[#00ff41]/50">
                        {playerCaptured.length > 0 ? (
                          playerCaptured.map((symbol, i) => <span key={i}>{symbol}</span>)
                        ) : (
                          <span className="text-[10px] opacity-30">[EMPTY]</span>
                        )}
                      </div>
                    </div>
                  );
                })()}

                <div className="border-t-2 border-[#00ff41]/20 pt-3">
                  <p className="text-xs text-yellow-400 font-bold uppercase animate-pulse">
                    {isAiThinking ? 'ALERT: AI IS ANALYZING POSITION...' : 'SYSTEM: AWAITING INPUT'}
                  </p>
                  <p className="text-[10px] opacity-50 mt-1">&gt;&gt; eval: {isAiThinking ? '+1.62' : '+1.24'}</p>
                </div>
              </>
            ) : (
              /* FEN metadata box */
              <div className="text-[8px] font-mono opacity-80 flex flex-col gap-1 border-t border-current pt-3">
                <span className="font-bold">STATUS SYSTEM STRAP:</span>
                <span className="truncate border border-current p-1 bg-black/10 select-all block leading-none py-1.5">
                  {chess.fen()}
                </span>
                <div className="flex justify-between mt-2 select-none">
                  <span>ACTIVE TURN: {chess.turn().toUpperCase()}</span>
                  <span>HALFMOVE: {chess.history().length}</span>
                </div>
              </div>
            )}
          </div>

          {/* Active move list panel */}
          <div className={`p-4 border-4 flex-1 flex flex-col min-h-[160px]
            ${settings.theme === 'gameboy' ? 'border-[#306230] bg-[#8bac0f]' : ''}
            ${settings.theme === 'amber' ? 'border-[#ffb000] bg-[#1a0a00]' : ''}
            ${settings.theme === 'cyberpunk' ? 'border-[#ff007f] bg-[#020617]' : ''}
            ${settings.theme === 'terminal' ? 'border-[#00ff41] bg-[#0d0d12]' : ''}
            ${settings.theme === 'nes' ? 'border-[#111827]' : ''}
            ${settings.theme === 'wood' ? 'border-[#3d2b1f] bg-[#2f1f17] text-[#fbf0df] shadow-md' : 'retro-card-dark'}
          `}>
            <h4 className="text-xs font-bold uppercase mb-2 border-b-2 border-current pb-2 flex items-center gap-1.5 leading-none">
              <Terminal className="w-3.5 h-3.5" />
              <span>MOVE LOG BOOK</span>
            </h4>
            
            <div className="overflow-y-auto max-h-[180px] lg:max-h-[300px] flex-1 font-mono text-[9px] flex flex-col gap-1 leading-relaxed">
              {chess.history({ verbose: true }).length === 0 ? (
                <div className="text-center opacity-60 m-auto">LEAD MOVES PENDING...</div>
              ) : (
                chess.history({ verbose: true }).map((move: any, index: number) => {
                  if (index % 2 === 0) {
                     const moveNum = Math.floor(index / 2) + 1;
                     return (
                      <div key={index} className="flex justify-between border-b border-white/5 py-1">
                        <span className="font-bold text-amber-500/90">{moveNum}. {move.san}</span>
                        {chess.history({ verbose: true })[index + 1] && (
                          <span className="opacity-80">
                            {chess.history({ verbose: true })[index + 1].san}
                          </span>
                        )}
                      </div>
                    );
                  }
                  return null;
                })
              )}
            </div>
          </div>
        </section>

        {/* Center Canvas: Interactive board with CRT retro shell frame */}
        <section className="lg:col-span-6 flex flex-col items-center justify-center gap-4">
          
          {/* Highlight indicator banner */}
          <div className={`w-full py-2 px-4 border-4 text-center text-xs font-bold flex items-center justify-center gap-2
            ${settings.theme === 'gameboy' ? 'border-[#306230] bg-[#306230] text-[#9bbc0f]' : ''}
            ${settings.theme === 'amber' ? 'border-[#ffb000] bg-[#ffb000]/10 text-[#ffb000]' : ''}
            ${settings.theme === 'cyberpunk' ? 'border-[#00ffff] bg-[#ff007f]/5 text-[#00ffff]' : ''}
            ${settings.theme === 'terminal' ? 'border-[#00ff41] bg-[#1a1a24] text-[#00ff41]' : ''}
            ${settings.theme === 'nes' ? 'border-[#111827] bg-[#1f2937] text-white' : ''}
            ${settings.theme === 'wood' ? 'border-[#3d2b1f] bg-[#2f1f17] text-[#e5c19c] shadow-sm' : ''}
          `}>
            <div className={`w-2.5 h-2.5 rounded-none bg-red-500 ${isAiThinking ? 'animate-ping' : 'animate-pulse'}`} />
            <span className="uppercase tracking-widest text-[9px]">
              {isAiThinking ? 'AI CHIP SYSTEM IN FLIGHT CALCULATION...' : `${chess.turn() === 'w' ? 'WHITE' : 'BLACK'} UNIT ACTIVE`}
            </span>
          </div>

          {/* Chess Board wrapper with screen-shake animator */}
          <div className={`w-full max-w-[480px] ${shakeTriggered ? 'animate-screenshake' : ''}
            ${settings.theme === 'terminal' ? 'shadow-[0_0_30px_rgba(0,255,65,0.25)] border-4 border-[#00ff41]' : ''}
            ${settings.theme === 'wood' ? 'shadow-[0_15px_30px_rgba(0,0,0,0.5)] border-4 border-[#3d2b1f]' : ''}
          `}>
            <RetroChessBoard
              chess={chess}
              boardState={boardState}
              userColor={userColor}
              theme={settings.theme}
              isAiThinking={isAiThinking}
              soundEnabled={settings.soundEnabled}
              onMove={handlePlayerMove}
              shakeTrigger={triggerScreenShake}
              activeSpell={activeSpell}
              setActiveSpell={setActiveSpell}
              onCastSpell={handleCastSpell}
            />
          </div>

          {/* Mana and Spell Battle Grimoire */}
          <div className={`w-full max-w-[480px] p-3 border-4 rounded-none flex flex-col gap-3
            ${settings.theme === 'gameboy' ? 'border-[#306230] bg-[#8bac0f]' : ''}
            ${settings.theme === 'amber' ? 'border-[#ffb000] bg-[#1a0a00]' : ''}
            ${settings.theme === 'cyberpunk' ? 'border-[#ff007f] bg-[#020617]' : ''}
            ${settings.theme === 'terminal' ? 'border-[#00ff41] bg-[#0d0d12]' : ''}
            ${settings.theme === 'nes' ? 'border-[#111827] bg-[#1f2937]' : ''}
            ${settings.theme === 'wood' ? 'border-[#3d2b1f] bg-[#2f1f17] text-[#fbf0df] shadow-md' : 'retro-card-dark'}
          `}>
            {/* Grimoire Title header */}
            <div className="flex items-center justify-between border-b border-current pb-2 px-1 select-none">
              <span className="text-[10px] uppercase font-bold flex items-center gap-1">
                <CircleDot className="w-3 h-3 text-cyan-400 animate-pulse" />
                <span>SPELL BATTLE GRIMOIRE</span>
              </span>
              <span className="text-[8px] font-mono opacity-80 uppercase bg-blue-900/30 px-1 py-0.5 border border-blue-500/30">
                MANA_ENGINE_V1
              </span>
            </div>

            {/* Mana Status Bars Grid */}
            <div className="grid grid-cols-2 gap-3 text-[9px] font-mono select-none">
              {/* Player MP Bar */}
              <div className="flex flex-col gap-1">
                <div className="flex justify-between">
                  <span className="font-bold text-sky-400">PLAYER_MP</span>
                  <span className="font-bold">{manaPlayer} / 100</span>
                </div>
                <div className="h-2.5 border border-current p-[1px] bg-black/40">
                  <div 
                    className="h-full bg-cyan-400 transition-all duration-300"
                    style={{ width: `${manaPlayer}%` }}
                  />
                </div>
              </div>

              {/* AI MP Bar */}
              <div className="flex flex-col gap-1">
                <div className="flex justify-between">
                  <span className="font-bold text-fuchsia-400">GEMMA_MP</span>
                  <span className="font-bold">{manaAi} / 100</span>
                </div>
                <div className="h-2.5 border border-current p-[1px] bg-black/40">
                  <div 
                    className="h-full bg-fuchsia-400 transition-all duration-300"
                    style={{ width: `${manaAi}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Current Active spell guidance banner */}
            {activeSpell ? (
              <div className="p-2 border-2 border-red-500 text-center text-[9px] font-mono tracking-tight text-white animate-pulse bg-red-950/40 flex flex-col gap-1">
                <span className="font-bold text-red-400 uppercase">
                  ⚡ SPELL CONCENTRATING: {activeSpell.toUpperCase()} ⚡
                </span>
                <span className="opacity-85 text-[8px] uppercase">
                  {activeSpell === 'blink' && "CHOOSE KNIGHT PIECE (OR EMPTY TILE TO BLINK TO)"}
                  {activeSpell === 'fireball' && "SELECT AN ENEMY PIECE EXCEPT THE KING"}
                  {activeSpell === 'summon' && "SELECT TARGET RANK-2 or RANK-3 EMPTY TILE"}
                </span>
                <button
                  onClick={() => {
                    setActiveSpell(null);
                    handleSound('select');
                  }}
                  className="mt-1 py-0.5 px-2 text-[8px] bg-slate-850 hover:bg-slate-700 transition-colors uppercase self-center rounded-none font-bold text-slate-200 border border-slate-700"
                >
                  Cancel Casting
                </button>
              </div>
            ) : null}

            {/* Spell Cards Select Block */}
            <div className="grid grid-cols-3 gap-2">
              {/* Blink Spell Card */}
              <button
                disabled={manaPlayer < SPELLS.blink.cost || isAiThinking || chess.isGameOver()}
                onClick={() => {
                  setActiveSpell(activeSpell === 'blink' ? null : 'blink');
                  handleSound('select');
                }}
                className={`p-1.5 border-2 flex flex-col items-center justify-between min-h-[58px] transition-all hover:bg-white/5 active:translate-y-[1px] rounded-none
                  ${activeSpell === 'blink' ? 'border-sky-400 bg-sky-950/35 text-white shadow-[0_0_8px_rgba(56,189,248,0.4)]' : 'border-current'}
                  ${manaPlayer < SPELLS.blink.cost ? 'opacity-40 cursor-not-allowed' : ''}
                `}
                title={`${SPELLS.blink.desc} (35 MP)`}
              >
                <div className="text-[8px] font-bold text-center leading-none tracking-tight">MAGE BLINK</div>
                <div className="text-[7px] opacity-75 font-mono text-cyan-400">{SPELLS.blink.cost} MP</div>
                <div className="text-[10px] font-bold">🔮</div>
              </button>

              {/* Fireball Spell Card */}
              <button
                disabled={manaPlayer < SPELLS.fireball.cost || isAiThinking || chess.isGameOver()}
                onClick={() => {
                  setActiveSpell(activeSpell === 'fireball' ? null : 'fireball');
                  handleSound('select');
                }}
                className={`p-1.5 border-2 flex flex-col items-center justify-between min-h-[58px] transition-all hover:bg-white/5 active:translate-y-[1px] rounded-none
                  ${activeSpell === 'fireball' ? 'border-orange-400 bg-orange-950/35 text-white shadow-[0_0_8px_rgba(251,146,60,0.4)]' : 'border-current'}
                  ${manaPlayer < SPELLS.fireball.cost ? 'opacity-40 cursor-not-allowed' : ''}
                `}
                title={`${SPELLS.fireball.desc} (50 MP)`}
              >
                <div className="text-[8px] font-bold text-center leading-none tracking-tight font-sans">FIREBALL</div>
                <div className="text-[7px] opacity-75 font-mono text-orange-400">{SPELLS.fireball.cost} MP</div>
                <div className="text-[10px] font-bold">🔥</div>
              </button>

              {/* Summon Spell Card */}
              <button
                disabled={manaPlayer < SPELLS.summon.cost || isAiThinking || chess.isGameOver()}
                onClick={() => {
                  setActiveSpell(activeSpell === 'summon' ? null : 'summon');
                  handleSound('select');
                }}
                className={`p-1.5 border-2 flex flex-col items-center justify-between min-h-[58px] transition-all hover:bg-white/5 active:translate-y-[1px] rounded-none
                  ${activeSpell === 'summon' ? 'border-emerald-400 bg-emerald-950/35 text-white shadow-[0_0_8px_rgba(52,211,153,0.4)]' : 'border-current'}
                  ${manaPlayer < SPELLS.summon.cost ? 'opacity-40 cursor-not-allowed' : ''}
                `}
                title={`${SPELLS.summon.desc} (65 MP)`}
              >
                <div className="text-[8px] font-bold text-center leading-none tracking-tight">SUMMON PAWN</div>
                <div className="text-[7px] opacity-75 font-mono text-emerald-400">{SPELLS.summon.cost} MP</div>
                <div className="text-[10px] font-bold">🛡️</div>
              </button>
            </div>
          </div>

          {/* Bottom command pads */}
          <div className="w-full max-w-[480px] grid grid-cols-4 gap-2 text-[8px] font-bold mt-2">
            <button
              onClick={handleNewGame}
              className={`p-2 border-2 border-current bg-transparent hover:bg-white/10 active:translate-y-0.5 rounded-none flex flex-col items-center gap-1`}
            >
              <RotateCw className="w-4 h-4" />
              <span>NEW ARENA</span>
            </button>
            <button
              onClick={handleUndoMove}
              className={`p-2 border-2 border-current bg-transparent hover:bg-white/10 active:translate-y-0.5 rounded-none flex flex-col items-center gap-1`}
              disabled={moveHistory.length < 2 || isAiThinking}
            >
              <RotateCcw className="w-4 h-4 text-emerald-500" />
              <span>TAKEBACK</span>
            </button>
            <button
              onClick={() => handleToggleSide(userColor === 'w' ? 'b' : 'w')}
              className={`p-2 border-2 border-current bg-transparent hover:bg-white/10 active:translate-y-0.5 rounded-none flex flex-col items-center gap-1`}
            >
              <Sliders className="w-4 h-4 text-cyan-400" />
              <span>FLIP INSIDE</span>
            </button>
            <button
              onClick={handleForceAiMove}
              className={`p-2 border-2 border-current bg-transparent hover:bg-white/10 active:translate-y-0.5 rounded-none flex flex-col items-center gap-1`}
              disabled={isAiThinking || chess.isGameOver()}
            >
              <Cpu className="w-4 h-4 text-amber-500" />
              <span>MAKE MOVE</span>
            </button>
          </div>
        </section>

        {/* Right Panel: Retro custom configurations & diagnostics */}
        <section className="lg:col-span-3 flex flex-col gap-4">
          
          {settings.theme === 'terminal' ? (
            <div className="border-4 border-[#00ff41] p-3 text-[#00ff41] bg-[#0d0d12]">
              <p className="text-xs mb-1 text-white opacity-80 font-mono">USER_PROFILE</p>
              <p className="text-lg font-bold text-[#00ff41]">PLAYER_ONE</p>
              <div className="flex justify-between mt-2">
                <span className="text-sm font-bold bg-[#1a1a24] px-2 border border-[#00ff41]/50 flex items-center justify-center">
                  LIVE_ACTIVE
                </span>
                <span className="text-[10px] text-white self-end opacity-50 font-mono">TIMER_ONLINE</span>
              </div>
            </div>
          ) : null}

          {/* Retro Diagnostic console shell logs */}
          <div className={`p-4 border-4 rounded-none flex-1 flex flex-col min-h-[160px]
            ${settings.theme === 'gameboy' ? 'border-[#306230] bg-[#8bac0f]' : ''}
            ${settings.theme === 'amber' ? 'border-[#ffb000] bg-[#1a0a00]' : ''}
            ${settings.theme === 'cyberpunk' ? 'border-[#ff007f] bg-[#020617]' : ''}
            ${settings.theme === 'terminal' ? 'border-[#00ff41] bg-[#0d0d12]' : ''}
            ${settings.theme === 'nes' ? 'border-[#111827]' : ''}
            ${settings.theme === 'wood' ? 'border-[#3d2b1f] bg-[#2f1f17] text-[#fbf0df] shadow-md' : 'retro-card-dark'}
          `}>
            <h4 className="text-xs font-bold uppercase mb-2 border-b-2 border-current pb-2 flex items-center justify-between">
              <span className="flex items-center gap-1 text-[9px] leading-none">
                <Terminal className="w-3.5 h-3.5" />
                <span>DIAGNOSTIC SHELL</span>
              </span>
              <span className="text-[8px] animate-pulse">● FEED</span>
            </h4>
            
            <div ref={consoleContainerRef} className="overflow-y-auto max-h-[160px] lg:max-h-[220px] flex-1 font-mono text-[8px] flex flex-col gap-2 leading-relaxed text-left py-1 select-text">
              {chatMessages.map((msg) => (
                <div key={msg.id} className="border-b border-white/5 pb-1">
                  <div className="flex justify-between text-yellow-500 font-bold mb-0.5">
                    <span>[{msg.sender.toUpperCase()}]</span>
                    <span className="opacity-50 font-normal">{msg.timestamp}</span>
                  </div>
                  <div className="break-words font-mono tracking-tight">{msg.text}</div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>
          </div>

          {/* Theme Setup Block */}
          <div className={`p-4 border-4 rounded-none flex flex-col gap-2
            ${settings.theme === 'gameboy' ? 'border-[#306230] bg-[#8bac0f]' : ''}
            ${settings.theme === 'amber' ? 'border-[#ffb000] bg-[#1a0a00]' : ''}
            ${settings.theme === 'cyberpunk' ? 'border-[#ff007f] bg-[#020617]' : ''}
            ${settings.theme === 'terminal' ? 'border-[#00ff41] bg-[#0d0d12]' : ''}
            ${settings.theme === 'nes' ? 'border-[#111827]' : ''}
            ${settings.theme === 'wood' ? 'border-[#3d2b1f] bg-[#2f1f17] text-[#fbf0df] shadow-md' : 'retro-card-dark'}
          `}>
            <h4 className="text-[9px] font-bold uppercase border-b-2 border-current pb-1.5 flex items-center gap-1 hover:cursor-pointer">
              <Wrench className="w-3.5 h-3.5 text-blue-500" />
              <span>THEME SELECTOR</span>
            </h4>

            <div className="grid grid-cols-2 gap-1.5 text-[8px] font-mono leading-none pt-2">
              <button
                onClick={() => setThemeVal('nes')}
                className={`py-1.5 px-1 border-2 border-current rounded-none select-none transition-all
                  ${settings.theme === 'nes' ? 'bg-[#ef4444] text-white border-black font-bold' : 'hover:bg-white/10'}
                `}
              >
                NES CLASSIC
              </button>
              <button
                onClick={() => setThemeVal('gameboy')}
                className={`py-1.5 px-1 border-2 border-current rounded-none select-none transition-all
                  ${settings.theme === 'gameboy' ? 'bg-[#306230] text-[#9bbc0f] border-[#0f380f]' : 'hover:bg-white/10'}
                `}
              >
                GAMEBOY
              </button>
              <button
                onClick={() => setThemeVal('amber')}
                className={`py-1.5 px-1 border-2 border-current rounded-none select-none transition-all
                  ${settings.theme === 'amber' ? 'bg-[#ffb000] text-black border-black font-bold' : 'hover:bg-white/10'}
                `}
              >
                AMBER CRT
              </button>
              <button
                onClick={() => setThemeVal('cyberpunk')}
                className={`py-1.5 px-1 border-2 border-current rounded-none select-none transition-all
                  ${settings.theme === 'cyberpunk' ? 'bg-[#ff007f] text-white border-[#00ffff]' : 'hover:bg-white/10'}
                `}
              >
                CYBERPUNK
              </button>
              <button
                onClick={() => setThemeVal('terminal')}
                className={`py-1.5 px-1 border-2 border-current rounded-none select-none transition-all
                  ${settings.theme === 'terminal' ? 'bg-[#00ff41] text-black border-black font-bold' : 'hover:bg-white/10'}
                `}
              >
                TERMINAL MATRIX
              </button>
              <button
                onClick={() => setThemeVal('wood')}
                className={`py-1.5 px-1 border-2 border-current rounded-none select-none transition-all
                  ${settings.theme === 'wood' ? 'bg-[#b17a3e] text-white border-black font-bold' : 'hover:bg-white/10'}
                `}
              >
                WOODLAND
              </button>
            </div>
          </div>

          {/* LM Studio / Gemma Configuration Settings */}
          <div className={`p-4 border-4 rounded-none flex flex-col gap-3
            ${settings.theme === 'gameboy' ? 'border-[#306230] bg-[#8bac0f]' : ''}
            ${settings.theme === 'amber' ? 'border-[#ffb000] bg-[#1a0a00]' : ''}
            ${settings.theme === 'cyberpunk' ? 'border-[#ff007f] bg-[#020617]' : ''}
            ${settings.theme === 'terminal' ? 'border-[#00ff41] bg-[#0d0d12]' : ''}
            ${settings.theme === 'nes' ? 'border-[#111827]' : ''}
            ${settings.theme === 'wood' ? 'border-[#3d2b1f] bg-[#2f1f17] text-[#fbf0df] shadow-md' : 'retro-card-dark'}
          `}>
            <h4 className="text-[9px] font-bold uppercase border-b-2 border-current pb-1.5 flex items-center justify-between">
              <span className="flex items-center gap-1">
                <Sliders className="w-3.5 h-3.5 text-cyan-400" />
                <span>LM STUDIO CONFIG</span>
              </span>
              <span>v4.0</span>
            </h4>

            {/* AI Engine Selection Toggle */}
            <div className="flex items-center justify-between border border-current p-1.5 bg-black/20 text-[8px] font-mono select-none">
              <span className="leading-none py-1">FALLBACK SYSTEM ONLY:</span>
              <button
                onClick={() => {
                  setSettings(prev => ({ ...prev, engineFallback: !prev.engineFallback }));
                  handleSound('select');
                }}
                className={`px-2 py-1.5 border border-current ${settings.engineFallback ? 'bg-red-600 text-white font-bold' : 'opacity-70'}`}
              >
                {settings.engineFallback ? 'ACTIVE' : 'OFF'}
              </button>
            </div>

            {/* Endpoint */}
            <div className="flex flex-col gap-1">
              <label className="text-[8px] font-mono font-bold leading-none">SERVER ENDPOINT URL:</label>
              <input
                type="text"
                value={settings.apiEndpoint}
                onChange={(e) => setSettings(prev => ({ ...prev, apiEndpoint: e.target.value }))}
                className="w-full text-[9px] font-mono bg-black/40 border border-current py-1 px-1.5 outline-none rounded-none text-white select-all text-left"
              />
            </div>

            {/* Model Name */}
            <div className="flex flex-col gap-1">
              <label className="text-[8px] font-mono font-bold leading-none">TARGET LLM MODEL:</label>
              <input
                type="text"
                value={settings.modelName}
                onChange={(e) => setSettings(prev => ({ ...prev, modelName: e.target.value }))}
                className="w-full text-[9px] font-mono bg-black/40 border border-current py-1 px-1.5 outline-none rounded-none text-white select-all text-left"
              />
            </div>

            {/* Temperature bar */}
            <div className="flex flex-col gap-1.5">
              <div className="flex justify-between text-[8px] font-mono font-bold leading-none">
                <span>MODEL TEMPERATURE:</span>
                <span className="text-amber-500 font-bold">{settings.temperature}</span>
              </div>
              <input
                type="range"
                min="0.1"
                max="1.5"
                step="0.1"
                value={settings.temperature}
                onChange={(e) => setSettings(prev => ({ ...prev, temperature: parseFloat(e.target.value) }))}
                className="w-full cursor-pointer h-2 accent-current"
              />
            </div>

            {/* Delay rate */}
            <div className="flex flex-col gap-1.5">
              <div className="flex justify-between text-[8px] font-mono font-bold leading-none">
                <span>SIMULATION DELAY:</span>
                <span className="text-amber-500 font-bold">{settings.delayMs}ms</span>
              </div>
              <input
                type="range"
                min="200"
                max="4000"
                step="200"
                value={settings.delayMs}
                onChange={(e) => setSettings(prev => ({ ...prev, delayMs: parseInt(e.target.value) }))}
                className="w-full cursor-pointer h-2 accent-current"
              />
            </div>

            {/* Validate buttons */}
            <div className="grid grid-cols-1 gap-2 pt-1 font-mono">
              <button
                onClick={handleTestConnection}
                className={`py-1.5 border-2 border-current text-[8px] rounded-none font-bold active:translate-y-0.5 flex items-center justify-center gap-1`}
              >
                {testStatus === 'testing' && <span className="animate-spin mr-1">⌛</span>}
                <span>TEST CONNECTION</span>
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* Bottom Terminal Log or standard footer */}
      {settings.theme === 'terminal' ? (
        <div className="h-24 border-t-4 border-[#00ff41] bg-[#000000] p-4 flex gap-4 text-[10px] font-mono text-[#00ff41] z-20">
          <div className="flex-1 flex flex-col opacity-80 overflow-hidden text-left">
            <p className="animate-pulse">&gt; [SYSTEM] INITIALIZING LOCAL GEMMA_4_7B_Q4_K_M.GGUF</p>
            <p>&gt; [INFO] LM STUDIO ENDPOINT DETECTED AT {settings.apiEndpoint}</p>
            <p>&gt; [AI] CALCULATING BEST MOVE... CANDIDATES: {chess.moves().slice(0, 4).join(', ') || 'N/A'}</p>
          </div>
          <div className="hidden sm:block w-48 border-l-2 border-[#00ff41]/30 pl-4 text-left">
            <p className="text-white underline mb-1">GAME_COMMANDS</p>
            <p>ESC: MENU</p>
            <p>F1: UNDO</p>
            <p>F5: REBOOT</p>
          </div>
        </div>
      ) : (
        <footer className="text-center py-4 border-t-2 border-current/15 opacity-70 p-2 text-[8px] font-mono flex items-center justify-center gap-2">
          <span>BOARD STATE: LOGGED</span>
          <span>|</span>
          <span>ANTIGRAVITY SYSTEMS</span>
          <span>|</span>
          <span>LM STUDIO CORRESPONDENCE: COMPLETE</span>
        </footer>
      )}
    </div>
  );
}
