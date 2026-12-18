import React, { useState } from 'react';
import { IMAGE_CATEGORIES, COLORING_IMAGES } from '../data/coloringImages';

function ImageGallery({ onSelectImage, onImportImage, onBackHome }) {
  const [selectedCategory, setSelectedCategory] = useState('All');

  const filteredImages =
    selectedCategory === 'All'
      ? COLORING_IMAGES
      : COLORING_IMAGES.filter((img) => img.category === selectedCategory);

  return (
    <main className="gallery-page">
      <div className="page-top-bar">
        <div>
          <h2 className="page-title">🖍️ Choose a Picture to Colour</h2>
          <p className="page-subtitle">Tap any picture below to start colouring!</p>
        </div>
        <div className="top-bar-actions">
          <button type="button" className="btn btn-secondary" onClick={onImportImage}>
            📸 Import JPG
          </button>
          <button type="button" className="btn btn-outline" onClick={onBackHome}>
            🏠 Back Home
          </button>
        </div>
      </div>

      <div className="category-tabs" role="tablist" aria-label="Picture categories">
        {IMAGE_CATEGORIES.map((category) => (
          <button
            key={category}
            type="button"
            role="tab"
            aria-selected={selectedCategory === category}
            className={`category-pill ${selectedCategory === category ? 'active' : ''}`}
            onClick={() => setSelectedCategory(category)}
          >
            {category}
          </button>
        ))}
      </div>

      <div className="image-grid">
        {filteredImages.map((image) => (
          <button
            key={image.id}
            type="button"
            className="image-card"
            onClick={() => onSelectImage(image)}
          >
            <div className="image-card-preview">
              <svg
                viewBox={image.viewBox}
                className="preview-svg"
                aria-hidden="true"
              >
                {image.regions.map((region) => {
                  const ShapeTag = region.tag;
                  return (
                    <ShapeTag
                      key={region.id}
                      {...region.attrs}
                      fill={region.fillable ? '#FFFFFF' : region.fixedFill || 'none'}
                      stroke="#1F2937"
                      strokeWidth="4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  );
                })}
              </svg>
            </div>
            <div className="image-card-info">
              <span className="image-card-title">{image.title}</span>
              <span className="image-category-tag">{image.category}</span>
            </div>
          </button>
        ))}
      </div>
    </main>
  );
}

export default ImageGallery;
