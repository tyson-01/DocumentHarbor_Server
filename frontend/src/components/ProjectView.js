import React from 'react';
import '../styles/ProjectView.css';

function ProjectView({ projectName, currentImage }) {

  const imageUrl = currentImage
    ? `http://localhost:5000/projects/images/${encodeURIComponent(currentImage.url)}?t=$`
    : null;

  return (
    <div className="project-view">
      <h1>Hello World!</h1>
      <p>project.name: {projectName}</p>
      <p>currentImage.name: {currentImage.name}</p>
      <div className="image-container">
        {currentImage ? (
          <img
            src={imageUrl} 
            alt={currentImage.name}
            className="project-image"
          />
        ) : (
          <p>No images available</p>
        )}
      </div>
    </div>
  );
}

export default ProjectView;
