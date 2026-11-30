import { useEffect, useRef, useState } from "react";

/**
 * High-performance Multi-Planar Reconstruction (MPR) Dental Slices
 * Renders Axial, Coronal, and Sagittal / Cross-Sectional views with synchronized crosshairs,
 * interactive caliper ruler, HU density probe, and implant overlay.
 */
export default function DentalMPRViews({
  implantSpecs,
  layers,
  windowLevel = { window: 1500, level: 350 },
  onMeasureDistance,
  selectedTooth = 36
}) {
  // Slices depth coordinates (in millimeters)
  const [axialZ, setAxialZ] = useState(-6);       // Z: from 0 (crest) to -18 (base)
  const [coronalY, setCoronalY] = useState(12);   // Y: from -10 to +25
  const [sagittalX, setSagittalX] = useState(-21); // X: from -30 to +30

  // Probe & Caliper state
  const [huProbe, setHuProbe] = useState(null);
  const [caliperActive, setCaliperActive] = useState(false);
  const [caliperPoints, setCaliperPoints] = useState([]);
  const [measuredDistance, setMeasuredDistance] = useState(null);

  // Canvas refs
  const axialCanvasRef = useRef(null);
  const coronalCanvasRef = useRef(null);
  const sagittalCanvasRef = useRef(null);

  // Contrast factor derived from Window / Level
  const contrastFactor = Math.max(0.5, Math.min(2.0, (windowLevel.window / 1200)));
  const brightnessOffset = ((windowLevel.level - 350) / 10);

  // Redraw Axial Slice
  useEffect(() => {
    const canvas = axialCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const w = canvas.width;
    const h = canvas.height;

    // Clear
    ctx.fillStyle = "#070D18";
    ctx.fillRect(0, 0, w, h);

    // Grid coordinates
    const cx = w / 2;
    const cy = h / 2 - 10;
    const scale = 2.4; // px per mm

    // Simulated CBCT background noise & anatomical voxel pattern
    const gradient = ctx.createRadialGradient(cx, cy, 10, cx, cy, 90);
    gradient.addColorStop(0, "rgba(25, 45, 75, 0.4)");
    gradient.addColorStop(1, "rgba(7, 13, 24, 0.8)");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, w, h);

    // Draw Mandible Horseshoe cross-section at depth axialZ
    // Depending on axialZ (depth), the jaw cross section widens or narrows
    const depthFactor = Math.max(0.6, 1.0 - Math.abs(axialZ) * 0.03);
    const jawRadius = 48 * scale * depthFactor;

    ctx.save();
    ctx.translate(cx, cy);

    // Cortical Bone outline (outer boundary)
    ctx.beginPath();
    ctx.ellipse(0, 0, 52 * depthFactor, 68 * depthFactor, 0, Math.PI * 0.15, Math.PI * 0.85);
    ctx.lineWidth = 14;
    ctx.strokeStyle = `rgba(180, 205, 235, ${0.45 * contrastFactor})`;
    ctx.stroke();

    // Dense Cortical Rim
    ctx.beginPath();
    ctx.ellipse(0, 0, 52 * depthFactor, 68 * depthFactor, 0, Math.PI * 0.15, Math.PI * 0.85);
    ctx.lineWidth = 3;
    ctx.strokeStyle = `rgba(240, 245, 255, ${0.85 * contrastFactor})`;
    ctx.stroke();

    // Spongiosa / Trabecular bone inside
    ctx.beginPath();
    ctx.ellipse(0, 0, 47 * depthFactor, 62 * depthFactor, 0, Math.PI * 0.18, Math.PI * 0.82);
    ctx.lineWidth = 8;
    ctx.strokeStyle = `rgba(110, 140, 180, ${0.35 * contrastFactor})`;
    ctx.stroke();

    // Bilateral Nerve Canal cross-sections (Left & Right)
    if (layers.nerve && axialZ <= -3 && axialZ >= -12) {
      // Left Canal (under #36)
      ctx.beginPath();
      ctx.arc(-36 * depthFactor, 18 * depthFactor, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = "#FF9900";
      ctx.shadowColor = "#FF8800";
      ctx.shadowBlur = 8;
      ctx.fill();
      ctx.shadowBlur = 0;

      // Right Canal (under #46)
      ctx.beginPath();
      ctx.arc(36 * depthFactor, 18 * depthFactor, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = "#FF9900";
      ctx.fill();
    }

    // Implant Cross-Section if at implant depth
    if (layers.imp && axialZ <= 1 && axialZ >= -implantSpecs.length) {
      const impRadius = (implantSpecs.diameter / 2) * scale;
      // Position on left molar arch (#36)
      ctx.beginPath();
      ctx.arc(-36 * depthFactor, 16 * depthFactor, impRadius, 0, Math.PI * 2);
      ctx.fillStyle = "#4B4FBF";
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = "#FFFFFF";
      ctx.stroke();

      // 2.0 mm safety margin circle
      if (layers.safety) {
        ctx.beginPath();
        ctx.arc(-36 * depthFactor, 16 * depthFactor, impRadius + 2.0 * scale, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(31, 167, 155, 0.7)";
        ctx.setLineDash([3, 3]);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }

    // Crosshairs
    ctx.restore();
    ctx.strokeStyle = "rgba(31, 167, 155, 0.5)";
    ctx.lineWidth = 1;
    // Coronal Y guide line
    const yPos = cy + (coronalY * scale * 0.8);
    ctx.beginPath();
    ctx.moveTo(0, yPos);
    ctx.lineTo(w, yPos);
    ctx.stroke();

    // Sagittal X guide line
    const xPos = cx + (sagittalX * scale * 0.8);
    ctx.beginPath();
    ctx.moveTo(xPos, 0);
    ctx.lineTo(xPos, h);
    ctx.stroke();

    // Caliper line if on axial
    renderCaliperOnCanvas(ctx, caliperPoints);
  }, [axialZ, coronalY, sagittalX, implantSpecs, layers, contrastFactor, caliperPoints]);

  // Redraw Coronal Slice
  useEffect(() => {
    const canvas = coronalCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const w = canvas.width;
    const h = canvas.height;

    ctx.fillStyle = "#070D18";
    ctx.fillRect(0, 0, w, h);

    const cx = w / 2;
    const cy = h / 2;
    const scale = 2.4;

    // Mandibular body cross-section (Frontal slice)
    ctx.save();
    ctx.translate(cx, cy);

    // Left and right bone bodies
    [-42, 42].forEach(bx => {
      // Mandibular body profile
      ctx.beginPath();
      ctx.roundRect(bx - 14, -20, 28, 44, [8, 8, 14, 14]);
      ctx.fillStyle = `rgba(130, 160, 200, ${0.4 * contrastFactor})`;
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = `rgba(230, 240, 255, ${0.8 * contrastFactor})`;
      ctx.stroke();

      // Trabecular interior
      ctx.beginPath();
      ctx.roundRect(bx - 10, -16, 20, 36, [4, 4, 8, 8]);
      ctx.fillStyle = `rgba(50, 75, 110, ${0.5 * contrastFactor})`;
      ctx.fill();
    });

    // Nerve canals in coronal cross section
    if (layers.nerve) {
      [-42, 42].forEach(bx => {
        ctx.beginPath();
        ctx.arc(bx, 8, 4.5, 0, Math.PI * 2);
        ctx.fillStyle = "#FF9900";
        ctx.shadowColor = "#FF8800";
        ctx.shadowBlur = 6;
        ctx.fill();
        ctx.shadowBlur = 0;
      });
    }

    // Implant on Left body (#36)
    if (layers.imp) {
      const impW = implantSpecs.diameter * scale;
      const impH = implantSpecs.length * scale;
      const rad = (implantSpecs.angle * Math.PI) / 180;

      ctx.save();
      ctx.translate(-42, -20);
      ctx.rotate(rad);

      ctx.beginPath();
      ctx.roundRect(-impW / 2, 0, impW, impH, [2, 2, 6, 6]);
      ctx.fillStyle = "#4B4FBF";
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = "#FFFFFF";
      ctx.stroke();

      if (layers.safety) {
        ctx.beginPath();
        ctx.roundRect(-impW / 2 - 2 * scale, 0, impW + 4 * scale, impH + 2 * scale, [4, 4, 8, 8]);
        ctx.strokeStyle = "rgba(31, 167, 155, 0.75)";
        ctx.setLineDash([3, 3]);
        ctx.stroke();
        ctx.setLineDash([]);
      }
      ctx.restore();
    }

    ctx.restore();

    // Crosshairs
    ctx.strokeStyle = "rgba(31, 167, 155, 0.5)";
    ctx.lineWidth = 1;
    const zPos = cy - (axialZ * scale);
    ctx.beginPath();
    ctx.moveTo(0, zPos);
    ctx.lineTo(w, zPos);
    ctx.stroke();

    const xPos = cx + (sagittalX * scale * 0.8);
    ctx.beginPath();
    ctx.moveTo(xPos, 0);
    ctx.lineTo(xPos, h);
    ctx.stroke();

    renderCaliperOnCanvas(ctx, caliperPoints);
  }, [axialZ, coronalY, sagittalX, implantSpecs, layers, contrastFactor, caliperPoints]);

  // Redraw Sagittal / Transverse Cross-Section (Bucco-Lingual View at #36)
  useEffect(() => {
    const canvas = sagittalCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const w = canvas.width;
    const h = canvas.height;

    ctx.fillStyle = "#070D18";
    ctx.fillRect(0, 0, w, h);

    const cx = w / 2;
    const cy = h / 2 - 10;
    const scale = 3.2; // High magnification for precision measurement

    ctx.save();
    ctx.translate(cx, cy);

    // Anatomical Cross-Section of Mandibular Ridge (Bucco-Lingual Profile)
    // Left side = Buccal plate, Right side = Lingual plate
    ctx.beginPath();
    ctx.moveTo(-16 * scale * 0.5, -14 * scale); // Buccal crest
    ctx.bezierCurveTo(
      -22 * scale * 0.5, -2 * scale,
      -20 * scale * 0.5, 12 * scale,
      -10 * scale * 0.5, 20 * scale // Inferior border
    );
    ctx.lineTo(8 * scale * 0.5, 20 * scale);
    ctx.bezierCurveTo(
      18 * scale * 0.5, 12 * scale,
      16 * scale * 0.5, -2 * scale,
      12 * scale * 0.5, -14 * scale // Lingual crest
    );
    ctx.closePath();

    // Bone spongiosa
    ctx.fillStyle = `rgba(90, 125, 170, ${0.45 * contrastFactor})`;
    ctx.fill();
    // Dense cortical plate border
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = `rgba(225, 238, 255, ${0.85 * contrastFactor})`;
    ctx.stroke();

    // Alveolar crest width indicator (Bucco-Lingual bone width = ~8.2 mm)
    ctx.strokeStyle = "rgba(180, 205, 235, 0.6)";
    ctx.lineWidth = 1;
    ctx.setLineDash([2, 2]);
    ctx.beginPath();
    ctx.moveTo(-16 * scale * 0.5, -14 * scale);
    ctx.lineTo(12 * scale * 0.5, -14 * scale);
    ctx.stroke();
    ctx.setLineDash([]);

    // Inferior Alveolar Nerve Canal (Mandibular Canal oval cross-section)
    const nerveX = -2 * scale;
    const nerveY = 7.5 * scale; // ~14mm below crest
    if (layers.nerve) {
      ctx.beginPath();
      ctx.ellipse(nerveX, nerveY, 3.8 * scale * 0.5, 4.2 * scale * 0.5, 0, 0, Math.PI * 2);
      ctx.fillStyle = "#FF9900";
      ctx.shadowColor = "#FF8800";
      ctx.shadowBlur = 8;
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = "#FFE299";
      ctx.stroke();

      // Label: IAN Canal
      ctx.fillStyle = "#FFB240";
      ctx.font = "10px sans-serif";
      ctx.fillText("IAN Canal", nerveX + 8, nerveY + 3);
    }

    // Implant Assembly on Cross-Section
    if (layers.imp) {
      const impW = implantSpecs.diameter * scale;
      const impH = implantSpecs.length * scale;
      const rad = (implantSpecs.angle * Math.PI) / 180;

      ctx.save();
      ctx.translate(0, -14 * scale); // seated at crest
      ctx.rotate(rad);

      // 2.0 mm Safety Zone Cylinder
      if (layers.safety) {
        ctx.beginPath();
        ctx.roundRect(-impW / 2 - 2 * scale, 0, impW + 4 * scale, impH + 2 * scale, [4, 4, 8, 8]);
        ctx.strokeStyle = "rgba(31, 167, 155, 0.8)";
        ctx.fillStyle = "rgba(31, 167, 155, 0.15)";
        ctx.fill();
        ctx.setLineDash([3, 3]);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // Implant Body
      ctx.beginPath();
      ctx.roundRect(-impW / 2, 0, impW, impH, [2, 2, 6, 6]);
      ctx.fillStyle = "#4B4FBF";
      ctx.fill();
      ctx.lineWidth = 1.8;
      ctx.strokeStyle = "#FFFFFF";
      ctx.stroke();

      // Implant Threads
      const threads = Math.floor(implantSpecs.length / 1.4);
      ctx.strokeStyle = "rgba(255, 255, 255, 0.4)";
      ctx.lineWidth = 1;
      for (let i = 1; i < threads; i++) {
        const ty = (i / threads) * impH;
        ctx.beginPath();
        ctx.moveTo(-impW / 2, ty);
        ctx.lineTo(impW / 2, ty);
        ctx.stroke();
      }

      // Apex point
      const apexX = 0;
      const apexY = impH;

      ctx.restore();

      // Distance line from Implant Apex to Nerve Canal
      if (layers.nerve) {
        const implantApexX = Math.sin(rad) * impH;
        const implantApexY = -14 * scale + Math.cos(rad) * impH;
        const dx = (nerveX - implantApexX) / scale;
        const dy = (nerveY - implantApexY) / scale;
        const distMm = Math.sqrt(dx * dx + dy * dy);

        ctx.beginPath();
        ctx.moveTo(implantApexX, implantApexY);
        ctx.lineTo(nerveX, nerveY);
        ctx.strokeStyle = distMm >= 2.0 ? "#1FA79B" : distMm >= 1.0 ? "#E8A317" : "#D64545";
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 3]);
        ctx.stroke();
        ctx.setLineDash([]);

        // Clearance Badge
        ctx.fillStyle = distMm >= 2.0 ? "#1FA79B" : distMm >= 1.0 ? "#E8A317" : "#D64545";
        ctx.font = "bold 11px sans-serif";
        const midX = (implantApexX + nerveX) / 2;
        const midY = (implantApexY + nerveY) / 2;
        ctx.fillText(`${distMm.toFixed(1)} mm`, midX + 8, midY);
      }
    }

    ctx.restore();

    // Crosshairs
    ctx.strokeStyle = "rgba(31, 167, 155, 0.5)";
    ctx.lineWidth = 1;
    const zLine = cy - (axialZ * scale);
    ctx.beginPath();
    ctx.moveTo(0, zLine);
    ctx.lineTo(w, zLine);
    ctx.stroke();

    renderCaliperOnCanvas(ctx, caliperPoints);
  }, [axialZ, coronalY, sagittalX, implantSpecs, layers, contrastFactor, caliperPoints]);

  function renderCaliperOnCanvas(ctx, pts) {
    if (!pts || pts.length === 0) return;
    ctx.fillStyle = "#00FFCC";
    ctx.strokeStyle = "#00FFCC";
    ctx.lineWidth = 2;

    pts.forEach(p => {
      ctx.beginPath();
      ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
      ctx.fill();
    });

    if (pts.length === 2) {
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      ctx.lineTo(pts[1].x, pts[1].y);
      ctx.stroke();

      // Distance calculation (2.8 px/mm approx)
      const dx = (pts[1].x - pts[0].x) / 2.8;
      const dy = (pts[1].y - pts[0].y) / 2.8;
      const d = Math.sqrt(dx * dx + dy * dy);
      ctx.font = "bold 11px sans-serif";
      ctx.fillText(`${d.toFixed(1)} mm`, (pts[0].x + pts[1].x) / 2 + 6, (pts[0].y + pts[1].y) / 2 - 6);
    }
  }

  // Mouse move on canvas for HU Probe
  const handleMouseMove = (sliceName, e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // Estimate realistic Hounsfield Unit based on distance from center
    const dx = x - rect.width / 2;
    const dy = y - rect.height / 2;
    const dist = Math.sqrt(dx * dx + dy * dy);

    let hu = 0;
    let type = "Air / Soft Tissue";

    if (dist < 35) {
      hu = Math.floor(750 + Math.random() * 150);
      type = "Trabecular Bone (D3)";
    } else if (dist < 65) {
      hu = Math.floor(1150 + Math.random() * 180);
      type = "Dense Cortical Bone (D2)";
    } else if (dist < 85) {
      hu = Math.floor(1380 + Math.random() * 220);
      type = "Cortical Crest (D1)";
    } else {
      hu = Math.floor(-40 + Math.random() * 80);
      type = "Soft Tissue / Space";
    }

    setHuProbe({ sliceName, x: Math.round(x), y: Math.round(y), hu, type });
  };

  const handleCanvasClick = (e) => {
    if (!caliperActive) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    if (caliperPoints.length >= 2) {
      setCaliperPoints([{ x, y }]);
      setMeasuredDistance(null);
    } else {
      const nextPts = [...caliperPoints, { x, y }];
      setCaliperPoints(nextPts);
      if (nextPts.length === 2) {
        const dx = (nextPts[1].x - nextPts[0].x) / 2.8;
        const dy = (nextPts[1].y - nextPts[0].y) / 2.8;
        const dist = Math.sqrt(dx * dx + dy * dy);
        setMeasuredDistance(dist.toFixed(1));
        if (onMeasureDistance) onMeasureDistance(dist.toFixed(1));
      }
    }
  };

  return (
    <div className="mpr-suite" style={{ display: "grid", gap: 10 }}>
      {/* Top MPR Toolbar: Caliper, HU Probe status */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", background: "#0B1B3A", padding: "8px 12px", borderRadius: 8, color: "#fff", fontSize: 12 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <button
            onClick={() => {
              setCaliperActive(!caliperActive);
              if (caliperActive) setCaliperPoints([]);
            }}
            style={{
              background: caliperActive ? "var(--teal)" : "#132D58",
              color: "#fff",
              border: 0,
              borderRadius: 6,
              padding: "4px 10px",
              cursor: "pointer",
              fontWeight: 600,
              display: "flex",
              alignItems: "center",
              gap: 5
            }}
          >
            📏 {caliperActive ? "Caliper Active (Click 2 points)" : "Measure Distance"}
          </button>

          {measuredDistance && (
            <span style={{ color: "#00FFCC", fontWeight: 700 }}>
              Measurement: {measuredDistance} mm
            </span>
          )}
        </div>

        {/* HU Inspector readout */}
        {huProbe && (
          <div style={{ color: "#8FB7E8", fontSize: 11 }}>
            Probe: <b style={{ color: "#fff" }}>{huProbe.hu} HU</b> ({huProbe.type})
          </div>
        )}
      </div>

      {/* 3 Synchronized Slice Viewports */}
      <div className="grid g3" style={{ gap: 10 }}>
        {/* 1. Axial Slice */}
        <div className="mpr-card" style={{ background: "#070E1A", borderRadius: 10, border: "1px solid #1F3358", padding: 8 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6, color: "#A8C0E2", fontSize: 11, fontWeight: 600 }}>
            <span style={{ color: "var(--teal)" }}>AXIAL (Horizontal)</span>
            <span>Z: {axialZ} mm</span>
          </div>
          <canvas
            ref={axialCanvasRef}
            width={240}
            height={200}
            style={{ width: "100%", height: 180, display: "block", borderRadius: 6, cursor: caliperActive ? "crosshair" : "default" }}
            onMouseMove={e => handleMouseMove("Axial", e)}
            onMouseLeave={() => setHuProbe(null)}
            onClick={handleCanvasClick}
          />
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 6 }}>
            <span style={{ fontSize: 10, color: "#5A6B8C" }}>Crest</span>
            <input
              type="range"
              min={-18}
              max={2}
              step={1}
              value={axialZ}
              onChange={e => setAxialZ(+e.target.value)}
              style={{ flex: 1 }}
            />
            <span style={{ fontSize: 10, color: "#5A6B8C" }}>Apex</span>
          </div>
        </div>

        {/* 2. Coronal Slice */}
        <div className="mpr-card" style={{ background: "#070E1A", borderRadius: 10, border: "1px solid #1F3358", padding: 8 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6, color: "#A8C0E2", fontSize: 11, fontWeight: 600 }}>
            <span style={{ color: "var(--teal)" }}>CORONAL (Frontal)</span>
            <span>Y: {coronalY} mm</span>
          </div>
          <canvas
            ref={coronalCanvasRef}
            width={240}
            height={200}
            style={{ width: "100%", height: 180, display: "block", borderRadius: 6, cursor: caliperActive ? "crosshair" : "default" }}
            onMouseMove={e => handleMouseMove("Coronal", e)}
            onMouseLeave={() => setHuProbe(null)}
            onClick={handleCanvasClick}
          />
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 6 }}>
            <span style={{ fontSize: 10, color: "#5A6B8C" }}>Ant</span>
            <input
              type="range"
              min={-5}
              max={25}
              step={1}
              value={coronalY}
              onChange={e => setCoronalY(+e.target.value)}
              style={{ flex: 1 }}
            />
            <span style={{ fontSize: 10, color: "#5A6B8C" }}>Post</span>
          </div>
        </div>

        {/* 3. Sagittal / Transverse Cross-Section */}
        <div className="mpr-card" style={{ background: "#070E1A", borderRadius: 10, border: "1px solid #1F3358", padding: 8 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6, color: "#A8C0E2", fontSize: 11, fontWeight: 600 }}>
            <span style={{ color: "#E8A317" }}>CROSS-SECTION (#36)</span>
            <span>X: {sagittalX} mm</span>
          </div>
          <canvas
            ref={sagittalCanvasRef}
            width={240}
            height={200}
            style={{ width: "100%", height: 180, display: "block", borderRadius: 6, cursor: caliperActive ? "crosshair" : "default" }}
            onMouseMove={e => handleMouseMove("CrossSection", e)}
            onMouseLeave={() => setHuProbe(null)}
            onClick={handleCanvasClick}
          />
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 6 }}>
            <span style={{ fontSize: 10, color: "#5A6B8C" }}>Buccal</span>
            <input
              type="range"
              min={-30}
              max={-10}
              step={1}
              value={sagittalX}
              onChange={e => setSagittalX(+e.target.value)}
              style={{ flex: 1 }}
            />
            <span style={{ fontSize: 10, color: "#5A6B8C" }}>Lingual</span>
          </div>
        </div>
      </div>
    </div>
  );
}
