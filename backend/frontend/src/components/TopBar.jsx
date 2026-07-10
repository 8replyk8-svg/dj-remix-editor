export default function TopBar({ projectName }) {
  return (
    <header className="topbar">
      <div className="topbar-left">
        <span className="kowod-logo">Kowod</span>
        <span className="project-name">{projectName}</span>
        <span className="autosave-dot" title="Guardado automatico" />
      </div>
      <div className="topbar-right">
        <button className="icon-btn" title="Deshacer">↺</button>
        <button className="icon-btn" title="Rehacer">↻</button>
        <button className="btn-primary">Exportar</button>
        <button className="icon-btn" title="Configuracion">⚙</button>
      </div>
    </header>
  );
}
