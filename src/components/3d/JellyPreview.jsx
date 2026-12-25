export default function JellyPreview({ theme, className = '' }) {
  return (
    <span
      aria-hidden="true"
      className={`jelly-model-preview ${className}`}
      data-shape={theme.shape}
      data-split={theme.split ?? 0}
      data-color={theme.jellyColor}
      data-rim={theme.rimColor}
      style={{ '--jelly-fill': theme.jellyColor, '--jelly-rim': theme.rimColor }}
    >
      <span className="jelly-fallback" data-shape={theme.shape} />
    </span>
  );
}
