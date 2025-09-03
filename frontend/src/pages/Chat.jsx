import React, { useState, useEffect } from 'react';
import Sidebar from '../components/Sidebar';
import ChatWindow from '../components/ChatWindow';
import InputBox from '../components/InputBox';
import '../styles/ChatLayout.css';
import { fetchUserChats, deleteChatSession } from '../utils/api';

function Chat() {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [messages, setMessages] = useState([]);
  const [chatHistory, setChatHistory] = useState([]);
  const [activeChat, setActiveChat] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const checkIfMobile = () => {
      const mobile = window.innerWidth <= 768;
      setIsMobile(mobile);
      if (mobile !== isMobile) {
        setIsSidebarCollapsed(mobile);
      }
    };

    checkIfMobile();
    window.addEventListener('resize', checkIfMobile);

    const fetchChatHistory = async () => {
      try {
        const chats = await fetchUserChats();

        const sessions = {};
        chats.forEach(chat => {
          const sessionId = chat.session_id || 'undefined';
          if (!sessions[sessionId]) sessions[sessionId] = [];

          sessions[sessionId].push(
            {
              id: `${chat.id}-q`,
              sender: 'user',
              text: chat.message,
              timestamp: chat.created_at,
            },
            {
              id: `${chat.id}-r`,
              sender: 'bot',
              text: chat.response,
              timestamp: chat.created_at,
            }
          );
        });

        const formatted = Object.entries(sessions).map(([sessionId, messages]) => {
          const sortedMessages = messages.sort(
            (a, b) => new Date(a.timestamp) - new Date(b.timestamp)
          );
          return {
            id: sessionId,
            title: sortedMessages.find(m => m.sender === 'user')?.text?.slice(0, 30) || 'New Chat',
            messages: sortedMessages,
          };
        });

        // Sort sessions by last message timestamp (descending)
        formatted.sort((a, b) => {
          const aTime = new Date(a.messages.at(-1)?.timestamp || 0);
          const bTime = new Date(b.messages.at(-1)?.timestamp || 0);
          return bTime - aTime;
        });

        setChatHistory(formatted);
        setActiveChat(formatted[0]?.id || null);
        setMessages(formatted[0]?.messages || []);
      } catch (error) {
        console.error('❌ Failed to load chat history:', error);
      }
    };

    fetchChatHistory();
    return () => window.removeEventListener('resize', checkIfMobile);
  }, []);

  useEffect(() => {
    if (chatHistory.length > 0) {
      localStorage.setItem('chatHistory', JSON.stringify(chatHistory));
    }
  }, [chatHistory]);

  const handleNewChat = () => {
    const newChatId = Date.now().toString();
    const newChat = {
      id: newChatId,
      title: 'New Chat',
      messages: [],
    };
    setChatHistory(prev => [newChat, ...prev]);
    setActiveChat(newChatId);
    setMessages([]);
  };

  const handleSelectChat = (chatId) => {
    const selectedChat = chatHistory.find(chat => chat.id === chatId);
    if (selectedChat) {
      setActiveChat(chatId);
      setMessages(selectedChat.messages);
    }
    if (isMobile) {
      setIsSidebarCollapsed(true);
    }
  };

  const handleDeleteChat = async (chatId) => {
    try {
      await deleteChatSession(chatId);
    } catch (err) {
      console.error('❌ Failed to delete session on server:', err);
    }

    const updatedHistory = chatHistory.filter(chat => chat.id !== chatId);
    setChatHistory(updatedHistory);

    if (activeChat === chatId) {
      setActiveChat(updatedHistory[0]?.id || null);
      setMessages(updatedHistory[0]?.messages || []);
    }

    if (updatedHistory.length === 0) {
      localStorage.removeItem('chatHistory');
    }
  };

  const handleSendMessage = async (messageText) => {
    if (!messageText.trim()) return;

    let sessionId = activeChat;
    if (!sessionId || sessionId === 'undefined') {
      sessionId = Date.now().toString();
      const newChat = {
        id: sessionId,
        title: messageText.slice(0, 30),
        messages: [],
      };
      setChatHistory(prev => [newChat, ...prev]);
      setActiveChat(sessionId);
      setMessages([]);
    }

    const userMessage = {
      id: Date.now(),
      sender: 'user',
      text: messageText,
      timestamp: new Date(),
    };

    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);

    setChatHistory(prevHistory =>
      prevHistory.map(chat =>
        chat.id === sessionId
          ? {
              ...chat,
              messages: updatedMessages,
              title: chat.messages.length === 0 ? messageText.slice(0, 30) : chat.title,
            }
          : chat
      )
    );

    setIsLoading(true);

    try {
      const res = await fetch('http://localhost:5000/api/chats/send', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify({ message: messageText, sessionId }),
      });

      if (!res.ok) throw new Error(`Server error: ${res.statusText}`);

      const data = await res.json();

      const botMessage = {
        id: Date.now() + 1,
        sender: 'bot',
        text: data.response,
        timestamp: new Date(),
      };

      const updatedWithBot = [...updatedMessages, botMessage];
      setMessages(updatedWithBot);

      const updatedHistory = chatHistory.map(chat =>
        chat.id === sessionId ? { ...chat, messages: updatedWithBot } : chat
      );

      // Sort updatedHistory by last message timestamp
      updatedHistory.sort((a, b) => {
        const aTime = new Date(a.messages.at(-1)?.timestamp || 0);
        const bTime = new Date(b.messages.at(-1)?.timestamp || 0);
        return bTime - aTime;
      });

      setChatHistory(updatedHistory);
    } catch (error) {
      console.error('❌ Error sending message:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="chat-layout">
      <Sidebar
        history={chatHistory}
        activeChat={activeChat}
        onNewChat={handleNewChat}
        onSelectChat={handleSelectChat}
        onDeleteChat={handleDeleteChat}
        isMobile={isMobile}
        isCollapsed={isSidebarCollapsed}
        setIsCollapsed={setIsSidebarCollapsed}
      />

      <div className={`main-content ${isSidebarCollapsed ? 'sidebar-collapsed' : ''}`}>
        <ChatWindow messages={messages} loading={isLoading} activeChat={activeChat} />
        <InputBox onSend={handleSendMessage} disabled={isLoading || !activeChat} />
      </div>
    </div>
  );
}

export default Chat;
