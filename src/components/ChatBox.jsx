import { useState } from "react";

const ChatBox = ({ collapsed = false, onToggle = () => {} }) => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSend = async () => {
    if (!input.trim()) return;
    const userMessage = { role: "user", content: input };
    setMessages([...messages, userMessage]);
    setLoading(true);
    setInput("");

    try {
      const response = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${import.meta.env.VITE_OPENAI_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "gpt-4o-mini", // lightweight + fast
          messages: [
            {
              role: "system",
              content:
                "You are an AI assistant that helps users identify recent disaster reports, floods, or emergencies in different cities. Be concise and factual.",
            },
            ...messages,
            userMessage,
          ],
        }),
      });

      const data = await response.json();
      const aiMessage = data.choices?.[0]?.message?.content || "No response from AI.";
      setMessages((prev) => [...prev, { role: "assistant", content: aiMessage }]);
    } catch (err) {
      console.error(err);
      setMessages((prev) => [...prev, { role: "assistant", content: "Error connecting to AI." }]);
    }

    setLoading(false);
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") handleSend();
  };

  return (
    <div className={`chatbox-container ${collapsed ? "collapsed" : ""}`}>
      <div className="chatbox-toggle">
        <span className="chat-title">Chat</span>
        <button
          className="chat-collapse-btn"
          onClick={onToggle}
          aria-expanded={!collapsed}
          aria-label={collapsed ? "Expand chat" : "Collapse chat"}
        >
          {collapsed ? "▲" : "▼"}
        </button>
      </div>

      <div className="chat-messages">
        {messages.map((m, i) => (
          <div key={i} className={`chat-message ${m.role}`}>
            <p>{m.content}</p>
          </div>
        ))}
        {loading && <div className="chat-message assistant"><p>Thinking...</p></div>}
      </div>

      <div className="chat-input">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyPress}
          placeholder="Ask about floods or disasters..."
        />
        <button onClick={handleSend}>Send</button>
      </div>
    </div>
  );
};

export default ChatBox;
