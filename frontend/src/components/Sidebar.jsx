import React, { useState, useEffect } from 'react';
import { 
  FiPlus, 
  FiMessageSquare, 
  FiTrash2, 
  FiChevronLeft, 
  FiChevronRight,
  FiUser,
  FiLogOut,
  FiInfo,
  FiMail
} from 'react-icons/fi';
import { useNavigate } from 'react-router-dom';
import '../styles/Sidebar.css';

// Vite environment variable (safe fallback to localhost:5000)
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

function Sidebar({ 
  history, 
  activeChat, 
  onNewChat, 
  onSelectChat, 
  onDeleteChat,
  isMobile,
  isCollapsed,
  setIsCollapsed
}) {
  const [isHovered, setIsHovered] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchUserInfo = async () => {
      try {
        const userId = localStorage.getItem('userId');
        const token = localStorage.getItem('token');
        if (!userId || !token) return;

        const res = await fetch(`${API_URL}/api/users/${userId}`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        if (!res.ok) throw new Error('Failed to fetch user info');
        const data = await res.json();

        setUsername(data.username);
        setEmail(data.email);
      } catch (err) {
        console.error('Error fetching user info:', err);
      }
    };

    fetchUserInfo();
  }, []);

  const toggleSidebar = () => {
    setIsCollapsed(!isCollapsed);
  };

  const handleMouseEnter = () => {
    if (isCollapsed) {
      setIsHovered(true);
    }
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
  };

  const toggleProfileMenu = () => {
    setShowProfileMenu(!showProfileMenu);
  };

  const handleMenuAction = async (action) => {
    setShowProfileMenu(false);

    if (action === 'logout') {
      try {
        const token = localStorage.getItem('token');
        if (!token) throw new Error('No token found');

        await fetch(`${API_URL}/api/auth/logout`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          }
        });

        localStorage.clear();
        navigate('/');
      } catch (err) {
        console.error("Logout failed:", err);
      }
    } else if (action === 'about') {
      alert('This is a legal assistant app powered by AI.');
    } else if (action === 'contact') {
      alert('Contact us at: support@example.com');
    }
  };

  return (
    <div 
      className={`sidebar ${isCollapsed ? 'collapsed' : ''} ${isHovered ? 'hovered' : ''}`}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {(!isCollapsed || isHovered) ? (
        <>
          <div className="sidebar-header">
            <button className="new-chat-btn" onClick={onNewChat}>
              <FiPlus /> New chat
            </button>
            <button className="toggle-sidebar" onClick={toggleSidebar}>
              <FiChevronLeft className="icon" />
            </button>
          </div>

          <div className="history-section">
            <div className="section-header">
              <h3>Recent chats</h3>
            </div>
            <div className="history-list">
              {history.length === 0 ? (
                <p className="empty-history">No chat history</p>
              ) : (
                history.map((chat) => (
                  <div
                    key={chat.id}
                    className={`history-item ${activeChat === chat.id ? 'active' : ''}`}
                    onClick={() => onSelectChat(chat.id)}
                  >
                    <FiMessageSquare className="icon" />
                    <span className="truncate">{chat.title}</span>
                    <button
                      className="delete-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteChat(chat.id);
                      }}
                    >
                      <FiTrash2 />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Profile Section */}
          <div className="profile-section">
            <div className="profile-content" onClick={toggleProfileMenu}>
              <div className="profile-image">
                <FiUser className="profile-icon" />
              </div>
              {!isCollapsed && (
                <div className="profile-info">
                  <span className="profile-name">{username || 'Loading...'}</span>
                  <span className="profile-email">{email || ''}</span>
                </div>
              )}
            </div>

            {showProfileMenu && (
              <div className="profile-menu">
                <button 
                  className="profile-menu-item"
                  onClick={() => handleMenuAction('logout')}
                >
                  <FiLogOut className="menu-icon" /> Logout
                </button>
                <button 
                  className="profile-menu-item"
                  onClick={() => handleMenuAction('about')}
                >
                  <FiInfo className="menu-icon" /> About Us
                </button>
                <button 
                  className="profile-menu-item"
                  onClick={() => handleMenuAction('contact')}
                >
                  <FiMail className="menu-icon" /> Contact Us
                </button>
              </div>
            )}
          </div>
        </>
      ) : (
        <div className="collapsed-sidebar">
          <button className="toggle-sidebar" onClick={toggleSidebar}>
            <FiChevronRight className="icon" />
          </button>
          <button className="new-chat-btn collapsed" onClick={onNewChat}>
            <FiPlus />
          </button>
          <div className="profile-image collapsed" onClick={toggleProfileMenu}>
            <FiUser className="profile-icon" />
          </div>
        </div>
      )}
    </div>
  );
}

export default Sidebar;
