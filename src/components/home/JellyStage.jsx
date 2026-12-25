import JellyPreview from '../3d/JellyPreview';
import { jellyDragProps } from '../3d/jellyDrag';

export default function JellyStage({ stageRef, theme, label, active, origin, children }) {
  return (
    <div className="jelly-section-area" data-jelly-copy-area={origin}>
      <div
        ref={stageRef}
        className="jelly-section-stage"
        role="img"
        aria-label={`${label} jelly. Drag to split off a copy.`}
        {...jellyDragProps(label, theme)}
      >
        {active ? (
          <span
            className="jelly-fallback"
            data-shape={theme.shape}
            style={{ '--jelly-fill': theme.jellyColor, '--jelly-rim': theme.rimColor }}
          />
        ) : <JellyPreview theme={theme} className="jelly-section-preview" />}
      </div>
      {children}
    </div>
  );
}
