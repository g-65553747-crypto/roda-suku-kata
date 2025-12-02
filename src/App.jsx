import React, { useState, useEffect, useRef } from 'react';
import { Star, Volume2, RotateCw, Trophy, Sparkles, Wifi, WifiOff, Clock, User, GraduationCap, School, Send, CheckCircle } from 'lucide-react';

// ============================================================================
//  RUANGAN TETAPAN GOOGLE FORM (CIKGU PERLU EDIT DI SINI)
// ============================================================================
// Panduan: Cikgu perlu cipta Google Form, dapatkan 'pre-filled link', 
// dan salin ID 'entry.xxxxx' ke sini.
// Jika belum ada, biarkan kosong dahulu, app masih boleh jalan (cuma tak simpan data).

const GOOGLE_FORM_URL = "https://docs.google.com/forms/d/e/1FAIpQLSemyy367jEsZae82N_J_2Rg3c4d89TpDjPFVJbJZrVpPLgGcQ/formResponse"; // Contoh: "https://docs.google.com/forms/d/e/1FAIpQLSd.../formResponse"
const GOOGLE_ENTRY_IDS = {
  NAME: "entry.1660000496",   // ID untuk Nama
  CLASS: "entry.560877610",  // ID untuk Kelas
  SCHOOL: "entry.1316005347", // ID untuk Sekolah
  SCORE: "entry.390034456"   // ID untuk Markah
};
// ============================================================================

// SENARAI PERKATAAN DIPERLUAS (KV + KV)
const fullWordList = [
  { id: 1, s1: 'BO', s2: 'LA', word: 'BOLA', icon: '⚽', color: 'bg-red-100' },
  { id: 2, s1: 'BU', s2: 'KU', word: 'BUKU', icon: '📖', color: 'bg-blue-100' },
  { id: 3, s1: 'MA', s2: 'TA', word: 'MATA', icon: '👀', color: 'bg-green-100' },
  { id: 4, s1: 'KA', s2: 'KI', word: 'KAKI', icon: '🦶', color: 'bg-yellow-100' },
  { id: 5, s1: 'GI', s2: 'GI', word: 'GIGI', icon: '🦷', color: 'bg-purple-100' },
  { id: 6, s1: 'SU', s2: 'DU', word: 'SUDU', icon: '🥄', color: 'bg-orange-100' },
  { id: 7, s1: 'ME', s2: 'JA', word: 'MEJA', icon: '🪑', color: 'bg-teal-100' },
  { id: 8, s1: 'BA', s2: 'JU', word: 'BAJU', icon: '👕', color: 'bg-pink-100' },
  { id: 9, s1: 'TO', s2: 'PI', word: 'TOPI', icon: '🎩', color: 'bg-indigo-100' },
  { id: 10, s1: 'JA', s2: 'RI', word: 'JARI', icon: '🖐️', color: 'bg-rose-100' },
  { id: 11, s1: 'SU', s2: 'SU', word: 'SUSU', icon: '🥛', color: 'bg-slate-100' },
  { id: 12, s1: 'DA', s2: 'DU', word: 'DADU', icon: '🎲', color: 'bg-red-200' },
  { id: 13, s1: 'RO', s2: 'TI', word: 'ROTI', icon: '🍞', color: 'bg-amber-100' },
  { id: 14, s1: 'PA', s2: 'KU', word: 'PAKU', icon: '🔩', color: 'bg-gray-200' },
  { id: 15, s1: 'GU', s2: 'LI', word: 'GULI', icon: '🔮', color: 'bg-emerald-100' },
  { id: 16, s1: 'SA', s2: 'WI', word: 'SAWI', icon: '🥬', color: 'bg-green-200' },
  { id: 17, s1: 'LO', s2: 'RI', word: 'LORI', icon: '🚛', color: 'bg-blue-200' },
  { id: 18, s1: 'FO', s2: 'TO', word: 'FOTO', icon: '🖼️', color: 'bg-yellow-200' },
  { id: 19, s1: 'CI', s2: 'LI', word: 'CILI', icon: '🌶️', color: 'bg-red-300' },
  { id: 20, s1: 'PA', s2: 'SU', word: 'PASU', icon: '🏺', color: 'bg-orange-200' },
  { id: 21, s1: 'KO', s2: 'PI', word: 'KOPI', icon: '☕', color: 'bg-brown-100' },
  { id: 22, s1: 'TI', s2: 'SU', word: 'TISU', icon: '🧻', color: 'bg-white' },
  { id: 23, s1: 'BA', s2: 'TU', word: 'BATU', icon: '🪨', color: 'bg-gray-300' },
  { id: 24, s1: 'GU', s2: 'RU', word: 'GURU', icon: '👩‍🏫', color: 'bg-pink-200' },
  { id: 25, s1: 'KE', s2: 'RA', word: 'KERA', icon: '🐵', color: 'bg-orange-300' },
];

// Helper untuk shuffle array
const shuffleArray = (array) => {
  const newArray = [...array];
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
  }
  return newArray;
};

export default function App() {
  // App Phases: 'registration' | 'playing' | 'finished'
  const [appPhase, setAppPhase] = useState('registration');

  // Student Data State
  const [studentInfo, setStudentInfo] = useState({
    name: '',
    className: '',
    school: ''
  });
  const [submissionStatus, setSubmissionStatus] = useState('idle'); // idle, sending, success, error

  // Game State
  const [deck, setDeck] = useState([]);
  const [currentWord, setCurrentWord] = useState(null);
  const [isSpinning, setIsSpinning] = useState(false);
  const [totalScore, setTotalScore] = useState(0);
  const [showResult, setShowResult] = useState(false);
  
  // Scoring State
  const [startTime, setStartTime] = useState(null);
  const [listenCount, setListenCount] = useState(0);
  const [lastRoundScore, setLastRoundScore] = useState(null);

  // Settings
  const [audioMode, setAudioMode] = useState('online');

  useEffect(() => {
    // Prepare game on load
    const shuffled = shuffleArray(fullWordList);
    setDeck(shuffled);
  }, []);

  // --- REGISTRATION LOGIC ---
  const handleStartGame = (e) => {
    e.preventDefault();
    if (studentInfo.name && studentInfo.className) {
      setAppPhase('playing');
      setTotalScore(0);
      setSubmissionStatus('idle');
    }
  };

  const handleInputChange = (e) => {
    setStudentInfo({ ...studentInfo, [e.target.name]: e.target.value });
  };

  // --- SUBMISSION LOGIC ---
  const submitDataToGoogle = async () => {
    if (!GOOGLE_FORM_URL) {
      alert("Cikgu belum setkan Link Google Form dalam kod.");
      return;
    }

    setSubmissionStatus('sending');

    // Create Form Data
    const formData = new FormData();
    formData.append(GOOGLE_ENTRY_IDS.NAME, studentInfo.name);
    formData.append(GOOGLE_ENTRY_IDS.CLASS, studentInfo.className);
    formData.append(GOOGLE_ENTRY_IDS.SCHOOL, studentInfo.school);
    formData.append(GOOGLE_ENTRY_IDS.SCORE, totalScore);

    try {
      // Guna mode 'no-cors' untuk elak error browser. 
      // Kita tak boleh baca response, tapi data tetap dihantar ke Google.
      await fetch(GOOGLE_FORM_URL, {
        method: 'POST',
        mode: 'no-cors',
        body: formData
      });
      setSubmissionStatus('success');
    } catch (error) {
      console.error("Error submitting form", error);
      setSubmissionStatus('error');
    }
  };

  // --- GAME LOGIC ---
  const restartGame = () => {
    const shuffled = shuffleArray(fullWordList);
    setDeck(shuffled);
    setTotalScore(0);
    setLastRoundScore(null);
    setCurrentWord(null);
    setSubmissionStatus('idle');
    setAppPhase('playing'); // Terus main, tak perlu daftar semula (data murid sama)
  };

  const newStudent = () => {
    setStudentInfo({ name: '', className: '', school: '' });
    setAppPhase('registration');
    const shuffled = shuffleArray(fullWordList);
    setDeck(shuffled);
  };

  const speak = (text, isHint = false) => {
    if (isHint) setListenCount(prev => prev + 1);

    if (audioMode === 'online' && navigator.onLine) {
      try {
        const encodedText = encodeURIComponent(text);
        const audio = new Audio(`https://translate.google.com/translate_tts?ie=UTF-8&q=${encodedText}&tl=ms&client=tw-ob`);
        audio.play().catch(() => speakOffline(text));
      } catch (e) {
        speakOffline(text);
      }
    } else {
      speakOffline(text);
    }
  };

  const speakOffline = (text) => {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'ms-MY'; 
    utterance.rate = 0.8; 
    utterance.pitch = 1.1; 
    const voices = window.speechSynthesis.getVoices();
    const malayVoice = voices.find(v => v.lang === 'ms-MY' || v.lang === 'id-ID'); 
    if (malayVoice) utterance.voice = malayVoice;
    window.speechSynthesis.speak(utterance);
  };

  const spinWheel = () => {
    if (isSpinning || deck.length === 0) return;
    setIsSpinning(true);
    setShowResult(false);
    setLastRoundScore(null);
    
    let counter = 0;
    const interval = setInterval(() => {
      const randomIndex = Math.floor(Math.random() * fullWordList.length);
      setCurrentWord(fullWordList[randomIndex]);
      counter++;
      
      if (counter > 12) { 
        clearInterval(interval);
        const nextWord = deck[0];
        const newDeck = deck.slice(1);
        setCurrentWord(nextWord);
        setDeck(newDeck);
        setIsSpinning(false);
        setShowResult(true);
        setStartTime(Date.now());
        setListenCount(0);
      }
    }, 100);
  };

  const calculateScore = () => {
    if (!startTime) return 0;
    const endTime = Date.now();
    const timeTakenSeconds = (endTime - startTime) / 1000;
    let roundPoints = 100 - (timeTakenSeconds * 2) - (listenCount * 15);
    if (roundPoints > 100) roundPoints = 100;
    if (roundPoints < 10) roundPoints = 10;
    return Math.floor(roundPoints);
  };

  const handleCorrect = () => {
    const points = calculateScore();
    setTotalScore(prev => prev + points);
    setLastRoundScore(points);
    speak("Tahniah! " + currentWord.word, false);
    
    if (deck.length === 0) {
      setTimeout(() => setAppPhase('finished'), 1500);
    } else {
      setShowResult(false);
    }
  };

  // --- RENDER UI ---

  // 1. REGISTRATION SCREEN
  if (appPhase === 'registration') {
    return (
      <div className="min-h-screen bg-gradient-to-b from-sky-300 to-indigo-200 flex items-center justify-center p-4">
        <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden border-8 border-yellow-400">
          <div className="bg-yellow-400 p-6 text-center">
            <Trophy className="w-16 h-16 mx-auto text-white mb-2" />
            <h1 className="text-3xl font-black text-white drop-shadow-md">MISI JUARA 3M</h1>
            <p className="text-yellow-800 font-bold opacity-80">Daftar Pemain</p>
          </div>
          
          <form onSubmit={handleStartGame} className="p-8 space-y-4">
            <div>
              <label className="flex items-center gap-2 text-gray-600 font-bold mb-1 ml-1">
                <User size={18} /> Nama Murid
              </label>
              <input 
                required
                name="name"
                value={studentInfo.name}
                onChange={handleInputChange}
                type="text" 
                placeholder="Contoh: Ali bin Abu"
                className="w-full p-4 bg-gray-50 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:outline-none font-bold text-gray-700"
              />
            </div>

            <div>
              <label className="flex items-center gap-2 text-gray-600 font-bold mb-1 ml-1">
                <GraduationCap size={18} /> Kelas
              </label>
              <input 
                required
                name="className"
                value={studentInfo.className}
                onChange={handleInputChange}
                type="text" 
                placeholder="Contoh: 2 Bestari"
                className="w-full p-4 bg-gray-50 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:outline-none font-bold text-gray-700"
              />
            </div>

            <div>
              <label className="flex items-center gap-2 text-gray-600 font-bold mb-1 ml-1">
                <School size={18} /> Sekolah (Opsyenal)
              </label>
              <input 
                name="school"
                value={studentInfo.school}
                onChange={handleInputChange}
                type="text" 
                placeholder="SK Taman Jaya"
                className="w-full p-4 bg-gray-50 border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:outline-none font-bold text-gray-700"
              />
            </div>

            <button 
              type="submit"
              className="w-full mt-6 bg-gradient-to-r from-blue-500 to-indigo-600 text-white font-black text-xl py-4 rounded-xl shadow-lg transform active:scale-95 transition-all hover:brightness-110"
            >
              MULA MAIN!
            </button>
          </form>
        </div>
      </div>
    );
  }

  // 2. FINISHED SCREEN
  if (appPhase === 'finished') {
    return (
      <div className="min-h-screen bg-gradient-to-b from-sky-300 to-indigo-200 flex items-center justify-center p-4">
        <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl p-8 text-center border-8 border-green-400 animate-in zoom-in duration-300">
          <Trophy className="w-24 h-24 mx-auto text-yellow-400 mb-4 animate-bounce" />
          <h2 className="text-3xl font-black text-gray-800 mb-2">TAHNIAH {studentInfo.name.split(' ')[0].toUpperCase()}!</h2>
          <p className="text-gray-600 mb-6">Misi Selesai!</p>
          
          <div className="bg-yellow-100 p-6 rounded-2xl mb-8 border-2 border-yellow-300">
            <p className="text-sm font-bold text-yellow-700 uppercase tracking-widest">Markah Terkumpul</p>
            <p className="text-6xl font-black text-yellow-600 mt-2">{totalScore}</p>
          </div>

          <div className="space-y-3">
             {/* SUBMIT BUTTON */}
            {submissionStatus === 'success' ? (
              <div className="bg-green-100 text-green-700 p-4 rounded-xl font-bold flex items-center justify-center gap-2">
                <CheckCircle /> Data Telah Disimpan!
              </div>
            ) : (
              <button 
                onClick={submitDataToGoogle}
                disabled={submissionStatus === 'sending'}
                className={`w-full ${submissionStatus === 'sending' ? 'bg-gray-400' : 'bg-indigo-500 hover:bg-indigo-600'} text-white font-bold py-4 rounded-xl shadow-lg flex items-center justify-center gap-2 transition-all`}
              >
                {submissionStatus === 'sending' ? (
                  <>Menghantar...</> 
                ) : (
                  <><Send className="w-5 h-5" /> SIMPAN REKOD GURU</>
                )}
              </button>
            )}

            <div className="flex gap-2 mt-4">
               <button 
                onClick={restartGame}
                className="flex-1 bg-gray-100 text-gray-600 font-bold py-3 rounded-xl border-2 border-gray-200 hover:bg-gray-200"
              >
                Main Semula
              </button>
               <button 
                onClick={newStudent}
                className="flex-1 bg-gray-100 text-gray-600 font-bold py-3 rounded-xl border-2 border-gray-200 hover:bg-gray-200"
              >
                Murid Baru
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 3. PLAYING SCREEN (GAME UI)
  return (
    <div className="min-h-screen bg-gradient-to-b from-sky-300 to-indigo-200 flex flex-col items-center justify-center p-4 font-sans">
      
      {/* Header with Student Info */}
      <header className="w-full max-w-md bg-white/90 backdrop-blur-sm rounded-2xl shadow-xl p-3 mb-4 flex justify-between items-center border-4 border-white">
        <div>
          <h1 className="font-bold text-gray-800 text-sm leading-tight uppercase truncate max-w-[150px]">{studentInfo.name}</h1>
          <p className="text-xs text-blue-600 font-bold">{studentInfo.className} • {deck.length} Kata</p>
        </div>
        <div className="flex flex-col items-end">
           <div className="flex items-center gap-1 bg-yellow-100 px-3 py-1 rounded-full border-2 border-yellow-400 shadow-inner mb-1">
              <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
              <span className="font-black text-lg text-yellow-600">{totalScore}</span>
            </div>
            <button 
                onClick={() => setAudioMode(prev => prev === 'online' ? 'offline' : 'online')}
                className="flex items-center gap-1 text-[10px] text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full"
              >
                {audioMode === 'online' ? <Wifi size={10} className="text-green-600"/> : <WifiOff size={10} />}
                {audioMode === 'online' ? 'Online' : 'Offline'}
             </button>
        </div>
      </header>

      {/* Main Game Area */}
      <main className="w-full max-w-md">
        <div className="bg-white rounded-3xl shadow-2xl overflow-hidden border-8 border-blue-500 relative">
            
            {/* Decoration Lights */}
            <div className="absolute top-0 w-full flex justify-between px-4 py-2">
               <div className="w-3 h-3 rounded-full bg-red-400 animate-pulse"></div>
               <div className="w-3 h-3 rounded-full bg-yellow-400 animate-pulse delay-75"></div>
               <div className="w-3 h-3 rounded-full bg-green-400 animate-pulse delay-150"></div>
               <div className="w-3 h-3 rounded-full bg-blue-400 animate-pulse delay-300"></div>
            </div>

            <div className="p-6 pt-12 text-center">
              
              {/* Wheel Display */}
              <div className="flex justify-center items-center gap-2 mb-4">
                <div className={`w-32 h-40 flex items-center justify-center rounded-2xl border-b-8 border-r-4 shadow-inner transition-all transform ${isSpinning ? 'bg-gray-100 translate-y-2' : 'bg-red-100 border-red-300'}`}>
                  <span className={`text-6xl font-black ${isSpinning ? 'text-gray-300 blur-sm' : 'text-red-600'}`}>
                    {currentWord ? currentWord.s1 : '?'}
                  </span>
                </div>
                <div className={`w-32 h-40 flex items-center justify-center rounded-2xl border-b-8 border-r-4 shadow-inner transition-all transform ${isSpinning ? 'bg-gray-100 translate-y-2' : 'bg-blue-100 border-blue-300'}`}>
                  <span className={`text-6xl font-black ${isSpinning ? 'text-gray-300 blur-sm' : 'text-blue-600'}`}>
                    {currentWord ? currentWord.s2 : '?'}
                  </span>
                </div>
              </div>

              {/* Status Area */}
              <div className="h-28 flex flex-col items-center justify-center">
                {isSpinning ? (
                  <p className="text-xl font-bold text-blue-400 animate-pulse">Sedang Pusing...</p>
                ) : !currentWord ? (
                  <p className="text-gray-400 font-medium">Tekan butang Putar Roda!</p>
                ) : showResult ? (
                  <div className="animate-in fade-in zoom-in duration-300">
                     <div 
                      className="text-6xl mb-1 filter drop-shadow-md cursor-pointer hover:scale-110 transition-transform active:scale-90" 
                      onClick={() => speak(currentWord.word, true)}
                    >
                      {currentWord.icon}
                    </div>
                    <p className="text-xs text-gray-400 font-bold mb-1">Tekan gambar untuk dengar (-15 markah)</p>
                    {listenCount > 0 && (
                      <span className="bg-red-100 text-red-600 text-xs px-2 py-1 rounded-full font-bold">Dengar: {listenCount}x</span>
                    )}
                  </div>
                ) : lastRoundScore !== null ? (
                   <div className="animate-bounce">
                      <p className="text-green-600 font-black text-3xl">+{lastRoundScore} MATA!</p>
                   </div>
                ) : (
                  <p className="text-gray-400">Bersedia...</p>
                )}
              </div>
            </div>

            {/* Controls */}
            <div className="bg-gray-100 p-4 border-t-4 border-gray-200">
              {!showResult || isSpinning ? (
                <button 
                  onClick={spinWheel}
                  disabled={isSpinning}
                  className={`w-full py-4 rounded-xl font-black text-xl shadow-lg transform active:scale-95 transition-all flex items-center justify-center gap-2
                    ${isSpinning ? 'bg-gray-300 text-gray-500 cursor-not-allowed' : 'bg-gradient-to-b from-blue-500 to-blue-700 text-white border-b-4 border-blue-800 hover:brightness-110'}`}
                >
                  <RotateCw className={`w-6 h-6 ${isSpinning ? 'animate-spin' : ''}`} />
                  {isSpinning ? 'PUSING...' : 'PUTAR RODA'}
                </button>
              ) : (
                <div className="space-y-2">
                  <div className="flex gap-2 justify-center text-xs text-gray-500 mb-2">
                    <span className="flex items-center gap-1"><Clock size={12}/> Kiraan Masa Berjalan</span>
                  </div>
                  <button 
                    onClick={handleCorrect}
                    className="w-full bg-gradient-to-b from-green-400 to-green-600 text-white border-b-4 border-green-700 font-bold py-3 rounded-xl shadow-lg flex items-center justify-center gap-2 active:scale-95 hover:brightness-110"
                  >
                    <Sparkles className="w-5 h-5" />
                    SAYA DAH BACA!
                  </button>
                </div>
              )}
            </div>
        </div>
      </main>

      <footer className="mt-8 text-center text-blue-800/60 text-sm font-medium">
        © 2024 Misi Juara 3M
      </footer>
    </div>
  );
}