import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import axios from 'axios';
import { MessageSquare, Send, X, Sparkles, Bot, AlertCircle } from 'lucide-react';

interface Part {
  text: string;
}

interface Content {
  role: 'user' | 'model';
  parts: Part[];
}

const SUGGESTIONS = [
  '👕 What categories do you have?',
  '📦 What is the return policy?',
  '📐 Do you have a size guide?',
  '⭐ Tell me about Aura Garments',
];

export default function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [history, setHistory] = useState<Content[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom of chat
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [isOpen, history, loading]);

  const handleSend = async (textToSend: string) => {
    if (!textToSend.trim() || loading) return;

    setError(null);
    const userMessage: Content = {
      role: 'user',
      parts: [{ text: textToSend }],
    };

    // Update history locally first so the user sees their message instantly
    const newHistory = [...history, userMessage];
    setHistory(newHistory);
    setInput('');
    setLoading(true);

    try {
      const response = await axios.post('/api/chat', {
        message: textToSend,
        history: history, // Send previous history
      });

      if (response.data.success && response.data.history) {
        setHistory(response.data.history);
      } else {
        throw new Error('Invalid response from chat API');
      }
    } catch (err: any) {
      console.error('Failed to communicate with chatbot API:', err);
      setError(
        err.response?.data?.error ||
          'Could not reach Aura AI. Please check your connection or API Key.'
      );
      // Remove the last message from history if it failed
      setHistory(history);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSend(input);
    }
  };

  const clearChat = () => {
    setHistory([]);
    setError(null);
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 font-sans">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 50, scale: 0.9 }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="flex flex-col w-[380px] h-[550px] max-w-[calc(100vw-2rem)] bg-white/95 backdrop-blur-md border border-gray-150 rounded-2xl shadow-2xl overflow-hidden mb-4"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 bg-black text-white">
              <div className="flex items-center gap-3">
                <div className="relative flex items-center justify-center w-10 h-10 rounded-full bg-white/10">
                  <Bot className="w-5 h-5 text-white" />
                  <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 rounded-full border-2 border-black animate-pulse" />
                </div>
                <div>
                  <h3 className="font-semibold text-sm flex items-center gap-1.5 leading-none">
                    Aura Assistant <Sparkles className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400" />
                  </h3>
                  <span className="text-[11px] text-gray-400">AI Fashion Expert</span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {history.length > 0 && (
                  <button
                    onClick={clearChat}
                    className="text-xs text-gray-400 hover:text-white transition-colors px-2 py-1 rounded hover:bg-white/10"
                    title="Clear Conversation"
                  >
                    Clear
                  </button>
                )}
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-1.5 rounded-lg hover:bg-white/10 text-gray-400 hover:text-white transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Chat Messages */}
            <div className="flex-grow overflow-y-auto p-5 space-y-4 scrollbar-thin scrollbar-thumb-gray-200">
              {/* Static Welcome Message */}
              <div className="flex gap-3 max-w-[85%]">
                <div className="flex-shrink-0 flex items-center justify-center w-8 h-8 rounded-full bg-gray-100">
                  <Bot className="w-4 h-4 text-black" />
                </div>
                <div className="bg-gray-100 text-gray-800 rounded-2xl rounded-tl-none px-4 py-2.5 text-sm leading-relaxed">
                  Hi there! 👋 I'm Aura, your AI shopping assistant. Ask me anything about our organic collections, sizing, policies, or style tips!
                </div>
              </div>

              {/* Dynamic History */}
              {history.map((msg, index) => {
                const isUser = msg.role === 'user';
                const text = msg.parts?.[0]?.text || '';
                return (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`flex gap-3 max-w-[85%] ${isUser ? 'ml-auto flex-row-reverse' : ''}`}
                  >
                    {!isUser && (
                      <div className="flex-shrink-0 flex items-center justify-center w-8 h-8 rounded-full bg-gray-100">
                        <Bot className="w-4 h-4 text-black" />
                      </div>
                    )}
                    <div
                      className={`rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                        isUser
                          ? 'bg-black text-white rounded-tr-none'
                          : 'bg-gray-100 text-gray-800 rounded-tl-none'
                      }`}
                    >
                      {text}
                    </div>
                  </motion.div>
                );
              })}

              {/* Loading Indicator */}
              {loading && (
                <div className="flex gap-3 max-w-[85%]">
                  <div className="flex-shrink-0 flex items-center justify-center w-8 h-8 rounded-full bg-gray-100">
                    <Bot className="w-4 h-4 text-black" />
                  </div>
                  <div className="bg-gray-100 text-gray-800 rounded-2xl rounded-tl-none px-4 py-3 text-sm">
                    <div className="flex items-center gap-1.5 h-4">
                      <span className="w-1.5 h-1.5 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                      <span className="w-1.5 h-1.5 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                      <span className="w-1.5 h-1.5 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                    </div>
                  </div>
                </div>
              )}

              {/* Error Message */}
              {error && (
                <div className="flex items-center gap-2 p-3 text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Suggestions Chips (Only shown when no history or minimal history) */}
            {history.length < 3 && (
              <div className="px-5 py-2 flex flex-wrap gap-1.5 border-t border-gray-100 bg-gray-50/50">
                {SUGGESTIONS.map((sug, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSend(sug.substring(2))} // Remove emoji before sending
                    disabled={loading}
                    className="text-xs px-2.5 py-1.5 bg-white border border-gray-200 rounded-full text-gray-600 hover:border-black hover:text-black transition-colors duration-200 disabled:opacity-50"
                  >
                    {sug}
                  </button>
                ))}
              </div>
            )}

            {/* Footer Input Area */}
            <div className="p-4 border-t border-gray-100 bg-white">
              <div className="relative flex items-center">
                <input
                  type="text"
                  placeholder="Ask Aura something..."
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyPress}
                  disabled={loading}
                  className="w-full pr-12 pl-4 py-3 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:border-black focus:bg-white transition-all duration-200 disabled:opacity-50"
                />
                <button
                  onClick={() => handleSend(input)}
                  disabled={!input.trim() || loading}
                  className="absolute right-2 p-2 bg-black text-white rounded-lg hover:bg-gray-800 transition-colors disabled:bg-gray-200 disabled:text-gray-400 cursor-pointer disabled:cursor-not-allowed"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </div>
              <p className="text-[10px] text-center text-gray-400 mt-2">
               
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Toggle Button */}
      <motion.button
        onClick={() => setIsOpen(!isOpen)}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className="flex items-center justify-center w-14 h-14 rounded-full bg-black text-white shadow-2xl hover:bg-gray-900 transition-colors cursor-pointer"
        title="Chat with Aura"
      >
        {isOpen ? <X className="w-6 h-6" /> : <MessageSquare className="w-6 h-6" />}
      </motion.button>
    </div>
  );
}
