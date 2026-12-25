export function jellyDragProps(label, theme) {
  return {
    'data-jelly-drag': label,
    'data-shape': theme.shape,
    'data-color': theme.jellyColor,
    'data-rim': theme.rimColor,
    'data-split': theme.split ?? 0,
  };
}
