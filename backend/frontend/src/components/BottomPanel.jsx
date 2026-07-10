import { useState } from "react";

export default function BottomPanel({ selectedTrack, onApply }) {
  const [volume, setVolume] = useState(0);
  const [fadeIn, setFadeIn] = useState(0);
  const [fadeOut, setFadeOut] = useState(0);
  const [applying, setApplying] = useState(false);

  const disabled = !selectedTrack?.path;

  async function handleApply() {
    if (disabled) return;
    setApplying(true);
    try {
      await onApply({ volumeDb: volume, fadeInSec: fadeIn, fadeOutSec: fadeOut });
      setVolume(0);
      setFadeIn(0);
      setFadeOut(0);
    } finally {
      setApplying(false);
    }
  }

  return (
    <div className="bottom-panel">
      <div className="bottom-panel-title">
        {selectedTrack ? `Editando: ${selectedTrack.label}` : "Selecciona una pista para editarla"}
      </div>

      <div className="sliders-grid">
        <Slider label="Volumen" value={volume} min={-24} max={12} onChange={setVolume} disabled={disabled} suffix=" dB" />
        <Slider label="Fade In" value={fadeIn} min={0} max={10} step={0.5} onChange={setFadeIn} disabled={disabled} suffix="s" />
        <Slider label="Fade Out" value={fadeOut} min={0} max={10} step={0.5} onChange={setFadeOut} disabled={disabled} suffix="s" />
        <Slider label="Pitch" value={0} min={-12} max={12} disabled suffix=" st" note="Proximamente" />
        <Slider label="Tempo" value={0} min={-20} max={20} disabled suffix="%" note="Proximamente" />
        <Slider label="Ganancia" value={0} min={-24} max={12} disabled suffix=" dB" note="Proximamente" />
        <Slider label="EQ Graves" value={0} min={-12} max={12} disabled note="Proximamente" />
        <Slider label="EQ Medios" value={0} min={-12} max={12} disabled note="Proximamente" />
        <Slider label="EQ Agudos" value={0} min={-12} max={12} disabled note="Proximamente" />
        <Slider label="Reverb" value={0} min={0} max={100} disabled suffix="%" note="Proximamente" />
        <Slider label="Delay" value={0} min={0} max={100} disabled suffix="%" note="Proximamente" />
      </div>

      <button className="btn-apply" onClick={handleApply} disabled={disabled || applying}>
        {applying ? "Aplicando..." : "Aplicar"}
      </button>
    </div>
  );
}

function Slider({ label, value, min, max, step = 1, onChange, disabled, suffix = "", note }) {
  return (
    <div className={`slider-control ${disabled ? "slider-disabled" : ""}`}>
      <div className="slider-label-row">
        <span>{label}{note && <span className="slider-note"> ({note})</span>}</span>
        <span className="slider-value">{value}{suffix}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange && onChange(Number(e.target.value))}
      />
    </div>
  );
}
