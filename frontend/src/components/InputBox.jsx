import React, { useState, useRef, useEffect } from 'react';
import { FiSend, FiMic, FiPaperclip } from 'react-icons/fi';
import '../styles/InputBox.css';

function InputBox({ onSend, onFileUpload, loading }) {
  const [input, setInput] = useState('');
  const textareaRef = useRef(null);
  const fileInputRef = useRef(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!input.trim() || loading) return;
    onSend(input);
    setInput('');
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      handleSubmit(e);
    }
  };

  const handleVoiceInput = () => {
    if ('webkitSpeechRecognition' in window) {
      const recognition = new window.webkitSpeechRecognition();
      recognition.lang = 'en-US';
      recognition.interimResults = false;
      
      recognition.onstart = () => {
        setInput('Listening...');
      };
      
      recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        setInput(transcript);
      };
      
      recognition.onerror = (event) => {
        console.error('Speech recognition error', event.error);
        setInput('');
      };
      
      recognition.start();
    } else {
      alert('Speech recognition not supported in your browser');
    }
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    if (file.type === 'application/pdf' || 
        file.type === 'text/plain' || 
        file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
      onFileUpload(file);
    } else {
      alert('Please upload a PDF, TXT, or DOCX file');
    }
    
    // Reset file input
    e.target.value = '';
  };

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(
        textareaRef.current.scrollHeight,
        200
      )}px`;
    }
  }, [input]);

  return (
    <div className="input-container">
      <form onSubmit={handleSubmit} className="input-box">
        <div className="input-wrapper">
          <textarea
            ref={textareaRef}
            placeholder="Ask your legal query..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            rows={1}
            disabled={loading}
          />
          <div className="input-actions">
            <button
              type="button"
              className="file-btn"
              onClick={() => fileInputRef.current.click()}
              disabled={loading}
              title="Upload file"
            >
              <FiPaperclip />
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileUpload}
                accept=".pdf,.txt,.docx"
                style={{ display: 'none' }}
              />
            </button>
            <button
              type="button"
              className="voice-btn"
              onClick={handleVoiceInput}
              disabled={loading}
              title="Voice input"
            >
              <FiMic />
            </button>
            <button
              type="submit"
              className="send-btn"
              disabled={!input.trim() || loading}
              title="Send message"
            >
              <FiSend />
            </button>
          </div>
        </div>
        <div className="input-footer">
          <p>IndianKanoon.ai Copyright @ 2025</p>
        </div>
      </form>
    </div>
  );
}

export default InputBox;