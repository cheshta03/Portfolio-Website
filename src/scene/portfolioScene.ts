import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import type {
  HoverHint,
  LightingMode,
  PortfolioProfile,
  SceneSelection,
  StationId,
} from '../types/portfolio';
import {
  createArchitecturalFloorTexture,
  createBrushedBumpTexture,
  createContactShadowTexture,
  createMonolithPlateTexture,
  createStationPlaqueTexture,
} from './textures';

interface CameraPreset {
  pos: THREE.Vector3;
  target: THREE.Vector3;
}

interface HitMeta {
  selection: SceneSelection;
  cameraPos: THREE.Vector3;
  cameraTarget: THREE.Vector3;
  highlightGroup: THREE.Object3D;
}

interface ExplodablePart {
  obj: THREE.Object3D;
  restPos: THREE.Vector3;
  offsetDir: THREE.Vector3;
}

const _vec3A = new THREE.Vector3();
const _vec3B = new THREE.Vector3();
const _mat4 = new THREE.Matrix4();
const _quat = new THREE.Quaternion();
const _euler = new THREE.Euler();
const _scale = new THREE.Vector3();
const _color = new THREE.Color();
const _pointer = new THREE.Vector2();
const _raycaster = new THREE.Raycaster();

function detectSoftwareGl(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export interface PortfolioSceneCallbacks {
  onSelect: (selection: SceneSelection) => void;
  onHover: (hint: HoverHint | null) => void;
  onContextLost: () => void;
  onContextRestored: () => void;
}

export const STATION_PRESETS: Record<StationId, CameraPreset> = {
  overview: {
    pos: new THREE.Vector3(0, 4.6, 12.2),
    target: new THREE.Vector3(0, 1.45, 0),
  },
  experience: {
    pos: new THREE.Vector3(-8.4, 3.6, 4.4),
    target: new THREE.Vector3(-5.6, 1.65, -1.6),
  },
  projects: {
    pos: new THREE.Vector3(8.1, 3.3, 4.6),
    target: new THREE.Vector3(5.3, 1.25, -1.3),
  },
  skills: {
    pos: new THREE.Vector3(-6.4, 3.4, 9.8),
    target: new THREE.Vector3(-3.0, 1.5, 4.8),
  },
  connect: {
    pos: new THREE.Vector3(6.8, 3.2, 9.9),
    target: new THREE.Vector3(3.4, 1.5, 4.6),
  },
};

export class PortfolioSceneController {
  private container: HTMLElement;
  private callbacks: PortfolioSceneCallbacks;
  private profile: PortfolioProfile;
  private mode: LightingMode;
  private isSoftwareGl: boolean;

  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private controls: OrbitControls;
  private clock: THREE.Clock;
  private envRT: THREE.WebGLRenderTarget;

  private frameId = 0;
  private disposed = false;
  private explodeTarget = 0;
  private explodeCurrent = 0;
  private autoOrbit = true;
  private reducedMotion = false;

  // Camera smooth glide state
  private transitionActive = false;
  private targetCamPos = new THREE.Vector3();
  private targetLookAt = new THREE.Vector3();

  // Dynamic lights and themed materials
  private hemiLight!: THREE.HemisphereLight;
  private keyLight!: THREE.DirectionalLight;
  private rimLight!: THREE.DirectionalLight;
  private softboxes: THREE.RectAreaLight[] = [];
  private floorMesh!: THREE.Mesh;
  private floorMat!: THREE.MeshStandardMaterial;
  private plateMat!: THREE.MeshStandardMaterial;
  private slateMat!: THREE.MeshStandardMaterial;
  private obsidianMat!: THREE.MeshStandardMaterial;
  private brassMat!: THREE.MeshPhysicalMaterial;
  private brushedSteelMat!: THREE.MeshPhysicalMaterial;
  private glassMat!: THREE.MeshPhysicalMaterial;
  private sapphireMat!: THREE.MeshPhysicalMaterial;
  private plinthTrimMat!: THREE.MeshStandardMaterial;
  private dustMat!: THREE.MeshBasicMaterial;
  private plaqueMaterials: Array<{ mat: THREE.MeshStandardMaterial; index: string; title: string }> = [];

  // Animated groups
  private monolithRoot = new THREE.Group();
  private gimbalOuter = new THREE.Group();
  private gimbalMid = new THREE.Group();
  private gimbalInner = new THREE.Group();
  private explodables: ExplodablePart[] = [];
  private orbitalProjectArtifacts: THREE.Object3D[] = [];
  private skillRings: THREE.Group[] = [];
  private connectBeacon = new THREE.Group();
  private dustInstanced!: THREE.InstancedMesh;
  private dustBaseData: Array<{ angle: number; radius: number; y: number; speed: number; scale: number }> = [];

  // Textures to track and dispose cleanly
  private activeFloorTex: THREE.CanvasTexture | null = null;
  private activePlateTex: THREE.CanvasTexture | null = null;
  private activeBumpTex: THREE.CanvasTexture;
  private activeShadowTex: THREE.CanvasTexture;
  private plaqueTextures: THREE.CanvasTexture[] = [];

  // Raycasting state
  private hitMeshes: THREE.Mesh[] = [];
  private hitMetaMap = new Map<string, HitMeta>();
  private hoveredHitId: string | null = null;
  private activeSelectionStation: StationId = 'overview';
  private lastRaycastMs = 0;
  private pointerDownPos = { x: 0, y: 0 };
  private scrollMode = true;
  private scrollProgress = 0;

  private resizeObserver: ResizeObserver;
  private maxAnisotropy: number;
  private elapsed = 0;

  constructor(
    container: HTMLElement,
    profile: PortfolioProfile,
    mode: LightingMode,
    callbacks: PortfolioSceneCallbacks,
  ) {
    this.container = container;
    this.profile = profile;
    this.mode = mode;
    this.callbacks = callbacks;
    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.autoOrbit = false;

    this.isSoftwareGl = detectSoftwareGl();

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
      alpha: false,
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = mode === 'dusk' ? 1.12 : 1.05;
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.setSize(container.clientWidth || 1, container.clientHeight || 1);
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    container.appendChild(this.renderer.domElement);

    this.maxAnisotropy = this.renderer.capabilities.getMaxAnisotropy();

    this.scene = new THREE.Scene();
    const bgHex = mode === 'dusk' ? 0x0d1016 : 0xebe5da;
    this.scene.background = new THREE.Color(bgHex);
    this.scene.fog = new THREE.FogExp2(bgHex, mode === 'dusk' ? 0.032 : 0.026);

    const aspect = (container.clientWidth || 1) / (container.clientHeight || 1);
    this.camera = new THREE.PerspectiveCamera(42, aspect, 0.2, 95);
    this.camera.position.copy(STATION_PRESETS.overview.pos);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = !this.isSoftwareGl;
    this.controls.dampingFactor = 0.06;
    this.controls.target.copy(STATION_PRESETS.overview.target);
    this.controls.minDistance = 3.2;
    this.controls.maxDistance = 24;
    this.controls.minPolarAngle = 0.18;
    this.controls.maxPolarAngle = Math.PI * 0.485;
    this.controls.enablePan = true;
    this.controls.enableZoom = false;
    this.controls.enabled = false;
    this.controls.autoRotate = false;
    this.controls.autoRotateSpeed = 0.45;
    this.controls.update();

    this.controls.addEventListener('start', this.handleControlStart);

    // Mandatory studio environment map on every device
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
    this.scene.environment = this.envRT.texture;
    pmrem.dispose();

    // Shared procedural textures
    this.activeBumpTex = createBrushedBumpTexture(this.maxAnisotropy);
    this.activeShadowTex = createContactShadowTexture(this.maxAnisotropy);

    // Raycaster strictly checks layer 1 proxy volumes
    _raycaster.layers.set(1);

    this.initMaterials();
    this.initLights();
    this.initFloorAndEnvironment();
    this.buildCentralMonolith();
    this.buildExperiencePavilion();
    this.buildProjectsGallery();
    this.buildSkillsConstellation();
    this.buildConnectArch();
    this.buildAmbientDust();

    this.applyLightingMode(mode, true);

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    this.clock = new THREE.Clock();

    // Events
    const canvas = this.renderer.domElement;
    canvas.addEventListener('pointermove', this.handlePointerMove);
    canvas.addEventListener('pointerdown', this.handlePointerDown);
    canvas.addEventListener('pointerup', this.handlePointerUp);
    canvas.addEventListener('pointerleave', this.handlePointerLeave);
    canvas.addEventListener('webglcontextlost', this.handleContextLost);
    canvas.addEventListener('webglcontextrestored', this.handleContextRestored);

    this.resizeObserver = new ResizeObserver(this.handleResize);
    this.resizeObserver.observe(container);

    this.tick();
  }

  private initMaterials(): void {
    this.slateMat = new THREE.MeshStandardMaterial({
      color: 0x222834,
      roughness: 0.72,
      metalness: 0.14,
      bumpMap: this.activeBumpTex,
      bumpScale: 0.01,
    });

    this.obsidianMat = new THREE.MeshStandardMaterial({
      color: 0x151922,
      roughness: 0.42,
      metalness: 0.25,
    });

    this.brassMat = new THREE.MeshPhysicalMaterial({
      color: 0xcfa962,
      roughness: 0.2,
      metalness: 0.94,
      anisotropy: 0.75,
      anisotropyRotation: 0.4,
      bumpMap: this.activeBumpTex,
      bumpScale: 0.004,
      clearcoat: 0.25,
      clearcoatRoughness: 0.2,
    });

    this.brushedSteelMat = new THREE.MeshPhysicalMaterial({
      color: 0xaab2be,
      roughness: 0.26,
      metalness: 0.9,
      anisotropy: 0.65,
      bumpMap: this.activeBumpTex,
      bumpScale: 0.006,
    });

    this.glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xd8e2ec,
      roughness: 0.12,
      metalness: 0.05,
      transmission: this.isSoftwareGl ? 0 : 0.88,
      transparent: true,
      opacity: this.isSoftwareGl ? 0.34 : 1,
      ior: 1.52,
      thickness: 0.9,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
      attenuationColor: new THREE.Color(0xc5d5e6),
      attenuationDistance: 2.5,
      depthWrite: false,
    });

    this.sapphireMat = new THREE.MeshPhysicalMaterial({
      color: 0x2e64b8,
      roughness: 0.1,
      metalness: 0.18,
      transmission: this.isSoftwareGl ? 0 : 0.72,
      transparent: true,
      opacity: this.isSoftwareGl ? 0.62 : 1,
      ior: 1.76,
      thickness: 1.1,
      clearcoat: 1.0,
      emissive: new THREE.Color(0x0b224a),
      emissiveIntensity: 0.35,
    });

    this.plinthTrimMat = new THREE.MeshStandardMaterial({
      color: 0xb9934c,
      roughness: 0.28,
      metalness: 0.88,
    });

    this.activePlateTex = createMonolithPlateTexture(
      this.profile,
      this.mode,
      this.maxAnisotropy,
    );
    this.plateMat = new THREE.MeshStandardMaterial({
      map: this.activePlateTex,
      roughness: 0.36,
      metalness: 0.18,
    });

    this.activeFloorTex = createArchitecturalFloorTexture(this.mode, this.maxAnisotropy);
    this.floorMat = new THREE.MeshStandardMaterial({
      map: this.activeFloorTex,
      roughness: 0.82,
      metalness: 0.08,
    });

    this.dustMat = new THREE.MeshBasicMaterial({
      color: 0xd9be86,
      transparent: true,
      opacity: 0.48,
      depthWrite: false,
    });
  }

  private initLights(): void {
    this.hemiLight = new THREE.HemisphereLight(0xb8cbe0, 0x23201c, 0.72);
    this.hemiLight.position.set(0, 20, 0);
    this.scene.add(this.hemiLight);

    this.keyLight = new THREE.DirectionalLight(0xfff0d4, 2.35);
    this.keyLight.position.set(9, 14, 10);
    this.keyLight.castShadow = !this.isSoftwareGl;
    this.keyLight.shadow.mapSize.set(2048, 2048);
    const d = 12;
    this.keyLight.shadow.camera.left = -d;
    this.keyLight.shadow.camera.right = d;
    this.keyLight.shadow.camera.top = d;
    this.keyLight.shadow.camera.bottom = -d;
    this.keyLight.shadow.camera.near = 2;
    this.keyLight.shadow.camera.far = 38;
    this.keyLight.shadow.bias = -0.0005;
    this.keyLight.shadow.normalBias = 0.025;
    this.scene.add(this.keyLight);

    this.rimLight = new THREE.DirectionalLight(0x8cb4e6, 1.05);
    this.rimLight.position.set(-10, 7, -10);
    this.scene.add(this.rimLight);

    // Subtle warm bounce from front-left fill
    const fillLight = new THREE.DirectionalLight(0xd9e1ec, 0.48);
    fillLight.position.set(-8, 4, 8);
    this.scene.add(fillLight);

    if (!this.isSoftwareGl) {
      RectAreaLightUniformsLib.init();
      const sb1 = new THREE.RectAreaLight(0xffebd0, 3.6, 8, 2.4);
      sb1.position.set(0, 8.5, 5);
      sb1.lookAt(0, 1.5, 0);
      this.scene.add(sb1);

      const sb2 = new THREE.RectAreaLight(0xaec6eb, 2.2, 6, 2);
      sb2.position.set(-7, 6.5, -5);
      sb2.lookAt(0, 1.2, 0);
      this.scene.add(sb2);
      this.softboxes.push(sb1, sb2);
    }
  }

  private addContactShadow(parent: THREE.Object3D, radius: number, x = 0, z = 0, y = 0.014): void {
    const geo = new THREE.PlaneGeometry(radius * 2, radius * 2);
    const mat = new THREE.MeshBasicMaterial({
      map: this.activeShadowTex,
      transparent: true,
      depthWrite: false,
      opacity: this.mode === 'dusk' ? 0.56 : 0.34,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(x, y, z);
    parent.add(mesh);
  }

  private addPlaque(
    parent: THREE.Object3D,
    indexLabel: string,
    title: string,
    x: number,
    y: number,
    z: number,
    rotY: number,
  ): void {
    const tex = createStationPlaqueTexture(indexLabel, title, this.mode, this.maxAnisotropy);
    this.plaqueTextures.push(tex);

    const frame = new THREE.Group();
    frame.position.set(x, y, z);
    frame.rotation.y = rotY;

    const standMat = this.slateMat;
    const base = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.06, 0.36), standMat);
    base.position.y = 0.03;
    base.castShadow = true;
    base.receiveShadow = true;
    frame.add(base);

    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.032, 0.34, 16), this.brassMat);
    post.position.set(0, 0.2, 0);
    frame.add(post);

    const boardGroup = new THREE.Group();
    boardGroup.position.set(0, 0.39, 0.02);
    boardGroup.rotation.x = -0.45;

    const backing = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.44, 0.05), this.obsidianMat);
    backing.castShadow = true;
    boardGroup.add(backing);

    const faceMat = new THREE.MeshStandardMaterial({
      map: tex,
      roughness: 0.45,
      metalness: 0.12,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    this.plaqueMaterials.push({ mat: faceMat, index: indexLabel, title });

    const face = new THREE.Mesh(new THREE.PlaneGeometry(1.34, 0.38), faceMat);
    face.position.z = 0.027;
    boardGroup.add(face);

    frame.add(boardGroup);
    parent.add(frame);
  }

  private registerHitProxy(
    parent: THREE.Object3D,
    size: [number, number, number],
    offset: [number, number, number],
    meta: HitMeta,
  ): void {
    const geo = new THREE.BoxGeometry(size[0], size[1], size[2]);
    const mat = new THREE.MeshBasicMaterial({ visible: false });
    const proxy = new THREE.Mesh(geo, mat);
    proxy.position.set(offset[0], offset[1], offset[2]);
    proxy.layers.set(1);
    const id = `${meta.selection.station}:${meta.selection.subId ?? 'main'}:${this.hitMeshes.length}`;
    proxy.userData.hitId = id;
    parent.add(proxy);
    this.hitMeshes.push(proxy);
    this.hitMetaMap.set(id, meta);
  }

  private initFloorAndEnvironment(): void {
    // Extended circular architectural studio floor blending smoothly into horizon fog
    const floorGeo = new THREE.CircleGeometry(42, 96);
    this.floorMesh = new THREE.Mesh(floorGeo, this.floorMat);
    this.floorMesh.rotation.x = -Math.PI / 2;
    this.floorMesh.position.y = 0;
    this.floorMesh.receiveShadow = true;
    this.scene.add(this.floorMesh);

    // Subtle inlaid brass ring datum flush on top of floor
    const ringRadii = [2.72, 6.2, 8.95];
    ringRadii.forEach((radius, idx) => {
      const ringGeo = new THREE.RingGeometry(radius - (idx === 0 ? 0.035 : 0.018), radius + (idx === 0 ? 0.035 : 0.018), 96);
      const ringMesh = new THREE.Mesh(ringGeo, this.plinthTrimMat);
      ringMesh.rotation.x = -Math.PI / 2;
      ringMesh.position.y = 0.008 + idx * 0.002;
      ringMesh.receiveShadow = true;
      this.scene.add(ringMesh);
    });

    // Instanced brass architectural floor pins along outer radial gallery ring
    const pinCount = 48;
    const pinGeo = new THREE.CylinderGeometry(0.035, 0.045, 0.09, 12);
    const pins = new THREE.InstancedMesh(pinGeo, this.brassMat, pinCount);
    pins.receiveShadow = true;
    pins.castShadow = !this.isSoftwareGl;
    for (let i = 0; i < pinCount; i++) {
      const angle = (i / pinCount) * Math.PI * 2;
      const r = i % 2 === 0 ? 8.95 : 6.2;
      const hScale = i % 4 === 0 ? 1.55 : 0.9;
      _vec3A.set(Math.cos(angle) * r, 0.045 * hScale, Math.sin(angle) * r);
      _scale.set(1, hScale, 1);
      _quat.identity();
      _mat4.compose(_vec3A, _quat, _scale);
      pins.setMatrixAt(i, _mat4);
      _color.setHex(i % 4 === 0 ? 0xdec082 : 0xa38750);
      pins.setColorAt(i, _color);
    }
    pins.instanceMatrix.needsUpdate = true;
    if (pins.instanceColor) pins.instanceColor.needsUpdate = true;
    pins.computeBoundingSphere();
    this.scene.add(pins);

    // Subtle brass pathway strips connecting center monolith to each pavilion
    const paths: Array<[number, number]> = [
      [-5.6, -1.6],
      [5.3, -1.3],
      [-3.0, 4.8],
      [3.4, 4.6],
    ];
    paths.forEach(([px, pz]) => {
      const len = Math.hypot(px, pz) - 2.3;
      const angle = Math.atan2(px, pz);
      const strip = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.012, len), this.plinthTrimMat);
      strip.position.set(px * 0.52, 0.008, pz * 0.52);
      strip.rotation.y = angle;
      strip.receiveShadow = true;
      this.scene.add(strip);
    });
  }

  private buildCentralMonolith(): void {
    this.monolithRoot.position.set(0, 0, 0);
    this.scene.add(this.monolithRoot);

    this.addContactShadow(this.monolithRoot, 3.0);

    // Tiered circular plinth (grounded flush at y=0)
    const tier1 = new THREE.Mesh(new THREE.CylinderGeometry(2.35, 2.52, 0.18, 64), this.slateMat);
    tier1.position.y = 0.09;
    tier1.receiveShadow = true;
    tier1.castShadow = true;
    this.monolithRoot.add(tier1);

    const trim1 = new THREE.Mesh(new THREE.TorusGeometry(2.34, 0.022, 16, 80), this.brassMat);
    trim1.rotation.x = Math.PI / 2;
    trim1.position.y = 0.18;
    this.monolithRoot.add(trim1);

    const tier2 = new THREE.Mesh(new THREE.CylinderGeometry(1.72, 1.88, 0.16, 64), this.obsidianMat);
    tier2.position.y = 0.26;
    tier2.receiveShadow = true;
    tier2.castShadow = true;
    this.monolithRoot.add(tier2);

    // Beveled architectural monolith slab (extruded rounded rectangle)
    const slabShape = new THREE.Shape();
    const sw = 0.88;
    const sh = 1.48;
    const cr = 0.14;
    slabShape.moveTo(-sw + cr, -sh);
    slabShape.lineTo(sw - cr, -sh);
    slabShape.quadraticCurveTo(sw, -sh, sw, -sh + cr);
    slabShape.lineTo(sw, sh - cr);
    slabShape.quadraticCurveTo(sw, sh, sw - cr, sh);
    slabShape.lineTo(-sw + cr, sh);
    slabShape.quadraticCurveTo(-sw, sh, -sw, sh - cr);
    slabShape.lineTo(-sw, -sh + cr);
    slabShape.quadraticCurveTo(-sw, -sh, -sw + cr, -sh);

    const coreGeo = new THREE.ExtrudeGeometry(slabShape, {
      depth: 0.28,
      bevelEnabled: true,
      bevelThickness: 0.06,
      bevelSize: 0.05,
      bevelSegments: 4,
    });
    coreGeo.center();

    const coreGroup = new THREE.Group();
    coreGroup.position.set(0, 1.98, 0);

    const coreMesh = new THREE.Mesh(coreGeo, this.obsidianMat);
    coreMesh.castShadow = true;
    coreMesh.receiveShadow = true;
    coreGroup.add(coreMesh);

    // Brushed titanium vertical side ribs
    const leftRib = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.74, 0.44), this.brushedSteelMat);
    leftRib.position.set(-0.96, 0, 0);
    leftRib.castShadow = true;
    coreGroup.add(leftRib);

    const rightRib = leftRib.clone();
    rightRib.position.x = 0.96;
    coreGroup.add(rightRib);

    // Brass collar base connecting monolith to plinth
    const collar = new THREE.Mesh(new THREE.BoxGeometry(1.96, 0.12, 0.56), this.brassMat);
    collar.position.set(0, -1.56, 0);
    collar.castShadow = true;
    coreGroup.add(collar);

    // Dynamic engraved nameplate on both front and back faces
    const frontPlate = new THREE.Mesh(new THREE.PlaneGeometry(1.48, 2.22), this.plateMat);
    frontPlate.position.set(0, 0, 0.205);
    coreGroup.add(frontPlate);

    const backPlate = new THREE.Mesh(new THREE.PlaneGeometry(1.48, 2.22), this.plateMat);
    backPlate.position.set(0, 0, -0.205);
    backPlate.rotation.y = Math.PI;
    coreGroup.add(backPlate);

    this.monolithRoot.add(coreGroup);

    // Outer optical glass framing shell (separates smoothly on Explode)
    const frontGlass = new THREE.Mesh(new THREE.BoxGeometry(1.74, 2.52, 0.05), this.glassMat);
    frontGlass.position.set(0, 1.98, 0.36);
    frontGlass.renderOrder = 2;
    this.monolithRoot.add(frontGlass);
    this.explodables.push({
      obj: frontGlass,
      restPos: frontGlass.position.clone(),
      offsetDir: new THREE.Vector3(0, 0, 1.25),
    });

    const backGlass = new THREE.Mesh(new THREE.BoxGeometry(1.74, 2.52, 0.05), this.glassMat);
    backGlass.position.set(0, 1.98, -0.36);
    backGlass.renderOrder = 2;
    this.monolithRoot.add(backGlass);
    this.explodables.push({
      obj: backGlass,
      restPos: backGlass.position.clone(),
      offsetDir: new THREE.Vector3(0, 0, -1.25),
    });

    // Explodable side titanium wings
    const leftWing = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.1, 0.2), this.brassMat);
    leftWing.position.set(-1.12, 1.98, 0);
    leftWing.castShadow = true;
    this.monolithRoot.add(leftWing);
    this.explodables.push({
      obj: leftWing,
      restPos: leftWing.position.clone(),
      offsetDir: new THREE.Vector3(-1.3, 0.2, 0),
    });

    const rightWing = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.1, 0.2), this.brassMat);
    rightWing.position.set(1.12, 1.98, 0);
    rightWing.castShadow = true;
    this.monolithRoot.add(rightWing);
    this.explodables.push({
      obj: rightWing,
      restPos: rightWing.position.clone(),
      offsetDir: new THREE.Vector3(1.3, 0.2, 0),
    });

    // Explodable top crown finial
    const crown = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), this.sapphireMat);
    crown.position.set(0, 3.82, 0);
    crown.scale.set(0.85, 1.35, 0.85);
    this.monolithRoot.add(crown);
    this.explodables.push({
      obj: crown,
      restPos: crown.position.clone(),
      offsetDir: new THREE.Vector3(0, 1.25, 0),
    });

    // Precision kinetic gimbal astrolabe rings orbiting the monolith
    this.gimbalOuter.position.set(0, 1.98, 0);
    const outerRing = new THREE.Mesh(new THREE.TorusGeometry(2.15, 0.032, 18, 96), this.brassMat);
    outerRing.castShadow = true;
    this.gimbalOuter.add(outerRing);

    // 4 subtle cardinal beads on outer gimbal
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2;
      const node = new THREE.Mesh(new THREE.OctahedronGeometry(0.085, 0), this.brushedSteelMat);
      node.position.set(Math.cos(a) * 2.15, Math.sin(a) * 2.15, 0);
      this.gimbalOuter.add(node);
    }
    this.monolithRoot.add(this.gimbalOuter);

    this.gimbalMid.position.set(0, 1.98, 0);
    this.gimbalMid.rotation.x = Math.PI * 0.34;
    const midRing = new THREE.Mesh(new THREE.TorusGeometry(1.92, 0.02, 16, 96), this.brushedSteelMat);
    this.gimbalMid.add(midRing);
    this.monolithRoot.add(this.gimbalMid);

    this.gimbalInner.position.set(0, 1.98, 0);
    this.gimbalInner.rotation.y = Math.PI * 0.25;
    const innerRing = new THREE.Mesh(new THREE.TorusGeometry(1.68, 0.014, 14, 84), this.brassMat);
    this.gimbalInner.add(innerRing);
    this.monolithRoot.add(this.gimbalInner);

    // Invisible click target proxy for the profile monolith
    this.registerHitProxy(this.monolithRoot, [3.0, 4.2, 2.2], [0, 2.0, 0], {
      selection: {
        station: 'overview',
        label: this.profile.fullName,
        subtitle: 'Profile Overview & Summary',
      },
      cameraPos: STATION_PRESETS.overview.pos.clone(),
      cameraTarget: STATION_PRESETS.overview.target.clone(),
      highlightGroup: this.monolithRoot,
    });
  }

  private buildExperiencePavilion(): void {
    const group = new THREE.Group();
    group.position.set(-5.6, 0, -1.6);
    group.rotation.y = 0.35;
    this.scene.add(group);

    const items = this.profile.experience.slice(0, 4);
    const isSingle = items.length === 1;
    this.addContactShadow(group, isSingle ? 2.25 : 2.9);

    // Stepped stone base proportioned to role count
    const baseWidth = isSingle ? 3.1 : 4.4;
    const base = new THREE.Mesh(new THREE.BoxGeometry(baseWidth, 0.2, 2.25), this.slateMat);
    base.position.y = 0.1;
    base.castShadow = true;
    base.receiveShadow = true;
    group.add(base);

    const trim = new THREE.Mesh(new THREE.BoxGeometry(baseWidth + 0.08, 0.035, 2.33), this.brassMat);
    trim.position.y = 0.2;
    group.add(trim);

    const spacing = items.length === 2 ? 2.0 : items.length > 1 ? 3.2 / (items.length - 1) : 0;
    const startX = items.length === 2 ? -1.0 : -1.6;

    items.forEach((exp, idx) => {
      const h = isSingle ? 2.15 : 1.35 + Math.min(exp.yearsSpan, 4) * 0.9;
      const x = isSingle ? 0 : startX + idx * spacing;

      const towerGroup = new THREE.Group();
      towerGroup.position.set(x, 0.21, 0);

      // Primary tower column
      const colWidth = isSingle ? 1.05 : 0.76;
      const col = new THREE.Mesh(
        new THREE.BoxGeometry(colWidth, h, isSingle ? 1.0 : 0.88),
        idx === 0 ? this.obsidianMat : this.slateMat,
      );
      col.position.y = h / 2;
      col.castShadow = true;
      col.receiveShadow = true;
      towerGroup.add(col);

      // Stepped side shoulder buttresses for a single monument
      if (isSingle) {
        const leftShoulder = new THREE.Mesh(new THREE.BoxGeometry(0.32, h * 0.52, 0.78), this.slateMat);
        leftShoulder.position.set(-0.68, h * 0.26, 0);
        leftShoulder.castShadow = true;
        towerGroup.add(leftShoulder);

        const rightShoulder = leftShoulder.clone();
        rightShoulder.position.x = 0.68;
        towerGroup.add(rightShoulder);

        for (let m = 0; m < 8; m++) {
          const rib = new THREE.Mesh(new THREE.BoxGeometry(colWidth + 0.06, 0.04, 1.04), this.brassMat);
          rib.position.y = 0.26 + m * ((h - 0.52) / 7);
          towerGroup.add(rib);
        }
      } else {
        // Vertical brushed steel inlay stripe
        const stripe = new THREE.Mesh(
          new THREE.BoxGeometry(0.08, h - 0.12, 0.91),
          idx === 0 ? this.brassMat : this.brushedSteelMat,
        );
        stripe.position.set(-0.22, h / 2, 0);
        towerGroup.add(stripe);
      }

      // Beveled brass capstone
      const cap = new THREE.Mesh(
        new THREE.BoxGeometry(colWidth + 0.1, 0.085, isSingle ? 1.08 : 0.96),
        this.brassMat,
      );
      cap.position.y = h + 0.042;
      cap.castShadow = true;
      towerGroup.add(cap);

      // Frosted sapphire milestone lantern above latest role
      if (idx === 0) {
        const lantern = new THREE.Mesh(
          new THREE.BoxGeometry(isSingle ? 0.64 : 0.54, 0.36, isSingle ? 0.64 : 0.54),
          this.sapphireMat,
        );
        lantern.position.y = h + 0.28;
        towerGroup.add(lantern);
      }

      group.add(towerGroup);

      group.updateMatrixWorld(true);
      const worldPos = new THREE.Vector3();
      towerGroup.getWorldPosition(worldPos);

      this.registerHitProxy(towerGroup, [isSingle ? 1.9 : 1.0, h + 0.7, 1.25], [0, h / 2 + 0.2, 0], {
        selection: {
          station: 'experience',
          subId: exp.id,
          label: exp.role,
          subtitle: `${exp.company} · ${exp.period}`,
        },
        cameraPos: new THREE.Vector3(worldPos.x - 1.6, h * 0.68 + 1.8, worldPos.z + 5.2),
        cameraTarget: new THREE.Vector3(worldPos.x, h * 0.52 + 0.3, worldPos.z),
        highlightGroup: towerGroup,
      });
    });

    if (!isSingle) {
      const beam = new THREE.Mesh(new THREE.BoxGeometry(items.length === 2 ? 2.6 : 3.8, 0.05, 0.05), this.brassMat);
      beam.position.set(0, 1.05, -0.58);
      group.add(beam);
    }

    this.addPlaque(group, '01', 'Experience', 0, 0, 1.48, 0);
  }

  private buildProjectsGallery(): void {
    const group = new THREE.Group();
    group.position.set(5.3, 0, -1.3);
    group.rotation.y = -0.38;
    this.scene.add(group);

    this.addContactShadow(group, 2.75);

    // Symmetrical gallery deck sized for 2 showcase pedestals (E-Commerce & VisionSense)
    const deck = new THREE.Mesh(new THREE.BoxGeometry(3.9, 0.18, 2.35), this.slateMat);
    deck.position.y = 0.09;
    deck.receiveShadow = true;
    deck.castShadow = true;
    group.add(deck);

    const trim = new THREE.Mesh(new THREE.BoxGeometry(3.98, 0.03, 2.43), this.brassMat);
    trim.position.y = 0.18;
    group.add(trim);

    const projects = this.profile.projects.slice(0, 2);
    const xPositions = projects.length === 1 ? [0] : [-1.05, 1.05];

    projects.forEach((proj, idx) => {
      const px = xPositions[idx] ?? 0;

      const pedestal = new THREE.Group();
      pedestal.position.set(px, 0.19, -0.05);

      const pedHeight = 1.04;
      const column = new THREE.Mesh(
        new THREE.CylinderGeometry(0.46, 0.52, pedHeight, 36),
        this.obsidianMat,
      );
      column.position.y = pedHeight / 2;
      column.castShadow = true;
      column.receiveShadow = true;
      pedestal.add(column);

      const collar = new THREE.Mesh(
        new THREE.CylinderGeometry(0.5, 0.5, 0.06, 36),
        this.brassMat,
      );
      collar.position.y = pedHeight + 0.03;
      pedestal.add(collar);

      // Unique composite 3D artifact per project
      const artifact = new THREE.Group();
      artifact.position.y = pedHeight + 0.56;

      if (idx === 0) {
        // 1st Project — E-Commerce Website: architectural retail showcase cube with brass arch handle
        const body = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.44, 0.42), this.glassMat);
        body.position.y = -0.05;
        const innerBox = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.24, 0.24), this.obsidianMat);
        innerBox.position.y = -0.07;
        innerBox.castShadow = true;
        const handle = new THREE.Mesh(
          new THREE.TorusGeometry(0.24, 0.026, 16, 48, Math.PI),
          this.brassMat,
        );
        handle.position.y = 0.17;
        const accentBase = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.06, 0.46), this.brassMat);
        accentBase.position.y = -0.27;
        artifact.add(body, innerBox, handle, accentBase);
      } else {
        // 2nd Project — VisionSense (ML Activity Recognition): optical neural core + crossed gimbal rings
        const ringA = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.02, 16, 48), this.brassMat);
        const ringB = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.016, 16, 48), this.brushedSteelMat);
        ringB.rotation.x = Math.PI / 2.2;
        const lens = new THREE.Mesh(new THREE.IcosahedronGeometry(0.18, 1), this.sapphireMat);
        const shell = new THREE.Mesh(new THREE.OctahedronGeometry(0.26, 0), this.glassMat);
        artifact.add(ringA, ringB, lens, shell);
      }

      pedestal.add(artifact);
      this.orbitalProjectArtifacts.push(artifact);
      group.add(pedestal);

      group.updateMatrixWorld(true);
      const worldPos = new THREE.Vector3();
      pedestal.getWorldPosition(worldPos);

      this.registerHitProxy(pedestal, [1.15, pedHeight + 1.25, 1.15], [0, pedHeight * 0.6 + 0.3, 0], {
        selection: {
          station: 'projects',
          subId: proj.id,
          label: proj.title,
          subtitle: `${proj.category} · ${proj.year}`,
        },
        cameraPos: new THREE.Vector3(worldPos.x + 1.2, pedHeight + 1.85, worldPos.z + 4.3),
        cameraTarget: new THREE.Vector3(worldPos.x, pedHeight + 0.5, worldPos.z),
        highlightGroup: pedestal,
      });
    });

    this.addPlaque(group, '02', 'Selected Projects', 0, 0, 1.46, 0);
  }

  private buildSkillsConstellation(): void {
    const group = new THREE.Group();
    group.position.set(-3.0, 0, 4.8);
    group.rotation.y = 0.52;
    this.scene.add(group);

    this.addContactShadow(group, 2.2);

    // Circular plinth
    const base = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 1.72, 0.18, 48), this.slateMat);
    base.position.y = 0.09;
    base.receiveShadow = true;
    base.castShadow = true;
    group.add(base);

    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.11, 2.35, 24), this.brushedSteelMat);
    mast.position.y = 1.35;
    mast.castShadow = true;
    group.add(mast);

    const coreOrb = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 1), this.brassMat);
    coreOrb.position.y = 2.58;
    group.add(coreOrb);

    const ringConfigs = [
      { r: 0.78, y: 1.58, tiltX: 0.42, tiltZ: 0.18, nodes: 6 },
      { r: 1.12, y: 1.72, tiltX: -0.35, tiltZ: 0.28, nodes: 8 },
      { r: 1.44, y: 1.42, tiltX: 0.24, tiltZ: -0.34, nodes: 6 },
    ];

    ringConfigs.forEach((cfg, idx) => {
      const ringGroup = new THREE.Group();
      ringGroup.position.y = cfg.y;
      ringGroup.rotation.set(cfg.tiltX, idx * 0.6, cfg.tiltZ);

      const torus = new THREE.Mesh(
        new THREE.TorusGeometry(cfg.r, 0.015, 12, 72),
        idx === 1 ? this.brassMat : this.brushedSteelMat,
      );
      torus.rotation.x = Math.PI / 2;
      ringGroup.add(torus);

      for (let i = 0; i < cfg.nodes; i++) {
        const a = (i / cfg.nodes) * Math.PI * 2;
        const node = new THREE.Mesh(
          new THREE.OctahedronGeometry(i % 2 === 0 ? 0.085 : 0.062, 0),
          i % 3 === 0 ? this.sapphireMat : this.brassMat,
        );
        node.position.set(Math.cos(a) * cfg.r, 0, Math.sin(a) * cfg.r);
        node.castShadow = !this.isSoftwareGl;
        ringGroup.add(node);
      }

      group.add(ringGroup);
      this.skillRings.push(ringGroup);
    });

    this.addPlaque(group, '03', 'Skills & Stack', 0, 0, 1.88, 0);

    this.registerHitProxy(group, [3.1, 3.0, 3.1], [0, 1.5, 0], {
      selection: {
        station: 'skills',
        label: 'Skills & Disciplines',
        subtitle: `${this.profile.skillGroups.length} core technical domains`,
      },
      cameraPos: STATION_PRESETS.skills.pos.clone(),
      cameraTarget: STATION_PRESETS.skills.target.clone(),
      highlightGroup: group,
    });
  }

  private buildConnectArch(): void {
    const group = new THREE.Group();
    group.position.set(3.4, 0, 4.6);
    group.rotation.y = -0.45;
    this.scene.add(group);

    this.addContactShadow(group, 2.2);

    // Stepped platform base
    const step1 = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.14, 1.8), this.slateMat);
    step1.position.y = 0.07;
    step1.receiveShadow = true;
    step1.castShadow = true;
    group.add(step1);

    const step2 = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.14, 1.2), this.obsidianMat);
    step2.position.y = 0.21;
    step2.receiveShadow = true;
    step2.castShadow = true;
    group.add(step2);

    // Architectural arch pillars
    const leftPillar = new THREE.Mesh(new THREE.BoxGeometry(0.32, 2.18, 0.42), this.slateMat);
    leftPillar.position.set(-0.78, 1.37, 0);
    leftPillar.castShadow = true;
    group.add(leftPillar);

    const rightPillar = leftPillar.clone();
    rightPillar.position.x = 0.78;
    group.add(rightPillar);

    // Brass inner chamfer trim
    const leftTrim = new THREE.Mesh(new THREE.BoxGeometry(0.05, 2.16, 0.45), this.brassMat);
    leftTrim.position.set(-0.61, 1.37, 0);
    group.add(leftTrim);

    const rightTrim = leftTrim.clone();
    rightTrim.position.x = 0.61;
    group.add(rightTrim);

    // Curved semicircular arch crown
    const arch = new THREE.Mesh(
      new THREE.TorusGeometry(0.78, 0.19, 18, 48, Math.PI),
      this.slateMat,
    );
    arch.position.set(0, 2.44, 0);
    arch.castShadow = true;
    group.add(arch);

    const archBrass = new THREE.Mesh(
      new THREE.TorusGeometry(0.61, 0.032, 14, 48, Math.PI),
      this.brassMat,
    );
    archBrass.position.set(0, 2.44, 0);
    group.add(archBrass);

    // Floating LinkedIn sapphire crystal prism beacon inside archway
    this.connectBeacon.position.set(0, 1.56, 0);
    const beaconCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.34, 0), this.sapphireMat);
    beaconCore.scale.set(0.95, 1.3, 0.55);
    this.connectBeacon.add(beaconCore);

    const beaconRing = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.02, 14, 48), this.brassMat);
    this.connectBeacon.add(beaconRing);
    group.add(this.connectBeacon);

    this.addPlaque(group, '04', 'Connect & Bio', 0, 0, 1.38, 0);

    this.registerHitProxy(group, [2.8, 3.3, 1.9], [0, 1.65, 0], {
      selection: {
        station: 'connect',
        label: 'Education & Connect',
        subtitle: 'LinkedIn · Email · Credentials',
      },
      cameraPos: STATION_PRESETS.connect.pos.clone(),
      cameraTarget: STATION_PRESETS.connect.target.clone(),
      highlightGroup: group,
    });
  }

  private buildAmbientDust(): void {
    const count = 90;
    const geo = new THREE.OctahedronGeometry(0.032, 0);
    this.dustInstanced = new THREE.InstancedMesh(geo, this.dustMat, count);
    this.dustInstanced.frustumCulled = false;

    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const radius = 3.2 + Math.random() * 11.5;
      const y = 0.6 + Math.random() * 5.2;
      const speed = 0.04 + Math.random() * 0.07;
      const scale = 0.45 + Math.random() * 1.1;
      this.dustBaseData.push({ angle, radius, y, speed, scale });

      _vec3A.set(Math.cos(angle) * radius, y, Math.sin(angle) * radius);
      _quat.identity();
      _scale.setScalar(scale);
      _mat4.compose(_vec3A, _quat, _scale);
      this.dustInstanced.setMatrixAt(i, _mat4);
    }
    this.dustInstanced.instanceMatrix.needsUpdate = true;
    this.dustInstanced.computeBoundingSphere();
    this.scene.add(this.dustInstanced);
  }

  public applyLightingMode(mode: LightingMode, initial = false): void {
    if (!initial && this.mode === mode) return;
    this.mode = mode;
    const isDark = mode === 'dusk';

    const bgHex = isDark ? 0x0d1016 : 0xebe5da;
    this.scene.background = new THREE.Color(bgHex);
    this.scene.fog = new THREE.FogExp2(bgHex, isDark ? 0.031 : 0.025);
    this.renderer.toneMappingExposure = isDark ? 1.12 : 1.04;

    this.hemiLight.color.setHex(isDark ? 0xb8cbe0 : 0xffffff);
    this.hemiLight.groundColor.setHex(isDark ? 0x23201c : 0xc7bba6);
    this.hemiLight.intensity = isDark ? 0.72 : 1.15;

    this.keyLight.color.setHex(isDark ? 0xfff0d4 : 0xfff6e5);
    this.keyLight.intensity = isDark ? 2.35 : 2.1;

    this.rimLight.color.setHex(isDark ? 0x8cb4e6 : 0xcadbf2);
    this.rimLight.intensity = isDark ? 1.05 : 0.7;

    this.slateMat.color.setHex(isDark ? 0x222834 : 0xcbc2b3);
    this.slateMat.roughness = isDark ? 0.72 : 0.78;
    this.obsidianMat.color.setHex(isDark ? 0x151922 : 0x3f434a);
    this.brassMat.color.setHex(isDark ? 0xcfa962 : 0xb38b42);
    this.dustMat.color.setHex(isDark ? 0xd9be86 : 0x99732e);
    this.dustMat.opacity = isDark ? 0.45 : 0.25;

    // Regenerate floor drafting texture
    if (this.activeFloorTex) this.activeFloorTex.dispose();
    this.activeFloorTex = createArchitecturalFloorTexture(mode, this.maxAnisotropy);
    this.floorMat.map = this.activeFloorTex;
    this.floorMat.needsUpdate = true;

    // Regenerate engraved monolith texture
    this.refreshMonolithPlate();

    // Regenerate station plaque textures
    this.plaqueTextures.forEach((t) => t.dispose());
    this.plaqueTextures = [];
    this.plaqueMaterials.forEach((entry) => {
      const tex = createStationPlaqueTexture(
        entry.index,
        entry.title,
        mode,
        this.maxAnisotropy,
      );
      this.plaqueTextures.push(tex);
      entry.mat.map = tex;
      entry.mat.needsUpdate = true;
    });
  }

  public updateProfile(profile: PortfolioProfile): void {
    this.profile = profile;
    this.refreshMonolithPlate();
  }

  private refreshMonolithPlate(): void {
    if (this.activePlateTex) this.activePlateTex.dispose();
    this.activePlateTex = createMonolithPlateTexture(
      this.profile,
      this.mode,
      this.maxAnisotropy,
    );
    this.plateMat.map = this.activePlateTex;
    this.plateMat.needsUpdate = true;
  }

  public focusStation(station: StationId): void {
    this.activeSelectionStation = station;
    const preset = STATION_PRESETS[station];
    this.targetCamPos.copy(preset.pos);
    this.targetLookAt.copy(preset.target);
    this.transitionActive = true;
    if (this.isSoftwareGl) {
      this.camera.position.copy(preset.pos);
      this.controls.target.copy(preset.target);
      this.controls.update();
      this.transitionActive = false;
    }
  }

  public setExplodeAmount(value: number): void {
    this.explodeTarget = THREE.MathUtils.clamp(value, 0, 1);
  }

  public setScrollProgress(progress: number): void {
    const clamped = THREE.MathUtils.clamp(progress, 0, 1);
    this.scrollProgress = clamped;
    if (!this.scrollMode) return;

    const order: StationId[] = ['overview', 'experience', 'projects', 'skills', 'connect'];
    const maxSeg = order.length - 1;
    const scaled = clamped * maxSeg;
    const segIdx = Math.min(Math.floor(scaled), maxSeg - 1);
    const localT = scaled - segIdx;
    // Smoothstep easing per segment
    const eased = localT * localT * (3 - 2 * localT);

    const a = STATION_PRESETS[order[segIdx]];
    const b = STATION_PRESETS[order[segIdx + 1]];

    this.targetCamPos.copy(a.pos).lerp(b.pos, eased);
    this.targetLookAt.copy(a.target).lerp(b.target, eased);
    this.transitionActive = true;

    if (this.isSoftwareGl) {
      this.camera.position.copy(this.targetCamPos);
      this.controls.target.copy(this.targetLookAt);
      this.controls.update();
      this.transitionActive = false;
    }
  }

  public setScrollMode(enabled: boolean): void {
    this.scrollMode = enabled;
    this.controls.enabled = !enabled;
    this.controls.enableZoom = !enabled;
    this.controls.autoRotate = false;
    if (enabled) {
      this.setScrollProgress(this.scrollProgress);
    }
  }

  public setAutoOrbit(enabled: boolean): void {
    this.autoOrbit = enabled;
    this.controls.autoRotate =
      !this.isSoftwareGl && !this.scrollMode && enabled && !this.transitionActive;
  }

  public resetView(): void {
    this.focusStation('overview');
  }

  private handleControlStart = (): void => {
    // Cancel scripted glide immediately when user interacts
    this.transitionActive = false;
  };

  private handleResize = (): void => {
    if (this.disposed) return;
    const w = this.container.clientWidth || 1;
    const h = this.container.clientHeight || 1;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  };

  private updatePointerFromEvent(event: PointerEvent): void {
    const rect = this.renderer.domElement.getBoundingClientRect();
    _pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    _pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
  }

  private handlePointerMove = (event: PointerEvent): void => {
    const now = performance.now();
    if (now - this.lastRaycastMs < 48) return;
    this.lastRaycastMs = now;

    this.updatePointerFromEvent(event);
    _raycaster.setFromCamera(_pointer, this.camera);
    const hits = _raycaster.intersectObjects(this.hitMeshes, false);

    if (hits.length > 0) {
      const hitId = hits[0].object.userData.hitId as string;
      const meta = this.hitMetaMap.get(hitId);
      if (meta) {
        this.hoveredHitId = hitId;
        this.renderer.domElement.style.cursor = 'pointer';
        this.callbacks.onHover({
          label: meta.selection.label,
          subtitle: meta.selection.subtitle ?? '',
          x: event.clientX,
          y: event.clientY,
        });
        return;
      }
    }

    if (this.hoveredHitId !== null) {
      this.hoveredHitId = null;
      this.renderer.domElement.style.cursor = 'grab';
      this.callbacks.onHover(null);
    }
  };

  private handlePointerDown = (event: PointerEvent): void => {
    this.pointerDownPos.x = event.clientX;
    this.pointerDownPos.y = event.clientY;
  };

  private handlePointerUp = (event: PointerEvent): void => {
    const dist = Math.hypot(
      event.clientX - this.pointerDownPos.x,
      event.clientY - this.pointerDownPos.y,
    );
    if (dist > 6) return; // Dragged to orbit, not a click

    this.updatePointerFromEvent(event);
    _raycaster.setFromCamera(_pointer, this.camera);
    const hits = _raycaster.intersectObjects(this.hitMeshes, false);
    if (hits.length > 0) {
      const hitId = hits[0].object.userData.hitId as string;
      const meta = this.hitMetaMap.get(hitId);
      if (meta) {
        this.activeSelectionStation = meta.selection.station;
        this.targetCamPos.copy(meta.cameraPos);
        this.targetLookAt.copy(meta.cameraTarget);
        this.transitionActive = true;
        if (this.isSoftwareGl) {
          this.camera.position.copy(meta.cameraPos);
          this.controls.target.copy(meta.cameraTarget);
          this.controls.update();
          this.transitionActive = false;
        }
        this.callbacks.onSelect(meta.selection);
      }
    }
  };

  private handlePointerLeave = (): void => {
    this.hoveredHitId = null;
    this.renderer.domElement.style.cursor = 'grab';
    this.callbacks.onHover(null);
  };

  private handleContextLost = (event: Event): void => {
    event.preventDefault();
    cancelAnimationFrame(this.frameId);
    window.clearTimeout(this.frameId);
    this.callbacks.onContextLost();
  };

  private handleContextRestored = (): void => {
    this.callbacks.onContextRestored();
    this.tick();
  };

  private afterDraw(cb: () => void): void {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    if (typeof gl.fenceSync !== 'function') {
      this.frameId = window.setTimeout(cb, 80);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed) {
        if (sync) gl.deleteSync(sync);
        return;
      }
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  private tick = (): void => {
    if (this.disposed) return;

    const delta = Math.min(this.clock.getDelta(), 0.05);
    if (!this.reducedMotion) {
      this.elapsed += delta;
    }

    // Smooth camera preset transition
    if (this.transitionActive) {
      const k = 4.6;
      this.camera.position.x = THREE.MathUtils.damp(this.camera.position.x, this.targetCamPos.x, k, delta);
      this.camera.position.y = THREE.MathUtils.damp(this.camera.position.y, this.targetCamPos.y, k, delta);
      this.camera.position.z = THREE.MathUtils.damp(this.camera.position.z, this.targetCamPos.z, k, delta);

      this.controls.target.x = THREE.MathUtils.damp(this.controls.target.x, this.targetLookAt.x, k, delta);
      this.controls.target.y = THREE.MathUtils.damp(this.controls.target.y, this.targetLookAt.y, k, delta);
      this.controls.target.z = THREE.MathUtils.damp(this.controls.target.z, this.targetLookAt.z, k, delta);

      if (
        this.camera.position.distanceTo(this.targetCamPos) < 0.04 &&
        this.controls.target.distanceTo(this.targetLookAt) < 0.04
      ) {
        this.transitionActive = false;
      }
    }

    this.controls.autoRotate =
      !this.isSoftwareGl &&
      !this.scrollMode &&
      this.autoOrbit &&
      !this.transitionActive &&
      this.activeSelectionStation === 'overview';
    this.controls.update();

    // Smoothly damp exploded view separation
    this.explodeCurrent = THREE.MathUtils.damp(this.explodeCurrent, this.explodeTarget, 6.0, delta);
    for (let i = 0; i < this.explodables.length; i++) {
      const part = this.explodables[i];
      _vec3A.copy(part.offsetDir).multiplyScalar(this.explodeCurrent);
      part.obj.position.copy(part.restPos).add(_vec3A);
    }

    // Gentle kinetic harmonic rotation for gimbals & sculptural artifacts
    const t = this.elapsed;
    this.gimbalOuter.rotation.y = t * 0.22;
    this.gimbalOuter.rotation.z = Math.sin(t * 0.28) * 0.14;
    this.gimbalMid.rotation.y = -t * 0.31;
    this.gimbalInner.rotation.x = t * 0.26;
    this.gimbalInner.rotation.y = t * 0.14;

    this.orbitalProjectArtifacts.forEach((art, idx) => {
      art.rotation.y = t * (0.3 + idx * 0.08);
      art.position.y = 1.6 + Math.sin(t * 1.15 + idx * 1.8) * 0.05;
    });

    this.skillRings.forEach((ring, idx) => {
      ring.rotation.y = t * (idx % 2 === 0 ? 0.25 : -0.22) + idx * 0.5;
    });

    this.connectBeacon.rotation.y = t * 0.55;
    this.connectBeacon.position.y = 1.56 + Math.sin(t * 1.25) * 0.08;

    // Gentle drifting ambient dust motes
    for (let i = 0; i < this.dustBaseData.length; i++) {
      const d = this.dustBaseData[i];
      const a = d.angle + t * d.speed;
      const y = d.y + Math.sin(t * 0.7 + i) * 0.22;
      _vec3B.set(Math.cos(a) * d.radius, y, Math.sin(a) * d.radius);
      _euler.set(t * 0.2 + i, t * 0.3, 0);
      _quat.setFromEuler(_euler);
      _scale.setScalar(d.scale);
      _mat4.compose(_vec3B, _quat, _scale);
      this.dustInstanced.setMatrixAt(i, _mat4);
    }
    this.dustInstanced.instanceMatrix.needsUpdate = true;

    this.renderer.render(this.scene, this.camera);

    if (this.isSoftwareGl) {
      this.afterDraw(this.tick);
    } else {
      this.frameId = requestAnimationFrame(this.tick);
    }
  };

  public dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    window.clearTimeout(this.frameId);
    this.resizeObserver.disconnect();

    const canvas = this.renderer.domElement;
    canvas.removeEventListener('pointermove', this.handlePointerMove);
    canvas.removeEventListener('pointerdown', this.handlePointerDown);
    canvas.removeEventListener('pointerup', this.handlePointerUp);
    canvas.removeEventListener('pointerleave', this.handlePointerLeave);
    canvas.removeEventListener('webglcontextlost', this.handleContextLost);
    canvas.removeEventListener('webglcontextrestored', this.handleContextRestored);

    this.controls.removeEventListener('start', this.handleControlStart);
    this.controls.dispose();

    this.scene.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        mesh.geometry?.dispose();
        if (Array.isArray(mesh.material)) {
          mesh.material.forEach((m) => m.dispose());
        } else {
          mesh.material?.dispose();
        }
      }
    });

    this.activeFloorTex?.dispose();
    this.activePlateTex?.dispose();
    this.activeBumpTex.dispose();
    this.activeShadowTex.dispose();
    this.plaqueTextures.forEach((t) => t.dispose());
    this.envRT.dispose();

    this.renderer.dispose();
    if (canvas.parentElement === this.container) {
      this.container.removeChild(canvas);
    }
  }
}
