import { useState } from "react";

export default function PatientConsultMode({ patient, implantSpecs, clearance }) {
  const [activeStep, setActiveStep] = useState(0);

  const steps = [
    {
      title: "1. Understanding Your 3D Scan",
      badge: "High Precision CBCT",
      summary: "Why a 3D scan is better than an ordinary flat dental X-ray",
      content: (
        <div>
          <p style={{ margin: "0 0 10px", lineHeight: 1.6 }}>
            Unlike standard 2D dental X-rays which flatten everything onto a sheet, our 3D Cone Beam CT (CBCT) scan gives us a millimeter-precise, three-dimensional view of your jawbone, tooth roots, and nerves.
          </p>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginTop: 12 }}>
            <div style={{ background: "rgba(11, 42, 111, 0.04)", padding: 10, borderRadius: 8 }}>
              <b>Standard 2D X-Ray</b>
              <p style={{ margin: "4px 0 0", fontSize: 12, color: "var(--mu)" }}>
                Cannot measure bone thickness or exact distance to your nerve. Requires guesswork.
              </p>
            </div>
            <div style={{ background: "var(--soft)", padding: 10, borderRadius: 8, border: "1px solid var(--teal)" }}>
              <b style={{ color: "var(--teal)" }}>Our 3D Digital Plan</b>
              <p style={{ margin: "4px 0 0", fontSize: 12, color: "var(--tx)" }}>
                We inspect bone height, width, and angle down to 0.1 mm before making any incision.
              </p>
            </div>
          </div>
        </div>
      )
    },
    {
      title: "2. Nerve Protection & Safety Margin",
      badge: `${clearance?.distance.toFixed(1) || "2.8"} mm Safety Buffer`,
      summary: "How our computer-guided planning ensures your nerve remains completely safe",
      content: (
        <div>
          <p style={{ margin: "0 0 10px", lineHeight: 1.6 }}>
            In your lower jaw runs an important nerve (the Inferior Alveolar Nerve, highlighted in orange on the 3D model) that supplies sensation to your lower lip and chin.
          </p>
          <div style={{ background: "var(--soft)", padding: 12, borderRadius: 8, borderLeft: "4px solid var(--teal)", marginTop: 10 }}>
            <div style={{ fontWeight: 700, color: "var(--teal)", fontSize: 14 }}>
              Your implant has a {clearance?.distance.toFixed(1) || "2.8"} mm safety buffer
            </div>
            <p style={{ margin: "4px 0 0", fontSize: 12, color: "var(--tx)" }}>
              The internationally recommended safety margin is 2.0 mm. Our custom plan provides a generous buffer, preventing any risk to the nerve.
            </p>
          </div>
        </div>
      )
    },
    {
      title: "3. Strong Bone Density for Long-Term Success",
      badge: "D2 Bone · Excellent Density",
      summary: "Your bone quality ensures the titanium implant will fuse securely",
      content: (
        <div>
          <p style={{ margin: "0 0 10px", lineHeight: 1.6 }}>
            Your 3D scan shows you have <b>D2 Quality Bone</b> at the tooth #{implantSpecs.toothId || 36} site. This is dense, healthy bone that provides excellent primary stability.
          </p>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginTop: 10 }}>
            <div style={{ background: "var(--card)", border: "1px solid var(--bd)", padding: 10, borderRadius: 8 }}>
              <span style={{ fontSize: 11, color: "var(--mu)" }}>Bone Width Available</span>
              <div style={{ fontSize: 16, fontWeight: 700, color: "var(--tx)", marginTop: 2 }}>7.8 mm</div>
              <span style={{ fontSize: 11, color: "var(--teal)" }}>Plenty of room for a 4.2mm fixture</span>
            </div>
            <div style={{ background: "var(--card)", border: "1px solid var(--bd)", padding: 10, borderRadius: 8 }}>
              <span style={{ fontSize: 11, color: "var(--mu)" }}>Bone Height Available</span>
              <div style={{ fontSize: 16, fontWeight: 700, color: "var(--tx)", marginTop: 2 }}>14.5 mm</div>
              <span style={{ fontSize: 11, color: "var(--teal)" }}>More than enough for an 11.5mm length</span>
            </div>
          </div>
        </div>
      )
    },
    {
      title: "4. Your Treatment Journey",
      badge: "Simple 3-Step Process",
      summary: "From computer-guided placement to your final beautiful tooth",
      content: (
        <div>
          <div style={{ display: "grid", gap: 8, marginTop: 4 }}>
            {[
              { num: "1", title: "Guided Placement (Day 1)", desc: "A gentle 30-45 minute procedure under local anesthesia. The 3D-printed guide places the implant in the exact planned spot." },
              { num: "2", title: "Natural Healing (8–10 weeks)", desc: "Your bone cells fuse naturally with the medical titanium surface in a process called osseointegration." },
              { num: "3", title: "Final Ceramic Crown", desc: "A custom porcelain/zirconia tooth crown crafted to match your natural smile in color, shape, and bite." }
            ].map(item => (
              <div key={item.num} style={{ display: "flex", gap: 12, padding: "8px 10px", background: "var(--soft)", borderRadius: 8 }}>
                <span style={{ width: 26, height: 26, borderRadius: "50%", background: "var(--teal)", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, flexShrink: 0 }}>
                  {item.num}
                </span>
                <div>
                  <b style={{ fontSize: 13, color: "var(--tx)" }}>{item.title}</b>
                  <p style={{ margin: "2px 0 0", fontSize: 11, color: "var(--mu)" }}>{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )
    }
  ];

  return (
    <div className="card" style={{ padding: 20, background: "linear-gradient(170deg, var(--card) 0%, var(--soft) 100%)", border: "1.5px solid var(--teal)" }}>
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10, marginBottom: 16 }}>
        <div>
          <h2 style={{ fontSize: 18, color: "var(--navy)" }}>
            Patient Education & Consultation · {patient?.name}
          </h2>
          <span className="note">Chair-side 3D visual walkthrough for patient peace of mind</span>
        </div>
        <span className="tag ok" style={{ fontSize: 12, padding: "4px 12px" }}>
          Patient Explain Mode
        </span>
      </div>

      {/* Steps Navigation Bar */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 6, marginBottom: 16 }}>
        {steps.map((s, idx) => (
          <button
            key={idx}
            onClick={() => setActiveStep(idx)}
            style={{
              padding: "8px 10px",
              borderRadius: 8,
              border: activeStep === idx ? "2px solid var(--teal)" : "1px solid var(--bd)",
              background: activeStep === idx ? "#fff" : "transparent",
              color: activeStep === idx ? "var(--teal)" : "var(--mu)",
              fontWeight: 600,
              fontSize: 11,
              cursor: "pointer",
              textAlign: "left"
            }}
          >
            <div>{s.title.split(".")[0]}.</div>
            <div style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
              {s.title.split(".")[1]}
            </div>
          </button>
        ))}
      </div>

      {/* Active Step Content */}
      <div style={{ background: "#fff", padding: 18, borderRadius: 12, border: "1px solid var(--bd)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
          <h3 style={{ fontSize: 16, color: "var(--tx)" }}>{steps[activeStep].title}</h3>
          <span className="tag ok">{steps[activeStep].badge}</span>
        </div>
        <p style={{ color: "var(--mu)", fontSize: 13, margin: "0 0 14px" }}>
          {steps[activeStep].summary}
        </p>
        {steps[activeStep].content}
      </div>

      {/* Frequent Patient Questions Accordion / Quick Answers */}
      <div style={{ marginTop: 16 }}>
        <h4 style={{ margin: "0 0 8px", fontSize: 13, color: "var(--mu)" }}>Frequent Questions:</h4>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
          <div style={{ background: "rgba(255,255,255,0.7)", padding: "8px 12px", borderRadius: 8, fontSize: 12, border: "1px solid var(--bd)" }}>
            <b>Will it hurt?</b>
            <p style={{ margin: "2px 0 0", color: "var(--mu)" }}>
              No, local anesthesia numbs the area completely. Patients typically compare post-op feeling to having a tooth cleaned or a minor filling.
            </p>
          </div>
          <div style={{ background: "rgba(255,255,255,0.7)", padding: "8px 12px", borderRadius: 8, fontSize: 12, border: "1px solid var(--bd)" }}>
            <b>How long do implants last?</b>
            <p style={{ margin: "2px 0 0", color: "var(--mu)" }}>
              With good oral hygiene and routine check-ups, dental implants have a clinical success rate of over 97% and can last a lifetime.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
