import React, { useEffect, useState, useRef } from 'react';
import '../styles/EditView.css';

function EditView({ 
  selectedProjectId, 
  currentImageName, 
  coordinates, 
  setCoordinates, 
  onEditingTheThumbnail 
}) {
  const [imageUrl, setImageUrl] = useState(null);
  const [image, setImage] = useState(null);
  const [imageSize, setImageSize] = useState({ width: 0, height: 0 });
  const [activePointIndex, setActivePointIndex] = useState(null);
  const canvasRef = useRef(null);
  const containerRef = useRef(null);

  /** 
   * Mark the thumbnail as being edited if the image ends with "_1.jpg".
   * (Requiring reload of ProjectThumbnailOverview.)
   */
  useEffect(() => {
    if (currentImageName.endsWith("_1.jpg")) {
      onEditingTheThumbnail(true);
    }
  }, []);

  /** 
   * Fetches the predecessor image data (URL & coordinates) from the backend.
   */
  useEffect(() => {
    const fetchImageData = async () => {
      try {
        const response = await fetch(`http://localhost:5000/projects/${selectedProjectId}/${currentImageName}/predecessor_image`);
        const data = await response.json();

        setImageUrl(data.url);
        setCoordinates(data.coordinates || [[0, 0], [0, 0], [0, 0], [0, 0]]);
      } catch (error) {
        console.error('Error fetching image data:', error);
      }
    };

    fetchImageData();
  }, []);

  /** 
   * Loads the image and calculates scaled dimensions for display.
   */
  useEffect(() => {
    if (!imageUrl) return;

    const img = new Image();
    img.src = `http://localhost:5000/projects/images/${encodeURIComponent(imageUrl)}`;

    img.onload = () => {
      // Constrain image to a max size while maintaining aspect ratio
      const MAX_WIDTH = 600;
      const MAX_HEIGHT = 600;
      const aspectRatio = img.width / img.height;
        
      let newWidth = img.width;
      let newHeight = img.height;
        
      if (newWidth > MAX_WIDTH) {
        newWidth = MAX_WIDTH;
        newHeight = newWidth / aspectRatio;
      }
        
      if (newHeight > MAX_HEIGHT) {
        newHeight = MAX_HEIGHT;
        newWidth = newHeight * aspectRatio;
      }

      setImage(img);
      setImageSize({ width: newWidth, height: newHeight });
    };
  }, [imageUrl]);
  

  /** 
   * Draws the image and draggable points on the canvas.
   */
  useEffect(() => {
    if (!image || !canvasRef.current || coordinates.length === 0) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');

    // Scale factors for mapping original image coordinates to displayed image
    const scaleFactorX = imageSize.width / image.width;
    const scaleFactorY = imageSize.height / image.height;

    // Clear and redraw image
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(image, 0, 0, imageSize.width, imageSize.height);

    // Draw points
    coordinates.forEach(([x, y], index) => {
      const scaledX = x * scaleFactorX;
      const scaledY = y * scaleFactorY;

      ctx.beginPath();
      ctx.arc(scaledX, scaledY, 10, 0, Math.PI * 2);
      ctx.fillStyle = activePointIndex === index ? 'blue' : 'red';
      ctx.fill();
      ctx.closePath();
    });
  }, [image, coordinates, imageSize, activePointIndex]);

  /** 
   * Handles mouse events for dragging points on the image.
   */
 useEffect(() => {
  if (!canvasRef.current || !image) return;

  const canvas = canvasRef.current;
  const scaleFactorX = imageSize.width / image.width;
  const scaleFactorY = imageSize.height / image.height;

  const handleMouseDown = (e) => {
    const rect = canvas.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    // Check if user clicked on any point
    coordinates.forEach(([x, y], index) => {
      const scaledX = x * scaleFactorX;
      const scaledY = y * scaleFactorY;
      const distance = Math.hypot(mouseX - scaledX, mouseY - scaledY);

      if (distance <= 10) {
        setActivePointIndex(index);
      }
    });
  };

  const handleMouseMove = (e) => {
    if (activePointIndex === null) return;

    const rect = canvas.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    // Convert mouse position to original image coordinates
    let rawX = Math.round(mouseX / scaleFactorX);
    let rawY = Math.round(mouseY / scaleFactorY);

    // Clamp values within image bounds
    rawX = Math.max(0, Math.min(rawX, image.width - 1));
    rawY = Math.max(0, Math.min(rawY, image.height - 1));

    // Update coordinate state
    setCoordinates((prev) => {
      const updatedCoords = [...prev];
      updatedCoords[activePointIndex] = [rawX, rawY];
      return updatedCoords;
    });
  };

  const handleMouseUp = () => {
    setActivePointIndex(null);
  };

  canvas.addEventListener('mousedown', handleMouseDown);
  canvas.addEventListener('mousemove', handleMouseMove);
  window.addEventListener('mouseup', handleMouseUp);

  return () => {
    canvas.removeEventListener('mousedown', handleMouseDown);
    canvas.removeEventListener('mousemove', handleMouseMove);
    window.removeEventListener('mouseup', handleMouseUp);
  };
}, [coordinates, image, imageSize, activePointIndex]);

  return (
    <div className="edit-view" ref={containerRef}>
      <h1>Edit Image: {currentImageName}</h1>

      {image ? (
        <canvas
          ref={canvasRef}
          width={imageSize.width}
          height={imageSize.height}
          style={{ cursor: activePointIndex !== null ? 'grabbing' : 'grab' }}
        />
      ) : (
        <p>Loading image and coordinates...</p>
      )}
      
      <div className="coordinate-display">
        <h3>Coordinate Positions:</h3>
        <ul>
          {coordinates.map(([x, y], index) => (
            <li key={index}>
              Point {index + 1}: [{x}, {y}]
            </li>
          ))}
        </ul>
      </div>
      
      <div className="debug-info">
        <p>Image URL: {imageUrl || 'Loading...'}</p>
        <p>Image Size: {image ? `${image.width}x${image.height}` : 'Loading...'}</p>
        <p>Scaled Size: {imageSize.width}x{imageSize.height}</p>
        <p>Active Point: {activePointIndex !== null ? activePointIndex + 1 : 'None'}</p>
      </div>
    </div>
  );
}

export default EditView;