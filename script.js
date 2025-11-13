class RetroCam {
    constructor() {
        this.video = document.getElementById('webcam');
        this.canvas = document.getElementById('canvas');
        this.ctx = this.canvas.getContext('2d');
        this.arCanvas = document.getElementById('arCanvas');
        this.arCtx = this.arCanvas.getContext('2d');
        this.sparkleContainer = document.getElementById('sparkleContainer');
        this.fortuneText = document.getElementById('fortuneText');
        this.captureBtn = document.getElementById('captureBtn');
        this.switchCameraBtn = document.getElementById('switchCamera');
        this.filterToggleBtn = document.getElementById('filterToggle');
        this.arFilterBtn = document.getElementById('arFilterBtn');
        this.arFilterPanel = document.getElementById('arFilterPanel');
        this.closeFilterPanelBtn = document.getElementById('closeFilterPanel');
        this.snapshotPreview = document.getElementById('snapshotPreview');
        this.snapshotImg = document.getElementById('snapshotImg');
        this.closePreviewBtn = document.getElementById('closePreview');
        this.timestampEl = document.getElementById('timestamp');
        this.messageEl = document.getElementById('message');

        this.stream = null;
        this.currentFacingMode = 'user';
        this.filtersEnabled = true;
        this.animationId = null;
        this.currentARFilter = 'none';
        this.faceDetections = null;
        this.modelsLoaded = false;
        this.sparkleInterval = null;
        this.fortuneCycling = false;
        this.fortuneRevealed = false;
        
        this.predictions = [
           
            "Future CEO Energy",
            "Building Your Own Empire",
            "Tech Rockstar Incoming",
            "AI Whisperer in the Making",
            "Startup Founder Vibes",
            "Next Big Innovator",
            "Leadership Role Awaits",
            "Promotion Coming Soon",
            "Career Breakthrough Ahead",
            "Your Skills Will Be Recognized",
            "Dream Job on the Horizon",
            "Success Through Creativity",
            "Financial Abundance Coming",
            "Your Hard Work Pays Off",
            "New Opportunities Knocking",
            "Professional Growth Imminent",
            "You'll Inspire Others",
            "Boss Mode Activated",
            "Entrepreneurial Spirit Rising",
            "Your Ideas Will Flourish",
            
            "A Meet-Cute in Your Future",
            "Falling for Someone Unexpected",
            "Your DMs Get Interesting",
            "Love Finds You Unexpectedly",
            "Soulmate Connection Loading",
            "Romance Blooms This Season",
            "Someone Admires You Secretly",
            "Heart-to-Heart Conversation Coming",
            "New Relationship Energy",
            "Old Flame Reignites",
            "You'll Make Someone's Day",
            "Meaningful Connection Ahead",
            "Love Letter in Your Future",
            "First Date Goes Perfectly",
            "Chemistry Off the Charts",
            "Someone Thinks of You Often",
            "Romantic Adventure Awaits",
            "Your Heart Opens Up",
            "Deep Connection Forming",
            "Love Story Begins Soon",
            
            "Main Character Energy",
            "Always Knows the Vibe",
            "Too Creative for Nine-to-Five",
            "Living Your Best Life",
            "Manifesting Magic Daily",
            "Vibes Absolutely Immaculate",
            "Plot Twist Incoming",
            "Adventure Awaits You",
            "Your Era is Coming",
            "Destined for Greatness",
            "Confidence Level Maximum",
            "You're the Moment",
            "Unstoppable Force of Nature",
            "Everyone Wants Your Energy",
            "You Set the Trends",
            "Natural Born Leader",
            "Charisma Through the Roof",
            "You Light Up Every Room",
            "Magnetic Personality Activated",
            "You're Everyone's Favorite",
        
            "Big Lessons Coming Your Way",
            "Wisdom Beyond Your Years",
            "You'll Teach Others",
            "Personal Growth Accelerating",
            "New Perspective Unlocked",
            "You'll Overcome Any Challenge",
            "Strength You Didn't Know You Had",
            "Patience Brings Rewards",
            "Your Journey Inspires Others",
            "Life-Changing Realization Soon",
            "You're Exactly Where You Need to Be",
            "Trust Your Intuition",
            "Everything Happens for a Reason",
            "You're Stronger Than You Think",
            "New Chapter Beginning",
            "Your Past Makes You Powerful",
            "Healing Journey Starts Now",
            "You'll Find Your Purpose",
            "Inner Peace Approaching",
            "You're Ready for More",
            
            "Party of the Year Awaits",
            "You'll Be the Life of the Party",
            "New Friend Group Forming",
            "Viral Moment Coming",
            "Everyone Wants to Know You",
            "You'll Make Them Laugh",
            "Unforgettable Night Ahead",
            "You're the Group's Favorite",
            "Social Calendar Filling Up",
            "You'll Start a New Trend",
            "Best Night Ever Loading",
            "You'll Meet Your People",
            "Squad Goals Achieved",
            "You're the Main Event",
            "Legendary Story in the Making",
            "You'll Be Remembered",
            "Epic Adventure with Friends",
            "You Bring People Together",
            "Your Vibe Attracts Your Tribe",
            "Friendship Goals Unlocked",
            
            "Something Magical Brewing",
            "Universe Has Your Back",
            "Serendipity Strikes Soon",
            "Cosmic Alignment in Progress",
            "Miracles Happen Daily",
            "Stars Aligned for You",
            "Destiny Calling Your Name",
            "Fate Has Plans for You",
            "Lucky Streak Incoming",
            "Divine Timing at Work",
            "Everything Falls into Place",
            "The Universe Conspires for You",
            "Synchronicity Everywhere",
            "Your Wishes Come True",
            "Magic Follows You",
            "Blessings Multiply",
            "Good Karma Returns",
            "Fortune Favors You",
            "Abundance Flows to You",
            "You're Protected and Guided"
        ];

        this.filterSettings = {
            sepia: 0.6,
            contrast: 0.85,
            brightness: 1.1,
            saturation: 0.7,
            grainIntensity: 0.15,
            vignetteStrength: 0.6
        };

        this.init();
    }

    async init() {
        this.showMessage('Initializing camera...');
        this.setupEventListeners();
        this.updateTimestamp();
        setInterval(() => this.updateTimestamp(), 1000);
        
        try {
            await this.startCamera();
            this.showMessage('Loading face detection models...');
            await this.loadFaceDetectionModels();
            this.hideMessage();
        } catch (error) {
            this.showMessage('Camera access denied. Please allow camera access.');
            console.error('Camera error:', error);
        }
    }

    setupEventListeners() {
        this.captureBtn.addEventListener('click', () => this.captureSnapshot());
        this.switchCameraBtn.addEventListener('click', () => this.switchCamera());
        this.filterToggleBtn.addEventListener('click', () => this.toggleFilters());
        this.arFilterBtn.addEventListener('click', () => this.toggleARFilterPanel());
        this.closeFilterPanelBtn.addEventListener('click', () => this.toggleARFilterPanel());
        this.closePreviewBtn.addEventListener('click', () => this.closePreview());
        
        document.querySelectorAll('.filter-option').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const filter = e.currentTarget.dataset.filter;
                this.selectARFilter(filter);
            });
        });
        
        this.canvas.addEventListener('click', () => {
            if (this.currentARFilter === 'fortune' && !this.fortuneCycling) {
                this.startFortuneCycle();
            }
        });
        
        window.addEventListener('resize', () => this.resizeCanvas());
    }

    async startCamera() {
        try {
            
            if (this.stream) {
                this.stream.getTracks().forEach(track => track.stop());
            }

            const constraints = {
                video: {
                    facingMode: this.currentFacingMode,
                    width: { ideal: 1280 },
                    height: { ideal: 720 }
                },
                audio: false
            };

            this.stream = await navigator.mediaDevices.getUserMedia(constraints);
            this.video.srcObject = this.stream;

            await new Promise((resolve) => {
                this.video.onloadedmetadata = () => {
                    this.video.play();
                    resolve();
                };
            });

            this.resizeCanvas();

            this.render();
        } catch (error) {
            throw error;
        }
    }

    resizeCanvas() {
        const container = this.canvas.parentElement;
        this.canvas.width = container.clientWidth;
        this.canvas.height = container.clientHeight;
        this.arCanvas.width = container.clientWidth;
        this.arCanvas.height = container.clientHeight;
    }

    async loadFaceDetectionModels() {
        try {
            const MODEL_URL = 'https://cdn.jsdelivr.net/npm/@vladmandic/face-api/model/';
            await faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL);
            await faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL);
            this.modelsLoaded = true;
            console.log('Face detection models loaded');
        } catch (error) {
            console.error('Error loading face detection models:', error);
            this.modelsLoaded = false;
        }
    }

    toggleARFilterPanel() {
        this.arFilterPanel.classList.toggle('show');
        this.arFilterBtn.classList.toggle('active');
    }

    selectARFilter(filter) {
        this.currentARFilter = filter;
        
       
        document.querySelectorAll('.filter-option').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-filter="${filter}"]`).classList.add('active');
        
        
        if (filter === 'none') {
            this.arCtx.clearRect(0, 0, this.arCanvas.width, this.arCanvas.height);
        }
        
      
        if (filter !== 'fortune') {
            this.fortuneText.classList.remove('show');
            this.fortuneText.classList.remove('cycling');
            this.fortuneText.classList.remove('revealed');
            this.fortuneCycling = false;
            this.fortuneRevealed = false;
        }
        
        
        if (filter !== 'sparkles' && this.sparkleInterval) {
            clearInterval(this.sparkleInterval);
            this.sparkleInterval = null;
            this.sparkleContainer.innerHTML = '';
        }
        
       
        if (filter === 'sparkles') {
            this.startSparkles();
        }
        
       
        if (filter === 'fortune') {
            this.fortuneText.textContent = 'Tap to Reveal Your Fortune';
            this.fortuneText.classList.add('show');
            this.fortuneRevealed = false;
        }
        
       
        this.toggleARFilterPanel();
    
        const filterNames = {
            'none': 'No AR Filter (Vintage ON)',
            'dog': 'Dog Filter (Vintage OFF)',
            'glasses': 'Glasses Filter (Vintage OFF)',
            'halo': 'Halo Filter (Vintage OFF)',
            'sparkles': 'Sparkles Effect (Vintage OFF)',
            'fortune': 'Fortune Teller (Vintage OFF)'
        };
        this.showMessage(filterNames[filter]);
        setTimeout(() => this.hideMessage(), 1500);
    }

    render() {
        if (!this.video.paused && !this.video.ended) {
           
            const videoAspect = this.video.videoWidth / this.video.videoHeight;
            const canvasAspect = this.canvas.width / this.canvas.height;
            
            let drawWidth, drawHeight, offsetX, offsetY;
            
            if (videoAspect > canvasAspect) {
                drawHeight = this.canvas.height;
                drawWidth = drawHeight * videoAspect;
                offsetX = (this.canvas.width - drawWidth) / 2;
                offsetY = 0;
            } else {
                drawWidth = this.canvas.width;
                drawHeight = drawWidth / videoAspect;
                offsetX = 0;
                offsetY = (this.canvas.height - drawHeight) / 2;
            }

           
            this.ctx.drawImage(this.video, offsetX, offsetY, drawWidth, drawHeight);

           
            if (this.filtersEnabled && this.currentARFilter === 'none') {
                this.applyVintageFilter();
                this.applyGrain();
                this.applyVignette();
            }

           
            if (this.currentARFilter !== 'none' && this.modelsLoaded) {
                this.detectAndDrawARFilters();
            }
        }

        this.animationId = requestAnimationFrame(() => this.render());
    }

    async detectAndDrawARFilters() {
        try {
            const detections = await faceapi
                .detectAllFaces(this.video, new faceapi.TinyFaceDetectorOptions())
                .withFaceLandmarks();

            if (detections && detections.length > 0) {
                this.faceDetections = detections;
                
               
                this.arCtx.clearRect(0, 0, this.arCanvas.width, this.arCanvas.height);
                
                const displaySize = { width: this.arCanvas.width, height: this.arCanvas.height };
                const resizedDetections = faceapi.resizeResults(detections, displaySize);
                
                resizedDetections.forEach(detection => {
                    switch(this.currentARFilter) {
                        case 'dog':
                            this.drawDogFilter(detection);
                            break;
                        case 'glasses':
                            this.drawGlassesFilter(detection);
                            break;
                        case 'halo':
                            this.drawHaloFilter(detection);
                            break;
                    }
                });
            }
        } catch (error) {
            
        }
    }

    drawDogFilter(detection) {
        const landmarks = detection.landmarks;
        
      
        const nose = landmarks.getNose()[3]; 
        const noseBase = landmarks.getNose()[0];
        const leftEye = landmarks.getLeftEye()[0];
        const rightEye = landmarks.getRightEye()[3];
        const jawline = landmarks.getJawOutline();
        const mouth = landmarks.getMouth();
        
        
        const eyeDistance = Math.sqrt(
            Math.pow(rightEye.x - leftEye.x, 2) + 
            Math.pow(rightEye.y - leftEye.y, 2)
        );
        
        const earSize = eyeDistance * 0.7; 
        
        const leftEarX = leftEye.x - earSize * 0.8;
        const leftEarY = leftEye.y - earSize * 0.8; 
        
        this.arCtx.fillStyle = '#A67C52';
        this.arCtx.beginPath();
        this.arCtx.ellipse(leftEarX, leftEarY, earSize * 0.5, earSize * 0.7, -0.4, 0, Math.PI * 2);
        this.arCtx.fill();
        
       
        this.arCtx.fillStyle = '#FFB6C1';
        this.arCtx.beginPath();
        this.arCtx.ellipse(leftEarX, leftEarY, earSize * 0.28, earSize * 0.45, -0.4, 0, Math.PI * 2);
        this.arCtx.fill();
        
       
        const rightEarX = rightEye.x + earSize * 0.8;
        const rightEarY = rightEye.y - earSize * 0.8; 
        
        
        this.arCtx.fillStyle = '#A67C52';
        this.arCtx.beginPath();
        this.arCtx.ellipse(rightEarX, rightEarY, earSize * 0.5, earSize * 0.7, 0.4, 0, Math.PI * 2);
        this.arCtx.fill();
        
       
        this.arCtx.fillStyle = '#FFB6C1';
        this.arCtx.beginPath();
        this.arCtx.ellipse(rightEarX, rightEarY, earSize * 0.28, earSize * 0.45, 0.4, 0, Math.PI * 2);
        this.arCtx.fill();
        
        
        const snoutWidth = eyeDistance * 0.8;
        const snoutHeight = eyeDistance * 0.6;
        const snoutX = nose.x;
        const snoutY = nose.y + eyeDistance * 0.1;
        
        
        const gradient = this.arCtx.createRadialGradient(
            snoutX, snoutY - snoutHeight * 0.2, snoutHeight * 0.1,
            snoutX, snoutY, snoutHeight * 0.8
        );
        gradient.addColorStop(0, '#D4A574');
        gradient.addColorStop(0.6, '#C19A6B');
        gradient.addColorStop(1, '#A67C52');
        
        this.arCtx.fillStyle = gradient;
        this.arCtx.beginPath();
        this.arCtx.ellipse(snoutX, snoutY, snoutWidth * 0.5, snoutHeight * 0.5, 0, 0, Math.PI * 2);
        this.arCtx.fill();
        
     
        const noseSize = eyeDistance * 0.25;
        const noseY = snoutY - snoutHeight * 0.3;
        
       
        this.arCtx.fillStyle = '#3D2817';
        this.arCtx.beginPath();
        this.arCtx.arc(snoutX, noseY - noseSize * 0.2, noseSize * 0.5, 0, Math.PI, true);
        this.arCtx.lineTo(snoutX - noseSize * 0.3, noseY + noseSize * 0.3);
        this.arCtx.quadraticCurveTo(snoutX, noseY + noseSize * 0.5, snoutX + noseSize * 0.3, noseY + noseSize * 0.3);
        this.arCtx.closePath();
        this.arCtx.fill();
        
        this.arCtx.fillStyle = 'rgba(255, 255, 255, 0.3)';
        this.arCtx.beginPath();
        this.arCtx.arc(snoutX - noseSize * 0.15, noseY - noseSize * 0.15, noseSize * 0.2, 0, Math.PI * 2);
        this.arCtx.fill();
        
        
        this.arCtx.fillStyle = '#000000';
        this.arCtx.beginPath();
        this.arCtx.arc(snoutX - noseSize * 0.2, noseY, noseSize * 0.12, 0, Math.PI * 2);
        this.arCtx.fill();
        this.arCtx.beginPath();
        this.arCtx.arc(snoutX + noseSize * 0.2, noseY, noseSize * 0.12, 0, Math.PI * 2);
        this.arCtx.fill();
    }

    drawGlassesFilter(detection) {
        const landmarks = detection.landmarks;
        const leftEye = landmarks.getLeftEye();
        const rightEye = landmarks.getRightEye();
        
        
        const leftEyeCenter = {
            x: leftEye.reduce((sum, p) => sum + p.x, 0) / leftEye.length,
            y: leftEye.reduce((sum, p) => sum + p.y, 0) / leftEye.length
        };
        const rightEyeCenter = {
            x: rightEye.reduce((sum, p) => sum + p.x, 0) / rightEye.length,
            y: rightEye.reduce((sum, p) => sum + p.y, 0) / rightEye.length
        };
        
        const eyeDistance = Math.sqrt(
            Math.pow(rightEyeCenter.x - leftEyeCenter.x, 2) + 
            Math.pow(rightEyeCenter.y - leftEyeCenter.y, 2)
        );
        
        
        const frameWidth = eyeDistance * 0.8; 
        const frameHeight = eyeDistance * 0.65;
        const cornerRadius = 12; 
        
        
        this.arCtx.strokeStyle = '#2C1810'; 
        this.arCtx.fillStyle = 'rgba(0, 0, 0, 0.5)';
        this.arCtx.lineWidth = 5; 
        
        this.arCtx.beginPath();
        this.arCtx.roundRect(
            leftEyeCenter.x - frameWidth / 2,
            leftEyeCenter.y - frameHeight / 2,
            frameWidth,
            frameHeight,
            cornerRadius
        );
        this.arCtx.fill();
        this.arCtx.stroke();
        
        this.arCtx.beginPath();
        this.arCtx.roundRect(
            rightEyeCenter.x - frameWidth / 2,
            rightEyeCenter.y - frameHeight / 2,
            frameWidth,
            frameHeight,
            cornerRadius
        );
        this.arCtx.fill();
        this.arCtx.stroke();
        
        
        const bridgeY = (leftEyeCenter.y + rightEyeCenter.y) / 2;
        this.arCtx.beginPath();
        this.arCtx.moveTo(leftEyeCenter.x + frameWidth / 2, bridgeY);
        this.arCtx.lineTo(rightEyeCenter.x - frameWidth / 2, bridgeY);
        this.arCtx.stroke();
        
        this.arCtx.beginPath();
        this.arCtx.moveTo(leftEyeCenter.x - frameWidth / 2, leftEyeCenter.y);
        this.arCtx.lineTo(leftEyeCenter.x - frameWidth / 2 - eyeDistance * 0.3, leftEyeCenter.y);
        this.arCtx.stroke();
        
        this.arCtx.beginPath();
        this.arCtx.moveTo(rightEyeCenter.x + frameWidth / 2, rightEyeCenter.y);
        this.arCtx.lineTo(rightEyeCenter.x + frameWidth / 2 + eyeDistance * 0.3, rightEyeCenter.y);
        this.arCtx.stroke();
        
        this.arCtx.fillStyle = 'rgba(255, 255, 255, 0.25)';
        
        
        this.arCtx.beginPath();
        this.arCtx.roundRect(
            leftEyeCenter.x - frameWidth * 0.3,
            leftEyeCenter.y - frameHeight * 0.3,
            frameWidth * 0.4,
            frameHeight * 0.4,
            4
        );
        this.arCtx.fill();
        
       
        this.arCtx.beginPath();
        this.arCtx.roundRect(
            rightEyeCenter.x - frameWidth * 0.3,
            rightEyeCenter.y - frameHeight * 0.3,
            frameWidth * 0.4,
            frameHeight * 0.4,
            4
        );
        this.arCtx.fill();
    }

    drawHaloFilter(detection) {
        const landmarks = detection.landmarks;
        const jawline = landmarks.getJawOutline();
        const nose = landmarks.getNose();
        
       
        const leftSide = jawline[0];
        const rightSide = jawline[jawline.length - 1];
        const chin = jawline[8];
        
      
        const topHeadY = Math.min(leftSide.y, rightSide.y);
        
        
        const centerX = (leftSide.x + rightSide.x) / 2;
        
       
        const headWidth = Math.abs(rightSide.x - leftSide.x);
        const headHeight = Math.abs(chin.y - topHeadY);
        
        
        const haloX = centerX; 
        const haloY = topHeadY - headHeight * 0.8; 
        const haloRadius = headWidth * 0.35;
        
        
        this.arCtx.save();
        
       
        const haloWidth = haloRadius * 1.0;
        const haloHeight = haloRadius * 0.3; 
        
       
        const gradient = this.arCtx.createRadialGradient(haloX, haloY, haloWidth * 0.5, haloX, haloY, haloWidth * 1.3);
        gradient.addColorStop(0, 'rgba(255, 215, 0, 0)');
        gradient.addColorStop(0.5, 'rgba(255, 215, 0, 0.3)');
        gradient.addColorStop(1, 'rgba(255, 215, 0, 0)');
        
        this.arCtx.fillStyle = gradient;
        this.arCtx.beginPath();
        this.arCtx.ellipse(haloX, haloY, haloWidth * 1.3, haloHeight * 1.3, 0, 0, Math.PI * 2);
        this.arCtx.fill();
        
        this.arCtx.strokeStyle = '#FFD700';
        this.arCtx.lineWidth = 6;
        this.arCtx.shadowColor = '#FFD700';
        this.arCtx.shadowBlur = 15;
        this.arCtx.beginPath();
        this.arCtx.ellipse(haloX, haloY, haloWidth, haloHeight, 0, 0, Math.PI * 2);
        this.arCtx.stroke();
        
       
        this.arCtx.restore();
    }

    startSparkles() {
        if (this.sparkleInterval) {
            clearInterval(this.sparkleInterval);
        }
        
        this.sparkleInterval = setInterval(() => {
            this.createSparkle();
        }, 200);
    }

    createSparkle() {
        const sparkle = document.createElement('div');
        sparkle.className = 'sparkle';
        sparkle.textContent = ['✨', '⭐', '💫', '🌟'][Math.floor(Math.random() * 4)];
        
        
        sparkle.style.left = Math.random() * 100 + '%';
        sparkle.style.top = Math.random() * 100 + '%';
        
        this.sparkleContainer.appendChild(sparkle);
        
        
        setTimeout(() => {
            sparkle.remove();
        }, 2000);
    }

    applyVintageFilter() {
        const imageData = this.ctx.getImageData(0, 0, this.canvas.width, this.canvas.height);
        const data = imageData.data;

        for (let i = 0; i < data.length; i += 4) {
            const r = data[i];
            const g = data[i + 1];
            const b = data[i + 2];

            
            const sepiaR = (r * 0.393) + (g * 0.769) + (b * 0.189);
            const sepiaG = (r * 0.349) + (g * 0.686) + (b * 0.168);
            const sepiaB = (r * 0.272) + (g * 0.534) + (b * 0.131);

           
            const sepia = this.filterSettings.sepia;
            data[i] = sepiaR * sepia + r * (1 - sepia);
            data[i + 1] = sepiaG * sepia + g * (1 - sepia);
            data[i + 2] = sepiaB * sepia + b * (1 - sepia);

            
            data[i] = ((data[i] - 128) * this.filterSettings.contrast + 128) * this.filterSettings.brightness;
            data[i + 1] = ((data[i + 1] - 128) * this.filterSettings.contrast + 128) * this.filterSettings.brightness;
            data[i + 2] = ((data[i + 2] - 128) * this.filterSettings.contrast + 128) * this.filterSettings.brightness;

            
            const gray = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
            const sat = this.filterSettings.saturation;
            data[i] = gray * (1 - sat) + data[i] * sat;
            data[i + 1] = gray * (1 - sat) + data[i + 1] * sat;
            data[i + 2] = gray * (1 - sat) + data[i + 2] * sat;

           
            data[i] = Math.min(255, Math.max(0, data[i]));
            data[i + 1] = Math.min(255, Math.max(0, data[i + 1]));
            data[i + 2] = Math.min(255, Math.max(0, data[i + 2]));
        }

        this.ctx.putImageData(imageData, 0, 0);
    }

    applyGrain() {
        const imageData = this.ctx.getImageData(0, 0, this.canvas.width, this.canvas.height);
        const data = imageData.data;
        const intensity = this.filterSettings.grainIntensity;

        for (let i = 0; i < data.length; i += 4) {
            const noise = (Math.random() - 0.5) * 255 * intensity;
            data[i] += noise;
            data[i + 1] += noise;
            data[i + 2] += noise;

            data[i] = Math.min(255, Math.max(0, data[i]));
            data[i + 1] = Math.min(255, Math.max(0, data[i + 1]));
            data[i + 2] = Math.min(255, Math.max(0, data[i + 2]));
        }

        this.ctx.putImageData(imageData, 0, 0);
    }

    applyVignette() {
        const centerX = this.canvas.width / 2;
        const centerY = this.canvas.height / 2;
        const maxRadius = Math.sqrt(centerX * centerX + centerY * centerY);
        
        const gradient = this.ctx.createRadialGradient(
            centerX, centerY, maxRadius * 0.3,
            centerX, centerY, maxRadius
        );
        
        const strength = this.filterSettings.vignetteStrength;
        gradient.addColorStop(0, `rgba(0, 0, 0, 0)`);
        gradient.addColorStop(0.5, `rgba(0, 0, 0, ${strength * 0.3})`);
        gradient.addColorStop(1, `rgba(0, 0, 0, ${strength})`);
        
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    }

    captureSnapshot() {
        
        const snapshotCanvas = document.createElement('canvas');
        snapshotCanvas.width = this.canvas.width;
        snapshotCanvas.height = this.canvas.height;
        const snapshotCtx = snapshotCanvas.getContext('2d');

        
        snapshotCtx.drawImage(this.canvas, 0, 0);

                if (this.currentARFilter !== 'none') {
            snapshotCtx.drawImage(this.arCanvas, 0, 0);
        }

       
        snapshotCtx.font = '24px VT323';
        snapshotCtx.fillStyle = '#ffcc00';
        snapshotCtx.strokeStyle = 'rgba(0, 0, 0, 0.8)';
        snapshotCtx.lineWidth = 3;
        const timestamp = this.timestampEl.textContent;
        snapshotCtx.strokeText(timestamp, 30, snapshotCanvas.height - 30);
        snapshotCtx.fillText(timestamp, 30, snapshotCanvas.height - 30);

       
        const dataUrl = snapshotCanvas.toDataURL('image/png');
        this.snapshotImg.src = dataUrl;
        this.snapshotPreview.classList.add('show');

        
        this.downloadSnapshot(dataUrl);

        
        this.playShutterEffect();
    }

    playShutterEffect() {
        
        const flash = document.createElement('div');
        flash.style.position = 'fixed';
        flash.style.top = '0';
        flash.style.left = '0';
        flash.style.width = '100%';
        flash.style.height = '100%';
        flash.style.background = 'white';
        flash.style.opacity = '0.8';
        flash.style.zIndex = '9999';
        flash.style.pointerEvents = 'none';
        document.body.appendChild(flash);

        setTimeout(() => {
            flash.style.transition = 'opacity 0.3s';
            flash.style.opacity = '0';
            setTimeout(() => flash.remove(), 300);
        }, 100);
    }

    downloadSnapshot(dataUrl) {
        const link = document.createElement('a');
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        link.download = `retrocam-${timestamp}.png`;
        link.href = dataUrl;
        link.click();
    }

    closePreview() {
        this.snapshotPreview.classList.remove('show');
    }

    async switchCamera() {
        this.currentFacingMode = this.currentFacingMode === 'user' ? 'environment' : 'user';
        this.showMessage('Switching camera...');
        
        try {
            await this.startCamera();
            this.hideMessage();
        } catch (error) {
            this.showMessage('Could not switch camera');
            console.error('Switch camera error:', error);
            setTimeout(() => this.hideMessage(), 2000);
        }
    }

    toggleFilters() {
        this.filtersEnabled = !this.filtersEnabled;
        this.filterToggleBtn.style.opacity = this.filtersEnabled ? '1' : '0.5';
        
        
        const message = this.filtersEnabled ? 'Filters ON' : 'Filters OFF';
        this.showMessage(message);
        setTimeout(() => this.hideMessage(), 1000);
    }

    updateTimestamp() {
        const now = new Date();
        
       
        const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
        const month = months[now.getMonth()];
        const day = String(now.getDate()).padStart(2, '0');
    
        const year = '2025';
        
        let hours = now.getHours();
        const minutes = String(now.getMinutes()).padStart(2, '0');
        const seconds = String(now.getSeconds()).padStart(2, '0');
        const ampm = hours >= 12 ? 'PM' : 'AM';
        
        hours = hours % 12;
        hours = hours ? hours : 12; // 0 should be 12
        hours = String(hours).padStart(2, '0');
        
        this.timestampEl.textContent = `${month} ${day} ${year}  ${hours}:${minutes}:${seconds} ${ampm}`;
    }

    showMessage(text) {
        this.messageEl.querySelector('p').textContent = text;
        this.messageEl.classList.add('show');
    }

    hideMessage() {
        this.messageEl.classList.remove('show');
    }

    startFortuneCycle() {
        this.fortuneCycling = true;
        this.fortuneText.classList.add('cycling');
        this.fortuneText.classList.remove('revealed');
        
        let cycleCount = 0;
        const maxCycles = 20; 
        const cycleSpeed = 100; 
        
        const cycleInterval = setInterval(() => {
            const randomIndex = Math.floor(Math.random() * this.predictions.length);
            this.fortuneText.textContent = this.predictions[randomIndex];
            cycleCount++;
            
            if (cycleCount >= maxCycles) {
                clearInterval(cycleInterval);
               
                setTimeout(() => {
                    this.revealFortune();
                }, 500);
            }
        }, cycleSpeed);
    }

    revealFortune() {
       
        const finalIndex = Math.floor(Math.random() * this.predictions.length);
        this.fortuneText.textContent = this.predictions[finalIndex];
    
        this.fortuneText.classList.remove('cycling');
        this.fortuneText.classList.add('revealed');
    
        this.createFortuneFlash();
    
        for (let i = 0; i < 10; i++) {
            setTimeout(() => {
                this.createSparkle();
            }, i * 100);
        }
        
        this.fortuneCycling = false;
        this.fortuneRevealed = true;
    
        this.showMessage('Your Fortune Revealed');
        setTimeout(() => this.hideMessage(), 2000);
    }

    createFortuneFlash() {
        const flash = document.createElement('div');
        flash.style.position = 'fixed';
        flash.style.top = '0';
        flash.style.left = '0';
        flash.style.width = '100%';
        flash.style.height = '100%';
        flash.style.background = 'radial-gradient(circle, rgba(255,215,0,0.4) 0%, transparent 70%)';
        flash.style.opacity = '1';
        flash.style.zIndex = '9998';
        flash.style.pointerEvents = 'none';
        document.body.appendChild(flash);

        setTimeout(() => {
            flash.style.transition = 'opacity 0.5s';
            flash.style.opacity = '0';
            setTimeout(() => flash.remove(), 500);
        }, 100);
    }
}
document.addEventListener('DOMContentLoaded', () => {
    new RetroCam();
});
