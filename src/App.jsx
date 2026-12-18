import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import Home from './components/Home';
import ImageGallery from './components/ImageGallery';
import ColoringCanvas from './components/ColoringCanvas';
import DrawingCanvas from './components/DrawingCanvas';
import ImportedImageCanvas from './components/ImportedImageCanvas';
import ArtworkGallery from './components/ArtworkGallery';
import { PALETTE_COLORS } from './data/colors';
import './App.css';

const STORAGE_KEY = 'little-artists-artworks-v1';

function App() {
  const [currentPage, setCurrentPage] = useState('home');
  const [selectedColor, setSelectedColor] = useState(PALETTE_COLORS[0].hex);
  const [selectedImage, setSelectedImage] = useState(null);
  const [artworks, setArtworks] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(artworks));
    } catch {
      // Ignore storage quota errors safely
    }
  }, [artworks]);

  const handleSelectImage = (image) => {
    setSelectedImage(image);
    setCurrentPage('coloring');
  };

  const handleSaveArtwork = ({ title, type, dataUrl }) => {
    const newArtwork = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      title,
      type,
      dataUrl,
      createdAt: new Date().toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }),
    };
    setArtworks((prev) => [newArtwork, ...prev]);
  };

  const handleDeleteArtwork = (artworkId) => {
    setArtworks((prev) => prev.filter((item) => item.id !== artworkId));
  };

  return (
    <div className="app-shell">
      <Header
        currentPage={currentPage}
        onNavigate={setCurrentPage}
        artworkCount={artworks.length}
      />

      <div className="app-content">
        {currentPage === 'home' && (
          <Home onNavigate={setCurrentPage} artworkCount={artworks.length} />
        )}

        {currentPage === 'gallery' && (
          <ImageGallery
            onSelectImage={handleSelectImage}
            onImportImage={() => setCurrentPage('import')}
            onBackHome={() => setCurrentPage('home')}
          />
        )}

        {currentPage === 'coloring' && selectedImage && (
          <ColoringCanvas
            key={selectedImage.id}
            image={selectedImage}
            selectedColor={selectedColor}
            onSelectColor={setSelectedColor}
            onBackToGallery={() => setCurrentPage('gallery')}
            onSaveArtwork={handleSaveArtwork}
          />
        )}

        {currentPage === 'drawing' && (
          <DrawingCanvas
            selectedColor={selectedColor}
            onSelectColor={setSelectedColor}
            onBackHome={() => setCurrentPage('home')}
            onSaveArtwork={handleSaveArtwork}
          />
        )}

        {currentPage === 'import' && (
          <ImportedImageCanvas
            selectedColor={selectedColor}
            onSelectColor={setSelectedColor}
            onBackHome={() => setCurrentPage('home')}
            onSaveArtwork={handleSaveArtwork}
          />
        )}

        {currentPage === 'artworks' && (
          <ArtworkGallery
            artworks={artworks}
            onDeleteArtwork={handleDeleteArtwork}
            onNavigate={setCurrentPage}
          />
        )}
      </div>

      <footer className="app-footer">
        <p>🎨 Little Artists — Keep Creating &amp; Have Fun!</p>
      </footer>
    </div>
  );
}

export default App;
