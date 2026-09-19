import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { trackMessageCreated } from "../analytics";

const API = "https://backend-six-umber-a9178a93vs.vercel.app/api/generate";

const LIBRARY = {
  "Encouragement": [
    { v: "Have I not commanded you? Be strong and courageous. Do not be afraid; do not be discouraged, for the LORD your God will be with you wherever you go.", r: "Joshua 1:9" },
    { v: "But those who hope in the LORD will renew their strength. They will soar on wings like eagles.", r: "Isaiah 40:31" },
    { v: "I can do all this through him who gives me strength.", r: "Philippians 4:13" },
  ],
  "Loss & Grief": [
    { v: "The LORD is close to the brokenhearted and saves those who are crushed in spirit.", r: "Psalm 34:18" },
    { v: "Blessed are those who mourn, for they will be comforted.", r: "Matthew 5:4" },
    { v: "He will wipe every tear from their eyes. There will be no more death or mourning or crying or pain.", r: "Revelation 21:4" },
  ],
  "Celebration": [
    { v: "This is the day that the LORD has made; let us rejoice and be glad in it.", r: "Psalm 118:24" },
    { v: "Every good and perfect gift is from above, coming down from the Father of the heavenly lights.", r: "James 1:17" },
    { v: "May he give you the desire of your heart and make all your plans succeed.", r: "Psalm 20:4" },
  ],
  "Health Struggle": [
    { v: "He heals the brokenhearted and binds up their wounds.", r: "Psalm 147:3" },
    { v: "Do not be anxious about anything, but in every situation, by prayer and petition, present your requests to God. And the peace of God will guard your hearts.", r: "Philippians 4:6-7" },
    { v: "Come to me, all you who are weary and burdened, and I will give you rest.", r: "Matthew 11:28" },
  ],
  "Prayer Support": [
    { v: "For where two or three gather in my name, there am I with them.", r: "Matthew 18:20" },
    { v: "The prayer of a righteous person is powerful and effective.", r: "James 5:16" },
    { v: "Cast all your anxiety on him because he cares for you.", r: "1 Peter 5:7" },
  ],
  "Birthday": [
    { v: "For I know the plans I have for you, declares the LORD, plans to prosper you and give you hope and a future.", r: "Jeremiah 29:11" },
    { v: "I praise you because I am fearfully and wonderfully made.", r: "Psalm 139:14" },
    { v: "The LORD bless you and keep you; the LORD make his face shine on you and be gracious to you.", r: "Numbers 6:24-25" },
  ],
};

const OPENERS = {
  "Encouragement": "I was thinking of you today and wanted to send you some encouragement.",
  "Loss & Grief": "My heart is with you during this difficult time. Please know you are not walking through this alone.",
  "Celebration": "Celebrating with you today! What a blessing this moment is.",
  "Health Struggle": "I am praying for your strength and healing every day.",
  "Prayer Support": "I am standing with you in prayer. You are covered and you are loved.",
  "Birthday": "Happy Birthday! What a gift your life is to everyone around you.",
};

const MUSIC = "https://www.youtube.com/results?search_query=peaceful+worship+music";
function isSubscribed() {
  try { return window.localStorage.getItem("hopeverse_subscribed") === "yes"; } catch (e) { return false; }
}
function getSends() {
  try { return parseInt(window.localStorage.getItem("hopeverse_sends") || "0", 10); } catch (e) { return 0; }
}
function addSend() {
  try { window.localStorage.setItem("hopeverse_sends", String(getSends() + 1)); } catch (e) {}
}
function getSavedName() {
  try { return window.localStorage.getItem("hopeverse_sender_name") || ""; } catch (e) { return ""; }
}
function saveName(name) {
  try { window.localStorage.setItem("hopeverse_sender_name", name); } catch (e) {}
}
function BeachScene() {
  return (
    <img src="https://images.pexels.com/photos/31054101/pexels-photo-31054101.jpeg?auto=compress\u0026cs=tinysrgb\u0026w=1200" alt="Golden sunset over calm ocean" style={{ width: "100%", height: "180px", objectFit: "cover", borderRadius: "8px" }} />
  );
}
function RiverScene() {
  return (
    <svg viewBox="0 0 600 200" style={{ width: "100%", height: "160px", borderRadius: "8px" }}>
      <defs>
        <linearGradient id="sky2" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#bde0d8" />
          <stop offset="1" stopColor="#eaf6f0" />
        </linearGradient>
        <linearGradient id="riv" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7ec8d3" />
          <stop offset="1" stopColor="#3f8fa3" />
        </linearGradient>
      </defs>
      <rect x="0" y="0" width="600" height="200" fill="url(#sky2)" />
      <ellipse cx="90" cy="90" rx="140" ry="90" fill="#4a7c4e" opacity="0.85" />
      <ellipse cx="500" cy="80" rx="150" ry="95" fill="#3d6b42" opacity="0.85" />
      <path d="M0,150 Q150,120 300,150 T600,150 L600,200 L0,200 Z" fill="url(#riv)" />
    </svg>
  );
}
function FlowerScene() {
  return (
    <svg viewBox="0 0 600 200" style={{ width: "100%", height: "160px", borderRadius: "8px" }}>
      <defs>
        <linearGradient id="sky3" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#cfe8ff" />
          <stop offset="1" stopColor="#f3f9e8" />
        </linearGradient>
        <linearGradient id="grass" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#9bc46a" />
          <stop offset="1" stopColor="#6fa04a" />
        </linearGradient>
      </defs>
      <rect x="0" y="0" width="600" height="90" fill="url(#sky3)" />
      <rect x="0" y="90" width="600" height="110" fill="url(#grass)" />
      <circle cx="80" cy="120" r="7" fill="#ffd6e8" />
      <circle cx="150" cy="150" r="6" fill="#fff3b0" />
      <circle cx="230" cy="115" r="7" fill="#e8c8ff" />
    </svg>
  );
}
const SCENES = [BeachScene];

function SendScripture({ user }) {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    senderName: getSavedName(),
    recipientName: "",
    recipientEmail: "",
    recipientPhone: "",
    occasion: "Encouragement",
    situation: "",
  });
  const [mode, setMode] = useState("Scripture");
  const [verse, setVerse] = useState(null);
  const [opener, setOpener] = useState("");
  const [sceneIndex, setSceneIndex] = useState(0);
  const [copied, setCopied] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [aiMessage, setAiMessage] = useState(null);
  const [paywall, setPaywall] = useState(false);
  const [billing, setBilling] = useState("annual");

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const buildPlainMessage = () => {
    if (aiMessage) return aiMessage;
    const situationLine = form.situation ? "A little something they wanted you to know: " + form.situation : "";
    return (
      "For " + form.recipientName + ",\n\n" +
      opener + (situationLine ? "\n\n" + situationLine : "") + "\n\n" +
      "\"" + verse.v + "\"\n\u2014 " + verse.r + "\n\n" +
      "Hold on to these words today. You are loved, you are thought of, and you are never alone.\n\n" +
      "Thinking of you,\n" + form.senderName +
      "\n\nListen to some peaceful worship music: " + MUSIC +
      "\n\nSent with HopeVerse"
    );
  };

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!isSubscribed() && getSends() >= 3) { setPaywall(true); return; }
    saveName(form.senderName);
    setGenerating(true);
    setAiMessage(null);
    const verses = (mode === "Inspiration" ? INSPIRATION : LIBRARY)[form.occasion];
    const pick = verses[Math.floor(Math.random() * verses.length)];
    setVerse(pick);
    setOpener(mode === "Inspiration" && form.occasion === "Prayer Support" ? "I am standing with you and thinking of you every day." : OPENERS[form.occasion]);
    let source = "library";
    try {
      if (mode === "Inspiration") throw new Error("library");
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 15000);
      const resp = await fetch(API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          recipientName: form.recipientName,
          occasion: form.occasion,
          situation: form.situation,
          senderName: form.senderName || "A friend",
        }),
        signal: controller.signal,
      });
      clearTimeout(timer);
      if (resp.ok) {
        const data = await resp.json();
        if (data && data.message) {
          source = "ai";
          setAiMessage(data.message + "\n\nListen to some peaceful worship music: " + MUSIC + "\n\nSent with HopeVerse");
        }
      }
    } catch (err) { }
    setSceneIndex(Math.floor(Math.random() * SCENES.length));
    setCopied(false);
    setGenerating(false);
    trackMessageCreated(source);
    if (!isSubscribed()) addSend();
  };

  const finalMessage = verse ? buildPlainMessage() : null;

  const handleEmail = () => {
    const subject = encodeURIComponent("A scripture message for you, " + form.recipientName);
    const body = encodeURIComponent(finalMessage);
    window.location.href = "mailto:" + form.recipientEmail + "?subject=" + subject + "&body=" + body;
  };

  const handleText = () => {
    const phone = form.recipientPhone.replace(/[^0-9+]/g, "");
    const body = encodeURIComponent(finalMessage);
    window.location.href = "sms:" + phone + "?&body=" + body;
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(finalMessage).then(() => setCopied(true));
  };

  const handleSubscribe = () => {
    window.location.href = billing === "annual"
      ? "https://buy.stripe.com/dRm00kdn4cVMdrNgRnds402"
      : "https://buy.stripe.com/cNieVe82K3lcgDZdFbds401";
  };

  const Scene = SCENES[sceneIndex];

  return (
    <div>
      <header>
        <div className="header-content">
          <div className="logo">HopeVerse</div>
          <nav>
            <a href="#" onClick={() => navigate("/dashboard")}>Dashboard</a>
            <a href="#" onClick={() => navigate("/prayer-requests")}>Prayers</a>
          </nav>
        </div>
      </header>
      <div className="container">
        <div className="card">
          <h2>Send Personalized Scripture</h2>
          {paywall ? (
            <div style={{ textAlign: "center", padding: "20px 0" }}>
              <h3 style={{ color: "#f2ede4" }}>You have used your 3 free messages</h3>
              <p style={{ marginTop: "15px", lineHeight: "1.6" }}>Subscribe for unlimited personalized scripture messages.</p>

              <div style={{ display: "inline-flex", alignItems: "center", gap: "14px", marginTop: "20px" }}>
                <span
                  onClick={() => setBilling("monthly")}
                  style={{ fontSize: "0.72rem", letterSpacing: "1.5px", textTransform: "uppercase", cursor: "pointer", color: billing === "monthly" ? "#f2ede4" : "#55503f" }}
                >
                  Monthly
                </span>
                <span
                  onClick={() => setBilling(billing === "monthly" ? "annual" : "monthly")}
                  style={{ width: "38px", height: "20px", border: "1px solid #3a3a3a", borderRadius: "20px", position: "relative", cursor: "pointer", display: "inline-block" }}
                >
                  <span style={{ position: "absolute", top: "2px", left: billing === "annual" ? "20px" : "2px", width: "14px", height: "14px", borderRadius: "50%", background: "#f2ede4", transition: "left 0.3s ease" }} />
                </span>
                <span
                  onClick={() => setBilling("annual")}
                  style={{ fontSize: "0.72rem", letterSpacing: "1.5px", textTransform: "uppercase", cursor: "pointer", color: billing === "annual" ? "#f2ede4" : "#55503f" }}
                >
                  Annual
                </span>
              </div>

              {billing === "annual" ? (
                <div style={{ marginTop: "16px" }}>
                  <div style={{ display: "inline-block", background: "#f2ede4", color: "#121212", fontSize: "0.68rem", fontWeight: 600, letterSpacing: "1px", textTransform: "uppercase", padding: "4px 12px", borderRadius: "20px", marginBottom: "10px" }}>Save 48%</div>
                  <div style={{ fontFamily: "Georgia, serif", fontSize: "2rem", color: "#f2ede4" }}>$49.99<span style={{ fontSize: "0.9rem", color: "#9c9689" }}>/year</span></div>
                  <div style={{ fontSize: "0.8rem", color: "#9c9689", marginTop: "4px" }}>that's just $4.17/month</div>
                </div>
              ) : (
                <div style={{ marginTop: "16px", fontFamily: "Georgia, serif", fontSize: "2rem", color: "#f2ede4" }}>$7.99<span style={{ fontSize: "0.9rem", color: "#9c9689" }}>/month</span></div>
              )}

              <p style={{ marginTop: "15px", fontSize: "13px", color: "#888", lineHeight: "1.6" }}>
                {billing === "annual" ? "Best value. Cancel anytime. No hidden fees." : "True $7.99 Month-to-Month Peace. Cancel anytime with one tap. No hidden annual traps."}
              </p>
              <button style={{ marginTop: "20px" }} onClick={handleSubscribe} data-track-conversion>
                {billing === "annual" ? "Subscribe — Best Value" : "Subscribe for $7.99/month"}
              </button>
              <p style={{ marginTop: "16px", fontSize: "11px", color: "#555", lineHeight: "1.6" }}>
                Price shown reflects current pricing and may change in the future. Existing subscribers will always be notified in advance of any change.
              </p>
            </div>
          ) : !verse ? (
            <form onSubmit={handleGenerate}>
              <div className="form-group">
                <label>Message style</label>
                <select value={mode} onChange={(e) => setMode(e.target.value)}>
                  <option>Scripture</option>
                  <option>Inspiration</option>
                </select>
              </div>
              <div className="form-group">
                <label>Your Name (how you will sign the message)</label>
                <input type="text" name="senderName" value={form.senderName} onChange={handleChange} placeholder="Your name" required />
              </div>
              <div className="form-group">
                <label>Recipients Name</label>
                <input type="text" name="recipientName" value={form.recipientName} onChange={handleChange} placeholder="Who is this for?" required />
              </div>
              <div className="form-group">
                <label>Recipients Email (for email sending)</label>
                <input type="email" name="recipientEmail" value={form.recipientEmail} onChange={handleChange} placeholder="their@email.com" />
              </div>
              <div className="form-group">
                <label>Recipients Phone (for text sending)</label>
                <input type="tel" name="recipientPhone" value={form.recipientPhone} onChange={handleChange} placeholder="555-123-4567" />
              </div>
              <div className="form-group">
                <label>What is the occasion?</label>
                <select name="occasion" value={form.occasion} onChange={handleChange}>
                  {Object.keys(LIBRARY).map((o) => <option key={o}>{o}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Anything specific? (optional)</label>
                <textarea name="situation" value={form.situation} onChange={handleChange} placeholder="e.g. her surgery next week" />
              </div>
              <button type="submit" disabled={generating}>
                {generating ? "Writing your message..." : "Create Scripture Message"}
              </button>
            </form>
          ) : (
            <div>
              <div className="success-message">
                Your message is ready! {aiMessage ? "Personally written just for them." : "From our library."}
              </div>
              <Scene />
              <div style={{ marginTop: "20px", padding: "25px", background: "#1a1a1a", borderRadius: "4px", border: "1px solid #2a2a2a" }}>
                <p style={{ fontSize: "15px", color: "#cfc9bd" }}>For {form.recipientName},</p>
                <p style={{ marginTop: "12px", lineHeight: "1.7", color: "#f2ede4" }}>
                  {aiMessage ? aiMessage.split("\n\n")[0].replace(/^For [^,]+,\s*/, "") : opener}
                </p>
                {!aiMessage && form.situation && (
                  <p style={{ marginTop: "10px", lineHeight: "1.7", color: "#f2ede4" }}>
                    A little something they wanted you to know: {form.situation}
                  </p>
                )}
                <p style={{ marginTop: "20px", fontSize: "19px", fontStyle: "italic", lineHeight: "1.6", color: "#f2ede4", borderLeft: "3px solid #f2ede4", paddingLeft: "16px" }}>
                  "{verse.v}"
                </p>
                <p style={{ marginTop: "8px", fontSize: "13px", letterSpacing: "1px", textTransform: "uppercase", color: "#cfc9bd", fontWeight: "600", paddingLeft: "16px" }}>
                  {verse.r}
                </p>
                <p style={{ marginTop: "20px", lineHeight: "1.7", color: "#f2ede4" }}>
                  Hold on to these words today. You are loved, you are thought of, and you are never alone.
                </p>
                <p style={{ marginTop: "20px", color: "#f2ede4" }}>
                  Thinking of you,<br />{form.senderName}
                </p>
              </div>
              <div style={{ marginTop: "20px", display: "flex", gap: "10px", flexWrap: "wrap" }}>
                {form.recipientEmail && <button onClick={handleEmail}>Send by Email</button>}
                {form.recipientPhone && <button onClick={handleText}>Send by Text</button>}
                <button onClick={handleCopy}>{copied ? "Copied!" : "Copy Message"}</button>
                <button onClick={() => setVerse(null)} style={{ background: "#999" }}>Send Another</button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default SendScripture;

const INSPIRATION = {
  "Encouragement": [
    { v: "Fall seven times, stand up eight.", r: "Japanese Proverb" },
    { v: "Our greatest glory is not in never falling, but in rising every time we fall.", r: "Confucius" },
  ],
  "Loss & Grief": [
    { v: "What we have once enjoyed we can never lose; all that we love deeply becomes a part of us.", r: "Helen Keller" },
    { v: "Those we hold close are never truly gone; they live on in every life they touched.", r: "HopeVerse" },
  ],
  "Celebration": [
    { v: "Joy shared is joy doubled.", r: "Proverb" },
    { v: "Every day is a chance to begin again.", r: "HopeVerse" },
  ],
  "Health Struggle": [
    { v: "The human spirit is stronger than anything that can happen to it.", r: "C.C. Scott" },
    { v: "Healing is not a straight line, and every day you keep going counts as a victory.", r: "HopeVerse" },
  ],
  "Prayer Support": [
    { v: "Alone we can do so little; together we can do so much.", r: "Helen Keller" },
    { v: "A burden shared is a burden halved.", r: "Proverb" },
  ],
  "Birthday": [
    { v: "Count your life by smiles, not tears; count your age by friends, not years.", r: "Proverb" },
    { v: "Another year of you is another year the world got lucky.", r: "HopeVerse" },
  ],
};
