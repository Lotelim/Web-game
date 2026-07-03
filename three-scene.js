(() => {
  const container = document.getElementById("three-container");
  const WIDTH = 480;
  const HEIGHT = 640;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0d0f1a);

  const camera = new THREE.PerspectiveCamera(60, WIDTH / HEIGHT, 0.1, 100);

  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(WIDTH, HEIGHT);
  container.appendChild(renderer.domElement);

  const ambientLight = new THREE.AmbientLight(0x8888aa, 0.6);
  scene.add(ambientLight);

  const directionalLight = new THREE.DirectionalLight(0xffffff, 0.9);
  directionalLight.position.set(5, 6, 4);
  scene.add(directionalLight);

  const boxGeometry = new THREE.BoxGeometry(1.4, 1.4, 1.4);
  const boxMaterial = new THREE.MeshStandardMaterial({
    color: 0xFF5555,
    metalness: 0.3,
    roughness: 0.4,
  });
  const box = new THREE.Mesh(boxGeometry, boxMaterial);
  box.position.x = -1.4;
  scene.add(box);

  const icoGeometry = new THREE.IcosahedronGeometry(1, 0);
  const icoMaterial = new THREE.MeshStandardMaterial({
    color: 0x55AAFF,
    metalness: 0.1,
    roughness: 0.6,
    flatShading: true,
  });
  const icosahedron = new THREE.Mesh(icoGeometry, icoMaterial);
  icosahedron.position.x = 1.4;
  scene.add(icosahedron);
  let radius = 6;
  let theta = 0; 
  let phi = Math.PI / 2.4; 

  function updateCameraPosition() {
    camera.position.x = radius * Math.sin(phi) * Math.sin(theta);
    camera.position.y = radius * Math.cos(phi);
    camera.position.z = radius * Math.sin(phi) * Math.cos(theta);
    camera.lookAt(0, 0, 0);
  }
  updateCameraPosition();
  let isDragging = false;
  let lastX = 0;
  let lastY = 0;

  renderer.domElement.addEventListener("mousedown", (e) => {
    isDragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
  });

  window.addEventListener("mouseup", () => {
    isDragging = false;
  });

  window.addEventListener("mousemove", (e) => {
    if (!isDragging) return;
    const deltaX = e.clientX - lastX;
    const deltaY = e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;

    theta -= deltaX * 0.008;
    phi -= deltaY * 0.008;
    phi = Math.max(0.3, Math.min(Math.PI - 0.3, phi));

    updateCameraPosition();
  });

  renderer.domElement.addEventListener("touchstart", (e) => {
    isDragging = true;
    lastX = e.touches[0].clientX;
    lastY = e.touches[0].clientY;
  });
  window.addEventListener("touchend", () => {
    isDragging = false;
  });
  window.addEventListener(
    "touchmove",
    (e) => {
      if (!isDragging) return;
      const deltaX = e.touches[0].clientX - lastX;
      const deltaY = e.touches[0].clientY - lastY;
      lastX = e.touches[0].clientX;
      lastY = e.touches[0].clientY;

      theta -= deltaX * 0.008;
      phi -= deltaY * 0.008;
      phi = Math.max(0.3, Math.min(Math.PI - 0.3, phi));

      updateCameraPosition();
    },
    { passive: true }
  );

  renderer.domElement.addEventListener(
    "wheel",
    (e) => {
      e.preventDefault();
      radius += e.deltaY * 0.01;
      radius = Math.max(2.5, Math.min(15, radius));
      updateCameraPosition();
    },
    { passive: false }
  );

  function animate() {
    requestAnimationFrame(animate);

    box.rotation.x += 0.006;
    box.rotation.y += 0.010;

    icosahedron.rotation.x += 0.008;
    icosahedron.rotation.y -= 0.012;

    renderer.render(scene, camera);
  }
  animate();
})();
