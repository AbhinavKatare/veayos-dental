const ROWS = [["Prescription writing","15 seconds with voice and smart templates","3–5 minutes of typing and rigid dropdowns"],["3D CBCT PACS","Built in: tooth, nerve canal, implant simulation","Excluded; separate PACS can cost ₹1.5L–₹4L a year"],["Dental AI","Dedicated 3D, nerve and surgery AI for decision support","None, or generic text macros"],["Patient ownership","Your own clinic QR and page, no competing dentists","Marketplace profiles list competing doctors"],["Offline continuity","Offline-first; OPD continues and syncs on reconnect","Browser freezes during internet drops"]];
export default function Dashboard({ pts }) {
  return (
    <div className="grid">
      <div className="grid g4">{[["Patients today",pts.length],["Waiting",pts.filter(p=>p.st==="Waiting").length],["Follow-ups due",9],["Collected today","₹"+(26800).toLocaleString("en-IN")]].map(([a,b]) => <div className="card stat" key={a}><b>{b}</b><span>{a}</span></div>)}</div>
      <div className="grid g2">
        <div className="card"><h2>Live queue</h2><div className="scroll"><table><thead><tr><th>Token</th><th>Patient</th><th>Concern</th><th>Status</th></tr></thead><tbody>
          {pts.map((p,i) => <tr key={p.id}><td>{i+1}</td><td>{p.name}<div className="note">{p.id}</div></td><td>{p.cc}</td><td><span className={"tag "+(p.st==="Done"?"ok":p.st==="Waiting"?"w":"")}>{p.st}</span></td></tr>)}</tbody></table></div></div>
        <div className="card"><h2>Chair utilisation</h2>
          {[["Chair 1 · Dr. Rao",82],["Chair 2 · Dr. Iyer",64],["Surgery · Dr. Shah",45]].map(([n,v]) => <div key={n} style={{marginTop:10}}><div style={{display:"flex",justifyContent:"space-between"}}><span>{n}</span><b>{v}%</b></div><div className="bar"><i style={{width:v+"%",background:"var(--teal)"}}/></div></div>)}
          <p className="note" style={{marginTop:12}}>Reports support clinic operations and record review. They don’t establish treatment effectiveness.</p></div>
      </div>
      <div className="card"><h2>Why dental clinics switch</h2><div className="scroll"><div className="cmp" style={{marginTop:10,minWidth:560}}>
        <div className="h"/><div className="h">VEAYOS Dental ClinicalOS</div><div className="h">Legacy EHRs and portals</div>
        {ROWS.map(r => [<div key={r[0]+"a"}><b>{r[0]}</b></div>,<div key={r[0]+"b"} className="v">{r[1]}</div>,<div key={r[0]+"c"}>{r[2]}</div>])}</div></div></div>
    </div>
  );
}
