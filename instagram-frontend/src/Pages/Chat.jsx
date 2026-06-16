import React, { useState, useEffect, useRef } from "react";
import { io } from "socket.io-client";

let socket;
try {
  socket = io("http://localhost:3000");
} catch (error) {
  console.error("Socket connection failed:", error);
}

function Chat() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  
  // 🚀 AUTO-DETECT USER LOGIC FOR TESTING
  const [currentUser] = useState(() => {
    const isIncognito = window.crypto && window.navigator.maxTouchPoints === 0 && !window.sidebar;
    return window.location.hash === "#ali" || localStorage.getItem("test_user") === "ali" ? "ali" : "asma";
  });
  
  // Dynamic list configuration
  const [recentChats, setRecentChats] = useState([]);
  const [activeChatUser, setActiveChatUser] = useState("");

  // Search input state
  const [searchUsername, setSearchUsername] = useState("");
  const chatEndRef = useRef(null);

  // ==========================================
  // NEW STATES & REFS FOR TYPING INDICATOR (SAFE ZONE)
  // ==========================================
  const [isPeerTyping, setIsPeerTyping] = useState(false);
  const [typingUsername, setTypingUsername] = useState("");
  const typingTimeoutRef = useRef(null);

  // Default lists set karne ke liye according to current user
  useEffect(() => {
    if (currentUser === "asma") {
      setRecentChats(["ali", "muneeb", "ayesha"]);
      setActiveChatUser("ali");
    } else {
      setRecentChats(["asma", "muneeb", "ayesha"]);
      setActiveChatUser("asma");
    }
  }, [currentUser]);

  // 1. History Fetch Function
  useEffect(() => {
    if (!activeChatUser) return;
    
    fetch(`http://localhost:3000/chat/history?sender=${currentUser}&receiver=${activeChatUser}`)
      .then((res) => {
        if (!res.ok) throw new Error("API issues");
        return res.json();
      })
      .then((data) => {
        if (Array.isArray(data)) setMessages(data);
      })
      .catch((err) => {
        console.log("Using local simulation mode", err);
      });

    // Jab bhi active user change ho, purana typing status reset ho jaye
    setIsPeerTyping(false);
  }, [activeChatUser, currentUser]);

  // 2. Socket Message & Typing Listener
  useEffect(() => {
    if (!socket) return;

    const handleIncoming = (newMessage) => {
      if (
        (newMessage.sender.toLowerCase() === currentUser.toLowerCase() && newMessage.receiver.toLowerCase() === activeChatUser.toLowerCase()) ||
        (newMessage.sender.toLowerCase() === activeChatUser.toLowerCase() && newMessage.receiver.toLowerCase() === currentUser.toLowerCase())
      ) {
        setMessages((prev) => [...prev, newMessage]);
      }
    };

    // FIXED: Case-insensitive matching aur proper typing state updates
    const handleUserTyping = (data) => {
      if (
        data.sender.toLowerCase() === activeChatUser.toLowerCase() && 
        data.receiver.toLowerCase() === currentUser.toLowerCase()
      ) {
        setTypingUsername(data.sender);
        setIsPeerTyping(data.isTyping);
      }
    };

    socket.on("receiveMessage", handleIncoming);
    socket.on("userTyping", handleUserTyping); 

    return () => {
      socket.off("receiveMessage", handleIncoming);
      socket.off("userTyping", handleUserTyping); 
    };
  }, [activeChatUser, currentUser]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // 3. New User Search Handler
  const handleSearchUser = (e) => {
    e.preventDefault();
    const target = searchUsername.trim().toLowerCase();
    if (!target || target === currentUser) return;

    if (!recentChats.includes(target)) {
      setRecentChats([target, ...recentChats]);
    }
    
    setActiveChatUser(target);
    setSearchUsername("");
  };

  // 4. Send Message Function
  const handleSendMessage = () => {
    if (!input.trim() || !activeChatUser) return;

    const chatPayload = {
      sender: currentUser,
      receiver: activeChatUser,
      message: input.trim(),
    };

    if (socket && socket.connected) {
      socket.emit("sendMessage", chatPayload);
      socket.emit("stopTyping", { sender: currentUser, receiver: activeChatUser });
    } else {
      setMessages((prev) => [...prev, chatPayload]);
    }
    
    setInput("");
  };

  // NEW: Input field handler with debounce timeout
  const handleInputChange = (e) => {
    setInput(e.target.value); 

    if (!socket || !socket.connected || !activeChatUser) return;

    // Backend ko alert bhejein ke typing start ho gayi hai
    socket.emit("typing", { sender: currentUser, receiver: activeChatUser });

    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);

    // 1.5 seconds tak mazeed type na karne par status hatane ka signal bhejhein
    typingTimeoutRef.current = setTimeout(() => {
      socket.emit("stopTyping", { sender: currentUser, receiver: activeChatUser });
    }, 1500);
  };

  return (
    <div style={styles.chatContainer}>
      {/* LEFT SIDEBAR: INBOX WITH SEARCH */}
      <div style={styles.inboxSidebar}>
        <div style={styles.sidebarHeader}>
          <h3 style={{ margin: "0 0 5px 0" }}>{currentUser} (You) 💬</h3>
          <p style={{ fontSize: '11px', color: '#8e8e8e', margin: '0 0 10px 0' }}>
            {currentUser === 'asma' ? 'Open Incognito with URL#ali to become Ali' : 'Incognito Mode Active'}
          </p>
          
          {/* SEARCH USER FORM */}
          <form onSubmit={handleSearchUser} style={styles.searchForm}>
            <input 
              type="text" 
              placeholder="Search username (e.g. ali)..." 
              value={searchUsername}
              onChange={(e) => setSearchUsername(e.target.value)}
              style={styles.searchInput}
            />
            <button type="submit" style={styles.searchBtn}>🔍</button>
          </form>
        </div>

        <div style={styles.usersListContainer}>
          {recentChats.map((user) => (
            <div
              key={user}
              onClick={() => setActiveChatUser(user)}
              style={{
                ...styles.userCard,
                backgroundColor: activeChatUser === user ? "#efefef" : "transparent",
              }}
            >
              <div style={styles.avatar}></div>
              <div>
                <span style={styles.usernameText}>{user}</span>
                <p style={styles.subText}>Chat profile</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* RIGHT SIDEBAR: CHAT WINDOW */}
      <div style={styles.chatWindow}>
        <div style={styles.windowHeader}>
          <div style={styles.avatar}></div>
          <strong>{activeChatUser || "Select a user"}</strong>
        </div>

        <div style={styles.messagesBox}>
          {messages.map((msg, index) => {
            const isMe = msg.sender === currentUser;
            return (
              <div
                key={index}
                style={{
                  ...styles.messageRow,
                  justifyContent: isMe ? "flex-end" : "flex-start", // FIXED: 'justify' to 'justifyContent'
                }}
              >
                <div
                  style={{
                    ...styles.messageBubble,
                    backgroundColor: isMe ? "#3797f0" : "#efefef",
                    color: isMe ? "#fff" : "#000",
                  }}
                >
                  {msg.message}
                </div>
              </div>
            );
          })}
          
          {/* NEW: TYPING STATUS INDICATOR UI DISPLAY */}
          {isPeerTyping && (
            <div style={styles.typingIndicator}>
              {typingUsername} is typing...
            </div>
          )}
          
          <div ref={chatEndRef} />
        </div>

        <div style={styles.inputSection}>
          <div style={styles.inputWrapper}>
            <input
              type="text"
              value={input}
              onChange={handleInputChange}
              placeholder="Message..."
              style={styles.chatInputField}
              disabled={!activeChatUser}
              onKeyDown={(e) => e.key === "Enter" && handleSendMessage()}
            />
            <button onClick={handleSendMessage} style={styles.sendButton} disabled={!activeChatUser}>
              Send
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  chatContainer: { display: "flex", width: "100%", maxWidth: "935px", height: "85vh", margin: "20px auto", border: "1px solid #dbdbdb", borderRadius: "4px", backgroundColor: "#fff", fontFamily: "sans-serif" },
  inboxSidebar: { width: "300px", borderRight: "1px solid #dbdbdb", display: "flex", flexDirection: "column" },
  sidebarHeader: { padding: "15px", borderBottom: "1px solid #dbdbdb", display: "flex", flexDirection: "column" },
  searchForm: { display: "flex", gap: "5px" },
  searchInput: { flex: 1, padding: "6px 10px", borderRadius: "4px", border: "1px solid #dbdbdb", fontSize: "13px", outline: "none" },
  searchBtn: { background: "#efefef", border: "1px solid #dbdbdb", borderRadius: "4px", cursor: "pointer", padding: "0 8px" },
  usersListContainer: { flex: 1, overflowY: "auto" },
  userCard: { display: "flex", alignItems: "center", gap: "12px", padding: "12px 20px", cursor: "pointer" },
  avatar: { width: "40px", height: "40px", borderRadius: "50%", backgroundColor: "#dbdbdb" },
  usernameText: { fontWeight: "600", fontSize: "14px", color: "#262626" },
  subText: { fontSize: "12px", color: "#8e8e8e", margin: "3px 0 0 0" },
  chatWindow: { flex: 1, display: "flex", flexDirection: "column", backgroundColor: "#fff" },
  windowHeader: { display: "flex", alignItems: "center", gap: "12px", padding: "14px 20px", borderBottom: "1px solid #dbdbdb" },
  messagesBox: { flex: 1, padding: "20px", overflowY: "auto", display: "flex", flexDirection: "column", gap: "8px" },
  messageRow: { display: "flex", width: "100%" },
  messageBubble: { maxWidth: "60%", padding: "10px 16px", borderRadius: "22px", fontSize: "14px", lineBreak: "anywhere" },
  inputSection: { padding: "20px" },
  inputWrapper: { display: "flex", alignItems: "center", border: "1px solid #dbdbdb", borderRadius: "22px", padding: "4px 12px 4px 16px" },
  chatInputField: { flex: 1, border: "none", outline: "none", height: "36px", fontSize: "14px" },
  sendButton: { background: "none", border: "none", color: "#0095f6", fontWeight: "600", fontSize: "14px", cursor: "pointer" },
  
  // FIXED: 'italic: true' badal kar 'fontStyle: "italic"' kiya gaya hai
  typingIndicator: { fontSize: "12px", color: "#8e8e8e", fontStyle: "italic", padding: "5px 10px", alignSelf: "flex-start" }
};

export default Chat;