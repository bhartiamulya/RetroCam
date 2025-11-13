# RetroCam

A web-based camera application with basic vintage filters and face tracking overlays.

## What It Does

- Accesses device camera through browser
- Applies sepia, grain, and vignette effects to video feed
- Overlays simple AR elements on detected faces
- Captures screenshots with applied effects
- Works in modern browsers with camera support

## Features

### Camera Access
- Uses MediaDevices API for webcam access
- Canvas-based video rendering
- Basic front/back camera switching on mobile

### Image Processing
- Sepia tone filter
- Film grain effect
- Vignette overlay
- Adjustable filter intensity
- Real-time processing at ~30fps

### Face Detection
Uses Face-API.js library for basic face tracking:
- Dog ears and nose overlay
- Rectangular sunglasses
- Halo above head
- Particle effects
- Text overlay system

### Image Capture
- Screenshot functionality
- Automatic file download
- Includes applied filters in output

## Technical Details

### Dependencies
- Face-API.js (loaded from CDN)
- Google Fonts (VT323, Press Start 2P)

### Browser APIs Used
- MediaDevices.getUserMedia()
- Canvas 2D Context
- File download API

### Performance
- Processes video at camera resolution
- Face detection runs at ~10-15fps
- Filter rendering at ~30fps
- Memory usage: ~50-100MB

## File Structure

```
RetroCam/
├── index.html          # Main HTML structure
├── script.js           # Application logic (37KB)
├── style.css           # Styling and layout (13KB)
├── README.md           # Documentation
└── .gitignore          # Git ignore rules
```
