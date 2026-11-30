import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

// Dental anatomical constants (approximate adult mandibular dimensions in mm)
// Arch width ~50-54mm, arch depth ~40-44mm, bone height ~26-30mm
export const ARCH_POINTS = [
  // Right molars to central incisors to Left molars (FDI numbering)
  { id: 48, name: "Third Molar (R)", type: "molar", t: -0.92, x: 26, z: 28, y: 0, missing: true },
  { id: 47, name: "Second Molar (R)", type: "molar", t: -0.78, x: 24, z: 20, y: 0 },
  { id: 46, name: "First Molar (R)", type: "molar", t: -0.62, x: 22, z: 12, y: 0.5 },
  { id: 45, name: "Second Premolar (R)", type: "premolar", t: -0.46, x: 19, z: 4, y: 1.0 },
  { id: 44, name: "First Premolar (R)", type: "premolar", t: -0.32, x: 16, z: -3, y: 1.2 },
  { id: 43, name: "Canine (R)", type: "canine", t: -0.20, x: 11, z: -9, y: 1.5 },
  { id: 42, name: "Lateral Incisor (R)", type: "incisor", t: -0.11, x: 6, z: -13, y: 1.8 },
  { id: 41, name: "Central Incisor (R)", type: "incisor", t: -0.04, x: 2, z: -15, y: 2.0 },
  { id: 31, name: "Central Incisor (L)", type: "incisor", t: 0.04, x: -2, z: -15, y: 2.0 },
  { id: 32, name: "Lateral Incisor (L)", type: "incisor", t: 0.11, x: -6, z: -13, y: 1.8 },
  { id: 33, name: "Canine (L)", type: "canine", t: 0.20, x: -11, z: -9, y: 1.5 },
  { id: 34, name: "First Premolar (L)", type: "premolar", t: 0.32, x: -16, z: -3, y: 1.2 },
  { id: 35, name: "Second Premolar (L)", type: "premolar", t: 0.46, x: -19, z: 4, y: 1.0 },
  { id: 36, name: "First Molar (L)", type: "molar", t: 0.62, x: -22, z: 12, y: 0.5, missing: true }, // Key implant site
  { id: 37, name: "Second Molar (L)", type: "molar", t: 0.78, x: -24, z: 20, y: 0 },
  { id: 38, name: "Third Molar (L)", type: "molar", t: 0.92, x: -26, z: 28, y: 0, missing: true }
];

// Inferior Alveolar Nerve paths (Right and Left canals)
// Starts at mandibular foramen (posterior, superior, medial), travels through canal, exits at mental foramen (between premolars)
export const NERVE_POINTS_LEFT = [
  new THREE.Vector3(-25, 12, 30),     // Mandibular foramen (internal ramus)
  new THREE.Vector3(-24, 4, 25),      // Descending into mandibular body
  new THREE.Vector3(-23, -3, 18),     // Under 2nd molar (#37) - depth ~9mm from crest
  new THREE.Vector3(-21, -6, 12),     // Under 1st molar (#36) - critical implant site!
  new THREE.Vector3(-18, -6, 5),      // Under 2nd premolar (#35)
  new THREE.Vector3(-15, -4, -1),     // Exiting at Mental Foramen
  new THREE.Vector3(-13, -5, -4)      // Anterior incisive branch terminus
];

export const NERVE_POINTS_RIGHT = [
  new THREE.Vector3(25, 12, 30),      // Mandibular foramen
  new THREE.Vector3(24, 4, 25),
  new THREE.Vector3(23, -3, 18),
  new THREE.Vector3(21, -6, 12),
  new THREE.Vector3(18, -6, 5),
  new THREE.Vector3(15, -4, -1),      // Mental Foramen
  new THREE.Vector3(13, -5, -4)
];

/**
 * Creates custom procedural mandible bone geometry
 */
export function createMandibleGeometry() {
  const geom = new THREE.BufferGeometry();
  const vertices = [];
  const normals = [];
  const uvs = [];
  const colors = [];
  const indices = [];

  // Construct cross-sectional rings along the U-shaped jaw arch
  const segments = 40;
  const crossSections = [];

  for (let i = 0; i <= segments; i++) {
    const t = (i / segments) * 2 - 1; // -1 to +1
    // Arch curve
    const x = -t * 25.5;
    const z = 22 * t * t - 14;
    // Base height and width along the arch
    const isAnterior = Math.abs(t) < 0.3;
    const width = isAnterior ? 8.5 : 12.0 + Math.abs(t) * 3.5;
    const height = 18 + Math.abs(t) * 8;
    const yTop = 2.0 - (1 - Math.abs(t)) * 1.5;
    const yBottom = yTop - height;

    // Normal vector perpendicular to curve in XZ plane
    const dx = -25.5;
    const dz = 44 * t;
    const len = Math.sqrt(dx * dx + dz * dz);
    const nx = -dz / len;
    const nz = dx / len;

    // Cross-section ring points:
    // 0: Crest lingual, 1: Crest buccal, 2: Mid buccal, 3: Inferior border buccal, 4: Inferior border lingual, 5: Mid lingual
    const pts = [
      new THREE.Vector3(x - nx * (width * 0.35), yTop, z - nz * (width * 0.35)),
      new THREE.Vector3(x + nx * (width * 0.35), yTop, z + nz * (width * 0.35)),
      new THREE.Vector3(x + nx * (width * 0.55), yTop - height * 0.45, z + nz * (width * 0.55)),
      new THREE.Vector3(x + nx * (width * 0.35), yBottom, z + nz * (width * 0.35)),
      new THREE.Vector3(x - nx * (width * 0.35), yBottom, z - nz * (width * 0.35)),
      new THREE.Vector3(x - nx * (width * 0.45), yTop - height * 0.45, z - nz * (width * 0.45))
    ];

    crossSections.push({ pts, t });
  }

  // Build vertex buffers from cross section rings
  let vertexOffset = 0;
  for (let s = 0; s < segments; s++) {
    const r1 = crossSections[s].pts;
    const r2 = crossSections[s + 1].pts;
    const tVal = Math.abs(crossSections[s].t);

    for (let p = 0; p < 6; p++) {
      const nextP = (p + 1) % 6;
      const v0 = r1[p];
      const v1 = r1[nextP];
      const v2 = r2[nextP];
      const v3 = r2[p];

      // Two triangles per quad
      const baseIdx = vertices.length / 3;
      vertices.push(v0.x, v0.y, v0.z, v1.x, v1.y, v1.z, v2.x, v2.y, v2.z, v3.x, v3.y, v3.z);

      // Normal approximation
      const edge1 = new THREE.Vector3().subVectors(v1, v0);
      const edge2 = new THREE.Vector3().subVectors(v3, v0);
      const normal = new THREE.Vector3().crossVectors(edge1, edge2).normalize();
      for (let k = 0; k < 4; k++) normals.push(normal.x, normal.y, normal.z);

      uvs.push(0, 0, 1, 0, 1, 1, 0, 1);

      // Bone density vertex coloring:
      // Crest and cortical plates = D1/D2 high density (Teal/Blue), Base = D3, Spongiosa interior = D4
      const isCrest = (p === 0 || p === 1);
      const r = isCrest ? 0.85 : 0.92;
      const g = isCrest ? 0.88 : 0.90;
      const b = isCrest ? 0.78 : 0.80;
      for (let k = 0; k < 4; k++) colors.push(r, g, b);

      indices.push(baseIdx, baseIdx + 1, baseIdx + 2);
      indices.push(baseIdx, baseIdx + 2, baseIdx + 3);
    }
  }

  geom.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  geom.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geom.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geom.setIndex(indices);
  geom.computeVertexNormals();

  return geom;
}

/**
 * Creates 3D Tooth mesh (crown + anatomical root)
 */
export function createToothMesh(tooth, materials) {
  const group = new THREE.Group();
  group.name = `Tooth_${tooth.id}`;

  let crownGeom, rootGeom;

  if (tooth.type === "molar") {
    // Molar crown: broad, rounded occlusal table with cusps
    crownGeom = new THREE.CylinderGeometry(4.2, 4.0, 4.2, 12);
    // Add bifurcated roots
    const root1Geom = new THREE.ConeGeometry(1.6, 9.5, 8);
    const root2Geom = new THREE.ConeGeometry(1.5, 9.0, 8);
    root1Geom.rotateX(Math.PI);
    root2Geom.rotateX(Math.PI);

    const root1 = new THREE.Mesh(root1Geom, materials.root);
    root1.position.set(1.4, -6.0, 0);
    root1.rotation.z = -0.12;

    const root2 = new THREE.Mesh(root2Geom, materials.root);
    root2.position.set(-1.4, -5.8, 0);
    root2.rotation.z = 0.12;

    group.add(root1);
    group.add(root2);
  } else if (tooth.type === "premolar") {
    // Premolar: bicuspid crown, single/dual tapered root
    crownGeom = new THREE.CylinderGeometry(3.2, 3.0, 4.5, 10);
    const rGeom = new THREE.ConeGeometry(1.4, 9.0, 8);
    rGeom.rotateX(Math.PI);
    const root = new THREE.Mesh(rGeom, materials.root);
    root.position.set(0, -6.0, 0);
    group.add(root);
  } else if (tooth.type === "canine") {
    // Canine: prominent pointed cusp, deep sturdy root
    crownGeom = new THREE.ConeGeometry(3.0, 5.5, 8);
    const rGeom = new THREE.ConeGeometry(1.6, 12.0, 8);
    rGeom.rotateX(Math.PI);
    const root = new THREE.Mesh(rGeom, materials.root);
    root.position.set(0, -7.5, 0);
    group.add(root);
  } else {
    // Incisor: chisel crown, slender root
    crownGeom = new THREE.BoxGeometry(3.8, 4.8, 1.8);
    const rGeom = new THREE.ConeGeometry(1.1, 9.0, 6);
    rGeom.rotateX(Math.PI);
    const root = new THREE.Mesh(rGeom, materials.root);
    root.position.set(0, -6.0, 0);
    group.add(root);
  }

  const crown = new THREE.Mesh(crownGeom, materials.crown);
  crown.position.set(0, 0, 0);
  crown.castShadow = true;
  group.add(crown);

  // Position tooth along dental arch
  group.position.set(tooth.x, tooth.y + 2.5, tooth.z);

  // Rotate tooth outward normal to arch
  const angle = Math.atan2(tooth.x, -tooth.z + 10);
  group.rotation.y = angle * 0.8;

  return group;
}

/**
 * Creates 3D Titanium Dental Implant model with threads, apex and safety envelope
 */
export function createImplantMesh(specs, materials) {
  const { diameter = 4.2, length = 11.5, angle = 0 } = specs;
  const group = new THREE.Group();
  group.name = "Dental_Implant_Assembly";

  const radius = diameter / 2;
  const radiusApex = radius * 0.72; // Tapered body

  // Implant body: tapered cylinder with threaded ridges
  const bodyGeom = new THREE.CylinderGeometry(radius, radiusApex, length, 24);
  const bodyMesh = new THREE.Mesh(bodyGeom, materials.implant);
  bodyMesh.position.y = -length / 2;
  bodyMesh.castShadow = true;
  group.add(bodyMesh);

  // Threads: helical ring ridges along length
  const threadCount = Math.floor(length / 1.1);
  const threadGeom = new THREE.TorusGeometry(radius * 1.05, 0.18, 6, 24);
  threadGeom.rotateX(Math.PI / 2);
  for (let i = 1; i < threadCount; i++) {
    const thread = new THREE.Mesh(threadGeom, materials.implant);
    const t = i / threadCount;
    thread.position.y = -t * (length - 1.5) - 0.8;
    const currentR = radius * (1 - t * 0.28);
    thread.scale.set(currentR / radius, 1, currentR / radius);
    group.add(thread);
  }

  // Rounded apex dome
  const apexGeom = new THREE.SphereGeometry(radiusApex, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2);
  apexGeom.rotateX(Math.PI);
  const apexMesh = new THREE.Mesh(apexGeom, materials.implant);
  apexMesh.position.y = -length;
  group.add(apexMesh);

  // Prosthetic platform / Collar (Hex connection)
  const collarGeom = new THREE.CylinderGeometry(radius * 0.95, radius, 1.2, 6);
  const collarMesh = new THREE.Mesh(collarGeom, materials.implantCollar);
  collarMesh.position.y = 0.6;
  group.add(collarMesh);

  // 2.0 mm Safety Envelope (Surrounding cylinder + hemispherical buffer)
  const safeRadius = radius + 2.0; // 2mm buffer circumferentially
  const safeLength = length + 2.0; // 2mm buffer apically
  const safetyGeom = new THREE.CylinderGeometry(safeRadius, safeRadius * 0.85, safeLength, 20);
  const safetyMesh = new THREE.Mesh(safetyGeom, materials.safetyZone);
  safetyMesh.position.y = -safeLength / 2;
  safetyMesh.name = "SafetyZoneEnvelope";
  group.add(safetyMesh);

  // Apex clearance measurement sphere
  const apexPointGeom = new THREE.SphereGeometry(0.5, 8, 8);
  const apexPointMesh = new THREE.Mesh(apexPointGeom, materials.apexPoint);
  apexPointMesh.position.y = -length;
  apexPointMesh.name = "ApexPoint";
  group.add(apexPointMesh);

  return group;
}

/**
 * Calculates shortest Euclidean distance from implant apex to the nerve canal 3D spline
 */
export function calculateNerveClearance(implantPos, implantAngle, implantLength, nerveCurve) {
  // Compute world position of implant apex
  const rad = (implantAngle * Math.PI) / 180;
  // Apex offset in local coordinates: Y = -implantLength
  const apexX = implantPos.x + Math.sin(rad) * implantLength;
  const apexY = implantPos.y - Math.cos(rad) * implantLength;
  const apexZ = implantPos.z;
  const apexVec = new THREE.Vector3(apexX, apexY, apexZ);

  let minDistance = Infinity;
  let nearestNervePoint = new THREE.Vector3();

  // Sample nerve spline with 60 subdivisions
  const points = nerveCurve.getPoints(60);
  for (let i = 0; i < points.length; i++) {
    const d = apexVec.distanceTo(points[i]);
    if (d < minDistance) {
      minDistance = d;
      nearestNervePoint.copy(points[i]);
    }
  }

  return {
    distance: minDistance,
    apexPosition: apexVec,
    nearestPoint: nearestNervePoint,
    isSafe: minDistance >= 2.0,
    isWarning: minDistance >= 1.0 && minDistance < 2.0,
    isDanger: minDistance < 1.0
  };
}

/**
 * Builds the complete Three.js Dental Clinical Scene
 */
export class Dental3DScene {
  constructor(container, options = {}) {
    this.container = container;
    this.options = options;
    this.animationId = null;
    this.disposed = false;

    // Dimensions
    this.width = container.clientWidth || 640;
    this.height = container.clientHeight || 420;

    // Renderer
    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance"
    });
    this.renderer.setSize(this.width, this.height);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.container.appendChild(this.renderer.domElement);

    // Scene
    this.scene = new THREE.Scene();

    // Camera
    this.camera = new THREE.PerspectiveCamera(38, this.width / this.height, 1, 1000);
    this.camera.position.set(-35, 30, 75);

    // Controls
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;
    this.controls.target.set(0, 0, 8);
    this.controls.maxDistance = 220;
    this.controls.minDistance = 20;

    // Materials dictionary
    this.initMaterials();

    // Setup Lighting
    this.initLights();

    // Build Anatomy
    this.buildAnatomy();

    // Build Implant
    this.implantSpecs = options.implantSpecs || { diameter: 4.2, length: 11.5, angle: 0, toothId: 36 };
    this.buildImplant();

    // Caliper line
    this.initCaliperLine();

    // Render loop
    this.animate = this.animate.bind(this);
    this.animate();

    // Resize observer
    this.resizeObserver = new ResizeObserver(() => this.onResize());
    this.resizeObserver.observe(this.container);
  }

  initMaterials() {
    this.materials = {
      // Natural Opaque Bone
      boneRealistic: new THREE.MeshStandardMaterial({
        color: 0xF2ECE1,
        roughness: 0.65,
        metalness: 0.05,
        vertexColors: false,
        side: THREE.DoubleSide
      }),
      // CBCT / X-ray Semi-Transparent Bone
      boneXRay: new THREE.MeshStandardMaterial({
        color: 0x6E8BA8,
        transparent: true,
        opacity: 0.32,
        roughness: 0.4,
        metalness: 0.1,
        depthWrite: false,
        side: THREE.DoubleSide
      }),
      // Bone Density Heatmap
      boneHeatmap: new THREE.MeshStandardMaterial({
        vertexColors: true,
        roughness: 0.5,
        side: THREE.DoubleSide
      }),
      // Tooth Crown
      crown: new THREE.MeshPhysicalMaterial({
        color: 0xFDFBF7,
        roughness: 0.22,
        clearcoat: 0.4,
        clearcoatRoughness: 0.15
      }),
      // Tooth Root
      root: new THREE.MeshStandardMaterial({
        color: 0xEADBB8,
        roughness: 0.7
      }),
      // Inferior Alveolar Nerve Canal (Glowing amber/orange)
      nerve: new THREE.MeshStandardMaterial({
        color: 0xFF9900,
        emissive: 0xFF7700,
        emissiveIntensity: 0.9,
        roughness: 0.3
      }),
      // Surgical Titanium Implant
      implant: new THREE.MeshStandardMaterial({
        color: 0x90A0B2,
        metalness: 0.88,
        roughness: 0.24
      }),
      implantCollar: new THREE.MeshStandardMaterial({
        color: 0xB0C2D6,
        metalness: 0.92,
        roughness: 0.15
      }),
      // 2.0 mm Safety Zone Envelope
      safetyZone: new THREE.MeshStandardMaterial({
        color: 0x1FA79B,
        transparent: true,
        opacity: 0.26,
        depthWrite: false
      }),
      apexPoint: new THREE.MeshBasicMaterial({
        color: 0xFFFFFF
      })
    };
  }

  initLights() {
    // Ambient light
    const ambient = new THREE.AmbientLight(0xffffff, 0.7);
    this.scene.add(ambient);

    // Directional key light
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.2);
    keyLight.position.set(45, 60, 50);
    keyLight.castShadow = true;
    this.scene.add(keyLight);

    // Fill light
    const fillLight = new THREE.DirectionalLight(0xb0d4ff, 0.6);
    fillLight.position.set(-50, 20, -40);
    this.scene.add(fillLight);

    // Rim light (underneath for medical depth)
    const rimLight = new THREE.DirectionalLight(0x1fa79b, 0.4);
    rimLight.position.set(0, -40, 20);
    this.scene.add(rimLight);
  }

  buildAnatomy() {
    this.anatomyGroup = new THREE.Group();
    this.scene.add(this.anatomyGroup);

    // 1. Mandible Bone
    this.mandibleGeom = createMandibleGeometry();
    this.mandibleMesh = new THREE.Mesh(this.mandibleGeom, this.materials.boneXRay);
    this.mandibleMesh.receiveShadow = true;
    this.mandibleMesh.castShadow = true;
    this.anatomyGroup.add(this.mandibleMesh);

    // 2. Teeth along Arch
    this.teethGroup = new THREE.Group();
    this.anatomyGroup.add(this.teethGroup);
    ARCH_POINTS.forEach(t => {
      // Don't render missing tooth where implant is placed (#36)
      if (t.id === (this.options.selectedTooth || 36)) return;
      const toothMesh = createToothMesh(t, this.materials);
      this.teethGroup.add(toothMesh);
    });

    // 3. Inferior Alveolar Nerve Canals (Left & Right)
    this.leftNerveCurve = new THREE.CatmullRomCurve3(NERVE_POINTS_LEFT);
    this.rightNerveCurve = new THREE.CatmullRomCurve3(NERVE_POINTS_RIGHT);

    const nerveTubeGeomLeft = new THREE.TubeGeometry(this.leftNerveCurve, 40, 1.4, 12, false);
    const nerveTubeGeomRight = new THREE.TubeGeometry(this.rightNerveCurve, 40, 1.4, 12, false);

    this.leftNerveMesh = new THREE.Mesh(nerveTubeGeomLeft, this.materials.nerve);
    this.rightNerveMesh = new THREE.Mesh(nerveTubeGeomRight, this.materials.nerve);

    this.anatomyGroup.add(this.leftNerveMesh);
    this.anatomyGroup.add(this.rightNerveMesh);

    // Floor grid indicator (faint surgical reference grid)
    const grid = new THREE.GridHelper(90, 18, 0x1FA79B, 0x22354E);
    grid.position.y = -22;
    this.anatomyGroup.add(grid);
  }

  buildImplant() {
    if (this.implantMesh) {
      this.scene.remove(this.implantMesh);
    }

    this.implantMesh = createImplantMesh(this.implantSpecs, this.materials);

    // Position implant at target tooth site (#36: X = -21.5, Y = 1.0, Z = 12.0)
    const targetTooth = ARCH_POINTS.find(t => t.id === (this.implantSpecs.toothId || 36)) || ARCH_POINTS[13];
    this.implantOrigin = new THREE.Vector3(targetTooth.x, targetTooth.y + 1.0, targetTooth.z);

    this.implantMesh.position.copy(this.implantOrigin);
    this.implantMesh.rotation.z = (this.implantSpecs.angle * Math.PI) / 180;

    this.scene.add(this.implantMesh);
  }

  initCaliperLine() {
    const lineGeom = new THREE.BufferGeometry();
    lineGeom.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 0, 0, 0], 3));
    this.caliperLineMat = new THREE.LineDashedMaterial({
      color: 0x00FFCC,
      dashSize: 1.2,
      gapSize: 0.8,
      linewidth: 2
    });
    this.caliperLine = new THREE.Line(lineGeom, this.caliperLineMat);
    this.caliperLine.computeLineDistances();
    this.scene.add(this.caliperLine);
  }

  updateImplant(specs) {
    this.implantSpecs = { ...this.implantSpecs, ...specs };
    this.buildImplant();

    // Recalculate distance to left nerve
    const clearance = calculateNerveClearance(
      this.implantOrigin,
      this.implantSpecs.angle,
      this.implantSpecs.length,
      this.leftNerveCurve
    );

    // Update safety zone color
    if (clearance.isDanger) {
      this.materials.safetyZone.color.setHex(0xD64545); // Red
    } else if (clearance.isWarning) {
      this.materials.safetyZone.color.setHex(0xE8A317); // Amber
    } else {
      this.materials.safetyZone.color.setHex(0x1FA79B); // Green / Teal
    }

    // Update caliper line in 3D
    const posAttr = this.caliperLine.geometry.attributes.position;
    posAttr.setXYZ(0, clearance.apexPosition.x, clearance.apexPosition.y, clearance.apexPosition.z);
    posAttr.setXYZ(1, clearance.nearestPoint.x, clearance.nearestPoint.y, clearance.nearestPoint.z);
    posAttr.needsUpdate = true;
    this.caliperLine.computeLineDistances();

    return clearance;
  }

  setRenderMode(mode) {
    // 'xray', 'realistic', 'heatmap'
    if (mode === 'realistic') {
      this.mandibleMesh.material = this.materials.boneRealistic;
    } else if (mode === 'heatmap') {
      this.mandibleMesh.material = this.materials.boneHeatmap;
    } else {
      this.mandibleMesh.material = this.materials.boneXRay;
    }
  }

  setLayerVisibility(layers) {
    // layers: { seg: bool, nerve: bool, imp: bool, dens: bool, safety: bool }
    if (layers.nerve !== undefined) {
      this.leftNerveMesh.visible = layers.nerve;
      this.rightNerveMesh.visible = layers.nerve;
      this.caliperLine.visible = layers.nerve;
    }
    if (layers.imp !== undefined && this.implantMesh) {
      this.implantMesh.visible = layers.imp;
    }
    if (layers.seg !== undefined) {
      this.teethGroup.visible = layers.seg;
    }
    if (layers.dens !== undefined) {
      this.setRenderMode(layers.dens ? 'heatmap' : 'xray');
    }
    const safetyEnvelope = this.implantMesh?.getObjectByName("SafetyZoneEnvelope");
    if (safetyEnvelope && layers.safety !== undefined) {
      safetyEnvelope.visible = layers.safety;
    }
  }

  setCameraPreset(preset) {
    // 'oblique', 'front', 'left', 'right', 'occlusal', 'panoramic'
    switch (preset) {
      case 'front':
        this.camera.position.set(0, 5, 80);
        this.controls.target.set(0, 0, -5);
        break;
      case 'left':
        this.camera.position.set(-80, 10, 15);
        this.controls.target.set(-15, 0, 10);
        break;
      case 'right':
        this.camera.position.set(80, 10, 15);
        this.controls.target.set(15, 0, 10);
        break;
      case 'occlusal':
        this.camera.position.set(0, 85, 5);
        this.controls.target.set(0, 0, 5);
        break;
      case 'panoramic':
        this.camera.position.set(-25, 2, 70);
        this.controls.target.set(-10, 0, 10);
        break;
      case 'oblique':
      default:
        this.camera.position.set(-35, 30, 75);
        this.controls.target.set(0, 0, 8);
        break;
    }
    this.controls.update();
  }

  onResize() {
    if (!this.container || this.disposed) return;
    this.width = this.container.clientWidth;
    this.height = this.container.clientHeight;
    this.camera.aspect = this.width / this.height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(this.width, this.height);
  }

  animate() {
    if (this.disposed) return;
    this.animationId = requestAnimationFrame(this.animate);
    this.controls.update();
    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    this.disposed = true;
    if (this.animationId) cancelAnimationFrame(this.animationId);
    if (this.resizeObserver) this.resizeObserver.disconnect();
    this.controls.dispose();
    this.renderer.dispose();
    if (this.renderer.domElement?.parentNode) {
      this.renderer.domElement.parentNode.removeChild(this.renderer.domElement);
    }
  }
}
