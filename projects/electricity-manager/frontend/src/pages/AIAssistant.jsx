import React, { useCallback, useEffect, useRef, useState } from 'react';
import { FiArrowUp, FiPlus, FiMessageCircle, FiTrash2, FiZap, FiUser, FiCpu, FiCopy, FiCheck, FiMenu } from 'react-icons/fi';
import api from '../api';

const suggestions = [
  'How can I reduce my electricity bill?',
  'Which home appliances consume the most power?',
  'Explain the difference between kW and kWh.',
  'Give me tips to save electricity this summer.'
];

export default function AIAssistant() {
  const [conversations, setConversations] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingChats, setLoadingChats] = useState(true);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(null);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  const loadConversations = useCallback(async (selectFirst = true) => {
    setLoadingChats(true);
    try {
      const { data } = await api.get('?action=ai_conversations');
      const items = data.conversations || [];
      setConversations(items);
      if (selectFirst && items.length && !activeId) await openConversation(items[0].id);
    } catch (e) { setError(e.response?.data?.error || 'Could not load your chat history.'); }
    finally { setLoadingChats(false); }
  }, [activeId]);

  const openConversation = async (id) => {
    setError('');
    try {
      const { data } = await api.get(`?action=ai_chat_history&conversation_id=${id}`);
      setActiveId(id);
      setMessages(data.messages || []);
    } catch (e) { setError(e.response?.data?.error || 'Could not open this conversation.'); }
  };

  useEffect(() => { loadConversations(); }, []);
  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages, loading]);

  const newChat = async () => {
    if (loading) return;
    setError('');
    try {
      const { data } = await api.post('?action=ai_chat_new', {});
      setActiveId(data.conversation.id);
      setMessages([]);
      setConversations(prev => [data.conversation, ...prev]);
      inputRef.current?.focus();
    } catch (e) { setError(e.response?.data?.error || 'Could not start a new chat.'); }
  };

  const sendMessage = async (value = prompt) => {
    const text = value.trim();
    if (!text || loading) return;
    setError(''); setPrompt(''); setLoading(true);
    let conversationId = activeId;
    try {
      if (!conversationId) {
        const created = await api.post('?action=ai_chat_new', {});
        conversationId = created.data.conversation.id;
        setActiveId(conversationId);
      }
      const optimistic = [...messages, { role: 'user', content: text, created_at: new Date().toISOString() }];
      setMessages(optimistic);
      const { data } = await api.post('?action=ai_chat_send', { conversation_id: conversationId, message: text });
      setMessages(prev => [...prev, { role: 'model', content: data.reply, created_at: new Date().toISOString() }]);
      await loadConversations(false);
    } catch (e) {
      setError(e.response?.data?.error || 'The AI assistant could not respond. Check your Gemini API configuration and try again.');
    } finally { setLoading(false); }
  };

  const deleteConversation = async (id, event) => {
    event.stopPropagation();
    if (!window.confirm('Delete this conversation permanently?')) return;
    try {
      await api.post('?action=ai_chat_delete', { conversation_id: id });
      const remaining = conversations.filter(c => Number(c.id) !== Number(id));
      setConversations(remaining);
      if (Number(activeId) === Number(id)) {
        if (remaining.length) await openConversation(remaining[0].id);
        else { setActiveId(null); setMessages([]); }
      }
    } catch (e) { setError(e.response?.data?.error || 'Could not delete conversation.'); }
  };

  const copyMessage = async (content, index) => {
    try { await navigator.clipboard.writeText(content); setCopied(index); setTimeout(() => setCopied(null), 1400); } catch { setError('Copy is not available in this browser.'); }
  };

  return <div className="content ai-page">
    <div className="page-heading"><div><span className="eyebrow">YOUR PERSONAL ENERGY & KNOWLEDGE ASSISTANT</span><h1>WattWise AI Assistant</h1><p className="page-subtitle">Ask about electricity, energy savings, technology, studies or everyday questions.</p></div><button className="btn primary ai-new-mobile" onClick={newChat}><FiPlus/> New chat</button></div>
    <div className="ai-workspace">
      <aside className="ai-history panel">
        <div className="ai-history-head"><b>Recent chats</b><button className="ai-new-btn" onClick={newChat}><FiPlus/> New chat</button></div>
        {loadingChats ? <div className="ai-history-empty">Loading conversations…</div> : conversations.length ? <div className="ai-chat-list">{conversations.map(chat => <button key={chat.id} className={`ai-chat-item ${Number(activeId) === Number(chat.id) ? 'active' : ''}`} onClick={() => openConversation(chat.id)}><FiMessageCircle/><span>{chat.title || 'New conversation'}<small>{chat.updated_at ? new Date(chat.updated_at.replace(' ', 'T')).toLocaleDateString() : 'Just now'}</small></span><i role="button" aria-label="Delete conversation" onClick={e => deleteConversation(chat.id, e)}><FiTrash2/></i></button>)}</div> : <div className="ai-history-empty">Your conversations will appear here.</div>}
        <div className="ai-history-note"><FiZap/> Your chats are private to your WattWise account.</div>
      </aside>
      <section className="ai-chat-panel panel">
        <div className="ai-chat-top"><div className="ai-avatar"><FiCpu/></div><div><b>WattWise AI</b><small><span className="status-dot"/> Gemini-powered assistant</small></div><span className="ai-model-tag">GEMINI AI</span></div>
        <div className="ai-messages">
          {messages.length === 0 && <div className="ai-welcome"><div className="ai-welcome-icon"><FiZap/></div><h2>Hi! I'm WattWise AI.</h2><p>I'm here to help with electricity consumption, saving energy and much more. What would you like to know?</p><div className="ai-suggestions">{suggestions.map(item => <button key={item} onClick={() => sendMessage(item)}>{item}<FiArrowUp/></button>)}</div></div>}
          {messages.map((message, index) => <div className={`ai-message-row ${message.role === 'user' ? 'from-user' : 'from-ai'}`} key={`${index}-${message.created_at || ''}`}><div className="ai-message-avatar">{message.role === 'user' ? <FiUser/> : <FiCpu/>}</div><div className="ai-message-content"><div className="ai-message-label">{message.role === 'user' ? 'You' : 'WattWise AI'}</div><div className="ai-bubble">{message.content}</div>{message.role === 'model' && <button className="ai-copy" onClick={() => copyMessage(message.content, index)}>{copied === index ? <FiCheck/> : <FiCopy/>} {copied === index ? 'Copied' : 'Copy'}</button>}</div></div>)}
          {loading && <div className="ai-message-row from-ai"><div className="ai-message-avatar"><FiCpu/></div><div className="ai-message-content"><div className="ai-message-label">WattWise AI</div><div className="ai-bubble ai-typing"><span/><span/><span/></div></div></div>}
          <div ref={bottomRef}/>
        </div>
        {error && <div className="ai-error">{error}</div>}
        <form className="ai-composer" onSubmit={e => { e.preventDefault(); sendMessage(); }}><textarea ref={inputRef} value={prompt} onChange={e => setPrompt(e.target.value)} onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); } }} placeholder="Message WattWise AI…" rows="1" disabled={loading}/><button type="submit" disabled={!prompt.trim() || loading} aria-label="Send message"><FiArrowUp/></button><small>Enter to send · Shift + Enter for a new line</small></form>
        <div className="ai-disclaimer">AI can make mistakes. Verify important electricity-bill and safety information with your electricity provider or a qualified professional.</div>
      </section>
    </div>
  </div>;
}
