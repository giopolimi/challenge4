// ===== DATI E VARIABILI GLOBALI =====
let dronesData = {
    alfa: { data: null, color: null, loaded: false },
    bravo: { data: null, color: null, loaded: false },
    charlie: { data: null, color: null, loaded: false }
};
let currentStep = 0;
let maxSteps = 0;
let isPlaying = false;
let rotationX = -0.5;
let rotationY = 0.8;
let bounds = null;
let playbackSpeed = 5;
let speedIncrement = 5;

// Variabili per zoom
let zoomLevel = 1.0;
let zoomToggle = true; // true = zoom abilitato, false = disabilitato

// UI Elements
let playButton, resetButton, stepSlider;
let rotXSlider, rotYSlider, speedSlider;
let zoomSlider, zoomToggleButton;

// Grafici 2D
let showGraphs = false;
let graphsButton;
let graphs2DCanvas;

// ===== SETUP =====
function setup() {
    let canvas = createCanvas(windowWidth, windowHeight, WEBGL);
    canvas.position(0, 0);
    canvas.style('position', 'fixed');
    canvas.style('top', '0');
    canvas.style('left', '0');
    canvas.style('z-index', '-1');
    
    // Colori droni
    dronesData.alfa.color = color(0, 245, 255);
    dronesData.bravo.color = color(255, 107, 53);
    dronesData.charlie.color = color(74, 222, 128);
    
    setupUI();
    frameRate(30);
    
    // Carica automaticamente i CSV dalla cartella dataset
    loadDroneData('alfa', 'dataset/drone_alfa_data.csv');
    loadDroneData('bravo', 'dataset/drone_bravo_data.csv');
    loadDroneData('charlie', 'dataset/drone_charlie_data.csv');
}

// ===== SETUP UI =====
function setupUI() {
    // Pannello di controllo principale - stile blueprint
    let panel = createDiv('');
    panel.position(20, 20);
    panel.style('background', 'rgba(25, 45, 85, 0.92)');
    panel.style('border', '2px solid rgba(100, 180, 255, 0.6)');
    panel.style('border-radius', '2px');
    panel.style('padding', '20px');
    panel.style('width', '320px');
    panel.style('backdrop-filter', 'blur(5px)');
    panel.style('color', '#e8f4ff');
    panel.style('box-shadow', '0 0 20px rgba(100, 180, 255, 0.3)');
    panel.style('font-family', 'Courier New, monospace');
    
    // Titolo - stile tecnico
    let title = createDiv('<h2 style="margin:0 0 15px 0; font-size:16px; color:#64b4ff; font-weight:600; letter-spacing:2px; text-transform:uppercase;">DRONES TRAJECTORY ANALYSIS</h2>');
    title.parent(panel);
    
    // Linea separatrice
    createDiv('<div style="height:1px; background:rgba(100, 180, 255, 0.3); margin-bottom:15px;"></div>').parent(panel);
    
    // Sezioni upload per ogni drone
    createDroneUploadSection('alfa', 'DRONE ALFA', '#00f5ff', panel);
    createDroneUploadSection('bravo', 'DRONE BRAVO', '#ff8c42', panel);
    createDroneUploadSection('charlie', 'DRONE CHARLIE', '#4ade80', panel);
    
    // Controlli playback
    let playbackDiv = createDiv('');
    playbackDiv.parent(panel);
    playbackDiv.style('margin-top', '15px');
    playbackDiv.style('padding-top', '15px');
    playbackDiv.style('border-top', '1px solid rgba(100, 180, 255, 0.3)');
    
    let controlsTitle = createDiv('<div style="font-size:11px; color:#64b4ff; margin-bottom:10px; font-weight:600; letter-spacing:1px;">SIMULATION CONTROLS</div>');
    controlsTitle.parent(playbackDiv);
    
    // Bottoni Play/Pause e Reset
    let buttonsDiv = createDiv('');
    buttonsDiv.parent(playbackDiv);
    buttonsDiv.style('display', 'flex');
    buttonsDiv.style('gap', '8px');
    buttonsDiv.style('margin-bottom', '12px');
    
    playButton = createButton('PLAY');
    playButton.parent(buttonsDiv);
    playButton.style('background', 'rgba(100, 180, 255, 0.2)');
    playButton.style('border', '1px solid #64b4ff');
    playButton.style('color', '#64b4ff');
    playButton.style('padding', '8px 16px');
    playButton.style('border-radius', '2px');
    playButton.style('cursor', 'pointer');
    playButton.style('font-weight', '600');
    playButton.style('font-size', '11px');
    playButton.style('flex', '1');
    playButton.style('font-family', 'Courier New, monospace');
    playButton.style('letter-spacing', '1px');
    playButton.mousePressed(togglePlay);
    
    resetButton = createButton('RESET');
    resetButton.parent(buttonsDiv);
    resetButton.style('background', 'rgba(100, 180, 255, 0.1)');
    resetButton.style('border', '1px solid #64b4ff');
    resetButton.style('color', '#8ab4d5');
    resetButton.style('padding', '8px 16px');
    resetButton.style('border-radius', '2px');
    resetButton.style('cursor', 'pointer');
    resetButton.style('font-weight', '600');
    resetButton.style('font-size', '11px');
    resetButton.style('font-family', 'Courier New, monospace');
    resetButton.style('letter-spacing', '1px');
    resetButton.mousePressed(resetAnimation);
    
    // Controllo velocità
    let speedLabel = createDiv('<div style="font-size:10px; color:#8ab4d5; margin-bottom:5px; letter-spacing:0.5px;">PLAYBACK SPEED</div>');
    speedLabel.parent(playbackDiv);
    
    let speedControl = createDiv('');
    speedControl.parent(playbackDiv);
    speedControl.style('display', 'flex');
    speedControl.style('align-items', 'center');
    speedControl.style('gap', '10px');
    speedControl.style('margin-bottom', '12px');
    
    speedSlider = createSlider(1, 50, 5, 1);
    speedSlider.parent(speedControl);
    speedSlider.style('flex', '1');
    speedSlider.input(() => { 
        playbackSpeed = speedSlider.value(); 
        speedIncrement = speedSlider.value();
        select('#speedValue').html(speedSlider.value() + 'x');
    });
    
    let speedValue = createDiv('5x');
    speedValue.parent(speedControl);
    speedValue.id('speedValue');
    speedValue.style('font-size', '11px');
    speedValue.style('color', '#64b4ff');
    speedValue.style('font-weight', '600');
    speedValue.style('min-width', '40px');
    speedValue.style('font-family', 'Courier New, monospace');
    
    // Slider timeline
    let sliderLabel = createDiv('<div style="font-size:10px; color:#8ab4d5; margin-bottom:5px; letter-spacing:0.5px;">TIMELINE</div>');
    sliderLabel.parent(playbackDiv);
    
    stepSlider = createSlider(0, 1, 0, 1);
    stepSlider.parent(playbackDiv);
    stepSlider.style('width', '100%');
    stepSlider.input(() => {
        currentStep = stepSlider.value();
        isPlaying = false;
        playButton.html('PLAY');
    });
    
    // Step counter
    let stepCounter = createDiv('STEP: 0 / 0');
    stepCounter.parent(playbackDiv);
    stepCounter.id('stepCounter');
    stepCounter.style('font-size', '10px');
    stepCounter.style('color', '#8ab4d5');
    stepCounter.style('margin-top', '5px');
    stepCounter.style('font-family', 'Courier New, monospace');
    stepCounter.style('letter-spacing', '0.5px');
    
    // === CONTROLLO ZOOM ===
    createDiv('<div style="height:1px; background:rgba(100, 180, 255, 0.3); margin:12px 0;"></div>').parent(playbackDiv);
    
    let zoomLabel = createDiv('<div style="font-size:10px; color:#8ab4d5; margin-bottom:5px; letter-spacing:0.5px;">3D VIEW ZOOM</div>');
    zoomLabel.parent(playbackDiv);
    
    // Toggle zoom
    let zoomToggleDiv = createDiv('');
    zoomToggleDiv.parent(playbackDiv);
    zoomToggleDiv.style('margin-bottom', '10px');
    
    zoomToggleButton = createButton('ZOOM: ENABLED');
    zoomToggleButton.parent(zoomToggleDiv);
    zoomToggleButton.style('width', '100%');
    zoomToggleButton.style('background', 'rgba(74, 222, 128, 0.2)');
    zoomToggleButton.style('border', '1px solid #4ade80');
    zoomToggleButton.style('color', '#4ade80');
    zoomToggleButton.style('padding', '6px 12px');
    zoomToggleButton.style('border-radius', '2px');
    zoomToggleButton.style('cursor', 'pointer');
    zoomToggleButton.style('font-weight', '600');
    zoomToggleButton.style('font-size', '10px');
    zoomToggleButton.style('font-family', 'Courier New, monospace');
    zoomToggleButton.style('letter-spacing', '1px');
    zoomToggleButton.mousePressed(toggleZoom);
    
    // Slider zoom
    let zoomControl = createDiv('');
    zoomControl.parent(playbackDiv);
    zoomControl.style('display', 'flex');
    zoomControl.style('align-items', 'center');
    zoomControl.style('gap', '10px');
    zoomControl.style('margin-bottom', '12px');
    zoomControl.id('zoomControl');
    
    zoomSlider = createSlider(0.3, 3.0, 1.0, 0.1);
    zoomSlider.parent(zoomControl);
    zoomSlider.style('flex', '1');
    zoomSlider.input(() => { 
        zoomLevel = zoomSlider.value(); 
        select('#zoomValue').html(zoomLevel.toFixed(1) + 'x');
    });
    
    let zoomValue = createDiv('1.0x');
    zoomValue.parent(zoomControl);
    zoomValue.id('zoomValue');
    zoomValue.style('font-size', '11px');
    zoomValue.style('color', '#64b4ff');
    zoomValue.style('font-weight', '600');
    zoomValue.style('min-width', '45px');
    zoomValue.style('font-family', 'Courier New, monospace');
    
    // Controlli rotazione
    let rotLabel = createDiv('<div style="font-size:10px; color:#8ab4d5; margin-top:12px; margin-bottom:5px; letter-spacing:0.5px;">VIEW ROTATION</div>');
    rotLabel.parent(playbackDiv);
    
    createDiv('<div style="font-size:9px; color:#6b8ba8;">PITCH (X)</div>').parent(playbackDiv);
    rotXSlider = createSlider(-PI, PI, -0.5, 0.01);
    rotXSlider.parent(playbackDiv);
    rotXSlider.style('width', '100%');
    rotXSlider.input(() => { rotationX = rotXSlider.value(); });
    
    createDiv('<div style="font-size:9px; color:#6b8ba8; margin-top:5px;">YAW (Y)</div>').parent(playbackDiv);
    rotYSlider = createSlider(0, TWO_PI, 0.8, 0.01);
    rotYSlider.parent(playbackDiv);
    rotYSlider.style('width', '100%');
    rotYSlider.input(() => { rotationY = rotYSlider.value(); });
    
    // Bottone per mostrare grafici 2D
    createDiv('<div style="height:1px; background:rgba(100, 180, 255, 0.3); margin:15px 0;"></div>').parent(panel);
    
    graphsButton = createButton('SHOW 2D GRAPHS');
    graphsButton.parent(panel);
    graphsButton.style('width', '100%');
    graphsButton.style('background', 'rgba(74, 222, 128, 0.2)');
    graphsButton.style('border', '1px solid #4ade80');
    graphsButton.style('color', '#4ade80');
    graphsButton.style('padding', '10px 16px');
    graphsButton.style('border-radius', '2px');
    graphsButton.style('cursor', 'pointer');
    graphsButton.style('font-weight', '600');
    graphsButton.style('font-size', '11px');
    graphsButton.style('font-family', 'Courier New, monospace');
    graphsButton.style('letter-spacing', '1px');
    graphsButton.mousePressed(toggleGraphs);
}

// ===== TOGGLE ZOOM =====
function toggleZoom() {
    zoomToggle = !zoomToggle;
    if (zoomToggle) {
        zoomToggleButton.html('ZOOM: ENABLED');
        zoomToggleButton.style('background', 'rgba(74, 222, 128, 0.2)');
        zoomToggleButton.style('border', '1px solid #4ade80');
        zoomToggleButton.style('color', '#4ade80');
        select('#zoomControl').style('display', 'flex');
    } else {
        zoomToggleButton.html('ZOOM: DISABLED');
        zoomToggleButton.style('background', 'rgba(239, 68, 68, 0.2)');
        zoomToggleButton.style('border', '1px solid #ef4444');
        zoomToggleButton.style('color', '#ef4444');
        select('#zoomControl').style('display', 'none');
    }
}

// ===== CREA SEZIONE UPLOAD PER DRONE =====
function createDroneUploadSection(droneId, droneName, droneColor, parent) {
    let section = createDiv('');
    section.parent(parent);
    section.style('background', 'rgba(15, 30, 60, 0.5)');
    section.style('border', '1px solid rgba(100, 180, 255, 0.3)');
    section.style('border-radius', '2px');
    section.style('padding', '10px');
    section.style('margin-bottom', '8px');
    
    // Header con nome e status
    let header = createDiv(`
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
            <div style="display:flex; align-items:center; gap:8px;">
                <div style="width:8px; height:8px; background:${droneColor}; box-shadow: 0 0 10px ${droneColor};"></div>
                <span style="font-weight:600; font-size:11px; letter-spacing:1px;">${droneName}</span>
            </div>
            <span id="${droneId}-status" style="font-size:10px; color:#6b8ba8; font-family: Courier New, monospace;">LOADING...</span>
        </div>
    `);
    header.parent(section);
    
    // Stats (nascosto inizialmente)
    let stats = createDiv('');
    stats.parent(section);
    stats.id(`${droneId}-stats`);
    stats.style('font-size', '9px');
    stats.style('color', '#8ab4d5');
    stats.style('margin-top', '6px');
    stats.style('display', 'none');
    stats.style('font-family', 'Courier New, monospace');
    stats.style('line-height', '1.4');
}

// ===== CARICAMENTO AUTOMATICO CSV =====
function loadDroneData(droneId, filepath) {
    loadTable(filepath, 'csv', 'header', 
        // Success callback
        (table) => {
            let processedData = [];
            for (let i = 0; i < table.getRowCount(); i++) {
                let row = table.getRow(i);
                let dataPoint = {
                    step: row.getNum('steps'),
                    timestamp: row.getString('timestamp'),
                    x: row.getNum('x_pos'),
                    y: row.getNum('y_pos'),
                    z: row.getNum('z_pos'),
                    vx: row.getNum('x_vel'),
                    vy: row.getNum('y_vel')
                };
                // Aggiungi solo se i dati sono validi
                if (!isNaN(dataPoint.x) && !isNaN(dataPoint.y) && !isNaN(dataPoint.z)) {
                    processedData.push(dataPoint);
                }
            }
            
            // Salva i dati
            dronesData[droneId].data = processedData;
            dronesData[droneId].loaded = true;
            
            // Aggiorna UI
            select(`#${droneId}-status`).html('✓ LOADED');
            select(`#${droneId}-status`).style('color', '#4ade80');
            
            // Mostra statistiche
            let statsDiv = select(`#${droneId}-stats`);
            statsDiv.style('display', 'block');
            let stats = calculateStats(processedData);
            statsDiv.html(`
                <strong>Punti:</strong> ${processedData.length}<br>
                <strong>Distanza:</strong> ${stats.distance}m<br>
                <strong>Alt. max:</strong> ${stats.maxAlt}m<br>
                <strong>Vel. media:</strong> ${stats.avgSpeed}m/s
            `);
            
            // Aggiorna bounds e max steps
            updateBounds();
            updateMaxSteps();
            stepSlider.attribute('max', maxSteps - 1);
            
            console.log(`✓ ${droneId.toUpperCase()} caricato: ${processedData.length} punti da ${filepath}`);
        },
        // Error callback
        (error) => {
            console.error(`✗ Errore caricamento ${droneId}:`, error);
            select(`#${droneId}-status`).html('✗ ERROR');
            select(`#${droneId}-status`).style('color', '#ef4444');
        }
    );
}

// ===== GESTIONE CARICAMENTO FILE CSV =====
function handleFile(file, droneId, droneName) {
    if (file.type !== 'text') {
        alert('Per favore carica un file CSV');
        return;
    }
    
    Papa.parse(file.file, {
        header: true,
        dynamicTyping: true,
        skipEmptyLines: true,
        complete: (results) => {
            // Processa i dati dal CSV
            let processedData = results.data.map(row => ({
                step: row.steps || row.step,
                timestamp: row.timestamp,
                x: parseFloat(row.x_pos),
                y: parseFloat(row.y_pos),
                z: parseFloat(row.z_pos),
                vx: parseFloat(row.x_vel),
                vy: parseFloat(row.y_vel)
            })).filter(row => !isNaN(row.x) && !isNaN(row.y) && !isNaN(row.z));
            
            // Salva i dati
            dronesData[droneId].data = processedData;
            dronesData[droneId].loaded = true;
            
            // Aggiorna UI
            select(`#${droneId}-status`).html('✓ LOADED');
            select(`#${droneId}-status`).style('color', '#4ade80');
            
            // Mostra statistiche
            let statsDiv = select(`#${droneId}-stats`);
            statsDiv.style('display', 'block');
            let stats = calculateStats(processedData);
            statsDiv.html(`
                <strong>Punti:</strong> ${processedData.length}<br>
                <strong>Distanza:</strong> ${stats.distance}m<br>
                <strong>Alt. max:</strong> ${stats.maxAlt}m<br>
                <strong>Vel. media:</strong> ${stats.avgSpeed}m/s
            `);
            
            // Aggiorna bounds e max steps
            updateBounds();
            updateMaxSteps();
            stepSlider.attribute('max', maxSteps - 1);
            
            console.log(`✓ ${droneName} caricato: ${processedData.length} punti`);
        },
        error: (error) => {
            alert(`Errore nel caricamento del file ${droneId}: ${error.message}`);
        }
    });
}

// ===== CALCOLA STATISTICHE =====
function calculateStats(data) {
    if (!data || data.length === 0) return { distance: 0, maxAlt: 0, avgSpeed: 0 };
    
    let totalDistance = 0;
    for (let i = 1; i < data.length; i++) {
        let dx = data[i].x - data[i-1].x;
        let dy = data[i].y - data[i-1].y;
        let dz = data[i].z - data[i-1].z;
        totalDistance += sqrt(dx*dx + dy*dy + dz*dz);
    }
    
    let maxAlt = max(data.map(d => d.z));
    let avgVx = data.reduce((sum, d) => sum + abs(d.vx), 0) / data.length;
    let avgVy = data.reduce((sum, d) => sum + abs(d.vy), 0) / data.length;
    let avgSpeed = sqrt(avgVx*avgVx + avgVy*avgVy);
    
    return {
        distance: totalDistance.toFixed(2),
        maxAlt: maxAlt.toFixed(2),
        avgSpeed: avgSpeed.toFixed(2)
    };
}

// ===== AGGIORNA BOUNDS =====
function updateBounds() {
    let allPoints = [];
    for (let drone in dronesData) {
        if (dronesData[drone].loaded) {
            allPoints = allPoints.concat(dronesData[drone].data);
        }
    }
    
    if (allPoints.length === 0) {
        bounds = null;
        return;
    }
    
    bounds = {
        minX: min(allPoints.map(p => p.x)),
        maxX: max(allPoints.map(p => p.x)),
        minY: min(allPoints.map(p => p.y)),
        maxY: max(allPoints.map(p => p.y)),
        minZ: min(allPoints.map(p => p.z)),
        maxZ: max(allPoints.map(p => p.z))
    };
}

// ===== AGGIORNA MAX STEPS =====
function updateMaxSteps() {
    maxSteps = 0;
    for (let drone in dronesData) {
        if (dronesData[drone].loaded) {
            maxSteps = max(maxSteps, dronesData[drone].data.length);
        }
    }
}

// ===== TOGGLE PLAY/PAUSE =====
function togglePlay() {
    isPlaying = !isPlaying;
    playButton.html(isPlaying ? 'PAUSE' : 'PLAY');
}

// ===== RESET ANIMAZIONE =====
function resetAnimation() {
    currentStep = 0;
    stepSlider.value(0);
    isPlaying = false;
    playButton.html('PLAY');
}

// ===== TOGGLE GRAFICI 2D =====
function toggleGraphs() {
    showGraphs = !showGraphs;
    if (showGraphs) {
        graphsButton.html('HIDE 2D GRAPHS');
        createGraphsWindow();
    } else {
        graphsButton.html('SHOW 2D GRAPHS');
        if (graphs2DCanvas) {
            graphs2DCanvas.remove();
            graphs2DCanvas = null;
        }
    }
}

// ===== CREA FINESTRA GRAFICI 2D =====
function createGraphsWindow() {
    // Crea un div per i grafici
    if (!graphs2DCanvas) {
        graphs2DCanvas = createDiv('');
        graphs2DCanvas.position(width - 420, 20);
        graphs2DCanvas.style('width', '400px');
        graphs2DCanvas.style('max-height', height - 40 + 'px');
        graphs2DCanvas.style('overflow-y', 'auto');
        graphs2DCanvas.style('background', 'rgba(25, 45, 85, 0.95)');
        graphs2DCanvas.style('border', '2px solid rgba(100, 180, 255, 0.6)');
        graphs2DCanvas.style('border-radius', '2px');
        graphs2DCanvas.style('padding', '20px');
        graphs2DCanvas.style('backdrop-filter', 'blur(5px)');
        graphs2DCanvas.style('box-shadow', '0 0 20px rgba(100, 180, 255, 0.3)');
        
        let title = createDiv('<h3 style="margin:0 0 20px 0; font-size:14px; color:#64b4ff; font-weight:600; letter-spacing:2px; text-align:center;">2D TRAJECTORY ANALYSIS</h3>');
        title.parent(graphs2DCanvas);
        
        // Crea grafici per ogni drone
        for (let droneId in dronesData) {
            if (dronesData[droneId].loaded) {
                createDroneGraph(droneId, graphs2DCanvas);
            }
        }
    }
}

// ===== CREA GRAFICO PER SINGOLO DRONE =====
function createDroneGraph(droneId, parentDiv) {
    let drone = dronesData[droneId];
    let droneColor = drone.color;
    let data = drone.data;
    
    // Sezione drone
    let section = createDiv('');
    section.parent(parentDiv);
    section.style('margin-bottom', '20px');
    section.style('padding', '15px');
    section.style('background', 'rgba(15, 30, 60, 0.5)');
    section.style('border', '1px solid rgba(100, 180, 255, 0.3)');
    section.style('border-radius', '2px');
    
    // Header
    let r = red(droneColor);
    let g = green(droneColor);
    let b = blue(droneColor);
    let colorHex = `rgb(${r}, ${g}, ${b})`;
    
    let header = createDiv(`
        <div style="display:flex; align-items:center; gap:10px; margin-bottom:15px; padding-bottom:10px; border-bottom:1px solid rgba(100, 180, 255, 0.3);">
            <div style="width:10px; height:10px; background:${colorHex}; box-shadow: 0 0 10px ${colorHex};"></div>
            <span style="font-weight:600; font-size:12px; letter-spacing:1.5px; color:#e8f4ff;">DRONE ${droneId.toUpperCase()}</span>
        </div>
    `);
    header.parent(section);
    
    // Mini canvas per grafico XY
    let canvasXY = createGraphics(360, 200);
    drawXYGraph(canvasXY, data, droneColor);
    let imgXY = createDiv('');
    imgXY.parent(section);
    imgXY.style('margin-bottom', '15px');
    let canvasImg = createImg(canvasXY.canvas.toDataURL());
    canvasImg.parent(imgXY);
    canvasImg.style('width', '100%');
    canvasImg.style('border', '1px solid rgba(100, 180, 255, 0.2)');
    canvasImg.style('border-radius', '2px');
    
    let labelXY = createDiv('<div style="font-size:10px; color:#8ab4d5; text-align:center; margin-top:5px;">XY TRAJECTORY (TOP VIEW)</div>');
    labelXY.parent(section);
    
    // Mini canvas per grafico altitudine
    let canvasAlt = createGraphics(360, 150);
    drawAltitudeGraph(canvasAlt, data, droneColor);
    let imgAlt = createDiv('');
    imgAlt.parent(section);
    imgAlt.style('margin-bottom', '15px');
    imgAlt.style('margin-top', '15px');
    let canvasImgAlt = createImg(canvasAlt.canvas.toDataURL());
    canvasImgAlt.parent(imgAlt);
    canvasImgAlt.style('width', '100%');
    canvasImgAlt.style('border', '1px solid rgba(100, 180, 255, 0.2)');
    canvasImgAlt.style('border-radius', '2px');
    
    let labelAlt = createDiv('<div style="font-size:10px; color:#8ab4d5; text-align:center; margin-top:5px;">ALTITUDE PROFILE</div>');
    labelAlt.parent(section);
    
    // Mini canvas per grafico velocità
    let canvasVel = createGraphics(360, 150);
    drawVelocityGraph(canvasVel, data, droneColor);
    let imgVel = createDiv('');
    imgVel.parent(section);
    imgVel.style('margin-top', '15px');
    let canvasImgVel = createImg(canvasVel.canvas.toDataURL());
    canvasImgVel.parent(imgVel);
    canvasImgVel.style('width', '100%');
    canvasImgVel.style('border', '1px solid rgba(100, 180, 255, 0.2)');
    canvasImgVel.style('border-radius', '2px');
    
    let labelVel = createDiv('<div style="font-size:10px; color:#8ab4d5; text-align:center; margin-top:5px;">SPEED PROFILE</div>');
    labelVel.parent(section);
}

// ===== DISEGNA GRAFICO XY =====
function drawXYGraph(pg, data, droneColor) {
    pg.background(10, 14, 39);
    
    let margin = 40;
    let w = pg.width - 2 * margin;
    let h = pg.height - 2 * margin;
    
    // Trova min/max
    let xValues = data.map(d => d.x);
    let yValues = data.map(d => d.y);
    let minX = min(xValues);
    let maxX = max(xValues);
    let minY = min(yValues);
    let maxY = max(yValues);
    
    // Griglia
    pg.stroke(30, 41, 59);
    pg.strokeWeight(1);
    for (let i = 0; i <= 5; i++) {
        let x = margin + (w * i) / 5;
        pg.line(x, margin, x, margin + h);
        let y = margin + (h * i) / 5;
        pg.line(margin, y, margin + w, y);
    }
    
    // Assi
    pg.stroke(100, 180, 255, 100);
    pg.strokeWeight(2);
    pg.line(margin, margin + h, margin + w, margin + h);
    pg.line(margin, margin, margin, margin + h);
    
    // Traiettoria
    pg.noFill();
    pg.stroke(droneColor);
    pg.strokeWeight(2);
    pg.beginShape();
    for (let i = 0; i < data.length; i++) {
        let x = map(data[i].x, minX, maxX, margin, margin + w);
        let y = map(data[i].y, minY, maxY, margin + h, margin);
        pg.vertex(x, y);
    }
    pg.endShape();
    
    // Punto iniziale
    let x0 = map(data[0].x, minX, maxX, margin, margin + w);
    let y0 = map(data[0].y, minY, maxY, margin + h, margin);
    pg.fill(droneColor);
    pg.noStroke();
    pg.circle(x0, y0, 8);
    
    // Labels assi
    pg.fill(138, 180, 213);
    pg.noStroke();
    pg.textSize(10);
    pg.textAlign(CENTER);
    pg.text('X Position (m)', pg.width / 2, pg.height - 10);
    pg.push();
    pg.translate(15, pg.height / 2);
    pg.rotate(-HALF_PI);
    pg.text('Y Position (m)', 0, 0);
    pg.pop();
}

// ===== DISEGNA GRAFICO ALTITUDINE =====
function drawAltitudeGraph(pg, data, droneColor) {
    pg.background(10, 14, 39);
    
    let margin = 40;
    let w = pg.width - 2 * margin;
    let h = pg.height - 2 * margin;
    
    // Trova min/max altitudine
    let zValues = data.map(d => d.z);
    let minZ = min(zValues);
    let maxZ = max(zValues);
    
    // Griglia
    pg.stroke(30, 41, 59);
    pg.strokeWeight(1);
    for (let i = 0; i <= 5; i++) {
        let x = margin + (w * i) / 5;
        pg.line(x, margin, x, margin + h);
        let y = margin + (h * i) / 5;
        pg.line(margin, y, margin + w, y);
    }
    
    // Assi
    pg.stroke(100, 180, 255, 100);
    pg.strokeWeight(2);
    pg.line(margin, margin + h, margin + w, margin + h);
    pg.line(margin, margin, margin, margin + h);
    
    // Area riempita
    pg.fill(droneColor.levels[0], droneColor.levels[1], droneColor.levels[2], 30);
    pg.noStroke();
    pg.beginShape();
    pg.vertex(margin, margin + h);
    for (let i = 0; i < data.length; i++) {
        let x = map(i, 0, data.length - 1, margin, margin + w);
        let y = map(data[i].z, minZ, maxZ, margin + h, margin);
        pg.vertex(x, y);
    }
    pg.vertex(margin + w, margin + h);
    pg.endShape(CLOSE);
    
    // Linea altitudine
    pg.noFill();
    pg.stroke(droneColor);
    pg.strokeWeight(2);
    pg.beginShape();
    for (let i = 0; i < data.length; i++) {
        let x = map(i, 0, data.length - 1, margin, margin + w);
        let y = map(data[i].z, minZ, maxZ, margin + h, margin);
        pg.vertex(x, y);
    }
    pg.endShape();
    
    // Labels
    pg.fill(138, 180, 213);
    pg.noStroke();
    pg.textSize(10);
    pg.textAlign(CENTER);
    pg.text('Time Steps', pg.width / 2, pg.height - 10);
    pg.push();
    pg.translate(15, pg.height / 2);
    pg.rotate(-HALF_PI);
    pg.text('Altitude (m)', 0, 0);
    pg.pop();
}

// ===== DISEGNA GRAFICO VELOCITÀ =====
function drawVelocityGraph(pg, data, droneColor) {
    pg.background(10, 14, 39);
    
    let margin = 40;
    let w = pg.width - 2 * margin;
    let h = pg.height - 2 * margin;
    
    // Calcola velocità totale
    let speeds = data.map(d => sqrt(d.vx * d.vx + d.vy * d.vy));
    let maxSpeed = max(speeds);
    let minSpeed = min(speeds);
    
    // Griglia
    pg.stroke(30, 41, 59);
    pg.strokeWeight(1);
    for (let i = 0; i <= 5; i++) {
        let x = margin + (w * i) / 5;
        pg.line(x, margin, x, margin + h);
        let y = margin + (h * i) / 5;
        pg.line(margin, y, margin + w, y);
    }
    
    // Assi
    pg.stroke(100, 180, 255, 100);
    pg.strokeWeight(2);
    pg.line(margin, margin + h, margin + w, margin + h);
    pg.line(margin, margin, margin, margin + h);
    
    // Area riempita
    pg.fill(droneColor.levels[0], droneColor.levels[1], droneColor.levels[2], 30);
    pg.noStroke();
    pg.beginShape();
    pg.vertex(margin, margin + h);
    for (let i = 0; i < speeds.length; i++) {
        let x = map(i, 0, speeds.length - 1, margin, margin + w);
        let y = map(speeds[i], minSpeed, maxSpeed, margin + h, margin);
        pg.vertex(x, y);
    }
    pg.vertex(margin + w, margin + h);
    pg.endShape(CLOSE);
    
    // Linea velocità
    pg.noFill();
    pg.stroke(droneColor);
    pg.strokeWeight(2);
    pg.beginShape();
    for (let i = 0; i < speeds.length; i++) {
        let x = map(i, 0, speeds.length - 1, margin, margin + w);
        let y = map(speeds[i], minSpeed, maxSpeed, margin + h, margin);
        pg.vertex(x, y);
    }
    pg.endShape();
    
    // Labels
    pg.fill(138, 180, 213);
    pg.noStroke();
    pg.textSize(10);
    pg.textAlign(CENTER);
    pg.text('Time Steps', pg.width / 2, pg.height - 10);
    pg.push();
    pg.translate(15, pg.height / 2);
    pg.rotate(-HALF_PI);
    pg.text('Speed (m/s)', 0, 0);
    pg.pop();
}

// ===== DISABILITA ZOOM CON SCROLL =====
function mouseWheel(event) {
    // Blocca lo zoom con scroll se il toggle è disabilitato
    if (!zoomToggle) {
        return false;
    }
    // Altrimenti p5.js gestirà lo zoom normalmente
    return true;
}

// ===== DRAW LOOP =====
function draw() {
    background(10, 14, 39);
    
    // Aggiorna contatore step
    select('#stepCounter').html(`STEP: ${currentStep} / ${maxSteps}`);
    
    // Animazione con velocità incrementale
    if (isPlaying && currentStep < maxSteps - 1) {
        currentStep = min(currentStep + speedIncrement, maxSteps - 1);
        stepSlider.value(currentStep);
    } else if (currentStep >= maxSteps - 1 && isPlaying) {
        isPlaying = false;
        playButton.html('PLAY');
    }
    
    // Applica zoom manuale (non orbitControl)
    push();
    scale(zoomLevel);
    
    // Setup rotazione
    rotateX(rotationX);
    rotateY(rotationY);
    
    // Se non ci sono dati, mostra messaggio
    if (!bounds) {
        fill(100, 116, 139);
        textAlign(CENTER, CENTER);
        textSize(16);
        text('Carica i file CSV dei tre droni per iniziare', 0, 0);
        pop();
        return;
    }
    
    // Disegna griglia di riferimento
    drawGrid();
    
    // Disegna assi coordinati
    drawAxes();
    
    // Disegna percorsi droni
    for (let droneName in dronesData) {
        let drone = dronesData[droneName];
        if (!drone.loaded) continue;
        drawDronePath(drone, droneName);
    }
    
    pop();
}

// ===== DISEGNA GRIGLIA =====
function drawGrid() {
    push();
    stroke(30, 41, 59);
    strokeWeight(1);
    noFill();
    
    let gridSize = 250;
    let gridStep = 50;
    
    for (let i = -gridSize; i <= gridSize; i += gridStep) {
        line(i, 0, -gridSize, i, 0, gridSize);
        line(-gridSize, 0, i, gridSize, 0, i);
    }
    pop();
}

// ===== DISEGNA ASSI =====
function drawAxes() {
    push();
    strokeWeight(3);
    
    // Asse X (rosso)
    stroke(255, 0, 0, 180);
    line(0, 0, 0, 100, 0, 0);
    
    // Label X
    push();
    translate(120, 0, 0);
    fill(255, 0, 0);
    noStroke();
    textAlign(CENTER, CENTER);
    textSize(14);
    text('X', 0, 0);
    pop();
    
    // Asse Y (verde)
    stroke(0, 255, 0, 180);
    line(0, 0, 0, 0, 100, 0);
    
    // Label Y
    push();
    translate(0, 120, 0);
    fill(0, 255, 0);
    noStroke();
    textAlign(CENTER, CENTER);
    textSize(14);
    text('Y', 0, 0);
    pop();
    
    // Asse Z (blu)
    stroke(0, 0, 255, 180);
    line(0, 0, 0, 0, 0, 100);
    
    // Label Z
    push();
    translate(0, 0, 120);
    fill(0, 0, 255);
    noStroke();
    textAlign(CENTER, CENTER);
    textSize(14);
    text('Z', 0, 0);
    pop();
    
    pop();
}

// ===== DISEGNA PERCORSO DRONE =====
function drawDronePath(drone, droneName) {
    let data = drone.data;
    let droneColor = drone.color;
    
    // Disegna trail (percorso)
    push();
    noFill();
    stroke(droneColor);
    strokeWeight(2);
    beginShape();
    for (let i = 0; i <= min(currentStep, data.length - 1); i++) {
        let p = data[i];
        let x = map(p.x, bounds.minX, bounds.maxX, -200, 200);
        let y = map(p.y, bounds.minY, bounds.maxY, -200, 200);
        let z = map(p.z, bounds.minZ, bounds.maxZ, -200, 200);
        vertex(x, y, z);
    }
    endShape();
    pop();
    
    // Disegna drone alla posizione corrente
    if (currentStep < data.length) {
        let p = data[currentStep];
        let x = map(p.x, bounds.minX, bounds.maxX, -200, 200);
        let y = map(p.y, bounds.minY, bounds.maxY, -200, 200);
        let z = map(p.z, bounds.minZ, bounds.maxZ, -200, 200);
        
        push();
        translate(x, y, z);
        
        // Sfera drone
        fill(droneColor);
        noStroke();
        sphere(8);
        
        // Label nome
        fill(255);
        textAlign(CENTER, CENTER);
        textSize(12);
        translate(0, -20, 0);
        text(droneName.toUpperCase(), 0, 0);
        pop();
    }
    
    // Disegna punto di partenza
    if (data.length > 0) {
        let p = data[0];
        let x = map(p.x, bounds.minX, bounds.maxX, -200, 200);
        let y = map(p.y, bounds.minY, bounds.maxY, -200, 200);
        let z = map(p.z, bounds.minZ, bounds.maxZ, -200, 200);
        
        push();
        translate(x, y, z);
        fill(droneColor);
        stroke(255, 100);
        strokeWeight(1);
        sphere(4);
        pop();
    }
}

// ===== RESIZE CANVAS =====
function windowResized() {
    resizeCanvas(windowWidth, windowHeight);
}