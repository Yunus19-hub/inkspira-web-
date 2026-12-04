import React, {
  useEffect,
  useRef,
  useState,
  forwardRef,
  useImperativeHandle,
} from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DecalGeometry } from 'three/examples/jsm/geometries/DecalGeometry.js';

// Kamera açı kısayolları (model 1.80 birim boyunda, ayakları y=0 noktasında normalize edilir)
const CAMERA_PRESETS = {
  full: { pos: [0, 1.05, 2.55], target: [0, 0.92, 0] },
  front: { pos: [0, 1.3, 1.12], target: [0, 1.26, 0] },
  back: { pos: [0, 1.3, -1.12], target: [0, 1.26, 0] },
  rightArm: { pos: [-1.05, 1.22, 0.48], target: [-0.24, 1.16, 0] },
  leftArm: { pos: [1.05, 1.22, 0.48], target: [0.24, 1.16, 0] },
};

// Tıklanan 3B koordinattan yaklaşık vücut bölgesini tahmin eder
function estimateBodyPart(point, normal) {
  const { x, y } = point;
  const isFront = normal.z >= 0;

  if (y >= 1.56) return isFront ? 'Boyun / Yüz' : 'Ense';
  if (y >= 1.24) {
    if (Math.abs(x) > 0.2) {
      return x < 0 ? 'Sağ Omuz / Üst Kol' : 'Sol Omuz / Üst Kol';
    }
    return isFront ? 'Göğüs' : 'Üst Sırt';
  }
  if (y >= 0.88) {
    if (Math.abs(x) > 0.21) {
      return x < 0 ? 'Sağ Ön Kol / Bilek' : 'Sol Ön Kol / Bilek';
    }
    return isFront ? 'Karın / Kaburga' : 'Bel / Alt Sırt';
  }
  if (y >= 0.46) {
    return x < 0 ? 'Sağ Üst Bacak' : 'Sol Üst Bacak';
  }
  return x < 0 ? 'Sağ Alt Bacak / Baldır' : 'Sol Alt Bacak / Baldır';
}

// Tıklanan üçgenin 3 köşe normalini barycentric interpolasyonla harmanlayarak
// tek üçgen pürüzünden kaynaklanan kayma ve eğrilmeyi önler.
function getSmoothWorldNormal(hit, camera) {
  const mesh = hit.object;
  const geo = mesh.geometry;
  const posAttr = geo.attributes.position;
  const normAttr = geo.attributes.normal;

  let worldNormal = null;

  if (hit.face && posAttr && normAttr) {
    const vA = new THREE.Vector3().fromBufferAttribute(posAttr, hit.face.a);
    const vB = new THREE.Vector3().fromBufferAttribute(posAttr, hit.face.b);
    const vC = new THREE.Vector3().fromBufferAttribute(posAttr, hit.face.c);

    const invMat = new THREE.Matrix4().copy(mesh.matrixWorld).invert();
    const localPoint = hit.point.clone().applyMatrix4(invMat);
    const bary = new THREE.Vector3();
    THREE.Triangle.getBarycoord(localPoint, vA, vB, vC, bary);

    if (!Number.isNaN(bary.x) && !Number.isNaN(bary.y) && !Number.isNaN(bary.z)) {
      const nA = new THREE.Vector3().fromBufferAttribute(normAttr, hit.face.a);
      const nB = new THREE.Vector3().fromBufferAttribute(normAttr, hit.face.b);
      const nC = new THREE.Vector3().fromBufferAttribute(normAttr, hit.face.c);

      const localSmoothNormal = new THREE.Vector3()
        .addScaledVector(nA, bary.x)
        .addScaledVector(nB, bary.y)
        .addScaledVector(nC, bary.z)
        .normalize();

      worldNormal = localSmoothNormal.transformDirection(mesh.matrixWorld).normalize();
    }
  }

  if (!worldNormal && hit.face) {
    worldNormal = hit.face.normal
      .clone()
      .transformDirection(mesh.matrixWorld)
      .normalize();
  }

  if (!worldNormal) {
    worldNormal = camera.position.clone().sub(hit.point).normalize();
  }

  // Normal her zaman kameraya bakan dış yüzeyi göstersin
  const toCam = camera.position.clone().sub(hit.point);
  if (worldNormal.dot(toCam) < 0) {
    worldNormal.negate();
  }

  return worldNormal;
}

// DecalGeometry içinden ters bakan veya başka uzva taşan (ör. koldan göğse sızan)
// üçgenleri temizleyerek dövmenin deriye sıkı ve kaymasız oturmasını sağlar.
function filterDecalGeometry(rawGeo, centerPos, surfaceNormal, size) {
  const posAttr = rawGeo.attributes.position;
  const normAttr = rawGeo.attributes.normal;
  const uvAttr = rawGeo.attributes.uv;
  if (!posAttr || posAttr.count === 0) return rawGeo;

  const keptPositions = [];
  const keptNormals = [];
  const keptUvs = [];

  const v0 = new THREE.Vector3();
  const v1 = new THREE.Vector3();
  const v2 = new THREE.Vector3();
  const e1 = new THREE.Vector3();
  const e2 = new THREE.Vector3();
  const triNormal = new THREE.Vector3();
  const centroid = new THREE.Vector3();

  const maxDist = size * 0.76;

  for (let i = 0; i < posAttr.count; i += 3) {
    v0.fromBufferAttribute(posAttr, i);
    v1.fromBufferAttribute(posAttr, i + 1);
    v2.fromBufferAttribute(posAttr, i + 2);

    e1.subVectors(v1, v0);
    e2.subVectors(v2, v0);
    triNormal.crossVectors(e1, e2);
    if (triNormal.lengthSq() < 1e-12) continue;
    triNormal.normalize();

    // Tıklanan yüzeyden ters yöne bakan veya aşırı dik (uzayan) yüzeyleri ele
    if (triNormal.dot(surfaceNormal) < 0.18) continue;

    centroid.copy(v0).add(v1).add(v2).multiplyScalar(1 / 3);
    if (centroid.distanceTo(centerPos) > maxDist) continue;

    for (let k = 0; k < 3; k++) {
      const idx = i + k;
      keptPositions.push(posAttr.getX(idx), posAttr.getY(idx), posAttr.getZ(idx));
      if (normAttr) {
        keptNormals.push(normAttr.getX(idx), normAttr.getY(idx), normAttr.getZ(idx));
      }
      if (uvAttr) {
        keptUvs.push(uvAttr.getX(idx), uvAttr.getY(idx));
      }
    }
  }

  rawGeo.dispose();

  const cleanGeo = new THREE.BufferGeometry();
  if (keptPositions.length === 0) return cleanGeo;

  cleanGeo.setAttribute(
    'position',
    new THREE.Float32BufferAttribute(keptPositions, 3)
  );
  if (keptNormals.length > 0) {
    cleanGeo.setAttribute(
      'normal',
      new THREE.Float32BufferAttribute(keptNormals, 3)
    );
  }
  if (keptUvs.length > 0) {
    cleanGeo.setAttribute('uv', new THREE.Float32BufferAttribute(keptUvs, 2));
  }

  return cleanGeo;
}

// SVG veya PNG görselini WebGL için 1024x1024 keskin CanvasTexture dokusuna dönüştürür
// Yatay (flipX), dikey (flipY) aynalama ve mürekkep rengi (inkColor) desteği içerir.
function loadSharpTexture(
  imageSrc,
  { flipX = false, flipY = false, inkColor = '#111111' },
  cacheMap
) {
  const cacheKey = `${imageSrc}|${flipX ? 1 : 0}|${flipY ? 1 : 0}|${inkColor}`;
  if (cacheMap.has(cacheKey)) {
    return Promise.resolve(cacheMap.get(cacheKey));
  }

  // SVG şablonlarında siyah mürekkep tonunu doğrudan değiştir (beyaz detaylar korunur)
  const isSvgDataUrl =
    typeof imageSrc === 'string' && imageSrc.startsWith('data:image/svg+xml');
  const resolvedSrc =
    isSvgDataUrl && inkColor && inkColor !== '#111111'
      ? imageSrc.replaceAll('%23111111', encodeURIComponent(inkColor))
      : imageSrc;

  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const size = 1024;
      const canvas = document.createElement('canvas');
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, size, size);

      const scale = Math.min(size / img.width, size / img.height) * 0.92;
      const drawW = img.width * scale;
      const drawH = img.height * scale;

      ctx.save();
      ctx.translate(size / 2, size / 2);
      ctx.scale(flipX ? -1 : 1, flipY ? -1 : 1);
      ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
      ctx.restore();

      // Kullanıcının yüklediği özel PNG'lerde seçili mürekkep tonunu nazikçe uygula
      if (!isSvgDataUrl && inkColor && inkColor !== '#111111') {
        ctx.save();
        ctx.globalCompositeOperation = 'source-atop';
        ctx.globalAlpha = 0.72;
        ctx.fillStyle = inkColor;
        ctx.fillRect(0, 0, size, size);
        ctx.restore();
      }

      const texture = new THREE.CanvasTexture(canvas);
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.anisotropy = 8;
      texture.needsUpdate = true;

      cacheMap.set(cacheKey, texture);
      resolve(texture);
    };
    img.onerror = (err) => reject(err);
    img.src = resolvedSrc;
  });
}

const TattooCanvas3D = forwardRef(function TattooCanvas3D(
  {
    placements,
    selectedPlacementId,
    activeTattoo,
    mode,
    skinTone,
    lightingPreset = 'studio',
    autoRotate = false,
    onPlaceTattoo,
    onMoveSelectedTattoo,
    onSelectPlacement,
  },
  ref
) {
  const containerRef = useRef(null);
  const [loadProgress, setLoadProgress] = useState(0);
  const [isLoaded, setIsLoaded] = useState(false);
  const [loadError, setLoadError] = useState(null);

  const sceneRef = useRef(null);
  const cameraRef = useRef(null);
  const rendererRef = useRef(null);
  const controlsRef = useRef(null);
  const bodyMeshesRef = useRef([]);
  const skinMaterialRef = useRef(null);
  const decalsRootRef = useRef(null);
  const hoverMarkerRef = useRef(null);
  const textureCacheRef = useRef(new Map());
  const cameraAnimRef = useRef(null);
  const lightsRef = useRef(null);

  const modeRef = useRef(mode);
  const activeTattooRef = useRef(activeTattoo);
  const selectedIdRef = useRef(selectedPlacementId);
  const onPlaceRef = useRef(onPlaceTattoo);
  const onMoveRef = useRef(onMoveSelectedTattoo);
  const onSelectRef = useRef(onSelectPlacement);

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  useEffect(() => {
    activeTattooRef.current = activeTattoo;
  }, [activeTattoo]);

  useEffect(() => {
    selectedIdRef.current = selectedPlacementId;
  }, [selectedPlacementId]);

  useEffect(() => {
    onPlaceRef.current = onPlaceTattoo;
  }, [onPlaceTattoo]);

  useEffect(() => {
    onMoveRef.current = onMoveSelectedTattoo;
  }, [onMoveSelectedTattoo]);

  useEffect(() => {
    onSelectRef.current = onSelectPlacement;
  }, [onSelectPlacement]);

  useImperativeHandle(ref, () => ({
    setCameraPreset(presetKey) {
      const preset = CAMERA_PRESETS[presetKey];
      if (!preset || !cameraRef.current || !controlsRef.current) return;
      cameraAnimRef.current = {
        targetPos: new THREE.Vector3(...preset.pos),
        targetLook: new THREE.Vector3(...preset.target),
      };
    },
    captureScreenshot() {
      const renderer = rendererRef.current;
      const scene = sceneRef.current;
      const camera = cameraRef.current;
      if (!renderer || !scene || !camera) return null;

      const marker = hoverMarkerRef.current;
      const prevVisible = marker ? marker.visible : false;
      if (marker) marker.visible = false;

      renderer.render(scene, camera);
      const dataUrl = renderer.domElement.toDataURL('image/png');

      if (marker) marker.visible = prevVisible;
      return dataUrl;
    },
  }));

  // 1. Ana Three.js sahnesi ve body.glb yüklemesi
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || 800;
    const height = container.clientHeight || 600;

    const scene = new THREE.Scene();
    sceneRef.current = scene;
    scene.fog = new THREE.FogExp2(0x0b0b0d, 0.09);

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.02, 50);
    camera.position.set(...CAMERA_PRESETS.full.pos);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      preserveDrawingBuffer: true,
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    rendererRef.current = renderer;

    container.appendChild(renderer.domElement);

    // 3 Noktalı Stüdyo Aydınlatması
    const hemiLight = new THREE.HemisphereLight(0xfff5e8, 0x1c1b22, 0.95);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff2de, 1.55);
    keyLight.position.set(2.4, 3.2, 2.8);
    keyLight.castShadow = true;
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xd9e4ff, 0.65);
    fillLight.position.set(-2.6, 1.8, 1.6);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xe5c158, 0.9);
    rimLight.position.set(0, 2.4, -2.8);
    scene.add(rimLight);

    lightsRef.current = { hemiLight, keyLight, fillLight, rimLight };

    // Stüdyo platformu
    const pedestalGeo = new THREE.CylinderGeometry(0.68, 0.72, 0.03, 64);
    const pedestalMat = new THREE.MeshStandardMaterial({
      color: 0x151519,
      roughness: 0.55,
      metalness: 0.35,
    });
    const pedestal = new THREE.Mesh(pedestalGeo, pedestalMat);
    pedestal.position.y = -0.015;
    scene.add(pedestal);

    const ringGeo = new THREE.RingGeometry(0.69, 0.715, 64);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xd4af37,
      transparent: true,
      opacity: 0.35,
      side: THREE.DoubleSide,
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.002;
    scene.add(ring);

    // Hedef halkası (yerleştirme ve taşıma modunda)
    const markerGeo = new THREE.RingGeometry(0.016, 0.024, 32);
    const markerMat = new THREE.MeshBasicMaterial({
      color: 0xf3d57b,
      transparent: true,
      opacity: 0.92,
      side: THREE.DoubleSide,
      depthTest: false,
    });
    const hoverMarker = new THREE.Mesh(markerGeo, markerMat);
    hoverMarker.visible = false;
    hoverMarker.renderOrder = 999;
    scene.add(hoverMarker);
    hoverMarkerRef.current = hoverMarker;

    const decalsRoot = new THREE.Group();
    scene.add(decalsRoot);
    decalsRootRef.current = decalsRoot;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.enableZoom = false; // Özel imlece odaklı (Zoom-to-Cursor) yakınlaştırma kullanıyoruz
    controls.minDistance = 0.22;
    controls.maxDistance = 4.2;
    controls.maxPolarAngle = Math.PI * 0.92;
    controls.target.set(...CAMERA_PRESETS.full.target);
    controls.update();
    controlsRef.current = controls;

    const stopAnim = () => {
      cameraAnimRef.current = null;
    };
    controls.addEventListener('start', stopAnim);

    const skinMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(skinTone.color),
      roughness: skinTone.roughness,
      metalness: 0.04,
    });
    skinMaterialRef.current = skinMat;

    const loader = new GLTFLoader();
    loader.load(
      '/models/body.glb',
      (gltf) => {
        const model = gltf.scene;
        const wrapper = new THREE.Group();
        wrapper.add(model);
        scene.add(wrapper);
        wrapper.updateMatrixWorld(true);

        let box = new THREE.Box3().setFromObject(wrapper);
        let size = box.getSize(new THREE.Vector3());
        if (size.z > size.y * 1.4) {
          model.rotation.x = -Math.PI / 2;
          wrapper.updateMatrixWorld(true);
          box = new THREE.Box3().setFromObject(wrapper);
          size = box.getSize(new THREE.Vector3());
        }

        const scaleFactor = 1.8 / (size.y || 1);
        model.scale.multiplyScalar(scaleFactor);
        wrapper.updateMatrixWorld(true);

        box = new THREE.Box3().setFromObject(wrapper);
        const center = box.getCenter(new THREE.Vector3());
        model.position.x -= center.x;
        model.position.z -= center.z;
        model.position.y -= box.min.y;
        wrapper.updateMatrixWorld(true);

        const meshes = [];
        wrapper.traverse((child) => {
          if (child.isMesh) {
            // Köşe normalleri eksikse pürüzsüz yüzey normalleri hesapla
            if (child.geometry && !child.geometry.attributes.normal) {
              child.geometry.computeVertexNormals();
            }
            child.material = skinMat;
            child.castShadow = true;
            child.receiveShadow = true;
            meshes.push(child);
          }
        });

        bodyMeshesRef.current = meshes;
        setLoadProgress(100);
        setIsLoaded(true);
      },
      (xhr) => {
        if (xhr.total > 0) {
          setLoadProgress(Math.min(99, Math.round((xhr.loaded / xhr.total) * 100)));
        }
      },
      (err) => {
        console.error('3B model yükleme hatası:', err);
        setLoadError('3B insan modeli (body.glb) yüklenemedi.');
      }
    );

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let pointerDownX = 0;
    let pointerDownY = 0;

    const getHitOnBody = (clientX, clientY) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(bodyMeshesRef.current, false);
      return hits.length > 0 ? hits[0] : null;
    };

    const handlePointerMove = (e) => {
      const activeMode = modeRef.current;
      const isTargeting =
        activeMode === 'place' || (activeMode === 'move' && selectedIdRef.current);

      if (!isTargeting || bodyMeshesRef.current.length === 0) {
        hoverMarker.visible = false;
        renderer.domElement.style.cursor = 'grab';
        return;
      }

      const hit = getHitOnBody(e.clientX, e.clientY);
      if (hit && hit.face) {
        const normal = getSmoothWorldNormal(hit, camera);
        hoverMarker.position.copy(hit.point).addScaledVector(normal, 0.004);
        hoverMarker.lookAt(hit.point.clone().add(normal));
        hoverMarker.material.color.set(activeMode === 'move' ? 0x38bdf8 : 0xf3d57b);
        hoverMarker.visible = true;
        renderer.domElement.style.cursor = 'crosshair';
      } else {
        hoverMarker.visible = false;
        renderer.domElement.style.cursor = 'grab';
      }
    };

    const handlePointerDown = (e) => {
      pointerDownX = e.clientX;
      pointerDownY = e.clientY;
    };

    const handlePointerUp = (e) => {
      if (e.button !== 0) return;
      const moveDist = Math.hypot(e.clientX - pointerDownX, e.clientY - pointerDownY);
      if (moveDist > 6) return;

      const activeMode = modeRef.current;

      if (activeMode === 'inspect') {
        const rect = renderer.domElement.getBoundingClientRect();
        pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        raycaster.setFromCamera(pointer, camera);
        const decalHits = raycaster.intersectObjects(decalsRoot.children, true);
        if (decalHits.length > 0) {
          const hitPlacementId = decalHits[0].object.userData?.placementId;
          if (hitPlacementId && onSelectRef.current) {
            onSelectRef.current(hitPlacementId);
          }
        }
        return;
      }

      const hit = getHitOnBody(e.clientX, e.clientY);
      if (!hit || !hit.face) return;

      const normal = getSmoothWorldNormal(hit, camera);
      const bodyPart = estimateBodyPart(hit.point, normal);
      const payload = {
        position: [hit.point.x, hit.point.y, hit.point.z],
        normal: [normal.x, normal.y, normal.z],
        bodyPart,
      };

      if (activeMode === 'move' && selectedIdRef.current) {
        onMoveRef.current?.(payload);
        return;
      }

      if (activeMode === 'place' && activeTattooRef.current) {
        onPlaceRef.current?.(payload);
      }
    };

    const handlePointerLeave = () => {
      hoverMarker.visible = false;
    };

    // İmlece odaklı (Zoom-to-Cursor) yakınlaştırma:
    // Fare karakterin başındaysa başa, kolundaysa kola doğru yakınlaştırır ve dönüş eksenini oraya kaydırır.
    const bodyCenter = new THREE.Vector3(0, 0.92, 0);
    const focusPlane = new THREE.Plane();
    const camDir = new THREE.Vector3();
    const planeHit = new THREE.Vector3();

    const handleWheel = (e) => {
      e.preventDefault();
      cameraAnimRef.current = null;

      const clampedDelta = Math.max(-180, Math.min(180, e.deltaY));
      const intensity = Math.min(0.28, Math.abs(clampedDelta) * 0.002);
      if (intensity < 0.002) return;

      const zoomIn = clampedDelta < 0;

      if (zoomIn) {
        const hit = getHitOnBody(e.clientX, e.clientY);
        let focusPoint;

        if (hit) {
          focusPoint = hit.point.clone();
        } else {
          // Boş alanda kaydırılırsa kameraya dik düzlemdeki imleç noktasını karakter sınırında al
          const rect = renderer.domElement.getBoundingClientRect();
          pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
          pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
          raycaster.setFromCamera(pointer, camera);

          camera.getWorldDirection(camDir);
          focusPlane.setFromNormalAndCoplanarPoint(camDir.negate(), controls.target);

          if (raycaster.ray.intersectPlane(focusPlane, planeHit)) {
            focusPoint = planeHit.clone();
            focusPoint.x = Math.max(-0.55, Math.min(0.55, focusPoint.x));
            focusPoint.y = Math.max(0.05, Math.min(1.85, focusPoint.y));
            focusPoint.z = Math.max(-0.55, Math.min(0.55, focusPoint.z));
          } else {
            focusPoint = controls.target.clone();
          }
        }

        // Dönüş merkezini (target) imlecin gösterdiği bölgeye kaydır
        controls.target.lerp(focusPoint, Math.min(0.55, intensity * 2.1));

        // Kamerayı doğrudan odak noktasına yaklaştır (minimum 0.24 mesafe sınırı ile)
        const offsetFromFocus = camera.position.clone().sub(focusPoint);
        const currentDist = offsetFromFocus.length();
        const nextDist = Math.max(0.24, currentDist * (1 - intensity));
        if (currentDist > 0.0001) {
          camera.position
            .copy(focusPoint)
            .add(offsetFromFocus.normalize().multiplyScalar(nextDist));
        }
      } else {
        // Uzaklaşırken mevcut hedeften geri açıl ve dönüş merkezini yavaşça tüm vücuda ortala
        const offsetFromTarget = camera.position.clone().sub(controls.target);
        const currentDist = offsetFromTarget.length();
        const nextDist = Math.min(4.2, currentDist * (1 + intensity * 1.18));
        if (currentDist > 0.0001) {
          camera.position
            .copy(controls.target)
            .add(offsetFromTarget.normalize().multiplyScalar(nextDist));
        }
        controls.target.lerp(bodyCenter, Math.min(0.35, intensity * 0.65));
      }

      controls.update();
    };

    renderer.domElement.addEventListener('pointermove', handlePointerMove);
    renderer.domElement.addEventListener('pointerdown', handlePointerDown);
    renderer.domElement.addEventListener('pointerup', handlePointerUp);
    renderer.domElement.addEventListener('pointerleave', handlePointerLeave);
    renderer.domElement.addEventListener('wheel', handleWheel, { passive: false });

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = entry.contentRect.width;
        const h = entry.contentRect.height;
        if (w > 0 && h > 0) {
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
          renderer.setSize(w, h);
        }
      }
    });
    resizeObserver.observe(container);

    let animFrameId;
    const animate = () => {
      animFrameId = requestAnimationFrame(animate);

      if (cameraAnimRef.current) {
        const { targetPos, targetLook } = cameraAnimRef.current;
        camera.position.lerp(targetPos, 0.09);
        controls.target.lerp(targetLook, 0.09);
        if (
          camera.position.distanceTo(targetPos) < 0.01 &&
          controls.target.distanceTo(targetLook) < 0.01
        ) {
          cameraAnimRef.current = null;
        }
      }

      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(animFrameId);
      resizeObserver.disconnect();
      controls.removeEventListener('start', stopAnim);
      controls.dispose();
      renderer.domElement.removeEventListener('pointermove', handlePointerMove);
      renderer.domElement.removeEventListener('pointerdown', handlePointerDown);
      renderer.domElement.removeEventListener('pointerup', handlePointerUp);
      renderer.domElement.removeEventListener('pointerleave', handlePointerLeave);
      renderer.domElement.removeEventListener('wheel', handleWheel);
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  // 2. Ten rengi güncelleme
  useEffect(() => {
    if (!skinMaterialRef.current) return;
    skinMaterialRef.current.color.set(skinTone.color);
    skinMaterialRef.current.roughness = skinTone.roughness;
  }, [skinTone]);

  // 2b. Stüdyo ışık modu güncelleme (Stüdyo / Gün Işığı / Gece)
  useEffect(() => {
    const lights = lightsRef.current;
    const renderer = rendererRef.current;
    if (!lights || !renderer) return;

    const { hemiLight, keyLight, fillLight, rimLight } = lights;
    if (lightingPreset === 'daylight') {
      hemiLight.color.setHex(0xffffff);
      hemiLight.groundColor.setHex(0x4a4852);
      hemiLight.intensity = 1.25;
      keyLight.color.setHex(0xffffff);
      keyLight.intensity = 1.7;
      fillLight.color.setHex(0xe8f0ff);
      fillLight.intensity = 0.95;
      rimLight.color.setHex(0xffffff);
      rimLight.intensity = 0.55;
      renderer.toneMappingExposure = 1.18;
    } else if (lightingPreset === 'dramatic') {
      hemiLight.color.setHex(0x3a3248);
      hemiLight.groundColor.setHex(0x0d0d10);
      hemiLight.intensity = 0.45;
      keyLight.color.setHex(0xffe1b8);
      keyLight.intensity = 1.75;
      fillLight.color.setHex(0x6b7db3);
      fillLight.intensity = 0.35;
      rimLight.color.setHex(0xf3c64f);
      rimLight.intensity = 1.55;
      renderer.toneMappingExposure = 1.02;
    } else {
      hemiLight.color.setHex(0xfff5e8);
      hemiLight.groundColor.setHex(0x1c1b22);
      hemiLight.intensity = 0.95;
      keyLight.color.setHex(0xfff2de);
      keyLight.intensity = 1.55;
      fillLight.color.setHex(0xd9e4ff);
      fillLight.intensity = 0.65;
      rimLight.color.setHex(0xe5c158);
      rimLight.intensity = 0.9;
      renderer.toneMappingExposure = 1.08;
    }
  }, [lightingPreset]);

  // 2c. 360° otomatik vitrin dönüşü (Turntable)
  useEffect(() => {
    if (!controlsRef.current) return;
    controlsRef.current.autoRotate = Boolean(autoRotate);
    controlsRef.current.autoRotateSpeed = 1.65;
  }, [autoRotate]);

  // 3. Yerleştirilen dövmeleri pürüzsüz ve sızmasız DecalGeometry ile yeniden üret
  useEffect(() => {
    if (!isLoaded || !decalsRootRef.current || bodyMeshesRef.current.length === 0) {
      return;
    }

    let cancelled = false;
    const root = decalsRootRef.current;

    const rebuildDecals = async () => {
      while (root.children.length > 0) {
        const child = root.children[0];
        child.traverse((obj) => {
          if (obj.geometry) obj.geometry.dispose();
          if (obj.material) obj.material.dispose();
        });
        root.remove(child);
      }

      for (let i = 0; i < placements.length; i++) {
        const item = placements[i];
        let texture;
        try {
          texture = await loadSharpTexture(
            item.imageSrc,
            {
              flipX: Boolean(item.flipX),
              flipY: Boolean(item.flipY),
              inkColor: item.inkColor || '#111111',
            },
            textureCacheRef.current
          );
        } catch {
          continue;
        }
        if (cancelled) return;

        const pos = new THREE.Vector3(...item.position);
        const normal = new THREE.Vector3(...item.normal).normalize();

        const helper = new THREE.Object3D();
        helper.position.copy(pos);
        helper.lookAt(pos.clone().add(normal));
        helper.rotateZ((item.rotation * Math.PI) / 180);
        const orientation = helper.rotation.clone();

        // Kontrollü derinlik: kol/bilek gibi ince uzuvlarda karşı tarafa veya göğse taşmayı engeller
        const depth = Math.max(0.045, Math.min(0.11, item.size * 0.42));
        const decalSize = new THREE.Vector3(item.size, item.size, depth);
        const isSelected = item.id === selectedPlacementId;

        const decalMat = new THREE.MeshStandardMaterial({
          map: texture,
          transparent: true,
          opacity: item.opacity,
          depthTest: true,
          depthWrite: false,
          polygonOffset: true,
          polygonOffsetFactor: -4 - i,
          roughness: 0.72,
          metalness: 0.02,
          emissive: isSelected ? new THREE.Color(0x3a2c0a) : new THREE.Color(0x000000),
          emissiveIntensity: isSelected ? 0.35 : 0,
        });

        const group = new THREE.Group();
        group.userData = { placementId: item.id };

        for (const bodyMesh of bodyMeshesRef.current) {
          bodyMesh.updateMatrixWorld(true);
          const rawGeo = new DecalGeometry(bodyMesh, pos, orientation, decalSize);
          const cleanGeo = filterDecalGeometry(rawGeo, pos, normal, item.size);

          if (cleanGeo.attributes.position && cleanGeo.attributes.position.count > 0) {
            const decalMesh = new THREE.Mesh(cleanGeo, decalMat);
            decalMesh.userData = { placementId: item.id };
            decalMesh.renderOrder = 10 + i;
            group.add(decalMesh);
          } else {
            cleanGeo.dispose();
          }
        }

        if (group.children.length > 0) {
          root.add(group);
        } else {
          decalMat.dispose();
        }
      }
    };

    rebuildDecals();

    return () => {
      cancelled = true;
    };
  }, [placements, selectedPlacementId, isLoaded]);

  return (
    <div className="relative h-full w-full overflow-hidden bg-[radial-gradient(circle_at_center,_#1b1916_0%,_#0e0e11_58%,_#09090b_100%)]">
      <div ref={containerRef} className="h-full w-full" />

      {!isLoaded && !loadError && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-[#0b0b0d]/90 backdrop-blur-sm">
          <div className="font-display text-2xl tracking-[0.28em] text-amber-300">
            INKSPIRA
          </div>
          <p className="mt-2 text-xs text-zinc-400">
            3B İnsan Modeli Hazırlanıyor... %{loadProgress}
          </p>
          <div className="mt-4 h-1.5 w-56 overflow-hidden rounded-full bg-zinc-800">
            <div
              className="h-full rounded-full bg-gradient-to-r from-amber-600 via-amber-400 to-yellow-200 transition-all duration-200"
              style={{ width: `${Math.max(8, loadProgress)}%` }}
            />
          </div>
        </div>
      )}

      {loadError && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-[#0b0b0d]/95 p-6 text-center">
          <div className="max-w-sm rounded-2xl border border-red-500/30 bg-red-950/20 p-5">
            <p className="font-medium text-red-300">{loadError}</p>
            <p className="mt-1 text-xs text-zinc-400">
              <code>public/models/body.glb</code> dosyasının yerinde olduğundan emin ol.
            </p>
          </div>
        </div>
      )}
    </div>
  );
});

export default TattooCanvas3D;
