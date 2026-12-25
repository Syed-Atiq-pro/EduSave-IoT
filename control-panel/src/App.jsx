import { useEffect, useState } from "react";
import { Activity, Camera, Fan, Lightbulb, Power, Wifi, WifiOff } from "lucide-react";

const DEFAULT_ESP32_URL = "http://192.168.1.100";

export default function App() {
  const [deviceUrl, setDeviceUrl] = useState(
    localStorage.getItem("esp32Url") || DEFAULT_ESP32_URL
  );
  const [urlInput, setUrlInput] = useState(deviceUrl);
  const [status, setStatus] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function refreshStatus() {
    try {
      const response = await fetch(`${deviceUrl}/api/status`, { signal: AbortSignal.timeout(2500) });
      if (!response.ok) throw new Error("ESP32 did not respond");
      const data = await response.json();
      setStatus(data);
      setError("");
    } catch {
      setStatus(null);
      setError("Cannot reach ESP32. Check Wi-Fi and the device IP address.");
    }
  }

  async function sendControl(payload) {
    setBusy(true);
    try {
      const response = await fetch(`${deviceUrl}/api/control`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(3000)
      });
      if (!response.ok) throw new Error("Command failed");
      await refreshStatus();
    } catch {
      setError("Command failed. Check that your phone and ESP32 are on the same Wi-Fi.");
    } finally {
      setBusy(false);
    }
  }

  function saveDeviceUrl() {
    const clean = urlInput.trim().replace(/\/+$/, "");
    if (!/^https?:\/\/[a-zA-Z0-9.-]+(:\d+)?$/.test(clean)) {
      setError("Enter a valid ESP32 address, for example http://192.168.1.50");
      return;
    }
    setDeviceUrl(clean);
    localStorage.setItem("esp32Url", clean);
    setError("");
  }

  useEffect(() => {
    refreshStatus();
    const timer = setInterval(refreshStatus, 1200);
    return () => clearInterval(timer);
  }, [deviceUrl]);

  const connected = Boolean(status?.connected);

  return (
    <main className="page">
      <header className="topbar">
        <div className="brand"><div className="brandIcon"><Camera size={21}/></div>
          <div><strong>PERSON DETECTION</strong><span>DFRobot ESP32-S3 AI Camera</span></div>
        </div>
        <div className={`connection ${connected ? "online" : "offline"}`}>
          {connected ? <Wifi size={16}/> : <WifiOff size={16}/>}
          {connected ? "Connected" : "Disconnected"}
        </div>
      </header>

      <section className="intro">
        <p className="eyebrow">DEVICE CONTROL PANEL</p>
        <h1>Detection status</h1>
        <p className="sub">Live person detection and relay control over your local Wi-Fi.</p>
      </section>

      {error && <div className="error">{error}</div>}

      <section className="grid">
        <article className="panel detection">
          <div className="panelHead"><span>PERSON DETECTION</span><Activity size={18}/></div>
          <div className={`detectIcon ${status?.personDetected ? "detected" : ""}`}><Camera size={32}/></div>
          <h2>{status?.personDetected ? "Person detected" : connected ? "No person detected" : "Waiting for device"}</h2>
          <p>{connected ? `Confidence: ${Math.round((status.confidence || 0) * 100)}%` : "Connect the ESP32 to view status"}</p>
          <div className="statusLine"><i className={status?.personDetected ? "active" : ""}/>{status?.personDetected ? "Detection active" : "Monitoring"}</div>
        </article>

        <article className="panel relay">
          <div className="panelHead"><span>FAN RELAY</span><Fan size={18}/></div>
          <div className={`relayIcon ${status?.relayOn ? "running" : ""}`}><Power size={30}/></div>
          <h2>{status?.relayOn ? "Fan is ON" : "Fan is OFF"}</h2>
          <p>Relay output · GPIO 43</p>
          <div className="buttonRow">
            <button disabled={!connected || busy} className="onButton" onClick={() => sendControl({ mode: "manual", relay: true })}>Turn ON</button>
            <button disabled={!connected || busy} className="offButton" onClick={() => sendControl({ mode: "manual", relay: false })}>Turn OFF</button>
          </div>
        </article>
      </section>

      <section className="panel modePanel">
        <div><div className="panelHead"><span>CONTROL MODE</span></div>
          <h2>{status?.mode || "—"} mode</h2>
          <p>{status?.mode === "AUTO" ? "The person detection result controls the relay." : "Use the website buttons to control the relay."}</p>
        </div>
        <div className="modeButtons">
          <button disabled={!connected || busy} className={status?.mode === "AUTO" ? "selected" : ""} onClick={() => sendControl({ mode: "auto" })}>AUTO</button>
          <button disabled={!connected || busy} className={status?.mode === "MANUAL" ? "selected" : ""} onClick={() => sendControl({ mode: "manual" })}>MANUAL</button>
        </div>
      </section>

      <section className="panel settings">
        <div className="panelHead"><span>ESP32 CONNECTION</span><Wifi size={18}/></div>
        <label htmlFor="deviceUrl">ESP32 IP address</label>
        <div className="urlRow">
          <input id="deviceUrl" value={urlInput} onChange={e => setUrlInput(e.target.value)} placeholder="http://192.168.1.50"/>
          <button onClick={saveDeviceUrl}>Save</button>
        </div>
        <p className="hint">Current device: {status?.ip || "Not connected"}</p>
      </section>

      <footer><Lightbulb size={15}/> Detection LED: GPIO 3 <span>·</span> Relay: GPIO 43</footer>
    </main>
  );
}