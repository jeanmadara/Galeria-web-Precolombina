// js/three-setup.js
let scene, camera, renderer, controls;
let artifactMesh;
let gridHelper, floor; 
let isRotating = false;
let rotationSpeed = 0.01;

function initThree() {
    // Crear escena
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf5f0e1);

    // Crear cámara
    camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.set(0, 2, 7);
    camera.lookAt(0, 0, 0);

    // Crear renderer
    const canvas = document.getElementById('three-canvas');
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    renderer.setSize(canvas.clientWidth, canvas.clientHeight);
    renderer.setPixelRatio(window.devicePixelRatio);

    // Luz ambiente muy intensa
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.2);
    scene.add(ambientLight);

    // Luz direccional principal brillante
    const directionalLight = new THREE.DirectionalLight(0x76EF26, 5.5);
    directionalLight.position.set(0, 100, -10);
    directionalLight.castShadow = true;
    scene.add(directionalLight);

    // Luz direccional secundaria
    const directionalLight2 = new THREE.DirectionalLight(0xfff5e6, 1.0);
    directionalLight2.position.set(-5, -5, -5);
    scene.add(directionalLight2);

    // Luz puntual brillante frontal
    const pointLight = new THREE.PointLight(0xffffff, 1.2, 100);
    pointLight.position.set(0, 0, 10);
    scene.add(pointLight);

    // Luz puntual lateral
    const pointLight2 = new THREE.PointLight(0xffddaa, 0.8, 100);
    pointLight2.position.set(5, 3, 5);
    scene.add(pointLight2);

    // Crear malla de referencia (grid)
    createGridHelper();

    // Controles de órbita
    controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;

    // Crear artefacto inicial
    createArtifact(1);

    // Animación
    animate();
}
function createGridHelper() {
    // Crear malla de referencia
    gridHelper = new THREE.GridHelper(10, 20, 0x888888, 0x444444);
    scene.add(gridHelper);
    // Crear suelo real (plano)
    createFloor();
    // Crear ejes de referencia
    const axesHelper = new THREE.AxesHelper(5);
    scene.add(axesHelper);
}

function createFloor() {
    const floorGeometry = new THREE.PlaneGeometry(20, 20);
    const floorMaterial = new THREE.MeshPhongMaterial({
        color: 0xdddddd,
        shininess: 30,
        side: THREE.DoubleSide,
        transparent: false,
        opacity: 0.7
    });
    
    floor = new THREE.Mesh(floorGeometry, floorMaterial); // Guardar referencia
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;    
    scene.add(floor);
}

function createArtifact(id) {
    // Eliminar artefacto anterior si existe
    if (artifactMesh) {
        scene.remove(artifactMesh);
    }
    // Crear cargador GLTF
    const loader = new THREE.GLTFLoader();
    switch(id) {
        case 1: // Venus de Valdivia
            loader.load('3dmodels/venus.glb', function(gltf) {
                setupModel(gltf, 4);
            }, undefined, function(error) {
                console.error('Error cargando venus.glb:', error);
                createFallbackVenus();
            });
            break;
        case 2: // Sello Chorrera
            loader.load('3dmodels/sellos.glb', function(gltf) {
                setupModel(gltf, 4);
            }, undefined, function(error) {
                console.error('Error cargando sello.glb:', error);
                createFallbackCylinder();
            });
            break;
        case 3: // Músico Jama-Coaque
            loader.load('3dmodels/musico.glb', function(gltf) {
                setupModel(gltf, 4);
            }, undefined, function(error) {
                console.error('Error cargando musico.glb:', error);
                createFallbackMusician();
            });
            break;
        case 4: // Jaguar Tolita
            loader.load('3dmodels/jaguar.glb', function(gltf) {
                setupModel(gltf, 4);
            }, undefined, function(error) {
                console.error('Error cargando jaguar.glb:', error);
                createFallbackJaguar();
            });
            break;
        case 5: // Patrón Manteño
            loader.load('3dmodels/pajaro.glb', function(gltf) {
                setupModel(gltf, 4);
            }, undefined, function(error) {
                console.error('Error cargando patron.glb:', error);
                createFallbackPattern();
            });
            break;
        default:
            createFallbackDefault();
    }
}

function setupModel(gltf, scale) {
    artifactMesh = gltf.scene;
    
    // Ajustar posición y escala
    artifactMesh.position.set(0, 0, 0);
    artifactMesh.scale.set(scale, scale, scale);
    
    // Centrar el modelo
    const box = new THREE.Box3().setFromObject(artifactMesh);
    const center = box.getCenter(new THREE.Vector3());
    artifactMesh.position.x = -center.x;
    artifactMesh.position.y = -center.y;
    artifactMesh.position.z = -center.z;

     // POSICIONAR LA MALLA DE REFERENCIA SEGÚN EL MODELO
    const boundingBox = new THREE.Box3().setFromObject(artifactMesh);
    const minY = boundingBox.min.y;
    gridHelper.position.y = minY; // Posicionar malla en la base del modelo
    
    floor.position.y = minY; // Solo mover el suelo

    // Ajustar materiales para más brillo
    artifactMesh.traverse((child) => {
        if (child.isMesh) {
            if (child.material) {
                // Aumentar el brillo de los materiales existentes
                child.material.shininess = 100;
                child.material.specular = new THREE.Color(0xffffff);
                
                // Si el material no tiene suficiente emisión, agregar un poco
                if (!child.material.emissive) {
                    child.material.emissive = new THREE.Color(0x222222);
                }
            }
        }
    });
    
    scene.add(artifactMesh);
}

// Funciones fallback
function createFallbackVenus() {
    const geometry = new THREE.SphereGeometry(1, 32, 32);
    const material = new THREE.MeshPhongMaterial({ 
        color: 0xd4a574,
        shininess: 100,
        specular: new THREE.Color(0xffffff)
    });
    artifactMesh = new THREE.Mesh(geometry, material);
    scene.add(artifactMesh);
}

function createFallbackCylinder() {
    const geometry = new THREE.CylinderGeometry(0.8, 0.8, 0.3, 32);
    const material = new THREE.MeshPhongMaterial({ 
        color: 0x8b4513,
        shininess: 100,
        specular: new THREE.Color(0xffffff)
    });
    artifactMesh = new THREE.Mesh(geometry, material);
    scene.add(artifactMesh);
}

function createFallbackMusician() {
    const geometry = new THREE.CylinderGeometry(0.4, 0.4, 1.5, 16);
    const material = new THREE.MeshPhongMaterial({ 
        color: 0xa0522d,
        shininess: 100,
        specular: new THREE.Color(0xffffff)
    });
    artifactMesh = new THREE.Mesh(geometry, material);
    scene.add(artifactMesh);
}

function createFallbackJaguar() {
    const geometry = new THREE.BoxGeometry(1.5, 0.8, 0.6);
    const material = new THREE.MeshPhongMaterial({ 
        color: 0x8b4513,
        shininess: 100,
        specular: new THREE.Color(0xffffff)
    });
    artifactMesh = new THREE.Mesh(geometry, material);
    scene.add(artifactMesh);
}

function createFallbackPattern() {
    const geometry = new THREE.TorusKnotGeometry(0.8, 0.3, 100, 16);
    const material = new THREE.MeshPhongMaterial({ 
        color: 0xcd853f,
        shininess: 100,
        specular: new THREE.Color(0xffffff)
    });
    artifactMesh = new THREE.Mesh(geometry, material);
    scene.add(artifactMesh);
}

function createFallbackDefault() {
    const geometry = new THREE.BoxGeometry(1, 1, 1);
    const material = new THREE.MeshPhongMaterial({ 
        color: 0x8b4513,
        shininess: 100,
        specular: new THREE.Color(0xffffff)
    });
    artifactMesh = new THREE.Mesh(geometry, material);
    scene.add(artifactMesh);
}

function animate() {
    requestAnimationFrame(animate);
    
    if (isRotating && artifactMesh) {
        artifactMesh.rotation.y += rotationSpeed;
    }
    
    controls.update();
    renderer.render(scene, camera);
}

function toggleRotation() {
    isRotating = !isRotating;
    return isRotating;
}

function resetRotation() {
    if (artifactMesh) {
        artifactMesh.rotation.set(0, 0, 0);
    }
    rotationSpeed = 0.01;
}

function setRotationSpeed(speed) {
    rotationSpeed = speed;
}

// Hacer funciones disponibles globalmente
window.ThreeSetup = {
    initThree,
    createArtifact,
    toggleRotation,
    resetRotation,
    setRotationSpeed
};