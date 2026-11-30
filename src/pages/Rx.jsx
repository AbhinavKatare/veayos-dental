import { useState } from "react";
import { Field, Logo } from "../ui.jsx";
import { MEDS, MACROS, TXT, TKEY } from "../data.js";
export default function Rx({ sel, pts, toast }) {
  const p = pts.find(x => x.id === sel) || pts[0];
  const [it, setIt] = useState([]); const [brand, setBrand] = useState(false); const [lang, setLang] = useState("en");
  const [egfr, setEgfr] = useState(85); const [preg, setPreg] = useState(false); const [warf, setWarf] = useState(false); const [ack, setAck] = useState({}); const [dict, setDict] = useState("");
  const keys = it.map(i => i[0]), al = [];
  if (keys.includes("amox") || keys.includes("cef")) al.push(["allergy","hi","Recorded allergy: penicillin. Amoxicillin or cephalosporins may cross-react."]);
  if (keys.includes("ibu") && egfr < 60) al.push(["egfr","md","eGFR "+egfr+": NSAIDs may harm kidney function. Consider paracetamol."]);
  if (keys.includes("ibu") && preg) al.push(["preg","hi","Pregnancy: avoid ibuprofen. Choose a safer analgesic."]);
  if (keys.includes("metro") && warf) al.push(["warf","hi","Interaction: metronidazole increases warfarin effect and bleeding risk."]);
  const open = al.filter(a => !ack[a[0]]).length;
  const voice = () => { const R = window.SpeechRecognition || window.webkitSpeechRecognition; if (!R) return toast("Voice dictation isn’t supported in this browser"); const r = new R(); r.onresult = e => { const s = e.results[0][0].transcript.toLowerCase(); setDict(s); const m = Object.keys(MACROS).find(k => s.includes(k.toLowerCase().split(" ")[0])); if (m) setIt(MACROS[m]); }; r.start(); };
  const T = TXT[lang], name = k => brand ? MEDS[k].b : MEDS[k].g;
  const chk = (v, f, l) => <label style={{display:"flex",gap:6}}><input type="checkbox" style={{width:"auto"}} checked={v} onChange={f}/>{l}</label>;
  return (
    <div className="grid g2">
      <div className="grid noprint" style={{alignContent:"start"}}>
        <div className="card"><h2>Prescription builder</h2><p className="note">Pick a smart template or dictate. It fills the whole prescription in one click.</p>
          <div style={{display:"flex",gap:6,flexWrap:"wrap",margin:"10px 0"}}>{Object.keys(MACROS).map(m => <button key={m} className="btn sm" onClick={() => { setIt(MACROS[m]); setAck({}); }}>{m}</button>)}<button className="btn sm alt" onClick={voice}>Dictate</button><button className="btn sm alt" onClick={() => setBrand(!brand)}>{brand ? "Show generic" : "Show brand"}</button></div>
          {dict && <p className="note">Heard: “{dict}”</p>}
          {it.map((r,i) => <div key={i} className="par" style={{marginTop:8}}><b>{name(r[0])}</b><div className="note">{r[1]} · {r[2]} · {r[3]}</div><button className="btn sm alt" style={{marginTop:6}} onClick={() => setIt(it.filter((_,j) => j!==i))}>Remove</button></div>)}
          {!it.length && <p className="note">No medicines yet. Choose a template above.</p>}</div>
        <div className="card"><h2>Drug safety</h2><div className="f" style={{marginTop:10}}><Field l="eGFR (mL/min)"><input type="number" value={egfr} onChange={e => setEgfr(+e.target.value)}/></Field>
          <Field l="Patient status">{chk(preg, () => setPreg(!preg), "Pregnant")}{chk(warf, () => setWarf(!warf), "Takes warfarin")}</Field></div>
          <p className="note" style={{marginTop:8}}>Recorded allergy: penicillin</p>
          {al.map(a => <div key={a[0]} className={"sev "+a[1]}>{a[2]}<div style={{marginTop:6}}>{chk(!!ack[a[0]], () => setAck({ ...ack, [a[0]]: !ack[a[0]] }), "Dentist reviewed")}</div></div>)}
          {!al.length && <p className="note" style={{marginTop:8}}>No alerts for the current prescription.</p>}</div>
      </div>
      <div><div className="rx"><div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}><div style={{display:"flex",gap:8,alignItems:"center"}}><Logo/><b style={{fontFamily:"Poppins"}}>Smile Dental Clinic</b></div><span style={{fontSize:12}}>{new Date().toLocaleDateString("en-IN")}</span></div><hr/>
        <p><b>{p.name}</b> · {p.age} {p.g} · {p.id}</p><p style={{fontSize:12,fontWeight:600}}>{T.h}</p>
        <table style={{color:"#0B2A6F"}}><tbody>{it.map((r,i) => <tr key={i}><td>{name(r[0])}</td><td>{r[1]}</td><td>{T[TKEY[r[2]]]}</td><td>{r[3]}</td></tr>)}</tbody></table>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"end",marginTop:14,fontSize:12}}><div style={{width:56,height:56,border:"2px dashed #0E9F8E",display:"grid",placeItems:"center",fontSize:10}}>Clinic QR</div><span>Digital signature and seal</span></div></div>
        <div className="noprint" style={{display:"flex",gap:8,marginTop:12,flexWrap:"wrap"}}>{[["en","English"],["hi","हिन्दी"],["mr","मराठी"]].map(([k,n]) => <button key={k} className={"btn sm "+(lang===k?"":"alt")} onClick={() => setLang(k)}>{n}</button>)}
          <button className="btn" disabled={!it.length || open > 0} style={{opacity:!it.length||open?.5:1}} onClick={() => window.print()}>{open ? open+" alert(s) to review" : "Print"}</button>
          <button className="btn alt" disabled={open > 0} onClick={() => toast("Shared on WhatsApp after consent check")}>WhatsApp</button></div></div>
    </div>
  );
}
