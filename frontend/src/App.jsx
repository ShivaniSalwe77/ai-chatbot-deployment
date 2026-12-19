
import { useEffect, useRef, useState } from "react";
import axios from "axios";
import {
  Plus,
  MessageSquare,
  Trash2,
  Send,
  Menu,
  X,
  Bot,
  User,
} from "lucide-react";

//const API_URL = "http://127.0.0.1:8000/chat";
const API_URL = `${
  import.meta.env.VITE_API_URL || "http://127.0.0.1:8000"
}/chat`;
const STORAGE_KEY = "gemini_chat_conversations";

function App() {
  const [chats, setChats] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    } catch {
      return [];
    }
  });

  const [activeChatId, setActiveChatId] = useState(null);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);

  const activeChat = chats.find((chat) => chat.id === activeChatId);
  const messages = activeChat?.messages || [];

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(chats));
  }, [chats]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages, loading]);

  const createNewChat = () => {
    setActiveChatId(null);
    setInput("");
    setError("");
    setSidebarOpen(false);
  };

  const selectChat = (id) => {
    setActiveChatId(id);
    setInput("");
    setError("");
    setSidebarOpen(false);
  };

  const deleteChat = (id) => {
    setChats((prev) => prev.filter((chat) => chat.id !== id));

    if (activeChatId === id) {
      setActiveChatId(null);
      setError("");
    }
  };

  const sendMessage = async () => {
    const userQuestion = input.trim();

    if (!userQuestion || loading) return;

    const chatId = activeChatId || crypto.randomUUID();

    const userMessage = {
      role: "user",
      content: userQuestion,
    };

    const updatedMessages = [...messages, userMessage];

    const newChat = {
      id: chatId,
      title:
        messages.length === 0
          ? userQuestion.slice(0, 35)
          : activeChat?.title || "New Chat",
      messages: updatedMessages,
      updatedAt: new Date().toISOString(),
    };

    setActiveChatId(chatId);
    setInput("");
    setError("");
    setLoading(true);

    setChats((prev) => {
      const exists = prev.some((chat) => chat.id === chatId);

      if (exists) {
        return prev.map((chat) => (chat.id === chatId ? newChat : chat));
      }

      return [newChat, ...prev];
    });

    try {
      const response = await axios.post(
  API_URL,
  {
    messages: updatedMessages,
  },
  {
    timeout: 60000,
  }
)
    

      const aiMessage = {
        role: "assistant",
        content: response.data.reply,
      };

      setChats((prev) =>
        prev.map((chat) =>
          chat.id === chatId
            ? {
                ...chat,
                messages: [...chat.messages, aiMessage],
                updatedAt: new Date().toISOString(),
              }
            : chat
        )
      );
    } catch (err) {
      console.error("Chat API Error:", err);

      setError(
        err.response?.data?.detail ||
          "Unable to connect to AI. Please try again."
      );
    } finally {
      setLoading(false);
      textareaRef.current?.focus();
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
    });
  };

  const suggestions = [
    {
      title: "Learn programming",
      description: "Understand React and Python",
      prompt: "Explain React hooks with examples",
    },
    {
      title: "Write some code",
      description: "Create and debug code",
      prompt: "Create a simple Python CRUD API",
    },
    {
      title: "Explore AI",
      description: "Learn about Generative AI",
      prompt: "Explain how Generative AI works",
    },
    {
      title: "Get project ideas",
      description: "Find ideas for your next project",
      prompt: "Give me five beginner AI project ideas",
    },
  ];

  return (
    <div className="app-layout">

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`sidebar ${sidebarOpen ? "sidebar-open" : ""}`}>
        <div className="sidebar-header">
          <div className="brand">
            <div className="brand-icon">
              <Bot size={21} />
            </div>
            <span>Gemini Chat</span>
          </div>

          <button
            className="icon-button mobile-close"
            onClick={() => setSidebarOpen(false)}
          >
            <X size={20} />
          </button>
        </div>

        <div className="sidebar-actions">
          <button className="new-chat-button" onClick={createNewChat}>
            <Plus size={18} />
            New chat
          </button>
        </div>

        <div className="history-section">
          <p className="section-label">Recent conversations</p>

          {chats.length === 0 ? (
            <p className="empty-history">Your chats will appear here.</p>
          ) : (
            chats.map((chat) => (
              <div
                key={chat.id}
                className={`history-item ${
                  activeChatId === chat.id ? "history-active" : ""
                }`}
              >
                <button
                  className="history-select"
                  onClick={() => selectChat(chat.id)}
                >
                  <MessageSquare size={16} />
                  <span>{chat.title}</span>
                </button>

                <button
                  className="delete-button"
                  onClick={() => deleteChat(chat.id)}
                  title="Delete chat"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))
          )}
        </div>

        <div className="sidebar-footer">
          <div className="account-icon">
            <User size={18} />
          </div>
          <div>
            <p className="account-name">My Account</p>
            <p className="account-subtitle">Personal assistant</p>
          </div>
        </div>
      </aside>

      {/* Main area */}
      <main className="main-content">

        {/* Header */}
        <header className="top-header">
          <div className="header-left">
            <button
              className="icon-button mobile-menu"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu size={21} />
            </button>

            <div>
              <h1>{activeChat?.title || "New conversation"}</h1>
              <p>Simple AI assistant</p>
            </div>
          </div>

          <span className="status-label">
            <span className="status-dot" />
            Online
          </span>
        </header>

        {/* Messages */}
        <section className="chat-area">
          <div className="chat-container">

            {messages.length === 0 ? (
              <div className="welcome-screen fade-up">
                <div className="welcome-icon">
                  <Bot size={30} />
                </div>

                <h2>What can I help you with?</h2>

                <p className="welcome-description">
                  Ask a question, learn something new, or work on an idea.
                </p>

                <div className="suggestion-grid">
                  {suggestions.map((item) => (
                    <button
                      key={item.title}
                      className="suggestion-card"
                      onClick={() => setInput(item.prompt)}
                    >
                      <span>{item.title}</span>
                      <p>{item.description}</p>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="message-list">
                {messages.map((message, index) => (
                  <div
                    key={`${activeChatId}-${index}`}
                    className={`message-row message-enter ${
                      message.role === "user" ? "user-row" : "assistant-row"
                    }`}
                  >
                    <div
                      className={`message-avatar ${
                        message.role === "user" ? "user-avatar" : "ai-avatar"
                      }`}
                    >
                      {message.role === "user" ? (
                        <User size={17} />
                      ) : (
                        <Bot size={18} />
                      )}
                    </div>

                    <div className="message-content">
                      <p className="message-author">
                        {message.role === "user" ? "You" : "Gemini"}
                      </p>

                      <div className="message-text">
                        {message.content}
                      </div>
                    </div>
                  </div>
                ))}

                {loading && (
                  <div className="message-row assistant-row message-enter">
                    <div className="message-avatar ai-avatar">
                      <Bot size={18} />
                    </div>

                    <div className="message-content">
                      <p className="message-author">Gemini</p>
                      <div className="typing-indicator">
                        <span />
                        <span />
                        <span />
                      </div>
                    </div>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>
            )}

            {error && (
              <div className="error-message">
                {error}
              </div>
            )}
          </div>
        </section>

        {/* Input */}
        <footer className="input-section">
          <div className="input-container">
            <textarea
              ref={textareaRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask anything..."
              rows={1}
              disabled={loading}
            />

            <button
              className="send-button"
              onClick={sendMessage}
              disabled={!input.trim() || loading}
              title="Send message"
            >
              <Send size={18} />
            </button>
          </div>

          <p className="input-note">
            Gemini can make mistakes. Check important information.
          </p>
        </footer>
      </main>
    </div>
  );
}

export default App;
