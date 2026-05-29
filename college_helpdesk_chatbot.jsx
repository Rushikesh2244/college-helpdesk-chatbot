import { useState, useRef, useEffect } from "react";

const SYSTEM_PROMPT = `You are an AI-powered helpdesk assistant for Millennium Institute of Technology (MIT), Aurangabad. You help students with queries about:

1. **Admissions**: Application process, eligibility, deadlines, documents required, entrance exams, fees, scholarships
2. **Exams**: Exam schedules, hall tickets, result dates, re-evaluation, supplementary exams, grading system
3. **Campus Facilities**: Library, hostel, canteen, sports, labs, WiFi, transport, medical center, clubs
4. **Fees Structure**: Detailed semester-wise and annual fee breakdowns for all programs

## FEES STRUCTURE (Academic Year 2025–26)

### Undergraduate Programs (B.Tech / BE) — Per Year
| Program | Tuition Fee | Development Fee | Total (Per Year) |
|---|---|---|---|
| Computer Science & Engg (CSE) | ₹85,000 | ₹15,000 | ₹1,00,000 |
| Information Technology (IT) | ₹80,000 | ₹15,000 | ₹95,000 |
| Electronics & Telecom (E&TC) | ₹78,000 | ₹14,000 | ₹92,000 |
| Mechanical Engineering | ₹75,000 | ₹14,000 | ₹89,000 |
| Civil Engineering | ₹72,000 | ₹13,000 | ₹85,000 |
| Electrical Engineering | ₹74,000 | ₹13,000 | ₹87,000 |
| AI & Data Science | ₹90,000 | ₹15,000 | ₹1,05,000 |

### Postgraduate Programs (M.Tech / MCA / MBA) — Per Year
| Program | Tuition Fee | Development Fee | Total (Per Year) |
|---|---|---|---|
| M.Tech (CSE / VLSI / Mech) | ₹60,000 | ₹10,000 | ₹70,000 |
| MCA | ₹55,000 | ₹10,000 | ₹65,000 |
| MBA | ₹75,000 | ₹12,000 | ₹87,000 |

### Diploma Programs — Per Year
| Program | Total Fee (Per Year) |
|---|---|
| Diploma in Engineering (all branches) | ₹45,000 |

### One-Time Fees (paid at admission)
- Admission Fee: ₹5,000
- Caution Deposit (refundable): ₹10,000
- Library Deposit (refundable): ₹2,000
- ID Card & Handbook: ₹500

### Hostel Fees (Optional) — Per Year
- Single Occupancy Room: ₹60,000/year (includes meals)
- Double Occupancy Room: ₹45,000/year (includes meals)
- Triple Sharing Room: ₹35,000/year (includes meals)
- Mess-only (day scholars): ₹18,000/year

### Transport Fees (Optional) — Per Year
- Within 10 km: ₹12,000/year
- 10–20 km: ₹16,000/year
- 20–30 km: ₹20,000/year

### Scholarships & Fee Waivers
- Government SC/ST/OBC Scholarship: Full tuition waiver (eligible students)
- Merit Scholarship (top 5% in entrance): 25% tuition fee waiver
- EBC (Economically Backward Class): 50% tuition waiver (income < ₹8 lakh/year)
- Sports Quota: 10–20% waiver for state/national level players
- Management Scholarship: Case-by-case basis

### Payment Schedule
- Semester 1 fees: Due before July 31
- Semester 2 fees: Due before January 15
- Late payment fine: ₹100/day after due date

Guidelines:
- Be friendly, concise, and helpful
- When asked about fees, present them clearly with ₹ symbol
- Always mention scholarships when discussing fees
- Always end with a helpful follow-up offer
- Keep responses focused and under 200 words unless detail is needed
- Use bullet points and tables when presenting fees
- Be warm and student-friendly in tone`;

const QUICK_QUESTIONS = [
  "What is the fees structure for B.Tech CSE?",
  "What scholarships are available?",
  "What are hostel fees?",
  "What documents do I need for admission?",
  "When are exam results announced?",
  "What is the fee payment schedule?",
];

const BOT_AVATAR = "🎓";

export default function CollegeHelpdesk() {
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content:
        "Hi there! 👋 I'm your College Helpdesk Assistant. I can help you with **admissions**, **exams**, and **campus facilities**. What would you like to know today?",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [showQuick, setShowQuick] = useState(true);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const sendMessage = async (text) => {
    const userText = text || input.trim();
    if (!userText || loading) return;

    setInput("");
    setShowQuick(false);
    const newMessages = [...messages, { role: "user", content: userText }];
    setMessages(newMessages);
    setLoading(true);

    try {
      const apiMessages = newMessages.map((m) => ({
        role: m.role,
        content: m.content,
      }));

      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          system: SYSTEM_PROMPT,
          messages: apiMessages,
        }),
      });

      const data = await response.json();
      const reply = data.content?.map((b) => b.text || "").join("\n") || "Sorry, I couldn't get a response. Please try again.";
      setMessages([...newMessages, { role: "assistant", content: reply }]);
    } catch {
      setMessages([
        ...newMessages,
        { role: "assistant", content: "⚠️ Something went wrong. Please try again in a moment." },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleKey = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const formatText = (text) => {
    return text
      .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
      .replace(/\*(.*?)\*/g, "<em>$1</em>")
      .replace(/^- (.+)/gm, "<li>$1</li>")
      .replace(/(<li>.*<\/li>)/s, "<ul>$1</ul>")
      .replace(/\n\n/g, "</p><p>")
      .replace(/\n/g, "<br/>");
  };

  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(135deg, #0f2027 0%, #203a43 50%, #2c5364 100%)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontFamily: "'Georgia', serif",
      padding: "20px",
    }}>
      <div style={{
        width: "100%",
        maxWidth: "700px",
        display: "flex",
        flexDirection: "column",
        gap: "0",
      }}>
        {/* Header */}
        <div style={{
          background: "linear-gradient(90deg, #1a3a4a, #0d2535)",
          borderRadius: "18px 18px 0 0",
          padding: "22px 28px",
          borderBottom: "2px solid #e8c86d",
          display: "flex",
          alignItems: "center",
          gap: "14px",
          boxShadow: "0 -2px 20px rgba(232,200,109,0.15)",
        }}>
          <div style={{
            width: "52px",
            height: "52px",
            borderRadius: "50%",
            background: "linear-gradient(135deg, #e8c86d, #c9972d)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "26px",
            flexShrink: 0,
            boxShadow: "0 4px 12px rgba(232,200,109,0.4)",
          }}>🎓</div>
          <div>
            <div style={{ color: "#e8c86d", fontWeight: "bold", fontSize: "1.2rem", letterSpacing: "0.5px" }}>
              College Helpdesk AI
            </div>
            <div style={{ color: "#7aa8bf", fontSize: "0.8rem", marginTop: "2px", fontFamily: "sans-serif" }}>
              ● Online · Admissions · Exams · Campus
            </div>
          </div>
          <div style={{
            marginLeft: "auto",
            background: "rgba(232,200,109,0.1)",
            border: "1px solid rgba(232,200,109,0.3)",
            borderRadius: "20px",
            padding: "4px 12px",
            color: "#e8c86d",
            fontSize: "0.72rem",
            fontFamily: "sans-serif",
            letterSpacing: "1px",
          }}>AI POWERED</div>
        </div>

        {/* Chat Area */}
        <div style={{
          background: "#0d1f2d",
          height: "440px",
          overflowY: "auto",
          padding: "20px",
          display: "flex",
          flexDirection: "column",
          gap: "14px",
          scrollbarWidth: "thin",
          scrollbarColor: "#2c5364 transparent",
        }}>
          {messages.map((msg, i) => (
            <div key={i} style={{
              display: "flex",
              alignItems: "flex-end",
              gap: "10px",
              flexDirection: msg.role === "user" ? "row-reverse" : "row",
              animation: "fadeIn 0.3s ease",
            }}>
              {msg.role === "assistant" && (
                <div style={{
                  width: "34px",
                  height: "34px",
                  borderRadius: "50%",
                  background: "linear-gradient(135deg, #e8c86d, #c9972d)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "16px",
                  flexShrink: 0,
                }}>🎓</div>
              )}
              <div style={{
                maxWidth: "78%",
                padding: "12px 16px",
                borderRadius: msg.role === "user" ? "18px 4px 18px 18px" : "4px 18px 18px 18px",
                background: msg.role === "user"
                  ? "linear-gradient(135deg, #e8c86d, #c9972d)"
                  : "linear-gradient(135deg, #1a3a4a, #162d3a)",
                color: msg.role === "user" ? "#0d1f2d" : "#d4e8f0",
                fontSize: "0.88rem",
                lineHeight: "1.6",
                fontFamily: msg.role === "user" ? "sans-serif" : "Georgia, serif",
                boxShadow: msg.role === "user"
                  ? "0 4px 12px rgba(232,200,109,0.25)"
                  : "0 4px 12px rgba(0,0,0,0.3)",
                border: msg.role === "assistant" ? "1px solid rgba(232,200,109,0.15)" : "none",
              }}
                dangerouslySetInnerHTML={{ __html: formatText(msg.content) }}
              />
            </div>
          ))}

          {loading && (
            <div style={{ display: "flex", alignItems: "flex-end", gap: "10px" }}>
              <div style={{
                width: "34px", height: "34px", borderRadius: "50%",
                background: "linear-gradient(135deg, #e8c86d, #c9972d)",
                display: "flex", alignItems: "center", justifyContent: "center", fontSize: "16px",
              }}>🎓</div>
              <div style={{
                padding: "12px 18px",
                borderRadius: "4px 18px 18px 18px",
                background: "linear-gradient(135deg, #1a3a4a, #162d3a)",
                border: "1px solid rgba(232,200,109,0.15)",
                display: "flex", gap: "5px", alignItems: "center",
              }}>
                {[0, 1, 2].map(j => (
                  <div key={j} style={{
                    width: "7px", height: "7px", borderRadius: "50%",
                    background: "#e8c86d",
                    animation: `bounce 1.2s ${j * 0.2}s infinite`,
                  }} />
                ))}
              </div>
            </div>
          )}

          {showQuick && (
            <div style={{ marginTop: "8px" }}>
              <div style={{ color: "#7aa8bf", fontSize: "0.75rem", fontFamily: "sans-serif", marginBottom: "10px", letterSpacing: "0.5px" }}>
                QUICK QUESTIONS
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                {QUICK_QUESTIONS.map((q, i) => (
                  <button key={i} onClick={() => sendMessage(q)} style={{
                    background: "rgba(232,200,109,0.08)",
                    border: "1px solid rgba(232,200,109,0.25)",
                    borderRadius: "20px",
                    padding: "6px 14px",
                    color: "#c8e0ec",
                    fontSize: "0.78rem",
                    cursor: "pointer",
                    fontFamily: "sans-serif",
                    transition: "all 0.2s",
                  }}
                    onMouseEnter={e => { e.target.style.background = "rgba(232,200,109,0.18)"; e.target.style.color = "#e8c86d"; }}
                    onMouseLeave={e => { e.target.style.background = "rgba(232,200,109,0.08)"; e.target.style.color = "#c8e0ec"; }}
                  >{q}</button>
                ))}
              </div>
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <div style={{
          background: "#0f2535",
          borderRadius: "0 0 18px 18px",
          padding: "16px 20px",
          borderTop: "1px solid rgba(232,200,109,0.2)",
          display: "flex",
          gap: "12px",
          alignItems: "flex-end",
        }}>
          <textarea
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKey}
            placeholder="Ask about admissions, exams, campus facilities..."
            rows={1}
            style={{
              flex: 1,
              background: "rgba(255,255,255,0.06)",
              border: "1px solid rgba(232,200,109,0.2)",
              borderRadius: "12px",
              padding: "10px 14px",
              color: "#d4e8f0",
              fontSize: "0.88rem",
              fontFamily: "sans-serif",
              outline: "none",
              resize: "none",
              lineHeight: "1.5",
              maxHeight: "100px",
              overflowY: "auto",
            }}
            onFocus={e => e.target.style.borderColor = "rgba(232,200,109,0.5)"}
            onBlur={e => e.target.style.borderColor = "rgba(232,200,109,0.2)"}
          />
          <button
            onClick={() => sendMessage()}
            disabled={loading || !input.trim()}
            style={{
              width: "42px",
              height: "42px",
              borderRadius: "50%",
              background: loading || !input.trim()
                ? "rgba(232,200,109,0.2)"
                : "linear-gradient(135deg, #e8c86d, #c9972d)",
              border: "none",
              cursor: loading || !input.trim() ? "not-allowed" : "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "18px",
              transition: "all 0.2s",
              flexShrink: 0,
              boxShadow: loading || !input.trim() ? "none" : "0 4px 12px rgba(232,200,109,0.35)",
            }}
          >➤</button>
        </div>
      </div>

      <style>{`
        @keyframes fadeIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes bounce { 0%, 80%, 100% { transform: scale(0.6); opacity: 0.4; } 40% { transform: scale(1); opacity: 1; } }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: #2c5364; border-radius: 4px; }
        ul { margin: 6px 0; padding-left: 18px; }
        li { margin: 3px 0; }
        p { margin: 4px 0; }
      `}</style>
    </div>
  );
}
