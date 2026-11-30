import { useState } from "react";

export const IMPLANT_SYSTEMS = [
  { id: "straumann", name: "Straumann BLX", desc: "Roxolid SLActive · Self-tapping progressive thread" },
  { id: "nobel", name: "Nobel Biocare NobelActive", desc: "TiUnite surface · Variable thread design" },
  { id: "osstem", name: "Osstem TSIII SA", desc: "SA sandblasted & acid etched · Corkscrew thread" },
  { id: "biohorizons", name: "BioHorizons Tapered Internal", desc: "Laser-Lok microchannels · Biocompatible Grade 5 Ti" }
];

export const CLINICAL_CASES = [
  {
    id: "case-imran",
    patientId: "DN-2052",
    name: "Imran Sheikh (41M)",
    cc: "Implant planning, lower left (#36)",
    toothId: 36,
    boneType: "D2 (920 HU)",
    ridgeWidth: 7.8,
    crestHeight: 14.5,
    recommendedSystem: "straumann",
    recommendedDia: 4.2,
    recommendedLen: 11.5
  },
  {
    id: "case-pooja",
    patientId: "DN-2051",
    name: "Pooja Kulkarni (29F)",
    cc: "Lower right molar pain, root proximity (#46)",
    toothId: 46,
    boneType: "D1/D2 (1180 HU)",
    ridgeWidth: 8.4,
    crestHeight: 15.2,
    recommendedSystem: "nobel",
    recommendedDia: 4.3,
    recommendedLen: 10.0
  },
  {
    id: "case-latha",
    patientId: "DN-2044",
    name: "Latha Nair (55F)",
    cc: "Anterior missing tooth, thin ridge (#21)",
    toothId: 21,
    boneType: "D3 (580 HU)",
    ridgeWidth: 6.2,
    crestHeight: 12.0,
    recommendedSystem: "biohorizons",
    recommendedDia: 3.8,
    recommendedLen: 11.5
  }
];

export default function ImplantPlanningStudio({
  specs,
  setSpecs,
  layers,
  setLayers,
  clearance,
  selectedTooth,
  setSelectedTooth,
  patient,
  onOpenReport
}) {
  const [activeTab, setActiveTab] = useState("implant"); // 'implant' | 'layers' | 'protocol'
  const [drillStep, setDrillStep] = useState(0);

  const safe = clearance?.isSafe ?? true;
  const warning = clearance?.isWarning ?? false;
  const dist = clearance?.distance ?? 2.8;

  const currentSystem = IMPLANT_SYSTEMS.find(s => s.id === specs.system) || IMPLANT_SYSTEMS[0];

  const drillSteps = [
    { name: "Step 1: Point / Lance Drill", tool: "Precision pilot point", rpm: "1200 RPM", depth: "Cortex initial mark", desc: "Break crestal cortical bone at marked osteotomy site" },
    { name: "Step 2: Pilot Drill Ø 2.0 mm", tool: "Pilot drill with depth stop", rpm: "1000 RPM", depth: `${specs.length} mm depth`, desc: "Verify axial direction and check parallel pin alignment with CBCT" },
    { name: "Step 3: Intermediate Shaping Ø 2.8 mm", tool: "Twist drill Ø 2.8 mm", rpm: "800 RPM", depth: `${specs.length} mm depth`, desc: "Gradually expand osteotomy preserving surrounding cortical walls" },
    { name: `Step 4: Final Drill Ø ${specs.diameter > 4.0 ? "3.8" : "3.2"} mm`, tool: `Final form drill Ø ${specs.diameter > 4.0 ? "3.8" : "3.2"} mm`, rpm: "600 RPM", depth: `${specs.length} mm depth`, desc: "Final osteotomy preparation calibrated for selected implant body" },
    { name: "Step 5: Implant Insertion & Torque", tool: `${specs.diameter} × ${specs.length} mm fixture`, rpm: "25 RPM", depth: "Crestal / Subcrestal 0.5mm", desc: "Insert implant fixture with torque wrench. Target torque: 35-45 Ncm" }
  ];

  return (
    <div className="planning-studio card" style={{ padding: 16 }}>
      {/* Module Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
        <div>
          <h2 style={{ fontSize: 16, display: "flex", alignItems: "center", gap: 6 }}>
            <span>Surgical Planning Studio</span>
            <span className="tag ok">AI Assured</span>
          </h2>
          <span className="note">Site: Tooth #{selectedTooth} · Lower Left Mandibular Arch</span>
        </div>
        <button
          className="btn tl sm"
          onClick={onOpenReport}
          style={{ display: "flex", alignItems: "center", gap: 5 }}
        >
          📄 Export Surgical Plan
        </button>
      </div>

      {/* Tabs */}
      <div className="tabs" style={{ marginBottom: 14 }}>
        <button
          className={activeTab === "implant" ? "on" : ""}
          onClick={() => setActiveTab("implant")}
        >
          Implant Geometry
        </button>
        <button
          className={activeTab === "layers" ? "on" : ""}
          onClick={() => setActiveTab("layers")}
        >
          AI Layers & HU
        </button>
        <button
          className={activeTab === "protocol" ? "on" : ""}
          onClick={() => setActiveTab("protocol")}
        >
          Drill Protocol
        </button>
      </div>

      {/* Tab 1: Implant Geometry Controls */}
      {activeTab === "implant" && (
        <div className="grid" style={{ gap: 12 }}>
          {/* Implant System Brand Selector */}
          <div>
            <label>Implant System</label>
            <select
              value={specs.system || "straumann"}
              onChange={e => setSpecs({ ...specs, system: e.target.value })}
            >
              {IMPLANT_SYSTEMS.map(sys => (
                <option key={sys.id} value={sys.id}>
                  {sys.name}
                </option>
              ))}
            </select>
            <span style={{ fontSize: 11, color: "var(--mu)", marginTop: 2, display: "block" }}>
              {currentSystem.desc}
            </span>
          </div>

          {/* Diameter & Length Controls */}
          <div className="grid" style={{ gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            <div>
              <label>Diameter: <b>{specs.diameter} mm</b></label>
              <div style={{ display: "flex", gap: 4, marginTop: 4 }}>
                {[3.3, 3.8, 4.2, 5.0].map(d => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setSpecs({ ...specs, diameter: d })}
                    style={{
                      flex: 1,
                      padding: "5px 0",
                      fontSize: 12,
                      fontWeight: 600,
                      borderRadius: 6,
                      border: specs.diameter === d ? "1.5px solid var(--teal)" : "1px solid var(--bd)",
                      background: specs.diameter === d ? "var(--soft)" : "transparent",
                      color: specs.diameter === d ? "var(--teal)" : "var(--tx)",
                      cursor: "pointer"
                    }}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label>Length: <b>{specs.length} mm</b></label>
              <div style={{ display: "flex", gap: 4, marginTop: 4 }}>
                {[8.0, 10.0, 11.5, 13.0, 16.0].map(l => (
                  <button
                    key={l}
                    type="button"
                    onClick={() => setSpecs({ ...specs, length: l })}
                    style={{
                      flex: 1,
                      padding: "5px 0",
                      fontSize: 11,
                      fontWeight: 600,
                      borderRadius: 6,
                      border: specs.length === l ? "1.5px solid var(--teal)" : "1px solid var(--bd)",
                      background: specs.length === l ? "var(--soft)" : "transparent",
                      color: specs.length === l ? "var(--teal)" : "var(--tx)",
                      cursor: "pointer"
                    }}
                  >
                    {l}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Angulation (Bucco-Lingual / Mesio-Distal) */}
          <div className="grid" style={{ gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            <div>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <label>Angulation (Tilt)</label>
                <span style={{ fontSize: 12, fontWeight: 700, color: "var(--teal)" }}>{specs.angle}°</span>
              </div>
              <input
                type="range"
                min={-18}
                max={18}
                step={1}
                value={specs.angle}
                onChange={e => setSpecs({ ...specs, angle: +e.target.value })}
              />
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10, color: "var(--mu)" }}>
                <span>-18° Lingual</span>
                <span>0°</span>
                <span>+18° Buccal</span>
              </div>
            </div>

            {/* Bucco-Lingual Ridge Bone Width Clearance */}
            <div style={{ background: "var(--soft)", padding: 8, borderRadius: 8 }}>
              <div style={{ fontSize: 11, color: "var(--mu)" }}>Remaining Buccal Bone</div>
              <div style={{ fontSize: 14, fontWeight: 700, color: "var(--tx)", marginTop: 2 }}>
                1.8 mm (Adequate ≥ 1.5mm)
              </div>
              <div style={{ fontSize: 10, color: "var(--teal)", marginTop: 2 }}>
                Ridge: 7.8 mm · Implant: {specs.diameter} mm
              </div>
            </div>
          </div>

          {/* Biomechanical Safety Clearance Meter */}
          <div
            className="sev"
            style={{
              borderColor: safe ? "var(--teal)" : warning ? "var(--wn)" : "var(--dn)",
              background: safe ? "rgba(31, 167, 155, 0.08)" : warning ? "rgba(232, 163, 23, 0.08)" : "rgba(214, 69, 69, 0.08)",
              marginTop: 4
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontWeight: 600, fontSize: 13 }}>
                Distance to Inferior Alveolar Nerve:
              </span>
              <b style={{ fontSize: 16, color: safe ? "var(--teal)" : warning ? "#B7791F" : "var(--dn)" }}>
                {dist.toFixed(1)} mm
              </b>
            </div>
            <div style={{ fontSize: 12, marginTop: 4, color: "var(--tx)" }}>
              {safe
                ? "✓ Exceeds 2.0 mm surgical safety margin. Safe for guided osteotomy."
                : warning
                ? "⚠ Warning: Distance between 1.0 mm and 2.0 mm. Consider shorter fixture or tilting."
                : "🚨 Danger: Less than 1.0 mm from nerve canal! High risk of paresthesia. Reduce length!"}
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: AI Diagnostic Layers & Bone Quality */}
      {activeTab === "layers" && (
        <div className="grid" style={{ gap: 10 }}>
          <div style={{ background: "var(--soft)", padding: 10, borderRadius: 8, fontSize: 12 }}>
            <b style={{ color: "var(--teal)" }}>Hounsfield Unit Bone Quality:</b>
            <div style={{ display: "flex", justifyContent: "space-between", marginTop: 4 }}>
              <span>Local Site Density: <b>920 HU (D2 Bone)</b></span>
              <span className="tag ok">Misch Class D2</span>
            </div>
            <p style={{ margin: "4px 0 0", color: "var(--mu)", fontSize: 11 }}>
              Thick porous cortical bone on crest with coarse trabecular bone inside. Excellent for primary stability.
            </p>
          </div>

          <div style={{ display: "grid", gap: 8 }}>
            {[
              { k: "nerve", label: "Inferior Alveolar Nerve Canal (IAN)", color: "#FF9900", desc: "Automated 3D neural canal tracing & foramen exit" },
              { k: "safety", label: "2.0 mm Surgical Safety Envelope", color: "#1FA79B", desc: "Buffer zone around apex and lateral walls" },
              { k: "seg", label: "Tooth & Root Segmentation", color: "#4B4FBF", desc: "AI segmentations of adjacent teeth #35 and #37" },
              { k: "dens", label: "Bone Quality Heatmap (HU)", color: "#1565C0", desc: "Color-coded density mapping across alveolar ridge" },
              { k: "imp", label: "Show Planned Dental Implant", color: "#90A0B2", desc: "Titanium fixture with thread pitch & apex" }
            ].map(item => (
              <label
                key={item.k}
                style={{
                  display: "flex",
                  alignItems: "flex-start",
                  gap: 10,
                  padding: "8px 10px",
                  borderRadius: 8,
                  border: "1px solid var(--bd)",
                  background: layers[item.k] ? "var(--card)" : "rgba(0,0,0,0.02)",
                  cursor: "pointer"
                }}
              >
                <input
                  type="checkbox"
                  style={{ width: "auto", marginTop: 3 }}
                  checked={layers[item.k]}
                  onChange={() => setLayers({ ...layers, [item.k]: !layers[item.k] })}
                />
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: "var(--tx)", display: "flex", alignItems: "center", gap: 6 }}>
                    <span style={{ width: 8, height: 8, borderRadius: "50%", background: item.color }} />
                    {item.label}
                  </div>
                  <div style={{ fontSize: 11, color: "var(--mu)", marginTop: 2 }}>{item.desc}</div>
                </div>
              </label>
            ))}
          </div>
        </div>
      )}

      {/* Tab 3: Step-by-Step Surgical Drill Protocol */}
      {activeTab === "protocol" && (
        <div className="grid" style={{ gap: 10 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", background: "#0B1B3A", padding: "8px 12px", borderRadius: 8, color: "#fff" }}>
            <div>
              <div style={{ fontSize: 11, color: "#8FB7E8" }}>Planned Torque</div>
              <div style={{ fontSize: 14, fontWeight: 700, color: "#00FFCC" }}>35 - 45 Ncm</div>
            </div>
            <div>
              <div style={{ fontSize: 11, color: "#8FB7E8" }}>Healing Mode</div>
              <div style={{ fontSize: 14, fontWeight: 700, color: "#fff" }}>Single Stage (Healing Abutment)</div>
            </div>
            <div>
              <div style={{ fontSize: 11, color: "#8FB7E8" }}>Surgical Guide</div>
              <div style={{ fontSize: 14, fontWeight: 700, color: "var(--teal)" }}>Fully Guided Sleeve</div>
            </div>
          </div>

          <div style={{ display: "grid", gap: 6 }}>
            {drillSteps.map((step, idx) => (
              <div
                key={idx}
                onClick={() => setDrillStep(idx)}
                style={{
                  padding: "8px 12px",
                  borderRadius: 8,
                  border: drillStep === idx ? "1.5px solid var(--teal)" : "1px solid var(--bd)",
                  background: drillStep === idx ? "var(--soft)" : "transparent",
                  cursor: "pointer",
                  transition: "all 0.15s ease"
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <b style={{ fontSize: 12, color: drillStep === idx ? "var(--teal)" : "var(--tx)" }}>
                    {step.name}
                  </b>
                  <span className="tag" style={{ fontSize: 10 }}>{step.rpm}</span>
                </div>
                <div style={{ fontSize: 11, color: "var(--tx)", marginTop: 2 }}>
                  Tool: <b>{step.tool}</b> ({step.depth})
                </div>
                <div style={{ fontSize: 10, color: "var(--mu)", marginTop: 2 }}>
                  {step.desc}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
