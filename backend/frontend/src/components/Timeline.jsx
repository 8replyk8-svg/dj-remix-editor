import TrackRow from "./TrackRow";

export default function Timeline({
  tracks,
  duration,
  zoom,
  onDropOnTrack,
  onToggleMute,
  onToggleLock,
  onDuplicate,
  onReorder,
  onSelectTrack,
  selectedTrackId,
  registerWs,
}) {
  const pxPerSec = 40 * zoom;
  const totalWidth = Math.max((duration || 60) * pxPerSec, 600);

  const marks = [];
  const step = 5;
  const upper = duration || 60;
  for (let t = 0; t <= upper; t += step) {
    marks.push(t);
  }

  let draggingId = null;

  return (
    <div className="timeline">
      <div className="timeline-ruler-wrap">
        <div className="timeline-ruler" style={{ width: totalWidth }}>
          {marks.map((t) => (
            <span key={t} className="ruler-mark" style={{ left: t * pxPerSec }}>
              {Math.floor(t / 60)}:{String(Math.floor(t % 60)).padStart(2, "0")}
            </span>
          ))}
        </div>
      </div>

      <div className="timeline-tracks">
        {tracks.map((track) => (
          <TrackRow
            key={track.id}
            track={track}
            selected={selectedTrackId === track.id}
            pxPerSec={pxPerSec}
            onSelect={() => onSelectTrack(track.id)}
            onDropFile={(ref) => onDropOnTrack(track.id, ref)}
            onToggleMute={() => onToggleMute(track.id)}
            onToggleLock={() => onToggleLock(track.id)}
            onDuplicate={() => onDuplicate(track.id)}
            registerWs={(ws) => registerWs(track.id, ws)}
            onRowDragStart={() => { draggingId = track.id; }}
            onRowDrop={() => {
              if (draggingId && draggingId !== track.id) onReorder(draggingId, track.id);
              draggingId = null;
            }}
          />
        ))}
      </div>
    </div>
  );
}
