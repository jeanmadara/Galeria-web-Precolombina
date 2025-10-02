// js/main.js
document.addEventListener('DOMContentLoaded', function() {
    // Inicializar Three.js
    ThreeSetup.initThree();

    // Configurar event listeners
    setupEventListeners();

    // Manejar redimensionamiento
    window.addEventListener('resize', handleResize);
});

function setupEventListeners() {
    // Selección de artefactos
    document.querySelectorAll('.artifact-item').forEach(item => {
        item.addEventListener('click', function() {
            const id = parseInt(this.dataset.id);
            
            // Actualizar UI
            document.querySelectorAll('.artifact-item').forEach(el => {
                el.classList.remove('active');
            });
            this.classList.add('active');
            
            // Actualizar información
            updateArtifactInfo(id);
            
            // Crear nuevo artefacto
            ThreeSetup.createArtifact(id);
        });
    });

    // Controles de rotación
    document.getElementById('rotate-btn').addEventListener('click', function() {
        const isRotating = ThreeSetup.toggleRotation();
        this.innerHTML = isRotating ? '<span>⏸</span> Pausar' : '<span>▶</span> Rotar';
    });

    document.getElementById('reset-btn').addEventListener('click', function() {
        ThreeSetup.resetRotation();
    });
}

function updateArtifactInfo(id) {
    const artifact = artifacts[id];
    if (artifact) {
        document.getElementById('artifact-name').textContent = artifact.name;
        document.getElementById('artifact-description').textContent = artifact.description;
        document.getElementById('artifact-symbolism').textContent = artifact.symbolism;
        document.getElementById('artifact-geometry').textContent = artifact.geometry;
        document.getElementById('artifact-materials').textContent = artifact.materials;
    }
}

function handleResize() {
    const canvas = document.getElementById('three-canvas');
    const camera = ThreeSetup.camera; // Asumiendo que camera es accesible
    const renderer = ThreeSetup.renderer; // Asumiendo que renderer es accesible
    
    if (camera && renderer && canvas) {
        camera.aspect = canvas.clientWidth / canvas.clientHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(canvas.clientWidth, canvas.clientHeight);
    }
}