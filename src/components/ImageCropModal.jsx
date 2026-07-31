import React, { useState, useEffect, useRef } from 'react';
import { X, Check } from './Icons';

export default function ImageCropModal({
  file,
  type = 'avatar',
  targetName,
  aspectRatio,
  onCancel,
  onClose,
  onCropComplete
}) {
  const handleClose = onCancel || onClose || (() => {});
  const isAvatar = type === 'avatar' || type === 'logo' || aspectRatio === 1;

  const [imgElement, setImgElement] = useState(null);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [applying, setApplying] = useState(false);

  const containerRef = useRef(null);
  const canvasRef = useRef(null);

  // Target crop box dimensions in preview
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
  }, [file, isAvatar, cropBoxWidth, cropBoxHeight]);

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

    // Draw dark background fill for image contrast
    ctx.fillStyle = '#080808';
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
          const croppedFile = new File([blob], file.name || `${type || 'image'}.jpg`, {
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
    <div
      className="modal-backdrop image-crop-backdrop"
      onClick={handleClose}
      style={{ background: '#000000', backdropFilter: 'none', WebkitBackdropFilter: 'none' }}
    >
      <div
        className="modal-dialog image-crop-modal"
        onClick={(e) => e.stopPropagation()}
        style={{
          background: '#050505',
          border: '1px solid #181818',
          borderRadius: 0,
          color: '#ffffff',
          padding: '24px',
          maxWidth: cropBoxWidth + 48,
          width: '94%',
          boxShadow: '0 24px 80px rgba(0, 0, 0, 0.95)'
        }}
      >
        <div className="crop-modal-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <div>
            <h3 style={{ margin: 0, fontSize: 18, color: '#ffffff', fontWeight: 600 }}>
              {targetName ? `Crop ${targetName}.` : `Crop ${isAvatar ? 'avatar.' : 'cover banner.'}`}
            </h3>
            <p style={{ margin: '4px 0 0', fontSize: 12, color: '#888888' }}>Drag to reposition image</p>
          </div>
          <button
            className="crop-close-btn"
            onClick={handleClose}
            type="button"
            title="Close"
            style={{
              borderRadius: 0,
              background: '#101010',
              border: '1px solid #202020',
              color: '#ffffff',
              width: 30,
              height: 30,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer'
            }}
          >
            <X size={16} />
          </button>
        </div>

        <div className="crop-canvas-wrap" style={{ display: 'flex', justifyContent: 'center', marginBottom: 16 }}>
          <div
            className={`crop-canvas-container ${isAvatar ? 'is-avatar-crop' : 'is-banner-crop'}`}
            style={{
              width: cropBoxWidth,
              height: cropBoxHeight,
              borderRadius: 0,
              border: '1px solid #202020',
              position: 'relative',
              overflow: 'hidden',
              background: '#080808'
            }}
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
              style={{ display: 'block' }}
            />
            <div
              className={`crop-frame-overlay ${isAvatar ? 'circle-overlay' : 'rect-overlay'}`}
              style={{ borderRadius: 0 }}
            />
          </div>
        </div>

        {/* Minimal Zoom Line */}
        <div className="crop-zoom-line" style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
          <button
            type="button"
            className="zoom-icon-btn"
            onClick={() => handleZoomChange(zoom - 0.15)}
            disabled={zoom <= 1}
            title="Zoom Out"
            style={{ borderRadius: 0, background: '#101010', border: '1px solid #202020', color: '#ffffff', padding: 6, cursor: 'pointer' }}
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
            style={{ flex: 1, accentColor: '#ffffff' }}
          />
          <button
            type="button"
            className="zoom-icon-btn"
            onClick={() => handleZoomChange(zoom + 0.15)}
            disabled={zoom >= 3}
            title="Zoom In"
            style={{ borderRadius: 0, background: '#101010', border: '1px solid #202020', color: '#ffffff', padding: 6, cursor: 'pointer' }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          </button>
          <span className="zoom-val" style={{ fontSize: 12, color: '#888888', minWidth: 38, textAlign: 'right' }}>{Math.round(zoom * 100)}%</span>
        </div>

        {/* Modal Actions */}
        <div className="crop-modal-footer" style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
          <button
            type="button"
            className="crop-btn-cancel"
            onClick={handleClose}
            disabled={applying}
            style={{
              height: 36,
              padding: '0 18px',
              borderRadius: 0,
              fontSize: 13,
              fontWeight: 500,
              background: '#0a0a0a',
              border: '1px solid #202020',
              color: '#ffffff',
              cursor: 'pointer'
            }}
          >
            Cancel
          </button>
          <button
            type="button"
            className="crop-btn-save"
            onClick={handleApply}
            disabled={applying}
            style={{
              height: 36,
              padding: '0 22px',
              borderRadius: 0,
              fontSize: 13,
              fontWeight: 600,
              background: '#ffffff',
              color: '#000000',
              border: 'none',
              cursor: 'pointer'
            }}
          >
            {applying ? 'Saving...' : 'Save'}
          </button>
        </div>
      </div>
    </div>
  );
}
