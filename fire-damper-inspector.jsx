import { useState, useRef } from "react";

const DAMPER_TYPES = [
  "Fire Damper (FD)",
  "Smoke Damper (SD)",
  "Combination Fire/Smoke Damper (FSD)",
  "Ceiling Radiation Damper (CRD)",
];

const PASS_FAIL = ["Pass", "Fail", "Needs Follow-Up"];
const ACTUATOR_TYPES = ["Electric", "Pneumatic", "Spring Return", "Manual", "N/A"];

const HOURS = Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, "0"));
const MINUTES = ["00", "15", "30", "45"];

const initialForm = {
  date: "",
  timeHour: "",
  timeMinute: "",
  timeAmPm: "AM",
  inspector: "",
  building: "",
  floor: "",
  damperTag: "",
  type: "",
  actuator: "",
  width: "",
  height: "",
  accessible: "Yes",
  status: "",
  fusibleLink: "Present",
  blade: "Clean",
  notes: "",
  photoOpen: null,
  photoClosed: null,
  photoOpenPreview: null,
  photoClosedPreview: null,
  photoAccessDoor: null,
  photoAccessDoorPreview: null,
  video: null,
  videoPreview: null,
  videoName: "",
};

export default function App() {
  const [view, setView] = useState("list"); // list | form | detail
  const [records, setRecords] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editing, setEditing] = useState(null);
  const [selected, setSelected] = useState(null);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");
  const openRef = useRef();
  const closedRef = useRef();
  const accessDoorRef = useRef();
  const videoRef = useRef();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  };

  const handlePhoto = (e, key) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      setForm((f) => ({
        ...f,
        [key]: file,
        [key + "Preview"]: ev.target.result,
      }));
    };
    reader.readAsDataURL(file);
  };

  const handleVideo = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setForm((f) => ({ ...f, video: file, videoPreview: url, videoName: file.name }));
  };

  const handleSubmit = () => {
    if (!form.date || !form.inspector || !form.building || !form.damperTag) {
      alert("Please fill in required fields: Date, Inspector, Building, and Damper Tag.");
      return;
    }
    if (editing !== null) {
      setRecords((r) => r.map((rec, i) => (i === editing ? { ...form, id: rec.id } : rec)));
      setEditing(null);
    } else {
      setRecords((r) => [...r, { ...form, id: Date.now() }]);
    }
    setForm(initialForm);
    setView("list");
  };

  const handleEdit = (idx) => {
    setForm(records[idx]);
    setEditing(idx);
    setView("form");
  };

  const handleDelete = (idx) => {
    if (window.confirm("Delete this inspection record?")) {
      setRecords((r) => r.filter((_, i) => i !== idx));
      setView("list");
    }
  };

  const filtered = records.filter((r) => {
    const matchSearch =
      search === "" ||
      r.building?.toLowerCase().includes(search.toLowerCase()) ||
      r.inspector?.toLowerCase().includes(search.toLowerCase()) ||
      r.damperTag?.toLowerCase().includes(search.toLowerCase()) ||
      r.floor?.toLowerCase().includes(search.toLowerCase());
    const matchStatus = filterStatus === "All" || r.status === filterStatus;
    return matchSearch && matchStatus;
  });

  const statusColor = (s) => {
    if (s === "Pass") return "#22c55e";
    if (s === "Fail") return "#ef4444";
    if (s === "Needs Follow-Up") return "#f59e0b";
    return "#94a3b8";
  };

  const stats = {
    total: records.length,
    pass: records.filter((r) => r.status === "Pass").length,
    fail: records.filter((r) => r.status === "Fail").length,
    followUp: records.filter((r) => r.status === "Needs Follow-Up").length,
  };

  return (
    <div style={{ fontFamily: "'Georgia', 'Times New Roman', serif", minHeight: "100vh", background: "#000000", color: "#e8e0d4" }}>
      {/* Header */}
      <div style={{
        background: "#111111",
        borderBottom: "2px solid #c2410c",
        padding: "0",
      }}>
        <div style={{ maxWidth: 1100, margin: "0 auto", padding: "18px 24px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <svg width="36" height="36" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
  <path d="M18 33 C18 33 8 26 9 18 C10 13 14 11 13 6 C13 6 17 9 16 14 C16 14 19 11 19 7 C19 7 24 11 22 17 C22 17 25 15 24 11 C24 11 30 16 28 23 C26 29 22 33 18 33Z" fill="url(#flameGrad)" stroke="none"/>
  <path d="M18 33 C18 33 12 28 13 22 C14 18 17 17 16 13 C16 13 20 16 19 20 C19 20 22 18 21 22 C21 22 23 25 21 29 C20 31 19 33 18 33Z" fill="url(#innerFlame)" opacity="0.7"/>
  <defs>
    <linearGradient id="flameGrad" x1="18" y1="33" x2="18" y2="6" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#ff4500"/>
      <stop offset="40%" stop-color="#ff7700"/>
      <stop offset="80%" stop-color="#ffcc00"/>
      <stop offset="100%" stop-color="#fff5c0" stop-opacity="0.6"/>
    </linearGradient>
    <linearGradient id="innerFlame" x1="18" y1="33" x2="18" y2="13" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#fff" stop-opacity="0.9"/>
      <stop offset="100%" stop-color="#ffe066" stop-opacity="0.2"/>
    </linearGradient>
  </defs>
</svg>
            <div>
              <div style={{ fontSize: 20, fontWeight: "bold", letterSpacing: 1, color: "#ffffff" }}>FireDamper Pro</div>
              <div style={{ fontSize: 11, color: "#94a3b8", letterSpacing: 2, textTransform: "uppercase" }}>Inspection Catalogue System</div>
            </div>
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            <button onClick={() => { setView("list"); setEditing(null); }} style={navBtn(view === "list")}>📋 Records</button>
            <button onClick={() => { setForm(initialForm); setEditing(null); setView("form"); }} style={navBtn(view === "form")}>＋ New Inspection</button>
          </div>
        </div>
      </div>

      <div style={{ maxWidth: 1100, margin: "0 auto", padding: "24px 24px" }}>
        {/* Stats Bar */}
        {view === "list" && (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 12, marginBottom: 24 }}>
            {[
              { label: "Total Inspections", value: stats.total, color: "#ffffff", icon: "" },
              { label: "Passed", value: stats.pass, color: "#22c55e", icon: "" },
              { label: "Failed", value: stats.fail, color: "#ef4444", icon: "" },
              { label: "Follow-Up Needed", value: stats.followUp, color: "#f59e0b", icon: "" },
            ].map((s) => (
              <div key={s.label} style={{ background: "#111111", border: `1px solid ${s.color}33`, borderRadius: 10, padding: "16px 20px", textAlign: "center" }}>
                <div style={{ fontSize: 24 }}>{s.icon}</div>
                <div style={{ fontSize: 28, fontWeight: "bold", color: s.color, lineHeight: 1.1 }}>{s.value}</div>
                <div style={{ fontSize: 11, color: "#cbd5e1", marginTop: 4, letterSpacing: 0.5 }}>{s.label}</div>
              </div>
            ))}
          </div>
        )}

        {/* LIST VIEW */}
        {view === "list" && (
          <>
            <div style={{ display: "flex", gap: 12, marginBottom: 20, flexWrap: "wrap" }}>
              <input
                placeholder="🔍  Search by building, inspector, tag, floor..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={{ ...inputStyle, flex: 1, minWidth: 200 }}
              />
              <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} style={{ ...inputStyle, width: 180 }}>
                <option value="All">All Statuses</option>
                {PASS_FAIL.map((p) => <option key={p}>{p}</option>)}
              </select>
            </div>

            {filtered.length === 0 ? (
              <div style={{ textAlign: "center", padding: "60px 20px", color: "#4b5563" }}>
                                <div style={{ fontSize: 18, marginBottom: 8, color: "#cbd5e1" }}>No inspection records yet</div>
                <div style={{ fontSize: 13, color: "#cbd5e1" }}>Click <strong style={{ color: "#ffffff" }}>+ New Inspection</strong> to log your first damper inspection</div>
              </div>
            ) : (
              <div style={{ display: "grid", gap: 12 }}>
                {filtered.map((rec, idx) => (
                  <div key={rec.id} onClick={() => { setSelected(idx); setView("detail"); }}
                    style={{ background: "#111111", border: "1px solid #2a2a2a", borderRadius: 10, padding: "16px 20px", cursor: "pointer", display: "flex", alignItems: "center", gap: 16, transition: "border-color 0.2s" }}
                    onMouseEnter={(e) => e.currentTarget.style.borderColor = "#c2410c"}
                    onMouseLeave={(e) => e.currentTarget.style.borderColor = "#444"}
                  >
                    <div style={{ width: 10, height: 10, borderRadius: "50%", background: statusColor(rec.status), flexShrink: 0 }} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                        <span style={{ fontWeight: "bold", color: "#ffffff", fontSize: 15 }}>{rec.damperTag || "–"}</span>
                        <span style={{ fontSize: 12, color: "#94a3b8" }}>{rec.building}</span>
                        {rec.floor && <span style={{ fontSize: 12, color: "#64748b" }}>Floor {rec.floor}</span>}
                          </div>
                      <div style={{ fontSize: 12, color: "#64748b", marginTop: 4 }}>
                        {rec.type && <span style={{ marginRight: 12 }}>{rec.type}</span>}
                        {rec.date && <span style={{ marginRight: 12 }}>📅 {rec.date}</span>}
                        {rec.inspector && <span>👤 {rec.inspector}</span>}
                      </div>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      {rec.photoOpenPreview && <img src={rec.photoOpenPreview} alt="open" style={{ width: 40, height: 40, objectFit: "cover", borderRadius: 6, border: "1px solid #374151" }} />}
                      {rec.photoClosedPreview && <img src={rec.photoClosedPreview} alt="closed" style={{ width: 40, height: 40, objectFit: "cover", borderRadius: 6, border: "1px solid #374151" }} />}
                      <span style={{ padding: "3px 10px", borderRadius: 20, fontSize: 11, fontWeight: "bold", background: statusColor(rec.status) + "22", color: statusColor(rec.status), border: `1px solid ${statusColor(rec.status)}44` }}>
                        {rec.status || "—"}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {/* FORM VIEW */}
        {view === "form" && (
          <div style={{ background: "#111111", border: "1px solid #2a2a2a", borderRadius: 12, padding: "28px 32px" }}>
            <h2 style={{ margin: "0 0 24px", color: "#ffffff", fontSize: 18, letterSpacing: 0.5 }}>
              {editing !== null ? "✏️ Edit Inspection Record" : "＋ New Damper Inspection"}
            </h2>

            <Section title="📅 Inspection Details">
              <Row>
                <Field label="Date *" name="date" type="date" form={form} onChange={handleChange} />
                <TimeField form={form} onChange={handleChange} setForm={setForm} />
                <Field label="Inspector Name *" name="inspector" form={form} onChange={handleChange} placeholder="" />
              </Row>
            </Section>

            <Section title="🏢 Location">
              <Row>
                <Field label="Building / Property Name *" name="building" form={form} onChange={handleChange} placeholder="" />
                <Field label="Floor / Level" name="floor" form={form} onChange={handleChange} placeholder="" />
              </Row>
            </Section>

            <Section title="Damper Information">
              <Row>
                <Field label="Damper Tag / ID *" name="damperTag" form={form} onChange={handleChange} placeholder="" />
                <SelectField label="Damper Type" name="type" options={DAMPER_TYPES} form={form} onChange={handleChange} />
                <SelectField label="Actuator Type" name="actuator" options={ACTUATOR_TYPES} form={form} onChange={handleChange} />
                <Field label="Width (inches)" name="width" type="number" form={form} onChange={handleChange} placeholder="" />
                <Field label="Height (inches)" name="height" type="number" form={form} onChange={handleChange} placeholder="" />
              </Row>
            </Section>

            <Section title="🔍 Inspection Results">
              <Row>
                <SelectField label="Overall Status" name="status" options={PASS_FAIL} form={form} onChange={handleChange} />
                <SelectField label="Accessible for Inspection" name="accessible" options={["Yes", "No", "Partially"]} form={form} onChange={handleChange} />
                <SelectField label="Fusible Link" name="fusibleLink" options={["Present", "Missing", "Corroded", "N/A"]} form={form} onChange={handleChange} />
              </Row>
              <Row>
                <SelectField label="Blade Condition" name="blade" options={["Clean", "Dusty", "Damaged", "Corroded", "Obstructed"]} form={form} onChange={handleChange} />
              </Row>
              <div style={{ marginTop: 12 }}>
                <label style={labelStyle}>Notes / Deficiencies</label>
                <textarea
                  name="notes"
                  value={form.notes}
                  onChange={handleChange}
                  placeholder="Describe any deficiencies, observations, or follow-up actions required..."
                  rows={4}
                  style={{ ...inputStyle, width: "100%", resize: "vertical" }}
                />
              </div>
            </Section>

            <Section title="📷 Photos">
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 20 }}>
                <PhotoUpload label="Access Door" preview={form.photoAccessDoorPreview} inputRef={accessDoorRef} onChange={(e) => handlePhoto(e, "photoAccessDoor")} />
                <PhotoUpload label="Damper OPEN" preview={form.photoOpenPreview} inputRef={openRef} onChange={(e) => handlePhoto(e, "photoOpen")} />
                <PhotoUpload label="Damper CLOSED" preview={form.photoClosedPreview} inputRef={closedRef} onChange={(e) => handlePhoto(e, "photoClosed")} />
              </div>
            </Section>

            <Section title="🎥 Video">
              <VideoUpload
                videoName={form.videoName}
                videoPreview={form.videoPreview}
                inputRef={videoRef}
                onChange={handleVideo}
                onClear={() => setForm((f) => ({ ...f, video: null, videoPreview: null, videoName: "" }))}
              />
            </Section>

            <div style={{ display: "flex", gap: 12, marginTop: 28, justifyContent: "flex-end" }}>
              <button onClick={() => { setView("list"); setEditing(null); setForm(initialForm); }} style={secondaryBtn}>Cancel</button>
              <button onClick={handleSubmit} style={primaryBtn}>{editing !== null ? "💾 Save Changes" : "✅ Save Inspection"}</button>
            </div>
          </div>
        )}

        {/* DETAIL VIEW */}
        {view === "detail" && selected !== null && records[selected] && (() => {
          const rec = records[selected];
          return (
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20 }}>
                <button onClick={() => setView("list")} style={secondaryBtn}>← Back</button>
                <button onClick={() => handleEdit(selected)} style={secondaryBtn}>✏️ Edit</button>
                <button onClick={() => handleDelete(selected)} style={{ ...secondaryBtn, color: "#ef4444", borderColor: "#ef444444" }}>🗑 Delete</button>
                <span style={{ marginLeft: "auto", padding: "4px 14px", borderRadius: 20, fontWeight: "bold", fontSize: 13, background: statusColor(rec.status) + "22", color: statusColor(rec.status), border: `1px solid ${statusColor(rec.status)}55` }}>
                  {rec.status || "No Status"}
                </span>
              </div>

              <div style={{ background: "#111111", border: "1px solid #2a2a2a", borderRadius: 12, padding: "28px 32px" }}>
                <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 24 }}>
                  <div>
                    <div style={{ fontSize: 24, fontWeight: "bold", color: "#ffffff" }}>{rec.damperTag || "Unnamed Damper"}</div>
                    <div style={{ fontSize: 14, color: "#94a3b8", marginTop: 4 }}>{rec.building}{rec.floor ? ` · Floor ${rec.floor}` : ""}</div>
                  </div>
                  <div style={{ textAlign: "right", fontSize: 13, color: "#64748b" }}>
                    <div>{rec.date} {rec.timeHour && rec.timeMinute ? `${rec.timeHour}:${rec.timeMinute} ${rec.timeAmPm}` : ""}</div>
                    <div style={{ marginTop: 4 }}>👤 {rec.inspector}</div>
                  </div>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 12, marginBottom: 24 }}>
                  {[
                    ["Damper Type", rec.type],
                    ["Actuator", rec.actuator],
                    ["Size", rec.width && rec.height ? `${rec.width}" × ${rec.height}"` : "—"],
                    ["Accessible", rec.accessible],
                    ["Fusible Link", rec.fusibleLink],
                    ["Blade Condition", rec.blade],
                  ].map(([k, v]) => (
                    <div key={k} style={{ background: "#0a0a0a", borderRadius: 8, padding: "12px 14px" }}>
                      <div style={{ fontSize: 10, color: "#4b5563", textTransform: "uppercase", letterSpacing: 1 }}>{k}</div>
                      <div style={{ fontSize: 14, color: "#e2e8f0", marginTop: 4, fontWeight: "500" }}>{v || "—"}</div>
                    </div>
                  ))}
                </div>

                {rec.notes && (
                  <div style={{ background: "#0a0a0a", borderRadius: 8, padding: "14px 16px", marginBottom: 24 }}>
                    <div style={{ fontSize: 10, color: "#4b5563", textTransform: "uppercase", letterSpacing: 1, marginBottom: 8 }}>Notes / Deficiencies</div>
                    <div style={{ fontSize: 14, color: "#cbd5e1", lineHeight: 1.6 }}>{rec.notes}</div>
                  </div>
                )}

                {(rec.photoOpenPreview || rec.photoClosedPreview) && (
                  <div>
                    <div style={{ fontSize: 11, color: "#4b5563", textTransform: "uppercase", letterSpacing: 1, marginBottom: 12 }}>Inspection Photos</div>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                      {rec.photoOpenPreview && (
                        <div>
                          <div style={{ fontSize: 12, color: "#f59e0b", marginBottom: 6 }}>▶ Damper OPEN</div>
                          <img src={rec.photoOpenPreview} alt="Open" style={{ width: "100%", borderRadius: 8, border: "1px solid #374151" }} />
                        </div>
                      )}
                      {rec.photoClosedPreview && (
                        <div>
                          <div style={{ fontSize: 12, color: "#60a5fa", marginBottom: 6 }}>◼ Damper CLOSED</div>
                          <img src={rec.photoClosedPreview} alt="Closed" style={{ width: "100%", borderRadius: 8, border: "1px solid #374151" }} />
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {rec.photoAccessDoorPreview && (
                  <div style={{ marginTop: 20 }}>
                    <div style={{ fontSize: 11, color: "#4b5563", textTransform: "uppercase", letterSpacing: 1, marginBottom: 10 }}>Access Door Photo</div>
                    <img src={rec.photoAccessDoorPreview} alt="Access Door" style={{ width: "100%", maxWidth: 400, borderRadius: 8, border: "1px solid #374151" }} />
                  </div>
                )}

                {rec.videoPreview && (
                  <div style={{ marginTop: 20 }}>
                    <div style={{ fontSize: 11, color: "#4b5563", textTransform: "uppercase", letterSpacing: 1, marginBottom: 10 }}>Inspection Video</div>
                    <video
                      src={rec.videoPreview}
                      controls
                      style={{ width: "100%", borderRadius: 8, border: "1px solid #374151", background: "#000", maxHeight: 400 }}
                    />
                    {rec.videoName && <div style={{ fontSize: 11, color: "#4b5563", marginTop: 6 }}>📎 {rec.videoName}</div>}
                  </div>
                )}
              </div>
            </div>
          );
        })()}
      </div>
    </div>
  );
}

// --- Sub-components ---

function Section({ title, children }) {
  return (
    <div style={{ marginBottom: 24 }}>
      <div style={{ fontSize: 12, fontWeight: "bold", color: "#ffffff", textTransform: "uppercase", letterSpacing: 1.5, marginBottom: 12, paddingBottom: 6, borderBottom: "1px solid #333" }}>{title}</div>
      {children}
    </div>
  );
}

function Row({ children }) {
  return <div style={{ display: "grid", gridTemplateColumns: `repeat(${children.length || 1}, 1fr)`, gap: 14, marginBottom: 14 }}>{children}</div>;
}

function Field({ label, name, form, onChange, type = "text", placeholder = "" }) {
  return (
    <div>
      <label style={labelStyle}>{label}</label>
      <input name={name} type={type} value={form[name] || ""} onChange={onChange} placeholder={placeholder} style={inputStyle} />
    </div>
  );
}

function SelectField({ label, name, options, form, onChange }) {
  return (
    <div>
      <label style={labelStyle}>{label}</label>
      <select name={name} value={form[name] || ""} onChange={onChange} style={inputStyle}>
        <option value="">— Select —</option>
        {options.map((o) => <option key={o} value={o}>{o}</option>)}
      </select>
    </div>
  );
}

function PhotoUpload({ label, preview, inputRef, onChange }) {
  return (
    <div>
      <label style={labelStyle}>{label}</label>
      <div
        onClick={() => inputRef.current?.click()}
        style={{ border: "2px dashed #374151", borderRadius: 8, minHeight: 140, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", overflow: "hidden", background: "#0a0a0a", transition: "border-color 0.2s" }}
        onMouseEnter={(e) => e.currentTarget.style.borderColor = "#c2410c"}
        onMouseLeave={(e) => e.currentTarget.style.borderColor = "#374151"}
      >
        {preview ? (
          <img src={preview} alt={label} style={{ width: "100%", maxHeight: 200, objectFit: "cover" }} />
        ) : (
          <div style={{ textAlign: "center", color: "#cbd5e1" }}>
            <div style={{ fontSize: 28 }}>📷</div>
            <div style={{ fontSize: 12, marginTop: 6 }}>Click to take photo</div>
          </div>
        )}
      </div>
      <input ref={inputRef} type="file" accept="image/*" capture="environment" onChange={onChange} style={{ display: "none" }} />
    </div>
  );
}

function VideoUpload({ videoName, videoPreview, inputRef, onChange, onClear }) {
  return (
    <div>
      <div
        onClick={() => !videoPreview && inputRef.current?.click()}
        style={{
          border: "2px dashed #374151",
          borderRadius: 8,
          minHeight: 120,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          cursor: videoPreview ? "default" : "pointer",
          overflow: "hidden",
          background: "#0a0a0a",
          transition: "border-color 0.2s",
          padding: videoPreview ? 0 : 16,
        }}
        onMouseEnter={(e) => { if (!videoPreview) e.currentTarget.style.borderColor = "#c2410c"; }}
        onMouseLeave={(e) => { if (!videoPreview) e.currentTarget.style.borderColor = "#374151"; }}
      >
        {videoPreview ? (
          <video src={videoPreview} controls style={{ width: "100%", maxHeight: 260, display: "block", background: "#000" }} />
        ) : (
          <div style={{ textAlign: "center", color: "#cbd5e1" }}>
            <div style={{ fontSize: 32 }}>🎥</div>
            <div style={{ fontSize: 12, marginTop: 6 }}>Click to record video</div>
            <div style={{ fontSize: 11, color: "#94a3b8", marginTop: 4 }}>MP4, MOV, AVI supported</div>
          </div>
        )}
      </div>
      {videoName && (
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 8 }}>
          <span style={{ fontSize: 12, color: "#64748b" }}>📎 {videoName}</span>
          <button onClick={onClear} type="button" style={{ background: "transparent", border: "none", color: "#ef4444", cursor: "pointer", fontSize: 12 }}>✕ Remove</button>
        </div>
      )}
      <input ref={inputRef} type="file" accept="video/*" capture="environment" onChange={onChange} style={{ display: "none" }} />
    </div>
  );
}

function TimeField({ form, onChange, setForm }) {
  return (
    <div>
      <label style={labelStyle}>Time</label>
      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
        <select name="timeHour" value={form.timeHour || ""} onChange={onChange}
          style={{ ...inputStyle, width: 70, textAlign: "center" }}>
          <option value="">HH</option>
          {HOURS.map((h) => <option key={h} value={h}>{h}</option>)}
        </select>
        <span style={{ color: "#64748b", fontWeight: "bold", fontSize: 16 }}>:</span>
        <select name="timeMinute" value={form.timeMinute || ""} onChange={onChange}
          style={{ ...inputStyle, width: 70, textAlign: "center" }}>
          <option value="">MM</option>
          {MINUTES.map((m) => <option key={m} value={m}>{m}</option>)}
        </select>
        <div style={{ display: "flex", borderRadius: 7, overflow: "hidden", border: "1px solid #374151", flexShrink: 0 }}>
          {["AM", "PM"].map((period) => (
            <button
              key={period}
              type="button"
              onClick={() => setForm((f) => ({ ...f, timeAmPm: period }))}
              style={{
                padding: "9px 14px",
                fontSize: 12,
                fontWeight: "bold",
                fontFamily: "inherit",
                cursor: "pointer",
                border: "none",
                letterSpacing: 0.5,
                background: form.timeAmPm === period ? "#c2410c" : "#131720",
                color: form.timeAmPm === period ? "#fff" : "#64748b",
                transition: "background 0.15s, color 0.15s",
              }}
            >
              {period}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}


const inputStyle = {
  width: "100%",
  background: "#0a0a0a",
  border: "1px solid #374151",
  borderRadius: 7,
  padding: "9px 12px",
  color: "#e2e8f0",
  fontSize: 13,
  fontFamily: "inherit",
  boxSizing: "border-box",
  outline: "none",
};

const labelStyle = {
  display: "block",
  fontSize: 11,
  color: "#b0bec5",
  textTransform: "uppercase",
  letterSpacing: 0.8,
  marginBottom: 6,
};

const primaryBtn = {
  background: "#c2410c",
  color: "#fff",
  border: "none",
  borderRadius: 8,
  padding: "10px 22px",
  fontSize: 13,
  fontFamily: "inherit",
  cursor: "pointer",
  fontWeight: "bold",
  letterSpacing: 0.5,
};

const secondaryBtn = {
  background: "transparent",
  color: "#94a3b8",
  border: "1px solid #374151",
  borderRadius: 8,
  padding: "9px 18px",
  fontSize: 13,
  fontFamily: "inherit",
  cursor: "pointer",
};

const navBtn = (active) => ({
  background: active ? "#c2410c" : "transparent",
  color: active ? "#fff" : "#94a3b8",
  border: `1px solid ${active ? "#c2410c" : "#374151"}`,
  borderRadius: 7,
  padding: "8px 16px",
  fontSize: 13,
  fontFamily: "inherit",
  cursor: "pointer",
});
