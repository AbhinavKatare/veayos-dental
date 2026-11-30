import { useState } from "react";
import { Field } from "../ui.jsx";
import { UPPER, LOWER, COND } from "../data.js";
export default function Chart({ teeth, setTeeth, notes, setNotes, toast, sel, pts }) {
  const p = pts.find(x => x.id === sel) || pts[0];
  const [t, setT] = useState(46); const [kid, setKid] = useState(false); const [priv, setPriv] = useState("Patient anxious about injections. Prefers morning slots.");
  const [v, setV] = useState({ bp:"122/80", pulse:"76", cc:p.cc, hx:"No known medical conditions. Allergy: penicillin.", dx:"" });
  const set = k => e => setV({ ...v, [k]: e.target.value });
  const row = arr => <div className="odo">{(kid ? arr.slice(3,13) : arr).map(n => <button key={n} className={"th"+(t===n?" on":"")} style={{borderColor:COND[teeth[n]||"healthy"][1],background:teeth[n]&&teeth[n]!=="healthy"?COND[teeth[n]][1]+"22":undefined}} onClick={() => setT(n)} aria-label={"Tooth "+n}>{n}</button>)}</div>;
  return (
    <div className="grid g2">
      <div className="grid">
        <div className="card"><div style={{display:"flex",justifyContent:"space-between",flexWrap:"wrap",gap:8}}><div><h2>{p.name}</h2><span className="note">{p.id} · {p.age} {p.g} · Allergy: penicillin</span></div>
          <button className="btn alt" onClick={() => setKid(!kid)}>{kid ? "Show adult chart" : "Show paediatric chart"}</button></div>
          <div style={{marginTop:14}}>{row(UPPER)}{row(LOWER)}</div>
          <div className="leg">{Object.entries(COND).map(([k,[n,c]]) => <span key={k}><i style={{background:c}}/>{n}</span>)}</div></div>
        <div className="card"><h2>Tooth {t}</h2><div style={{display:"flex",gap:6,flexWrap:"wrap",margin:"10px 0"}}>
          {Object.entries(COND).map(([k,[n]]) => <button key={k} className={"btn sm "+((teeth[t]||"healthy")===k?"":"alt")} onClick={() => setTeeth({ ...teeth, [t]: k })}>{n}</button>)}</div>
          <Field l={"Notes for tooth "+t}><textarea rows="2" value={notes[t] || ""} onChange={e => setNotes({ ...notes, [t]: e.target.value })}/></Field></div>
      </div>
      <div className="grid">
        <div className="card"><h2>Consultation notes</h2><div className="f" style={{marginTop:10}}>
          <Field l="Presenting complaint" w><input value={v.cc} onChange={set("cc")}/></Field>
          <Field l="Medical, surgical history and allergies" w><textarea rows="2" value={v.hx} onChange={set("hx")}/></Field>
          <Field l="BP"><input value={v.bp} onChange={set("bp")}/></Field><Field l="Pulse"><input value={v.pulse} onChange={set("pulse")}/></Field>
          <Field l="Diagnosis" w><input value={v.dx} onChange={set("dx")} placeholder="e.g. Irreversible pulpitis, 46"/></Field></div>
          <div style={{marginTop:12}}><button className="btn" onClick={() => toast("Notes saved")}>Save notes</button></div></div>
        <div className="card" style={{borderColor:"var(--wn)"}}><div style={{display:"flex",justifyContent:"space-between"}}><h2>Private notes vault</h2><span className="tag w">Encrypted · never printed</span></div>
          <textarea rows="3" style={{marginTop:10}} value={priv} onChange={e => setPriv(e.target.value)} aria-label="Private notes"/></div>
      </div>
    </div>
  );
}
