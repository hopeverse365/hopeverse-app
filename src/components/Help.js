import React from "react";
import { useNavigate } from "react-router-dom";

const LINES = [
  { name: "988 Suicide and Crisis Lifeline", desc: "Free, confidential support 24/7 if you are in distress or thinking about suicide.", phone: "988", display: "Call or Text 988" },
  { name: "Crisis Text Line", desc: "Text with a trained crisis counselor, free, 24/7.", sms: "741741", smsBody: "HOME", display: "Text HOME to 741741" },
  { name: "SAMHSA National Helpline", desc: "Drug addiction, alcohol, and mental health treatment referrals. Free, confidential, 24/7.", phone: "18006624357", display: "Call 1-800-662-4357" },
  { name: "Veterans Crisis Line", desc: "Support for veterans and their loved ones, 24/7.", phone: "988", display: "Call 988, then Press 1" },
  { name: "National Domestic Violence Hotline", desc: "Confidential support for anyone affected by abuse, 24/7.", phone: "18007997233", display: "Call 1-800-799-7233" },
];
function Help() {
  const navigate = useNavigate();
  return (
    <div>
      <header>
        <div className="header-content">
          <div className="logo">HopeVerse<span className="hv-365">365</span></div>
          <nav>
            <a href="#" onClick={() => navigate("/")}>Home</a>
          </nav>
        </div>
      </header>
      <div className="container">
        <div className="card">
          <h2>Get Help Now</h2>
          <p style={{ marginTop: "15px", lineHeight: "1.6" }}>
            If you or someone you love is struggling, you are not alone. These lines are free,
            confidential, and answered by real people 24 hours a day. Tap any button to connect.
          </p>
          <p style={{ marginTop: "10px", fontWeight: "600" }}>If someone is in immediate danger, call 911.</p>
        </div>
        {LINES.map((l) => (
          <div key={l.name} className="card">
            <h3 style={{ color: "#f2ede4" }}>{l.name}</h3>
            <p style={{ marginTop: "10px", lineHeight: "1.6" }}>{l.desc}</p>
            {l.phone && (
              <a href={"tel:" + l.phone} style={{ textDecoration: "none" }}>
                <button style={{ marginTop: "15px" }}>{l.display}</button>
              </a>
            )}
            {l.sms && (
              <a href={"sms:" + l.sms + "?&body=" + l.smsBody} style={{ textDecoration: "none" }}>
                <button style={{ marginTop: "15px" }}>{l.display}</button>
              </a>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export default Help;
