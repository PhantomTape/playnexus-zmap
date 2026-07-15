import React, { useState } from 'react';
import './ScanPanel.css';

interface ScanPanelProps {
  onScanStart: (options: any) => void;
  onScanStop: () => void;
  isScanning: boolean;
  progress: number;
}

export const ScanPanel: React.FC<ScanPanelProps> = ({ onScanStart, onScanStop, isScanning, progress }) => {
  const [target, setTarget] = useState('192.168.1.0/24');
  const [ports, setPorts] = useState('');
  const [topPorts, setTopPorts] = useState(0);
  const [rate, setRate] = useState(1000);
  const [timeout, setTimeout] = useState(5);
  const [retries, setRetries] = useState(2);
  const [scanAllPorts, setScanAllPorts] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isScanning) {
      onScanStop();
    } else {
      onScanStart({
        target,
        ports: ports || undefined,
        topPorts: topPorts > 0 ? topPorts : undefined,
        rate,
        timeout,
        retries,
        scanAllPorts
      });
    }
  };

  return (
    <div className="scan-panel glass-panel">
      <h2 className="panel-title">ZMap Configuration</h2>
      <form onSubmit={handleSubmit} className="scan-form">
        <div className="form-group">
          <label className="form-label">Target (IP/CIDR)</label>
          <input type="text" value={target} onChange={(e) => setTarget(e.target.value)} placeholder="192.168.1.0/24" className="glass-input neon-input" disabled={isScanning} />
        </div>
        <div className="form-group">
          <label className="form-label">Ports (optional)</label>
          <input type="text" value={ports} onChange={(e) => setPorts(e.target.value)} placeholder="80,443,8080 or 1-1000" className="glass-input neon-input" disabled={isScanning} />
        </div>
        <div className="form-group">
          <label className="form-label">Top Ports: {topPorts}</label>
          <input type="range" min="0" max="1000" step="100" value={topPorts} onChange={(e) => setTopPorts(parseInt(e.target.value))} className="neon-slider" disabled={isScanning} />
        </div>
        <div className="form-group">
          <label className="form-label">Rate: {rate} packets/sec</label>
          <input type="range" min="100" max="10000" step="100" value={rate} onChange={(e) => setRate(parseInt(e.target.value))} className="neon-slider" disabled={isScanning} />
        </div>
        <div className="form-group">
          <label className="form-label">Timeout: {timeout}s</label>
          <input type="range" min="1" max="30" value={timeout} onChange={(e) => setTimeout(parseInt(e.target.value))} className="neon-slider" disabled={isScanning} />
        </div>
        <div className="form-group">
          <label className="form-label">Retries: {retries}</label>
          <input type="range" min="0" max="5" value={retries} onChange={(e) => setRetries(parseInt(e.target.value))} className="neon-slider" disabled={isScanning} />
        </div>
        <div className="form-group checkbox-group">
          <label className="checkbox-label">
            <input type="checkbox" checked={scanAllPorts} onChange={(e) => setScanAllPorts(e.target.checked)} disabled={isScanning} className="neon-checkbox" />
            <span>Scan All Ports</span>
          </label>
        </div>
        {isScanning && (
          <div className="progress-container">
            <div className="progress-bar">
              <div className="progress-fill" style={{ width: `${progress}%` }}></div>
            </div>
            <span className="progress-text">{progress}%</span>
          </div>
        )}
        <button type="submit" className={`scan-button neon-button ${isScanning ? 'pulsing' : ''}`}>
          {isScanning ? 'Stop Scan' : 'Start ZMap Scan'}
        </button>
      </form>
    </div>
  );
};

