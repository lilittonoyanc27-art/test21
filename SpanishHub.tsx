import React, { useState, useEffect, useMemo } from 'react';
import { 
  Home, BookOpen, Layers, Hash, Clock, Trophy, 
  RotateCcw, CheckCircle2, XCircle, Star, 
  ChevronRight, LayoutGrid, Sparkles, HelpCircle, 
  ArrowLeft, Info 
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';

// --- Types ---

type GameType = 'GENDER' | 'EXCEPTIONS' | 'NUMBERS' | 'TIME_SCRAMBLE';

interface GameData {
  title: string;
  description: string;
  icon: React.ReactNode;
  color: string;
  bg: string;
}

// --- Constants & Data ---

const GAMES: Record<GameType, GameData> = {
  GENDER: {
    title: "Սեռ (Gender)",
    description: "Ընտրիր El կամ La",
    icon: <Layers size={32} />,
    color: "text-blue-500",
    bg: "bg-blue-500/10"
  },
  EXCEPTIONS: {
    title: "Բացառություններ",
    description: "Գտիր անկանոն բառերը",
    icon: <Sparkles size={32} />,
    color: "text-rose-500",
    bg: "bg-rose-500/10"
  },
  NUMBERS: {
    title: "Թվեր",
    description: "Գուշակիր թիվը",
    icon: <Hash size={32} />,
    color: "text-emerald-500",
    bg: "bg-emerald-500/10"
  },
  TIME_SCRAMBLE: {
    title: "Ժամանակ",
    description: "Դասավորիր նախադասությունը",
    icon: <Clock size={32} />,
    color: "text-amber-500",
    bg: "bg-amber-500/10"
  }
};

const GENDER_WORDS = [
  { word: "Perro", gender: "el", translation: "Շուն" },
  { word: "Gato", gender: "el", translation: "Կատու" },
  { word: "Puerta", gender: "la", translation: "Դուռ" },
  { word: "Ventana", gender: "la", translation: "Պատուհան" },
  { word: "Ciudad", gender: "la", translation: "Քաղաք" },
  { word: "Puente", gender: "el", translation: "Կամուրջ" },
  { word: "Mar", gender: "el", translation: "Ծով" },
  { word: "Luz", gender: "la", translation: "Լույս" },
  { word: "Clase", gender: "la", translation: "Դասարան" },
  { word: "Avión", gender: "el", translation: "Ինքնաթիռ" }
];

const EXCEPTIONS_WORDS = [
  { word: "el mapa", isException: true, translation: "քարտեզ (արական, բայց -a-ով)" },
  { word: "la mano", isException: true, translation: "ձեռք (իգական, բայց -o-ով)" },
  { word: "el problema", isException: true, translation: "խնդիր (-ma բառերը արական են)" },
  { word: "la foto", isException: true, translation: "լուսանկար (իգական, բայց -o-ով)" },
  { word: "el día", isException: true, translation: "օր (արական, բայց -a-ով)" },
  { word: "la mesa", isException: false, translation: "սեղան" },
  { word: "el libro", isException: false, translation: "գիրք" },
  { word: "la radio", isException: true, translation: "ռադիո (իգական, բայց -o-ով)" },
  { word: "el clima", isException: true, translation: "կլիմա (-ma բառ)" },
  { word: "el idioma", isException: true, translation: "լեզու (արական, բայց -a-ով)" }
];

const NUMBER_TASKS = [
  { n: 150, res: "ciento cincuenta" },
  { n: 500, res: "quinientos" },
  { n: 700, res: "setecientos" },
  { n: 900, res: "novecientos" },
  { n: 220, res: "doscientos veinte" },
  { n: 100, res: "cien" },
  { n: 400, res: "cuatrocientos" },
  { n: 800, res: "ochocientos" }
];

const TIME_SCRAMBLES = [
  { time: "1:00", words: ["una", "la", "Es"], correct: "Es la una" },
  { time: "2:00", words: ["las", "dos", "Son"], correct: "Son las dos" },
  { time: "3:15", words: ["cuarto", "y", "tres", "las", "Son"], correct: "Son las tres y cuarto" },
  { time: "4:30", words: ["media", "y", "cuatro", "las", "Son"], correct: "Son las cuatro y media" },
  { time: "5:45", words: ["cuarto", "menos", "seis", "las", "Son"], correct: "Son las seis menos cuarto" }
];

// --- Sub-components ---

const GameWrapper = ({ children, onBack, title, color }: { children: React.ReactNode, onBack: () => void, title: string, color: string }) => (
  <motion.div 
    initial={{ opacity: 0, x: 20 }}
    animate={{ opacity: 1, x: 0 }}
    exit={{ opacity: 0, x: -20 }}
    className="w-full max-w-2xl mx-auto space-y-8"
  >
    <div className="flex items-center justify-between bg-slate-900/80 p-6 rounded-3xl border border-slate-800 backdrop-blur-xl">
      <button onClick={onBack} className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors font-bold uppercase text-xs tracking-widest">
        <ArrowLeft size={18} /> Մենյու
      </button>
      <h2 className={`text-2xl font-black italic uppercase tracking-tighter ${color}`}>{title}</h2>
      <div className="w-10" />
    </div>
    {children}
  </motion.div>
);

// --- Main App ---

export default function SpanishHub() {
  const [activeGame, setActiveGame] = useState<GameType | null>(null);
  const [step, setStep] = useState(0);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);
  const [selectedWords, setSelectedWords] = useState<string[]>([]);
  const [scrambleOrder, setScrambleOrder] = useState<string[]>([]);

  // Gender Game Logic
  const currentGenderWord = GENDER_WORDS[step % GENDER_WORDS.length];
  const handleGender = (g: string) => {
    if (g === currentGenderWord.gender) {
      setFeedback('correct');
      setScore(s => s + 10);
      setTimeout(() => { setStep(s => s + 1); setFeedback(null); }, 800);
    } else {
      setFeedback('wrong');
      setTimeout(() => setFeedback(null), 800);
    }
  };

  // Exceptions Game Logic
  const handleExceptionToggle = (word: string) => {
    if (selectedWords.includes(word)) {
      setSelectedWords(prev => prev.filter(w => w !== word));
    } else {
      setSelectedWords(prev => [...prev, word]);
    }
  };

  const checkExceptions = () => {
    const correctExceptions = EXCEPTIONS_WORDS.filter(w => w.isException).map(w => w.word);
    const isPerfect = selectedWords.length === correctExceptions.length && selectedWords.every(w => correctExceptions.includes(w));
    
    if (isPerfect) {
      setFeedback('correct');
      setScore(s => s + 50);
      confetti({ particleCount: 100 });
    } else {
      setFeedback('wrong');
    }
    setTimeout(() => setFeedback(null), 2000);
  };

  // Numbers Game Logic
  const currentNumTask = NUMBER_TASKS[step % NUMBER_TASKS.length];
  const numOptions = useMemo(() => {
    return [currentNumTask.res, "cien cincuenta", "quinientos diez", "doscientos"].sort(() => Math.random() - 0.5);
  }, [step]);

  const handleNumber = (ans: string) => {
    if (ans === currentNumTask.res) {
      setFeedback('correct');
      setScore(s => s + 20);
      setTimeout(() => { setStep(s => s + 1); setFeedback(null); }, 800);
    } else {
      setFeedback('wrong');
      setTimeout(() => setFeedback(null), 800);
    }
  };

  // Time Scramble Logic
  const currentTimeScramble = TIME_SCRAMBLES[step % TIME_SCRAMBLES.length];
  useEffect(() => {
    if (activeGame === 'TIME_SCRAMBLE') {
      setScrambleOrder([]);
    }
  }, [step, activeGame]);

  const toggleScrambleWord = (word: string) => {
    if (scrambleOrder.includes(word)) {
      setScrambleOrder(prev => prev.filter(w => w !== word));
    } else {
      setScrambleOrder(prev => [...prev, word]);
    }
  };

  const checkScramble = () => {
    const userResult = scrambleOrder.join(' ');
    if (userResult === currentTimeScramble.correct) {
      setFeedback('correct');
      setScore(s => s + 30);
      setTimeout(() => { setStep(s => s + 1); setFeedback(null); setScrambleOrder([]); }, 1200);
    } else {
      setFeedback('wrong');
      setTimeout(() => { setFeedback(null); setScrambleOrder([]); }, 1200);
    }
  };

  const resetGame = () => {
    setActiveGame(null);
    setStep(0);
    setScore(0);
    setFeedback(null);
    setSelectedWords([]);
    setScrambleOrder([]);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white font-sans p-4 md:p-8 overflow-x-hidden">
      <AnimatePresence mode="wait">
        {!activeGame ? (
          <motion.div 
            key="dashboard"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.1 }}
            className="max-w-4xl mx-auto space-y-12 py-12"
          >
            <div className="text-center space-y-4">
               <div className="inline-flex items-center gap-2 px-4 py-2 bg-sky-500/10 border border-sky-500/20 rounded-full text-sky-500 text-[10px] font-black uppercase tracking-widest mb-4">
                  <Sparkles size={12} />
                  Իսպաներենի Ուսումնական Կենտրոն
               </div>
               <h1 className="text-6xl md:text-8xl font-black uppercase italic tracking-tighter leading-none">
                  Spanish <span className="text-sky-500">Hub</span>
               </h1>
               <p className="text-slate-500 font-bold uppercase tracking-[0.4em] text-xs">Ընտրեք խաղը և սկսեք սովորել</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
               {(Object.keys(GAMES) as GameType[]).map(key => (
                 <button 
                   key={key}
                   onClick={() => setActiveGame(key)}
                   className={`group relative p-8 md:p-12 rounded-[2.5rem] border-2 border-slate-900 transition-all hover:scale-105 bg-slate-900/50 backdrop-blur-sm overflow-hidden text-left hover:border-slate-800`}
                 >
                    <div className={`absolute top-0 right-0 w-32 h-32 blur-3xl -mr-16 -mt-16 transition-all opacity-20 group-hover:opacity-40 ${GAMES[key].bg}`} />
                    <div className={`${GAMES[key].color} mb-6`}>{GAMES[key].icon}</div>
                    <h3 className="text-3xl font-black uppercase italic tracking-tighter mb-2">{GAMES[key].title}</h3>
                    <p className="text-slate-500 text-sm font-bold uppercase italic">{GAMES[key].description}</p>
                 </button>
               ))}
            </div>
          </motion.div>
        ) : (
          <GameWrapper 
            key="game"
            onBack={resetGame} 
            title={GAMES[activeGame].title} 
            color={GAMES[activeGame].color}
          >
             {/* Score Bar */}
             <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-widest text-slate-500 px-2">
                <div>Քայլ {step + 1}</div>
                <div className="flex items-center gap-2">
                   <Trophy size={14} className="text-yellow-500" />
                   Միավորներ: <span className="text-white">{score}</span>
                </div>
             </div>

             {/* Game Logic Render */}
             <div className="relative min-h-[400px]">
                {activeGame === 'GENDER' && (
                  <motion.div className="space-y-12 text-center py-12" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                     <div className="space-y-2">
                        <h3 className="text-7xl md:text-9xl font-black italic uppercase tracking-tighter">{currentGenderWord.word}</h3>
                        <p className="text-slate-500 font-bold italic text-xl">({currentGenderWord.translation})</p>
                     </div>
                     <div className="flex gap-4 justify-center">
                        {['el', 'la'].map(g => (
                          <button 
                            key={g}
                            onClick={() => handleGender(g)}
                            className="px-16 py-8 bg-slate-900 border-4 border-slate-800 rounded-3xl font-black text-4xl uppercase tracking-tighter hover:border-blue-500 transition-all shadow-xl"
                          >
                            {g}
                          </button>
                        ))}
                     </div>
                  </motion.div>
                )}

                {activeGame === 'EXCEPTIONS' && (
                  <motion.div className="space-y-8 py-8" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                     <p className="text-center text-slate-400 font-bold italic mb-8">Ընտրիր բոլոր անկանոն (բացառություն) բառերը այս ցուցակից:</p>
                     <div className="grid grid-cols-2 md:grid-cols-2 gap-3">
                        {EXCEPTIONS_WORDS.map(w => (
                          <button 
                            key={w.word}
                            onClick={() => handleExceptionToggle(w.word)}
                            className={`p-4 rounded-2xl border-2 transition-all text-left flex justify-between items-center ${selectedWords.includes(w.word) ? 'bg-rose-500 border-rose-400 text-white shadow-lg' : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-rose-500'}`}
                          >
                             <span className="font-bold uppercase tracking-tight">{w.word}</span>
                             {selectedWords.includes(w.word) && <CheckCircle2 size={16} />}
                          </button>
                        ))}
                     </div>
                     <button 
                       onClick={checkExceptions}
                       className="w-full py-6 bg-rose-600 rounded-2xl font-black uppercase tracking-widest hover:bg-rose-500 transition-all shadow-xl"
                     >
                       Ստուգել
                     </button>
                  </motion.div>
                )}

                {activeGame === 'NUMBERS' && (
                  <motion.div className="space-y-12 text-center py-12" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                     <h3 className="text-9xl font-black italic tracking-tighter text-emerald-500 leading-none">{currentNumTask.n}</h3>
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {numOptions.map(opt => (
                          <button 
                            key={opt}
                            onClick={() => handleNumber(opt)}
                            className="p-6 bg-slate-900 border-4 border-slate-800 rounded-2xl font-black text-xl uppercase tracking-tight hover:border-emerald-500 transition-all shadow-lg"
                          >
                            {opt}
                          </button>
                        ))}
                     </div>
                  </motion.div>
                )}

                {activeGame === 'TIME_SCRAMBLE' && (
                  <motion.div className="space-y-12 py-12 text-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                     <div className="space-y-4">
                        <div className="w-32 h-32 bg-amber-500/10 rounded-full border-4 border-amber-500 flex items-center justify-center mx-auto shadow-[0_0_30px_rgba(245,158,11,0.2)]">
                           <Clock size={48} className="text-amber-500" />
                        </div>
                        <h3 className="text-5xl font-black italic tracking-tighter text-white">{currentTimeScramble.time}</h3>
                     </div>

                     {/* Result Area */}
                     <div className="min-h-[80px] p-6 bg-slate-950 border-2 border-dashed border-slate-800 rounded-3xl flex flex-wrap gap-2 justify-center items-center">
                        <AnimatePresence>
                          {scrambleOrder.map(w => (
                             <motion.button 
                               initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}
                               key={`sel-${w}`}
                               onClick={() => toggleScrambleWord(w)}
                               className="px-4 py-2 bg-amber-500 rounded-xl font-bold uppercase text-sm"
                             >
                               {w}
                             </motion.button>
                          ))}
                        </AnimatePresence>
                     </div>

                     {/* Options Area */}
                     <div className="flex flex-wrap gap-3 justify-center">
                        {currentTimeScramble.words.map(w => (
                          <button 
                            key={`opt-${w}`}
                            disabled={scrambleOrder.includes(w)}
                            onClick={() => toggleScrambleWord(w)}
                            className={`px-6 py-4 rounded-2xl font-black text-lg uppercase tracking-tight border-2 transition-all ${scrambleOrder.includes(w) ? 'opacity-20 border-slate-800 bg-slate-900' : 'bg-slate-900 border-slate-800 hover:border-amber-500'}`}
                          >
                            {w}
                          </button>
                        ))}
                     </div>

                     <button 
                        onClick={checkScramble}
                        disabled={scrambleOrder.length === 0}
                        className="w-full py-6 bg-amber-600 rounded-2xl font-black uppercase tracking-widest hover:bg-amber-500 transition-all disabled:opacity-50"
                     >
                       Հաստատել
                     </button>
                  </motion.div>
                )}

                {/* Local Feedback */}
                <AnimatePresence>
                   {feedback && (
                     <motion.div 
                       initial={{ opacity: 0, scale: 0.8 }}
                       animate={{ opacity: 1, scale: 1 }}
                       exit={{ opacity: 0, scale: 0.8 }}
                       className={`absolute inset-0 flex flex-col items-center justify-center backdrop-blur-md rounded-[3rem] z-50 ${feedback === 'correct' ? 'bg-emerald-500/10' : 'bg-rose-500/10'}`}
                     >
                        {feedback === 'correct' ? <CheckCircle2 size={120} className="text-emerald-500 mb-4" /> : <XCircle size={120} className="text-rose-500 mb-4" />}
                        <div className={`text-5xl font-black uppercase italic tracking-tighter ${feedback === 'correct' ? 'text-emerald-500' : 'text-rose-500'}`}>
                           {feedback === 'correct' ? 'Ճիշտ է!' : 'Սխալ է!'}
                        </div>
                     </motion.div>
                   )}
                </AnimatePresence>
             </div>
          </GameWrapper>
        )}
      </AnimatePresence>

      {/* Footer Info */}
      {activeGame && (
         <div className="max-w-2xl mx-auto mt-12 p-6 bg-slate-900/40 border border-slate-800 rounded-3xl flex gap-4">
            <Info className="text-sky-500 shrink-0" size={20} />
            <div className="space-y-1">
               <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">Հուշում</p>
               <p className="text-xs text-slate-400 font-medium italic">
                  Յուրաքանչյուր խաղ սովորեցնում է Իսպաներենի մի կարևոր հատված: Հավաքիր միավորներ և դարձիր մագիստրոս:
               </p>
            </div>
         </div>
      )}
    </div>
  );
}
