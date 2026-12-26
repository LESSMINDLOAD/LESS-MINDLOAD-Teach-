import { useEffect, useMemo, useState } from 'react'
import { Plus, ShieldCheck, Trash2, ClipboardCopy, ScanText, Upload, LoaderCircle } from 'lucide-react'
import { createWorker } from 'tesseract.js'

type Course={id:string;name:string;subject:string;grade:string;year:string;students:number;room:string}
type Student={id:string;firstName:string;lastName:string;courseIds:string[]}
type GradeEntry={id:string;studentId:string;courseId:string;kind:'GLN'|'KLN';title:string;date:string;grade:number}
type Observation={id:string;studentId:string;courseId:string;date:string;rating:number}
type AssessmentData={students:Student[];grades:GradeEntry[];observations:Observation[];slNotes:Record<string,number>;weights:Record<string,{mitarbeit:number;gln:number;kln:number}>}
const KEY='less-mindload-assessment-private-v1'
const empty:AssessmentData={students:[],grades:[],observations:[],slNotes:{},weights:{}}
const uid=()=>Math.random().toString(36).slice(2)+Date.now().toString(36)
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
const average=(a:number[])=>a.length?a.reduce((x,y)=>x+y,0)/a.length:null
const fmt=(s:string)=>s?new Date(s+'T12:00:00').toLocaleDateString('de-DE'):'—'
export default function Assessment({courses,courseLabel}:{courses:Course[];courseLabel:(id:string)=>string}){
 const [state,setState]=useState<AssessmentData>(()=>{try{return {...empty,...JSON.parse(localStorage.getItem(KEY)||'{}')}}catch{return empty}})
 const [courseId,setCourseId]=useState('')
 const [firstName,setFirstName]=useState(''),[lastName,setLastName]=useState(''),[existingStudentId,setExistingStudentId]=useState('')
 const [ocrBusy,setOcrBusy]=useState(false),[ocrProgress,setOcrProgress]=useState(0),[ocrText,setOcrText]=useState(''),[ocrError,setOcrError]=useState(''),[ocrNames,setOcrNames]=useState<{firstName:string;lastName:string}[]>([])
 const [grade,setGrade]=useState({studentId:'',kind:'KLN' as 'GLN'|'KLN',title:'',date:today(),value:3})
 const [feedback,setFeedback]=useState<{studentId:string;text:string}|null>(null)
 useEffect(()=>{localStorage.setItem(KEY,JSON.stringify(state))},[state])
 const students=state.students.filter(s=>s.courseIds.includes(courseId))
 const key=(id:string)=>id+'::'+courseId
 const observations=(id:string)=>state.observations.filter(o=>o.studentId===id&&o.courseId===courseId)
 const grades=(id:string,kind:'GLN'|'KLN')=>state.grades.filter(g=>g.studentId===id&&g.courseId===courseId&&g.kind===kind)
 const mean=(id:string,kind:'GLN'|'KLN')=>average(grades(id,kind).map(g=>g.grade))
 const workMean=(id:string)=>average(observations(id).map(o=>o.rating))
 const weights=(id:string)=>state.weights[key(id)]||{mitarbeit:40,gln:30,kln:30}
 const calc=(id:string)=>{const w=weights(id),parts=[{v:workMean(id),w:w.mitarbeit},{v:mean(id,'GLN'),w:w.gln},{v:mean(id,'KLN'),w:w.kln}].filter(p=>p.v!==null&&p.w>0);const total=parts.reduce((a,p)=>a+p.w,0);return total?parts.reduce((a,p)=>a+(p.v as number)*p.w,0)/total:null}
 const addStudent=()=>{if(!firstName.trim()||!lastName.trim()||!courseId)return;setState(s=>({...s,students:[...s.students,{id:uid(),firstName:firstName.trim(),lastName:lastName.trim(),courseIds:[courseId]}]}));setFirstName('');setLastName('')}
 const parseOcrNames=(text:string)=>{
  const lines=text.split(/\r?\n/).map(x=>x.trim()).filter(Boolean)
  const header=lines.slice(0,5).join(' ').toLowerCase()
  const surnameFirst=/nachname\s+vorname/.test(header)
  const found:{firstName:string;lastName:string}[]=[]
  for(const raw of lines){
   let line=raw.replace(/^\s*(?:\d+[.)]?|[-•])\s*/,'').replace(/[|¦]/g,' ').replace(/\s{2,}/g,' ').trim()
   if(!line||line.length>90||/^(name|schüler|schueler|klasse|liste|nr\.?|gesamt)/i.test(line))continue
   line=line.replace(/\s+(?:(?:m|w|d)(?=\s|$)|geb\.?|datum|bemerkung).*$/i,'').trim()
   let parts=line.split(/\s+/).filter(Boolean)
   // Häufige OCR-Artefakte am Zeilenende (z. B. "SE" hinter einem Namen) entfernen.
   if(parts.length>=3&&/^[A-Z]{1,2}$/.test(parts[parts.length-1]))parts=parts.slice(0,-1)
   let firstName='',lastName=''
   if(line.includes(',')){
    const comma=line.split(',').map(x=>x.trim()).filter(Boolean)
    if(comma.length>=2){lastName=comma[0];firstName=comma.slice(1).join(' ')}
   }else if(parts.length>=2){
    if(surnameFirst){
     const compoundPrefixes=['von der','von dem','von den','van der','van den','van de','van het','de la','de los','zu der','zur']
     const prefix=compoundPrefixes.find(p=>parts.slice(0,p.split(' ').length).join(' ').toLowerCase()===p)
     const surnameLength=prefix?prefix.split(' ').length+1:1
     if(prefix&&parts.length>surnameLength){lastName=parts.slice(0,surnameLength).join(' ');firstName=parts.slice(surnameLength).join(' ')}
     else{lastName=parts[0];firstName=parts.slice(1).join(' ')}
    }else{firstName=parts[0];lastName=parts.slice(1).join(' ')}
   }
   if(firstName&&lastName&&/[A-Za-zÄÖÜäöüß]/.test(firstName)&&/[A-Za-zÄÖÜäöüß]/.test(lastName))found.push({firstName,lastName})
  }
  return found.filter((x,i,a)=>a.findIndex(y=>y.firstName.toLowerCase()===x.firstName.toLowerCase()&&y.lastName.toLowerCase()===x.lastName.toLowerCase())===i)
 }
 const runOcr=async(file:File)=>{setOcrBusy(true);setOcrProgress(0);setOcrError('');setOcrText('');setOcrNames([]);let worker:Awaited<ReturnType<typeof createWorker>>|undefined;try{worker=await createWorker('deu',1,{logger:m=>{if(m.status==='recognizing text')setOcrProgress(Math.round(m.progress*100))}});const result=await worker.recognize(file);setOcrText(result.data.text);setOcrNames(parseOcrNames(result.data.text));}catch(e){setOcrError(e instanceof Error?e.message:'Texterkennung fehlgeschlagen.');}finally{if(worker)await worker.terminate();setOcrBusy(false)}}
 const removeStudentFromCourse=(studentId:string)=>{
  setState(s=>({...s,
   students:s.students.map(st=>st.id===studentId?{...st,courseIds:st.courseIds.filter(id=>id!==courseId)}:st).filter(st=>st.id!==studentId||st.courseIds.some(id=>id!==courseId)),
   grades:s.grades.filter(g=>!(g.studentId===studentId&&g.courseId===courseId)),
   observations:s.observations.filter(o=>!(o.studentId===studentId&&o.courseId===courseId)),
   slNotes:Object.fromEntries(Object.entries(s.slNotes).filter(([k])=>k!==studentId+'::'+courseId)),
   weights:Object.fromEntries(Object.entries(s.weights).filter(([k])=>k!==studentId+'::'+courseId))
  }))
 }
 const importOcrNames=()=>{if(!courseId||!ocrNames.length)return;setState(s=>{const next=[...s.students];for(const n of ocrNames){const existing=next.find(st=>st.firstName.toLowerCase()===n.firstName.toLowerCase()&&st.lastName.toLowerCase()===n.lastName.toLowerCase());if(existing){if(!existing.courseIds.includes(courseId)){const index=next.findIndex(st=>st.id===existing.id);next[index]={...existing,courseIds:[...existing.courseIds,courseId]}}}else next.push({id:uid(),firstName:n.firstName,lastName:n.lastName,courseIds:[courseId]})}return {...s,students:next}});setOcrNames([]);setOcrText('')}
 const addGrade=()=>{if(!grade.studentId||!grade.title.trim()||!courseId)return;setState(s=>({...s,grades:[...s.grades,{id:uid(),studentId:grade.studentId,courseId,kind:grade.kind,title:grade.title,date:grade.date,grade:grade.value}]}));setGrade(g=>({...g,title:''}))}
 const setWeight=(id:string,name:'mitarbeit'|'gln'|'kln',value:number)=>setState(s=>({...s,weights:{...s.weights,[key(id)]:{...weights(id),[name]:value}}}))
 const startFeedback=(id:string)=>{const st=state.students.find(s=>s.id===id);if(!st)return;const m=workMean(id),g=mean(id,'GLN'),k=mean(id,'KLN');const lines=[m===null?'':'Mitarbeit: durchschnittlich '+m.toFixed(2)+'.',g===null?'':'GLN: durchschnittlich '+g.toFixed(2)+'.',k===null?'':'KLN: durchschnittlich '+k.toFixed(2)+'.'].filter(Boolean);setFeedback({studentId:id,text:lines.join(' ')+'\n\nStärken und nächste Entwicklungsschritte bitte individuell ergänzen.'})}
 const smileys=[['🤩','Sehr gut',1],['🙂','Gut',2],['😐','Befriedigend',3],['🙁','Ausreichend',4],['😟','Mangelhaft',5]] as const
 const [selectedDate,setSelectedDate]=useState(today())
 const addObservationForDate=(id:string,rating:number)=>setState(s=>({...s,observations:[...s.observations.filter(o=>!(o.studentId===id&&o.courseId===courseId&&o.date===selectedDate)),{id:uid(),studentId:id,courseId,date:selectedDate,rating}]}))
 const [showDetails,setShowDetails]=useState(false)
 const allGrades=useMemo(()=>state.grades.filter(g=>g.courseId===courseId).sort((a,b)=>b.date.localeCompare(a.date)),[state.grades,courseId])
 return <div className="assessment-module">
  <section className="panel assessment-private-banner"><ShieldCheck size={21}/><div><strong>Privater Leistungsbereich – von der KI getrennt</strong><p>Die Leistungsdaten werden unter einem eigenen lokalen Speicherbereich verwaltet. Sie werden nicht an den KI-Assistenten übergeben. Bis zur datenschutzrechtlichen Klärung bitte ausschließlich mit Testdaten arbeiten.</p></div></section>
  <section className="panel"><h2>Kurs auswählen</h2><p className="subtle">Eine Schülerliste kann mehreren Kursen zugeordnet werden. Die Zuordnung zu weiteren Kursen ergänzen wir im nächsten Ausbauschritt.</p><label className="field">Kurs / Lerngruppe<select value={courseId} onChange={e=>{setCourseId(e.target.value);setFeedback(null)}}><option value="">Kurs auswählen</option>{courses.map(c=><option key={c.id} value={c.id}>{courseLabel(c.id)}</option>)}</select></label>
   {courseId&&<div className="assessment-add"><h3>Schülerliste automatisch erfassen</h3><p className="assessment-note">Foto oder Scan einer Klassenliste hochladen. Die Texterkennung läuft lokal im Browser; das Bild wird nicht an unseren KI-Server übertragen. Bitte Namen und Zuordnung vor dem Import prüfen.</p><label className="ocr-upload"><Upload size={17}/><span>Foto / Scan auswählen</span><input type="file" accept="image/*" disabled={ocrBusy} onChange={e=>{const file=e.target.files?.[0];if(file)void runOcr(file);e.currentTarget.value=''}}/></label>{ocrBusy&&<div className="ocr-progress"><LoaderCircle size={16} className="spin"/> Texterkennung läuft … {ocrProgress}%<div><span style={{width:ocrProgress+'%'}}/></div></div>}{ocrError&&<p className="ocr-error">{ocrError}</p>}{ocrText&&<div className="ocr-review"><label className="field">Erkannter Text – bei Bedarf korrigieren<textarea value={ocrText} onChange={e=>{setOcrText(e.target.value);setOcrNames(parseOcrNames(e.target.value))}} rows={6}/></label><div className="panel-heading-row"><strong>{ocrNames.length} mögliche Namen erkannt</strong><button className="secondary-button" onClick={()=>setOcrNames(parseOcrNames(ocrText))}><ScanText size={14}/> Erneut auslesen</button></div>{ocrNames.length>0&&<div className="ocr-name-list">{ocrNames.map((n,i)=><div className="ocr-name-edit-row" key={i}><input aria-label="Vorname bearbeiten" value={n.firstName} onChange={e=>setOcrNames(a=>a.map((x,j)=>j===i?{...x,firstName:e.target.value}:x))}/><input aria-label="Nachname bearbeiten" value={n.lastName} onChange={e=>setOcrNames(a=>a.map((x,j)=>j===i?{...x,lastName:e.target.value}:x))}/><button className="delete-button" title="Aus Import entfernen" onClick={()=>setOcrNames(a=>a.filter((_,j)=>j!==i))}><Trash2 size={13}/></button></div>)}</div>}<div className="form-actions"><button className="primary-button" disabled={!ocrNames.length} onClick={importOcrNames}> {ocrNames.length} Schüler in diesen Kurs übernehmen</button></div></div>}<div className="assessment-divider"/><h3>Schüler/in manuell hinzufügen</h3><div className="form-grid"><label className="field">Vorname<input value={firstName} onChange={e=>setFirstName(e.target.value)}/></label><label className="field">Nachname<input value={lastName} onChange={e=>setLastName(e.target.value)}/></label></div><div className="form-actions"><button className="primary-button" onClick={addStudent}><Plus size={14}/> Schüler hinzufügen</button></div><div className="assessment-existing-student"><label className="field">Vorhandenen Schüler zusätzlich diesem Kurs zuordnen<select value={existingStudentId} onChange={e=>setExistingStudentId(e.target.value)}><option value="">Schüler auswählen</option>{state.students.filter(st=>!st.courseIds.includes(courseId)).map(st=><option key={st.id} value={st.id}>{st.lastName}, {st.firstName}</option>)}</select></label><button className="secondary-button" disabled={!existingStudentId} onClick={()=>{setState(a=>({...a,students:a.students.map(st=>st.id===existingStudentId?{...st,courseIds:[...st.courseIds,courseId]}:st)}));setExistingStudentId('')}}>Kurs zuordnen</button></div><p className="assessment-note">Klassenlisten-Fotoerkennung ist als spätere Funktion vorgesehen. Aktuell erfolgt die Eingabe manuell.</p></div>}
  </section>
  {courseId&&<><section className="panel"><div className="panel-heading-row"><div><h2>Leistungsübersicht</h2><p className="subtle">{courseLabel(courseId)}</p></div><button className="secondary-button" onClick={()=>setShowDetails(v=>!v)}>{showDetails?'Details ausblenden':'Details anzeigen'}</button></div>
   {students.length?<div className="assessment-table-wrap"><table className="assessment-table"><thead><tr><th>Schüler/in</th><th>Mitarbeit Ø</th><th>GLN Ø</th><th>KLN Ø</th><th>SL-Note</th><th>Rechenwert*</th><th></th></tr></thead><tbody>{students.map(st=>{const m=workMean(st.id),g=mean(st.id,'GLN'),k=mean(st.id,'KLN'),p=calc(st.id);return <tr key={st.id}><td><strong>{st.lastName}, {st.firstName}</strong></td><td>{m===null?'—':m.toFixed(2)}</td><td>{g===null?'—':g.toFixed(2)}</td><td>{k===null?'—':k.toFixed(2)}</td><td><input aria-label="Manuell festgelegte SL-Note" type="number" min="1" max="6" step=".5" value={state.slNotes[key(st.id)]??''} onChange={e=>setState(s=>({...s,slNotes:{...s.slNotes,[key(st.id)]:Number(e.target.value)}}))}/></td><td><strong>{p===null?'—':p.toFixed(2)}</strong></td><td><div className="assessment-row-actions"><button className="edit-button" onClick={()=>startFeedback(st.id)}>Rückmeldung</button><button className="delete-button" title="Schüler aus diesem Kurs entfernen" aria-label={st.lastName+' aus diesem Kurs entfernen'} onClick={()=>removeStudentFromCourse(st.id)}><Trash2 size={14}/></button></div></td></tr>})}</tbody></table></div>:<p className="empty-note">Noch keine Schüler angelegt.</p>}
   <p className="assessment-note">*Rechnerischer Orientierungswert aus den vorhandenen Bereichen und individuell eingestellten Gewichten. Keine automatische Notenfestlegung und keine pädagogische Gesamtbewertung.</p>
  </section>
  <section className="panel"><h2>Mitarbeit dokumentieren</h2><p className="subtle">Pro Schüler und Datum eine Stufe. 1 = sehr gut, 5 = mangelhaft. Der Durchschnitt wird als Orientierungswert angezeigt.</p><label className="field assessment-date">Beobachtungsdatum<input type="date" value={selectedDate} onChange={e=>setSelectedDate(e.target.value)}/></label><div className="assessment-observation-list">{students.map(st=>{const current=observations(st.id).find(o=>o.date===selectedDate);return <div className="assessment-observation-row" key={st.id}><strong>{st.lastName}, {st.firstName}</strong><div>{smileys.map(([emoji,label,value])=><button key={value} title={label} aria-label={label} className={current?.rating===value?'smiley-choice active':'smiley-choice'} onClick={()=>addObservationForDate(st.id,value)}>{emoji}<small>{value}</small></button>)}</div></div>})}</div></section>
  <section className="panel"><h2>GLN / KLN erfassen</h2><div className="form-grid"><label className="field">Schüler/in<select value={grade.studentId} onChange={e=>setGrade({...grade,studentId:e.target.value})}><option value="">Schüler auswählen</option>{students.map(st=><option key={st.id} value={st.id}>{st.lastName}, {st.firstName}</option>)}</select></label><label className="field">Art<select value={grade.kind} onChange={e=>setGrade({...grade,kind:e.target.value as 'GLN'|'KLN'})}><option value="GLN">GLN</option><option value="KLN">KLN</option></select></label><label className="field">Bezeichnung<input value={grade.title} onChange={e=>setGrade({...grade,title:e.target.value})} placeholder="z. B. Kurztest Bruchrechnung"/></label><label className="field">Datum<input type="date" value={grade.date} onChange={e=>setGrade({...grade,date:e.target.value})}/></label><label className="field">Note<input type="number" min="1" max="6" step=".5" value={grade.value} onChange={e=>setGrade({...grade,value:Number(e.target.value)})}/></label></div><div className="form-actions"><button className="primary-button" onClick={addGrade}><Plus size={14}/> Leistungsnachweis speichern</button></div>{allGrades.map(g=>{const st=state.students.find(s=>s.id===g.studentId);return <div className="list-row" key={g.id}><div className="row-main"><strong>{st?.lastName}, {st?.firstName} · {g.title}</strong><small>{g.kind} · {fmt(g.date)} · Note {g.grade}</small></div><button className="delete-button" onClick={()=>setState(s=>({...s,grades:s.grades.filter(x=>x.id!==g.id)}))}><Trash2 size={14}/></button></div>})}</section>
  <section className="panel"><h2>Gewichtung der Rechenhilfe</h2><p className="subtle">Die Gewichte sind je Schüler und Kurs veränderbar. Bereiche ohne Einträge werden bei der Berechnung ausgelassen.</p>{students.map(st=>{const w=weights(st.id);return <div className="assessment-weight-row" key={st.id}><strong>{st.lastName}, {st.firstName}</strong>{(['mitarbeit','gln','kln'] as const).map(part=><label className="field" key={part}>{part==='mitarbeit'?'Mitarbeit %':part.toUpperCase()+' %'}<input type="number" min="0" max="100" value={w[part]} onChange={e=>setWeight(st.id,part,Math.max(0,Math.min(100,Number(e.target.value)||0)))}/></label>)}</div>})}</section>
  {feedback&&<section className="panel"><h2>SL-Rückmeldung bearbeiten</h2><p className="subtle">Entwurf aus den erfassten Durchschnittswerten. Bitte individuell prüfen und ergänzen.</p><label className="field">Rückmeldung<textarea className="assessment-feedback" value={feedback.text} onChange={e=>setFeedback({...feedback,text:e.target.value})}/></label><div className="form-actions"><button className="secondary-button" onClick={()=>setFeedback(null)}>Schließen</button><button className="primary-button" onClick={()=>void navigator.clipboard?.writeText(feedback.text)}><ClipboardCopy size={14}/> Text kopieren</button></div></section>}
  </>}
 </div>
}
