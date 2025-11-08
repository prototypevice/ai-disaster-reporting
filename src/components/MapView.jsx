import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { useEffect, useState, useRef } from "react";

// Fix default marker icons not showing in React
import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

delete L.Icon.Default.prototype._getIconUrl;

L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

export default function MapView() {
  // Persisted reports (localStorage) or initial sample reports
  const initialReports = [
    {
      id: 1,
      type: "Flood",
      severity: "Severe",
      position: [14.6, 121.0],
      notes: "Water level rising fast near the river.",
      image: null,
    },
    {
      id: 2,
      type: "Earthquake",
      severity: "Moderate",
      position: [14.55, 121.03],
      notes: "Minor shaking felt in residential area.",
      image: null,
    },
  ];

  const [reports, setReports] = useState([]);

  // temporary state for creating a new report
  const [creatingPos, setCreatingPos] = useState(null); // {lat, lng}
  const [form, setForm] = useState({ type: "Hazard", severity: "Mild", notes: "", image: null });
  const fileInputRef = useRef(null);

  // Function to color markers by severity
  // (Removed unused getSeverityColor helper) severity color mapping is handled by createMarkerIcon

  // Create custom colored markers
  // Create colored marker icons (use more visible pin graphics)
  const markerColorUrl = (colorName) =>
    `https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-${colorName}.png`;

  const createMarkerIcon = (severity) => {
    // map severity to color names supported by the marker set
    const mapColor = {
      Severe: "red",
      Moderate: "orange",
      Mild: "green",
    }[severity]
      || "blue";

    return new L.Icon({
      iconUrl: markerColorUrl(mapColor),
      iconSize: [25, 41],
      iconAnchor: [12, 41],
      popupAnchor: [1, -34],
      shadowUrl: markerShadow,
      shadowSize: [41, 41],
    });
  };

  // Save reports whenever they change
  // Load reports from backend on mount; fall back to localStorage/sample
  useEffect(() => {
    let mounted = true;
    async function load() {
      try {
  const res = await fetch('/api/reports/');
        const text = await res.text();
        let data;
        try { data = text ? JSON.parse(text) : {}; } catch (_) { throw new Error(text || 'Invalid response'); }
        if (!res.ok) throw new Error(data && data.error ? data.error : 'failed');
        if (!mounted) return;
        setReports(data.reports || []);
      } catch (err) {
        try {
          const raw = localStorage.getItem('ai_reports_v1');
          setReports(raw ? JSON.parse(raw) : initialReports);
        } catch (e) {
          setReports(initialReports);
        }
      }
    }
    load();
    return () => { mounted = false; };
  }, []);

  // Action log to record agent actions (persisted)
  const pushActionLog = (entry) => {
    try {
      const raw = localStorage.getItem("ai_actions_v1");
      const arr = raw ? JSON.parse(raw) : [];
      arr.unshift(entry);
      localStorage.setItem("ai_actions_v1", JSON.stringify(arr));
    } catch (e) {
      console.error("Failed to write action log", e);
    }
  };

  const handleRemove = (id) => {
    if (!confirm("Remove this report?")) return;
    // local removal only; server-side delete is not implemented yet
    setReports((prev) => prev.filter((r) => r.id !== id));
    pushActionLog({ type: "remove", id, time: Date.now() });
  };

  const handleAgentAction = async (report, action) => {
    // simple simulated agent actions
    const label = action === "notify_family" ? "Notify family" : action === "notify_authorities" ? "Report to authorities" : action;
    // we can prompt the user for contact details (simulated)
    const contact = prompt(`Enter contact (phone/email) to ${label.toLowerCase()} for report id ${report.id}:`, "");
    if (contact === null) return; // cancelled

    // record the action in an action log and show a confirmation
    pushActionLog({ type: action, reportId: report.id, contact: contact || null, time: Date.now() });
    alert(`${label} action queued. (simulated)`);
  };

  // Click handler component to capture map clicks
  function ClickHandler() {
    useMapEvents({
      click(e) {
        setCreatingPos({ lat: e.latlng.lat, lng: e.latlng.lng });
        // reset form
        setForm({ type: "Hazard", severity: "Mild", notes: "", image: null });
        // focus file input later when form is open
      },
    });
    return null;
  }

  const submitReport = async (e) => {
    e.preventDefault();
    if (!creatingPos) return;

    const token = localStorage.getItem('adr_token');
    if (!token) {
      alert('You must be signed in to create reports.');
      return;
    }

    try {
  const res = await fetch('/api/reports/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ type: form.type, severity: form.severity, position: [creatingPos.lat, creatingPos.lng], notes: form.notes, image: form.image }),
      });
      const text = await res.text();
      let data;
      try { data = text ? JSON.parse(text) : {}; } catch (_) { throw new Error(text || 'Invalid response from server'); }
      if (!res.ok) throw new Error(data && data.error ? data.error : 'create failed');
      // server returns created report (with id and username)
      if (data.report) setReports((prev) => [data.report, ...prev]);
      setCreatingPos(null);
    } catch (err) {
      console.error('Create report failed', err);
      alert('Failed to create report: ' + (err.message || 'unknown'));
    }
  };

  const handleFile = (file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setForm((f) => ({ ...f, image: reader.result }));
    };
    reader.readAsDataURL(file);
  };

  return (
    <div style={{ height: "100%", width: "100%", position: "relative" }}>
      <MapContainer center={[14.6, 121.0]} zoom={12} style={{ height: "100%", width: "100%" }}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <ClickHandler />

        {reports.map((report) => (
          <Marker key={report.id} position={report.position} icon={createMarkerIcon(report.severity)}>
            <Popup>
              <div style={{ maxWidth: 300 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div>
                    <b style={{ fontSize: 16 }}>🚨 {report.type}</b>
                    <div style={{ fontSize: 12, color: "#666" }}>{report.severity}</div>
                    <div style={{ fontSize: 12, color: "#444", marginTop: 6 }}>Reported by: <strong>{report.username || report.user || 'Anonymous'}</strong></div>
                  </div>
                  <div>
                    <button onClick={() => handleRemove(report.id)} style={{ marginLeft: 8, padding: "4px 8px" }}>Remove</button>
                  </div>
                </div>

                <div style={{ marginTop: 8, fontSize: 13 }}>{report.notes}</div>

                {report.image && (
                  <div style={{ marginTop: 8 }}>
                    <img src={report.image} alt="report" style={{ width: "100%", borderRadius: 6 }} />
                  </div>
                )}

                <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
                  <button onClick={() => handleAgentAction(report, "notify_family")} style={{ padding: "6px 8px" }}>
                    Notify family
                  </button>
                  <button onClick={() => handleAgentAction(report, "notify_authorities")} style={{ padding: "6px 8px" }}>
                    Report to authorities
                  </button>
                  <button onClick={() => handleAgentAction(report, "text_relatives")} style={{ padding: "6px 8px" }}>
                    Text relatives
                  </button>
                </div>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>

      {/* Form overlay shown when user clicks map */}
      {creatingPos && (
        <div
          style={{
            position: "absolute",
            right: 16,
            top: 80,
            zIndex: 1200,
            background: "white",
            padding: 12,
            borderRadius: 8,
            boxShadow: "0 6px 18px rgba(0,0,0,0.12)",
            width: 320,
          }}
        >
          <h4 style={{ margin: "0 0 8px 0" }}>Create Hazard Report</h4>
          <form onSubmit={submitReport}>
            <label style={{ display: "block", marginBottom: 6 }}>
              Type
              <input
                value={form.type}
                onChange={(e) => setForm((f) => ({ ...f, type: e.target.value }))}
                style={{ width: "100%", padding: 6, marginTop: 4 }}
              />
            </label>

            <label style={{ display: "block", marginBottom: 6 }}>
              Severity
              <select
                value={form.severity}
                onChange={(e) => setForm((f) => ({ ...f, severity: e.target.value }))}
                style={{ width: "100%", padding: 6, marginTop: 4 }}
              >
                <option>Mild</option>
                <option>Moderate</option>
                <option>Severe</option>
              </select>
            </label>

            <label style={{ display: "block", marginBottom: 6 }}>
              Notes
              <textarea
                value={form.notes}
                onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
                style={{ width: "100%", padding: 6, marginTop: 4 }}
              />
            </label>

            <label style={{ display: "block", marginBottom: 6 }}>
              Photo (optional)
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={(e) => handleFile(e.target.files?.[0])}
                style={{ display: "block", marginTop: 6 }}
              />
            </label>

            {form.image && (
              <div style={{ marginBottom: 8 }}>
                <img src={form.image} alt="preview" style={{ width: "100%", borderRadius: 6 }} />
              </div>
            )}

            <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
              <button type="button" onClick={() => setCreatingPos(null)} style={{ padding: "6px 12px" }}>
                Cancel
              </button>
              <button type="submit" style={{ padding: "6px 12px", background: "#0078ff", color: "white", border: "none", borderRadius: 6 }}>
                Create
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
