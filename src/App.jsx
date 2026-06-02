import React, { useState } from 'react';
import { REAL_MEMORIES } from './memories';
import SlumberGame from './SlumberGame';
import FootballGame from './FootballGame';
import AirportRace from './AirportRace';
import ChitStage from './ChitStage';

export default function App() {
  const [activeDay, setActiveDay] = useState(1);

  // --- CORE STATE DRIVERS ---
  const [day1Answers, setDay1Answers] = useState({});
  const [day1Complete, setDay1Complete] = useState(false);
  const [wrongNotification, setWrongNotification] = useState("");
  const [modalImage, setModalImage] = useState(null);

  const [day2Complete, setDay2Complete] = useState(false);
  const [day3Complete, setDay3Complete] = useState(false);
  const [day4Complete, setDay4Complete] = useState(false);
  const [day5Complete, setDay5Complete] = useState(false);

  // --- UPDATED DAY 1 HANDLER WITH CUSTOM WRONG MESSAGES ---
  const handleDay1Select = (qId, option, correctOption) => {
    if (day1Answers[qId]?.isCorrect) return;
    const isCorrect = option === correctOption;
    setDay1Answers(prev => ({ ...prev, [qId]: { selected: option, isCorrect } }));

    const matched = REAL_MEMORIES.day1.find(m => m.id === qId);

    if (isCorrect) {
      if (matched && matched.correctImage) setModalImage(matched.correctImage);
    } else {
      // DYNAMIC RESOLUTION: Fallback to global string if object doesn't contain an explicit wrongMessage override
      const dynamicHint = (matched && matched.wrongMessage) 
        ? `❌ ${matched.wrongMessage}` 
        : "❌ Memory Mismatch! Mon doesn't quite recall it that way...";
      
      setWrongNotification(dynamicHint);
      setTimeout(() => setWrongNotification(""), 4000);
    }
  };
  const allDay1Correct = Object.keys(day1Answers).length === REAL_MEMORIES.day1.length && Object.values(day1Answers).every(ans => ans.isCorrect);

  return (
    <div 
      className="min-h-screen text-stone-100 font-sans flex flex-col items-center py-8 px-4 select-none relative bg-cover bg-center bg-no-repeat bg-fixed"
      style={{ backgroundImage: "linear-gradient(rgba(28, 25, 23, 0.85), rgba(28, 25, 23, 0.85)), url('/app-bg.jpg')" }}
    >
      {wrongNotification && (
        <div className="fixed top-6 left-1/2 -translate-x-1/2 z-50 bg-rose-950 border-2 border-rose-500 px-6 py-3 rounded-xl text-rose-200 text-xs font-semibold tracking-wide shadow-2xl">
          {wrongNotification}
        </div>
      )}

      {/* HEADER TABS CONTAINER */}
      <div className="max-w-2xl w-full text-center border-b border-stone-800/60 pb-6 mb-6 backdrop-blur-sm bg-stone-900/40 p-4 rounded-2xl">
        <h1 className="text-3xl font-serif mt-1 font-bold tracking-tight text-stone-50">Nishtha 2025</h1>
        <div className="flex justify-center space-x-2 mt-5">
          {['29th: Arrival', '30th: Sleeping Beauty', '31st: The Match', '1st: The Miracle and The Magic on Stage', '2nd: Race to airport with Mon, the doosra kaala'].map((label, idx) => (
            <button 
              key={idx} onClick={() => setActiveDay(idx + 1)}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold tracking-wider uppercase transition-all ${activeDay === idx + 1 ? 'bg-amber-500 text-stone-950 shadow-md' : 'bg-stone-800/80 text-stone-400 hover:text-stone-200'}`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="max-w-2xl w-full">
        {/* DAY 1 SCREEN */}
        {activeDay === 1 && (
          <div className="space-y-6">
            <div className="bg-stone-800/40 p-5 rounded-xl border border-stone-800/80 text-left italic text-stone-300 text-xs leading-relaxed shadow-inner">
              Re, its been a year since we met in Nishtha. Over time, we’ve created a space for each other that we live in everyday and come to talk and think freely and have nestled in each other’s lives beautifully.
               
               Here’s a small such space built especially for re-living that special time a year ago with the overall theme being that of masti, something we both have at our core in our own ways, among the other things that we share.

              So, come and take my hand as we go back for a bit to that time. Karte hai masti and I hope you have as much fun as I had while making this :)
              </div>
            {!day1Complete ? (
              <section className="bg-stone-800/70 backdrop-blur-md p-6 rounded-2xl border border-stone-700/40 shadow-xl">
                <h2 className="text-lg font-serif font-medium text-stone-50 mb-4">Quiz: Mon's Thoughts</h2>
                <div className="space-y-6">
                  {REAL_MEMORIES.day1.map((m, index) => {
                    const ansState = day1Answers[m.id];
                    return (
                      <div key={m.id} className="space-y-3 border-b border-stone-800/40 pb-4 last:border-0 last:pb-0">
                        <h3 className="text-sm font-medium text-stone-200">{index + 1}. {m.question}</h3>
                        <div className="grid grid-cols-1 gap-2">
                          {m.options.map((opt) => {
                            const isSel = ansState?.selected === opt; const isCorr = opt === m.correctAnswer;
                            let btnStyle = "bg-stone-900 border-stone-800 text-stone-400 hover:border-stone-700";
                            if (isSel) btnStyle = isCorr ? "bg-emerald-950/40 border-emerald-500 text-emerald-400" : "bg-rose-950/40 border-rose-500 text-rose-400";
                            else if (ansState?.isCorrect && isCorr) btnStyle = "bg-emerald-950/20 border-emerald-800 text-emerald-500";
                            return (
                              <button key={opt} disabled={ansState?.isCorrect} onClick={() => handleDay1Select(m.id, opt, m.correctAnswer)} className={`p-3 text-left text-xs rounded-lg border transition-all ${btnStyle}`}>
                                {opt}
                              </button>
                            );
                          })}
                        </div>
                        {ansState?.isCorrect && (
                          <div className="mt-3 animate-fade-in">
                            {m.correctMessage && <div className="bg-emerald-950/20 border border-emerald-800/40 text-emerald-400 p-4 rounded-xl text-xs italic shadow-inner">{m.correctMessage}</div>}
                            {m.correctImage && <button onClick={() => setModalImage(m.correctImage)} className="text-[11px] text-amber-500/80 hover:text-amber-400 underline tracking-wide font-medium block mt-1">🔎 View unlocked memory photo again</button>}
                          </div>
                        )}

                        {/* 👇 INSERT THIS NEW BLOCK RIGHT HERE 👇 */}
                        {!ansState?.isCorrect && ansState?.selected && m.wrongMessage && (
                          <div className="mt-3 bg-rose-950/20 border border-rose-900/40 text-rose-300 p-4 rounded-xl text-xs italic shadow-inner animate-fade-in">
                            Mon's Inner Voice: "{m.wrongMessage}"
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
                {allDay1Correct && <button onClick={() => setDay1Complete(true)} className="w-full mt-6 bg-gradient-to-r from-amber-600 to-amber-500 text-stone-950 font-bold py-3 rounded-xl text-xs tracking-wider uppercase">Lock In Day 1 Memories →</button>}
              </section>
            ) : (
              <div className="bg-stone-800/40 p-8 rounded-2xl border border-stone-800 text-center shadow-xl">
                <h2 className="text-xl font-serif text-stone-50 font-bold">Day 1 Successfully Recalled!</h2>
              </div>
            )}
          </div>
        )}

        {/* DAY 2 SCREEN */}
        {activeDay === 2 && (
          <div className="space-y-6">
            {!day2Complete ? (
              <SlumberGame 
              setDay2Complete={setDay2Complete}
              activeDay={activeDay} 
              />
            ) : (
              <div className="bg-stone-800/40 p-8 rounded-2xl border border-stone-800 text-center shadow-xl mx-auto max-w-md">
                <h2 className="text-xl font-serif text-stone-50 font-bold">Day 2 Archive Reconstructed!</h2>
              </div>
            )}
          </div>
        )}

        {/* DAY 3 SCREEN */}
        {activeDay === 3 && (
          <div className="space-y-6 animate-fade-in">
            <div className="bg-stone-800/40 p-5 rounded-xl border border-stone-800/80 text-left italic text-stone-300 text-xs leading-relaxed shadow-inner">
              "Nutmegging ya during our one-one play was just...priceless"
            </div>
            <FootballGame onGameWon={() => setDay3Complete(true)} isComplete={day3Complete} />
          </div>
        )}

        {/* DAY 4 SCREEN: June 1st */}
        {activeDay === 4 && (
          <div className="space-y-6 animate-fade-in">
            {!day4Complete ? (
              <ChitStage setDay4Complete={setDay4Complete} />
            ) : (
              <div className="bg-stone-800/40 p-8 rounded-2xl border border-stone-800 text-center shadow-xl mx-auto max-w-md">
                <h2 className="text-xl font-serif text-stone-50 font-bold">June 1st Magic Re-aligned!</h2>
              </div>
            )}
          </div>
        )}

        {/* DAY 5 SCREEN: June 2nd */}
        {activeDay === 5 && (
          <div className="space-y-6">
            {/* 👇 UPDATED: Changed onGameComplete and isComplete to reference day5 hooks */}
            <AirportRace onGameComplete={() => setDay5Complete(true)} isComplete={day5Complete} />

            {/* 👇 UPDATED: Checks day5Complete condition to trigger the grand finale card */}
            {day5Complete && (
              <div className="bg-gradient-to-b from-stone-800/90 to-stone-950/90 border-2 border-amber-500/40 p-8 rounded-2xl shadow-2xl text-left max-w-2xl mx-auto space-y-4 backdrop-blur-md animate-fade-in mt-6">
                <span className="text-3xl block text-center">🏆</span>
                <h2 className="text-2xl font-serif font-bold text-amber-400 text-center tracking-wide">Our journey and the book continues...</h2>
                <div className="text-stone-200 text-sm leading-relaxed font-sans space-y-3 pt-2">
                  <p></p>
                  <p className="font-serif italic text-amber-500/90 text-right pt-4 font-semibold"> - ReMo </p>
                </div>
              </div>
            )}
          </div>
        )}
        </div> 

      {/* LIGHTBOX MODAL */}
      {modalImage && (
        <div onClick={() => setModalImage(null)} className="fixed inset-0 z-50 bg-stone-950/90 backdrop-blur-md flex flex-col items-center justify-center p-4 cursor-zoom-out">
          <div onClick={(e) => e.stopPropagation()} className="relative max-w-3xl w-full max-h-[80vh] flex flex-col items-center bg-stone-900 p-2 rounded-2xl border border-stone-800 shadow-2xl">
            <button onClick={() => setModalImage(null)} className="absolute -top-12 right-0 bg-stone-800 text-stone-300 h-9 w-9 rounded-full flex items-center justify-center text-sm font-bold border border-stone-700">✕</button>
            <img src={modalImage} alt="Unlocked Overlay" className="max-w-full max-h-[75vh] object-contain rounded-xl" />
          </div>
        </div>
      )}
    </div>
  );
}