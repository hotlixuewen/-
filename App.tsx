
import React, { useState, useCallback, useRef } from 'react';
import { VoiceName, AudioGenerationResult } from './types';
import { generateSpeech } from './services/geminiService';

const DEFAULT_ARTICLE = `Article 3: A Journey to the West
Last summer, my friends and I planned a trip to a small village in the west. We wanted to escape the noise of the city and breathe some fresh air.
We traveled by train. Through the window, the scenery changed from tall buildings to green fields. We saw farmers working on the land, and sheep eating grass near a river. The sky was so blue, and the clouds were purely white.
When we arrived, the sun was going down. The village sat at the foot of a high mountain. There were no computers or telephones there. Everything was peaceful and quiet.
In the evening, we set up a tent near the forest. The moon rose, shining its silver light over the trees. We could hear the sound of insects and the wind blowing through the leaves.
"Look at the stars," said Mike, pointing to the heavens. "They are brighter here than in town."
We lay on the ground, sharing stories about our dreams. That night, I slept better than I had in years. Nature has a magical power to heal the mind. It reminds us that sometimes, we need to stop and just enjoy the beauty around us.`;

export default function App() {
  const [text, setText] = useState(DEFAULT_ARTICLE);
  const [voice, setVoice] = useState<VoiceName>(VoiceName.ZEPHYR);
  const [isGenerating, setIsGenerating] = useState(false);
  const [audioResult, setAudioResult] = useState<AudioGenerationResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement>(null);

  const handleGenerate = async () => {
    if (!text.trim()) return;
    
    setIsGenerating(true);
    setError(null);
    setAudioResult(null);

    try {
      const result = await generateSpeech(text, voice);
      setAudioResult(result);
    } catch (err: any) {
      setError(err.message || "Failed to generate audio. Please check your connection and try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  const downloadAudio = () => {
    if (!audioResult) return;
    const link = document.createElement('a');
    link.href = audioResult.url;
    link.download = 'journey-to-the-west.wav';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-12 md:py-20">
      <header className="text-center mb-12">
        <h1 className="serif text-4xl md:text-5xl font-bold text-slate-800 mb-4 tracking-tight">
          StoryVoice
        </h1>
        <p className="text-slate-600 text-lg max-w-2xl mx-auto font-light">
          Transform your articles into immersive audio experiences with the power of Gemini 2.5 TTS.
        </p>
      </header>

      <main className="bg-white rounded-3xl shadow-xl overflow-hidden border border-slate-100">
        <div className="p-6 md:p-10">
          <div className="mb-8">
            <label className="block text-sm font-semibold text-slate-700 mb-2 uppercase tracking-wider">
              Article Text
            </label>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              className="w-full h-64 p-5 text-slate-700 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all resize-none leading-relaxed"
              placeholder="Paste your story here..."
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-end">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2 uppercase tracking-wider">
                Select Narrator
              </label>
              <select
                value={voice}
                onChange={(e) => setVoice(e.target.value as VoiceName)}
                className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 focus:ring-2 focus:ring-emerald-500 outline-none transition-all cursor-pointer appearance-none"
              >
                {Object.values(VoiceName).map((v) => (
                  <option key={v} value={v}>
                    {v} {v === VoiceName.ZEPHYR ? '(Recommended)' : ''}
                  </option>
                ))}
              </select>
            </div>

            <button
              onClick={handleGenerate}
              disabled={isGenerating || !text.trim()}
              className={`w-full py-4 rounded-xl font-bold text-white transition-all shadow-lg active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed ${
                isGenerating ? 'bg-slate-400' : 'bg-emerald-600 hover:bg-emerald-700 hover:shadow-emerald-200'
              }`}
            >
              {isGenerating ? (
                <span className="flex items-center justify-center">
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Narrating...
                </span>
              ) : (
                'Generate Audio Narration'
              )}
            </button>
          </div>

          {error && (
            <div className="mt-6 p-4 bg-red-50 text-red-700 rounded-xl border border-red-100 flex items-center">
              <svg className="w-5 h-5 mr-3" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
              {error}
            </div>
          )}

          {audioResult && (
            <div className="mt-10 p-8 bg-emerald-50 rounded-2xl border border-emerald-100 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                <div className="flex-1 w-full">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-bold text-emerald-900 flex items-center">
                      <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M9.383 3.076A1 1 0 0110 4v12a1 1 0 01-1.707.707L4.586 13H2a1 1 0 01-1-1V8a1 1 0 011-1h2.586l3.707-3.707a1 1 0 011.09-.217zM14.657 2.929a1 1 0 011.414 0A9.972 9.972 0 0119 10a9.972 9.972 0 01-2.929 7.071 1 1 0 01-1.414-1.414A7.971 7.971 0 0017 10c0-2.21-.894-4.208-2.343-5.657a1 1 0 010-1.414zm-2.829 2.828a1 1 0 011.415 0A5.983 5.983 0 0115 10a5.983 5.983 0 01-1.757 4.243 1 1 0 01-1.415-1.415A3.984 3.984 0 0013 10a3.984 3.984 0 00-1.172-2.828 1 1 0 010-1.415z" clipRule="evenodd" />
                      </svg>
                      Narration Ready
                    </h3>
                    <span className="text-sm text-emerald-700 font-medium">
                      Estimated: {Math.floor(audioResult.duration / 60)}m {Math.floor(audioResult.duration % 60)}s
                    </span>
                  </div>
                  <audio 
                    ref={audioRef}
                    controls 
                    className="w-full"
                    src={audioResult.url}
                  />
                </div>
                
                <button
                  onClick={downloadAudio}
                  className="whitespace-nowrap px-8 py-3 bg-emerald-600 text-white rounded-xl font-bold hover:bg-emerald-700 transition-colors shadow-md flex items-center justify-center w-full md:w-auto"
                >
                  <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                  </svg>
                  Download .WAV
                </button>
              </div>
            </div>
          )}
        </div>
      </main>

      <footer className="mt-12 text-center text-slate-500 text-sm">
        <p>Built with Google Gemini 2.5 TTS Preview API &bull; 24kHz High Fidelity Audio</p>
      </footer>
    </div>
  );
}
