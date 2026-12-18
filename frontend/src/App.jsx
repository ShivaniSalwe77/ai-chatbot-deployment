
// import { useEffect, useRef, useState } from "react";
// import axios from "axios";

// import {
//   Bot,
//   Plus,
//   MessageSquare,
//   Trash2,
//   Send,
//   Menu,
//   X,
//   Sparkles,
//   PanelLeftClose,
//   User,
//   ChevronDown,
// } from "lucide-react";

// const API_URL = "http://127.0.0.1:8000/chat";

// const STORAGE_KEY = "gemini_chat_conversations";

// function App() {
//   // Load previous conversations from localStorage
//   const [chats, setChats] = useState(() => {
//     try {
//       return JSON.parse(
//         localStorage.getItem(STORAGE_KEY) || "[]"
//       );
//     } catch {
//       return [];
//     }
//   });

//   // Currently selected conversation
//   const [activeChatId, setActiveChatId] = useState(null);

//   // Input field
//   const [input, setInput] = useState("");

//   // Loading and error states
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState("");

//   // Sidebar mobile visibility
//   const [sidebarOpen, setSidebarOpen] = useState(false);

//   // Scroll reference
//   const messagesEndRef = useRef(null);
//   const textareaRef = useRef(null);

//   // Get active conversation
//   const activeChat = chats.find(
//     (chat) => chat.id === activeChatId
//   );

//   const messages = activeChat?.messages || [];

//   // Save conversations whenever chats change
//   useEffect(() => {
//     localStorage.setItem(
//       STORAGE_KEY,
//       JSON.stringify(chats)
//     );
//   }, [chats]);

//   // Automatically scroll to latest message
//   useEffect(() => {
//     messagesEndRef.current?.scrollIntoView({
//       behavior: "smooth",
//     });
//   }, [messages, loading]);

//   // Create a new conversation
//   const createNewChat = () => {
//     setActiveChatId(null);
//     setInput("");
//     setError("");
//     setSidebarOpen(false);
//   };

//   // Select an existing conversation
//   const selectChat = (id) => {
//     setActiveChatId(id);
//     setInput("");
//     setError("");
//     setSidebarOpen(false);
//   };

//   // Delete conversation
//   const deleteChat = (id) => {
//     setChats((prev) =>
//       prev.filter((chat) => chat.id !== id)
//     );

//     if (activeChatId === id) {
//       setActiveChatId(null);
//     }
//   };

//   // Send message to Gemini through FastAPI
//   const sendMessage = async () => {
//     const userQuestion = input.trim();

//     if (!userQuestion || loading) return;

//     // Create new chat ID if this is a new conversation
//     const chatId = activeChatId || crypto.randomUUID();

//     const userMessage = {
//       role: "user",
//       content: userQuestion,
//     };

//     // Previous messages + current user message
//     const updatedMessages = [
//       ...messages,
//       userMessage,
//     ];

//     // Create conversation object
//     const newChat = {
//       id: chatId,
//       title: messages.length === 0
//         ? userQuestion.slice(0, 35)
//         : activeChat?.title || "New Chat",
//       messages: updatedMessages,
//       updatedAt: new Date().toISOString(),
//     };

//     // Update UI immediately
//     setActiveChatId(chatId);
//     setInput("");
//     setError("");
//     setLoading(true);

//     setChats((prev) => {
//       const exists = prev.some(
//         (chat) => chat.id === chatId
//       );

//       if (exists) {
//         return prev.map((chat) =>
//           chat.id === chatId ? newChat : chat
//         );
//       }

//       return [newChat, ...prev];
//     });

//     try {
//       // Call existing FastAPI endpoint
//       const response = await axios.post(API_URL, {
//         messages: updatedMessages,
//       });

//       const aiMessage = {
//         role: "assistant",
//         content: response.data.reply,
//       };

//       // Update conversation with AI response
//       setChats((prev) =>
//         prev.map((chat) =>
//           chat.id === chatId
//             ? {
//                 ...chat,
//                 messages: [
//                   ...chat.messages,
//                   aiMessage,
//                 ],
//                 updatedAt: new Date().toISOString(),
//               }
//             : chat
//         )
//       );

//     } catch (err) {
//       console.error("Chat API Error:", err);

//       setError(
//         err.response?.data?.detail ||
//         "Unable to connect to AI. Please try again."
//       );

//     } finally {
//       setLoading(false);
//       textareaRef.current?.focus();
//     }
//   };

//   // Enter sends, Shift + Enter adds new line
//   const handleKeyDown = (e) => {
//     if (e.key === "Enter" && !e.shiftKey) {
//       e.preventDefault();
//       sendMessage();
//     }
//   };

//   // Format conversation time
//   const formatDate = (date) => {
//     const currentDate = new Date(date);

//     return currentDate.toLocaleDateString(
//       "en-IN",
//       {
//         day: "2-digit",
//         month: "short",
//       }
//     );
//   };

//   return (
//     <div className="flex h-dvh overflow-hidden bg-[#f8fafc] text-slate-800">

//       {/* MOBILE SIDEBAR OVERLAY */}
//       {sidebarOpen && (
//         <div
//           className="fixed inset-0 z-40 bg-black/40 lg:hidden"
//           onClick={() => setSidebarOpen(false)}
//         />
//       )}

//       {/* SIDEBAR */}
//       <aside
//         className={`
//           fixed inset-y-0 left-0 z-50 flex w-[280px]
//           flex-col border-r border-slate-200 bg-[#111827]
//           text-white transition-transform duration-300
//           lg:static lg:translate-x-0
//           ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}
//         `}
//       >

//         {/* Sidebar header */}
//         <div className="flex h-[72px] items-center justify-between border-b border-white/10 px-5">

//           <div className="flex items-center gap-3">
//             <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500">
//               <Bot size={23} />
//             </div>

//             <div>
//               <h2 className="text-base font-semibold">
//                 Gemini Chat
//               </h2>
//               <p className="text-xs text-slate-400">
//                 AI Assistant
//               </p>
//             </div>
//           </div>

//           <button
//             onClick={() => setSidebarOpen(false)}
//             className="rounded-lg p-2 text-slate-400 hover:bg-white/10 lg:hidden"
//           >
//             <X size={20} />
//           </button>

//           <button
//             onClick={createNewChat}
//             className="hidden rounded-lg p-2 text-slate-400 hover:bg-white/10 lg:block"
//             title="Close current chat"
//           >
//             <PanelLeftClose size={19} />
//           </button>

//         </div>

//         {/* New chat button */}
//         <div className="p-4">

//           <button
//             onClick={createNewChat}
//             className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-500"
//           >
//             <Plus size={19} />
//             New Chat
//           </button>

//         </div>

//         {/* Chat history */}
//         <div className="flex-1 overflow-y-auto px-3">

//           <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
//             Your conversations
//           </p>

//           {chats.length === 0 ? (

//             <div className="px-3 py-6 text-center text-sm text-slate-500">
//               No conversations yet.
//               <br />
//               Start a new chat!
//             </div>

//           ) : (

//             <div className="space-y-1">

//               {chats.map((chat) => (

//                 <div
//                   key={chat.id}
//                   className={`
//                     group flex items-center gap-2 rounded-xl px-3 py-3
//                     transition
//                     ${
//                       activeChatId === chat.id
//                         ? "bg-white/10 text-white"
//                         : "text-slate-400 hover:bg-white/5 hover:text-white"
//                     }
//                   `}
//                 >

//                   <button
//                     onClick={() => selectChat(chat.id)}
//                     className="flex min-w-0 flex-1 items-center gap-3 text-left"
//                   >

//                     <MessageSquare
//                       size={17}
//                       className="shrink-0"
//                     />

//                     <div className="min-w-0 flex-1">
//                       <p className="truncate text-sm">
//                         {chat.title}
//                       </p>

//                       <p className="mt-1 text-[10px] text-slate-500">
//                         {formatDate(chat.updatedAt)}
//                       </p>
//                     </div>

//                   </button>

//                   <button
//                     onClick={() => deleteChat(chat.id)}
//                     className="rounded-lg p-2 text-slate-500 opacity-100 transition hover:bg-red-500/10 hover:text-red-400 lg:opacity-0 lg:group-hover:opacity-100"
//                     title="Delete conversation"
//                   >
//                     <Trash2 size={15} />
//                   </button>

//                 </div>

//               ))}

//             </div>

//           )}

//         </div>

//         {/* Sidebar footer */}
//         <div className="border-t border-white/10 p-4">

//           <div className="flex items-center gap-3 rounded-xl bg-white/5 p-3">

//             <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-500/20 text-blue-300">
//               <User size={19} />
//             </div>

//             <div>
//               <p className="text-sm font-medium">
//                 My Account
//               </p>
//               <p className="text-xs text-slate-500">
//                 Gemini Assistant
//               </p>
//             </div>

//           </div>

//         </div>

//       </aside>


//       {/* MAIN CONTENT */}
//       <main className="flex min-w-0 flex-1 flex-col">

//         {/* HEADER */}
//         <header className="flex h-[72px] shrink-0 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-7">

//           <div className="flex items-center gap-3">

//             <button
//               onClick={() => setSidebarOpen(true)}
//               className="rounded-lg p-2 hover:bg-slate-100 lg:hidden"
//             >
//               <Menu size={22} />
//             </button>

//             <div>
//               <h1 className="text-base font-semibold text-slate-800">
//                 {activeChat?.title || "New Conversation"}
//               </h1>

//               <p className="hidden text-xs text-slate-500 sm:block">
//                 Your personal AI assistant
//               </p>
//             </div>

//           </div>

//           <div className="flex items-center gap-2 rounded-full border border-green-200 bg-green-50 px-3 py-1.5">

//             <span className="h-2 w-2 rounded-full bg-green-500" />

//             <span className="text-xs font-medium text-green-700">
//               AI Online
//             </span>

//           </div>

//         </header>


//         {/* MESSAGES AREA */}
//         <div className="flex-1 overflow-y-auto">

//           <div className="mx-auto flex min-h-full w-full max-w-4xl flex-col px-4 py-8 sm:px-8">

//             {messages.length === 0 ? (

//               /* WELCOME SCREEN */
//               <div className="flex flex-1 flex-col items-center justify-center py-12 text-center">

//                 <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-3xl bg-blue-100 text-blue-600 shadow-sm">
//                   <Sparkles size={38} />
//                 </div>

//                 <h2 className="text-2xl font-bold tracking-tight text-slate-800 sm:text-3xl">
//                   How can I help you today?
//                 </h2>

//                 <p className="mt-3 max-w-md text-sm leading-6 text-slate-500">
//                   Ask me anything. I can help you with
//                   programming, learning, writing, ideas
//                   and much more.
//                 </p>

//                 {/* Suggestion cards */}
//                 <div className="mt-10 grid w-full max-w-2xl grid-cols-1 gap-3 sm:grid-cols-2">

//                   {[
//                     {
//                       title: "Learn programming",
//                       description: "Explain React and Python concepts",
//                       prompt: "Explain React hooks with examples",
//                     },
//                     {
//                       title: "Write code",
//                       description: "Help me write and debug code",
//                       prompt: "Create a simple Python CRUD API",
//                     },
//                     {
//                       title: "Learn AI",
//                       description: "Understand Generative AI",
//                       prompt: "Explain how Generative AI works",
//                     },
//                     {
//                       title: "Generate ideas",
//                       description: "Explore new project ideas",
//                       prompt: "Give me five beginner AI project ideas",
//                     },
//                   ].map((item) => (

//                     <button
//                       key={item.title}
//                       onClick={() => setInput(item.prompt)}
//                       className="rounded-2xl border border-slate-200 bg-white p-4 text-left transition hover:border-blue-300 hover:bg-blue-50/50"
//                     >

//                       <p className="text-sm font-semibold text-slate-800">
//                         {item.title}
//                       </p>

//                       <p className="mt-1 text-xs text-slate-500">
//                         {item.description}
//                       </p>

//                     </button>

//                   ))}

//                 </div>

//               </div>

//             ) : (

//               /* CHAT MESSAGES */
//               <div className="space-y-8">

//                 {messages.map((message, index) => (

//                   <div
//                     key={`${activeChatId}-${index}`}
//                     className={`
//                       flex gap-3 sm:gap-4
//                       ${
//                         message.role === "user"
//                           ? "flex-row-reverse"
//                           : "flex-row"
//                       }
//                     `}
//                   >

//                     {/* Avatar */}
//                     <div
//                       className={`
//                         flex h-9 w-9 shrink-0 items-center justify-center rounded-full
//                         ${
//                           message.role === "user"
//                             ? "bg-slate-200 text-slate-700"
//                             : "bg-blue-600 text-white"
//                         }
//                       `}
//                     >
//                       {message.role === "user" ? (
//                         <User size={18} />
//                       ) : (
//                         <Bot size={19} />
//                       )}
//                     </div>

//                     {/* Message */}
//                     <div
//                       className={`
//                         max-w-[85%] min-w-0 sm:max-w-[80%]
//                         ${
//                           message.role === "user"
//                             ? "rounded-2xl rounded-tr-sm bg-blue-600 px-4 py-3 text-white"
//                             : "pt-1 text-slate-700"
//                         }
//                       `}
//                     >

//                       <p className="mb-1 text-xs font-semibold opacity-70">
//                         {message.role === "user" ? "You" : "Gemini"}
//                       </p>

//                       <p className="whitespace-pre-wrap break-words text-sm leading-7">
//                         {message.content}
//                       </p>

//                     </div>

//                   </div>

//                 ))}

//                 {/* AI loading */}
//                 {loading && (

//                   <div className="flex items-start gap-3">

//                     <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-600 text-white">
//                       <Bot size={19} />
//                     </div>

//                     <div className="pt-2">

//                       <p className="mb-2 text-xs font-semibold text-slate-500">
//                         Gemini is thinking
//                       </p>

//                       <div className="flex gap-1.5">

//                         <span className="h-2 w-2 animate-bounce rounded-full bg-blue-500" />
//                         <span className="h-2 w-2 animate-bounce rounded-full bg-blue-500 [animation-delay:150ms]" />
//                         <span className="h-2 w-2 animate-bounce rounded-full bg-blue-500 [animation-delay:300ms]" />

//                       </div>

//                     </div>

//                   </div>

//                 )}

//                 <div ref={messagesEndRef} />

//               </div>

//             )}

//             {/* Error */}
//             {error && (

//               <div className="mt-5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-600">
//                 {error}
//               </div>

//             )}

//           </div>

//         </div>


//         {/* MESSAGE INPUT */}
//         <div className="shrink-0 border-t border-slate-200 bg-white px-4 py-5 sm:px-8">

//           <div className="mx-auto max-w-4xl">

//             <div className="flex items-end gap-3 rounded-2xl border border-slate-300 bg-white p-3 shadow-sm transition focus-within:border-blue-400 focus-within:ring-4 focus-within:ring-blue-50">

//               <textarea
//                 ref={textareaRef}
//                 value={input}
//                 onChange={(e) => setInput(e.target.value)}
//                 onKeyDown={handleKeyDown}
//                 placeholder="Message Gemini..."
//                 rows={1}
//                 disabled={loading}
//                 className="max-h-40 min-h-[44px] flex-1 resize-y bg-transparent px-2 py-3 text-sm text-slate-800 outline-none placeholder:text-slate-400 disabled:opacity-50"
//               />

//               <button
//                 onClick={sendMessage}
//                 disabled={!input.trim() || loading}
//                 className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300"
//                 title="Send message"
//               >

//                 <Send size={18} />

//               </button>

//             </div>

//             <p className="mt-3 text-center text-[11px] text-slate-400">
//               Powered by Google Gemini · AI can make mistakes.
//             </p>

//             <p className="mt-1 text-center text-[10px] text-slate-400">
//               Press Enter to send · Shift + Enter for a new line
//             </p>

//           </div>

//         </div>

//       </main>

//     </div>
//   );
// }

// export default App;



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

// const API_URL = "http://127.0.0.1:8000/chat";
const API_URL ="https://ai-chatbot-deployment-ddhf-8kmfilewl-shivanisalwe77s-projects.vercel.app/"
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
      const response = await axios.post(API_URL, {
        messages: updatedMessages,
      });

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
