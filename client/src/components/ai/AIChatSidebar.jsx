import React, { useState, useRef, useEffect } from 'react';
import { BrainCircuit, Send, X, Loader, Plus, Trash2, Sparkles } from 'lucide-react';
import { useDashboardStore } from '../../stores/dashboardStore.js';
import { ai } from '../../services/api.js';

export default function AIChatSidebar() {
  const { aiOpen, toggleAI } = useDashboardStore();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [streaming, setStreaming] = useState(false);
  const [conversations, setConversations] = useState([]);
  const [activeConv, setActiveConv] = useState(null);
  const [showConvs, setShowConvs] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (aiOpen) {
      loadConversations();
      inputRef.current?.focus();
    }
  }, [aiOpen]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const loadConversations = async () => {
    try {
      const convs = await ai.conversations();
      setConversations(convs);
    } catch {}
  };

  const startNewConversation = async () => {
    try {
      const conv = await ai.createConversation('New Conversation');
      setActiveConv(conv.id);
      setMessages([]);
      loadConversations();
    } catch {}
  };

  const loadConversation = async (convId) => {
    try {
      const msgs = await ai.messages(convId);
      setMessages(msgs.map(m => ({ role: m.role, content: m.content })));
      setActiveConv(convId);
      setShowConvs(false);
    } catch {}
  };

  const deleteConversation = async (convId) => {
    try {
      await ai.deleteConversation(convId);
      if (activeConv === convId) {
        setActiveConv(null);
        setMessages([]);
      }
      loadConversations();
    } catch {}
  };

  const handleSend = async () => {
    if (!input.trim() || streaming) return;

    const userMsg = { role: 'user', content: input.trim() };
    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInput('');
    setStreaming(true);

    // Ensure we have a conversation
    let convId = activeConv;
    if (!convId) {
      try {
        const conv = await ai.createConversation(input.trim().slice(0, 50));
        convId = conv.id;
        setActiveConv(convId);
      } catch {}
    }

    // Add placeholder for assistant
    setMessages([...newMessages, { role: 'assistant', content: '' }]);

    try {
      await ai.streamChat(newMessages, convId, (chunk) => {
        setMessages(prev => {
          const updated = [...prev];
          const last = updated[updated.length - 1];
          if (last.role === 'assistant') {
            last.content += chunk;
          }
          return [...updated];
        });
      });
    } catch (err) {
      setMessages(prev => {
        const updated = [...prev];
        const last = updated[updated.length - 1];
        if (last.role === 'assistant' && !last.content) {
          last.content = `Error: ${err.message}`;
        }
        return [...updated];
      });
    }

    setStreaming(false);
    loadConversations();
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const quickPrompts = [
    "What's my financial runway?",
    "Summarize upcoming deadlines",
    "Analyze my spending trends",
    "Generate daily briefing",
  ];

  if (!aiOpen) return null;

  return (
    <div className="fixed right-0 top-14 bottom-0 w-96 bg-pds-surface border-l border-pds-border z-40 flex flex-col animate-slide-in-right">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-pds-border">
        <div className="flex items-center gap-2">
          <BrainCircuit size={16} className="text-pds-cyan" />
          <span className="font-heading font-semibold text-sm">AI Analyst</span>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={() => setShowConvs(!showConvs)}
            className="text-xs text-pds-text-dim hover:text-pds-text px-2 py-1 rounded hover:bg-pds-surface-light"
          >
            History
          </button>
          <button onClick={startNewConversation} className="p-1.5 rounded hover:bg-pds-surface-light text-pds-text-dim hover:text-pds-cyan">
            <Plus size={14} />
          </button>
          <button onClick={toggleAI} className="p-1.5 rounded hover:bg-pds-surface-light text-pds-text-dim hover:text-pds-text">
            <X size={14} />
          </button>
        </div>
      </div>

      {/* Conversations List */}
      {showConvs && (
        <div className="border-b border-pds-border p-2 max-h-48 overflow-y-auto bg-pds-bg">
          {conversations.length === 0 ? (
            <p className="text-xs text-pds-text-dim text-center py-2">No conversations yet</p>
          ) : (
            conversations.map(conv => (
              <div key={conv.id} className="flex items-center justify-between py-1.5 px-2 rounded hover:bg-pds-surface-light text-xs group cursor-pointer">
                <span onClick={() => loadConversation(conv.id)} className={`truncate ${activeConv === conv.id ? 'text-pds-cyan' : 'text-pds-text-dim'}`}>
                  {conv.title}
                </span>
                <button onClick={() => deleteConversation(conv.id)} className="opacity-0 group-hover:opacity-100 text-pds-text-dim hover:text-pds-red">
                  <Trash2 size={12} />
                </button>
              </div>
            ))
          )}
        </div>
      )}

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 ? (
          <div className="text-center py-8">
            <BrainCircuit size={32} className="text-pds-cyan/30 mx-auto mb-3" />
            <p className="text-sm text-pds-text-dim mb-4">Your AI strategic analyst. Ask about any domain.</p>
            <div className="space-y-2">
              {quickPrompts.map((prompt, i) => (
                <button
                  key={i}
                  onClick={() => setInput(prompt)}
                  className="block w-full text-left text-xs p-2 rounded bg-pds-bg border border-pds-border hover:border-pds-cyan/30 text-pds-text-dim hover:text-pds-text transition-colors"
                >
                  <Sparkles size={10} className="inline mr-1.5 text-pds-cyan" />{prompt}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((msg, i) => (
            <div key={i} className={`${msg.role === 'user' ? 'ml-8' : 'mr-4'}`}>
              <div className={`text-[10px] uppercase tracking-wider mb-1 ${msg.role === 'user' ? 'text-pds-amber text-right' : 'text-pds-cyan'}`}>
                {msg.role === 'user' ? 'You' : 'Analyst'}
              </div>
              <div className={`text-sm leading-relaxed rounded-lg p-3 ${
                msg.role === 'user'
                  ? 'bg-pds-amber/5 border border-pds-amber/20 text-pds-text'
                  : 'bg-pds-cyan/5 border border-pds-cyan/10 text-pds-text'
              }`}>
                <div className="whitespace-pre-wrap">{msg.content || (streaming && i === messages.length - 1 ? '...' : '')}</div>
              </div>
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-3 border-t border-pds-border">
        <div className="relative">
          <textarea
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask the analyst..."
            className="w-full bg-pds-bg border border-pds-border rounded-lg px-3 py-2 pr-10 text-sm text-pds-text placeholder-pds-text-dim resize-none focus:outline-none focus:border-pds-cyan/50"
            rows="2"
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || streaming}
            className="absolute right-2 bottom-2 p-1.5 rounded text-pds-cyan hover:bg-pds-cyan/10 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
          >
            {streaming ? <Loader size={16} className="animate-spin" /> : <Send size={16} />}
          </button>
        </div>
      </div>
    </div>
  );
}
