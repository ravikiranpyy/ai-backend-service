import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Send, Search, Database, MessageSquare, Loader2, 
  CheckCircle, AlertCircle, Copy, Trash2, Sparkles,
  ChevronRight, Info, PlusCircle, X, Terminal, Cpu,
  Layers, Ghost, Zap
} from 'lucide-react';

// Custom Typing Effect Component
const Typewriter = ({ text, onComplete }) => {
  const [displayedText, setDisplayedText] = useState('');
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (index < text.length) {
      const timeout = setTimeout(() => {
        setDisplayedText(prev => prev + text[index]);
        setIndex(prev => prev + 1);
      }, 15); // Adjust speed here
      return () => clearTimeout(timeout);
    } else if (onComplete) {
      onComplete();
    }
  }, [index, text]);

  return <span>{displayedText}</span>;
};

const App = () => {
  const [activeTab, setActiveTab] = useState('qa');
  const [ingestData, setIngestData] = useState({ id: '', text: '', source: '' });
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [qaQuestion, setQaQuestion] = useState('');
  const [chatHistory, setChatHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState(null);
  const [isTyping, setIsTyping] = useState(false);
  
  const chatEndRef = useRef(null);

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [chatHistory, loading, isTyping]);

  const handleIngest = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await axios.post('/documents', {
        id: ingestData.id || `doc_${Date.now()}`,
        text: ingestData.text,
        metadata: { source: ingestData.source }
      });
      showStatus('Document secured in vault.', 'success');
      setIngestData({ id: '', text: '', source: '' });
    } catch (err) {
      showStatus('Security breach: Ingestion failed.', 'error');
    }
    setLoading(false);
  };

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;
    setLoading(true);
    try {
      const res = await axios.get(`/search?query=${searchQuery}`);
      setSearchResults(res.data);
    } catch (err) {
      showStatus('System scan failed.', 'error');
    }
    setLoading(false);
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`/documents/${id}`);
      setSearchResults(prev => prev.filter(item => item.id !== id));
      showStatus('Data purged successfully.', 'success');
    } catch (err) {
      showStatus('Purge sequence failed.', 'error');
    }
  };

  const handleQA = async () => {
    if (!qaQuestion.trim()) return;
    const currentQuestion = qaQuestion;
    setQaQuestion('');
    setLoading(true);
    
    setChatHistory(prev => [...prev, { type: 'user', content: currentQuestion }]);
    
    try {
      const res = await axios.post('/qa', { question: currentQuestion });
      setChatHistory(prev => [...prev, { 
        type: 'ai', 
        content: res.data.answer, 
        reasoning: res.data.reasoning,
        sources: res.data.sources,
        isNew: true 
      }]);
      setIsTyping(true);
    } catch (err) {
      setChatHistory(prev => [...prev, { 
        type: 'error', 
        content: 'Neural link failed. Verify system uplink.' 
      }]);
    }
    setLoading(false);
  };

  const showStatus = (message, type) => {
    setStatus({ message, type });
    setTimeout(() => setStatus(null), 4000);
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    showStatus('Data copied to uplink.', 'success');
  };

  const clearChat = () => {
    setChatHistory([]);
    setQaQuestion('');
  };

  // Color Palette - Emerald & Midnight
  const colors = {
    primary: 'emerald',
    primaryDark: 'emerald-600',
    accent: 'cyan',
    bg: 'slate-950',
    card: 'slate-900',
    text: 'slate-300',
    border: 'slate-800'
  };

  return (
    <div className={`min-h-screen bg-[#0a0f1e] text-slate-300 font-mono selection:bg-emerald-500/30 overflow-hidden flex`}>
      {/* 🧬 Sidebar */}
      <div className="w-20 md:w-72 bg-slate-900/50 backdrop-blur-xl border-r border-slate-800 flex flex-col z-50">
        <div className="p-8 flex items-center gap-4">
          <div className="bg-emerald-500 p-2.5 rounded-lg shadow-[0_0_20px_rgba(16,185,129,0.4)]">
            <Cpu className="w-6 h-6 text-white" />
          </div>
          <div className="hidden md:block">
            <h1 className="font-black text-xl tracking-tighter text-white">CORE_OS</h1>
            <div className="text-[10px] text-emerald-500 font-bold tracking-[0.2em]">RAG_PROTOCOL_v2</div>
          </div>
        </div>
        
        <nav className="flex-1 px-4 space-y-3 mt-6">
          {[
            { id: 'qa', icon: Zap, label: 'Neural Link' },
            { id: 'search', icon: Search, label: 'Data Scan' },
            { id: 'ingest', icon: Layers, label: 'Vault Upload' },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-4 p-4 rounded-xl transition-all duration-300 group ${
                activeTab === item.id 
                ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shadow-[inset_0_0_10px_rgba(16,185,129,0.1)]' 
                : 'text-slate-500 hover:text-slate-200 hover:bg-slate-800/50'
              }`}
            >
              <item.icon className={`w-6 h-6 shrink-0 transition-transform duration-300 ${activeTab === item.id ? 'scale-110' : 'group-hover:scale-110'}`} />
              <span className="font-bold text-sm hidden md:block uppercase tracking-widest">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="p-6">
          <div className="bg-slate-800/50 rounded-2xl p-4 border border-slate-700/50 hidden md:block">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Uplink Active</span>
            </div>
            <p className="text-[10px] leading-relaxed text-slate-500">
              Distributed intelligence node running on Groq LPU™ technology.
            </p>
          </div>
        </div>
      </div>

      {/* 🚀 Main Display */}
      <main className="flex-1 flex flex-col relative">
        {/* Background Decorative Elements */}
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-emerald-600/5 blur-[120px] pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-[300px] h-[300px] bg-cyan-600/5 blur-[100px] pointer-events-none" />

        {/* Status Bar */}
        <header className="h-24 px-10 flex items-center justify-between z-40">
          <div className="flex items-center gap-3">
            <Terminal className="w-5 h-5 text-emerald-500" />
            <h2 className="text-xs font-bold tracking-[0.3em] uppercase text-slate-400">
              Session://{activeTab}
            </h2>
          </div>
          
          <AnimatePresence>
            {status && (
              <motion.div 
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className={`px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest flex items-center gap-2 border shadow-lg ${
                  status.type === 'success' 
                  ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' 
                  : 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                }`}
              >
                {status.type === 'success' ? <CheckCircle className="w-3 h-3" /> : <AlertCircle className="w-3 h-3" />}
                {status.message}
              </motion.div>
            )}
          </AnimatePresence>
        </header>

        <div className="flex-1 px-10 pb-10 overflow-hidden relative">
          <AnimatePresence mode="wait">
            {activeTab === 'qa' && (
              <motion.div 
                key="qa"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="h-full flex flex-col max-w-4xl mx-auto"
              >
                {/* Chat Console */}
                <div className="flex-1 overflow-y-auto pr-4 space-y-8 scrollbar-thin scrollbar-thumb-slate-800">
                  {chatHistory.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center space-y-6">
                      <motion.div 
                        animate={{ rotate: 360 }}
                        transition={{ repeat: Infinity, duration: 20, ease: "linear" }}
                        className="relative"
                      >
                        <Ghost className="w-20 h-20 text-slate-800" />
                        <div className="absolute inset-0 bg-emerald-500/10 blur-2xl rounded-full" />
                      </motion.div>
                      <div className="text-center space-y-2">
                        <h3 className="text-2xl font-black text-slate-100 uppercase tracking-tighter">Initialize Command</h3>
                        <p className="text-slate-500 text-sm">Query the neural network for context-aware intelligence.</p>
                      </div>
                    </div>
                  ) : (
                    chatHistory.map((msg, i) => (
                      <div key={i} className={`flex flex-col ${msg.type === 'user' ? 'items-end' : 'items-start'}`}>
                        <div className={`max-w-[85%] space-y-3`}>
                          <div className={`p-5 rounded-2xl relative ${
                            msg.type === 'user' 
                            ? 'bg-slate-800 text-emerald-400 border border-slate-700' 
                            : 'bg-slate-900/50 text-slate-200 border border-slate-800'
                          }`}>
                            <div className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2 flex items-center gap-2">
                              {msg.type === 'user' ? 'Local_User' : 'Central_Intelligence'}
                            </div>
                            <div className="text-lg leading-relaxed">
                              {msg.type === 'ai' && msg.isNew ? (
                                <Typewriter text={msg.content} onComplete={() => {
                                  msg.isNew = false;
                                  setIsTyping(false);
                                }} />
                              ) : msg.content}
                            </div>
                          </div>

                          {msg.reasoning && (
                            <div className="bg-emerald-500/5 border border-emerald-500/10 rounded-xl p-4 text-[11px] text-emerald-500/70 font-bold leading-relaxed">
                              <div className="flex items-center gap-2 mb-1">
                                <Cpu className="w-3 h-3" />
                                <span className="uppercase tracking-widest">Thought Process:</span>
                              </div>
                              {msg.reasoning}
                            </div>
                          )}

                          {msg.sources && (
                            <div className="flex flex-wrap gap-2">
                              {msg.sources.map((s, idx) => (
                                <div key={idx} className="bg-slate-900 border border-slate-800 px-3 py-1 rounded-full text-[10px] text-slate-500 flex items-center gap-2">
                                  <Database className="w-2 h-2 text-emerald-500" /> {s.id}
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                  <div ref={chatEndRef} />
                </div>

                {/* Command Line */}
                <div className="mt-6 bg-slate-900 border-2 border-slate-800 rounded-2xl p-2 flex items-center gap-2 shadow-2xl focus-within:border-emerald-500/50 transition">
                  <div className="pl-4 text-emerald-500 font-bold">{'>'}</div>
                  <input 
                    type="text" 
                    value={qaQuestion}
                    onChange={(e) => setQaQuestion(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleQA()}
                    placeholder="Enter query..."
                    className="flex-1 bg-transparent border-none focus:ring-0 text-slate-200 py-4"
                  />
                  <button 
                    onClick={handleQA}
                    disabled={loading || !qaQuestion.trim()}
                    className="bg-emerald-500 text-white px-6 py-4 rounded-xl hover:bg-emerald-400 disabled:opacity-50 transition shadow-[0_0_20px_rgba(16,185,129,0.2)]"
                  >
                    {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
                  </button>
                </div>
              </motion.div>
            )}

            {activeTab === 'search' && (
              <motion.div 
                key="search"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="h-full flex flex-col max-w-6xl mx-auto"
              >
                <div className="flex items-center bg-slate-900 border-2 border-slate-800 rounded-2xl p-2 mb-10 focus-within:border-emerald-500/50 transition shadow-xl">
                  <Search className="w-6 h-6 ml-4 text-slate-600" />
                  <input 
                    type="text" 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                    className="flex-1 bg-transparent border-none focus:ring-0 p-4 text-xl text-slate-200"
                    placeholder="SCANNING_KEYWORDS..."
                  />
                  <button 
                    onClick={handleSearch}
                    className="bg-emerald-500 text-white px-10 py-4 rounded-xl font-black uppercase tracking-widest hover:bg-emerald-400 transition shadow-lg"
                  >
                    Execute
                  </button>
                </div>

                <div className="flex-1 overflow-y-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pr-4">
                  {searchResults.map((res, i) => (
                    <motion.div 
                      key={res.id}
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: i * 0.05 }}
                      className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6 hover:border-emerald-500/30 transition group relative overflow-hidden"
                    >
                      <div className="absolute top-0 right-0 p-2 opacity-0 group-hover:opacity-100 transition">
                        <button onClick={() => handleDelete(res.id)} className="p-2 text-rose-500 hover:bg-rose-500/10 rounded-lg">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="flex items-center gap-3 mb-4">
                        <div className="w-10 h-10 bg-emerald-500/10 rounded-lg flex items-center justify-center">
                          <Database className="w-5 h-5 text-emerald-500" />
                        </div>
                        <div>
                          <h4 className="font-bold text-white text-sm truncate w-32">{res.id}</h4>
                          <span className="text-[10px] text-emerald-500 font-bold uppercase tracking-widest">Score {res.score.toFixed(3)}</span>
                        </div>
                      </div>
                      <p className="text-xs text-slate-400 leading-relaxed italic line-clamp-5 flex-1">"{res.text}"</p>
                      <div className="mt-6 flex items-center justify-between">
                        <span className="text-[10px] text-slate-600 font-bold flex items-center gap-1 uppercase tracking-widest">
                          <Info className="w-3 h-3" /> {res.metadata?.source || 'Generic'}
                        </span>
                        <button onClick={() => copyToClipboard(res.text)} className="p-2 text-slate-700 hover:text-emerald-500 transition">
                          <Copy className="w-4 h-4" />
                        </button>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}

            {activeTab === 'ingest' && (
              <motion.div 
                key="ingest"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="max-w-2xl mx-auto w-full pt-10"
              >
                <div className="bg-slate-900 border border-slate-800 rounded-3xl p-12 shadow-2xl relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-40 h-40 bg-emerald-500/5 rounded-bl-full pointer-events-none" />
                  
                  <div className="space-y-10 relative z-10">
                    <div className="text-center space-y-2">
                      <h3 className="text-3xl font-black text-white uppercase tracking-tighter italic">Load_Intelligence</h3>
                      <p className="text-slate-500 text-sm">Synchronize local data with the global vector mesh.</p>
                    </div>

                    <form onSubmit={handleIngest} className="space-y-8">
                      <div className="grid grid-cols-2 gap-6">
                        <div className="space-y-2">
                          <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] ml-2">Registry_ID</label>
                          <input 
                            type="text" 
                            value={ingestData.id}
                            onChange={(e) => setIngestData({...ingestData, id: e.target.value})}
                            className="w-full p-4 bg-slate-950 border border-slate-800 focus:border-emerald-500 transition rounded-xl text-slate-200"
                            placeholder="DOC_001"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] ml-2">Origin_TAG</label>
                          <input 
                            type="text" 
                            value={ingestData.source}
                            onChange={(e) => setIngestData({...ingestData, source: e.target.value})}
                            className="w-full p-4 bg-slate-950 border border-slate-800 focus:border-emerald-500 transition rounded-xl text-slate-200"
                            placeholder="INTERNAL"
                          />
                        </div>
                      </div>
                      
                      <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] ml-2">Data_Payload</label>
                        <textarea 
                          required
                          rows="6"
                          value={ingestData.text}
                          onChange={(e) => setIngestData({...ingestData, text: e.target.value})}
                          className="w-full p-4 bg-slate-950 border border-slate-800 focus:border-emerald-500 transition rounded-xl text-slate-200 resize-none"
                          placeholder="Inject intelligence stream here..."
                        ></textarea>
                      </div>

                      <button 
                        type="submit" 
                        disabled={loading || !ingestData.text.trim()}
                        className="w-full bg-emerald-500 text-slate-950 p-5 rounded-xl font-black uppercase tracking-widest hover:bg-emerald-400 transition shadow-[0_0_30px_rgba(16,185,129,0.3)] flex items-center justify-center gap-3"
                      >
                        {loading ? <Loader2 className="animate-spin" /> : <PlusCircle className="w-6 h-6" />}
                        Commit to Core
                      </button>
                    </form>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
};

export default App;
