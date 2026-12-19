
import { useState } from "react";
import { Send, Bot, User, Sparkles } from "lucide-react";
import API from "../services/api";
import Layout from "../components/Layout";

function Chatbot() {
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);

  const [messages, setMessages] = useState([
    {
      sender: "bot",
      text: "Hello! I am SmartAsset Assistant. Ask me about your employees, assets, assignments or maintenance."
    }
  ]);

  const sendMessage = async (e) => {
    e.preventDefault();

    if (!question.trim() || loading) return;

    const userQuestion = question.trim();

    setMessages((prev) => [
      ...prev,
      { sender: "user", text: userQuestion }
    ]);

    setQuestion("");
    setLoading(true);

    try {
      const response = await API.post("/chat", {
        message: userQuestion
      });

      const botReply =
        response.data?.answer ||
        response.data?.response ||
        "Sorry, I could not understand the response.";

      setMessages((prev) => [
        ...prev,
        { sender: "bot", text: botReply }
      ]);

    } catch (err) {
      console.error("Chatbot Error:", err);
      console.error("Backend Response:", err.response?.data);

      const errorMessage =
        err.response?.data?.detail ||
        err.response?.data?.message ||
        err.message ||
        "Unable to connect to the assistant. Please try again.";

      setMessages((prev) => [
        ...prev,
        {
          sender: "bot",
          text: `Error: ${errorMessage}`
        }
      ]);

    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className="page-heading">
        <div>
          <h1>AI Assistant</h1>
          <p>Ask questions about your asset management system.</p>
        </div>
      </div>

      <div className="chat-card">

        {/* Chat Header */}
        <div className="chat-header">
          <div className="chat-header-icon">
            <Bot size={25} />
          </div>

          <div>
            <h3>SmartAsset Assistant</h3>
            <p>
              <span className="online-dot"></span>
              AI-powered asset support
            </p>
          </div>

          <Sparkles className="chat-sparkle" size={22} />
        </div>

        {/* Chat Messages */}
        <div className="chat-messages">
          {messages.map((msg, index) => (
            <div
              className={`chat-message ${msg.sender}`}
              key={index}
            >
              <div className="chat-avatar">
                {msg.sender === "bot" ? (
                  <Bot size={18} />
                ) : (
                  <User size={18} />
                )}
              </div>

              <p>{msg.text}</p>
            </div>
          ))}

          {loading && (
            <div className="chat-message bot">
              <div className="chat-avatar">
                <Bot size={18} />
              </div>
              <p className="typing">
                Assistant is thinking...
              </p>
            </div>
          )}
        </div>

        {/* Chat Input */}
        <form
          className="chat-input-area"
          onSubmit={sendMessage}
        >
          <input
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Ask something about your assets..."
            disabled={loading}
          />

          <button
            className="primary-button"
            type="submit"
            disabled={loading || !question.trim()}
          >
            <Send size={18} />
            {loading ? "Sending..." : "Send"}
          </button>
        </form>

      </div>
    </Layout>
  );
}

export default Chatbot;
