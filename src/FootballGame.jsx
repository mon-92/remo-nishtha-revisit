import React, { useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';

// Local testing endpoint. Swap with your live hosted URL later!
const socket = io('https://remo-nishtha-revisit.onrender.com');

export default function FootballGame({ onGameWon, isComplete }) {
  const canvasRef = useRef(null);
  
  // Lobby connection states
  const [roomCode, setRoomCode] = useState('');
  const [hasJoined, setHasJoined] = useState(false);
  const [role, setRole] = useState(''); 
  const [isPeerConnected, setIsPeerConnected] = useState(false);

  // Scoreboard/Match termination hooks
  const [timeLeft, setTimeLeft] = useState(15);
  const [score, setScore] = useState({ mon: 0, re: 0 });
  const [gameOverReason, setGameOverReason] = useState("");

  const keysPressed = useRef({});
  const loopRef = useRef(null);

  // Master Reference Synchronization Matrix 
  const gameStateRef = useRef({
    monX: 50,
    monY: 80,
    reX: 290,
    reY: 80,
    ballX: 170,
    ballY: 80,
    ballVx: 0,
    ballVy: 0,
    score: { mon: 0, re: 0 },
    timeLeft: 15,
    gameOverReason: ""
  });

  const handleJoin = (chosenRole) => {
    if (!roomCode.trim()) return;
    setRole(chosenRole);
    socket.emit('join_room', { roomCode: roomCode.trim().toUpperCase(), role: chosenRole });
    setHasJoined(true);
  };

  useEffect(() => {
    socket.on('room_ready', () => {
      setIsPeerConnected(true);
    });

    socket.on('sync_game_state', (incomingState) => {
      gameStateRef.current = incomingState;
      setTimeLeft(incomingState.timeLeft);
      setScore(incomingState.score);
      
      if (incomingState.gameOverReason) {
        setGameOverReason(incomingState.gameOverReason);
        cancelAnimationFrame(loopRef.current);
        onGameWon();
      }
    });

    return () => {
      socket.off('room_ready');
      socket.off('sync_game_state');
    };
  }, [onGameWon]);

  useEffect(() => {
    if (!hasJoined || !isPeerConnected || isComplete) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');

    const handleKeyDown = (e) => { keysPressed.current[e.code] = true; };
    const handleKeyUp = (e) => { keysPressed.current[e.code] = false; };
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    const w = canvas.width;
    const h = canvas.height;

    // Establish local 1v1 starting coordinate objects
    let mon = { x: 50, y: h / 2, radius: 8, speed: 2.5 };
    let re = { x: w - 50, y: h / 2, radius: 8, speed: 2.5 };
    let ball = { x: w / 2, y: h / 2, vx: 0, vy: 0, radius: 5, friction: 0.96 };

    let localTimeLeft = 15;
    let frame = 0;

    const updateLoop = () => {
      frame++;

      // ==========================================
      // STRATEGY: MON RUNS THE MASTER ENGINE
      // ==========================================
      if (role === 'mon') {
        // Ticks down game clock
        // if (frame % 60 === 0) {
        //   localTimeLeft--;
        //   gameStateRef.current.timeLeft = localTimeLeft;

        //   if (localTimeLeft <= 0) {
        //     // Time Out: Evaluate current score to crown a winner
        //     if (gameStateRef.current.score.mon > gameStateRef.current.score.re) {
        //       gameStateRef.current.gameOverReason = "mon_wins";
        //     } else if (gameStateRef.current.score.re > gameStateRef.current.score.mon) {
        //       gameStateRef.current.gameOverReason = "re_wins";
        //     } else {
        //       gameStateRef.current.gameOverReason = "draw";
        //     }
        //     socket.emit('update_game', { roomCode, state: gameStateRef.current });
        //     setGameOverReason(gameStateRef.current.gameOverReason);
        //     onGameWon();
        //     return;
        //   }
        // }

        // Process Mon's keyboard movement vectors locally
        if (keysPressed.current['ArrowUp'] || keysPressed.current['KeyW']) mon.y -= mon.speed;
        if (keysPressed.current['ArrowDown'] || keysPressed.current['KeyS']) mon.y += mon.speed;
        if (keysPressed.current['ArrowLeft'] || keysPressed.current['KeyA']) mon.x -= mon.speed;
        if (keysPressed.current['ArrowRight'] || keysPressed.current['KeyD']) mon.x += mon.speed;

        // Clamp Mon to the pitch boundaries
        mon.x = Math.max(mon.radius + 6, Math.min(w - mon.radius - 6, mon.x)); // full pitch movement
        mon.y = Math.max(mon.radius + 6, Math.min(h - mon.radius - 6, mon.y));

        // Sync Re's positions directly out of the incoming socket logs
        re.x = gameStateRef.current.reX;
        re.y = gameStateRef.current.reY;

        // Update Master Ball movement physics vectors
        ball.x += ball.vx;
        ball.y += ball.vy;
        ball.vx *= ball.friction;
        ball.vy *= ball.friction;

        // Wall collisions
        if (ball.y - ball.radius <= 6 || ball.y + ball.radius >= h - 6) {
          ball.vy = -ball.vy;
        }

        // Goal check boundaries on BOTH ends (Narrow goals: y between 55 and 95)
        if (ball.x - ball.radius <= 6) {
          if (ball.y >= 55 && ball.y <= 95) {
            // RE SCORES in Mon's net!
            gameStateRef.current.score.re += 1;
            gameStateRef.current.gameOverReason = "re_wins";
            socket.emit('update_game', { roomCode, state: gameStateRef.current });
            setGameOverReason("re_wins");
            onGameWon();
            return;
          }
          ball.vx = -ball.vx;
          ball.x = ball.radius + 6;
        }

        if (ball.x + ball.radius >= w - 6) {
          if (ball.y >= 55 && ball.y <= 95) {
            // MON SCORES in Re's net!
            gameStateRef.current.score.mon += 1;
            gameStateRef.current.gameOverReason = "mon_wins";
            socket.emit('update_game', { roomCode, state: gameStateRef.current });
            setGameOverReason("mon_wins");
            onGameWon();
            return;
          }
          ball.vx = -ball.vx;
          ball.x = w - ball.radius - 6;
        }

        // 1v1 Kick interaction calculation blocks
        [mon, re].forEach(p => {
          const dx = ball.x - p.x;
          const dy = ball.y - p.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < p.radius + ball.radius) {
            const angle = Math.atan2(dy, dx);
            ball.vx = Math.cos(angle) * 4.5;
            ball.vy = Math.sin(angle) * 4.5;
          }
        });

        // Set authoritative positions to broadcast to Re
        gameStateRef.current.monX = mon.x;
        gameStateRef.current.monY = mon.y;
        gameStateRef.current.ballX = ball.x;
        gameStateRef.current.ballY = ball.y;

        socket.emit('update_game', { roomCode, state: gameStateRef.current });
      }

      // ==========================================
      // STRATEGY: RE STREAMS MOVEMENT DATA
      // ==========================================
      if (role === 're') {
        // Inherit Mon and ball locations from master snapshot
        mon.x = gameStateRef.current.monX;
        mon.y = gameStateRef.current.monY;
        ball.x = gameStateRef.current.ballX;
        ball.y = gameStateRef.current.ballY;

        // Process Re's local keyboard controls
        if (keysPressed.current['ArrowUp'] || keysPressed.current['KeyW']) re.y -= re.speed;
        if (keysPressed.current['ArrowDown'] || keysPressed.current['KeyS']) re.y += re.speed;
        if (keysPressed.current['ArrowLeft'] || keysPressed.current['KeyA']) re.x -= re.speed;
        if (keysPressed.current['ArrowRight'] || keysPressed.current['KeyD']) re.x += re.speed;

        // Clamp Re inside the right half of the pitch fields
        re.x = Math.max(re.radius + 6, Math.min(w - re.radius - 6, re.x)); // Full pitch freedom
        re.y = Math.max(re.radius + 6, Math.min(h - re.radius - 6, re.y));

        gameStateRef.current.reX = re.x;
        gameStateRef.current.reY = re.y;

        socket.emit('update_game', { roomCode, state: gameStateRef.current });
      }

      // ==========================================
      // RENDERING THE PITCH FIELD
      // ==========================================
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = '#166534'; ctx.fillRect(0, 0, w, h);

      // Boundary Chalk Markings
      ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = 2;
      ctx.strokeRect(6, 6, w - 12, h - 12);
      ctx.beginPath(); ctx.moveTo(w / 2, 6); ctx.lineTo(w / 2, h - 6); ctx.stroke();
      ctx.beginPath(); ctx.arc(w / 2, h / 2, 25, 0, Math.PI * 2); ctx.stroke();

      // Left and Right goal boxes (y: 55 to 95)
      ctx.fillStyle = '#1c1917';
      ctx.fillRect(0, 55, 6, 40); // Mon's Net
      ctx.fillRect(w - 6, 55, 6, 40); // Re's Net

      // Draw Mon Node Player 1 (Blue)
      ctx.fillStyle = '#3b82f6';
      ctx.fillRect(mon.x - 6, mon.y - 6, 12, 12);
      ctx.fillStyle = '#ffffff'; ctx.font = 'bold 8px monospace';
      ctx.fillText("MON", mon.x - 7, mon.y - 9);

      // Draw Re Node Player 2 (Yellow)
      ctx.fillStyle = '#eab308';
      ctx.fillRect(re.x - 6, re.y - 6, 12, 12);
      ctx.fillStyle = '#ffffff'; ctx.font = 'bold 8px monospace';
      ctx.fillText("RE", re.x - 4, re.y - 9);

      // Draw Ball
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(ball.x - 3, ball.y - 3, 6, 6);

      loopRef.current = requestAnimationFrame(updateLoop);
    };

    loopRef.current = requestAnimationFrame(updateLoop);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      cancelAnimationFrame(loopRef.current);
    };
  }, [hasJoined, isPeerConnected, isComplete, role, roomCode]);

  // --- LOBBY CODE GATES ---
  if (!hasJoined) {
    return (
      <div className="p-6 bg-stone-800/80 backdrop-blur-md rounded-2xl border border-stone-700/40 text-center space-y-4 max-w-sm mx-auto shadow-2xl">
        <h3 className="text-amber-400 font-serif font-medium text-sm tracking-wide">🔒 Enter Nishtha Real-Time 1v1 Sync</h3>
        <input 
          type="text" 
          maxLength={6}
          placeholder="ENTER PASSCODE" 
          value={roomCode} 
          onChange={e => setRoomCode(e.target.value.toUpperCase())}
          className="w-full bg-stone-950 border-2 border-stone-800 rounded-xl px-4 py-2 text-center font-mono text-sm text-stone-200 uppercase tracking-widest focus:outline-none focus:border-amber-500 transition-colors"
        />
        <div className="grid grid-cols-2 gap-2">
          <button onClick={() => handleJoin('mon')} className="bg-blue-600 hover:bg-blue-500 text-white font-mono font-bold text-[11px] py-2 rounded-xl transition-all active:scale-95">JOIN AS MON</button>
          <button onClick={() => handleJoin('re')} className="bg-amber-500 hover:bg-amber-400 text-stone-950 font-mono font-bold text-[11px] py-2 rounded-xl transition-all active:scale-95">JOIN AS RE</button>
        </div>
        <p className="text-[9px] text-stone-500 italic font-mono leading-relaxed pt-1">
          Call your partner! Share the exact same room code to unlock the peer-to-peer 1v1 pitch layout.
        </p>
      </div>
    );
  }

  if (!isPeerConnected && !isComplete) {
    return (
      <div className="p-8 bg-stone-800/80 backdrop-blur-md rounded-2xl border border-stone-700/40 text-center max-w-sm mx-auto shadow-xl space-y-3">
        <div className="w-6 h-6 border-2 border-amber-500 border-t-transparent rounded-full animate-spin mx-auto" />
        <h4 className="text-stone-200 text-xs font-mono uppercase tracking-widest font-semibold">Connecting Across Timelines...</h4>
        <p className="text-[10px] text-stone-400 leading-relaxed font-mono">
          Secure Tunnel Room <span className="text-amber-500 font-bold">{roomCode}</span> open. Awaiting peer terminal join node to align pitch canvas...
        </p>
      </div>
    );
  }

  return (
    <div className="bg-stone-800/70 backdrop-blur-md p-6 rounded-2xl border border-stone-700/40 shadow-xl text-center space-y-4">
      
      {/* 1v1 Dynamic Live Scoreboard HUD */}
      <div className="grid grid-cols-3 gap-2 max-w-md mx-auto bg-black text-amber-500 font-mono py-2 px-4 rounded-md border-2 border-stone-700 text-xs uppercase tracking-wider text-center shadow-md">
        <div className="border-r border-stone-800 text-blue-400 font-bold">MON: {score.mon}</div>
        <div className="border-r border-stone-800 text-yellow-500 font-bold">Golden Goal</div>
        <div className="text-amber-400 font-bold">RE: {score.re}</div>
      </div>

      <div className="bg-stone-950 p-1 rounded-lg border-4 border-stone-950 inline-block shadow-2xl overflow-hidden">
        <canvas ref={canvasRef} width={340} height={160} className="w-full max-w-[480px] h-[220px] rounded bg-emerald-900" />
      </div>

      {isComplete && (
        <div className="space-y-4 text-left max-w-md mx-auto animate-fade-in pt-2">
          {gameOverReason === "re_wins" && (
            <div className="bg-emerald-950/40 border-2 border-emerald-500 text-emerald-300 p-5 rounded-xl text-xs leading-relaxed space-y-2 shadow-inner">
              <span className="text-xl block font-serif">⚽🏆 Re Takes the Match!</span>
              <p>
                "Ah! You completely nutmegged me and slotted it right into the net! I guess you weren't kidding about your coordination. Even with a multi-city internet delay, you completely out-dribbled me. You win this round, best friend!"
              </p>
            </div>
          )}

          {gameOverReason === "mon_wins" && (
            <div className="bg-blue-950/40 border-2 border-blue-500 text-blue-300 p-5 rounded-xl text-xs leading-relaxed space-y-2 shadow-inner">
              <span className="text-xl block font-serif">🧤⛔ Mon Seals the Goal!</span>
              <p>
                "Golazo! I completely anticipated that angle, intercepted your push, and ran it all the way back into your net! Just like our legendary match during Day 3 of Nishtha. History tracks itself beautifully."
              </p>
            </div>
          )}

          {gameOverReason === "draw" && (
            <div className="bg-stone-900 border-2 border-stone-600 text-stone-300 p-5 rounded-xl text-xs leading-relaxed space-y-2 shadow-inner">
              <span className="text-xl block font-serif">🤝 Pure Gridlock: It's a Draw!</span>
              <p>
                "Time ran out and the scoreboard is completely deadlocked! Neither of us could break through each other's defense. A perfect tie across state lines—proving we are completely matched in every single way!"
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}