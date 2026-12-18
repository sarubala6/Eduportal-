import { useState, useRef, useEffect } from "react";
import { Bot, Send, Loader2, User, Sparkles, Code2, BookOpen, Check, Copy } from "lucide-react";
import { PageHdr } from "../../components/common/PageHdr.jsx";
import { SectionCard } from "../../components/common/SectionCard.jsx";
import { NAVY } from "../../data/themeConfig.js";
import { aiService } from "../../../api/aiService.js";

// Helper component to render formatted Markdown in chat bubbles
function FormattedMessage({ text }) {
  const [copiedIndex, setCopiedIndex] = useState(null);

  const copyCode = (codeText, idx) => {
    navigator.clipboard.writeText(codeText);
    setCopiedIndex(idx);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  if (!text) return null;

  // Split content by code blocks: ```lang ... ```
  const parts = text.split(/(```[\s\S]*?```)/g);

  return (
    <div className="space-y-2.5 text-sm leading-relaxed">
      {parts.map((part, index) => {
        if (part.startsWith("```") && part.endsWith("```")) {
          // Extract language and code body
          const lines = part.slice(3, -3).trim().split("\n");
          const firstLine = lines[0].trim();
          const isLang = /^[a-zA-Z0-9_-]+$/.test(firstLine);
          const lang = isLang ? firstLine : "code";
          const codeBody = isLang ? lines.slice(1).join("\n") : lines.join("\n");

          return (
            <div key={index} className="my-2.5 rounded-xl overflow-hidden border border-slate-800 bg-slate-950 text-slate-100 shadow-md">
              <div className="flex items-center justify-between px-3.5 py-1.5 bg-slate-900 border-b border-slate-800 text-xs text-slate-400 font-mono">
                <span className="uppercase font-semibold tracking-wider text-[11px] text-teal-400">{lang}</span>
                <button
                  onClick={() => copyCode(codeBody, index)}
                  className="flex items-center gap-1 text-[11px] hover:text-white transition-colors py-0.5 px-2 rounded bg-slate-800 hover:bg-slate-700"
                >
                  {copiedIndex === index ? (
                    <>
                      <Check size={12} className="text-emerald-400" />
                      <span className="text-emerald-400">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy size={12} />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
              <pre className="p-3.5 text-xs font-mono overflow-x-auto leading-relaxed text-slate-200">
                <code>{codeBody}</code>
              </pre>
            </div>
          );
        }

        // Render normal text with bold, inline code, and line breaks
        const paragraphs = part.split("\n\n");
        return (
          <div key={index} className="space-y-2">
            {paragraphs.map((para, pIdx) => {
              const lines = para.split("\n");
              return (
                <div key={pIdx} className="space-y-1">
                  {lines.map((line, lIdx) => {
                    const trimmed = line.trim();
                    if (!trimmed) return null;

                    // Table formatting
                    if (trimmed.startsWith("|") && trimmed.endsWith("|")) {
                      return (
                        <div key={lIdx} className="font-mono text-xs overflow-x-auto py-1 text-slate-700">
                          {trimmed}
                        </div>
                      );
                    }

                    // Headers
                    if (trimmed.startsWith("### ")) {
                      return (
                        <h4 key={lIdx} className="font-bold text-slate-900 text-sm mt-2 mb-1">
                          {trimmed.replace(/^###\s+/, "")}
                        </h4>
                      );
                    }
                    if (trimmed.startsWith("#### ")) {
                      return (
                        <h5 key={lIdx} className="font-semibold text-slate-800 text-xs uppercase tracking-wider mt-2 mb-1">
                          {trimmed.replace(/^####\s+/, "")}
                        </h5>
                      );
                    }

                    // Bullet item
                    const isBullet = trimmed.startsWith("• ") || trimmed.startsWith("- ") || trimmed.startsWith("* ");
                    const content = isBullet ? trimmed.replace(/^[•\-\*]\s+/, "") : trimmed;

                    // Parse inline bold (**bold**) and inline code (`code`)
                    const formattedElements = [];
                    const tokens = content.split(/(\*\*.*?\*\*|`.*?`)/g);

                    tokens.forEach((token, tIdx) => {
                      if (token.startsWith("**") && token.endsWith("**")) {
                        formattedElements.push(
                          <strong key={tIdx} className="font-semibold text-slate-900">
                            {token.slice(2, -2)}
                          </strong>
                        );
                      } else if (token.startsWith("`") && token.endsWith("`")) {
                        formattedElements.push(
                          <code key={tIdx} className="px-1.5 py-0.5 rounded bg-slate-200/80 font-mono text-xs text-slate-800 font-semibold">
                            {token.slice(1, -1)}
                          </code>
                        );
                      } else {
                        formattedElements.push(token);
                      }
                    });

                    if (isBullet) {
                      return (
                        <div key={lIdx} className="flex items-start gap-2 pl-1.5">
                          <span className="text-teal-600 font-bold leading-tight mt-0.5">•</span>
                          <span className="flex-1">{formattedElements}</span>
                        </div>
                      );
                    }

                    return <p key={lIdx}>{formattedElements}</p>;
                  })}
                </div>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}

export function StudentAI({ navigate }) {
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [connected, setConnected] = useState(true);
  const [messages, setMessages] = useState([
    {
      from: "ai",
      text: "Hello! I am your **EduPortal AI Assistant** with dual-level capabilities.\n\nI can retrieve and analyze your **live MySQL academic records** (CGPA, marks, attendance, assignment deadlines, placement eligibility) and answer any **general technical, programming, or career questions** (Java, OOP, React, DBMS, Data Structures, Placement Prep).\n\nHow can I help you today?"
    }
  ]);

  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const [ollamaStatus, setOllamaStatus] = useState({ available: false, model: "" });

  useEffect(() => {
    aiService.checkStatus()
      .then((res) => {
        setConnected(Boolean(res?.connected || res?.status === "online" || res?.status === "degraded"));
        if (res?.ollama?.available) {
          setOllamaStatus({ available: true, model: res.ollama.defaultModel || "llama3:latest" });
        }
      })
      .catch(() => setConnected(false));
  }, []);

  const handleSendMessage = async (textToSend) => {
    const queryText = (textToSend || input).trim();
    if (!queryText || loading) return;

    // Add user message
    const userMsg = { from: "user", text: queryText };
    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInput("");
    setLoading(true);

    try {
      // Send message with conversation history for context awareness
      const historyToSend = messages.slice(-8);
      const res = await aiService.sendMessage(queryText, historyToSend);
      const aiReplyText = res.reply || res.message || "I couldn't retrieve your EduPortal data right now. Please try again.";
      setMessages((prev) => [...prev, { from: "ai", text: aiReplyText }]);
      setConnected(true);
      if (res?.provider?.includes("Ollama")) {
        setOllamaStatus(prev => ({ ...prev, available: true }));
      }
    } catch (err) {
      setConnected(false);
      setMessages((prev) => [
        ...prev,
        {
          from: "ai",
          text: "I'm temporarily unable to connect to the AI service. Please check your network and try again."
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const suggestions = [
    "What is my CGPA and marks?",
    "What is my overall attendance?",
    "Which subject has my lowest score?",
    "Can I apply for Google placement?",
    "Explain binary search with Java code",
    "Write a Java program for palindrome",
    "What is Normalization in DBMS?",
    "How do I prepare for campus placements?"
  ];

  return (
    <div style={{ fontFamily: "Inter, sans-serif" }}>
      <PageHdr
        title="AI Assistant"
        breadcrumb={[{ label: "Student Portal" }, { label: "AI Assistant" }]}
        navigate={navigate}
      />
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-5" style={{ height: "calc(100vh - 210px)" }}>
        {/* Main Chat Window */}
        <div className="lg:col-span-3 bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col overflow-hidden">
          {/* Chat Header */}
          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 flex-shrink-0 bg-white">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-teal-50 flex items-center justify-center border border-teal-200 shadow-xs">
                <Bot size={20} className="text-teal-900" />
              </div>
              <div>
                <div className="text-sm font-bold text-slate-900" style={{ fontFamily: "Lexend, sans-serif" }}>
                  EduPortal AI Assistant
                </div>
                <div className={`text-xs font-semibold flex items-center gap-1.5 ${connected ? "text-emerald-600" : "text-amber-600"}`}>
                  <span className={`w-2 h-2 rounded-full ${connected ? "bg-emerald-500 animate-pulse" : "bg-amber-500"}`} />
                  {ollamaStatus.available ? `Ollama Local LLM (${ollamaStatus.model}) Connected` : connected ? "Cognitive AI Engine Active" : "Connecting to Database..."}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-teal-50 text-teal-950 border border-teal-200 hidden sm:inline-block">
                {ollamaStatus.available ? `Ollama (${ollamaStatus.model}) + Live RAG` : "Level 1 (MySQL Records) + Level 2 (General AI)"}
              </span>
            </div>
          </div>

          {/* Chat Messages List */}
          <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-slate-50/40">
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.from === "user" ? "justify-end" : "justify-start"}`}>
                {m.from === "ai" && (
                  <div className="w-8 h-8 rounded-xl bg-teal-100/70 flex items-center justify-center mr-2.5 flex-shrink-0 mt-0.5 border border-teal-200 shadow-xs">
                    <Bot size={15} className="text-teal-950" />
                  </div>
                )}
                <div
                  className={`max-w-2xl px-4 py-3.5 rounded-2xl ${
                    m.from === "user"
                      ? "text-white rounded-br-xs shadow-sm"
                      : "bg-white text-slate-800 rounded-bl-xs border border-slate-200 shadow-xs"
                  }`}
                  style={{ background: m.from === "user" ? NAVY : undefined }}
                >
                  {m.from === "user" ? (
                    <div className="text-sm whitespace-pre-wrap leading-relaxed">{m.text}</div>
                  ) : (
                    <FormattedMessage text={m.text} />
                  )}
                </div>
                {m.from === "user" && (
                  <div className="w-8 h-8 rounded-xl bg-slate-800 flex items-center justify-center ml-2.5 flex-shrink-0 mt-0.5 text-white shadow-xs">
                    <User size={14} />
                  </div>
                )}
              </div>
            ))}

            {loading && (
              <div className="flex justify-start items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-teal-100/70 flex items-center justify-center flex-shrink-0 border border-teal-200 shadow-xs">
                  <Bot size={15} className="text-teal-950" />
                </div>
                <div className="bg-white text-slate-700 px-4 py-3 rounded-2xl rounded-bl-xs text-xs font-medium flex items-center gap-2.5 border border-slate-200 shadow-xs">
                  <Loader2 size={15} className="animate-spin text-teal-600" />
                  <span>Thinking & analyzing context...</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Chat Input Form */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="p-4 border-t border-slate-200 flex-shrink-0 bg-white"
          >
            <div className="flex gap-3">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask any question (e.g. 'What is my CGPA?', 'Explain binary search', 'What is React?')..."
                className="flex-1 border border-slate-300 rounded-xl px-4 py-3 text-sm outline-none focus:border-teal-500 focus:ring-2 focus:ring-teal-100 transition-all bg-slate-50/50 focus:bg-white"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                className="px-5 rounded-xl flex items-center justify-center text-white font-medium hover:opacity-90 transition-opacity disabled:opacity-40 shadow-sm gap-1.5 text-sm"
                style={{ background: NAVY }}
              >
                <Send size={15} />
                <span className="hidden sm:inline">Send</span>
              </button>
            </div>
          </form>
        </div>

        {/* Right Sidebar Quick Prompts & Capabilities */}
        <div className="space-y-4 overflow-y-auto">
          <SectionCard title="Quick Inquiries">
            <div className="p-3 space-y-2">
              {suggestions.map((s) => (
                <button
                  key={s}
                  onClick={() => handleSendMessage(s)}
                  className="w-full text-left text-xs p-2.5 rounded-xl bg-slate-50 hover:bg-teal-50 hover:text-teal-950 border border-slate-200 hover:border-teal-300 transition-all text-slate-700 font-medium leading-snug flex items-center gap-2"
                >
                  <Sparkles size={12} className="text-teal-600 flex-shrink-0" />
                  <span>{s}</span>
                </button>
              ))}
            </div>
          </SectionCard>

          <SectionCard title="AI Intelligence Scope">
            <div className="p-3.5 text-xs text-slate-600 space-y-2.5">
              <div className="font-semibold text-slate-800 text-[11px] uppercase tracking-wider">Level 1: Live MySQL Data</div>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                <span>CGPA, Semester GPA, Subject Marks</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                <span>Attendance % & Missed Class Counts</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                <span>Placement Drives & Eligibility Checks</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                <span>Upcoming Exams & Timetables</span>
              </div>

              <div className="pt-2 border-t border-slate-100 font-semibold text-slate-800 text-[11px] uppercase tracking-wider">Level 2: General & Technical AI</div>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-teal-500" />
                <span>Java, C++, React, Python, REST APIs</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-teal-500" />
                <span>Data Structures, OOP, DBMS Normalization</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-teal-500" />
                <span>Placement Prep & Study Roadmaps</span>
              </div>
            </div>
          </SectionCard>
        </div>
      </div>
    </div>
  );
}
