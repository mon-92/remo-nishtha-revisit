import React, { useEffect, useRef, useState } from 'react';

export default function SlumberGame({ setDay2Complete, activeDay }) {
  // Game state encapsulation
  const [gameStarted, setGameStarted] = useState(false);
  const [timeLeft, setTimeLeft] = useState(25);
  const [clickCount, setClickCount] = useState(0);
  const [dreamLog, setDreamLog] = useState(["Your eyes are heavy while Ambi sir is teaching Ganamurte downstairs..."]);
  const [day2Failed, setDay2Failed] = useState(false);

  const [shakeAmount, setShakeAmount] = useState(0);
  const [particles, setParticles] = useState([]);

  const canvasRef = useRef(null);
  const timerRef = useRef(null);
  const audioRef = useRef(null);

  // --- 8-BIT CANVAS ANIMATION LOOP (MOVED HERE) ---
  useEffect(() => {
    if (!gameStarted || day2Failed) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animationFrameId, frame = 0;

    const render = () => {
      frame++;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.imageSmoothingEnabled = false;

      ctx.save();
      if (shakeAmount > 0) {
        ctx.translate((Math.random() - 0.5) * shakeAmount, (Math.random() - 0.5) * shakeAmount);
      }

      ctx.fillStyle = '#1c1917'; ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = '#292524'; ctx.fillRect(0, 110, canvas.width, 40);
      ctx.fillStyle = '#78350f'; ctx.fillRect(50, 95, 110, 20); ctx.fillRect(40, 75, 10, 40);  
      ctx.fillStyle = '#d6d3d1'; ctx.fillRect(53, 83, 16, 12);
      ctx.fillStyle = '#b45309'; ctx.fillRect(69, 87, 88, 20);

      const breatheY = Math.sin(frame * 0.07) * 1.5;
      ctx.fillStyle = '#f59e0b'; ctx.fillRect(56, 76 + breatheY, 12, 12); 
      ctx.fillStyle = '#451a03'; ctx.fillRect(68, 83 + breatheY / 2, 15, 6);

      ctx.fillStyle = '#dc2626'; ctx.fillRect(20, 95, 14, 14);
      ctx.fillStyle = '#ffffff'; ctx.fillRect(23, 98, 8, 8);
      if (shakeAmount > 0 && frame % 4 < 2) {
        ctx.fillStyle = '#f59e0b'; ctx.fillRect(17, 91, 5, 4); ctx.fillRect(32, 91, 5, 4);
      }
      ctx.restore();

      if (frame % 30 === 0 && shakeAmount === 0) {
        particles.push({ id: Math.random(), text: 'Zzz', x: 65, y: 70, velocityY: -0.5, alpha: 1, size: 11 });
      }

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i]; p.y += p.velocityY; p.alpha -= 0.01;
        ctx.fillStyle = `rgba(245, 158, 11, ${p.alpha})`; ctx.font = `bold ${p.size}px monospace`;
        ctx.fillText(p.text, p.x, p.y);
        if (p.alpha <= 0) particles.splice(i, 1);
      }
      animationFrameId = requestAnimationFrame(render);
    };
    render();
    return () => cancelAnimationFrame(animationFrameId);
  }, [gameStarted, day2Failed, shakeAmount, particles]);

  // --- CLEANUP HOOK: Stops Day 2 Music only on Day Shift ---
  useEffect(() => {
    // If we are NOT on day 2, ensure the audio reference is paused
    if (activeDay !== 2 && audioRef.current) {
      audioRef.current.pause();
      // Reset time to start of track if you return to day 2 later
      audioRef.current.currentTime = 0; 
    }
  }, [activeDay]);
  
  useEffect(() => {
    if (shakeAmount > 0) {
      const timeout = setTimeout(() => setShakeAmount(0), 200);
      return () => clearTimeout(timeout);
    }
  }, [shakeAmount]);

  // --- KEYBOARD SPACEBAR TRACKING (MOVED HERE) ---
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.code === 'Space' && gameStarted && !day2Failed) {
        e.preventDefault(); 
        triggerAlarmPanicAction();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameStarted, day2Failed, clickCount, dreamLog]);

  const startDay2Game = () => {
    setGameStarted(true);
    if (audioRef.current) audioRef.current.play().catch(() => {});
    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current);
          setDay2Failed(true);
          // 👇 DELETE THIS LINE:
          // if (audioRef.current) audioRef.current.pause(); 
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const triggerAlarmPanicAction = () => {
    const newCount = clickCount + 1;
    setClickCount(newCount);
    setShakeAmount(8);
    particles.push({ id: Math.random(), text: newCount % 2 === 0 ? "RING!" : "⏰!!!", x: 15 + Math.random() * 40, y: 85, velocityY: -1.2, alpha: 1, size: 14 });

    let messages = [...dreamLog];
    if (newCount === 1) messages.unshift("Wake upppp");
    else if (newCount === 4) { messages.unshift("Reeee"); setTimeLeft(prev => Math.max(1, prev - 3)); } 
    //else if (newCount === 8) { messages.unshift("Hearts racing! You struggle to wake up."); setTimeLeft(prev => Math.max(1, prev - 5)); }
    //else if (newCount >= 12) { messages.unshift("Mon is blowing up your phone: 'Re, where are you?!'"); setTimeLeft(1); }
    setDreamLog(messages);
  };

  return (
    <section className="bg-stone-800/70 backdrop-blur-md p-6 rounded-2xl border border-stone-700/40 shadow-xl text-center">
      <audio ref={audioRef} src="/alarm-track.mp3" loop />
      
      {!gameStarted && (
        <div className="py-6 space-y-4">
          <h3 className="text-lg font-serif font-medium text-stone-100">The Afternoon Slumber</h3>
          <p className="text-stone-300 text-xs max-w-md mx-auto leading-relaxed">
          You said you'd go take a nap but becharu all that post-trek tiredness got the better of you and left us all wondering where you were.
          </p>
          <button onClick={startDay2Game} className="bg-amber-500 text-stone-950 font-bold py-2.5 px-6 rounded-xl text-xs uppercase hover:bg-amber-400 transition-all">
            Start Dream Loop 🌀
          </button>
        </div>
      )}

      {gameStarted && !day2Failed && (
        <div className="space-y-4">
          <div className="bg-stone-950 p-2 rounded-xl border-2 border-stone-800 flex justify-center shadow-inner">
            <canvas ref={canvasRef} width={220} height={140} className="w-full max-w-[360px] h-[200px] bg-stone-950 rounded" />
          </div>
          <div className="bg-stone-950 py-2 px-4 rounded-lg border border-stone-800 inline-block">
            <span className="text-2xl font-mono font-bold text-amber-500">00:{timeLeft < 10 ? `0${timeLeft}` : timeLeft}</span>
          </div>
          <div>
            <button onClick={triggerAlarmPanicAction} className="bg-gradient-to-b from-rose-600 to-rose-700 text-white font-bold text-xs py-3 px-8 rounded-xl tracking-widest uppercase shadow-md hover:brightness-110 active:scale-95 transition-all">
              HIT SPACEBAR / CLICK TO WAKE RE UP
            </button>
          </div>
          <div className="bg-stone-950/90 p-3 rounded-xl border border-stone-850 h-28 overflow-y-auto text-left text-[11px] font-mono shadow-inner text-stone-400">
            {dreamLog.map((log, idx) => (
              <p key={idx} className={idx === 0 ? "text-amber-400 font-medium" : "text-stone-500"}>{log}</p>
            ))}
          </div>
        </div>
      )}

      {day2Failed && (
        <div className="space-y-4 py-4 animate-fade-in">
          <h3 className="text-xl font-serif text-rose-400 font-bold">The Hall Doors Are Shut.</h3>
          <div className="bg-stone-950/60 p-4 rounded-xl border border-stone-800 text-left text-xs text-stone-300 italic shadow-inner leading-relaxed">
            ..and looks like you're going to have to listen to Ambi sir from outside just like a year ago.
            
            Seeing your remorseful and guilt ridden face was one of the first things that told me how much music meant to you because of how much you cared about it and everything
            related to it. And I understood how it brought out the best in you in terms of wanting to be disciplined and serious about it. Right then I made up my mind to come knocking 
            to your room next morning if I woke up earlier and just check in on you.
          </div>
          <button onClick={() => setDay2Complete(true)} className="w-full bg-gradient-to-r from-amber-600 to-amber-500 text-stone-950 font-bold py-3 rounded-xl text-xs uppercase mt-2 shadow-md hover:from-amber-500">
            Complete Day 2 Memory →
          </button>
        </div>
      )}
    </section>
  );
}