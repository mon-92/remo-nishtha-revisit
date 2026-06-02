import React, { useState } from 'react';

export default function ChitStage({ setDay4Complete }) {
  const [clickCount, setClickCount] = useState(0);
  const [currentName, setCurrentName] = useState("");
  const [isRevealing, setIsRevealing] = useState(false);
  const [monPowerGranted, setMonPowerGranted] = useState(false);
  const [gameFinished, setGameFinished] = useState(false);

  // List of placeholder/prank names drawn before the power is granted
  const prankNames = [
    "Dadaji a.k.a Pt.Hari Prasad Chaurasia",
    "Ajoy ji",
    "Tai",
    "Shakir",
    "Ojas"
  ];

  const handleDrawChit = () => {
    if (isRevealing || gameFinished) return;
    
    setIsRevealing(true);
    setCurrentName("");

    setTimeout(() => {
      if (monPowerGranted) {
        // The final magical draw
        setGameFinished(true);
      } else {
        // Draw the next prank name from the list
        const nextName = prankNames[clickCount % prankNames.length];
        setCurrentName(nextName);
        setClickCount(prev => prev + 1);
      }
      setIsRevealing(false);
    }, 800); // Quick delay to simulate unfolding the paper
  };

  return (
    <section className="bg-stone-800/70 backdrop-blur-md p-6 rounded-2xl border border-stone-700/40 shadow-xl text-center max-w-md mx-auto space-y-6">
      <div className="space-y-2">
        <h3 className="text-lg font-serif font-medium text-stone-100">June 1st: The Chit and The Stage</h3>
        <p className="text-stone-300 text-xs leading-relaxed max-w-sm mx-auto">
          Final day. You giving your name to sing and me in line for picking out a chit.
          </p>
      </div>

      {/* THE DRAWING BAG / VISUAL HUB */}
      <div className="bg-stone-950 p-6 rounded-xl border-2 border-stone-850 min-h-[260px] flex flex-col items-center justify-center relative overflow-hidden shadow-inner">
        
        {/* RENDER ACTIVE DRAWN CHIT */}
        {gameFinished ? (
          // THE REAL IMAGE: Final drawing match showing the verbatim image asset
          <div className="animate-fade-in space-y-3 flex flex-col items-center">
            <div className="border-4 border-stone-900 rounded-xl overflow-hidden shadow-2xl max-w-[200px]">
              <img 
                src="/renee-chit.jpg" 
                alt="Renee Chit" 
                className="w-full h-auto object-cover"
              />
            </div>
          </div>
        ) : currentName ? (
          // PRANK CHIT: Dynamic CSS container generating the quad-creased paper from WhatsApp Image 2026-06-02 at 20.04.01.jpeg
          <div className="bg-[#f4f0ea] w-48 h-36 border border-stone-300 shadow-xl relative flex items-center justify-center animate-fade-in p-2 text-stone-800">
            {/* Crease Lines overlay */}
            <div className="absolute inset-0 border-b border-stone-400/30 top-1/2" />
            <div className="absolute inset-0 border-r border-stone-400/30 left-1/2" />
            {/* Handwritten name style */}
            <span className="font-serif italic text-xl tracking-wide font-semibold text-blue-900 drop-shadow-sm select-text">
              {currentName}
            </span>
          </div>
        ) : (
          // IDLE STATE: Showing the bag waiting for action
          <div className="space-y-2 text-center animate-pulse">
            <span className="text-4xl block">🧺</span>
            <span className="text-[10px] font-mono text-stone-500 uppercase tracking-widest">
              {isRevealing ? "Unfolding Paper..." : "Bag is full of names"}
            </span>
          </div>
        )}
      </div>

      {/* BUTTONS ENGINE */}
      <div className="space-y-4">
        {!gameFinished && (
          <button
            onClick={handleDrawChit}
            disabled={isRevealing || (clickCount >= 4 && !monPowerGranted)}
            className="w-full bg-stone-900 hover:bg-stone-950 text-amber-500 border-2 border-stone-800 font-mono text-xs font-bold py-3 rounded-xl transition-all shadow-md active:scale-95 disabled:opacity-40"
          >
            {isRevealing ? "REACHING INTO BAG..." : `DRAW A CHIT (Draws: ${clickCount})`}
          </button>
        )}

        {/* REVEAL PRANK COOLDOWN: Triggered once she draws enough incorrect names */}
        {clickCount >= 4 && !monPowerGranted && (
          <div className="bg-amber-950/30 border border-amber-800/50 p-4 rounded-xl space-y-3 animate-fade-in">
            <p className="text-[11px] font-mono text-amber-300 leading-relaxed italic">
              "Nope. It seems only Mon has the cosmic power of picking exactly your chit like he did that day..."
            </p>
            <button
              onClick={() => setMonPowerGranted(true)}
            className="w-full bg-gradient-to-r from-amber-500 to-amber-600 text-stone-950 font-mono text-xs font-bold py-2.5 rounded-lg uppercase tracking-wider shadow-md hover:brightness-110 active:scale-95 transition-all animate-bounce"
            >
              Temporarily grant the power of Mon to Re
            </button>
          </div>
        )}

        {/* POST POWER GRANTED ACTION BUTTON */}
        {monPowerGranted && !gameFinished && (
          <button
            onClick={handleDrawChit}
            className="w-full bg-gradient-to-r from-blue-600 to-blue-500 text-white font-mono text-xs font-bold py-3 rounded-xl uppercase tracking-wider shadow-lg animate-pulse"
          >
            Draw a chit now fearlessly with Mon's Guided Hand
          </button>
        )}

        {/* COMPLETED TIMELINE TRANSITION GATE */}
        {gameFinished && (
          <div className="space-y-3 animate-fade-in">
            <div className="bg-emerald-950/40 border-2 border-emerald-500 text-emerald-300 p-4 rounded-xl text-xs leading-relaxed text-left">
              <p className="font-semibold text-center text-sm mb-1"></p>
              Out of hundreds of possibilities, my hand found your folded square. 
              
              The moment that was one of the most beautiful coincidences of my life when I pulled out exactly
              your chit. The probability and chances of everything going in a certain way for my hand 
              to reach out into the bag, fumble around and pick up your chit.

              The feeling inside that my face betrayed as I looked at the name for a while before announcing it and
              then walking back to my place and wishing you all the best on the way and seeing your disbelief as well.

              Watching you sing on stage. In your zone. In your space.

              Then finally, the finale by the teachers and all the other moments that followed.
            </div>
            <button
              onClick={() => setDay4Complete(true)}
              className="w-full bg-gradient-to-r from-emerald-500 to-emerald-600 text-stone-950 font-mono text-xs font-bold py-2.5 rounded-lg uppercase tracking-wider shadow-md"
            >
              Unlock June 2nd: The Departure
            </button>
          </div>
        )}
      </div>
    </section>
  );
}