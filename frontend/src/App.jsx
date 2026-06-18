import React, { useState } from 'react';

// Configure your local API gateway path smoothly
const API_BASE_URL = 'http://127.0.0.1:8000/api';

function App() {
  const [activeTab, setActiveTab] = useState('summarizer');
  
  // App States
  const [textToSummarize, setTextToSummarize] = useState('');
  const [summary, setSummary] = useState('');
  const [loadingText, setLoadingText] = useState(false);

  const [imagePrompt, setImagePrompt] = useState('');
  const [generatedImageUrl, setGeneratedImageUrl] = useState('');
  const [loadingImage, setLoadingImage] = useState(false);

  const handleSummarize = async () => {
    if (!textToSummarize.trim()) return;
    setLoadingText(true);
    setSummary('');
    try {
      const response = await fetch(`${API_BASE_URL}/summarize`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: textToSummarize }),
      });
      const data = await response.json();
      if (response.ok) setSummary(data.summary);
      else alert(data.detail || "Error processing summary.");
    } catch (err) {
      console.error(err);
      alert("Network timeout or connection refused.");
    } finally {
      setLoadingText(false);
    }
  };

  const handleGenerateImage = async () => {
    if (!imagePrompt.trim()) return;
    setLoadingImage(true);
    setGeneratedImageUrl('');
    try {
      const response = await fetch(`${API_BASE_URL}/generate-image`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: imagePrompt }),
      });
      if (response.ok) {
        const blob = await response.blob();
        const imageUrl = URL.createObjectURL(blob);
        setGeneratedImageUrl(imageUrl);
      } else {
        alert("Error creating your canvas artwork.");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingImage(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col items-center py-12 px-4 transition-all duration-300 antialiased">
      <div className="w-full max-w-2xl bg-slate-900/50 border border-slate-800/80 backdrop-blur-md rounded-2xl p-6 sm:p-8 shadow-2xl">
        
        {/* Header Block */}
        <header className="text-center mb-8">
          <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-cyan-400 via-blue-500 to-indigo-500 bg-clip-text text-transparent">
            🤖 Hub AI Studio
          </h1>
          <p className="text-slate-400 text-sm mt-2">Transform language blocks and create stunning visuals on demand</p>
        </header>
        
        {/* Tab Selection Row */}
        <nav className="flex bg-slate-950/80 p-1.5 rounded-xl border border-slate-800/50 mb-8" aria-label="Tabs">
          <button 
            onClick={() => setActiveTab('summarizer')}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-4 text-sm font-semibold rounded-lg transition-all duration-200 ${
              activeTab === 'summarizer' 
                ? 'bg-slate-800 text-white shadow-md border-b border-slate-700' 
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/50'
            }`}
          >
            <span>📝</span> Text Summarizer
          </button>
          <button 
            onClick={() => setActiveTab('image-gen')}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-4 text-sm font-semibold rounded-lg transition-all duration-200 ${
              activeTab === 'image-gen' 
                ? 'bg-slate-800 text-white shadow-md border-b border-slate-700' 
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/50'
            }`}
          >
            <span>🎨</span> Image Generator
          </button>
        </nav>

        {/* Workspace Display */}
        <main className="space-y-6">
          {activeTab === 'summarizer' ? (
            <section className="flex flex-col gap-4 animate-fadeIn">
              <div className="flex justify-between items-center">
                <h2 className="text-lg font-bold text-slate-200">AI Text Summarizer</h2>
                <span className="text-xs text-slate-500">{textToSummarize.length} characters</span>
              </div>
              <textarea 
                rows="7" 
                placeholder="Paste your extensive content blocks, essays, or full articles here..."
                value={textToSummarize}
                onChange={(e) => setTextToSummarize(e.target.value)}
                className="w-full bg-slate-950/50 border border-slate-800 rounded-xl p-4 text-sm text-slate-300 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all resize-none placeholder-slate-600"
              />
              <button 
                onClick={handleSummarize} 
                disabled={loadingText || !textToSummarize.trim()} 
                className="w-full bg-blue-600 hover:bg-blue-500 disabled:bg-slate-800 disabled:text-slate-500 disabled:cursor-not-allowed font-medium text-sm py-3 px-4 rounded-xl shadow-lg shadow-blue-600/10 active:scale-[0.99] transition-all flex items-center justify-center gap-2"
              >
                {loadingText ? (
                  <>
                    <svg className="animate-spin h-4 w-4 text-current" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"/>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"/>
                    </svg>
                    Synthesizing Insights...
                  </>
                ) : "Summarize Content"}
              </button>
              
              {summary && (
                <article className="border border-slate-800 bg-slate-900/30 rounded-xl p-5 mt-2 animate-slideUp">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-blue-400 mb-2">Core Summary Output</h3>
                  <p className="text-sm leading-relaxed text-slate-300">{summary}</p>
                </article>
              )}
            </section>
          ) : (
            <section className="flex flex-col gap-4 animate-fadeIn">
              <h2 className="text-lg font-bold text-slate-200">AI Image Generator</h2>
              <div className="relative flex items-center">
                <input 
                  type="text" 
                  placeholder="Cinematic cybernetic marketplace, detailed neon reflections, 8k resolution..."
                  value={imagePrompt}
                  onChange={(e) => setImagePrompt(e.target.value)}
                  className="w-full bg-slate-950/50 border border-slate-800 rounded-xl py-3 pl-4 pr-12 text-sm text-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all placeholder-slate-600"
                />
                <span className="absolute right-4 text-base opacity-40">🔮</span>
              </div>
              <button 
                onClick={handleGenerateImage} 
                disabled={loadingImage || !imagePrompt.trim()} 
                className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 disabled:text-slate-500 disabled:cursor-not-allowed font-medium text-sm py-3 px-4 rounded-xl shadow-lg shadow-indigo-600/10 active:scale-[0.99] transition-all flex items-center justify-center gap-2"
              >
                {loadingImage ? (
                  <>
                    <svg className="animate-spin h-4 w-4 text-current" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"/>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"/>
                    </svg>
                    Painting Canvas Matrix...
                  </>
                ) : "Generate Image"}
              </button>
              
              {generatedImageUrl && (
                <figure className="flex flex-col items-center mt-4 p-2 bg-slate-950 rounded-2xl border border-slate-800/60 shadow-inner animate-slideUp">
                  <img 
                    src={generatedImageUrl} 
                    alt="Neural generated output graphics" 
                    className="w-full h-auto max-h-[420px] object-cover rounded-xl shadow-md border border-slate-800"
                  />
                  <figcaption className="text-xs text-slate-500 mt-2 italic px-2 text-center">"{imagePrompt}"</figcaption>
                </figure>
              )}
            </section>
          )}
        </main>
      </div>
    </div>
  );
}

export default App;