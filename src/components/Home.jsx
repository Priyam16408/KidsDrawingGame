import React from 'react';

function Home({ onNavigate, artworkCount }) {
  return (
    <main className="home-page">
      <section className="hero-banner">
        <div className="hero-badge">✨ Welcome Young Creators! ✨</div>
        <h2 className="hero-heading">
          What would you like to create today?
        </h2>
        <p className="hero-subtext">
          Pick a fun picture to colour or grab your paintbrush to draw anything you imagine!
        </p>
      </section>

      <section className="home-cards" aria-label="Game modes">
        <button
          type="button"
          className="mode-card mode-card-colour"
          onClick={() => onNavigate('gallery')}
        >
          <div className="mode-card-emoji" aria-hidden="true">🖍️</div>
          <h3 className="mode-card-title">Colour the Pictures</h3>
          <p className="mode-card-desc">
            Choose from animals, fruits, flowers, rockets, cars &amp; rainbows and tap to fill them with bright colours!
          </p>
          <span className="mode-card-cta">Start Colouring →</span>
        </button>

        <button
          type="button"
          className="mode-card mode-card-draw"
          onClick={() => onNavigate('drawing')}
        >
          <div className="mode-card-emoji" aria-hidden="true">✏️</div>
          <h3 className="mode-card-title">Draw Your Own Picture</h3>
          <p className="mode-card-desc">
            Use pencils, colourful brushes, and erasers on a big blank canvas to make your own masterpiece!
          </p>
          <span className="mode-card-cta">Start Drawing →</span>
        </button>

        <button
          type="button"
          className="mode-card mode-card-import"
          onClick={() => onNavigate('import')}
        >
          <div className="mode-card-emoji" aria-hidden="true">📸</div>
          <h3 className="mode-card-title">Import &amp; Paint JPG</h3>
          <p className="mode-card-desc">
            Upload your own JPG picture or colouring sheet, fill or brush colours onto it, and download it!
          </p>
          <span className="mode-card-cta">Upload &amp; Paint →</span>
        </button>
      </section>

      <section className="home-gallery-strip">
        <div className="gallery-strip-text">
          <span className="strip-icon" aria-hidden="true">🌟</span>
          <div>
            <strong>My Completed Artwork Gallery</strong>
            <p>
              {artworkCount === 0
                ? 'Save your coloured pictures and drawings to see them here!'
                : `You have saved ${artworkCount} awesome ${artworkCount === 1 ? 'artwork' : 'artworks'}! Keep Creating!`}
            </p>
          </div>
        </div>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => onNavigate('artworks')}
        >
          🖼️ View My Art ({artworkCount})
        </button>
      </section>
    </main>
  );
}

export default Home;
