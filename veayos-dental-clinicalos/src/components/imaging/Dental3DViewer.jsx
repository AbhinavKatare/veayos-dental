import { useEffect, useRef, useState } from "react";
import { Dental3DScene } from "./dental3dEngine.js";

export default function Dental3DViewer({
  implantSpecs,
  layers,
  renderMode,
  setRenderMode,
  onClearanceUpdate,
  selectedTooth = 36,
  patientName = "Patient"
}) {
  const containerRef = useRef(null);
  const sceneRef = useRef(null);
  const [clearance, setClearance] = useState({ distance: 2.8, isSafe: true });
  const [activePreset, setActivePreset] = useState("oblique");
  const [isMeasuring, setIsMeasuring] = useState(false);
  const [copiedToast, setCopiedToast] = useState(false);

  useEffect(() => {
    if (!containerRef.current) return;

    // Initialize 3D Scene
    const scene = new Dental3DScene(containerRef.current, {
      implantSpecs,
      selectedTooth
    });
    sceneRef.current = scene;

    // Set initial render mode and layers
    scene.setRenderMode(renderMode);
    scene.setLayerVisibility(layers);

    const initialClearance = scene.updateImplant(implantSpecs);
    setClearance(initialClearance);
    if (onClearanceUpdate) onClearanceUpdate(initialClearance);

    return () => {
      scene.dispose();
      sceneRef.current = null;
    };
  }, []);

  // Update implant specs
  useEffect(() => {
    if (sceneRef.current) {
      const res = sceneRef.current.updateImplant(implantSpecs);
      setClearance(res);
      if (onClearanceUpdate) onClearanceUpdate(res);
    }
  }, [implantSpecs]);

  // Update render mode (xray / realistic / heatmap)
  useEffect(() => {
    if (sceneRef.current) {
      sceneRef.current.setRenderMode(renderMode);
    }
  }, [renderMode]);

  // Update layer visibility
  useEffect(() => {
    if (sceneRef.current) {
      sceneRef.current.setLayerVisibility(layers);
    }
  }, [layers]);

  const handleCameraPreset = (preset) => {
    setActivePreset(preset);
    if (sceneRef.current) {
      sceneRef.current.setCameraPreset(preset);
    }
  };

  const captureSnapshot = () => {
    if (!sceneRef.current?.renderer) return;
    const canvas = sceneRef.current.renderer.domElement;
    const dataUrl = canvas.toDataURL("image/png");
    const link = document.createElement("a");
    link.download = `CBCT_3D_${patientName.replace(/\s+/g, "_")}_${new Date().toISOString().slice(0, 10)}.png`;
    link.href = dataUrl;
    link.click();
    setCopiedToast(true);
    setTimeout(() => setCopiedToast(false), 2400);
  };

  return (
    <div className="dental-3d-wrapper" style={{ position: "relative", width: "100%", height: "100%", minHeight: 380, borderRadius: 12, overflow: "hidden", background: "radial-gradient(ellipse at center, #112239 0%, #08111e 100%)", boxShadow: "inset 0 0 40px rgba(0,0,0,0.5)" }}>
      {/* 3D Canvas Container */}
      <div ref={containerRef} style={{ width: "100%", height: "100%", minHeight: 380 }} />

      {/* Top Floating HUD: Target & Realtime Clearance */}
      <div style={{ position: "absolute", top: 12, left: 14, right: 14, display: "flex", justifyContent: "space-between", alignItems: "flex-start", pointerEvents: "none" }}>
        <div style={{ background: "rgba(10, 24, 46, 0.82)", backdropFilter: "blur(8px)", padding: "8px 14px", borderRadius: 10, border: "1px solid rgba(31, 167, 155, 0.35)", pointerEvents: "auto" }}>
          <div style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "0.06em", color: "#8fb7e8", fontWeight: 600 }}>
            3D Interactive Dental Volumetric Model
          </div>
          <div style={{ fontSize: 13, fontWeight: 700, color: "#fff", display: "flex", alignItems: "center", gap: 8, marginTop: 2 }}>
            <span>Site #{selectedTooth}</span>
            <span style={{ fontSize: 11, padding: "2px 8px", borderRadius: 4, background: "rgba(255,255,255,0.12)", color: "#cfe5ff" }}>
              Ø {implantSpecs.diameter} × {implantSpecs.length} mm
            </span>
          </div>
        </div>

        {/* Real-Time Safety Clearance Badge */}
        <div style={{
          background: clearance.isDanger ? "rgba(214, 69, 69, 0.9)" : clearance.isWarning ? "rgba(232, 163, 23, 0.9)" : "rgba(31, 167, 155, 0.9)",
          backdropFilter: "blur(6px)",
          padding: "8px 14px",
          borderRadius: 10,
          color: "#fff",
          boxShadow: clearance.isDanger ? "0 0 16px rgba(214,69,69,0.5)" : "0 4px 12px rgba(0,0,0,0.25)",
          pointerEvents: "auto",
          textAlign: "right"
        }}>
          <div style={{ fontSize: 11, opacity: 0.9, fontWeight: 500 }}>Nerve Canal Proximity</div>
          <div style={{ fontSize: 15, fontWeight: 800, letterSpacing: "-0.01em" }}>
            {clearance.distance.toFixed(1)} mm
            <span style={{ fontSize: 11, marginLeft: 6, textTransform: "uppercase", fontWeight: 700, opacity: 0.95 }}>
              {clearance.isDanger ? "CRITICAL RISK" : clearance.isWarning ? "CLOSE MARGIN" : "SAFE MARGIN"}
            </span>
          </div>
        </div>
      </div>

      {/* Floating Camera Presets Bar */}
      <div style={{
        position: "absolute",
        bottom: 14,
        left: 14,
        display: "flex",
        gap: 6,
        background: "rgba(8, 20, 38, 0.82)",
        backdropFilter: "blur(8px)",
        padding: "4px 8px",
        borderRadius: 8,
        border: "1px solid rgba(255,255,255,0.12)"
      }}>
        {[
          { id: "oblique", label: "3D View" },
          { id: "front", label: "Front" },
          { id: "left", label: "Left / #36" },
          { id: "right", label: "Right" },
          { id: "occlusal", label: "Occlusal" }
        ].map((btn) => (
          <button
            key={btn.id}
            onClick={() => handleCameraPreset(btn.id)}
            style={{
              background: activePreset === btn.id ? "var(--teal)" : "transparent",
              color: activePreset === btn.id ? "#fff" : "#a8c0e2",
              border: 0,
              borderRadius: 6,
              padding: "4px 9px",
              fontSize: 11,
              fontWeight: 600,
              cursor: "pointer",
              transition: "all 0.15s ease"
            }}
          >
            {btn.label}
          </button>
        ))}
      </div>

      {/* Top Right Tool Icons: Render Presets & Snapshot */}
      <div style={{
        position: "absolute",
        bottom: 14,
        right: 14,
        display: "flex",
        gap: 6,
        background: "rgba(8, 20, 38, 0.82)",
        backdropFilter: "blur(8px)",
        padding: "4px 8px",
        borderRadius: 8,
        border: "1px solid rgba(255,255,255,0.12)"
      }}>
        <button
          title="CBCT Volumetric / X-ray Semi-Transparent"
          onClick={() => setRenderMode("xray")}
          style={{
            background: renderMode === "xray" ? "rgba(31,167,155,0.3)" : "transparent",
            color: renderMode === "xray" ? "#2dd4bf" : "#a8c0e2",
            border: renderMode === "xray" ? "1px solid #1fa79b" : "1px solid transparent",
            borderRadius: 6,
            padding: "4px 8px",
            fontSize: 11,
            fontWeight: 600,
            cursor: "pointer"
          }}
        >
          X-Ray / MIP
        </button>

        <button
          title="Anatomical Bone Surface"
          onClick={() => setRenderMode("realistic")}
          style={{
            background: renderMode === "realistic" ? "rgba(31,167,155,0.3)" : "transparent",
            color: renderMode === "realistic" ? "#2dd4bf" : "#a8c0e2",
            border: renderMode === "realistic" ? "1px solid #1fa79b" : "1px solid transparent",
            borderRadius: 6,
            padding: "4px 8px",
            fontSize: 11,
            fontWeight: 600,
            cursor: "pointer"
          }}
        >
          Bone Surface
        </button>

        <button
          title="Bone Density Hounsfield Unit Heatmap"
          onClick={() => setRenderMode("heatmap")}
          style={{
            background: renderMode === "heatmap" ? "rgba(31,167,155,0.3)" : "transparent",
            color: renderMode === "heatmap" ? "#2dd4bf" : "#a8c0e2",
            border: renderMode === "heatmap" ? "1px solid #1fa79b" : "1px solid transparent",
            borderRadius: 6,
            padding: "4px 8px",
            fontSize: 11,
            fontWeight: 600,
            cursor: "pointer"
          }}
        >
          HU Density
        </button>

        <button
          title="Capture Snapshot for Clinical Record"
          onClick={captureSnapshot}
          style={{
            background: "#1565C0",
            color: "#fff",
            border: 0,
            borderRadius: 6,
            padding: "4px 9px",
            fontSize: 11,
            fontWeight: 600,
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            gap: 4
          }}
        >
          📷 Snapshot
        </button>
      </div>

      {/* Snapshot Toast notification */}
      {copiedToast && (
        <div style={{
          position: "absolute",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          background: "rgba(11, 42, 111, 0.95)",
          color: "#fff",
          padding: "10px 18px",
          borderRadius: 8,
          fontSize: 13,
          fontWeight: 600,
          boxShadow: "0 8px 24px rgba(0,0,0,0.5)",
          border: "1px solid #1FA79B"
        }}>
          ✓ 3D Viewport Snapshot Saved to Downloads
        </div>
      )}

      {/* Viewport orientation compass / helper text */}
      <div style={{ position: "absolute", top: 68, left: 16, fontSize: 10, color: "#6e8db7", pointerEvents: "none" }}>
        Orbit: Left-Click + Drag • Pan: Right-Click • Zoom: Scroll Wheel
      </div>
    </div>
  );
}
