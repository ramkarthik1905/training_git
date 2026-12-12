import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../lib/api";
import { clearLoginSession } from "../lib/auth";
import "./Chat.css";

const SAMPLE_PROMPTS = [
  "Show all products",
  "What is the cheapest product?",
  "Products under 20000",
  "Recommend wireless headphones",
  "Compare phones",
];

function getConversationKey() {
  const owner = localStorage.getItem("email") || localStorage.getItem("token") || "guest";
  return `shopping-chat:${owner}`;
}

export default function Chat() {
  const [products, setProducts] = useState([]);
  const [message, setMessage] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [messages, setMessages] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(getConversationKey())) || [];
    } catch {
      return [];
    }
  });
  const messagesEndRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    async function fetchProducts() {
      try {
        const response = await fetch(`${API_BASE_URL}/products`, {
          headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
        });
        if (response.status === 401) {
          clearLoginSession();
          navigate("/login");
          return;
        }
        if (response.ok) setProducts(await response.json());
      } catch {
        setProducts([]);
      }
    }
    fetchProducts();
  }, [navigate]);

  useEffect(() => {
    localStorage.setItem(getConversationKey(), JSON.stringify(messages));
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  function createLocalAnswer(question) {
    const normalized = question.toLowerCase();
    const matches = products.filter((product) =>
      `${product.name || product.title || ""} ${product.description || ""}`
        .toLowerCase()
        .includes(normalized.replace(/[^a-z0-9]+/g, " ").trim().split(" ").find((word) => word.length > 3) || "")
    );

    if (!products.length) {
      return "I can only answer questions about products, but I could not load the product catalog.";
    }

    if (/cheapest|lowest price|budget/.test(normalized)) {
      const cheapest = [...products].sort((a, b) => Number(a.price) - Number(b.price))[0];
      return `The lowest-priced product in our catalog is ${cheapest.name || cheapest.title} at ₹${cheapest.price}.`;
    }

    if (/expensive|highest price|premium/.test(normalized)) {
      const highest = [...products].sort((a, b) => Number(b.price) - Number(a.price))[0];
      return `The highest-priced product in our catalog is ${highest.name || highest.title} at ₹${highest.price}.`;
    }

    if (matches.length) {
      return matches.slice(0, 3).map((product) =>
        `${product.name || product.title}: ₹${product.price}. ${product.description || "No description available."}`
      ).join("\n");
    }

    return `I can answer from our product catalog, but I could not find a product matching "${question}".`;
  }

  async function submitText(rawText) {
    const text = rawText.trim();
    if (!text || isSending) return;

    const nextMessages = [...messages, { role: "user", content: text }];
    setMessages(nextMessages);
    setMessage("");
    setIsSending(true);

    try {
      const response = await fetch(`${API_BASE_URL}/ai/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
        body: JSON.stringify({ message: text, history: nextMessages }),
      });

      if (response.status === 401) {
        clearLoginSession();
        navigate("/login");
        return;
      }

      if (response.ok) {
        const contentType = response.headers?.get?.("content-type") || "";
        let answer = "";
        let sources = [];
        let intent = "";
        let confidence = null;
        let modelType = "";

        if (contentType.includes("application/json")) {
          const data = await response.json();
          answer = data.answer || data.message || data.text || "";
          sources = data.sources || [];
          intent = data.intent || "";
          confidence = typeof data.confidence === "number" ? data.confidence : null;
          modelType = data.modelType || "";
        } else {
          answer = await response.text();
        }
        if (answer.trim()) {
          setMessages((current) => [
            ...current,
            { role: "assistant", content: answer.trim(), sources, intent, confidence, modelType },
          ]);
          return;
        }
      }

      setMessages((current) => [
        ...current,
        { role: "assistant", content: createLocalAnswer(text), intent: "local_fallback" },
      ]);
    } catch {
      setMessages((current) => [
        ...current,
        { role: "assistant", content: createLocalAnswer(text), intent: "local_fallback" },
      ]);
    } finally {
      setIsSending(false);
    }
  }

  function sendMessage(event) {
    event.preventDefault();
    submitText(message);
  }

  function clearConversation() {
    setMessages([]);
    localStorage.removeItem(getConversationKey());
  }

  return (
    <main className="chat-page">
      <section className="chat-panel">
        <div className="chat-header">
          <div>
            <p className="chat-eyebrow">ML Intent Classifier + TF-IDF Retriever</p>
            <h1>Shopping ML Chatbot</h1>
          </div>
          {messages.length > 0 && (
            <button type="button" onClick={clearConversation}>Clear chat</button>
          )}
        </div>

        <div className="chat-suggestions" aria-label="Sample prompts">
          {SAMPLE_PROMPTS.map((prompt) => (
            <button
              key={prompt}
              type="button"
              className="chat-chip"
              disabled={isSending}
              onClick={() => submitText(prompt)}
            >
              {prompt}
            </button>
          ))}
        </div>

        <div className="chat-messages" aria-live="polite">
          {messages.length === 0 ? (
            <div className="chat-empty">
              <p>Ask our trained ML model about products, prices, comparisons, or recommendations.</p>
            </div>
          ) : (
            messages.map((item, index) => (
              <div key={`${item.role}-${index}`} className={`chat-message ${item.role}`}>
                <div>{item.content}</div>
                {item.role === "assistant" && item.intent && (
                  <div className="chat-ml-meta">
                    <span>Intent: {item.intent}</span>
                    {item.confidence !== null && (
                      <span>{Math.round(item.confidence * 100)}% confidence</span>
                    )}
                    {item.modelType && <span>{item.modelType}</span>}
                  </div>
                )}
                {item.sources?.length > 0 && (
                  <div className="chat-sources">
                    <span>Matched Products</span>
                    {item.sources.slice(0, 3).map((source) => (
                      <small key={source.productId || source.name}>
                        {source.name} · ₹{source.price} · score {Number(source.score).toFixed(2)}
                      </small>
                    ))}
                  </div>
                )}
              </div>
            ))
          )}
          {isSending && <div className="chat-message assistant">Running ML model...</div>}
          <div ref={messagesEndRef} />
        </div>

        <form className="chat-input" onSubmit={sendMessage}>
          <input
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            placeholder="Ask about products, prices, or recommendations..."
            aria-label="Shopping chat message"
          />
          <button type="submit" disabled={isSending || !message.trim()}>
            Send
          </button>
        </form>
      </section>
    </main>
  );
}
