import React, { useState, useRef, useEffect } from 'react';
import ColorPalette from './ColorPalette';
import DrawingToolbar from './DrawingToolbar';
import { BRUSH_SIZES, ENCOURAGING_MESSAGES } from '../data/colors';

const CANVAS_WIDTH = 900;
const CANVAS_HEIGHT = 560;
const MAX_HISTORY = 30;

function DrawingCanvas({
  selectedColor,
  onSelectColor,
  onBackHome,
  onSaveArtwork,
}) {
  const canvasRef = useRef(null);
  const isDrawingRef = useRef(false);
  const historyRef = useRef([]);
  const historyIndexRef = useRef(-1);

  const [activeTool, setActiveTool] = useState('pencil');
  const [brushSize, setBrushSize] = useState(BRUSH_SIZES[1].size);
  const [historyMeta, setHistoryMeta] = useState({ index: 0, length: 1 });
  const [statusMessage, setStatusMessage] = useState('Pick a colour and draw anything you like!');
  const [isCelebrating, setIsCelebrating] = useState(false);

  const saveSnapshot = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const snapshot = ctx.getImageData(0, 0, canvas.width, canvas.height);

    const trimmed = historyRef.current.slice(0, historyIndexRef.current + 1);
    trimmed.push(snapshot);

    if (trimmed.length > MAX_HISTORY) {
      trimmed.shift();
    }

    historyRef.current = trimmed;
    historyIndexRef.current = trimmed.length - 1;
    setHistoryMeta({
      index: historyIndexRef.current,
      length: trimmed.length,
    });
  };

  // Initialize white canvas once on mount
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    saveSnapshot();
  }, []);

  const getCanvasPoint = (clientX, clientY) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY,
    };
  };

  const startDrawing = (x, y) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const strokeColor = activeTool === 'eraser' ? '#FFFFFF' : selectedColor;

    isDrawingRef.current = true;
    setIsCelebrating(false);

    ctx.strokeStyle = strokeColor;
    ctx.fillStyle = strokeColor;
    ctx.lineWidth = brushSize;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Draw a dot on initial press so single taps also leave a mark
    ctx.beginPath();
    ctx.arc(x, y, brushSize / 2, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const drawMove = (x, y) => {
    if (!isDrawingRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const stopDrawing = () => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;

    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      ctx.closePath();
    }
    saveSnapshot();

    const nextMsg =
      ENCOURAGING_MESSAGES[Math.floor(Math.random() * ENCOURAGING_MESSAGES.length)];
    setStatusMessage(nextMsg);
  };

  // Mouse event handlers
  const handleMouseDown = (e) => {
    const { x, y } = getCanvasPoint(e.clientX, e.clientY);
    startDrawing(x, y);
  };

  const handleMouseMove = (e) => {
    const { x, y } = getCanvasPoint(e.clientX, e.clientY);
    drawMove(x, y);
  };

  // Touch event handlers for tablets and phones
  const handleTouchStart = (e) => {
    if (!e.touches || e.touches.length === 0) return;
    const touch = e.touches[0];
    const { x, y } = getCanvasPoint(touch.clientX, touch.clientY);
    startDrawing(x, y);
  };

  const handleTouchMove = (e) => {
    if (!e.touches || e.touches.length === 0) return;
    const touch = e.touches[0];
    const { x, y } = getCanvasPoint(touch.clientX, touch.clientY);
    drawMove(x, y);
  };

  const handleSelectColor = (hex) => {
    onSelectColor(hex);
    setActiveTool('pencil');
  };

  const handleUndo = () => {
    if (historyIndexRef.current <= 0) return;
    historyIndexRef.current -= 1;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    ctx.putImageData(historyRef.current[historyIndexRef.current], 0, 0);
    setHistoryMeta({
      index: historyIndexRef.current,
      length: historyRef.current.length,
    });
    setStatusMessage('Undid your last stroke!');
  };

  const handleRedo = () => {
    if (historyIndexRef.current >= historyRef.current.length - 1) return;
    historyIndexRef.current += 1;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    ctx.putImageData(historyRef.current[historyIndexRef.current], 0, 0);
    setHistoryMeta({
      index: historyIndexRef.current,
      length: historyRef.current.length,
    });
    setStatusMessage('Brought your stroke back!');
  };

  const handleClear = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    saveSnapshot();
    setIsCelebrating(false);
    setStatusMessage('Clean white paper! Start a brand new drawing!');
  };

  const handleSaveToGallery = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dataUrl = canvas.toDataURL('image/png');
    onSaveArtwork({
      title: `My Drawing ${new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      })}`,
      type: 'Drawing',
      dataUrl,
    });
    setIsCelebrating(true);
    setStatusMessage('🌟 Amazing Drawing! Saved to My Art Gallery!');
  };

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement('a');
    link.href = canvas.toDataURL('image/png');
    link.download = 'little-artists-drawing.png';
    link.click();
    setIsCelebrating(true);
    setStatusMessage('🎉 Great Job! Your drawing has been downloaded!');
  };

  return (
    <main className="studio-page">
      <div className="page-top-bar">
        <div>
          <h2 className="page-title">✏️ Draw Your Own Picture</h2>
          <p className="page-subtitle">
            {activeTool === 'eraser'
              ? `Eraser active (${brushSize}px)`
              : `Pencil active (${brushSize}px)`}
          </p>
        </div>
        <button type="button" className="btn btn-outline" onClick={onBackHome}>
          🏠 Back Home
        </button>
      </div>

      <div className={`feedback-banner ${isCelebrating ? 'celebrating' : ''}`} role="status">
        <span>{statusMessage}</span>
      </div>

      <div className="studio-layout">
        <aside className="studio-sidebar">
          <ColorPalette
            selectedColor={selectedColor}
            onSelectColor={handleSelectColor}
            disabled={activeTool === 'eraser'}
          />

          <DrawingToolbar
            activeTool={activeTool}
            onSelectTool={setActiveTool}
            brushSize={brushSize}
            onSelectBrushSize={setBrushSize}
            onUndo={handleUndo}
            onRedo={handleRedo}
            canUndo={historyMeta.index > 0}
            canRedo={historyMeta.index < historyMeta.length - 1}
            onClear={handleClear}
            onSaveToGallery={handleSaveToGallery}
            onDownload={handleDownload}
          />
        </aside>

        <section className="canvas-stage" aria-label="Freehand drawing canvas area">
          <div className="drawing-board">
            <canvas
              ref={canvasRef}
              width={CANVAS_WIDTH}
              height={CANVAS_HEIGHT}
              className={`drawing-canvas ${
                activeTool === 'eraser' ? 'cursor-eraser' : 'cursor-pencil'
              }`}
              onMouseDown={handleMouseDown}
              onMouseMove={handleMouseMove}
              onMouseUp={stopDrawing}
              onMouseLeave={stopDrawing}
              onTouchStart={handleTouchStart}
              onTouchMove={handleTouchMove}
              onTouchEnd={stopDrawing}
            />
          </div>
        </section>
      </div>
    </main>
  );
}

export default DrawingCanvas;
