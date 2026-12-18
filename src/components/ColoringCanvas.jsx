import React, { useState, useRef } from 'react';
import ColorPalette from './ColorPalette';
import { ENCOURAGING_MESSAGES } from '../data/colors';

function ColoringCanvas({
  image,
  selectedColor,
  onSelectColor,
  onBackToGallery,
  onSaveArtwork,
}) {
  const [regionColors, setRegionColors] = useState({});
  const [history, setHistory] = useState([{}]);
  const [historyIndex, setHistoryIndex] = useState(0);
  const [feedbackMessage, setFeedbackMessage] = useState('Tap any part of the picture to colour it!');
  const [isCelebrating, setIsCelebrating] = useState(false);

  const svgRef = useRef(null);

  const fillableRegions = image.regions.filter((region) => region.fillable);
  const coloredCount = Object.values(regionColors).filter(
    (color) => color && color !== '#FFFFFF'
  ).length;

  const showRandomEncouragement = (customMessage) => {
    if (customMessage) {
      setFeedbackMessage(customMessage);
      return;
    }
    const nextMsg =
      ENCOURAGING_MESSAGES[Math.floor(Math.random() * ENCOURAGING_MESSAGES.length)];
    setFeedbackMessage(nextMsg);
  };

  const handleRegionClick = (region) => {
    if (!region.fillable) return;

    const updatedColors = {
      ...regionColors,
      [region.id]: selectedColor,
    };

    const nextHistory = history.slice(0, historyIndex + 1);
    nextHistory.push(updatedColors);

    setRegionColors(updatedColors);
    setHistory(nextHistory);
    setHistoryIndex(nextHistory.length - 1);
    setIsCelebrating(false);
    showRandomEncouragement();
  };

  const handleUndo = () => {
    if (historyIndex <= 0) return;
    const prevIndex = historyIndex - 1;
    setHistoryIndex(prevIndex);
    setRegionColors(history[prevIndex]);
    setFeedbackMessage('Stepped back one colour!');
  };

  const handleReset = () => {
    const nextHistory = history.slice(0, historyIndex + 1);
    nextHistory.push({});
    setRegionColors({});
    setHistory(nextHistory);
    setHistoryIndex(nextHistory.length - 1);
    setIsCelebrating(false);
    setFeedbackMessage('Fresh canvas! Ready to colour again!');
  };

  const exportSvgToPng = (callback) => {
    const svgElement = svgRef.current;
    if (!svgElement) return;

    const clonedSvg = svgElement.cloneNode(true);
    clonedSvg.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    clonedSvg.setAttribute('width', '800');
    clonedSvg.setAttribute('height', '640');

    const svgData = new XMLSerializer().serializeToString(clonedSvg);
    const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);

    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 800;
      canvas.height = 640;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      callback(canvas.toDataURL('image/png'));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
    };
    img.src = url;
  };

  const handleDownload = () => {
    exportSvgToPng((pngDataUrl) => {
      const link = document.createElement('a');
      link.href = pngDataUrl;
      link.download = `${image.id}-coloured.png`;
      link.click();
      setIsCelebrating(true);
      setFeedbackMessage(`🎉 Great Job! Your ${image.title} was downloaded!`);
    });
  };

  const handleSave = () => {
    exportSvgToPng((pngDataUrl) => {
      onSaveArtwork({
        title: image.title,
        type: 'Coloured',
        dataUrl: pngDataUrl,
      });
      setIsCelebrating(true);
      setFeedbackMessage(`🌟 Amazing! Saved "${image.title}" to My Art Gallery!`);
    });
  };

  const handleCelebrate = () => {
    setIsCelebrating(true);
    setFeedbackMessage(`🎉 Superstar Artist! Your ${image.title} looks wonderful!`);
  };

  return (
    <main className="studio-page">
      <div className="page-top-bar">
        <div>
          <h2 className="page-title">🖍️ Colouring: {image.title}</h2>
          <p className="page-subtitle">
            {coloredCount} of {fillableRegions.length} parts coloured
          </p>
        </div>
        <button type="button" className="btn btn-outline" onClick={onBackToGallery}>
          ← Back to Pictures
        </button>
      </div>

      <div className={`feedback-banner ${isCelebrating ? 'celebrating' : ''}`} role="status">
        <span>{feedbackMessage}</span>
      </div>

      <div className="studio-layout">
        <aside className="studio-sidebar">
          <ColorPalette
            selectedColor={selectedColor}
            onSelectColor={onSelectColor}
          />

          <div className="active-color-preview">
            <span>Selected Colour:</span>
            <span
              className="active-color-chip"
              style={{ backgroundColor: selectedColor }}
            />
          </div>

          <div className="studio-actions-panel">
            <h3 className="panel-title">✨ Picture Actions</h3>
            <div className="action-buttons">
              <button
                type="button"
                className="btn btn-soft"
                onClick={handleUndo}
                disabled={historyIndex <= 0}
              >
                ↩️ Undo
              </button>
              <button
                type="button"
                className="btn btn-danger-soft"
                onClick={handleReset}
              >
                🔄 Reset
              </button>
              <button
                type="button"
                className="btn btn-celebrate"
                onClick={handleCelebrate}
              >
                🌟 I&apos;m Done!
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleSave}
              >
                🖼️ Save Art
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={handleDownload}
              >
                ⬇️ Download PNG
              </button>
            </div>
          </div>
        </aside>

        <section className="canvas-stage" aria-label="Colouring canvas area">
          <div className="svg-board">
            <svg
              ref={svgRef}
              viewBox={image.viewBox}
              className="coloring-svg"
              role="img"
              aria-label={`Colouring picture of ${image.title}`}
            >
              {image.regions.map((region) => {
                const ShapeTag = region.tag;
                const fillColor = region.fillable
                  ? regionColors[region.id] || '#FFFFFF'
                  : region.fixedFill || 'none';

                return (
                  <ShapeTag
                    key={region.id}
                    {...region.attrs}
                    fill={fillColor}
                    stroke="#1F2937"
                    strokeWidth="4.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className={region.fillable ? 'fillable-region' : 'fixed-region'}
                    onClick={() => handleRegionClick(region)}
                  />
                );
              })}
            </svg>
          </div>
        </section>
      </div>
    </main>
  );
}

export default ColoringCanvas;
