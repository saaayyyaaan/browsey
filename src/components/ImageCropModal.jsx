import React, { useState, useEffect, useRef } from 'react';
import { X, Check } from './Icons';

export default function ImageCropModal({ file, type = 'avatar', onCancel, onCropComplete }) {
  const [imgElement, setImgElement] = useState(null);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [applying, setApplying] = useState(false);

  const containerRef = useRef(null);
  const canvasRef = useRef(null);

  // Target crop box dimensions in preview
  const isAvatar = type === 'avatar';
  const cropBoxWidth = isAvatar ? 300 : 540;
  const cropBoxHeight = isAvatar ? 300 : 180; // 3:1 aspect ratio (540 x 180)

  // Output render dimensions
  const outWidth = isAvatar ? 500 : 1200;
  const outHeight = isAvatar ? 500 : 400; // 3:1 aspect ratio (1200 x 400)

  // Load image when file prop changes
  useEffect(() => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      setImgElement(img);
      setZoom(1);
      // Center image initially
      const baseScale = Math.max(cropBoxWidth / img.width, cropBoxHeight / img.height);
      const initialW = img.width * baseScale;
      const initialH = img.height * baseScale;
      setOffset({
        x: (cropBoxWidth - initialW) / 2,
        y: (cropBoxHeight - initialH) / 2,
      });
    };
    img.src = url;

    return () => {
      URL.revokeObjectURL(url);
    };
  }, [file, type]);

  // Base scale calculation
  const getScaledDimensions = (currentZoom, currentImg) => {
    if (!currentImg) return { w: 0, h: 0, baseScale: 1 };
    const baseScale = Math.max(cropBoxWidth / currentImg.width, cropBoxHeight / currentImg.height);
    const scale = baseScale * currentZoom;
    return {
      w: currentImg.width * scale,
      h: currentImg.height * scale,
      baseScale,
    };
  };

  // Clamp offset to ensure image fully fills crop frame
  const clampOffset = (x, y, currentZoom = zoom, currentImg = imgElement) => {
    if (!currentImg) return { x: 0, y: 0 };
    const { w, h } = getScaledDimensions(currentZoom, currentImg);
    const minX = cropBoxWidth - w;
    const maxX = 0;
    const minY = cropBoxHeight - h;
    const maxY = 0;
    return {
      x: Math.min(maxX, Math.max(minX, x)),
      y: Math.min(maxY, Math.max(minY, y)),
    };
  };

  // Redraw preview canvas
  useEffect(() => {
    if (!imgElement || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, cropBoxWidth, cropBoxHeight);

    const { w, h } = getScaledDimensions(zoom, imgElement);

    // Draw neutral background fill for dark/light image contrast
    ctx.fillStyle = '#242428';
    ctx.fillRect(0, 0, cropBoxWidth, cropBoxHeight);

    // Draw image
    ctx.drawImage(imgElement, offset.x, offset.y, w, h);
  }, [imgElement, zoom, offset, cropBoxWidth, cropBoxHeight]);

  // Handle Zoom change
  const handleZoomChange = (newZoom) => {
    const clampedZoom = Math.min(3, Math.max(1, newZoom));
    if (!imgElement) return;

    // Zoom around center of crop box
    const oldDim = getScaledDimensions(zoom, imgElement);
    const newDim = getScaledDimensions(clampedZoom, imgElement);

    const center = { x: cropBoxWidth / 2, y: cropBoxHeight / 2 };
    const imgPointX = center.x - offset.x;
    const imgPointY = center.y - offset.y;

    const ratio = newDim.w / (oldDim.w || 1);
    const newOffsetX = center.x - imgPointX * ratio;
    const newOffsetY = center.y - imgPointY * ratio;

    setZoom(clampedZoom);
    setOffset(clampOffset(newOffsetX, newOffsetY, clampedZoom));
  };

  // Wheel zoom
  const handleWheel = (e) => {
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.08 : -0.08;
    handleZoomChange(zoom + delta);
  };

  // Mouse / Touch Dragging
  const handleMouseDown = (e) => {
    setIsDragging(true);
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    setDragStart({ x: clientX - offset.x, y: clientY - offset.y });
  };

  const handleMouseMove = (e) => {
    if (!isDragging) return;
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    const newX = clientX - dragStart.x;
    const newY = clientY - dragStart.y;
    setOffset(clampOffset(newX, newY));
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  // Generate cropped result
  const handleApply = () => {
    if (!imgElement) return;
    setApplying(true);

    try {
      const outCanvas = document.createElement('canvas');
      outCanvas.width = outWidth;
      outCanvas.height = outHeight;
      const ctx = outCanvas.getContext('2d');

      const ratio = outWidth / cropBoxWidth;
      const { w, h } = getScaledDimensions(zoom, imgElement);

      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, outWidth, outHeight);

      ctx.drawImage(
        imgElement,
        offset.x * ratio,
        offset.y * ratio,
        w * ratio,
        h * ratio
      );

      outCanvas.toBlob((blob) => {
        setApplying(false);
        if (blob) {
          const croppedFile = new File([blob], file.name || `${type}.jpg`, {
            type: 'image/jpeg',
            lastModified: Date.now(),
          });
          onCropComplete(croppedFile);
        }
      }, 'image/jpeg', 0.92);
    } catch (err) {
      console.error('Crop failed:', err);
      setApplying(false);
    }
  };

  if (!file) return null;

  return (
    <div className="modal-backdrop image-crop-backdrop">
      <div className="modal-dialog image-crop-modal" onClick={(e) => e.stopPropagation()}>
        <div className="crop-modal-header">
          <div>
            <h3>Crop <em>{isAvatar ? 'avatar.' : 'cover banner.'}</em></h3>
            <p>Drag to reposition image</p>
          </div>
          <button className="crop-close-btn" onClick={onCancel} type="button" title="Close">
            <X size={16} />
          </button>
        </div>

        <div className="crop-canvas-wrap">
          <div
            className={`crop-canvas-container ${isAvatar ? 'is-avatar-crop' : 'is-banner-crop'}`}
            style={{ width: cropBoxWidth, height: cropBoxHeight }}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            onTouchStart={handleMouseDown}
            onTouchMove={handleMouseMove}
            onTouchEnd={handleMouseUp}
            onWheel={handleWheel}
            ref={containerRef}
          >
            <canvas
              ref={canvasRef}
              width={cropBoxWidth}
              height={cropBoxHeight}
              className="crop-preview-canvas"
            />
            <div className={`crop-frame-overlay ${isAvatar ? 'circle-overlay' : 'rect-overlay'}`} />
          </div>
        </div>

        {/* Minimal Zoom Line */}
        <div className="crop-zoom-line">
          <button
            type="button"
            className="zoom-icon-btn"
            onClick={() => handleZoomChange(zoom - 0.15)}
            disabled={zoom <= 1}
            title="Zoom Out"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="5" y1="12" x2="19" y2="12"/></svg>
          </button>
          <input
            type="range"
            min="1"
            max="3"
            step="0.01"
            value={zoom}
            onChange={(e) => handleZoomChange(parseFloat(e.target.value))}
            className="crop-zoom-slider-minimal"
          />
          <button
            type="button"
            className="zoom-icon-btn"
            onClick={() => handleZoomChange(zoom + 0.15)}
            disabled={zoom >= 3}
            title="Zoom In"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          </button>
          <span className="zoom-val">{Math.round(zoom * 100)}%</span>
        </div>

        {/* Modal Actions */}
        <div className="crop-modal-footer">
          <button type="button" className="crop-btn-cancel" onClick={onCancel} disabled={applying}>
            Cancel
          </button>
          <button type="button" className="crop-btn-save" onClick={handleApply} disabled={applying}>
            {applying ? 'Saving...' : 'Save'}
          </button>
        </div>
      </div>
    </div>
  );
}
