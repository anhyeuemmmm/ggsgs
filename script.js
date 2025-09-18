// Setup cơ bản
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(
  60,
  window.innerWidth / window.innerHeight,
  0.1,
  2000
);
camera.position.set(0, 0, 400);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

// Light
const light = new THREE.PointLight(0xffffff, 1.2);
light.position.set(200, 200, 200);
scene.add(light);

// === 1. Tạo trái tim bằng particles ===
function createHeartGeometry() {
  const x = y => Math.pow(Math.sin(y), 3);
  const y = t =>
    13 * Math.cos(t) -
    5 * Math.cos(2 * t) -
    2 * Math.cos(3 * t) -
    Math.cos(4 * t);

  const shape = new THREE.Shape();
  const points = [];
  for (let i = 0; i <= Math.PI * 2; i += 0.05) {
    points.push(new THREE.Vector2(x(i) * 16, y(i)));
  }
  shape.setFromPoints(points);

  const extrude = new THREE.ExtrudeGeometry(shape, {
    depth: 10,
    bevelEnabled: false,
  });
  return extrude;
}

const heartGeo = createHeartGeometry();
const heartMat = new THREE.PointsMaterial({
  color: 0xff4d6d,
  size: 2,
});
const heartPoints = new THREE.Points(heartGeo, heartMat);
heartPoints.position.y = 50;
scene.add(heartPoints);

// === 2. Nền sao ===
const starGeo = new THREE.BufferGeometry();
const starCount = 2000;
const positions = [];
for (let i = 0; i < starCount; i++) {
  positions.push(
    (Math.random() - 0.5) * 2000,
    (Math.random() - 0.5) * 2000,
    (Math.random() - 0.5) * 2000
  );
}
starGeo.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
const starMat = new THREE.PointsMaterial({ color: 0xffffff, size: 1 });
const stars = new THREE.Points(starGeo, starMat);
scene.add(stars);

// === 3. Trái tim icon bay quanh ===
const loaderTex = new THREE.TextureLoader();
const heartTexture = loaderTex.load(
  "https://cdn-icons-png.flaticon.com/512/210/210545.png"
);

const sprites = [];
for (let i = 0; i < 12; i++) {
  const mat = new THREE.SpriteMaterial({ map: heartTexture });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(30, 30, 1);
  scene.add(sprite);
  sprites.push({ sprite, angle: (i / 12) * Math.PI * 2 });
}

// === 4. Text vòng tròn ===
const fontLoader = new THREE.FontLoader();
let textMesh;
fontLoader.load(
  "https://threejs.org/examples/fonts/helvetiker_regular.typeface.json",
  (font) => {
    const textGeo = new THREE.TextGeometry("love you forever ♥ ", {
      font: font,
      size: 10,
      height: 1,
      curveSegments: 12,
    });
    textGeo.center();

    const textMat = new THREE.MeshBasicMaterial({ color: 0xffff66 });
    textMesh = new THREE.Mesh(textGeo, textMat);
    textMesh.position.y = -120;
    scene.add(textMesh);
  }
);

// === Animate ===
function animate() {
  requestAnimationFrame(animate);

  heartPoints.rotation.y += 0.002;

  // update sprite xoay quanh
  const time = Date.now() * 0.001;
  sprites.forEach((s, idx) => {
    const radius = 150;
    const angle = s.angle + time * 0.3;
    s.sprite.position.set(
      Math.cos(angle) * radius,
      50,
      Math.sin(angle) * radius
    );
  });

  if (textMesh) {
    textMesh.rotation.y += 0.01;
  }

  renderer.render(scene, camera);
}
animate();

// Responsive
window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});
