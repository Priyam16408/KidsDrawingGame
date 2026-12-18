import React, { useState, useRef } from 'react';
import ColorPalette from './ColorPalette';
import { BRUSH_SIZES, ENCOURAGING_MESSAGES } from '../data/colors';

const CANVAS_WIDTH = 900;
const CANVAS_HEIGHT = 580;
const MAX_HISTORY = 25;
const FILL_TOLERANCE = 38;

function hexToRgb(hex) {
  const clean = hex.replace('#', '');
  const num = parseInt(clean, 16);
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

function colorsMatch(data, idx, targetR, targetG, targetB, tolerance) {
  return (
    Math.abs(data[idx] - targetR) <= tolerance &&
    Math.abs(data[idx + 1] - targetG) <= tolerance &&
    Math.abs(data[idx + 2] - targetB) <= tolerance
  );
}

/**
 * Iterative scanline flood-fill on canvas ImageData so JPEG compression
 * noise inside closed regions fills cleanly without stack overflow.
 */
function floodFillCanvas(ctx, startX, startY, fillHex, tolerance = FILL_TOLERANCE) {
  const width = ctx.canvas.width;
  const height = ctx.canvas.height;
  const x0 = Math.floor(startX);
  const y0 = Math.floor(startY);

  if (x0 < 0 || x0 >= width || y0 < 0 || y0 >= height) return false;

  const imageData = ctx.getImageData(0, 0, width, height);
  const { data } = imageData;
  const startIdx = (y0 * width + x0) * 4;

  const targetR = data[startIdx];
  const targetG = data[startIdx + 1];
  const targetB = data[startIdx + 2];
  const { r: fillR, g: fillG, b: fillB } = hexToRgb(fillHex);

  if (
    Math.abs(targetR - fillR) <= 4 &&
    Math.abs(targetG - fillG) <= 4 &&
    Math.abs(targetB - fillB) <= 4
  ) {
    return false;
  }

  const visited = new Uint8Array(width * height);
  const stack = [[x0, y0]];

  while (stack.length > 0) {
    const [cx, cy] = stack.pop();
    let x = cx;

    while (
      x >= 0 &&
      !visited[cy * width + x] &&
      colorsMatch(data, (cy * width + x) * 4, targetR, targetG, targetB, tolerance)
    ) {
      x -= 1;
    }
    x += 1;

    let spanAbove = false;
    let spanBelow = false;

    while (
      x < width &&
      !visited[cy * width + x] &&
      colorsMatch(data, (cy * width + x) * 4, targetR, targetG, targetB, tolerance)
    ) {
      const pixelPos = cy * width + x;
      const idx = pixelPos * 4;
      visited[pixelPos] = 1;
      data[idx] = fillR;
      data[idx + 1] = fillG;
      data[idx + 2] = fillB;
      data[idx + 3] = 255;

      if (cy > 0) {
        const abovePos = (cy - 1) * width + x;
        const aboveMatches =
          !visited[abovePos] &&
          colorsMatch(data, abovePos * 4, targetR, targetG, targetB, tolerance);
        if (!spanAbove && aboveMatches) {
          stack.push([x, cy - 1]);
          spanAbove = true;
        } else if (spanAbove && !aboveMatches) {
          spanAbove = false;
        }
      }

      if (cy < height - 1) {
        const belowPos = (cy + 1) * width + x;
        const belowMatches =
          !visited[belowPos] &&
          colorsMatch(data, belowPos * 4, targetR, targetG, targetB, tolerance);
        if (!spanBelow && belowMatches) {
          stack.push([x, cy + 1]);
          spanBelow = true;
        } else if (spanBelow && !belowMatches) {
          spanBelow = false;
        }
      }

      x += 1;
    }
  }

  ctx.putImageData(imageData, 0, 0);
  return true;
}

function ImportedImageCanvas({
  selectedColor,
  onSelectColor,
  onBackHome,
  onSaveArtwork,
}) {
  const canvasRef = useRef(null);
  const fileInputRef = useRef(null);
  const isDrawingRef = useRef(false);
  const originalSnapshotRef = useRef(null);
  const historyRef = useRef([]);
  const historyIndexRef = useRef(-1);

  const [hasImage, setHasImage] = useState(false);
  const [imageName, setImageName] = useState('');
  const [activeTool, setActiveTool] = useState('fill');
  const [brushSize, setBrushSize] = useState(BRUSH_SIZES[1].size);
  const [historyMeta, setHistoryMeta] = useState({ index: 0, length: 0 });
  const [statusMessage, setStatusMessage] = useState(
    'Upload any JPG picture, then tap to fill or paint colours on it!'
  );
  const [isCelebrating, setIsCelebrating] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const pushSnapshot = (ctx) => {
    const snapshot = ctx.getImageData(0, 0, ctx.canvas.width, ctx.canvas.height);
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

  const loadImageFile = (file) => {
    if (!file) return;

    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    const isValidExt = /\.(jpe?g|png|webp)$/i.test(file.name);
    if (!validTypes.includes(file.type) && !isValidExt) {
      setErrorMessage('Please choose a JPG, JPEG, PNG, or WebP image file.');
      return;
    }

    setErrorMessage('');
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();

    img.onload = () => {
      const canvas = canvasRef.current;
      if (!canvas) {
        URL.revokeObjectURL(objectUrl);
        return;
      }
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const scale = Math.min(canvas.width / img.width, canvas.height / img.height);
      const drawWidth = img.width * scale;
      const drawHeight = img.height * scale;
      const offsetX = (canvas.width - drawWidth) / 2;
      const offsetY = (canvas.height - drawHeight) / 2;

      ctx.drawImage(img, offsetX, offsetY, drawWidth, drawHeight);
      URL.revokeObjectURL(objectUrl);

      const baseSnapshot = ctx.getImageData(0, 0, canvas.width, canvas.height);
      originalSnapshotRef.current = baseSnapshot;
      historyRef.current = [baseSnapshot];
      historyIndexRef.current = 0;
      setHistoryMeta({ index: 0, length: 1 });

      const cleanTitle = file.name.replace(/\.[^/.]+$/, '');
      setImageName(cleanTitle || 'My Picture');
      setHasImage(true);
      setIsCelebrating(false);
      setStatusMessage(
        'Great! Tap any space with the Fill Bucket or switch to Brush to paint!'
      );
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      setErrorMessage('Could not load that image. Please try another JPG file.');
    };

    img.src = objectUrl;
  };

  const handleFileChange = (e) => {
    const file = e.target.files && e.target.files[0];
    loadImageFile(file);
    e.target.value = '';
  };

  const getCanvasPoint = (clientX, clientY) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    return {
      x: (clientX - rect.left) * (canvas.width / rect.width),
      y: (clientY - rect.top) * (canvas.height / rect.height),
    };
  };

  const announceEncouragement = () => {
    const nextMsg =
      ENCOURAGING_MESSAGES[Math.floor(Math.random() * ENCOURAGING_MESSAGES.length)];
    setStatusMessage(nextMsg);
  };

  const handlePointerStart = (clientX, clientY) => {
    if (!hasImage) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    const { x, y } = getCanvasPoint(clientX, clientY);

    setIsCelebrating(false);

    if (activeTool === 'fill') {
      const changed = floodFillCanvas(ctx, x, y, selectedColor);
      if (changed) {
        pushSnapshot(ctx);
        announceEncouragement();
      }
      return;
    }

    const strokeColor = activeTool === 'eraser' ? '#FFFFFF' : selectedColor;
    isDrawingRef.current = true;
    ctx.strokeStyle = strokeColor;
    ctx.fillStyle = strokeColor;
    ctx.lineWidth = brushSize;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    ctx.beginPath();
    ctx.arc(x, y, brushSize / 2, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const handlePointerMove = (clientX, clientY) => {
    if (!isDrawingRef.current || activeTool === 'fill') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    const { x, y } = getCanvasPoint(clientX, clientY);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const stopStroke = () => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    ctx.closePath();
    pushSnapshot(ctx);
    announceEncouragement();
  };

  const handleSelectColor = (hex) => {
    onSelectColor(hex);
    if (activeTool === 'eraser') {
      setActiveTool('fill');
    }
  };

  const handleUndo = () => {
    if (historyIndexRef.current <= 0) return;
    historyIndexRef.current -= 1;
    const ctx = canvasRef.current.getContext('2d', { willReadFrequently: true });
    ctx.putImageData(historyRef.current[historyIndexRef.current], 0, 0);
    setHistoryMeta({
      index: historyIndexRef.current,
      length: historyRef.current.length,
    });
    setStatusMessage('Stepped back one change!');
  };

  const handleRedo = () => {
    if (historyIndexRef.current >= historyRef.current.length - 1) return;
    historyIndexRef.current += 1;
    const ctx = canvasRef.current.getContext('2d', { willReadFrequently: true });
    ctx.putImageData(historyRef.current[historyIndexRef.current], 0, 0);
    setHistoryMeta({
      index: historyIndexRef.current,
      length: historyRef.current.length,
    });
    setStatusMessage('Restored your change!');
  };

  const handleResetImage = () => {
    if (!originalSnapshotRef.current || !canvasRef.current) return;
    const ctx = canvasRef.current.getContext('2d', { willReadFrequently: true });
    ctx.putImageData(originalSnapshotRef.current, 0, 0);
    pushSnapshot(ctx);
    setIsCelebrating(false);
    setStatusMessage('Restored your original imported picture!');
  };

  const handleSaveToGallery = () => {
    if (!hasImage || !canvasRef.current) return;
    const dataUrl = canvasRef.current.toDataURL('image/png');
    onSaveArtwork({
      title: imageName || 'Painted Photo',
      type: 'Painted JPG',
      dataUrl,
    });
    setIsCelebrating(true);
    setStatusMessage(`🌟 Amazing! Saved "${imageName}" to My Art Gallery!`);
  };

  const handleDownload = () => {
    if (!hasImage || !canvasRef.current) return;
    const link = document.createElement('a');
    link.href = canvasRef.current.toDataURL('image/jpeg', 0.94);
    const safeName = (imageName || 'painted-picture')
      .toLowerCase()
      .replace(/[^a-z0-9-_]+/g, '-');
    link.download = `${safeName}-painted.jpg`;
    link.click();
    setIsCelebrating(true);
    setStatusMessage('🎉 Great Job! Your painted JPG image has been downloaded!');
  };

  return (
    <main className="studio-page">
      <div className="page-top-bar">
        <div>
          <h2 className="page-title">
            📸 Import &amp; Paint {hasImage ? `: ${imageName}` : 'Your Picture'}
          </h2>
          <p className="page-subtitle">
            Upload a JPG colouring sheet or photo, fill or paint with colours, and download it!
          </p>
        </div>
        <button type="button" className="btn btn-outline" onClick={onBackHome}>
          🏠 Back Home
        </button>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept=".jpg,.jpeg,image/jpeg,image/png,image/webp"
        className="hidden-file-input"
        onChange={handleFileChange}
      />

      <div className={`feedback-banner ${isCelebrating ? 'celebrating' : ''}`} role="status">
        <span>{errorMessage || statusMessage}</span>
      </div>

      <div className="studio-layout">
        <aside className="studio-sidebar">
          <ColorPalette
            selectedColor={selectedColor}
            onSelectColor={handleSelectColor}
            disabled={activeTool === 'eraser'}
          />

          <div className="drawing-toolbar">
            <div className="toolbar-section">
              <h3 className="panel-title">🧰 Paint Tools</h3>
              <div className="tool-buttons tool-buttons-three">
                <button
                  type="button"
                  className={`tool-btn ${activeTool === 'fill' ? 'active' : ''}`}
                  onClick={() => setActiveTool('fill')}
                  disabled={!hasImage}
                >
                  <span aria-hidden="true">🪣</span> Fill
                </button>
                <button
                  type="button"
                  className={`tool-btn ${activeTool === 'brush' ? 'active' : ''}`}
                  onClick={() => setActiveTool('brush')}
                  disabled={!hasImage}
                >
                  <span aria-hidden="true">🖌️</span> Brush
                </button>
                <button
                  type="button"
                  className={`tool-btn ${activeTool === 'eraser' ? 'active' : ''}`}
                  onClick={() => setActiveTool('eraser')}
                  disabled={!hasImage}
                >
                  <span aria-hidden="true">🧽</span> Eraser
                </button>
              </div>
            </div>

            {activeTool !== 'fill' && (
              <div className="toolbar-section">
                <h3 className="panel-title">📏 Brush Size</h3>
                <div className="size-buttons">
                  {BRUSH_SIZES.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      className={`size-btn ${brushSize === item.size ? 'active' : ''}`}
                      onClick={() => setBrushSize(item.size)}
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
            )}

            <div className="toolbar-section">
              <h3 className="panel-title">✨ Actions</h3>
              <div className="action-buttons">
                <button
                  type="button"
                  className="btn btn-celebrate"
                  onClick={() => fileInputRef.current?.click()}
                >
                  📁 {hasImage ? 'Upload Another JPG' : 'Choose JPG Image'}
                </button>
                <button
                  type="button"
                  className="btn btn-soft"
                  onClick={handleUndo}
                  disabled={!hasImage || historyMeta.index <= 0}
                >
                  ↩️ Undo
                </button>
                <button
                  type="button"
                  className="btn btn-soft"
                  onClick={handleRedo}
                  disabled={!hasImage || historyMeta.index >= historyMeta.length - 1}
                >
                  ↪️ Redo
                </button>
                <button
                  type="button"
                  className="btn btn-danger-soft"
                  onClick={handleResetImage}
                  disabled={!hasImage}
                >
                  🔄 Reset
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={handleSaveToGallery}
                  disabled={!hasImage}
                >
                  🖼️ Save Art
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={handleDownload}
                  disabled={!hasImage}
                >
                  ⬇️ Download JPG
                </button>
              </div>
            </div>
          </div>
        </aside>

        <section className="canvas-stage" aria-label="Imported image painting area">
          <div
            className="drawing-board import-board"
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              const droppedFile = e.dataTransfer.files && e.dataTransfer.files[0];
              loadImageFile(droppedFile);
            }}
          >
            {!hasImage && (
              <div className="import-empty-overlay">
                <div className="import-empty-icon" aria-hidden="true">📸</div>
                <h3>Import a JPG Image to Paint!</h3>
                <p>
                  Choose a black-and-white colouring page or any JPG photo from your computer or tablet.
                </p>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => fileInputRef.current?.click()}
                >
                  📁 Select JPG Picture
                </button>
              </div>
            )}

            <canvas
              ref={canvasRef}
              width={CANVAS_WIDTH}
              height={CANVAS_HEIGHT}
              className={`drawing-canvas ${
                !hasImage
                  ? 'canvas-hidden'
                  : activeTool === 'fill'
                  ? 'cursor-fill'
                  : activeTool === 'eraser'
                  ? 'cursor-eraser'
                  : 'cursor-pencil'
              }`}
              onMouseDown={(e) => handlePointerStart(e.clientX, e.clientY)}
              onMouseMove={(e) => handlePointerMove(e.clientX, e.clientY)}
              onMouseUp={stopStroke}
              onMouseLeave={stopStroke}
              onTouchStart={(e) => {
                if (e.touches && e.touches[0]) {
                  handlePointerStart(e.touches[0].clientX, e.touches[0].clientY);
                }
              }}
              onTouchMove={(e) => {
                if (e.touches && e.touches[0]) {
                  handlePointerMove(e.touches[0].clientX, e.touches[0].clientY);
                }
              }}
              onTouchEnd={stopStroke}
            />
          </div>
        </section>
      </div>
    </main>
  );
}

export default ImportedImageCanvas;
