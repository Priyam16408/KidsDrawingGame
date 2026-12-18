import React from 'react';
import { BRUSH_SIZES } from '../data/colors';

function DrawingToolbar({
  activeTool,
  onSelectTool,
  brushSize,
  onSelectBrushSize,
  onUndo,
  onRedo,
  canUndo,
  canRedo,
  onClear,
  onSaveToGallery,
  onDownload,
}) {
  return (
    <div className="drawing-toolbar">
      <div className="toolbar-section">
        <h3 className="panel-title">🧰 Tools</h3>
        <div className="tool-buttons">
          <button
            type="button"
            className={`tool-btn ${activeTool === 'pencil' ? 'active' : ''}`}
            onClick={() => onSelectTool('pencil')}
          >
            <span aria-hidden="true">✏️</span> Pencil
          </button>
          <button
            type="button"
            className={`tool-btn ${activeTool === 'eraser' ? 'active' : ''}`}
            onClick={() => onSelectTool('eraser')}
          >
            <span aria-hidden="true">🧽</span> Eraser
          </button>
        </div>
      </div>

      <div className="toolbar-section">
        <h3 className="panel-title">📏 Brush Size</h3>
        <div className="size-buttons">
          {BRUSH_SIZES.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`size-btn ${brushSize === item.size ? 'active' : ''}`}
              onClick={() => onSelectBrushSize(item.size)}
              aria-label={`${item.label} brush size`}
              aria-pressed={brushSize === item.size}
            >
              <span
                className="size-dot"
                style={{
                  width: `${Math.min(item.size, 26)}px`,
                  height: `${Math.min(item.size, 26)}px`,
                }}
              />
              <span className="size-label">{item.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="toolbar-section">
        <h3 className="panel-title">✨ Actions</h3>
        <div className="action-buttons">
          <button
            type="button"
            className="btn btn-soft"
            onClick={onUndo}
            disabled={!canUndo}
          >
            ↩️ Undo
          </button>
          <button
            type="button"
            className="btn btn-soft"
            onClick={onRedo}
            disabled={!canRedo}
          >
            ↪️ Redo
          </button>
          <button type="button" className="btn btn-danger-soft" onClick={onClear}>
            🗑️ Clear
          </button>
          <button type="button" className="btn btn-secondary" onClick={onSaveToGallery}>
            🖼️ Save Art
          </button>
          <button type="button" className="btn btn-primary" onClick={onDownload}>
            ⬇️ Download
          </button>
        </div>
      </div>
    </div>
  );
}

export default DrawingToolbar;
