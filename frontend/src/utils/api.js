// src/utils/api.js

const API_BASE = 'http://localhost:5000/api';

export async function loginUser(email, password) {
  const res = await fetch(`${API_BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });

  const data = await res.json();

  return {
    success: res.ok,
    ...data,
  };
}

export async function registerUser({ username, email, password }) {
  const res = await fetch(`${API_BASE}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, email, password }),
  });

  const data = await res.json();

  return {
    success: res.ok,
    ...data,
  };
}

export async function sendQuery(query) {
  const res = await fetch('http://localhost:8000/query', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query }),
  });

  if (!res.ok) throw new Error("Failed to fetch from RAG");

  const data = await res.json();
  return {
    answer: data.answer,
    sources: data.sources
  };
}

export const sendOTP = async ({ email, phone }) => {
  try {
    const response = await fetch('/api/auth/send-otp', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, phone }),
    });
    return await response.json();
  } catch (error) {
    console.error('Error sending OTP:', error);
    return { success: false };
  }
};

export const verifyOTP = async ({ email, phone, otp }) => {
  try {
    const response = await fetch('/api/auth/verify-otp', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, phone, otp }),
    });
    return await response.json();
  } catch (error) {
    console.error('Error verifying OTP:', error);
    return false;
  }
};

// ✅ FIXED: Secure endpoint for fetching user's chat history using token
export async function fetchUserChats() {
  const res = await fetch(`${API_BASE}/chats/history`, {
    headers: {
      'Authorization': `Bearer ${localStorage.getItem('token')}`
    }
  });

  if (!res.ok) {
    throw new Error('Failed to fetch user chat history');
  }

  const data = await res.json();
  return data;
}

export async function deleteChatSession(sessionId) {
  const res = await fetch(`http://localhost:5000/api/chats/session/${sessionId}`, {
    method: 'DELETE',
    headers: {
      'Authorization': `Bearer ${localStorage.getItem('token')}`,
    },
  });

  if (!res.ok) throw new Error('Failed to delete chat session');

  return await res.json();
}

