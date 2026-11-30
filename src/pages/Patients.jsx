import { useState } from "react";
import { Field } from "../ui.jsx";
const EMPTY = { name:"", age:"", g:"F", phone:"", cc:"", emerg:"" };
export default function Patients({ pts, setPts, sel, setSel, go, toast }) {
  const [f, setF] = useState(EMPTY);
  const dup = f.phone.length >= 10 && pts.find(p => p.phone === f.phone);
  const set = k => e => setF({ ...f, [k]: e.target.value });
  const add = () => {
    if (!f.name || f.phone.length < 10) return toast("Enter a name and a 10-digit phone number");
    if (dup) { setSel(dup.id); return toast("Visit linked to " + dup.name + "’s existing record"); }
    const p = { ...f, id: "DN-" + (1045 + pts.length - 4), st: "Waiting" };
    setPts([...pts, p]); setSel(p.id); toast("Registered " + p.name + " as " + p.id); setF(EMPTY);
  };
  const mv = (id, st) => setPts(pts.map(p => p.id === id ? { ...p, st } : p));
  return (
    <div className="grid g2">
      <div className="card"><h2>Register patient</h2>
        <p className="note">Returning patients are matched by phone and linked to the existing record.</p>
        <div className="f" style={{marginTop:10}}>
          <Field l="Full name"><input value={f.name} onChange={set("name")}/></Field>
          <Field l="Phone"><input inputMode="numeric" value={f.phone} onChange={set("phone")}/></Field>
          <Field l="Age"><input value={f.age} onChange={set("age")}/></Field>
          <Field l="Gender"><select value={f.g} onChange={set("g")}><option>F</option><option>M</option><option>Other</option></select></Field>
          <Field l="Emergency contact"><input value={f.emerg} onChange={set("emerg")}/></Field>
          <Field l="Main concern"><input value={f.cc} onChange={set("cc")}/></Field>
        </div>
        {dup && <div className="warn">Existing record found: <b>{dup.name}</b> ({dup.id}). Registering will link this visit instead of creating a duplicate.</div>}
        <div style={{marginTop:12}}><button className="btn" onClick={add}>{dup ? "Link to existing record" : "Register patient"}</button></div>
      </div>
      <div className="card"><h2>Today’s queue</h2>
        {pts.map((p,i) => (
          <div key={p.id} style={{padding:"10px 0",borderBottom:"1px solid var(--bd)",display:"flex",justifyContent:"space-between",gap:8,alignItems:"center"}}>
            <div><b>{i+1}. {p.name}</b><div className="note">{p.age} {p.g} · {p.cc}</div></div>
            <div style={{display:"flex",gap:6,flexWrap:"wrap"}}>
              <button className={"btn sm "+(sel===p.id?"tl":"alt")} onClick={() => { setSel(p.id); go("case"); }}>{sel===p.id ? "Selected" : "Open case"}</button>
              <select style={{width:"auto"}} value={p.st} onChange={e => mv(p.id, e.target.value)} aria-label="Status"><option>Waiting</option><option>In consultation</option><option>Done</option></select>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
