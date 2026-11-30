export const SEED = [
  {id:"DN-2051",name:"Pooja Kulkarni",age:29,g:"F",phone:"9822044120",cc:"Tooth pain, lower right",st:"Waiting"},
  {id:"DN-2052",name:"Imran Sheikh",age:41,g:"M",phone:"9765012233",cc:"Implant planning, lower left",st:"In consultation"},
  {id:"DN-2053",name:"Aarav Mehta",age:9,g:"M",phone:"9890077654",cc:"Routine check, cavity",st:"Waiting"},
  {id:"DN-2044",name:"Latha Nair",age:55,g:"F",phone:"9403011876",cc:"Crown fitting, follow-up",st:"Done"},
];
export const NAV = [["dashboard","▦","Dashboard"],["patients","☺","Patients and queue"],["chart","✎","Chair-side notes"],["imaging","◫","3D imaging"],["rx","℞","Prescription"]];
export const UPPER = [18,17,16,15,14,13,12,11,21,22,23,24,25,26,27,28];
export const LOWER = [48,47,46,45,44,43,42,41,31,32,33,34,35,36,37,38];
export const COND = {healthy:["Healthy","var(--bd)"],caries:["Caries","#D64545"],missing:["Missing","#8A97B1"],restored:["Restored","#1565C0"],rct:["Root canal","#E8A317"],implant:["Implant","#4B4FBF"],mobile:["Mobility","#0E9F8E"]};
export const MEDS = {
  amox:{g:"Amoxicillin 500 mg",b:"Mox 500"}, metro:{g:"Metronidazole 400 mg",b:"Flagyl 400"},
  ibu:{g:"Ibuprofen 400 mg",b:"Brufen 400"}, para:{g:"Paracetamol 650 mg",b:"Dolo 650"},
  chx:{g:"Chlorhexidine 0.2% rinse",b:"Hexidine"}, cef:{g:"Cefixime 200 mg",b:"Taxim-O"},
};
export const MACROS = {
  "Post-extraction":[["amox","1 tab, 3 times daily","After meals","5 days"],["ibu","1 tab, twice daily","After meals","3 days"],["chx","10 ml rinse, twice daily","After meals","7 days"]],
  "RCT pain":[["ibu","1 tab, twice daily","After meals","3 days"],["para","1 tab, up to 3 times daily","After meals","3 days"]],
  "Implant antibiotic cover":[["amox","1 tab, 3 times daily","After meals","5 days"],["metro","1 tab, 3 times daily","After meals","5 days"],["chx","10 ml rinse, twice daily","After meals","7 days"]],
};
export const TXT = {
  en:{a:"After meals",b:"Before meals",e:"Empty stomach",n:"At bedtime",h:"Prescription"},
  hi:{a:"खाने के बाद",b:"खाने से पहले",e:"खाली पेट",n:"सोते समय",h:"पर्चा"},
  mr:{a:"जेवणानंतर",b:"जेवणापूर्वी",e:"रिकाम्या पोटी",n:"झोपताना",h:"प्रिस्क्रिप्शन"},
};
export const TKEY = {"After meals":"a","Before meals":"b","Empty stomach":"e","At bedtime":"n"};
