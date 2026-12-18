import React from 'react';

function ArtworkGallery({ artworks, onDeleteArtwork, onNavigate }) {
  const handleDownloadArtwork = (artwork) => {
    const link = document.createElement('a');
    link.href = artwork.dataUrl;
    link.download = `${artwork.title.toLowerCase().replace(/\s+/g, '-')}.png`;
    link.click();
  };

  return (
    <main className="artwork-gallery-page">
      <div className="page-top-bar">
        <div>
          <h2 className="page-title">🖼️ My Completed Artwork</h2>
          <p className="page-subtitle">
            Look at all the wonderful pictures you made! Keep Creating!
          </p>
        </div>
        <button
          type="button"
          className="btn btn-outline"
          onClick={() => onNavigate('home')}
        >
          🏠 Back Home
        </button>
      </div>

      {artworks.length === 0 ? (
        <div className="empty-gallery-card">
          <div className="empty-emoji" aria-hidden="true">🎨</div>
          <h3>Your Art Wall is Waiting!</h3>
          <p>
            Colour a picture or draw your own creation, then click &ldquo;Save Art&rdquo; to display it here!
          </p>
          <div className="empty-actions">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => onNavigate('gallery')}
            >
              🖍️ Colour a Picture
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => onNavigate('drawing')}
            >
              ✏️ Draw Picture
            </button>
          </div>
        </div>
      ) : (
        <div className="artwork-grid">
          {artworks.map((art) => (
            <article key={art.id} className="artwork-card">
              <div className="artwork-thumb-wrap">
                <img
                  src={art.dataUrl}
                  alt={art.title}
                  className="artwork-thumb"
                />
              </div>
              <div className="artwork-meta">
                <div className="artwork-title-row">
                  <h3>{art.title}</h3>
                  <span className="artwork-type-badge">{art.type}</span>
                </div>
                <p className="artwork-date">{art.createdAt}</p>
                <div className="artwork-actions">
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => handleDownloadArtwork(art)}
                  >
                    ⬇️ Download
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger-soft btn-sm"
                    onClick={() => onDeleteArtwork(art.id)}
                  >
                    🗑️ Remove
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}

export default ArtworkGallery;
