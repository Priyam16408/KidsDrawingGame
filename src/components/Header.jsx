import React from 'react';

function Header({ currentPage, onNavigate, artworkCount }) {
  return (
    <header className="app-header">
      <div className="header-inner">
        <button
          type="button"
          className="brand-button"
          onClick={() => onNavigate('home')}
          aria-label="Go to Little Artists Home"
        >
          <span className="brand-icon" aria-hidden="true">🎨</span>
          <div className="brand-text">
            <h1 className="brand-title">Little Artists</h1>
            <p className="brand-subtitle">Colour, Draw &amp; Create!</p>
          </div>
        </button>

        <nav className="header-nav" aria-label="Main navigation">
          {currentPage !== 'home' && (
            <button
              type="button"
              className="nav-btn nav-btn-home"
              onClick={() => onNavigate('home')}
            >
              <span aria-hidden="true">🏠</span> Home
            </button>
          )}

          <button
            type="button"
            className={`nav-btn ${
              currentPage === 'gallery' || currentPage === 'coloring' ? 'active' : ''
            }`}
            onClick={() => onNavigate('gallery')}
          >
            <span aria-hidden="true">🖍️</span> Colour Pictures
          </button>

          <button
            type="button"
            className={`nav-btn ${currentPage === 'drawing' ? 'active' : ''}`}
            onClick={() => onNavigate('drawing')}
          >
            <span aria-hidden="true">✏️</span> Draw Picture
          </button>

          <button
            type="button"
            className={`nav-btn ${currentPage === 'import' ? 'active' : ''}`}
            onClick={() => onNavigate('import')}
          >
            <span aria-hidden="true">📸</span> Import JPG
          </button>

          <button
            type="button"
            className={`nav-btn ${currentPage === 'artworks' ? 'active' : ''}`}
            onClick={() => onNavigate('artworks')}
          >
            <span aria-hidden="true">🖼️</span> My Art
            {artworkCount > 0 && <span className="badge-count">{artworkCount}</span>}
          </button>
        </nav>
      </div>
    </header>
  );
}

export default Header;
