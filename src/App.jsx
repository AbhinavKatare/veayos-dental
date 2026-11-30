import { useState, useEffect } from "react";
import { Logo } from "./ui.jsx";
import { NAV, SEED } from "./data.js";
import Dashboard from "./pages/Dashboard.jsx";
import Patients from "./pages/Patients.jsx";
import Chart from "./pages/Chart.jsx";
import Imaging from "./pages/Imaging.jsx";
import Rx from "./pages/Rx.jsx";

const PAGES = { dashboard: Dashboard, patients: Patients, chart: Chart, imaging: Imaging, rx: Rx };
const go = x => { location.hash = x; };

export default function App() {
  const [r, setR] = useState(location.hash.slice(1) || "dashboard");
  const [pts, setPts] = useState(SEED);
  const [sel, setSel] = useState("DN-2052");
  const [msg, setMsg] = useState("");
  const [teeth, setTeeth] = useState({ 46: "caries", 36: "rct", 26: "restored", 18: "missing", 21: "implant" });
  const [notes, setNotes] = useState({ 46: "Deep occlusal caries, sensitive to cold." });

  useEffect(() => {
    const f = () => setR(location.hash.slice(1) || "dashboard");
    const k = e => { if ((e.ctrlKey || e.metaKey) && e.key === "k") { e.preventDefault(); document.getElementById("gs")?.focus(); } };
    addEventListener("hashchange", f); addEventListener("keydown", k);
    return () => { removeEventListener("hashchange", f); removeEventListener("keydown", k); };
  }, []);

  const toast = m => { setMsg(m); setTimeout(() => setMsg(""), 2600); };
  const toggleTheme = () => {
    const el = document.documentElement, dark = el.dataset.theme === "dark" || (!el.dataset.theme && matchMedia("(prefers-color-scheme:dark)").matches);
    el.dataset.theme = dark ? "light" : "dark";
  };
  const search = e => {
    if (e.key !== "Enter") return;
    const q = e.target.value.toLowerCase();
    const m = NAV.find(n => n[2].toLowerCase().includes(q) || (q.includes("cbct") && n[0] === "imaging") || (q.includes("tooth") && n[0] === "chart") || (q.includes("rx") && n[0] === "rx"));
    m ? go(m[0]) : toast("No matching module");
  };
  const cur = NAV.find(n => n[0] === r) || NAV[0];
  const Page = PAGES[cur[0]];
  const P = { pts, setPts, sel, setSel, go, toast, teeth, setTeeth, notes, setNotes };

  return (
    <div className="app">
      <nav className="side" aria-label="Main">
        <div className="brand"><Logo/><div><b>VEAYOS</b><small>Dental ClinicalOS</small></div></div>
        {NAV.map(n => <a key={n[0]} href={"#" + n[0]} className={"nav" + (cur[0] === n[0] ? " on" : "")}><i>{n[1]}</i>{n[2]}</a>)}
        <div className="who">Dr. S. Rao · Dentist<br/>Smarter care. Better outcomes.</div>
      </nav>
      <main className="main">
        <div className="pill noprint"><Logo/><span><b>Dental ClinicalOS:</b> 3D imaging • Faster prescriptions • Patients who stay yours</span></div>
        <div className="search noprint"><span aria-hidden="true">⌕</span>
          <input id="gs" aria-label="Search modules" placeholder="Search modules: tooth chart, 3D imaging, prescription" onKeyDown={search}/><kbd>Ctrl+K</kbd></div>
        <div className="chips noprint">Quick explore: {[["Tooth chart","chart"],["3D imaging","imaging"],["Prescription","rx"],["Patients and queue","patients"]].map(c => <button key={c[1]} className="chip" onClick={() => go(c[1])}>{c[0]}</button>)}</div>
        <div className="top"><div><h1>{cur[2]}</h1><p>Doctor view · Smile Dental Clinic</p></div><button className="btn alt" onClick={toggleTheme}>Light or dark</button></div>
        <Page {...P}/>
        <p className="note noprint" style={{marginTop:20}}>The software supports documentation and administration. Clinical assessment and treatment decisions remain with qualified, registered dental practitioners. Sample data only.</p>
      </main>
      {msg && <div className="toast" role="status">{msg}</div>}
    </div>
  );
}
