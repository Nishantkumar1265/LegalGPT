import React, { useRef, useEffect } from 'react';
import ChatMessage from './ChatMessage';
import '../styles/ChatWindow.css';
import logo from '../assets/logo.png'; 

function ChatWindow({ messages, loading }) {
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  return (
    <div className="chat-window">
      <div className="messages-container">
        {messages.length === 0 ? (
          <div className="empty-state">
            <img src={logo} alt="Website Logo" className="welcome-logo" />
            <h2>How can I help you today?</h2>
            <p>Ask me anything about legal matters, and I'll do my best to assist you.</p>
          </div>
        ) : (
          messages.map((msg, index) => (
            <ChatMessage key={`${msg.id || index}`} message={msg} />
          ))
        )}
        {loading && (
          <div className="typing-indicator">
            <div className="dot"></div>
            <div className="dot"></div>
            <div className="dot"></div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>
    </div>
  );
}

export default ChatWindow;