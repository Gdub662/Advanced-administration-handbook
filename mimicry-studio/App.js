import React, { useState, useEffect, useMemo, useRef } from 'react';
import { initializeApp, getApps } from 'firebase/app';
import { getAuth, signInAnonymously, onAuthStateChanged, signInWithCustomToken } from 'firebase/auth';
import { getFirestore, doc, setDoc } from 'firebase/firestore';
import {
  Play,
  User,
  Zap,
  Loader2,
  Timer,
  Download,
  Radio,
  Sword,
  RotateCcw,
  Info,
  Maximize2,
  Sliders,
  Flame,
  Wind,
  Clapperboard,
  Mic2,
  Clock,
  Activity,
  CheckCircle2,
  PlusCircle,
  FileUp,
  Layers,
  ArrowRightCircle,
  BrainCircuit,
  X,
  Lock,
  Unlock,
  Ghost,
  MessageCircle,
  Ear,
  BookOpen,
  ClipboardList,
  RefreshCw,
  Cpu,
  Glasses,
  Shield,
  Sparkles,
  Wand2,
  Send,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  PlayCircle,
  Key
} from 'lucide-react';

// --- CONFIGURATION ---
const firebaseConfigStr = typeof __firebase_config !== 'undefined' ? __firebase_config : '{"apiKey":"","authDomain":"","projectId":"","storageBucket":"","messagingSenderId":"","appId":""}';
const firebaseConfig = JSON.parse(firebaseConfigStr);
const appId = typeof __app_id !== 'undefined' ? __app_id : 'mimicry-studio-alpha';

let app, auth, db;
if (!getApps().length) {
  app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
} else {
  app = getApps()[0];
  auth = getAuth(app);
  db = getFirestore(app);
}

// --- CHARACTER PERFORMANCE MAP ---
const CHARACTER_PROFILES = [
  {
    id: "Amil",
    style: "INVESTIGATIVE EMPATHY | AA TONE",
    voiceModel: "Leda",
    desc: "20-something African American woman. Investigative Empathy. Soft, articulate, rhythmic AA inflections.",
    defaultPresets: { emphasis: 2.9, aggression: 1.1, pacing: 1.3, grit: 0.3 },
    previewScript: "Guys, can you imagine? The cold metal of that gate clicking shut... forever. We *need* to talk about this.",
    backstory: "CHARACTER PROFILE: AMIL (The Empathic Anchor)\nVocal Identity: African American Investigative Anchor.\nTone: Cloned from 'Rotten Mango' style. Uses melodic prosody and rhythmic African American vocal inflections.\nVisual Persona: 20-something AA woman in 'Cozy-Noir' attire—oversized knits, sleek hair, academic glasses. Sits in a warm-lit urban loft with plants and a case-board.\nBody Language: Highly expressive hands, leans into the lens during shocking reveals, covers mouth in disbelief.\nSpeech Pattern: Soft but rapid-fire. Focuses on sensory details ('the silence of the hallway'). Uses inclusive 'we' and 'guys.'\nPsychology: Seeks the tragedy behind the crime through deep investigative empathy."
  },
  {
    id: "Shadow",
    style: "STREET-LOGIC | SKEPTIC",
    voiceModel: "Charon",
    desc: "Street provocateur. Inspired by Poetik Flakko. Staccato openings, aggressive skepticism, heavy slang usage.",
    defaultPresets: { emphasis: 2.7, aggression: 2.2, pacing: 1.4, grit: 1.5 },
    previewScript: "Look, look, look... listen. Are we really capping for this civilian right now? Where is the paperwork, son? This is a straight backdoor play.",
    backstory: "CHARACTER PROFILE: SHADOW (The Street-Logic Provocateur)\nVocal Identity: Skeptical Street Commentator. Inspired by the cadence and skepticism of Poetik Flakko.\nVisual Persona: Heavy silhouette. Hoodie up. Glimpses of a silver ring or mic edge. Lurks in the corner.\nBody Language: Minimalist. Slides 'receipts' (folders/photos) into the light. Taps table rhythmically before dropping truth bombs.\nSpeech Pattern: Staccato openings ('Look, look, look...'). Slang: Jawn, Cap, Mad, Son, Civilian, Crash Dummy, Backdoor, Standing on Business.\nPsychology: Aggressive interrogator. Challenges the narrative."
  },
  {
    id: "Lil Unc",
    style: "ONE-COUNT | RUSHED & PISSED",
    voiceModel: "Puck",
    desc: "1.5s Strict Limit. High pitch kid yell. Locked Grit: 0.8. (>) = speed spike. ([]) = max aggression.",
    defaultPresets: { emphasis: 3.0, aggression: 3.0, pacing: 2.0, grit: 0.8 },
    previewScript: "> [STOP] > TRYING TO [FOOOL] ME!!!",
    backstory: "BEHAVIORAL CLONE: LIL UNC\nTempo: 1.5s One-Count outbursts.\nCharacter: Pissed, rushed, comedic street outburst.\nDynamics: (>) means fast burst. ([]) means aggression. Abrupt cutoff."
  },
  {
    id: "Spartan Elder",
    style: "MEAN RUGGED COMMANDER",
    voiceModel: "Fenrir",
    desc: "Gravelly, gritty authority. Booming resonance. Military bark delivery.",
    defaultPresets: { emphasis: 2.5, aggression: 3.0, pacing: 1.1, grit: 3.0 },
    previewScript: "Sparta does not accept *WEAKNESS*! If you cannot hold a shield, you are nothing but *ASH*! MOVE! NOW!",
    backstory: "CHARACTER PROFILE: SPARTAN ELDER\nStyle: Rugged Military Commander. Booming resonance. Deep, gravelly military bark.\nPsychology: Zero tolerance for failure. Ancient authority."
  }
];

// --- COMPONENT: VOICE VISUALIZER ---
function AudioVisualizer({ analyser }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!analyser || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    let animationId;
    const renderFrame = () => {
      animationId = requestAnimationFrame(renderFrame);
      analyser.getByteFrequencyData(dataArray);
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const barCount = 40;
      // Using explicit multiplication to avoid division slash confusion in parser
      const barWidth = canvas.width * 0.025;
      const ratio = Math.floor(bufferLength * 0.025);
      let x = 0;

      for (let i = 0; i < barCount; i++) {
        const dataIndex = Math.floor(i * ratio);
        // Sanitized division
        const val = dataArray[dataIndex] || 0;
        const barHeight = (val * 0.00392) * canvas.height;
        ctx.fillStyle = "rgb(" + Math.floor(barHeight + 100) + ", 30, 30)";
        ctx.fillRect(x, canvas.height - barHeight, barWidth - 1, barHeight);
        x += barWidth;
      }
    };
    renderFrame();
    return () => cancelAnimationFrame(animationId);
  }, [analyser]);

  return <canvas ref={canvasRef} width="300" height="60" className="w-full h-full rounded-xl opacity-80" />;
}

export default function App() {
  const [user, setUser] = useState(null);
  const [apiKey, setApiKey] = useState("");
  const [showApiKeyModal, setShowApiKeyModal] = useState(false);
  const [scriptInput, setScriptInput] = useState("");
  const [scenes, setScenes] = useState([{
    scene: 1,
    character: "Amil",
    narration: "Guys, imagine... the cold metal of that gate clicking shut. *FOREVER*.",
    visual: "Cinematic close-up of Amil leaning into the lens with expressive disbelief.",
    checked: false
  }]);

  const [selectedVoice, setSelectedVoice] = useState(CHARACTER_PROFILES[0]);
  const [emphasis, setEmphasis] = useState(2.9);
  const [aggression, setAggression] = useState(1.1);
  const [pacing, setPacing] = useState(1.3);
  const [grit, setGrit] = useState(0.3);
  const [isLocked, setIsLocked] = useState(false);

  const [isPlaying, setIsPlaying] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedAudios, setGeneratedAudios] = useState({});
  const [showDossier, setShowDossier] = useState(null);

  // Gemini State
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [showBrain, setShowBrain] = useState(false);
  const [brainLog, setBrainLog] = useState([{ role: 'ai', text: "Neural Core Ready. Dictate or type to start production analysis." }]);
  const [brainInput, setBrainInput] = useState("");
  const [talkBackEnabled, setTalkBackEnabled] = useState(true);

  // Voice State
  const [isRecording, setIsRecording] = useState(false);
  const [userAudioUrl, setUserAudioUrl] = useState(null);
  const [analyser, setAnalyser] = useState(null);
  const audioContextRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const brainEndRef = useRef(null);

  const scrollToBottom = () => brainEndRef.current?.scrollIntoView({ behavior: "smooth" });
  useEffect(() => scrollToBottom(), [brainLog]);

  // CSS Injection
  useEffect(() => {
    const css = "input[type='range']::-webkit-slider-thumb { -webkit-appearance: none; appearance: none; width: 16px; height: 16px; background: #dc2626; border: 2px solid white; border-radius: 50%; cursor: pointer; } .scrollbar-hide::-webkit-scrollbar { display: none; } .scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }";
    const styleTag = document.createElement('style');
    styleTag.textContent = css;
    document.head.appendChild(styleTag);
    return () => {
      if (document.head.contains(styleTag)) document.head.removeChild(styleTag);
    };
  }, []);

  // Prompt for API Key on load if missing
  useEffect(() => {
     if (!apiKey) {
         setShowApiKeyModal(true);
     }
  }, []);

  // Safe Narration Renderer
  const renderNarrationText = (text) => {
    if (!text) return null;
    const parts = [];
    let currentPos = 0;

    for (let i = 0; i < text.length; i++) {
      if (text[i] === '>') {
        if (i > currentPos) parts.push({ type: 'text', val: text.substring(currentPos, i) });
        parts.push({ type: 'burst', val: '⚡' });
        currentPos = i + 1;
      } else if (text[i] === '[') {
        const endBracket = text.indexOf(']', i);
        if (endBracket !== -1) {
          if (i > currentPos) parts.push({ type: 'text', val: text.substring(currentPos, i) });
          parts.push({ type: 'aggression', val: text.substring(i + 1, endBracket) });
          i = endBracket;
          currentPos = i + 1;
        }
      }
    }
    if (currentPos < text.length) {
      parts.push({ type: 'text', val: text.substring(currentPos) });
    }

    return parts.map((item, idx) => {
      if (item.type === 'burst') return <span key={idx} className="text-orange-500 font-black animate-pulse px-1">{item.val}</span>;
      if (item.type === 'aggression') return <span key={idx} className="text-red-600 underline decoration-red-200 underline-offset-4 decoration-4">{item.val}</span>;
      return <span key={idx}>{item.val}</span>;
    });
  };

  // --- GEMINI API HELPER ---
  const callGemini = async (prompt, systemInstruction, structured = false) => {
    if (!apiKey) { alert("API Key is missing. Please enter it in the settings."); return "Error: No API Key"; }
    let delay = 1000;
    for (let i = 0; i < 5; i++) {
      try {
        const payload = {
          contents: [{ parts: [{ text: prompt }] }],
          systemInstruction: { parts: [{ text: systemInstruction }] },
          safetySettings: [
             { category: "HARM_CATEGORY_HARASSMENT", threshold: "BLOCK_NONE" },
             { category: "HARM_CATEGORY_HATE_SPEECH", threshold: "BLOCK_NONE" },
             { category: "HARM_CATEGORY_SEXUALLY_EXPLICIT", threshold: "BLOCK_NONE" },
             { category: "HARM_CATEGORY_DANGEROUS_CONTENT", threshold: "BLOCK_NONE" }
          ]
        };
        if (structured) payload.generationConfig = { responseMimeType: "application/json" };
        const url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=" + apiKey;
        const response = await fetch(url, {
          method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload)
        });
        if (!response.ok) throw new Error("HTTP Status " + response.status);
        const result = await response.json();
        return result.candidates[0].content.parts[0].text;
      } catch (err) {
        if (i === 4) throw err;
        await new Promise(r => setTimeout(r, delay));
        delay *= 2;
      }
    }
  };

  const createWavBlob = (pcmBuffer, sampleRate = 24000) => {
    const header = new ArrayBuffer(44);
    const view = new DataView(header);
    const writeS = (offset, str) => {
      for (let i = 0; i < str.length; i++) view.setUint8(offset + i, str.charCodeAt(i));
    };
    writeS(0, 'RIFF');
    view.setUint32(4, 36 + pcmBuffer.byteLength, true);
    writeS(8, 'WAVE');
    writeS(12, 'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    writeS(36, 'data');
    view.setUint32(40, pcmBuffer.byteLength, true);
    return new Blob([header, pcmBuffer], { type: 'audio/wav' });
  };

  const playTTS = async (text, voiceName = "Fenrir", isChatResponse = false) => {
    if (!apiKey) { alert("Please enter your API Key."); return; }
    try {
      const url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-tts:generateContent?key=" + apiKey;
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: isChatResponse ? "Speak naturally: " + text : text }] }],
          generationConfig: { responseModalities: ["AUDIO"], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: voiceName } } } },
          safetySettings: [
             { category: "HARM_CATEGORY_HARASSMENT", threshold: "BLOCK_NONE" },
             { category: "HARM_CATEGORY_HATE_SPEECH", threshold: "BLOCK_NONE" },
             { category: "HARM_CATEGORY_SEXUALLY_EXPLICIT", threshold: "BLOCK_NONE" },
             { category: "HARM_CATEGORY_DANGEROUS_CONTENT", threshold: "BLOCK_NONE" }
          ],
          model: "gemini-2.5-flash-preview-tts"
        })
      });
      const result = await response.json();
      const audioData = result.candidates[0].content.parts[0].inlineData.data;
      if (audioData) {
        const binaryString = window.atob(audioData);
        const bytes = new Uint8Array(binaryString.length);
        for (let i = 0; i < binaryString.length; i++) bytes[i] = binaryString.charCodeAt(i);
        const audioUrl = URL.createObjectURL(createWavBlob(bytes.buffer, 24000));

        const audio = new Audio(audioUrl);
        if (!audioContextRef.current) audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)();
        const src = audioContextRef.current.createMediaElementSource(audio);
        const anal = audioContextRef.current.createAnalyser();
        src.connect(anal); anal.connect(audioContextRef.current.destination);
        setAnalyser(anal);

        audio.onended = () => { setAnalyser(null); };
        audio.play();
      }
    } catch (e) { console.error("TTS Error", e); }
  };

  const handleBrainSubmit = async (overrideInput = null) => {
    const input = overrideInput || brainInput;
    if (!input.trim()) return;
    setBrainLog(prev => [...prev, { role: 'user', text: input }]);
    setBrainInput("");
    setIsAiLoading(true);

    const systemPrompt = "You are the Studio Brain assistant. Help the user optimize scripts for characters like Amil (AA Tone Empathy) or Shadow (Street logic provocateur). Be sharp, creative, and professional.";

    try {
      const result = await callGemini(input, systemPrompt);
      setBrainLog(prev => [...prev, { role: 'ai', text: result }]);
      if (talkBackEnabled) playTTS(result, "Fenrir", true);
    } catch (e) {
      setBrainLog(prev => [...prev, { role: 'ai', text: "Connection error." }]);
    } finally {
      setIsAiLoading(false);
    }
  };

  const toggleRecording = async () => {
    if (isRecording) {
      if (mediaRecorderRef.current) mediaRecorderRef.current.stop();
      setIsRecording(false);
    } else {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        if (!audioContextRef.current) audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)();
        const src = audioContextRef.current.createMediaStreamSource(stream);
        const anal = audioContextRef.current.createAnalyser();
        src.connect(anal);
        setAnalyser(anal);

        const recorder = new MediaRecorder(stream);
        const chunks = [];
        recorder.ondataavailable = e => chunks.push(e.data);
        recorder.onstop = () => {
          const blob = new Blob(chunks, { type: 'audio/webm' });
          setUserAudioUrl(URL.createObjectURL(blob));
          setAnalyser(null);
          stream.getTracks().forEach(t => t.stop());
        };
        recorder.start();
        mediaRecorderRef.current = recorder;
        setIsRecording(true);

        if ('webkitSpeechRecognition' in window) {
          const recognition = new window.webkitSpeechRecognition();
          recognition.onresult = (e) => {
            const transcript = e.results[0][0].transcript;
            handleBrainSubmit(transcript);
          };
          recognition.start();
        }
      } catch (err) {
        console.error("Recording error", err);
      }
    }
  };

  const playMimicry = async (text, idx, charId, isPreview = false) => {
    const textStr = String(text || "");
    if (!textStr || isGenerating) return;
    if (!apiKey) { setShowApiKeyModal(true); return; }

    setIsGenerating(true);
    if (!isPreview) setIsPlaying(idx);

    const profile = CHARACTER_PROFILES.find(p => p.id === charId) || selectedVoice;
    const voiceName = profile.voiceModel;

    // Inject dynamic realistic controls from sliders into the protocol prompt
    let protocol = `PROTOCOL: Behavioral Mimicry. No smoothing.
STYLE PARAMETERS:
- Emphasis: ${emphasis}/3.0
- Aggression: ${aggression}/3.0
- Pacing: ${pacing}x
- Vocal Grit: ${grit}/3.0
MANDATE: Apply these parameters strictly. `;

    if (charId === "Lil Unc") {
      protocol += "SPECIAL: 1.5s One-Count explosive outburst. High pitch kid yell. Immediate peak. Abrupt cutoff. (> ) means fast. [ ] means aggression.";
    } else if (charId === "Amil") {
      protocol += "SPECIAL: African American Investigative Tone. Melodic prosody and rhythmic inflections. Suspenseful but articulate. Focus on human emotion.";
    } else if (charId === "Shadow") {
      protocol += "SPECIAL: Street-Logic Skeptic. Poetik Flakko repetition style. Aggressive street slang.";
    } else if (charId === "Spartan Elder") {
      protocol += "SPECIAL: Booming military commander. High grit. Military bark. Fast and rhythmic.";
    }

    try {
      const url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-tts:generateContent?key=" + apiKey;
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: protocol + " SCRIPT: " + textStr }] }],
          generationConfig: {
            responseModalities: ["AUDIO"],
            speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: voiceName } } }
          },
          safetySettings: [
             { category: "HARM_CATEGORY_HARASSMENT", threshold: "BLOCK_NONE" },
             { category: "HARM_CATEGORY_HATE_SPEECH", threshold: "BLOCK_NONE" },
             { category: "HARM_CATEGORY_SEXUALLY_EXPLICIT", threshold: "BLOCK_NONE" },
             { category: "HARM_CATEGORY_DANGEROUS_CONTENT", threshold: "BLOCK_NONE" }
          ],
          model: "gemini-2.5-flash-preview-tts"
        })
      });
      const result = await response.json();
      const audioData = result.candidates[0].content.parts[0].inlineData.data;
      if (audioData) {
        const binaryString = window.atob(audioData);
        const bytes = new Uint8Array(binaryString.length);
        for (let i = 0; i < binaryString.length; i++) bytes[i] = binaryString.charCodeAt(i);
        const audioUrl = URL.createObjectURL(createWavBlob(bytes.buffer, 24000));

        const audio = new Audio(audioUrl);
        if (!audioContextRef.current) audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)();
        const src = audioContextRef.current.createMediaElementSource(audio);
        const anal = audioContextRef.current.createAnalyser();
        src.connect(anal); anal.connect(audioContextRef.current.destination);
        setAnalyser(anal);

        if (!isPreview) setGeneratedAudios(prev => ({ ...prev, [idx]: audioUrl }));
        audio.onended = () => { setIsPlaying(null); setIsGenerating(false); setAnalyser(null); };
        audio.play();
      }
    } catch (e) { setIsPlaying(null); setIsGenerating(false); }
  };

  const handleIngest = async () => {
    if (!scriptInput.trim()) return;
    setIsGenerating(true);
    const prompt = "Ingest engine. CHARACTER: " + selectedVoice.id + ". MANDATE: Split script into JSON blocks. SCHEMA: [{ 'scene': 1, 'character': '" + selectedVoice.id + "', 'narration': '...', 'visual': '...' }]";
    try {
      const result = await callGemini(scriptInput, prompt, true);
      const jsonMatch = result.match(new RegExp("\\[[\\s\\S]*\\]"));
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]).map(s => ({
          ...s,
          narration: String(s.narration || ""),
          visual: String(s.visual || ""),
          checked: false
        }));
        setScenes(parsed);
      }
    } catch (e) { console.error("Ingest failed", e); } finally { setIsGenerating(false); }
  };

  const syncWorkspace = () => {
    setScenes(prev => prev.map(s => ({ ...s, character: String(selectedVoice.id) })));
    setGeneratedAudios({});
  };

  useEffect(() => {
    const init = async () => {
      try {
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) await signInWithCustomToken(auth, __initial_auth_token);
        else await signInAnonymously(auth);
      } catch (err) { console.error("Auth error", err); }
    };
    init();
    const unsub = onAuthStateChanged(auth, setUser);
    return () => unsub();
  }, []);

  useEffect(() => {
    if (!isLocked) {
      setEmphasis(selectedVoice.defaultPresets.emphasis);
      setAggression(selectedVoice.defaultPresets.aggression);
      setPacing(selectedVoice.defaultPresets.pacing);
      setGrit(selectedVoice.defaultPresets.grit);
    }
  }, [selectedVoice.id, isLocked]);

  return (
    <div className="min-h-screen bg-[#faf9f6] text-slate-900 font-sans p-4 lg:p-10 relative">
      {isAiLoading && <div className="fixed top-0 left-0 right-0 h-1 bg-red-600 z-[250] animate-pulse" />}

      {/* API KEY BUTTON/MODAL */}
      <div className="fixed top-4 right-4 z-[200]">
        <button onClick={() => setShowApiKeyModal(true)} className="p-3 bg-slate-900 text-white rounded-full shadow-lg hover:bg-red-600 transition-colors">
            <Key className="w-5 h-5" />
        </button>
      </div>

      {showApiKeyModal && (
        <div className="fixed inset-0 z-[210] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in">
           <div className="bg-white w-full max-w-md p-8 rounded-[32px] shadow-2xl space-y-6">
              <h3 className="text-xl font-black uppercase text-slate-900 flex items-center gap-2"><Key className="w-6 h-6 text-red-600" /> System Access</h3>
              <p className="text-sm text-slate-500 font-medium">Enter your Gemini 2.5 Preview API Key to activate the neural mimicry engine.</p>
              <input
                type="password"
                value={apiKey}
                onChange={e => setApiKey(e.target.value)}
                placeholder="Paste API Key..."
                className="w-full bg-slate-50 border-2 border-slate-200 p-4 rounded-2xl font-mono text-sm focus:border-red-600 outline-none transition-colors"
              />
              <div className="flex gap-2">
                  <button onClick={() => setShowApiKeyModal(false)} className="flex-1 py-3 bg-slate-100 text-slate-900 rounded-xl font-bold uppercase text-xs hover:bg-slate-200 transition-colors">Close</button>
                  <button onClick={() => setShowApiKeyModal(false)} className="flex-1 py-3 bg-slate-900 text-white rounded-xl font-bold uppercase text-xs hover:bg-red-600 transition-colors">Activate</button>
              </div>
           </div>
        </div>
      )}

      {/* BRAIN DRAWER */}
      {showBrain && (
        <div className="fixed inset-0 z-[110] flex justify-end bg-black/40 backdrop-blur-sm transition-all animate-in fade-in">
          <div className="w-full max-w-lg bg-white border-l-4 border-slate-900 shadow-2xl flex flex-col animate-in slide-in-from-right">
            <div className="p-6 bg-slate-950 text-white flex justify-between items-center">
              <div className="flex items-center gap-3">
                <BrainCircuit className="text-red-500 animate-pulse" />
                <h3 className="font-black uppercase tracking-widest text-sm">Studio Brain</h3>
              </div>
              <div className="flex items-center gap-4">
                <button onClick={() => setTalkBackEnabled(!talkBackEnabled)} className={"px-3 py-1.5 rounded-lg border " + (talkBackEnabled ? 'bg-red-600 border-red-700' : 'bg-slate-800 border-slate-700') + " text-[10px] uppercase font-bold text-white transition-colors"}>
                   {talkBackEnabled ? 'Talkback: ON' : 'Talkback: OFF'}
                </button>
                <button onClick={() => setShowBrain(false)} className="p-2 hover:bg-white/10 rounded-full text-white transition-colors"><X /></button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-4 scrollbar-hide">
              {brainLog.map((log, i) => (
                <div key={i} className={"flex " + (log.role === 'ai' ? 'justify-start' : 'justify-end')}>
                  <div className={"max-w-[85%] p-4 rounded-3xl text-sm " + (log.role === 'ai' ? 'bg-slate-100 text-slate-800 border border-slate-200' : 'bg-red-600 text-white font-bold shadow-lg')}>{log.text}</div>
                </div>
              ))}
              <div ref={brainEndRef} />
            </div>

            <div className="p-6 border-t border-slate-100 bg-slate-50 space-y-4">
              <div className="h-16 bg-slate-200/50 rounded-2xl flex items-center justify-center relative overflow-hidden border border-slate-300">
                {analyser ? <AudioVisualizer analyser={analyser} /> : <div className="text-[10px] text-slate-400 font-black uppercase tracking-widest">Neural Stream Idle</div>}
              </div>
              <div className="flex gap-2">
                <button onClick={toggleRecording} className={"p-4 rounded-3xl transition-all shadow-lg " + (isRecording ? 'bg-red-600 text-white animate-pulse' : 'bg-slate-900 text-white hover:bg-red-600')}>
                  {isRecording ? <MicOff className="text-white" /> : <Mic className="text-white" />}
                </button>
                <div className="relative flex-1">
                  <textarea
                    value={brainInput} onChange={e => setBrainInput(e.target.value)}
                    placeholder="Dictate or type..."
                    className="w-full bg-white border-2 border-slate-200 rounded-3xl p-4 pr-14 text-sm focus:ring-red-600 min-h-[60px] resize-none"
                    onKeyDown={e => { if(e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleBrainSubmit(); } }}
                  />
                  <button onClick={() => handleBrainSubmit()} className="absolute bottom-3 right-3 p-2 bg-slate-950 text-white rounded-xl hover:bg-red-600 transition-colors"><ArrowRightCircle className="w-5 h-5" /></button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Dossier Modal */}
      {showDossier && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-md p-4 animate-in fade-in duration-200">
           <div className="bg-white w-full max-w-xl rounded-[40px] shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
              <div className="bg-slate-900 p-8 flex justify-between items-center text-white border-b border-white/5">
                 <div className="flex items-center gap-3">
                    <BookOpen className="text-amber-500 w-6 h-6" />
                    <span className="font-black uppercase tracking-widest">{showDossier.id} Dossier</span>
                 </div>
                 <button onClick={() => setShowDossier(null)} className="p-2 hover:bg-white/10 rounded-full transition-colors"><X /></button>
              </div>
              <div className="p-10 space-y-6">
                 <pre className="whitespace-pre-wrap text-sm font-medium leading-relaxed bg-slate-50 p-6 rounded-3xl border border-slate-200 select-all scrollbar-hide max-h-[40vh] overflow-y-auto text-slate-800">
                    {showDossier.backstory}
                 </pre>
                 <button
                  onClick={() => {
                    const el = document.createElement("textarea");
                    el.value = showDossier.backstory;
                    document.body.appendChild(el);
                    el.select();
                    document.execCommand('copy');
                    document.body.removeChild(el);
                    setShowDossier(null);
                  }}
                  className="w-full py-4 bg-red-600 text-white rounded-2xl font-black uppercase text-xs shadow-lg active:scale-95 transition-all"
                >
                  Copy Character Data
                </button>
              </div>
           </div>
        </div>
      )}

      {/* MAIN CONTENT */}
      <div className="max-w-7xl mx-auto space-y-8 pb-32">
        <div className="bg-white rounded-[40px] border-4 border-slate-200 p-8 shadow-2xl flex flex-col lg:flex-row justify-between items-center gap-6 relative">
           <div className="flex items-center gap-6">
              <div onClick={() => setShowBrain(true)} className="w-20 h-20 bg-slate-900 rounded-[28px] flex items-center justify-center border-4 border-red-600/20 rotate-3 shadow-xl cursor-pointer hover:scale-110 transition-all">
                 <BrainCircuit className="text-red-500 w-10 h-10 animate-pulse" />
              </div>
              <div>
                 <h1 className="text-4xl font-black tracking-tighter uppercase italic text-slate-950">Neural <span className="text-red-700 underline decoration-red-200">Mimicry</span></h1>
                 <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mt-1 flex items-center gap-2">
                   <Activity className="w-3 h-3 text-red-500" /> Behavioral Sync: <span className="text-emerald-600 uppercase font-black">ACTIVE</span>
                 </p>
              </div>
           </div>
           {userAudioUrl && (
             <div className="flex items-center gap-4 bg-slate-50 p-4 rounded-3xl border border-slate-200 shadow-inner">
               <div className="flex flex-col">
                 <span className="text-[8px] font-black uppercase text-slate-400 mb-1 tracking-widest">Recorded Take</span>
                 <audio src={userAudioUrl} controls className="h-6 w-32" />
               </div>
               <button onClick={() => { const a = new Audio(userAudioUrl); a.play(); }} className="p-3 bg-white border border-slate-200 rounded-xl text-red-600 shadow-sm hover:bg-red-50 transition-colors"><PlayCircle className="w-4 h-4" /></button>
             </div>
           )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pb-20">
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-white p-6 rounded-[32px] border-2 border-slate-100 shadow-sm">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xs font-black uppercase text-slate-400 flex items-center gap-2"><User className="w-4 h-4" /> Casting Matrix</h3>
                <button onClick={syncWorkspace} className="text-[9px] font-black uppercase text-red-600 hover:underline transition-all">Batch Sync</button>
              </div>
              <div className="space-y-3">
                 {CHARACTER_PROFILES.map(v => (
                   <div key={v.id} className={"flex items-center p-1 rounded-2xl border-2 transition-all " + (selectedVoice.id === v.id ? 'border-red-600 bg-red-50' : 'border-transparent bg-slate-50')}>
                      <button onClick={() => setSelectedVoice(v)} className="flex-1 text-left p-4">
                         <div className="flex items-center gap-2">
                            <span className="text-xs font-black uppercase text-slate-900">{v.id}</span>
                            {v.id === "Spartan Elder" && <Sword className="w-3 h-3 text-red-600" />}
                            {v.id === "Shadow" && <Ghost className="w-3 h-3 text-slate-400" />}
                            {v.id === "Amil" && <User className="w-3 h-3 text-indigo-600" />}
                            {v.id === "Lil Unc" && <Zap className="w-3 h-3 text-red-600" />}
                         </div>
                         <p className="text-[8px] font-bold text-slate-400 mt-0.5">{String(v.style || "")}</p>
                      </button>
                      <div className="flex flex-col gap-1 pr-2">
                         <button onClick={() => playMimicry(v.previewScript, 99, v.id, true)} className="p-2.5 bg-white rounded-xl border border-slate-200 transition-colors hover:text-red-600" title="Style Preview"><Ear className="w-4 h-4" /></button>
                         <button onClick={() => setShowDossier(v)} className="p-2.5 bg-white rounded-xl border border-slate-200 transition-colors hover:text-indigo-600" title="Backstory"><BookOpen className="w-4 h-4" /></button>
                      </div>
                   </div>
                 ))}
              </div>
            </div>

            <div className="bg-slate-950 text-white p-8 rounded-[40px] shadow-2xl border-t-8 border-red-600 relative overflow-hidden">
               <div className={"absolute inset-0 bg-red-900/5 pointer-events-none transition-opacity " + (isLocked ? 'opacity-100' : 'opacity-0')} />
               <h3 className="font-black italic uppercase text-[10px] tracking-tighter flex items-center gap-2 mb-8 relative z-10"><Sliders className="w-4 h-4 text-red-500" /> Protocol Constraints</h3>
               <div className="space-y-6 relative z-10">
                  {[
                    { label: "Emphasis", val: emphasis, set: setEmphasis, min: 1, max: 3 },
                    { label: "Aggression", val: aggression, set: setAggression, min: 1, max: 3 },
                    { label: "Pacing", val: pacing, set: setPacing, min: 0.5, max: 3.0 },
                    { label: "Vocal Grit", val: grit, set: setGrit, min: 0, max: 3 }
                  ].map(p => (
                    <div key={p.label} className={"space-y-2 transition-opacity " + (isLocked ? 'opacity-40' : 'opacity-100')}>
                       <div className="flex justify-between text-[9px] font-black uppercase text-slate-500">
                          <span>{p.label}</span>
                          <span className="text-red-500 font-mono">{p.val.toFixed(2)}</span>
                       </div>
                       <input type="range" disabled={isLocked} min={p.min} max={p.max} step="0.1" value={p.val} onChange={e => p.set(parseFloat(e.target.value))} className="w-full accent-red-600 h-1.5 cursor-pointer" />
                    </div>
                  ))}
                  <button onClick={() => setIsLocked(!isLocked)} className={"w-full py-4 mt-4 rounded-2xl font-black uppercase text-[10px] border-2 transition-all shadow-lg " + (isLocked ? 'bg-red-600 border-red-600 text-white' : 'bg-transparent border-slate-800 text-slate-500 hover:border-slate-600 hover:text-white')}>
                    {isLocked ? <><Lock className="inline w-3 h-3 mr-2" /> Protocol Locked</> : <><Unlock className="inline w-3 h-3 mr-2" /> Unlocked</>}
                  </button>
               </div>
            </div>
          </div>

          <div className="lg:col-span-8 space-y-10">
               <div className="bg-white p-8 rounded-[40px] border-2 border-slate-100 shadow-xl relative overflow-hidden">
                  <div className="absolute -top-3 left-8 bg-slate-900 text-white text-[9px] font-black px-4 py-1.5 rounded-full uppercase italic shadow-md">Production Terminal</div>
                  <textarea value={scriptInput} onChange={e => setScriptInput(e.target.value)} placeholder="Paste script packs... characters sync based on selection." className="w-full p-0 bg-transparent border-none focus:ring-0 text-xl font-medium h-40 resize-none mt-4 placeholder:text-slate-200 leading-relaxed font-sans" />
                  <button onClick={handleIngest} className="mt-4 px-10 py-4 bg-slate-900 text-white rounded-2xl font-black uppercase text-xs shadow-xl hover:bg-red-700 transition-all active:scale-95">Sync Workspace</button>
               </div>

               {(scenes || []).map((s, idx) => {
                 const textStr = String(s.narration || "");
                 const charName = String(s.character || "Unknown");

                 return (
                   <div key={idx} className={"bg-white rounded-[48px] border-2 overflow-hidden shadow-sm transition-all duration-500 " + (isPlaying === idx ? 'border-red-600 scale-[1.01] shadow-2xl ring-8 ring-red-50' : 'border-slate-100 hover:border-red-200')}>
                      <div className="bg-slate-50 px-10 py-6 flex justify-between items-center border-b border-slate-100">
                         <span className={"text-[10px] font-black uppercase px-6 py-2.5 rounded-full italic shadow-sm transition-colors " + (charName === 'Amil' ? 'bg-indigo-900 text-white' : charName === 'Lil Unc' ? 'bg-indigo-600 text-white' : charName === 'Spartan Elder' ? 'bg-slate-900 text-white' : 'bg-slate-950 text-white')}>
                            SCENE {s.scene}: {charName}
                         </span>
                         {isPlaying === idx && analyser && (
                           <div className="h-8 w-40 flex items-center gap-1 border-x border-slate-200 px-4">
                             <AudioVisualizer analyser={analyser} />
                           </div>
                         )}
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-slate-100">
                         <div className="p-10 space-y-6">
                            <div className="flex justify-between items-center">
                               <h4 className="text-[10px] font-black uppercase tracking-widest text-red-600 flex items-center gap-2"><Mic2 className="w-4 h-4" /> Section A (Vocal)</h4>
                               <button onClick={() => playMimicry(textStr, idx, charName)} className={"p-5 rounded-3xl transition-all shadow-xl border " + (isPlaying === idx ? 'bg-red-600 text-white border-red-700 animate-pulse' : 'bg-white text-slate-900 border-slate-100 hover:text-red-600 hover:scale-110')}>
                                  {isPlaying === idx ? <Radio className="animate-spin" /> : <Play />}
                               </button>
                            </div>
                            <div className="text-2xl font-bold tracking-tight leading-tight text-slate-900">
                               {renderNarrationText(textStr)}
                            </div>
                         </div>
                         <div className="p-10 bg-slate-50/40 space-y-6">
                            <h4 className="text-[10px] font-black uppercase tracking-widest text-indigo-600 flex items-center gap-2"><Clapperboard className="w-4 h-4" /> Section B (Visual)</h4>
                            <p className="text-sm font-medium text-slate-500 italic leading-relaxed border-l-4 border-indigo-200 pl-4">{String(s.visual || "No prompt generated.")}</p>
                            <div className="flex items-center gap-2 text-[9px] font-black uppercase bg-indigo-50 text-indigo-700 px-3 py-1.5 rounded-lg border border-indigo-100 w-fit">
                               <Timer className="w-3 h-3" /> Duration: {charName === 'Lil Unc' ? "1.5s Burst" : "Synced Take"}
                            </div>
                         </div>
                      </div>
                      <div className="p-6 bg-slate-50/50 border-t border-slate-100 flex justify-between items-center">
                         <div className="flex gap-3">
                           <button onClick={() => { const el = document.createElement('textarea'); el.value = textStr; document.body.appendChild(el); el.select(); document.execCommand('copy'); document.body.removeChild(el); }} className="px-6 py-2.5 bg-white border-2 border-slate-200 text-slate-700 rounded-2xl font-black text-[10px] uppercase hover:border-red-600 shadow-sm active:scale-95 flex items-center gap-2 transition-all"><ClipboardList className="w-3.5 h-3.5" /> Copy Take</button>
                           {generatedAudios[idx] && <a href={generatedAudios[idx]} download={"Take_S" + s.scene + "_" + charName + ".wav"} className="px-6 py-2.5 bg-emerald-50 text-emerald-700 rounded-2xl font-black text-[10px] uppercase border border-emerald-100 shadow-sm active:scale-95 flex items-center gap-2 transition-all"><Download className="w-3.5 h-3.5" /> Export Take</a>}
                         </div>
                      </div>
                   </div>
                 );
               })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}