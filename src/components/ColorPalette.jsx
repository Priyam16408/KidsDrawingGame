import React from 'react';
import { PALETTE_COLORS } from '../data/colors';

function ColorPalette({ selectedColor, onSelectColor, disabled = false }) {
  return (
    <div className="color-palette" role="group" aria-label="Colour palette">
      <h3 className="panel-title">🌈 Pick a Colour</h3>
      <div className="color-grid">
        {PALETTE_COLORS.map((color) => {
          const isSelected = selectedColor === color.hex && !disabled;
          const isWhite = color.hex === '#FFFFFF';

          return (
            <button
              key={color.name}
              type="button"
              className={`color-swatch ${isSelected ? 'selected' : ''} ${
                isWhite ? 'swatch-white' : ''
              }`}
              style={{ backgroundColor: color.hex }}
              onClick={() => onSelectColor(color.hex)}
              title={color.name}
              aria-label={`Select ${color.name} colour`}
              aria-pressed={isSelected}
            >
              {isSelected && (
                <span
                  className="swatch-check"
                  style={{ color: isWhite || color.hex === '#FACC15' ? '#1F2937' : '#FFFFFF' }}
                >
                  ✓
                </span>
              )}
              <span className="swatch-name">{color.name}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default ColorPalette;
