import { useState } from "react";

const MONTH_NAMES = ["January","February","March","April","May","June","July","August","September","October","November","December"];
const DAY_NAMES_SHORT = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
const DAY_NAMES_FULL = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];

const TODAY = new Date();
TODAY.setHours(0,0,0,0);

function toDateStr(date) {
  return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,"0")}-${String(date.getDate()).padStart(2,"0")}`;
}

function addDays(date, n) {
  const d = new Date(date); d.setDate(d.getDate()+n); return d;
}

const EVENT_COLORS = [
  { id:"coral",   bg:"#FF6B6B", light:"#FFF0F0", text:"#fff" },
  { id:"teal",    bg:"#00C9A7", light:"#E0FAF5", text:"#fff" },
  { id:"violet",  bg:"#845EC2", light:"#F0EAFA", text:"#fff" },
  { id:"amber",   bg:"#F9A825", light:"#FFFBEA", text:"#fff" },
  { id:"sky",     bg:"#0096FF", light:"#E0F0FF", text:"#fff" },
  { id:"rose",    bg:"#F72585", light:"#FFE8F4", text:"#fff" },
  { id:"lime",    bg:"#52B788", light:"#E8F8EE", text:"#fff" },
  { id:"orange",  bg:"#FB5607", light:"#FFF0EA", text:"#fff" },
];

const SAMPLE_EVENTS = [
  { id:1, title:"Team Standup",     date: toDateStr(TODAY),             color: EVENT_COLORS[4], time:"09:00", note:"Daily sync" },
  { id:2, title:"Design Review",    date: toDateStr(addDays(TODAY,1)),   color: EVENT_COLORS[2], time:"14:00", note:"Q2 mockups" },
  { id:3, title:"Gym Session",      date: toDateStr(addDays(TODAY,2)),   color: EVENT_COLORS[6], time:"07:00", note:"Leg day 💪" },
  { id:4, title:"Client Call",      date: toDateStr(addDays(TODAY,3)),   color: EVENT_COLORS[0], time:"11:00", note:"Project update" },
  { id:5, title:"Movie Night",      date: toDateStr(addDays(TODAY,5)),   color: EVENT_COLORS[5], time:"20:00", note:"With friends" },
  { id:6, title:"Sprint Planning",  date: toDateStr(addDays(TODAY,7)),   color: EVENT_COLORS[1], time:"10:00", note:"Q3 planning" },
  { id:7, title:"Birthday Party 🎂",date: toDateStr(addDays(TODAY,10)),  color: EVENT_COLORS[3], time:"18:00", note:"Priya's birthday" },
  { id:8, title:"Doctor Visit",     date: toDateStr(addDays(TODAY,-1)),  color: EVENT_COLORS[7], time:"16:00", note:"Annual checkup" },
];

function Modal({ show, onClose, children }) {
  if (!show) return null;
  return (
    <div onClick={onClose} style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.55)",backdropFilter:"blur(8px)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:1000,padding:16}}>
      <div onClick={e=>e.stopPropagation()} style={{background:"#fff",borderRadius:28,padding:30,width:"100%",maxWidth:440,maxHeight:"90vh",overflowY:"auto",boxShadow:"0 40px 100px rgba(0,0,0,0.25)"}}>
        {children}
      </div>
    </div>
  );
}

export default function CalendarApp() {
  const [events, setEvents]         = useState(SAMPLE_EVENTS);
  const [curDate, setCurDate]       = useState(new Date(TODAY.getFullYear(), TODAY.getMonth(), 1));
  const [selectedDay, setSelectedDay] = useState(toDateStr(TODAY));
  const [view, setView]             = useState("month"); // month | week | agenda
  const [showModal, setShowModal]   = useState(false);
  const [editId, setEditId]         = useState(null);
  const [form, setForm]             = useState({ title:"", date: toDateStr(TODAY), time:"09:00", color: EVENT_COLORS[0], note:"" });

  const year  = curDate.getFullYear();
  const month = curDate.getMonth();

  // ── helpers ──────────────────────────────────────────────────
  const byDate = {};
  events.forEach(e => { byDate[e.date] = [...(byDate[e.date]||[]), e]; });

  const openAdd = (dateStr) => {
    setForm({ title:"", date: dateStr||toDateStr(TODAY), time:"09:00", color: EVENT_COLORS[0], note:"" });
    setEditId(null); setShowModal(true);
  };
  const openEdit = (ev) => { setForm({...ev}); setEditId(ev.id); setShowModal(true); };
  const save = () => {
    if (!form.title.trim()) return;
    if (editId) setEvents(events.map(e => e.id===editId ? {...form,id:editId} : e));
    else        setEvents([...events, {...form, id:Date.now()}]);
    setShowModal(false);
  };
  const del = (id) => setEvents(events.filter(e=>e.id!==id));

  // ── month grid ───────────────────────────────────────────────
  const firstDay    = new Date(year,month,1).getDay();
  const daysInMonth = new Date(year,month+1,0).getDate();
  const prevDays    = new Date(year,month,0).getDate();

  const cells = [];
  for (let i=0;i<firstDay;i++) cells.push({ day: prevDays-firstDay+1+i, current:false });
  for (let d=1;d<=daysInMonth;d++) cells.push({ day:d, current:true });
  const remaining = 42 - cells.length;
  for (let d=1;d<=remaining;d++) cells.push({ day:d, current:false });

  // ── week view ────────────────────────────────────────────────
  const selectedDate = new Date(selectedDay);
  const weekStart = new Date(selectedDate);
  weekStart.setDate(weekStart.getDate() - weekStart.getDay());
  const weekDays = Array.from({length:7},(_,i)=>addDays(weekStart,i));

  // ── agenda (next 30 days) ────────────────────────────────────
  const agendaItems = [...events]
    .sort((a,b)=>new Date(a.date)-new Date(b.date))
    .filter(e=>{ const d=new Date(e.date); return d>=TODAY; });

  const inp = { width:"100%",padding:"10px 14px",borderRadius:12,border:"1.5px solid #E5E7EB",fontSize:14,outline:"none",fontFamily:"inherit",background:"#F9FAFB",boxSizing:"border-box" };
  const lbl = { fontSize:11,fontWeight:800,color:"#6B7280",textTransform:"uppercase",letterSpacing:"0.6px",display:"block",marginBottom:6 };

  const todayStr = toDateStr(TODAY);

  return (
    <div style={{fontFamily:"'Nunito',sans-serif",minHeight:"100vh",background:"#F5F3FF",display:"flex",flexDirection:"column"}}>
      <link href="https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800;900&display=swap" rel="stylesheet"/>
      <style>{`
        *{box-sizing:border-box;margin:0;padding:0;}
        button{cursor:pointer;font-family:inherit;}
        ::-webkit-scrollbar{width:5px;}::-webkit-scrollbar-thumb{background:#C4B5FD;border-radius:99px;}
        .cell:hover{background:#EDE9FE!important;cursor:pointer;}
        .ev-chip:hover{filter:brightness(1.1);cursor:pointer;}
        .btn-ic:hover{background:#EDE9FE!important;}
        @keyframes slideUp{from{opacity:0;transform:translateY(16px);}to{opacity:1;transform:translateY(0);}}
        .su{animation:slideUp 0.3s ease;}
        @keyframes fadeIn{from{opacity:0;}to{opacity:1;}}
        .fi{animation:fadeIn 0.25s ease;}
      `}</style>

      {/* ── HEADER ── */}
      <div style={{background:"linear-gradient(135deg,#7C3AED,#A855F7,#EC4899)",padding:"0 28px",height:68,display:"flex",alignItems:"center",justifyContent:"space-between",boxShadow:"0 4px 24px rgba(124,58,237,0.35)"}}>
        <div style={{display:"flex",alignItems:"center",gap:12}}>
          <div style={{width:42,height:42,borderRadius:14,background:"rgba(255,255,255,0.2)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:22,backdropFilter:"blur(4px)"}}>🗓</div>
          <div>
            <div style={{fontWeight:900,fontSize:22,color:"#fff",letterSpacing:"-0.5px"}}>Caly</div>
            <div style={{fontSize:12,color:"rgba(255,255,255,0.65)",fontWeight:600}}>{TODAY.toLocaleDateString("en-US",{weekday:"long",year:"numeric",month:"long",day:"numeric"})}</div>
          </div>
        </div>

        {/* View switcher */}
        <div style={{display:"flex",background:"rgba(255,255,255,0.15)",borderRadius:14,padding:4,gap:2}}>
          {[{id:"month",icon:"▦",label:"Month"},{id:"week",icon:"▤",label:"Week"},{id:"agenda",icon:"☰",label:"Agenda"}].map(v=>(
            <button key={v.id} onClick={()=>setView(v.id)} style={{padding:"7px 16px",borderRadius:10,border:"none",background:view===v.id?"#fff":"transparent",color:view===v.id?"#7C3AED":"rgba(255,255,255,0.75)",fontWeight:800,fontSize:13,transition:"all 0.2s"}}>
              {v.icon} {v.label}
            </button>
          ))}
        </div>

        <button onClick={()=>openAdd(selectedDay)} style={{background:"#fff",color:"#7C3AED",border:"none",borderRadius:12,padding:"10px 22px",fontWeight:800,fontSize:14,boxShadow:"0 4px 16px rgba(0,0,0,0.15)",display:"flex",alignItems:"center",gap:6}}>
          <span style={{fontSize:18,lineHeight:1}}>+</span> New Event
        </button>
      </div>

      {/* ── MAIN ── */}
      <div style={{flex:1,display:"grid",gridTemplateColumns:"1fr 300px",gap:0,minHeight:0}}>

        {/* LEFT — calendar views */}
        <div style={{padding:24,display:"flex",flexDirection:"column",gap:0}}>

          {/* Nav bar */}
          <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:20}}>
            <div style={{display:"flex",alignItems:"center",gap:8}}>
              <button className="btn-ic" onClick={()=>{ if(view==="month") setCurDate(new Date(year,month-1,1)); else if(view==="week") setSelectedDay(toDateStr(addDays(new Date(selectedDay),-7))); }} style={{width:36,height:36,borderRadius:10,border:"1.5px solid #DDD6FE",background:"#fff",fontSize:16,fontWeight:700,color:"#7C3AED",transition:"all 0.15s"}}>‹</button>
              <div style={{fontWeight:900,fontSize:22,color:"#1F1235",letterSpacing:"-0.5px",minWidth:200,textAlign:"center"}}>
                {view==="month" ? `${MONTH_NAMES[month]} ${year}` :
                 view==="week"  ? `${weekDays[0].toLocaleDateString("en-US",{month:"short",day:"numeric"})} – ${weekDays[6].toLocaleDateString("en-US",{month:"short",day:"numeric",year:"numeric"})}` :
                 "Upcoming Events"}
              </div>
              <button className="btn-ic" onClick={()=>{ if(view==="month") setCurDate(new Date(year,month+1,1)); else if(view==="week") setSelectedDay(toDateStr(addDays(new Date(selectedDay),7))); }} style={{width:36,height:36,borderRadius:10,border:"1.5px solid #DDD6FE",background:"#fff",fontSize:16,fontWeight:700,color:"#7C3AED",transition:"all 0.15s"}}>›</button>
            </div>
            <button onClick={()=>{ setCurDate(new Date(TODAY.getFullYear(),TODAY.getMonth(),1)); setSelectedDay(todayStr); }} style={{padding:"7px 18px",borderRadius:99,border:"1.5px solid #DDD6FE",background:"#fff",fontWeight:700,fontSize:13,color:"#7C3AED"}}>Today</button>
          </div>

          {/* ── MONTH VIEW ── */}
          {view==="month" && (
            <div className="su" style={{flex:1}}>
              {/* Day headers */}
              <div style={{display:"grid",gridTemplateColumns:"repeat(7,1fr)",gap:4,marginBottom:6}}>
                {DAY_NAMES_SHORT.map(d=>(
                  <div key={d} style={{textAlign:"center",fontSize:12,fontWeight:800,color:"#9CA3AF",padding:"6px 0",letterSpacing:"0.5px"}}>{d}</div>
                ))}
              </div>
              {/* Cells */}
              <div style={{display:"grid",gridTemplateColumns:"repeat(7,1fr)",gap:4}}>
                {cells.map((cell,i)=>{
                  const dateStr = cell.current ? `${year}-${String(month+1).padStart(2,"0")}-${String(cell.day).padStart(2,"0")}` : null;
                  const dayEvs  = dateStr ? (byDate[dateStr]||[]) : [];
                  const isToday = dateStr===todayStr;
                  const isSel   = dateStr===selectedDay;
                  return (
                    <div key={i} className="cell" onClick={()=>{ if(dateStr){ setSelectedDay(dateStr); }}} style={{minHeight:88,borderRadius:14,padding:"8px 8px 6px",background: isSel?"#EDE9FE" : isToday?"#F5F3FF" : cell.current?"#fff":"#FAFAFA",border:`1.5px solid ${isSel?"#7C3AED":isToday?"#C4B5FD":"#F3F4F6"}`,transition:"all 0.15s",position:"relative"}}>
                      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:4}}>
                        <span style={{fontSize:13,fontWeight: isToday||isSel ? 900:600,color:!cell.current?"#D1D5DB":isToday?"#7C3AED":isSel?"#5B21B6":"#374151",width:24,height:24,display:"flex",alignItems:"center",justifyContent:"center",borderRadius:"50%",background:isToday?"#7C3AED":"transparent",color:isToday?"#fff":!cell.current?"#D1D5DB":isSel?"#5B21B6":"#374151"}}>
                          {cell.day}
                        </span>
                        {dayEvs.length>0 && cell.current && (
                          <span style={{fontSize:10,fontWeight:800,color:"#7C3AED",background:"#EDE9FE",borderRadius:99,padding:"1px 6px"}}>{dayEvs.length}</span>
                        )}
                      </div>
                      <div style={{display:"flex",flexDirection:"column",gap:2}}>
                        {dayEvs.slice(0,2).map(ev=>(
                          <div key={ev.id} className="ev-chip" onClick={e=>{e.stopPropagation();openEdit(ev);}} style={{borderRadius:6,padding:"2px 6px",fontSize:10,fontWeight:700,background:ev.color.bg,color:"#fff",overflow:"hidden",whiteSpace:"nowrap",textOverflow:"ellipsis",transition:"filter 0.15s"}}>
                            {ev.time && <span style={{opacity:0.8,marginRight:3}}>{ev.time}</span>}{ev.title}
                          </div>
                        ))}
                        {dayEvs.length>2 && <div style={{fontSize:10,color:"#A78BFA",fontWeight:700,paddingLeft:4}}>+{dayEvs.length-2} more</div>}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ── WEEK VIEW ── */}
          {view==="week" && (
            <div className="su" style={{flex:1}}>
              <div style={{display:"grid",gridTemplateColumns:"repeat(7,1fr)",gap:8}}>
                {weekDays.map((wd,i)=>{
                  const ds   = toDateStr(wd);
                  const isT  = ds===todayStr;
                  const isS  = ds===selectedDay;
                  const wEvs = byDate[ds]||[];
                  return (
                    <div key={i} onClick={()=>setSelectedDay(ds)} style={{borderRadius:18,background:isS?"linear-gradient(160deg,#7C3AED,#A855F7)":isT?"#F5F3FF":"#fff",border:`1.5px solid ${isS?"#7C3AED":isT?"#DDD6FE":"#F3F4F6"}`,padding:"14px 10px",cursor:"pointer",minHeight:200,transition:"all 0.2s",boxShadow:isS?"0 8px 24px rgba(124,58,237,0.3)":"0 2px 8px rgba(0,0,0,0.04)"}}>
                      <div style={{textAlign:"center",marginBottom:12}}>
                        <div style={{fontSize:11,fontWeight:800,color:isS?"rgba(255,255,255,0.7)":isT?"#7C3AED":"#9CA3AF",letterSpacing:"0.5px"}}>{DAY_NAMES_SHORT[i]}</div>
                        <div style={{fontSize:24,fontWeight:900,color:isS?"#fff":isT?"#7C3AED":"#1F1235",lineHeight:1.2}}>{wd.getDate()}</div>
                      </div>
                      <div style={{display:"flex",flexDirection:"column",gap:6}}>
                        {wEvs.map(ev=>(
                          <div key={ev.id} className="ev-chip" onClick={e=>{e.stopPropagation();openEdit(ev);}} style={{borderRadius:10,padding:"6px 8px",background:isS?"rgba(255,255,255,0.2)":ev.color.bg,color:"#fff",fontSize:11,fontWeight:700,border:isS?"1px solid rgba(255,255,255,0.3)":"none"}}>
                            <div style={{opacity:0.8,fontSize:10}}>{ev.time}</div>
                            <div style={{overflow:"hidden",whiteSpace:"nowrap",textOverflow:"ellipsis"}}>{ev.title}</div>
                          </div>
                        ))}
                        {wEvs.length===0 && <div style={{fontSize:11,color:isS?"rgba(255,255,255,0.3)":"#E5E7EB",textAlign:"center",marginTop:8}}>Free</div>}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ── AGENDA VIEW ── */}
          {view==="agenda" && (
            <div className="su fi" style={{flex:1,display:"flex",flexDirection:"column",gap:8,overflowY:"auto",maxHeight:"calc(100vh - 160px)"}}>
              {agendaItems.length===0 && (
                <div style={{textAlign:"center",padding:"60px 0",color:"#9CA3AF"}}>
                  <div style={{fontSize:56,marginBottom:12}}>🎉</div>
                  <div style={{fontWeight:800,fontSize:18}}>No upcoming events!</div>
                </div>
              )}
              {agendaItems.map((ev,i)=>{
                const d     = new Date(ev.date);
                const isT   = ev.date===todayStr;
                const diff  = Math.ceil((d-TODAY)/86400000);
                const showHeader = i===0 || agendaItems[i-1].date!==ev.date;
                return (
                  <div key={ev.id}>
                    {showHeader && (
                      <div style={{display:"flex",alignItems:"center",gap:10,marginTop:i===0?0:8,marginBottom:6}}>
                        <div style={{fontWeight:900,fontSize:14,color:isT?"#7C3AED":"#374151"}}>
                          {isT?"🔵 Today — ":diff===1?"🟡 Tomorrow — ":""}{d.toLocaleDateString("en-US",{weekday:"short",month:"long",day:"numeric"})}
                        </div>
                        <div style={{flex:1,height:1,background:"#E5E7EB"}}/>
                      </div>
                    )}
                    <div className="ev-chip" onClick={()=>openEdit(ev)} style={{display:"flex",alignItems:"center",gap:14,background:"#fff",borderRadius:16,padding:"14px 18px",border:"1.5px solid #F3F4F6",boxShadow:"0 2px 8px rgba(0,0,0,0.04)",cursor:"pointer",transition:"all 0.15s"}}>
                      <div style={{width:46,height:46,borderRadius:14,background:ev.color.bg,display:"flex",alignItems:"center",justifyContent:"center",color:"#fff",fontSize:13,fontWeight:800,flexShrink:0}}>
                        {ev.time||"—"}
                      </div>
                      <div style={{flex:1}}>
                        <div style={{fontWeight:800,fontSize:15,color:"#1F1235"}}>{ev.title}</div>
                        {ev.note && <div style={{fontSize:12,color:"#9CA3AF",marginTop:2}}>{ev.note}</div>}
                      </div>
                      <div style={{display:"flex",gap:6}}>
                        <span style={{fontSize:11,fontWeight:700,background:ev.color.bg+"22",color:ev.color.bg,padding:"3px 10px",borderRadius:99}}>{ev.color.id}</span>
                        <button onClick={e=>{e.stopPropagation();del(ev.id);}} style={{padding:"4px 10px",borderRadius:8,border:"none",background:"#FEF2F2",color:"#EF4444",fontWeight:700,fontSize:12}}>✕</button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* ── RIGHT SIDEBAR ── */}
        <div style={{background:"#fff",borderLeft:"1px solid #F3F4F6",padding:22,display:"flex",flexDirection:"column",gap:18,overflowY:"auto"}}>

          {/* Mini month for week/agenda view */}
          {view!=="month" && (
            <div style={{background:"#F5F3FF",borderRadius:18,padding:16}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10}}>
                <button onClick={()=>setCurDate(new Date(year,month-1,1))} style={{background:"none",border:"none",color:"#7C3AED",fontWeight:700,fontSize:16}}>‹</button>
                <span style={{fontWeight:800,fontSize:13,color:"#5B21B6"}}>{MONTH_NAMES[month]} {year}</span>
                <button onClick={()=>setCurDate(new Date(year,month+1,1))} style={{background:"none",border:"none",color:"#7C3AED",fontWeight:700,fontSize:16}}>›</button>
              </div>
              <div style={{display:"grid",gridTemplateColumns:"repeat(7,1fr)",gap:2}}>
                {DAY_NAMES_SHORT.map(d=><div key={d} style={{textAlign:"center",fontSize:9,fontWeight:800,color:"#C4B5FD",padding:"2px 0"}}>{d[0]}</div>)}
                {Array.from({length:firstDay}).map((_,i)=><div key={`e${i}`}/>)}
                {Array.from({length:daysInMonth},(_, d)=>{
                  const ds=`${year}-${String(month+1).padStart(2,"0")}-${String(d+1).padStart(2,"0")}`;
                  const isT=ds===todayStr, isS=ds===selectedDay;
                  return (
                    <div key={d} onClick={()=>setSelectedDay(ds)} style={{width:26,height:26,borderRadius:"50%",display:"flex",alignItems:"center",justifyContent:"center",fontSize:11,fontWeight:isT||isS?800:500,background:isS?"#7C3AED":isT?"#DDD6FE":"transparent",color:isS?"#fff":isT?"#7C3AED":"#374151",cursor:"pointer",margin:"auto"}}>
                      {d+1}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Selected day events */}
          <div>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:12}}>
              <div>
                <div style={{fontWeight:900,fontSize:15,color:"#1F1235"}}>
                  {new Date(selectedDay).toLocaleDateString("en-US",{weekday:"long"})}
                </div>
                <div style={{fontSize:12,color:"#9CA3AF",fontWeight:600}}>
                  {new Date(selectedDay).toLocaleDateString("en-US",{month:"long",day:"numeric",year:"numeric"})}
                </div>
              </div>
              <button onClick={()=>openAdd(selectedDay)} style={{width:32,height:32,borderRadius:10,border:"none",background:"linear-gradient(135deg,#7C3AED,#A855F7)",color:"#fff",fontSize:18,fontWeight:700,display:"flex",alignItems:"center",justifyContent:"center",boxShadow:"0 4px 12px rgba(124,58,237,0.35)"}}>+</button>
            </div>

            {(byDate[selectedDay]||[]).length===0 ? (
              <div style={{textAlign:"center",padding:"24px 0",color:"#D1D5DB"}}>
                <div style={{fontSize:36}}>🌿</div>
                <div style={{fontSize:13,marginTop:6,fontWeight:600}}>No events</div>
                <div style={{fontSize:11,marginTop:2}}>Click + to add one</div>
              </div>
            ) : (
              <div style={{display:"flex",flexDirection:"column",gap:8}}>
                {[...(byDate[selectedDay]||[])].sort((a,b)=>a.time?.localeCompare(b.time)).map(ev=>(
                  <div key={ev.id} style={{borderRadius:14,padding:"12px 14px",background:ev.color.bg+"11",border:`1.5px solid ${ev.color.bg}33`,borderLeft:`4px solid ${ev.color.bg}`}}>
                    <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
                      <div style={{fontWeight:800,fontSize:14,color:"#1F1235"}}>{ev.title}</div>
                      <div style={{display:"flex",gap:4}}>
                        <button onClick={()=>openEdit(ev)} style={{padding:"3px 8px",borderRadius:7,border:"none",background:"#EDE9FE",color:"#7C3AED",fontWeight:700,fontSize:11}}>✎</button>
                        <button onClick={()=>del(ev.id)} style={{padding:"3px 8px",borderRadius:7,border:"none",background:"#FEF2F2",color:"#EF4444",fontWeight:700,fontSize:11}}>✕</button>
                      </div>
                    </div>
                    {ev.time && <div style={{fontSize:12,color:ev.color.bg,fontWeight:700,marginTop:2}}>🕐 {ev.time}</div>}
                    {ev.note && <div style={{fontSize:12,color:"#6B7280",marginTop:4}}>{ev.note}</div>}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Upcoming mini list */}
          <div>
            <div style={{fontWeight:800,fontSize:13,color:"#374151",marginBottom:10,display:"flex",alignItems:"center",gap:6}}>
              <span>📌</span> Coming Up
            </div>
            <div style={{display:"flex",flexDirection:"column",gap:6}}>
              {[...events].filter(e=>new Date(e.date)>=TODAY).sort((a,b)=>new Date(a.date)-new Date(b.date)).slice(0,5).map(ev=>{
                const diff=Math.ceil((new Date(ev.date)-TODAY)/86400000);
                return (
                  <div key={ev.id} onClick={()=>{setSelectedDay(ev.date);setCurDate(new Date(ev.date.split("-")[0],ev.date.split("-")[1]-1,1));}} style={{display:"flex",alignItems:"center",gap:10,padding:"9px 12px",borderRadius:12,background:"#F9FAFB",cursor:"pointer",transition:"background 0.15s"}} onMouseEnter={e=>e.currentTarget.style.background="#EDE9FE"} onMouseLeave={e=>e.currentTarget.style.background="#F9FAFB"}>
                    <div style={{width:10,height:10,borderRadius:"50%",background:ev.color.bg,flexShrink:0}}/>
                    <div style={{flex:1,minWidth:0}}>
                      <div style={{fontSize:12,fontWeight:700,color:"#1F1235",overflow:"hidden",whiteSpace:"nowrap",textOverflow:"ellipsis"}}>{ev.title}</div>
                      <div style={{fontSize:11,color:"#9CA3AF"}}>{ev.date}</div>
                    </div>
                    <span style={{fontSize:11,fontWeight:800,color:diff===0?"#7C3AED":diff<=3?"#EF4444":"#10B981",background:diff===0?"#EDE9FE":diff<=3?"#FEF2F2":"#ECFDF5",padding:"2px 8px",borderRadius:99,flexShrink:0}}>
                      {diff===0?"Today":diff===1?"Tmr":`${diff}d`}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* ── MODAL ── */}
      <Modal show={showModal} onClose={()=>setShowModal(false)}>
        <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:22}}>
          <div style={{width:42,height:42,borderRadius:14,background:"linear-gradient(135deg,#7C3AED,#EC4899)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:20}}>🗓</div>
          <h2 style={{fontWeight:900,fontSize:20,letterSpacing:"-0.5px",color:"#1F1235"}}>{editId?"Edit Event":"New Event"}</h2>
        </div>
        <div style={{display:"flex",flexDirection:"column",gap:14}}>
          <div>
            <label style={lbl}>Event Title *</label>
            <input value={form.title} onChange={e=>setForm({...form,title:e.target.value})} placeholder="What's happening?" style={inp}/>
          </div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
            <div>
              <label style={lbl}>Date *</label>
              <input type="date" value={form.date} onChange={e=>setForm({...form,date:e.target.value})} style={inp}/>
            </div>
            <div>
              <label style={lbl}>Time</label>
              <input type="time" value={form.time} onChange={e=>setForm({...form,time:e.target.value})} style={inp}/>
            </div>
          </div>
          <div>
            <label style={lbl}>Color</label>
            <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
              {EVENT_COLORS.map(c=>(
                <div key={c.id} onClick={()=>setForm({...form,color:c})} style={{width:32,height:32,borderRadius:"50%",background:c.bg,cursor:"pointer",border:form.color.id===c.id?"3px solid #1F1235":"3px solid transparent",transform:form.color.id===c.id?"scale(1.2)":"scale(1)",transition:"all 0.15s",boxShadow:form.color.id===c.id?`0 0 0 2px #fff, 0 0 0 4px ${c.bg}`:"none"}}/>
              ))}
            </div>
          </div>
          <div>
            <label style={lbl}>Note</label>
            <textarea value={form.note} onChange={e=>setForm({...form,note:e.target.value})} placeholder="Any details..." style={{...inp,height:72,resize:"none"}}/>
          </div>
          <div style={{display:"flex",gap:10,marginTop:4}}>
            <button onClick={()=>setShowModal(false)} style={{flex:1,padding:"12px",borderRadius:14,border:"1.5px solid #E5E7EB",background:"#fff",fontWeight:700,fontSize:14,color:"#374151"}}>Cancel</button>
            {editId && <button onClick={()=>{del(editId);setShowModal(false);}} style={{padding:"12px 16px",borderRadius:14,border:"none",background:"#FEF2F2",color:"#EF4444",fontWeight:700,fontSize:14}}>Delete</button>}
            <button onClick={save} style={{flex:2,padding:"12px",borderRadius:14,border:"none",background:"linear-gradient(135deg,#7C3AED,#A855F7,#EC4899)",color:"#fff",fontWeight:800,fontSize:14,boxShadow:"0 4px 16px rgba(124,58,237,0.4)"}}>
              {editId?"Save Changes ✓":"Add Event 🚀"}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
