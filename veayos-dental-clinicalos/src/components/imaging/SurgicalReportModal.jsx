export default function SurgicalReportModal({
  isOpen,
  onClose,
  patient,
  specs,
  clearance,
  selectedTooth
}) {
  if (!isOpen) return null;

  const printReport = () => {
    window.print();
  };

  return (
    <div style={{
      position: "fixed",
      inset: 0,
      background: "rgba(7, 18, 38, 0.75)",
      backdropFilter: "blur(6px)",
      zIndex: 999,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: 20
    }}>
      <div style={{
        background: "#fff",
        color: "#0B1B3A",
        borderRadius: 14,
        maxWidth: 720,
        width: "100%",
        maxHeight: "90vh",
        overflowY: "auto",
        boxShadow: "0 24px 64px rgba(0,0,0,0.4)",
        padding: 28,
        position: "relative"
      }}>
        {/* Modal Controls (Not printed) */}
        <div className="noprint" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "1px solid #DCE6F2", paddingBottom: 14, marginBottom: 18 }}>
          <span className="tag ok">Surgical Plan Ready</span>
          <div style={{ display: "flex", gap: 10 }}>
            <button className="btn tl" onClick={printReport}>
              🖨️ Print / Save as PDF
            </button>
            <button className="btn alt" onClick={onClose}>
              Close
            </button>
          </div>
        </div>

        {/* Report Content */}
        <div className="surgical-report-print">
          {/* Header */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", borderBottom: "2px solid #0B1B3A", paddingBottom: 12, marginBottom: 16 }}>
            <div>
              <h1 style={{ fontSize: 20, margin: 0, color: "#0B1B3A" }}>VEAYOS Dental ClinicalOS</h1>
              <p style={{ margin: "2px 0 0", color: "#5A6B8C", fontSize: 12 }}>
                Computer-Guided Implantology & CBCT Surgical Plan
              </p>
            </div>
            <div style={{ textAlign: "right", fontSize: 12, color: "#5A6B8C" }}>
              <div>Date: {new Date().toLocaleDateString()}</div>
              <div>Dr. S. Rao · Smile Dental Clinic</div>
            </div>
          </div>

          {/* Patient Details */}
          <div style={{ background: "#F4F8FC", padding: 12, borderRadius: 8, marginBottom: 16, display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 10, fontSize: 12 }}>
            <div>
              <span style={{ color: "#5A6B8C" }}>Patient Name</span>
              <div style={{ fontWeight: 700, fontSize: 13 }}>{patient.name}</div>
            </div>
            <div>
              <span style={{ color: "#5A6B8C" }}>Patient ID / Demographics</span>
              <div style={{ fontWeight: 600 }}>{patient.id} · {patient.age} {patient.g}</div>
            </div>
            <div>
              <span style={{ color: "#5A6B8C" }}>Chief Complaint</span>
              <div style={{ fontWeight: 600 }}>{patient.cc}</div>
            </div>
            <div>
              <span style={{ color: "#5A6B8C" }}>Allergies</span>
              <div style={{ fontWeight: 600, color: "#D64545" }}>Penicillin</div>
            </div>
          </div>

          {/* Planned Implant Specs */}
          <h2 style={{ fontSize: 15, margin: "0 0 10px", color: "#0B1B3A" }}>
            Planned Implant Assembly (Site #{selectedTooth})
          </h2>
          <table style={{ width: "100%", marginBottom: 16, fontSize: 12, borderCollapse: "collapse" }}>
            <tbody>
              <tr>
                <td style={{ padding: 8, border: "1px solid #DCE6F2", background: "#F8FAFC", width: "35%", fontWeight: 600 }}>Implant System</td>
                <td style={{ padding: 8, border: "1px solid #DCE6F2" }}>
                  {specs.system === "straumann" ? "Straumann BLX Roxolid SLActive" : specs.system === "nobel" ? "Nobel Biocare NobelActive TiUnite" : "Osstem TSIII SA"}
                </td>
              </tr>
              <tr>
                <td style={{ padding: 8, border: "1px solid #DCE6F2", background: "#F8FAFC", fontWeight: 600 }}>Dimensions</td>
                <td style={{ padding: 8, border: "1px solid #DCE6F2", fontWeight: 700, color: "#1FA79B" }}>
                  Diameter: {specs.diameter} mm × Length: {specs.length} mm
                </td>
              </tr>
              <tr>
                <td style={{ padding: 8, border: "1px solid #DCE6F2", background: "#F8FAFC", fontWeight: 600 }}>Angulation & Trajectory</td>
                <td style={{ padding: 8, border: "1px solid #DCE6F2" }}>
                  {specs.angle}° {specs.angle > 0 ? "Buccal" : specs.angle < 0 ? "Lingual" : "Axial 0°"}
                </td>
              </tr>
              <tr>
                <td style={{ padding: 8, border: "1px solid #DCE6F2", background: "#F8FAFC", fontWeight: 600 }}>Nerve Canal Proximity (IAN)</td>
                <td style={{ padding: 8, border: "1px solid #DCE6F2", fontWeight: 700, color: clearance?.isSafe ? "#1FA79B" : "#D64545" }}>
                  {clearance?.distance.toFixed(1)} mm ({clearance?.isSafe ? "SAFE: ≥ 2.0mm Safety Envelope Verified" : "WARNING"})
                </td>
              </tr>
              <tr>
                <td style={{ padding: 8, border: "1px solid #DCE6F2", background: "#F8FAFC", fontWeight: 600 }}>Bone Quality & Width</td>
                <td style={{ padding: 8, border: "1px solid #DCE6F2" }}>
                  D2 Bone (920 HU) · Ridge Width: 7.8 mm · Residual Buccal Plate: 1.8 mm
                </td>
              </tr>
              <tr>
                <td style={{ padding: 8, border: "1px solid #DCE6F2", background: "#F8FAFC", fontWeight: 600 }}>Insertion Torque & Healing</td>
                <td style={{ padding: 8, border: "1px solid #DCE6F2" }}>
                  Expected torque: 35–45 Ncm · Single stage with healing abutment
                </td>
              </tr>
            </tbody>
          </table>

          {/* Drill Protocol */}
          <h2 style={{ fontSize: 15, margin: "0 0 10px", color: "#0B1B3A" }}>
            Surgical Osteotomy Protocol
          </h2>
          <div style={{ fontSize: 12, border: "1px solid #DCE6F2", borderRadius: 8, overflow: "hidden", marginBottom: 16 }}>
            <div style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr 1fr 2fr", background: "#F4F8FC", padding: "8px 10px", fontWeight: 600, borderBottom: "1px solid #DCE6F2" }}>
              <span>Drill</span>
              <span>Speed (RPM)</span>
              <span>Depth</span>
              <span>Notes</span>
            </div>
            {[
              ["1. Point / Lance", "1200 RPM", "Crest cortex", "Initial cortical breach at planned sleeve position"],
              ["2. Pilot Drill Ø 2.0mm", "1000 RPM", `${specs.length} mm`, "Check parallel pin against adjacent teeth"],
              ["3. Twist Drill Ø 2.8mm", "800 RPM", `${specs.length} mm`, "Expand osteotomy, copious cold saline irrigation"],
              [`4. Final Drill Ø ${specs.diameter > 4.0 ? "3.8" : "3.2"}mm`, "600 RPM", `${specs.length} mm`, "Form final socket according to bone density"],
              ["5. Fixture Insertion", "25 RPM", "Equicrestal", "Insert to planned depth. Record final insertion torque"]
            ].map((r, i) => (
              <div key={i} style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr 1fr 2fr", padding: "7px 10px", borderBottom: i < 4 ? "1px solid #EEF3F8" : "none" }}>
                <b>{r[0]}</b>
                <span>{r[1]}</span>
                <span>{r[2]}</span>
                <span style={{ color: "#5A6B8C" }}>{r[3]}</span>
              </div>
            ))}
          </div>

          {/* Signoff */}
          <div style={{ marginTop: 24, paddingTop: 14, borderTop: "1px solid #DCE6F2", display: "flex", justifyContent: "space-between", alignItems: "flex-end", fontSize: 12 }}>
            <div>
              <span className="note">Generated via VEAYOS AI 3D Guided Implant Engine</span>
            </div>
            <div style={{ textAlign: "right" }}>
              <div style={{ borderBottom: "1px solid #0B1B3A", width: 180, marginBottom: 4 }} />
              <b>Dr. S. Rao, BDS, MDS</b>
              <div style={{ fontSize: 11, color: "#5A6B8C" }}>Signature & Clinical Approval</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
