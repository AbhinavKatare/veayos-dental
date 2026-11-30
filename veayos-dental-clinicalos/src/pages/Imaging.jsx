import { useState } from "react";
import Dental3DViewer from "../components/imaging/Dental3DViewer.jsx";
import DentalMPRViews from "../components/imaging/DentalMPRViews.jsx";
import ImplantPlanningStudio, { CLINICAL_CASES } from "../components/imaging/ImplantPlanningStudio.jsx";
import PatientConsultMode from "../components/imaging/PatientConsultMode.jsx";
import SurgicalReportModal from "../components/imaging/SurgicalReportModal.jsx";

export default function Imaging({ sel, setSel, pts }) {
  // Current patient
  const patient = pts?.find(x => x.id === sel) || pts?.[0] || { id: "DN-2052", name: "Imran Sheikh", age: 41, g: "M", cc: "Implant planning, lower left" };

  // View mode: '4up' | '3d-only' | 'panoramic' | 'patient-mode'
  const [viewMode, setViewMode] = useState("4up");

  // Selected Clinical Case Scan
  const [selectedCaseId, setSelectedCaseId] = useState("case-imran");
  const [selectedTooth, setSelectedTooth] = useState(36);

  // Implant specifications
  const [specs, setSpecs] = useState({
    system: "straumann",
    diameter: 4.2,
    length: 11.5,
    angle: 0,
    toothId: 36
  });

  // AI Diagnostic Layers
  const [layers, setLayers] = useState({
    seg: true,
    nerve: true,
    imp: true,
    dens: false,
    safety: true
  });

  // 3D Rendering Mode: 'xray' | 'realistic' | 'heatmap'
  const [renderMode, setRenderMode] = useState("xray");

  // Real-time clearance calculated by 3D Engine
  const [clearance, setClearance] = useState({ distance: 2.8, isSafe: true });

  // Window / Level (Hounsfield Units)
  const [windowLevel, setWindowLevel] = useState({ window: 1500, level: 350, preset: "bone" });

  // DICOM File upload simulation
  const [uploadedFile, setUploadedFile] = useState(null);

  // Surgical Report Modal state
  const [isReportOpen, setIsReportOpen] = useState(false);

  // Switch clinical case
  const handleCaseChange = (caseId) => {
    setSelectedCaseId(caseId);
    const c = CLINICAL_CASES.find(x => x.id === caseId);
    if (c) {
      if (setSel) setSel(c.patientId);
      setSelectedTooth(c.toothId);
      setSpecs(prev => ({
        ...prev,
        system: c.recommendedSystem,
        diameter: c.recommendedDia,
        length: c.recommendedLen,
        toothId: c.toothId
      }));
    }
  };

  // Window/Level preset changes
  const applyWLPreset = (preset) => {
    switch (preset) {
      case "bone":
        setWindowLevel({ window: 1500, level: 350, preset: "bone" });
        break;
      case "enamel":
        setWindowLevel({ window: 2800, level: 1100, preset: "enamel" });
        break;
      case "soft":
        setWindowLevel({ window: 450, level: 40, preset: "soft" });
        break;
      default:
        break;
    }
  };

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setUploadedFile({
        name: file.name,
        size: (file.size / (1024 * 1024)).toFixed(2) + " MB",
        type: file.name.endsWith(".stl") ? "3D STL Digital Impression" : "CBCT DICOM Volume (Multi-slice)",
        series: "MANDIBLE_CBCT_0.20MM_FOV8X8",
        slices: "384 Slices · 512×512 Matrix"
      });
    }
  };

  return (
    <div className="imaging-module" style={{ display: "grid", gap: 14 }}>
      {/* Top Radiological PACS Command Bar */}
      <div className="card" style={{ padding: "12px 16px", background: "linear-gradient(135deg, var(--card) 0%, var(--soft) 100%)", border: "1px solid var(--bd)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
          {/* Patient and Scan Selector */}
          <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
            <div>
              <div style={{ fontSize: 11, color: "var(--mu)", textTransform: "uppercase", letterSpacing: "0.06em", fontWeight: 600 }}>
                Clinical CBCT Volume
              </div>
              <div style={{ fontSize: 16, fontWeight: 700, color: "var(--tx)", display: "flex", alignItems: "center", gap: 8 }}>
                <span>{patient.name}</span>
                <span className="tag ok">{patient.id}</span>
              </div>
            </div>

            {/* Clinical Preset Scans Switcher */}
            <div style={{ display: "flex", alignItems: "center", gap: 6, marginLeft: 8 }}>
              <span style={{ fontSize: 12, color: "var(--mu)", fontWeight: 500 }}>Sample Scan:</span>
              <select
                value={selectedCaseId}
                onChange={e => handleCaseChange(e.target.value)}
                style={{ width: "auto", padding: "5px 10px", fontSize: 12, fontWeight: 600 }}
              >
                {CLINICAL_CASES.map(c => (
                  <option key={c.id} value={c.id}>
                    {c.name} · {c.cc}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* View Modes Selector (4-Up MPR, 3D Only, Patient Consultation) */}
          <div style={{ display: "flex", gap: 6 }}>
            <button
              onClick={() => setViewMode("4up")}
              className={`btn sm ${viewMode === "4up" ? "" : "alt"}`}
              style={{ display: "flex", alignItems: "center", gap: 4 }}
            >
              ◫ 4-Up MPR View
            </button>
            <button
              onClick={() => setViewMode("3d-only")}
              className={`btn sm ${viewMode === "3d-only" ? "" : "alt"}`}
              style={{ display: "flex", alignItems: "center", gap: 4 }}
            >
              🧊 Full 3D Volume
            </button>
            <button
              onClick={() => setViewMode("patient-mode")}
              className={`btn sm ${viewMode === "patient-mode" ? "tl" : "alt"}`}
              style={{ display: "flex", alignItems: "center", gap: 4 }}
            >
              👥 Patient Explain Mode
            </button>
          </div>
        </div>

        {/* DICOM / Scan Metadata Bar */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8, marginTop: 10, paddingTop: 8, borderTop: "1px solid var(--bd)", fontSize: 11, color: "var(--mu)" }}>
          <div style={{ display: "flex", gap: 14 }}>
            <span>Scanner: <b>Carestream CS 9600 CBCT</b></span>
            <span>Voxel Size: <b>0.20 mm</b></span>
            <span>Field of View: <b>8 × 8 cm</b></span>
            <span>Tube: <b>90 kVp · 10 mA</b></span>
          </div>

          <label style={{ margin: 0, cursor: "pointer", color: "var(--teal)", fontWeight: 600, display: "flex", alignItems: "center", gap: 4 }}>
            <span>📁 {uploadedFile ? `Loaded: ${uploadedFile.name}` : "Import DICOM / STL Scan"}</span>
            <input type="file" accept=".dcm,.stl,image/*" hidden onChange={handleFileUpload} />
          </label>
        </div>
      </div>

      {/* Main Workspace Layout */}
      {viewMode === "patient-mode" ? (
        /* Patient Consultation Mode */
        <div style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr", gap: 14 }}>
          <div style={{ height: 520, borderRadius: 12, overflow: "hidden" }}>
            <Dental3DViewer
              implantSpecs={specs}
              layers={{ seg: true, nerve: true, imp: true, dens: false, safety: true }}
              renderMode="realistic"
              setRenderMode={() => { }}
              onClearanceUpdate={setClearance}
              selectedTooth={selectedTooth}
              patientName={patient.name}
            />
          </div>
          <PatientConsultMode
            patient={patient}
            implantSpecs={specs}
            clearance={clearance}
          />
        </div>
      ) : (
        /* Clinical 4-Up MPR View or 3D Expanded View */
        <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1.8fr) minmax(0, 1.1fr)", gap: 14 }}>
          {/* Left Column: Visual Viewports */}
          <div style={{ display: "grid", gap: 12 }}>
            {/* 3D Interactive Viewport */}
            <div style={{ height: viewMode === "3d-only" ? 640 : 390, borderRadius: 12, overflow: "hidden", position: "relative" }}>
              <Dental3DViewer
                implantSpecs={specs}
                layers={layers}
                renderMode={renderMode}
                setRenderMode={setRenderMode}
                onClearanceUpdate={setClearance}
                selectedTooth={selectedTooth}
                patientName={patient.name}
              />
            </div>

            {/* Synchronized MPR Slices (Shown in 4-Up Mode) */}
            {viewMode === "4up" && (
              <DentalMPRViews
                implantSpecs={specs}
                layers={layers}
                windowLevel={windowLevel}
                selectedTooth={selectedTooth}
              />
            )}

            {/* Window / Level & Display Presets Bar */}
            <div className="card" style={{ padding: "10px 14px", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10, fontSize: 12 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ fontWeight: 600, color: "var(--mu)" }}>HU Window Presets:</span>
                <button
                  className={`btn sm ${windowLevel.preset === "bone" ? "" : "alt"}`}
                  onClick={() => applyWLPreset("bone")}
                >
                  Bone (1500/350)
                </button>
                <button
                  className={`btn sm ${windowLevel.preset === "enamel" ? "" : "alt"}`}
                  onClick={() => applyWLPreset("enamel")}
                >
                  Enamel / Dentin (2800/1100)
                </button>
                <button
                  className={`btn sm ${windowLevel.preset === "soft" ? "" : "alt"}`}
                  onClick={() => applyWLPreset("soft")}
                >
                  Soft Tissue (450/40)
                </button>
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span style={{ fontSize: 11, color: "var(--mu)" }}>Window: {windowLevel.window}</span>
                <input
                  type="range"
                  min={300}
                  max={3000}
                  step={50}
                  value={windowLevel.window}
                  onChange={e => setWindowLevel({ ...windowLevel, window: +e.target.value, preset: "custom" })}
                  style={{ width: 90 }}
                />
                <span style={{ fontSize: 11, color: "var(--mu)" }}>Level: {windowLevel.level}</span>
                <input
                  type="range"
                  min={-200}
                  max={1200}
                  step={20}
                  value={windowLevel.level}
                  onChange={e => setWindowLevel({ ...windowLevel, level: +e.target.value, preset: "custom" })}
                  style={{ width: 90 }}
                />
              </div>
            </div>

            {/* Clinical Disclaimer */}
            <div className="warn" style={{ margin: 0 }}>
              <b>Clinical Decision Support:</b> All AI neural canal mappings and implant simulations must be verified by the operating dental surgeon against the raw volumetric DICOM slices prior to surgical osteotomy.
            </div>
          </div>

          {/* Right Column: Implant Planning Studio & Surgical Protocol */}
          <div>
            <ImplantPlanningStudio
              specs={specs}
              setSpecs={setSpecs}
              layers={layers}
              setLayers={setLayers}
              clearance={clearance}
              selectedTooth={selectedTooth}
              setSelectedTooth={setSelectedTooth}
              patient={patient}
              onOpenReport={() => setIsReportOpen(true)}
            />
          </div>
        </div>
      )}

      {/* Surgical Plan Export Modal */}
      <SurgicalReportModal
        isOpen={isReportOpen}
        onClose={() => setIsReportOpen(false)}
        patient={patient}
        specs={specs}
        clearance={clearance}
        selectedTooth={selectedTooth}
      />
    </div>
  );
}
