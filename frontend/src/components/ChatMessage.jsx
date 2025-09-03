import React from 'react';
import { FiUser, FiMessageSquare } from 'react-icons/fi';
import '../styles/ChatMessage.css';


function ChatMessage({ message }) {
  return (
    <div className={`chat-message ${message.sender}`}>
      <div className="message-container">
        <div className="avatar">
          {message.sender === 'user' ? (
            <FiUser className="icon" />
          ) : (
            <FiMessageSquare className="icon" />
          )}
        </div>
        <div className="content">
          <div className="sender">{message.sender === 'user' ? 'You' : 'Assistant'}</div>
          <div className="text">{message.text}</div>
          {message.timestamp && (
            <div className="timestamp">
              {new Date(message.timestamp).toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit',
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default ChatMessage;