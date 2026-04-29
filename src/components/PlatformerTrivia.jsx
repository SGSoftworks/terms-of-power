import { useEffect, useRef } from 'react';
import { User, Shield, Skull, TerminalSquare, ArrowLeft, ArrowRight, ArrowUp } from 'lucide-react';
import { playSound } from '../lib/audioEngine';

const PlatformerTrivia = ({ pregunta, opciones, onResponder, avanceStr }) => {
  const containerRef = useRef(null);
  const playerRef = useRef(null);
  const powerupRef = useRef(null);
  
  const width = 800;
  const height = 400;
  const GRAVITY = 0.5;
  const JUMP_FORCE = -11;
  const MAX_FALL_SPEED = 12;
  const SPEED = 6;
  const PLAYER_SIZE = 40;
  const FLOOR_Y = 320; 

  const state = useRef({
    x: 380,
    y: 100,
    vx: 0,
    vy: 0,
    isJumping: false,
    keys: { left: false, right: false, up: false },
    blocks: [],
    powerup: { active: false, x: 0, y: 0, type: 'good' }, 
    active: true, 
    waitingForNextQuestion: false
  });

  useEffect(() => {
    state.current.active = true;
    state.current.waitingForNextQuestion = false;
    state.current.x = 380;
    state.current.y = FLOOR_Y - PLAYER_SIZE;
    state.current.vx = 0;
    state.current.vy = 0;
    
    const blocksCount = opciones.length;
    const blockWidth = 120;
    const blockHeight = 60;
    const spacing = (width - (blocksCount * blockWidth)) / (blocksCount + 1);
    
    let currentX = spacing;
    state.current.blocks = opciones.map((opc, i) => {
      const b = { x: currentX, y: 120, w: blockWidth, h: blockHeight, index: i, id: ['A','B','C','D'][i] };
      currentX += blockWidth + spacing;
      return b;
    });

    if (Math.random() < 0.4) {
      const type = Math.random() > 0.5 ? 'good' : 'bad';
      let pX = Math.random() * (width - 100) + 50; 
      state.current.powerup = { active: true, x: pX, y: FLOOR_Y - 30, type };
      if (powerupRef.current) {
        powerupRef.current.style.display = 'flex';
        powerupRef.current.style.left = `${pX}px`;
        powerupRef.current.style.top = `${FLOOR_Y - 30}px`;
      }
    } else {
      state.current.powerup.active = false;
      if (powerupRef.current) powerupRef.current.style.display = 'none';
    }

    if (playerRef.current) {
        playerRef.current.style.transform = `translate(${state.current.x}px, ${state.current.y}px)`;
    }

  }, [pregunta, opciones]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (!state.current.active) return;
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') state.current.keys.left = true;
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') state.current.keys.right = true;
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W' || e.key === ' ') {
        state.current.keys.up = true;
        if (e.key === ' ' || e.key === 'ArrowUp') e.preventDefault(); 
      }
    };
    const handleKeyUp = (e) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') state.current.keys.left = false;
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') state.current.keys.right = false;
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W' || e.key === ' ') state.current.keys.up = false;
    };
    window.addEventListener('keydown', handleKeyDown, { passive: false });
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  useEffect(() => {
    let animationFrameId;
    const gameLoop = () => {
      const s = state.current;
      if (!s.active) return;

      if (s.keys.left) s.vx = -SPEED;
      else if (s.keys.right) s.vx = SPEED;
      else s.vx = 0;

      if (s.keys.up && !s.isJumping) {
        s.vy = JUMP_FORCE;
        s.isJumping = true;
        playSound('jump');
      }

      s.vy += GRAVITY;
      if (s.vy > MAX_FALL_SPEED) s.vy = MAX_FALL_SPEED;

      s.x += s.vx;
      s.y += s.vy;

      if (s.x < 0) s.x = 0;
      if (s.x > width - PLAYER_SIZE) s.x = width - PLAYER_SIZE;

      if (s.y >= FLOOR_Y - PLAYER_SIZE) {
        s.y = FLOOR_Y - PLAYER_SIZE;
        s.vy = 0;
        s.isJumping = false;
      }

      for (const b of s.blocks) {
        if (
          s.x < b.x + b.w &&
          s.x + PLAYER_SIZE > b.x &&
          s.y < b.y + b.h &&
          s.y + PLAYER_SIZE > b.y
        ) {
          if (s.vy < 0 && s.y - s.vy >= b.y + b.h && !s.waitingForNextQuestion) {
            s.vy = GRAVITY; 
            s.y = b.y + b.h; 
            s.waitingForNextQuestion = true; 
            
            playSound('hit');
            onResponder(b.index === pregunta.correcta, null);
            break;
          }
        }
      }

      if (s.powerup.active) {
        const p = s.powerup;
        const PU_SIZE = 30;
        if (
          s.x < p.x + PU_SIZE &&
          s.x + PLAYER_SIZE > p.x &&
          s.y < p.y + PU_SIZE &&
          s.y + PLAYER_SIZE > p.y
        ) {
          s.powerup.active = false;
          playSound(p.type === 'good' ? 'good' : 'bad');
          onResponder(false, p.type);
          if (powerupRef.current) powerupRef.current.style.display = 'none';
        }
      }

      if (playerRef.current) {
        playerRef.current.style.transform = `translate(${s.x}px, ${s.y}px)`;
      }

      animationFrameId = requestAnimationFrame(gameLoop);
    };

    animationFrameId = requestAnimationFrame(gameLoop);
    return () => cancelAnimationFrame(animationFrameId);
  }, [pregunta, onResponder]); 

  // Handlers para botones táctiles
  const btnDown = (key) => { state.current.keys[key] = true; };
  const btnUp = (key) => { state.current.keys[key] = false; };

  return (
    <div className="flex flex-col items-center mx-auto w-full max-w-full animate-in zoom-in slide-in-from-bottom-8 duration-500 overflow-x-auto select-none rounded-xl shadow-2xl relative">
      <div className="min-w-[800px] w-[800px]">
        
        <div className="relative w-full h-[400px] bg-[#0d1620] border-t-4 border-x-4 border-[#30363d] rounded-t-xl overflow-hidden shadow-inner">
          <div className="absolute inset-0 opacity-20 pointer-events-none" 
               style={{ 
                 backgroundImage: 'linear-gradient(#30363d 2px, transparent 2px), linear-gradient(90deg, #30363d 2px, transparent 2px)', 
                 backgroundSize: '40px 40px',
                 perspective: '1000px',
                 transform: 'rotateX(60deg) scale(2.5) translateY(-50px)'
               }}>
          </div>

          <div className="absolute top-4 left-4 right-4 flex justify-between text-xs font-mono text-cyan-500 z-10 bg-black/80 border border-cyan-500/30 px-4 py-2 rounded shadow-md">
            <span className="uppercase tracking-widest text-[#4f46e5] font-black">ZONE: {pregunta.bloque}</span>
            <span className="font-bold">{avanceStr}</span>
          </div>

          {state.current.blocks.map((b, i) => (
            <div 
              key={`block-${i}`}
              className="absolute bg-gradient-to-b from-[#1c2128] to-[#0d1117] border-b-4 border-2 border-[#1f2937] border-b-cyan-600 rounded-md shadow-lg flex flex-col items-center justify-center z-20 group"
              style={{ left: b.x, top: b.y, width: b.w, height: b.h }}
            >
              <div className="absolute -bottom-2 w-full h-1 bg-cyan-500/0 transition-all"></div>
              <TerminalSquare size={20} className="text-gray-600 mb-1" />
              <span className="text-cyan-400 font-black font-mono text-sm tracking-widest">OPCIÓN {b.id}</span>
            </div>
          ))}

          <div 
            ref={playerRef}
            className="absolute w-[40px] h-[40px] bg-[#4f46e5] rounded shadow-[0_0_15px_#4f46e5] border-2 border-indigo-300 flex flex-col items-center justify-center text-white z-30"
          >
            <User size={24} className="animate-pulse" />
          </div>

          <div 
            ref={powerupRef}
            className="absolute w-[30px] h-[30px] flex items-center justify-center z-20 animate-bounce"
            style={{ 
              display: state.current.powerup.active ? 'flex' : 'none',
              left: state.current.powerup.x,
              top: state.current.powerup.y
            }}
          >
            {state.current.powerup.type === 'good' ? (
              <Shield size={28} className="text-green-400 drop-shadow-md" />
            ) : (
              <Skull size={28} className="text-red-500 drop-shadow-md" />
            )}
          </div>

          <div 
            className="absolute left-0 w-full h-[80px] bg-[#161b22] border-t-4 border-t-cyan-900/40 z-10 flex items-center justify-center opacity-90 shadow-[inset_0_10px_20px_rgba(0,0,0,0.5)]" 
            style={{ top: FLOOR_Y }}
          >
            <p className="text-[10px] uppercase font-mono text-gray-600 tracking-widest opacity-50">Base de Datos / Pista de Enrutamiento Físico</p>
          </div>
        </div>

        <div className="w-full bg-[#010409] border-x-4 border-b-4 border-[#30363d] rounded-b-xl p-6 shadow-2xl relative">
          <p className="text-gray-200 text-lg md:text-xl font-bold font-mono leading-relaxed border-l-4 border-[#4f46e5] pl-4 mb-6">
            <span className="text-cyan-500 mr-2">{"> "}</span>
            {pregunta.pregunta}
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {opciones.map((opc, i) => (
              <div key={`txt-${i}`} className="text-gray-300 font-mono text-xs md:text-sm bg-[#0d1117] p-3 rounded border border-[#1f2937] shadow-inner flex items-center">
                <span className="text-cyan-500 font-black mr-3 bg-[#161b22] px-2 py-1 rounded border border-[#30363d]">{['A','B','C','D'][i]}</span>
                {opc}
              </div>
            ))}
          </div>

          <p className="text-gray-600 hidden md:block font-mono text-[10px] mt-6 uppercase text-center tracking-widest bg-black/30 w-fit mx-auto px-4 py-1 rounded-full border border-gray-800">
            CONTROLES: [W/A/S/D o Flechas] Moverse &nbsp;&bull;&nbsp; [Espacio] Saltar y golpear bloque desde abajo
          </p>
        </div>
      </div>

      {/* Controles Táctiles Flotantes solo en pantallas menores */}
      <div className="md:hidden sticky left-0 right-0 bottom-4 w-full px-4 mt-4 flex justify-between z-50 pointer-events-none">
         <div className="flex gap-2 pointer-events-auto">
            <button 
               onPointerDown={(e) => { e.preventDefault(); btnDown('left'); }} 
               onPointerUp={(e) => { e.preventDefault(); btnUp('left'); }} 
               onPointerLeave={() => btnUp('left')}
               className="bg-black/60 border border-[#30363d] backdrop-blur text-white p-4 rounded shadow-lg active:bg-cyan-900 active:scale-95 transition-all outline-none touch-none"
            >
               <ArrowLeft size={28} />
            </button>
            <button 
               onPointerDown={(e) => { e.preventDefault(); btnDown('right'); }} 
               onPointerUp={(e) => { e.preventDefault(); btnUp('right'); }} 
               onPointerLeave={() => btnUp('right')}
               className="bg-black/60 border border-[#30363d] backdrop-blur text-white p-4 rounded shadow-lg active:bg-cyan-900 active:scale-95 transition-all outline-none touch-none"
            >
               <ArrowRight size={28} />
            </button>
         </div>
         <div className="pointer-events-auto">
            <button 
               onPointerDown={(e) => { e.preventDefault(); btnDown('up'); }} 
               onPointerUp={(e) => { e.preventDefault(); btnUp('up'); }} 
               onPointerLeave={() => btnUp('up')}
               className="bg-[#4f46e5]/80 border border-indigo-400 backdrop-blur text-white p-4 w-20 flex justify-center rounded-full shadow-[0_0_15px_#4f46e5] active:bg-[#3f38c2] active:scale-95 transition-all outline-none touch-none"
            >
               <ArrowUp size={28} />
            </button>
         </div>
      </div>
    </div>
  );
};

export default PlatformerTrivia;
