import { useRef } from 'react';
import JellyPreview from '../3d/JellyPreview';

export default function JellyFragments({ fragments, onMove, onMerge, onSplit, onMerged }) {
  const drag = useRef(null);

  const start = (event, fragment) => {
    if (event.button !== 0) return;
    const area = event.currentTarget.parentElement.getBoundingClientRect();
    drag.current = {
      id: fragment.id, pointerId: event.pointerId, x: event.clientX, y: event.clientY, area,
      originX: fragment.x, originY: fragment.y, moved: false,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const move = (event, id) => {
    const gesture = drag.current;
    if (gesture?.id !== id || gesture.pointerId !== event.pointerId) return;
    if (Math.hypot(event.clientX - gesture.x, event.clientY - gesture.y) < 8 && !gesture.moved) return;
    gesture.moved = true;
    const { area } = gesture;
    onMove(id, (event.clientX - area.left) / area.width, (event.clientY - area.top) / area.height);
  };

  const finish = (event, piece) => {
    const gesture = drag.current;
    if (gesture?.id !== piece.id || gesture.pointerId !== event.pointerId) return;
    drag.current = null;
    if (event.type !== 'pointerup') return;
    const distance = Math.hypot(event.clientX - gesture.x, event.clientY - gesture.y);
    if (!gesture.moved && distance < 8) return;
    const { area } = gesture;
    if (Math.abs(event.clientX - area.left - area.width / 2) < area.width * 0.22 &&
        Math.abs(event.clientY - area.top - area.height / 2) < area.height * 0.24) {
      onMerge(piece.id);
      return;
    }
    if (distance >= 38) {
      onMove(piece.id, gesture.originX, gesture.originY);
      onSplit(piece, (event.clientX - area.left) / area.width, (event.clientY - area.top) / area.height);
    }
  };

  return fragments.map((fragment) => (
    <div
      className={`jelly-fragment ${fragment.merging ? 'jelly-fragment-merging' : fragment.settling ? 'jelly-fragment-settling' : ''}`}
      key={fragment.id}
      aria-hidden={fragment.merging}
      style={{ left: `${fragment.x * 100}%`, top: `${fragment.y * 100}%` }}
      onTransitionEnd={(event) => {
        if (fragment.merging && event.propertyName === 'opacity' && event.target.classList.contains('jelly-model-preview')) onMerged(fragment.id);
      }}
      onPointerDown={(event) => start(event, fragment)}
      onPointerMove={(event) => move(event, fragment.id)}
      onPointerUp={(event) => finish(event, fragment)}
      onPointerCancel={(event) => finish(event, fragment)}
      onLostPointerCapture={(event) => finish(event, fragment)}
    >
      <JellyPreview theme={fragment.theme} />
      <span className="jelly-fragment-label">{fragment.label}</span>
    </div>
  ));
}
