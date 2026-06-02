import React, { useEffect, useRef, useState } from 'react';

export default function AirportRace({ onGameComplete, isComplete }) {
  const canvasRef = useRef(null);
  const [timeLeft, setTimeLeft] = useState(40); 
  const [distance, setDistance] = useState(2000); 
  const [speed, setSpeed] = useState(60); 
  const [isGameOver, setIsGameOver] = useState(false);
  const [crashTimer, setCrashTimer] = useState(0);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [gameStarted, setGameStarted] = useState(false);

  // Jump States
  const [isJumping, setIsJumping] = useState(false);

  const keysPressed = useRef({});
  const loopRef = useRef(null);
  const obstaclesRef = useRef([]);
  
  // Custom Sprite Reference
  const bikeImageRef = useRef(null);

  // Pre-load your custom image asset on component mount
  useEffect(() => {
    const img = new Image();
    img.src = '/bike-sprite.png'; // Pulls directly from public/bike-sprite.png
    img.onload = () => {
      console.log("🎨 Custom bike sprite loaded successfully!");
    };
    bikeImageRef.current = img;
  }, []);

  useEffect(() => {
    if (isComplete || !gameStarted) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');

    const handleKeyDown = (e) => { 
      keysPressed.current[e.code] = true; 
    };
    const handleKeyUp = (e) => { 
      keysPressed.current[e.code] = false; 
    };
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    let localTimeLeft = 40;
    let localDistance = 1500;
    let localCrashTimer = 0;
    
    const groundY = 135; 
    let bikeY = groundY;
    let bikeJumpVelocity = 0;
    let localIsJumping = false;
    const gravity = 0.5;

    let frame = 0;
    let roadScrollX = 0;

    const updateGame = () => {
      frame++;

      // 1. Core Clock Countdown
      if (frame % 60 === 0 && !isGameOver) {
        localTimeLeft--;
        setTimeLeft(localTimeLeft);
        if (localTimeLeft <= 0) {
          setIsGameOver(true);
        }
      }

      // 2. Handle Jump Trigger
      if (!isGameOver && localCrashTimer === 0) {
        const wantToJump = keysPressed.current['Space'] || keysPressed.current['ArrowUp'] || keysPressed.current['KeyW'];
        if (wantToJump && !localIsJumping) {
          localIsJumping = true;
          setIsJumping(true);
          bikeJumpVelocity = -8.5; 
        }
      }

      if (localIsJumping) {
        bikeY += bikeJumpVelocity;
        bikeJumpVelocity += gravity;

        if (bikeY >= groundY) {
          bikeY = groundY;
          localIsJumping = false;
          setIsJumping(false);
        }
      }

      // 3. Handle Crash Recovery States
      if (localCrashTimer > 0) {
        localCrashTimer--;
        setCrashTimer(localCrashTimer);
        setSpeed(0);
      } else if (!isGameOver) {
        setSpeed(60); 
        
        localDistance -= 1.5; 
        if (localDistance <= 0) {
          localDistance = 0;
          setIsGameOver(true);
          cancelAnimationFrame(loopRef.current);
          onGameComplete(); 
          return;
        }
        setDistance(Math.round(localDistance));
      }

      if (localCrashTimer === 0 && !isGameOver) {
        roadScrollX -= 4;
        if (roadScrollX <= -40) roadScrollX = 0;
      }

      // 4. Spawn Oncoming Obstacles
      if (frame % 80 === 0 && !isGameOver && localCrashTimer === 0) {
        if (Math.random() > 0.3) {
          obstaclesRef.current.push({
            id: Math.random(),
            x: canvas.width + 20,
            y: groundY - 14, 
            width: 24,
            height: 16,
            speed: 4 + Math.random() * 2 
          });
        }
      }

      for (let i = obstaclesRef.current.length - 1; i >= 0; i--) {
        let obs = obstaclesRef.current[i];
        
        if (localCrashTimer === 0 && !isGameOver) {
          obs.x -= obs.speed;
        }

        const bikeX = 45; 
        const bikeWidth = 28; 
        const bikeHeight = 26; 

        if (
          obs.x < bikeX + bikeWidth &&
          obs.x + obs.width > bikeX &&
          obs.y < bikeY + bikeHeight &&
          obs.y + obs.height > bikeY &&
          localCrashTimer === 0
        ) {
          localCrashTimer = 50; 
          obstaclesRef.current.splice(i, 1);
          continue;
        }

        if (obs.x < -40) {
          obstaclesRef.current.splice(i, 1);
        }
      }

      // 5. GRAPHICS RENDERING PASS
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);
      ctx.imageSmoothingEnabled = false;

      // --- DAYTIME SKY GRADIENT REPLACEMENT ---
      ctx.fillStyle = '#38bdf8'; 
      ctx.fillRect(0, 0, w, groundY);

      // --- THE SUN ---
      ctx.fillStyle = '#fef08a'; 
      ctx.beginPath(); 
      ctx.arc(w - 60, 30, 16, 0, Math.PI * 2); 
      ctx.fill();

      // --- DAYTIME SKYLINE MOUNTAINS ---
      ctx.fillStyle = '#16a34a'; 
      ctx.beginPath();
      ctx.moveTo(0, groundY);
      ctx.lineTo(w * 0.25, groundY - 20);
      ctx.lineTo(w * 0.5, groundY - 5);
      ctx.lineTo(w * 0.75, groundY - 28);
      ctx.lineTo(w, groundY);
      ctx.fill();

      // --- DAYTIME ASPHALT HIGHWAY ROAD ---
      ctx.fillStyle = '#57534e'; 
      ctx.fillRect(0, groundY, w, h - groundY);

      // White Dashed Highway Road Lane Markings
      ctx.fillStyle = '#f8fafc';
      for (let x = roadScrollX; x < w + 40; x += 30) {
        ctx.fillRect(x, groundY + 14, 14, 3);
      }

      // DRAW ONCOMING OBSTACLE TRAFFIC CARS
      obstaclesRef.current.forEach(obs => {
        ctx.save();
        ctx.fillStyle = '#be123c'; 
        ctx.fillRect(obs.x, obs.y, obs.width, obs.height);
        ctx.fillStyle = '#94a3b8';
        ctx.fillRect(obs.x + 2, obs.y + 2, obs.width - 10, obs.height / 2 - 2);
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(obs.x, obs.y + 4, 2, 3);
        ctx.fillStyle = '#000000';
        ctx.fillRect(obs.x + 3, obs.y + obs.height - 2, 5, 3);
        ctx.fillRect(obs.x + obs.width - 8, obs.y + obs.height - 2, 5, 3);
        ctx.restore();
      });

      // DRAW PLAYER MOTORBIKE
      const playerX = 45;

      ctx.save();
      if (localCrashTimer > 0) {
        ctx.translate((Math.random() - 0.5) * 6, (Math.random() - 0.5) * 6);
      }

      // 1. Render Floating Bike Shadow on Pavement Plane
      const shadowAlpha = Math.max(0.08, 0.35 - ((groundY - bikeY) * 0.02));
      ctx.fillStyle = `rgba(0,0,0, ${shadowAlpha})`;
      ctx.fillRect(playerX + 2, groundY + 12, 26, 4);

      // 2. Safe Image Render Verification Guard
      const isImgLoaded = bikeImageRef.current && 
                          bikeImageRef.current.complete && 
                          bikeImageRef.current.naturalWidth !== 0;

      if (isImgLoaded) {
        ctx.drawImage(bikeImageRef.current, playerX - 14, bikeY - 50, 56, 52);
      } else {
        // Safe placeholder fallback
        ctx.fillStyle = localCrashTimer > 0 ? '#ef4444' : '#2563eb'; 
        ctx.fillRect(playerX, bikeY - 12, 26, 12); 
        ctx.fillStyle = '#0f172a';
        ctx.beginPath(); ctx.arc(playerX + 5, bikeY, 4, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(playerX + 21, bikeY, 4, 0, Math.PI * 2); ctx.fill();
      }

      ctx.restore();

      if (!isGameOver) {
        loopRef.current = requestAnimationFrame(updateGame);
      }
    };

    loopRef.current = requestAnimationFrame(updateGame);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      cancelAnimationFrame(loopRef.current);
    };
  }, [isComplete, isGameOver, gameStarted]); // 👈 ADD gameStarted HERE

  return (
    <div className="bg-stone-800/70 backdrop-blur-md p-6 rounded-2xl border border-stone-700/40 shadow-xl text-center space-y-4 max-w-xl mx-auto">
      
      {/* 1. HERO PREVIEW INTRO BOX WITH INTERACTIVE LIGHTBOX */}
      {!isComplete && (
        <div className="bg-stone-950/90 border-2 border-stone-800 rounded-xl p-4 flex flex-col items-center justify-center space-y-2 shadow-inner animate-fade-in">
          <span className="text-[10px] font-mono tracking-widest text-amber-500 uppercase font-bold">
            🏍️ Vehicle Selection: Activa
          </span>
          
          {/* Clickable Framed Sprite Box */}
          <button 
            onClick={() => setIsPreviewOpen(true)}
            className="bg-stone-900/50 border border-stone-800 h-16 w-16 rounded-xl flex items-center justify-center p-2 shadow-md hover:border-amber-500/50 hover:scale-105 active:scale-95 transition-all group relative cursor-zoom-in"
            title="Click to expand sprite"
          >
            <img 
              src="/bike-sprite.png" 
              alt="Active Player Sprite Preview" 
              className="w-12 h-12 object-contain pixelated drop-shadow-[0_4px_6px_rgba(37,99,235,0.4)]"
              onError={(e) => { e.target.style.display = 'none'; }}
            />
            <span className="absolute bottom-0.5 right-1 text-[8px] text-stone-500 group-hover:text-amber-400 font-mono transition-colors">🔎</span>
          </button>
          
          <p className="text-[11px] font-mono text-stone-400 italic max-w-xs">
          </p>

          {/* LIGHTBOX MODAL VIEWPORT OVERLAY */}
          {isPreviewOpen && (
            <div 
              onClick={(e) => { e.stopPropagation(); setIsPreviewOpen(false); }} 
              className="fixed inset-0 z-50 bg-stone-950/90 backdrop-blur-md flex flex-col items-center justify-center p-4 cursor-zoom-out"
            >
              <div 
                onClick={(e) => e.stopPropagation()} 
                className="relative max-w-sm w-full bg-stone-900 p-6 rounded-2xl border border-stone-800 shadow-2xl flex flex-col items-center space-y-4 animate-fade-in"
              >
                <button 
                  onClick={() => setIsPreviewOpen(false)} 
                  className="absolute -top-12 right-0 bg-stone-800 text-stone-300 h-9 w-9 rounded-full flex items-center justify-center text-sm font-bold border border-stone-700 hover:bg-stone-700 transition-colors"
                >
                  ✕
                </button>
                
                <div className="bg-stone-950 p-4 rounded-xl border border-stone-800 w-full flex items-center justify-center shadow-inner">
                  <img 
                    src="/bike-sprite.png" 
                    alt="Expanded Pixel Sprite" 
                    className="w-48 h-48 object-contain pixelated drop-shadow-[0_10px_15px_rgba(37,99,235,0.5)]" 
                  />
                </div>
                
                <span className="text-[10px] font-mono text-stone-500 uppercase tracking-widest">
                  Teesra Kaala — 8-Bit Matrix Model
                </span>
              </div>
            </div>
          )}
        </div>
      )}
      
      {/* 2. STATS SCOREBOARD HUD */}
      <div className="grid grid-cols-3 gap-2 max-w-md mx-auto bg-black text-amber-500 font-mono py-2 px-4 rounded-md border-2 border-stone-700 text-xs uppercase tracking-wider text-center shadow-md">
        <div className="border-r border-stone-800">
          <span className="text-stone-500 text-[9px] block">GATE CLOSES</span>
          {timeLeft}s
        </div>
        <div className="border-r border-stone-800">
          <span className="text-stone-500 text-[9px] block">SPEED</span>
          {speed} MPH
        </div>
        <div>
          <span className="text-stone-500 text-[9px] block">TRANSIT</span>
          {distance}m
        </div>
      </div>

      {/* 3. VIEWPORT CANVAS SHELL */}
      <div className="bg-stone-950 p-1 rounded-lg border-4 border-stone-950 inline-block shadow-2xl overflow-hidden relative">
        <canvas ref={canvasRef} width={320} height={160} className="w-full max-w-[480px] h-[240px] rounded bg-stone-950" />
        
        {/* 👇 NEW: START GAME INTERACTIVE BUTTON OVERLAY */}
        {!gameStarted && !isComplete && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 backdrop-blur-sm space-y-3 p-4">
            <span className="text-2xl animate-bounce">🏁</span>
            <button 
              onClick={() => setGameStarted(true)}
              className="bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-stone-950 font-mono font-bold text-xs py-2.5 px-6 rounded-xl uppercase tracking-wider shadow-lg active:scale-95 transition-all"
            >
              Start Race 🏍️💨
            </button>
            <p className="text-[9px] font-mono text-stone-500 max-w-[200px]">
            </p>
          </div>
        )}

        {/* Crash Shield Overlay */}
        {crashTimer > 0 && (
          <div className="absolute inset-0 flex items-center justify-center bg-rose-950/50 font-mono text-rose-400 text-xs font-bold tracking-widest uppercase animate-pulse">
            💥 WIPEOUT! RETRYING JUMP...
          </div>
        )}  

        {/* Timeout Shield Overlay */}
        {timeLeft <= 0 && distance > 0 && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/95 font-mono space-y-3 p-4">
            <span className="text-3xl animate-spin">🏁⏳</span>
            <p className="text-red-500 text-xs font-bold tracking-widest uppercase">Airport Gates Closed!</p>
            <p className="text-stone-400 text-[9px] max-w-xs leading-relaxed">The flight left without you. Reload the web system module window tab to attempt the transit again!</p>
          </div>
        )}
      </div>

      {/* 4. ACTIONS FOOTER */}
      {!isComplete && timeLeft > 0 && (
        <p className="text-[10px] text-stone-400 font-mono tracking-wider animate-pulse uppercase">
          🏍️ PRESS [SPACEBAR], [UP ARROW], OR [W] TO JUMP OVER ONCOMING TRAFFIC VEHICLES!
        </p>
      )}
    </div>
  );
}