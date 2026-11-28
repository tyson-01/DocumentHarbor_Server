import React, { useEffect, useRef, useState } from 'react';
import '../styles/EditScreen.css';
import api from '../api';
import { useAppState } from '../state/AppState';
import { useLog } from '../state/LogContext';
import useElementSize, { fitSize } from '../hooks/useElementSize';
import Well from './Well';

const HANDLE_RADIUS = 9;
const GRAB_RADIUS = 18;

// Coordinates come as [top_left, bottom_left, top_right, bottom_right]
const OUTLINE_ORDER = [0, 2, 3, 1];

// Shape of the sealed well until the photo loads
const PHOTO_ASPECT = 3 / 4;

function EditScreen() {
  const { state, actions } = useAppState();
  const { selectedProjectId, images, imageIndex, coordinates, busy } = state;
  const imageName = images[imageIndex]?.name;
  const addLog = useLog();

  const [source, setSource] = useState(null);
  const [activePoint, setActivePoint] = useState(null);
  const [hoverPoint, setHoverPoint] = useState(null);
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const box = Well.inner(useElementSize(containerRef));

  /**
   * Fetches the original image and its current corner coordinates.
   */
  useEffect(() => {
    const controller = new AbortController();

    api.getPredecessorImage(selectedProjectId, imageName, controller.signal)
      .then((data) => {
        const image = new Image();
        image.onload = () => {
          if (controller.signal.aborted) return;
          const { naturalWidth: w, naturalHeight: h } = image;
          actions.setCoordinates(data.coordinates || [[0, 0], [0, h], [w, 0], [w, h]]);
          setSource(image);
        };
        image.src = api.imageUrl(data.url);
      })
      .catch((error) => {
        if (controller.signal.aborted) return;
        console.error('Error fetching image data:', error);
        addLog('Error loading the original image.');
      });

    return () => controller.abort();
  }, [selectedProjectId, imageName, actions, addLog]);

  const scale = source ? Math.min(box.width / source.naturalWidth, box.height / source.naturalHeight, 1) : 0;
  const { width, height } = source
    ? { width: Math.floor(source.naturalWidth * scale), height: Math.floor(source.naturalHeight * scale) }
    : fitSize(box, PHOTO_ASPECT);

  /**
   * Draws the image, darkens everything outside the crop, then the outline and handles.
   */
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !source || coordinates.length !== 4 || width === 0) return;

    const ratio = window.devicePixelRatio || 1;
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    const ctx = canvas.getContext('2d');
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

    ctx.drawImage(source, 0, 0, width, height);

    const points = OUTLINE_ORDER.map((i) => [coordinates[i][0] * scale, coordinates[i][1] * scale]);
    const outline = new Path2D();
    points.forEach(([x, y], i) => (i === 0 ? outline.moveTo(x, y) : outline.lineTo(x, y)));
    outline.closePath();

    const outside = new Path2D();
    outside.rect(0, 0, width, height);
    outside.addPath(outline);
    ctx.fillStyle = 'rgba(10, 6, 4, 0.55)';
    ctx.fill(outside, 'evenodd');

    ctx.lineWidth = 2;
    ctx.strokeStyle = '#f53f00';
    ctx.shadowColor = 'rgba(245, 63, 0, 0.8)';
    ctx.shadowBlur = 6;
    ctx.stroke(outline);
    ctx.shadowBlur = 0;

    coordinates.forEach(([x, y], index) => {
      ctx.beginPath();
      ctx.arc(x * scale, y * scale, HANDLE_RADIUS, 0, Math.PI * 2);
      ctx.fillStyle = index === activePoint ? '#f53f00' : index === hoverPoint ? '#ff8a5c' : '#dfd2c2';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#33221c';
      ctx.stroke();
    });
  }, [source, coordinates, width, height, scale, activePoint, hoverPoint]);

  const pointerPosition = (event) => {
    const rect = canvasRef.current.getBoundingClientRect();
    return [event.clientX - rect.left, event.clientY - rect.top];
  };

  const nearestPoint = ([x, y]) => {
    let nearest = null;
    let nearestDistance = GRAB_RADIUS;
    coordinates.forEach(([px, py], index) => {
      const distance = Math.hypot(x - px * scale, y - py * scale);
      if (distance <= nearestDistance) {
        nearest = index;
        nearestDistance = distance;
      }
    });
    return nearest;
  };

  const handlePointerDown = (event) => {
    if (!source || busy) return;
    const index = nearestPoint(pointerPosition(event));
    if (index === null) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    setActivePoint(index);
  };

  const handlePointerMove = (event) => {
    const position = pointerPosition(event);
    if (activePoint === null) {
      setHoverPoint(nearestPoint(position));
      return;
    }

    // Convert to original image coordinates, clamped within the image
    const x = Math.round(Math.max(0, Math.min(position[0] / scale, source.naturalWidth - 1)));
    const y = Math.round(Math.max(0, Math.min(position[1] / scale, source.naturalHeight - 1)));
    actions.setCoordinates((previous) => {
      const updated = [...previous];
      updated[activePoint] = [x, y];
      return updated;
    });
  };

  const handlePointerUp = () => setActivePoint(null);

  const cursor = activePoint !== null ? 'grabbing' : hoverPoint !== null ? 'grab' : 'default';

  return (
    <div className="edit-screen" ref={containerRef}>
      {/* Sinks back under the hatch while the page is extracted */}
      <Well width={width} height={height} sealed={!source || busy} caption={busy ? 'extracting' : 'loading'}>
        <canvas
          ref={canvasRef}
          className={`edit-canvas cap ${!source || busy ? 'down' : ''}`}
          style={{ width, height, cursor }}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onPointerLeave={() => setHoverPoint(null)}
        />
      </Well>
    </div>
  );
}

export default EditScreen;
