import fs from 'fs';
import path from 'path';
import * as THREE from 'three';

const ROOT = process.cwd();
const MODELS_DIR = path.join(ROOT, 'public', 'models');

const SUBDIRS = [
  'human',
  'organs',
  'skeleton',
  'muscles',
  'brain',
  'heart',
  'nervous-system',
  'circulatory-system',
  'cells',
];

for (const dir of SUBDIRS) {
  fs.mkdirSync(path.join(MODELS_DIR, dir), { recursive: true });
}

// ---------- Spec-compliant GLB (glTF 2.0 Binary) Writer ----------
function writeGLB(outPath, meshEntries) {
  // meshEntries: [{ name, geometry: THREE.BufferGeometry, color: [r,g,b,a], roughness, metalness, emissive?: [r,g,b] }]
  const bufferViews = [];
  const accessors = [];
  const materials = [];
  const meshes = [];
  const nodes = [];
  const binChunks = [];
  let byteOffset = 0;

  const pushChunk = (typedArray) => {
    const u8 = new Uint8Array(typedArray.buffer, typedArray.byteOffset, typedArray.byteLength);
    const pad = (4 - (u8.byteLength % 4)) % 4;
    const padded = new Uint8Array(u8.byteLength + pad);
    padded.set(u8);
    binChunks.push(padded);
    const viewIndex = bufferViews.length;
    bufferViews.push({
      buffer: 0,
      byteOffset,
      byteLength: u8.byteLength,
    });
    byteOffset += padded.byteLength;
    return viewIndex;
  };

  for (let i = 0; i < meshEntries.length; i++) {
    const entry = meshEntries[i];
    const geom = entry.geometry.index ? entry.geometry : entry.geometry.toNonIndexed ? entry.geometry : entry.geometry;
    if (!geom.attributes.normal) geom.computeVertexNormals();

    const posAttr = geom.attributes.position;
    const normAttr = geom.attributes.normal;
    const posArray = new Float32Array(posAttr.array.length);
    posArray.set(posAttr.array);
    const normArray = new Float32Array(normAttr.array.length);
    normArray.set(normAttr.array);

    // Compute min/max for POSITION accessor (required by glTF 2.0 spec)
    const min = [Infinity, Infinity, Infinity];
    const max = [-Infinity, -Infinity, -Infinity];
    for (let v = 0; v < posArray.length; v += 3) {
      for (let k = 0; k < 3; k++) {
        if (posArray[v + k] < min[k]) min[k] = posArray[v + k];
        if (posArray[v + k] > max[k]) max[k] = posArray[v + k];
      }
    }

    const posView = pushChunk(posArray);
    bufferViews[posView].target = 34962; // ARRAY_BUFFER
    const posAccessor = accessors.length;
    accessors.push({
      bufferView: posView,
      componentType: 5126, // FLOAT
      count: posAttr.count,
      type: 'VEC3',
      min,
      max,
    });

    const normView = pushChunk(normArray);
    bufferViews[normView].target = 34962;
    const normAccessor = accessors.length;
    accessors.push({
      bufferView: normView,
      componentType: 5126,
      count: normAttr.count,
      type: 'VEC3',
    });

    const primitive = {
      attributes: {
        POSITION: posAccessor,
        NORMAL: normAccessor,
      },
      material: i,
    };

    if (geom.index) {
      const rawIdx = geom.index.array;
      const useU32 = posAttr.count > 65535;
      const idxArray = useU32 ? new Uint32Array(rawIdx) : new Uint16Array(rawIdx);
      const idxView = pushChunk(idxArray);
      bufferViews[idxView].target = 34963; // ELEMENT_ARRAY_BUFFER
      const idxAccessor = accessors.length;
      accessors.push({
        bufferView: idxView,
        componentType: useU32 ? 5125 : 5123,
        count: idxArray.length,
        type: 'SCALAR',
      });
      primitive.indices = idxAccessor;
    }

    const alpha = entry.color[3] ?? 1;
    const mat = {
      name: `${entry.name}_mat`,
      pbrMetallicRoughness: {
        baseColorFactor: [entry.color[0], entry.color[1], entry.color[2], alpha],
        metallicFactor: entry.metalness ?? 0.08,
        roughnessFactor: entry.roughness ?? 0.52,
      },
      doubleSided: entry.doubleSided ?? false,
    };
    if (alpha < 0.999) {
      mat.alphaMode = 'BLEND';
    }
    if (entry.emissive) {
      mat.emissiveFactor = entry.emissive;
    }
    materials.push(mat);

    meshes.push({
      name: entry.name,
      primitives: [primitive],
    });
    nodes.push({
      name: entry.name,
      mesh: i,
    });
  }

  const gltf = {
    asset: {
      version: '2.0',
      generator: 'HUMANVERSE Anatomical Procedural GLB Builder',
      copyright: 'Sample procedural anatomical model for HUMANVERSE asset workflow',
    },
    scene: 0,
    scenes: [{ name: 'AnatomyScene', nodes: nodes.map((_, i) => i) }],
    nodes,
    meshes,
    materials,
    accessors,
    bufferViews,
    buffers: [{ byteLength: byteOffset }],
  };

  const jsonStr = JSON.stringify(gltf);
  const jsonBufRaw = Buffer.from(jsonStr, 'utf8');
  const jsonPad = (4 - (jsonBufRaw.length % 4)) % 4;
  const jsonBuf = Buffer.concat([jsonBufRaw, Buffer.alloc(jsonPad, 0x20)]);
  const binBuf = Buffer.concat(binChunks.map((c) => Buffer.from(c.buffer, c.byteOffset, c.byteLength)));

  const totalLength = 12 + 8 + jsonBuf.length + 8 + binBuf.length;
  const out = Buffer.alloc(totalLength);
  let ptr = 0;

  // GLB Header
  out.writeUInt32LE(0x46546c67, ptr); ptr += 4; // 'glTF'
  out.writeUInt32LE(2, ptr); ptr += 4; // version 2
  out.writeUInt32LE(totalLength, ptr); ptr += 4;

  // JSON Chunk
  out.writeUInt32LE(jsonBuf.length, ptr); ptr += 4;
  out.writeUInt32LE(0x4e4f534a, ptr); ptr += 4; // 'JSON'
  jsonBuf.copy(out, ptr); ptr += jsonBuf.length;

  // BIN Chunk
  out.writeUInt32LE(binBuf.length, ptr); ptr += 4;
  out.writeUInt32LE(0x004e4942, ptr); ptr += 4; // 'BIN\0'
  binBuf.copy(out, ptr);

  fs.writeFileSync(outPath, out);
  return out.length;
}

// ---------- Geometry Helpers ----------
function mergeGeoms(geoms) {
  const nonIndexed = geoms.map((g) => (g.index ? g.toNonIndexed() : g));
  let totalVerts = 0;
  for (const g of nonIndexed) totalVerts += g.attributes.position.count;
  const positions = new Float32Array(totalVerts * 3);
  const normals = new Float32Array(totalVerts * 3);
  let offset = 0;
  for (const g of nonIndexed) {
    if (!g.attributes.normal) g.computeVertexNormals();
    positions.set(g.attributes.position.array, offset * 3);
    normals.set(g.attributes.normal.array, offset * 3);
    offset += g.attributes.position.count;
  }
  const merged = new THREE.BufferGeometry();
  merged.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  merged.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  return merged;
}

function transformGeom(geom, { pos = [0, 0, 0], rot = [0, 0, 0], scale = [1, 1, 1] } = {}) {
  const g = geom.clone();
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(rot[0], rot[1], rot[2]));
  m.compose(new THREE.Vector3(...pos), q, new THREE.Vector3(...scale));
  g.applyMatrix4(m);
  return g;
}

function sculptOrganic(geom, fn) {
  const g = geom.clone();
  const pos = g.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const [nx, ny, nz] = fn(x, y, z);
    pos.setXYZ(i, nx, ny, nz);
  }
  g.computeVertexNormals();
  return g;
}

function tubeFromPts(pts, radius = 0.012, tubularSegments = 28, radialSegments = 10) {
  const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
  return new THREE.TubeGeometry(curve, tubularSegments, radius, radialSegments, false);
}

function taperedLathe(profilePts, segments = 24) {
  const pts = profilePts.map(([r, y]) => new THREE.Vector2(r, y));
  return new THREE.LatheGeometry(pts, segments);
}

// ---------- Build Anatomical Sculpted Parts ----------
function buildHumanSkinGeometry() {
  // Proportioned 1.78m human body silhouette (Lathe torso + head + sculpted limbs)
  const torso = taperedLathe([
    [0.001, 0.85], [0.145, 0.88], [0.165, 0.96], [0.135, 1.08],
    [0.145, 1.20], [0.185, 1.36], [0.175, 1.44], [0.068, 1.49],
    [0.058, 1.56], [0.001, 1.57],
  ], 28);
  const torsoSculpted = sculptOrganic(torso, (x, y, z) => [x * 1.15, y, z * 0.72]);

  const head = transformGeom(
    sculptOrganic(new THREE.SphereGeometry(0.105, 24, 20), (x, y, z) => {
      const jawTaper = y < -0.02 ? 0.78 : 1.0;
      return [x * 0.88 * jawTaper, y * 1.16, z * 0.98 + (y < -0.04 ? 0.015 : 0)];
    }),
    { pos: [0, 1.67, 0.01] }
  );

  const armProfile = [
    [0.001, 0], [0.032, 0.04], [0.038, 0.16], [0.036, 0.30],
    [0.046, 0.44], [0.056, 0.56], [0.001, 0.60],
  ];
  const armL = transformGeom(taperedLathe(armProfile, 16), { pos: [0.22, 0.86, 0], rot: [0, 0, -0.14] });
  const armR = transformGeom(taperedLathe(armProfile, 16), { pos: [-0.22, 0.86, 0], rot: [0, 0, 0.14] });

  const legProfile = [
    [0.001, 0], [0.044, 0.05], [0.042, 0.18], [0.056, 0.36],
    [0.054, 0.48], [0.072, 0.68], [0.088, 0.86], [0.001, 0.90],
  ];
  const legL = transformGeom(taperedLathe(legProfile, 18), { pos: [0.10, 0.0, 0], rot: [0, 0, 0.02] });
  const legR = transformGeom(taperedLathe(legProfile, 18), { pos: [-0.10, 0.0, 0], rot: [0, 0, -0.02] });

  return mergeGeoms([torsoSculpted, head, armL, armR, legL, legR]);
}

function buildSkeletonParts() {
  const boneColor = [0.89, 0.88, 0.82, 1];

  const cranium = transformGeom(
    sculptOrganic(new THREE.SphereGeometry(0.088, 22, 18), (x, y, z) => {
      const brow = z > 0.04 && y > -0.01 && y < 0.03 ? 0.008 : 0;
      return [x * 0.88, y * 1.06, z * 0.98 + brow];
    }),
    { pos: [0, 1.69, -0.005] }
  );

  const mandible = mergeGeoms([
    tubeFromPts([[-0.058, 1.62, -0.01], [-0.048, 1.56, 0.045], [0, 1.545, 0.072], [0.048, 1.56, 0.045], [0.058, 1.62, -0.01]], 0.013, 20, 8),
  ]);

  // Vertebral column (individual sculpted vertebral discs along S-curve)
  const vertebrae = [];
  for (let i = 0; i < 22; i++) {
    const t = i / 21;
    const y = 0.94 + t * 0.62;
    const zCurve = Math.sin(t * Math.PI * 2.1) * 0.024 - 0.05;
    const radius = 0.025 - t * 0.008;
    const disc = transformGeom(new THREE.CylinderGeometry(radius, radius * 1.05, 0.02, 12), {
      pos: [0, y, zCurve],
    });
    const spinous = transformGeom(new THREE.BoxGeometry(0.008, 0.012, 0.024), {
      pos: [0, y - 0.003, zCurve - radius - 0.008],
      rot: [-0.3, 0, 0],
    });
    vertebrae.push(disc, spinous);
  }
  const spine = mergeGeoms(vertebrae);

  // Ribcage (10 curved pairs) + Sternum
  const ribs = [];
  for (let r = 0; r < 10; r++) {
    const t = r / 9;
    const y = 1.16 + t * 0.27;
    const w = 0.135 * Math.sin(0.35 + t * 2.1);
    const d = 0.095 * Math.sin(0.4 + t * 2.0);
    for (const side of [-1, 1]) {
      const rib = tubeFromPts([
        [side * 0.018, y + 0.015, -0.055],
        [side * w * 0.85, y + 0.005, -0.02],
        [side * w, y - 0.01, 0.035],
        [side * (r < 7 ? 0.022 : 0.065), y - 0.025, d],
      ], 0.0075, 16, 7);
      ribs.push(rib);
    }
  }
  const sternum = transformGeom(new THREE.CylinderGeometry(0.018, 0.012, 0.19, 10), {
    pos: [0, 1.31, 0.095],
    scale: [1, 1, 0.45],
  });
  const ribcage = mergeGeoms([...ribs, sternum]);

  // Clavicles & Scapulae
  const clavicles = mergeGeoms([
    tubeFromPts([[0.015, 1.43, 0.08], [0.09, 1.445, 0.06], [0.165, 1.435, 0.015]], 0.009, 12, 7),
    tubeFromPts([[-0.015, 1.43, 0.08], [-0.09, 1.445, 0.06], [-0.165, 1.435, 0.015]], 0.009, 12, 7),
    transformGeom(new THREE.ConeGeometry(0.055, 0.11, 6), { pos: [0.11, 1.37, -0.075], rot: [Math.PI, 0, -0.2], scale: [1, 1, 0.25] }),
    transformGeom(new THREE.ConeGeometry(0.055, 0.11, 6), { pos: [-0.11, 1.37, -0.075], rot: [Math.PI, 0, 0.2], scale: [1, 1, 0.25] }),
  ]);

  // Pelvis
  const pelvis = mergeGeoms([
    transformGeom(new THREE.TorusGeometry(0.075, 0.022, 10, 18, Math.PI * 1.25), { pos: [0.065, 0.91, 0.01], rot: [0.3, 0.5, -0.4] }),
    transformGeom(new THREE.TorusGeometry(0.075, 0.022, 10, 18, Math.PI * 1.25), { pos: [-0.065, 0.91, 0.01], rot: [0.3, -0.5, 0.4 + Math.PI * 0.75] }),
    transformGeom(new THREE.CylinderGeometry(0.04, 0.018, 0.09, 10), { pos: [0, 0.90, -0.05], scale: [1.3, 1, 0.5] }),
  ]);

  // Arms (Humerus + Forearm + Hand)
  const makeLongBone = (p1, p2, rMid, rEnd) => {
    const dir = new THREE.Vector3(...p2).sub(new THREE.Vector3(...p1));
    const len = dir.length();
    const mid = new THREE.Vector3(...p1).addScaledVector(dir, 0.5);
    const cyl = new THREE.CylinderGeometry(rMid, rMid * 0.95, len, 10);
    const knob1 = transformGeom(new THREE.SphereGeometry(rEnd, 10, 8), { pos: [0, len / 2, 0] });
    const knob2 = transformGeom(new THREE.SphereGeometry(rEnd, 10, 8), { pos: [0, -len / 2, 0] });
    const combined = mergeGeoms([cyl, knob1, knob2]);
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
    const m = new THREE.Matrix4().compose(mid, q, new THREE.Vector3(1, 1, 1));
    combined.applyMatrix4(m);
    return combined;
  };

  const humerusL = makeLongBone([0.18, 1.41, 0], [0.22, 1.13, -0.01], 0.014, 0.022);
  const humerusR = makeLongBone([-0.18, 1.41, 0], [-0.22, 1.13, -0.01], 0.014, 0.022);
  const forearmL = mergeGeoms([
    makeLongBone([0.225, 1.12, -0.005], [0.25, 0.87, 0.015], 0.01, 0.015),
    makeLongBone([0.212, 1.12, -0.015], [0.238, 0.87, 0.005], 0.009, 0.014),
    transformGeom(new THREE.BoxGeometry(0.036, 0.08, 0.016), { pos: [0.248, 0.81, 0.015], rot: [0, 0, -0.1] }),
  ]);
  const forearmR = mergeGeoms([
    makeLongBone([-0.225, 1.12, -0.005], [-0.25, 0.87, 0.015], 0.01, 0.015),
    makeLongBone([-0.212, 1.12, -0.015], [-0.238, 0.87, 0.005], 0.009, 0.014),
    transformGeom(new THREE.BoxGeometry(0.036, 0.08, 0.016), { pos: [-0.248, 0.81, 0.015], rot: [0, 0, 0.1] }),
  ]);

  // Femurs + Patella + Tibia/Fibula + Feet
  const femurL = makeLongBone([0.10, 0.86, 0.01], [0.095, 0.48, 0.015], 0.019, 0.03);
  const femurR = makeLongBone([-0.10, 0.86, 0.01], [-0.095, 0.48, 0.015], 0.019, 0.03);

  const lowerLegL = mergeGeoms([
    transformGeom(new THREE.SphereGeometry(0.018, 10, 8), { pos: [0.095, 0.48, 0.045], scale: [1, 1.1, 0.55] }), // Patella
    makeLongBone([0.092, 0.46, 0.012], [0.088, 0.09, 0.005], 0.016, 0.024), // Tibia
    makeLongBone([0.114, 0.45, -0.005], [0.106, 0.09, -0.005], 0.009, 0.014), // Fibula
    transformGeom(new THREE.BoxGeometry(0.055, 0.032, 0.14), { pos: [0.092, 0.03, 0.04] }), // Foot tarsals/metatarsals
  ]);
  const lowerLegR = mergeGeoms([
    transformGeom(new THREE.SphereGeometry(0.018, 10, 8), { pos: [-0.095, 0.48, 0.045], scale: [1, 1.1, 0.55] }),
    makeLongBone([-0.092, 0.46, 0.012], [-0.088, 0.09, 0.005], 0.016, 0.024),
    makeLongBone([-0.114, 0.45, -0.005], [-0.106, 0.09, -0.005], 0.009, 0.014),
    transformGeom(new THREE.BoxGeometry(0.055, 0.032, 0.14), { pos: [-0.092, 0.03, 0.04] }),
  ]);

  return [
    { name: 'skeleton_cranium', geometry: cranium, color: boneColor, roughness: 0.45 },
    { name: 'skeleton_mandible', geometry: mandible, color: boneColor, roughness: 0.45 },
    { name: 'skeleton_spine', geometry: spine, color: boneColor, roughness: 0.48 },
    { name: 'skeleton_ribcage', geometry: ribcage, color: boneColor, roughness: 0.46 },
    { name: 'skeleton_clavicle_left', geometry: clavicles, color: boneColor, roughness: 0.46 },
    { name: 'skeleton_pelvis', geometry: pelvis, color: boneColor, roughness: 0.48 },
    { name: 'skeleton_humerus_left', geometry: humerusL, color: boneColor, roughness: 0.46 },
    { name: 'skeleton_humerus_right', geometry: humerusR, color: boneColor, roughness: 0.46 },
    { name: 'skeleton_forearm_left', geometry: forearmL, color: boneColor, roughness: 0.46 },
    { name: 'skeleton_forearm_right', geometry: forearmR, color: boneColor, roughness: 0.46 },
    { name: 'skeleton_femur_left', geometry: femurL, color: boneColor, roughness: 0.45 },
    { name: 'skeleton_femur_right', geometry: femurR, color: boneColor, roughness: 0.45 },
    { name: 'skeleton_tibia_left', geometry: lowerLegL, color: boneColor, roughness: 0.46 },
    { name: 'skeleton_tibia_right', geometry: lowerLegR, color: boneColor, roughness: 0.46 },
  ];
}

function buildMuscleParts() {
  const muscleRed = [0.76, 0.19, 0.24, 1];
  const muscleDeep = [0.66, 0.15, 0.2, 1];

  const pectorals = mergeGeoms([
    transformGeom(new THREE.SphereGeometry(0.08, 16, 12), { pos: [0.068, 1.34, 0.065], scale: [1.1, 0.85, 0.55] }),
    transformGeom(new THREE.SphereGeometry(0.08, 16, 12), { pos: [-0.068, 1.34, 0.065], scale: [1.1, 0.85, 0.55] }),
  ]);

  const abs = [];
  for (let row = 0; row < 3; row++) {
    for (const s of [-1, 1]) {
      abs.push(transformGeom(new THREE.SphereGeometry(0.036, 12, 10), {
        pos: [s * 0.034, 1.2 - row * 0.065, 0.085],
        scale: [0.95, 1.1, 0.5],
      }));
    }
  }
  const abdominals = mergeGeoms(abs);

  const bicepsL = mergeGeoms([
    transformGeom(new THREE.SphereGeometry(0.044, 14, 12), { pos: [0.195, 1.42, 0.0], scale: [1.1, 1.2, 1.0] }), // Deltoid
    transformGeom(new THREE.SphereGeometry(0.034, 14, 12), { pos: [0.205, 1.26, 0.015], scale: [0.9, 2.2, 0.9] }), // Biceps
  ]);
  const bicepsR = mergeGeoms([
    transformGeom(new THREE.SphereGeometry(0.044, 14, 12), { pos: [-0.195, 1.42, 0.0], scale: [1.1, 1.2, 1.0] }),
    transformGeom(new THREE.SphereGeometry(0.034, 14, 12), { pos: [-0.205, 1.26, 0.015], scale: [0.9, 2.2, 0.9] }),
  ]);

  const quadsL = transformGeom(new THREE.SphereGeometry(0.062, 16, 12), { pos: [0.10, 0.68, 0.025], scale: [0.95, 2.7, 0.95] });
  const quadsR = transformGeom(new THREE.SphereGeometry(0.062, 16, 12), { pos: [-0.10, 0.68, 0.025], scale: [0.95, 2.7, 0.95] });
  const calves = mergeGeoms([
    transformGeom(new THREE.SphereGeometry(0.042, 14, 12), { pos: [0.095, 0.31, -0.022], scale: [0.9, 2.4, 0.95] }),
    transformGeom(new THREE.SphereGeometry(0.042, 14, 12), { pos: [-0.095, 0.31, -0.022], scale: [0.9, 2.4, 0.95] }),
  ]);
  const glutes = mergeGeoms([
    transformGeom(new THREE.SphereGeometry(0.072, 14, 12), { pos: [0.065, 0.90, -0.06], scale: [1.0, 1.15, 0.78] }),
    transformGeom(new THREE.SphereGeometry(0.072, 14, 12), { pos: [-0.065, 0.90, -0.06], scale: [1.0, 1.15, 0.78] }),
  ]);

  return [
    { name: 'muscle_pectorals', geometry: pectorals, color: muscleRed, roughness: 0.42 },
    { name: 'muscle_abdominals', geometry: abdominals, color: muscleDeep, roughness: 0.45 },
    { name: 'muscle_biceps_left', geometry: bicepsL, color: muscleRed, roughness: 0.42 },
    { name: 'muscle_biceps_right', geometry: bicepsR, color: muscleRed, roughness: 0.42 },
    { name: 'muscle_quads_left', geometry: quadsL, color: muscleRed, roughness: 0.44 },
    { name: 'muscle_quads_right', geometry: quadsR, color: muscleRed, roughness: 0.44 },
    { name: 'muscle_calves_left', geometry: calves, color: muscleDeep, roughness: 0.44 },
    { name: 'muscle_glutes', geometry: glutes, color: muscleDeep, roughness: 0.45 },
  ];
}

function buildBrainMeshParts({ centered = false } = {}) {
  const offset = centered ? [0, 0, 0] : [0, 1.70, -0.005];
  const scale = centered ? 14.5 : 1.0;

  const gyriSculpt = (g, freq = 26, amp = 0.0038) =>
    sculptOrganic(g, (x, y, z) => {
      const wave = Math.sin(x * freq + y * 19) * Math.cos(z * freq - x * 17) * amp;
      return [(x + x * wave * 4) * scale, (y + y * wave * 4) * scale, (z + z * wave * 4) * scale];
    });

  const frontal = transformGeom(
    gyriSculpt(mergeGeoms([
      transformGeom(new THREE.SphereGeometry(0.048, 22, 18), { pos: [0.028, 0.015, 0.025], scale: [0.78, 0.95, 1.1] }),
      transformGeom(new THREE.SphereGeometry(0.048, 22, 18), { pos: [-0.028, 0.015, 0.025], scale: [0.78, 0.95, 1.1] }),
    ])),
    { pos: offset }
  );

  const parietal = transformGeom(
    gyriSculpt(mergeGeoms([
      transformGeom(new THREE.SphereGeometry(0.046, 20, 16), { pos: [0.028, 0.032, -0.022], scale: [0.8, 0.85, 0.95] }),
      transformGeom(new THREE.SphereGeometry(0.046, 20, 16), { pos: [-0.028, 0.032, -0.022], scale: [0.8, 0.85, 0.95] }),
    ])),
    { pos: offset }
  );

  const temporal = transformGeom(
    gyriSculpt(mergeGeoms([
      transformGeom(new THREE.SphereGeometry(0.032, 18, 14), { pos: [0.048, -0.012, -0.005], scale: [0.65, 0.72, 1.35] }),
      transformGeom(new THREE.SphereGeometry(0.032, 18, 14), { pos: [-0.048, -0.012, -0.005], scale: [0.65, 0.72, 1.35] }),
    ])),
    { pos: offset }
  );

  const occipital = transformGeom(
    gyriSculpt(mergeGeoms([
      transformGeom(new THREE.SphereGeometry(0.036, 18, 14), { pos: [0.022, 0.002, -0.056], scale: [0.75, 0.82, 0.9] }),
      transformGeom(new THREE.SphereGeometry(0.036, 18, 14), { pos: [-0.022, 0.002, -0.056], scale: [0.75, 0.82, 0.9] }),
    ])),
    { pos: offset }
  );

  const cerebellum = transformGeom(
    sculptOrganic(
      mergeGeoms([
        transformGeom(new THREE.SphereGeometry(0.026, 18, 14), { pos: [0.022, -0.036, -0.046], scale: [0.95, 0.75, 0.85] }),
        transformGeom(new THREE.SphereGeometry(0.026, 18, 14), { pos: [-0.022, -0.036, -0.046], scale: [0.95, 0.75, 0.85] }),
      ]),
      (x, y, z) => {
        const folia = Math.sin(y * 190) * 0.0018;
        return [x * scale, (y + folia) * scale, (z + folia) * scale];
      }
    ),
    { pos: offset }
  );

  const brainstem = transformGeom(
    transformGeom(new THREE.CylinderGeometry(0.013, 0.01, 0.068, 14), {
      pos: [0, -0.055 * scale, -0.02 * scale],
      rot: [0.22, 0, 0],
      scale: [scale, scale, scale],
    }),
    { pos: offset }
  );

  if (!centered) {
    return [
      {
        name: 'organ_brain',
        geometry: mergeGeoms([frontal, parietal, temporal, occipital, cerebellum, brainstem]),
        color: [0.92, 0.68, 0.74, 1],
        roughness: 0.45,
      },
    ];
  }

  return [
    { name: 'brain_frontal_lobe', geometry: frontal, color: [0.55, 0.45, 0.96, 1], roughness: 0.42 },
    { name: 'brain_parietal_lobe', geometry: parietal, color: [0.18, 0.82, 0.94, 1], roughness: 0.42 },
    { name: 'brain_temporal_lobe', geometry: temporal, color: [0.22, 0.78, 0.65, 1], roughness: 0.42 },
    { name: 'brain_occipital_lobe', geometry: occipital, color: [0.95, 0.45, 0.68, 1], roughness: 0.42 },
    { name: 'brain_cerebellum', geometry: cerebellum, color: [0.94, 0.72, 0.42, 1], roughness: 0.48 },
    { name: 'brain_brainstem', geometry: brainstem, color: [0.85, 0.86, 0.92, 1], roughness: 0.5 },
  ];
}

function buildHeartParts({ centered = false } = {}) {
  const offset = centered ? [0, 0, 0] : [0.025, 1.29, 0.04];
  const s = centered ? 18.0 : 1.0;

  const lv = transformGeom(
    sculptOrganic(new THREE.SphereGeometry(0.036, 20, 18), (x, y, z) => {
      const taper = y < 0 ? 1 + y * 6 : 1;
      return [x * 0.9 * Math.max(0.45, taper) * s, y * 1.35 * s, z * 0.9 * s];
    }),
    { pos: [offset[0] + 0.015 * s, offset[1] - 0.01 * s, offset[2]], rot: [0.15, 0, 0.35] }
  );

  const rv = transformGeom(
    sculptOrganic(new THREE.SphereGeometry(0.03, 18, 16), (x, y, z) => [x * 0.95 * s, y * 1.25 * s, z * 0.85 * s]),
    { pos: [offset[0] - 0.015 * s, offset[1] - 0.005 * s, offset[2] + 0.012 * s], rot: [0.1, 0, 0.25] }
  );

  const aorta = transformGeom(
    tubeFromPts([
      [0.005 * s, 0.025 * s, 0.002 * s],
      [0.0 * s, 0.062 * s, 0.005 * s],
      [0.022 * s, 0.068 * s, -0.015 * s],
      [0.018 * s, 0.01 * s, -0.035 * s],
    ], 0.011 * s, 20, 10),
    { pos: offset }
  );

  const pulmonary = transformGeom(
    tubeFromPts([
      [-0.012 * s, 0.02 * s, 0.012 * s],
      [-0.005 * s, 0.05 * s, 0.008 * s],
      [-0.038 * s, 0.052 * s, -0.005 * s],
    ], 0.009 * s, 16, 10),
    { pos: offset }
  );

  const svc = transformGeom(
    tubeFromPts([
      [-0.024 * s, 0.01 * s, -0.005 * s],
      [-0.026 * s, 0.07 * s, -0.008 * s],
    ], 0.009 * s, 10, 8),
    { pos: offset }
  );

  if (!centered) {
    return [
      {
        name: 'organ_heart',
        geometry: mergeGeoms([lv, rv, aorta, pulmonary, svc]),
        color: [0.85, 0.16, 0.22, 1],
        roughness: 0.35,
      },
    ];
  }

  return [
    { name: 'heart_left_ventricle', geometry: lv, color: [0.86, 0.16, 0.24, 1], roughness: 0.35 },
    { name: 'heart_right_ventricle', geometry: rv, color: [0.22, 0.45, 0.88, 1], roughness: 0.38 },
    { name: 'heart_aorta', geometry: aorta, color: [0.92, 0.22, 0.28, 1], roughness: 0.34 },
    { name: 'heart_pulmonary', geometry: pulmonary, color: [0.25, 0.52, 0.92, 1], roughness: 0.38 },
    { name: 'heart_vena_cava', geometry: svc, color: [0.18, 0.4, 0.84, 1], roughness: 0.4 },
  ];
}

function buildRespiratoryParts({ centered = false } = {}) {
  const offset = centered ? [0, -1.31, 0] : [0, 0, 0];
  const s = centered ? 6.0 : 1.0;

  const trachea = transformGeom(
    mergeGeoms([
      transformGeom(new THREE.CylinderGeometry(0.012, 0.012, 0.14, 12), { pos: [0, 1.45, 0.015] }),
      tubeFromPts([[0, 1.38, 0.015], [0.048, 1.34, 0.01]], 0.009, 10, 8),
      tubeFromPts([[0, 1.38, 0.015], [-0.048, 1.34, 0.01]], 0.009, 10, 8),
    ]),
    { pos: offset, scale: [s, s, s] }
  );

  const lungShape = (side) =>
    transformGeom(
      sculptOrganic(new THREE.SphereGeometry(0.072, 20, 16), (x, y, z) => {
        const bottomFlat = y < -0.03 ? -0.03 + (y + 0.03) * 0.3 : y;
        return [x * 0.78, bottomFlat * 1.45, z * 0.92];
      }),
      { pos: [side * 0.082, 1.30, 0.01] }
    );

  const lungs = transformGeom(mergeGeoms([lungShape(1), lungShape(-1)]), {
    pos: offset,
    scale: [s, s, s],
  });

  const diaphragm = transformGeom(
    transformGeom(new THREE.SphereGeometry(0.135, 22, 12, 0, Math.PI * 2, 0, Math.PI * 0.42), {
      pos: [0, 1.15, 0.01],
      scale: [1.05, 0.42, 0.72],
    }),
    { pos: offset, scale: [s, s, s] }
  );

  return [
    { name: 'organ_trachea', geometry: trachea, color: [0.65, 0.85, 0.96, 1], roughness: 0.42 },
    { name: 'organ_lungs', geometry: lungs, color: [0.94, 0.56, 0.62, 1], roughness: 0.48 },
    { name: 'organ_diaphragm', geometry: diaphragm, color: [0.78, 0.28, 0.34, 1], roughness: 0.44 },
  ];
}

function buildDigestiveParts({ centered = false } = {}) {
  const offset = centered ? [0, -1.06, 0] : [0, 0, 0];
  const s = centered ? 5.8 : 1.0;

  const stomach = transformGeom(
    tubeFromPts([
      [0.01, 1.21, 0.01],
      [0.02, 1.16, 0.03],
      [0.068, 1.12, 0.05],
      [0.055, 1.08, 0.055],
      [0.01, 1.085, 0.04],
    ], 0.028, 22, 12),
    { pos: offset, scale: [s, s, s] }
  );

  const liver = transformGeom(
    sculptOrganic(new THREE.SphereGeometry(0.068, 18, 14), (x, y, z) => {
      const wedge = x > 0 ? 0.65 : 1.15;
      return [x * 1.1 * wedge, y * 0.65, z * 0.82];
    }),
    { pos: [offset[0] - 0.045 * s, offset[1] + 1.155 * s, offset[2] + 0.035 * s], rot: [0, 0, 0.18], scale: [s, s, s] }
  );

  // Coiled small intestine
  const coilPts = [];
  for (let i = 0; i <= 40; i++) {
    const t = i / 40;
    const x = Math.sin(t * Math.PI * 7) * 0.055;
    const y = 1.03 - t * 0.12;
    const z = 0.045 + Math.cos(t * Math.PI * 5) * 0.018;
    coilPts.push([x, y, z]);
  }
  const smallInt = transformGeom(tubeFromPts(coilPts, 0.013, 60, 8), { pos: offset, scale: [s, s, s] });

  const largeInt = transformGeom(
    tubeFromPts([
      [-0.075, 0.92, 0.035],
      [-0.082, 1.04, 0.04],
      [0.0, 1.055, 0.05],
      [0.082, 1.04, 0.04],
      [0.075, 0.90, 0.025],
      [0.0, 0.86, 0.0],
    ], 0.02, 32, 10),
    { pos: offset, scale: [s, s, s] }
  );

  return [
    { name: 'organ_stomach', geometry: stomach, color: [0.92, 0.56, 0.42, 1], roughness: 0.42 },
    { name: 'organ_liver', geometry: liver, color: [0.56, 0.18, 0.16, 1], roughness: 0.36 },
    { name: 'organ_small_intestine', geometry: smallInt, color: [0.95, 0.68, 0.58, 1], roughness: 0.46 },
    { name: 'organ_large_intestine', geometry: largeInt, color: [0.84, 0.48, 0.42, 1], roughness: 0.46 },
  ];
}

function buildUrinaryParts({ centered = false } = {}) {
  const offset = centered ? [0, -1.0, 0] : [0, 0, 0];
  const s = centered ? 6.5 : 1.0;

  const bean = (xPos, yPos) =>
    transformGeom(
      sculptOrganic(new THREE.SphereGeometry(0.026, 16, 14), (x, y, z) => {
        const indent = x * Math.sign(xPos) < 0 ? 0.65 : 1.0;
        return [x * 0.8 * indent, y * 1.35, z * 0.62];
      }),
      { pos: [xPos, yPos, -0.015] }
    );

  const kidneys = transformGeom(mergeGeoms([bean(0.068, 1.09), bean(-0.068, 1.075)]), {
    pos: offset,
    scale: [s, s, s],
  });

  const ureters = transformGeom(
    mergeGeoms([
      tubeFromPts([[0.055, 1.08, -0.012], [0.042, 0.97, 0.01], [0.022, 0.87, 0.04]], 0.0045, 16, 6),
      tubeFromPts([[-0.055, 1.065, -0.012], [-0.042, 0.97, 0.01], [-0.022, 0.87, 0.04]], 0.0045, 16, 6),
    ]),
    { pos: offset, scale: [s, s, s] }
  );

  const bladder = transformGeom(
    transformGeom(new THREE.SphereGeometry(0.032, 16, 14), { pos: [0, 0.86, 0.045], scale: [1.0, 0.9, 0.85] }),
    { pos: offset, scale: [s, s, s] }
  );

  return [
    { name: 'organ_kidneys', geometry: kidneys, color: [0.68, 0.24, 0.28, 1], roughness: 0.38 },
    { name: 'organ_ureters', geometry: ureters, color: [0.95, 0.82, 0.38, 1], roughness: 0.42 },
    { name: 'organ_bladder', geometry: bladder, color: [0.92, 0.68, 0.38, 1], roughness: 0.42 },
  ];
}

function buildCirculatoryNetworkParts() {
  const aorta = mergeGeoms([
    tubeFromPts([[0.015, 1.31, 0.03], [0, 1.36, 0.01], [0, 1.24, -0.01], [0, 0.94, 0]], 0.011, 24, 8),
    tubeFromPts([[0.005, 1.36, 0.01], [0.018, 1.54, 0]], 0.005, 12, 6),
    tubeFromPts([[-0.005, 1.36, 0.01], [-0.018, 1.54, 0]], 0.005, 12, 6),
    tubeFromPts([[0, 1.35, 0.01], [0.16, 1.38, 0], [0.22, 0.92, 0.01]], 0.005, 18, 6),
    tubeFromPts([[0, 1.35, 0.01], [-0.16, 1.38, 0], [-0.22, 0.92, 0.01]], 0.005, 18, 6),
    tubeFromPts([[0, 0.94, 0], [0.085, 0.84, 0.01], [0.088, 0.14, 0.01]], 0.006, 20, 6),
    tubeFromPts([[0, 0.94, 0], [-0.085, 0.84, 0.01], [-0.088, 0.14, 0.01]], 0.006, 20, 6),
  ]);

  const venaCava = mergeGeoms([
    tubeFromPts([[-0.018, 1.32, 0.02], [-0.02, 1.54, 0.005]], 0.006, 12, 6),
    tubeFromPts([[-0.018, 1.28, 0.02], [-0.015, 0.94, -0.005]], 0.01, 18, 8),
    tubeFromPts([[-0.015, 0.94, -0.005], [0.10, 0.82, 0], [0.10, 0.15, 0]], 0.0055, 18, 6),
    tubeFromPts([[-0.015, 0.94, -0.005], [-0.10, 0.82, 0], [-0.10, 0.15, 0]], 0.0055, 18, 6),
  ]);

  return [
    { name: 'vessel_aorta', geometry: aorta, color: [0.92, 0.2, 0.24, 1], roughness: 0.35 },
    { name: 'vessel_vena_cava', geometry: venaCava, color: [0.2, 0.5, 0.95, 1], roughness: 0.38 },
  ];
}

function buildNervousNetworkParts() {
  const spinal = tubeFromPts([[0, 1.63, -0.03], [0, 1.35, -0.045], [0, 1.0, -0.04]], 0.0085, 24, 8);
  const nerves = mergeGeoms([
    tubeFromPts([[0, 1.42, -0.04], [0.17, 1.38, -0.01], [0.23, 0.88, 0.01]], 0.004, 18, 6),
    tubeFromPts([[0, 1.42, -0.04], [-0.17, 1.38, -0.01], [-0.23, 0.88, 0.01]], 0.004, 18, 6),
    tubeFromPts([[0, 1.0, -0.04], [0.095, 0.85, -0.02], [0.095, 0.14, -0.01]], 0.005, 20, 6), // Sciatic L
    tubeFromPts([[0, 1.0, -0.04], [-0.095, 0.85, -0.02], [-0.095, 0.14, -0.01]], 0.005, 20, 6), // Sciatic R
  ]);

  return [
    { name: 'nervous_spinal_cord', geometry: spinal, color: [0.05, 0.92, 0.98, 1], roughness: 0.3, emissive: [0.02, 0.35, 0.45] },
    { name: 'nervous_sciatic_left', geometry: nerves, color: [0.25, 0.95, 0.88, 1], roughness: 0.32, emissive: [0.02, 0.25, 0.32] },
  ];
}

function buildEndocrineLymphReproParts() {
  const endocrine = mergeGeoms([
    transformGeom(new THREE.SphereGeometry(0.01, 10, 8), { pos: [0, 1.66, 0.02] }), // Pituitary
    transformGeom(new THREE.SphereGeometry(0.018, 12, 10), { pos: [0, 1.49, 0.03], scale: [1.4, 0.8, 0.55] }), // Thyroid
    transformGeom(new THREE.ConeGeometry(0.015, 0.022, 8), { pos: [0.068, 1.135, -0.015] }), // Adrenal L
    transformGeom(new THREE.ConeGeometry(0.015, 0.022, 8), { pos: [-0.068, 1.12, -0.015] }), // Adrenal R
  ]);

  const lymphatic = mergeGeoms([
    transformGeom(new THREE.SphereGeometry(0.028, 14, 12), { pos: [0.095, 1.14, -0.01], scale: [0.7, 1.2, 0.65] }), // Spleen
    transformGeom(new THREE.SphereGeometry(0.022, 12, 10), { pos: [0, 1.36, 0.045], scale: [1.1, 0.9, 0.5] }), // Thymus
    transformGeom(new THREE.SphereGeometry(0.01, 8, 8), { pos: [0.045, 1.47, 0.02] }),
    transformGeom(new THREE.SphereGeometry(0.01, 8, 8), { pos: [-0.045, 1.47, 0.02] }),
    transformGeom(new THREE.SphereGeometry(0.011, 8, 8), { pos: [0.12, 1.36, 0.02] }),
    transformGeom(new THREE.SphereGeometry(0.011, 8, 8), { pos: [-0.12, 1.36, 0.02] }),
  ]);

  const repro = transformGeom(new THREE.SphereGeometry(0.024, 14, 12), {
    pos: [0, 0.83, 0.025],
    scale: [1.3, 0.9, 0.8],
  });

  return [
    { name: 'endocrine_thyroid', geometry: endocrine, color: [0.12, 0.82, 0.72, 1], roughness: 0.35 },
    { name: 'lymph_spleen', geometry: lymphatic, color: [0.15, 0.88, 0.52, 1], roughness: 0.38 },
    { name: 'repro_pelvic_region', geometry: repro, color: [0.92, 0.42, 0.68, 1], roughness: 0.42 },
  ];
}

function buildNeuronDetailed() {
  const soma = sculptOrganic(new THREE.SphereGeometry(0.36, 24, 18), (x, y, z) => [x * 1.15, y * 0.95, z * 0.95]);
  const dendrites = mergeGeoms([
    tubeFromPts([[-0.3, 0.1, 0], [-0.75, 0.42, 0.15], [-1.05, 0.68, 0.25]], 0.035, 12, 8),
    tubeFromPts([[-0.28, -0.15, 0.1], [-0.72, -0.45, 0.2], [-1.02, -0.62, 0.32]], 0.032, 12, 8),
    tubeFromPts([[-0.25, 0.05, -0.2], [-0.68, 0.25, -0.45], [-0.95, 0.35, -0.62]], 0.032, 12, 8),
    tubeFromPts([[0.0, 0.3, 0.1], [-0.25, 0.75, 0.2], [-0.42, 1.02, 0.28]], 0.03, 12, 8),
    tubeFromPts([[0.0, -0.3, -0.05], [-0.28, -0.72, -0.15], [-0.48, -0.98, -0.25]], 0.03, 12, 8),
  ]);
  const axon = tubeFromPts([[0.32, 0, 0], [1.2, 0.05, 0], [2.2, -0.05, 0], [2.9, 0.0, 0]], 0.045, 28, 10);
  const myelin = mergeGeoms([
    transformGeom(new THREE.CapsuleGeometry(0.11, 0.38, 8, 14), { pos: [0.85, 0.02, 0], rot: [0, 0, Math.PI / 2] }),
    transformGeom(new THREE.CapsuleGeometry(0.11, 0.38, 8, 14), { pos: [1.55, 0.01, 0], rot: [0, 0, Math.PI / 2] }),
    transformGeom(new THREE.CapsuleGeometry(0.11, 0.38, 8, 14), { pos: [2.25, -0.03, 0], rot: [0, 0, Math.PI / 2] }),
  ]);
  const synapse = mergeGeoms([
    tubeFromPts([[2.85, 0, 0], [3.2, 0.26, 0.12]], 0.032, 10, 8),
    tubeFromPts([[2.85, 0, 0], [3.22, -0.22, -0.12]], 0.032, 10, 8),
    transformGeom(new THREE.SphereGeometry(0.11, 14, 12), { pos: [3.24, 0.28, 0.13] }),
    transformGeom(new THREE.SphereGeometry(0.11, 14, 12), { pos: [3.26, -0.24, -0.13] }),
  ]);

  return [
    { name: 'neuron_soma', geometry: transformGeom(soma, { pos: [-0.9, 0, 0] }), color: [0.12, 0.85, 0.98, 1], roughness: 0.35 },
    { name: 'neuron_dendrites', geometry: transformGeom(dendrites, { pos: [-0.9, 0, 0] }), color: [0.35, 0.92, 1.0, 1], roughness: 0.35 },
    { name: 'neuron_axon', geometry: transformGeom(axon, { pos: [-0.9, 0, 0] }), color: [0.05, 0.72, 0.95, 1], roughness: 0.3 },
    { name: 'neuron_myelin', geometry: transformGeom(myelin, { pos: [-0.9, 0, 0] }), color: [0.85, 0.92, 0.98, 0.88], roughness: 0.4 },
    { name: 'neuron_synapse', geometry: transformGeom(synapse, { pos: [-0.9, 0, 0] }), color: [0.65, 0.45, 0.98, 1], roughness: 0.32 },
  ];
}

function buildCellEukaryotic() {
  const membrane = new THREE.SphereGeometry(1.45, 32, 24, 0, Math.PI * 1.42, 0, Math.PI);
  const nucleus = new THREE.SphereGeometry(0.45, 24, 18);
  const mito = mergeGeoms([
    transformGeom(new THREE.CapsuleGeometry(0.12, 0.28, 8, 12), { pos: [0.75, 0.25, 0.25], rot: [0.5, 0.3, 1.1] }),
    transformGeom(new THREE.CapsuleGeometry(0.12, 0.28, 8, 12), { pos: [-0.68, -0.32, 0.35], rot: [0.2, 0.7, 0.6] }),
  ]);
  const golgi = mergeGeoms([
    transformGeom(new THREE.TorusGeometry(0.24, 0.04, 8, 18, Math.PI * 0.7), { pos: [0.35, -0.58, 0.3], rot: [0.3, 0.2, 0.5] }),
    transformGeom(new THREE.TorusGeometry(0.18, 0.036, 8, 16, Math.PI * 0.75), { pos: [0.38, -0.49, 0.34], rot: [0.3, 0.2, 0.5] }),
  ]);
  const er = mergeGeoms([
    transformGeom(new THREE.TorusGeometry(0.58, 0.045, 8, 22, Math.PI * 0.9), { pos: [0, 0.08, 0.1], rot: [1.1, 0.3, 0] }),
    transformGeom(new THREE.TorusGeometry(0.66, 0.04, 8, 22, Math.PI * 0.85), { pos: [0, -0.06, 0.15], rot: [1.2, -0.2, 0.4] }),
  ]);

  return [
    { name: 'cell_membrane', geometry: membrane, color: [0.1, 0.75, 0.85, 0.35], roughness: 0.25, doubleSided: true },
    { name: 'cell_nucleus', geometry: nucleus, color: [0.58, 0.34, 0.96, 1], roughness: 0.35 },
    { name: 'cell_mitochondria', geometry: mito, color: [0.96, 0.42, 0.24, 1], roughness: 0.38 },
    { name: 'cell_golgi', geometry: golgi, color: [0.95, 0.78, 0.22, 1], roughness: 0.4 },
    { name: 'cell_er', geometry: er, color: [0.18, 0.86, 0.72, 1], roughness: 0.4 },
  ];
}

function buildDnaHelix() {
  const strand1Pts = [];
  const strand2Pts = [];
  const rungs = [];
  const steps = 40;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const angle = t * Math.PI * 4.5;
    const y = (t - 0.5) * 3.2;
    const r = 0.52;
    const p1 = [Math.cos(angle) * r, y, Math.sin(angle) * r];
    const p2 = [Math.cos(angle + Math.PI) * r, y, Math.sin(angle + Math.PI) * r];
    strand1Pts.push(p1);
    strand2Pts.push(p2);
    if (i % 3 === 0) {
      rungs.push(tubeFromPts([p1, p2], 0.032, 6, 8));
    }
  }
  return [
    { name: 'dna_backbone_a', geometry: tubeFromPts(strand1Pts, 0.055, 64, 10), color: [0.05, 0.88, 0.98, 1], roughness: 0.3 },
    { name: 'dna_backbone_b', geometry: tubeFromPts(strand2Pts, 0.055, 64, 10), color: [0.58, 0.38, 0.96, 1], roughness: 0.3 },
    { name: 'dna_rungs', geometry: mergeGeoms(rungs), color: [0.18, 0.88, 0.68, 1], roughness: 0.38 },
  ];
}

function buildBloodVesselLab() {
  const outerWall = new THREE.CylinderGeometry(0.95, 0.95, 2.8, 28, 1, true, 0, Math.PI * 1.45);
  const innerWall = new THREE.CylinderGeometry(0.76, 0.76, 2.8, 28, 1, true, 0, Math.PI * 1.45);
  const rbcs = [];
  const positions = [
    [0.15, 0.6, 0.1], [-0.25, 0.1, -0.15], [0.22, -0.45, 0.05], [-0.1, -0.85, 0.2], [0.05, 0.95, -0.1],
  ];
  for (const [x, y, z] of positions) {
    const rbc = sculptOrganic(new THREE.SphereGeometry(0.16, 18, 14), (vx, vy, vz) => {
      const r2 = vx * vx + vz * vz;
      const pinch = 0.38 + r2 * 8.0;
      return [vx, vy * Math.min(0.75, pinch), vz];
    });
    rbcs.push(transformGeom(rbc, { pos: [x, y, z], rot: [0.6, 0.2, 0.4] }));
  }
  const wbc = transformGeom(
    sculptOrganic(new THREE.SphereGeometry(0.22, 18, 14), (x, y, z) => {
      const bump = 1 + 0.12 * Math.sin(x * 24) * Math.cos(y * 24);
      return [x * bump, y * bump, z * bump];
    }),
    { pos: [-0.22, 0.42, 0.18] }
  );

  return [
    { name: 'vessel_tunica_adventitia', geometry: transformGeom(outerWall, { rot: [0, 0, Math.PI / 2] }), color: [0.85, 0.28, 0.32, 0.75], roughness: 0.4, doubleSided: true },
    { name: 'vessel_tunica_intima', geometry: transformGeom(innerWall, { rot: [0, 0, Math.PI / 2] }), color: [0.95, 0.48, 0.52, 0.85], roughness: 0.35, doubleSided: true },
    { name: 'blood_rbc', geometry: mergeGeoms(rbcs), color: [0.86, 0.12, 0.18, 1], roughness: 0.32 },
    { name: 'blood_wbc', geometry: wbc, color: [0.88, 0.94, 1.0, 1], roughness: 0.45 },
  ];
}

function buildSkinCrossSection() {
  const epidermis = transformGeom(new THREE.BoxGeometry(2.2, 0.22, 1.6), { pos: [0, 0.65, 0] });
  const dermis = transformGeom(new THREE.BoxGeometry(2.2, 0.68, 1.6), { pos: [0, 0.2, 0] });
  const hypodermis = transformGeom(new THREE.BoxGeometry(2.2, 0.48, 1.6), { pos: [0, -0.38, 0] });
  const hair = tubeFromPts([[0.25, -0.15, 0.1], [0.22, 0.45, 0.12], [0.18, 1.15, 0.15]], 0.045, 16, 10);
  const sweatGland = tubeFromPts([[-0.45, -0.05, 0.2], [-0.42, 0.15, 0.22], [-0.46, 0.45, 0.2], [-0.44, 0.76, 0.2]], 0.032, 18, 8);

  return [
    { name: 'skin_epidermis', geometry: epidermis, color: [0.88, 0.68, 0.55, 1], roughness: 0.55 },
    { name: 'skin_dermis', geometry: dermis, color: [0.92, 0.48, 0.48, 0.92], roughness: 0.45 },
    { name: 'skin_hypodermis', geometry: hypodermis, color: [0.96, 0.82, 0.38, 0.95], roughness: 0.5 },
    { name: 'skin_hair_follicle', geometry: hair, color: [0.25, 0.2, 0.18, 1], roughness: 0.4 },
    { name: 'skin_sweat_gland', geometry: sweatGland, color: [0.22, 0.82, 0.95, 1], roughness: 0.35 },
  ];
}

// ---------- Generate All GLB Assets & Manifest ----------
const skeletonParts = buildSkeletonParts();
const muscleParts = buildMuscleParts();
const brainFullParts = buildBrainMeshParts({ centered: false });
const brainLabParts = buildBrainMeshParts({ centered: true });
const heartFullParts = buildHeartParts({ centered: false });
const heartLabParts = buildHeartParts({ centered: true });
const respFullParts = buildRespiratoryParts({ centered: false });
const respCenteredParts = buildRespiratoryParts({ centered: true });
const digFullParts = buildDigestiveParts({ centered: false });
const digCenteredParts = buildDigestiveParts({ centered: true });
const urinFullParts = buildUrinaryParts({ centered: false });
const urinCenteredParts = buildUrinaryParts({ centered: true });
const circParts = buildCirculatoryNetworkParts();
const nervParts = buildNervousNetworkParts();
const miscParts = buildEndocrineLymphReproParts();
const skinShell = [{ name: 'human_skin_shell', geometry: buildHumanSkinGeometry(), color: [0.35, 0.78, 0.95, 0.26], roughness: 0.28, doubleSided: true }];

const specs = [
  {
    id: 'human_master',
    title: 'Full 11-Layer Anatomical Human Body',
    category: 'human',
    relPath: 'human/human_master.glb',
    parts: [
      ...skinShell,
      ...skeletonParts,
      ...muscleParts,
      ...brainFullParts,
      ...heartFullParts,
      ...respFullParts,
      ...digFullParts,
      ...urinFullParts,
      ...circParts,
      ...nervParts,
      ...miscParts,
    ],
    defaultScale: 1.0,
    defaultPosition: [0, -0.95, 0],
    sourceRecommendation: 'Z-Anatomy (CC-BY-SA) or BodyParts3D (CC-BY-SA) exported as multi-mesh GLB with matching node names',
  },
  {
    id: 'skeleton_full',
    title: 'Complete Human Skeleton',
    category: 'skeleton',
    relPath: 'skeleton/skeleton_full.glb',
    parts: skeletonParts,
    defaultScale: 1.05,
    defaultPosition: [0, -0.95, 0],
    sourceRecommendation: 'Z-Anatomy Skeletal Collection GLB',
  },
  {
    id: 'muscles_full',
    title: 'Human Muscular System',
    category: 'muscles',
    relPath: 'muscles/muscles_full.glb',
    parts: [...skeletonParts, ...muscleParts],
    defaultScale: 1.05,
    defaultPosition: [0, -0.95, 0],
    sourceRecommendation: 'Z-Anatomy Muscular Layer GLB',
  },
  {
    id: 'brain_detailed',
    title: '3D Cortical & Limbic Brain',
    category: 'brain',
    relPath: 'brain/brain_detailed.glb',
    parts: brainLabParts,
    defaultScale: 1.0,
    defaultPosition: [0, 0, 0],
    sourceRecommendation: 'NIH 3D Print Exchange / Brain Atlas GLB',
  },
  {
    id: 'heart_detailed',
    title: '4-Chambered Human Heart',
    category: 'heart',
    relPath: 'heart/heart_detailed.glb',
    parts: heartLabParts,
    defaultScale: 1.0,
    defaultPosition: [0, 0, 0],
    sourceRecommendation: 'NIH 3D Heart Model / Z-Anatomy Heart GLB',
  },
  {
    id: 'respiratory_full',
    title: 'Respiratory Airways & Lungs',
    category: 'organs',
    relPath: 'organs/respiratory_full.glb',
    parts: respCenteredParts,
    defaultScale: 1.0,
    defaultPosition: [0, 0, 0],
    sourceRecommendation: 'BodyParts3D Respiratory GLB',
  },
  {
    id: 'digestive_full',
    title: 'Digestive Tract & Accessory Organs',
    category: 'organs',
    relPath: 'organs/digestive_full.glb',
    parts: digCenteredParts,
    defaultScale: 1.0,
    defaultPosition: [0, 0, 0],
    sourceRecommendation: 'BodyParts3D Digestive GLB',
  },
  {
    id: 'urinary_full',
    title: 'Urinary Filtration System',
    category: 'organs',
    relPath: 'organs/urinary_full.glb',
    parts: urinCenteredParts,
    defaultScale: 1.0,
    defaultPosition: [0, 0, 0],
    sourceRecommendation: 'BodyParts3D Urinary GLB',
  },
  {
    id: 'skin_cross_section',
    title: '3D Skin Cross-Section',
    category: 'organs',
    relPath: 'organs/skin_cross_section.glb',
    parts: buildSkinCrossSection(),
    defaultScale: 1.0,
    defaultPosition: [0, 0, 0],
    sourceRecommendation: 'Open Educational Integumentary GLB',
  },
  {
    id: 'neuron_detailed',
    title: 'Multipolar Neuron & Synapse',
    category: 'nervous-system',
    relPath: 'nervous-system/neuron_detailed.glb',
    parts: buildNeuronDetailed(),
    defaultScale: 0.9,
    defaultPosition: [0, 0, 0],
    sourceRecommendation: 'Custom Blender Neuron GLB',
  },
  {
    id: 'blood_vessel_lab',
    title: 'Vascular Cutaway & Blood Cells',
    category: 'circulatory-system',
    relPath: 'circulatory-system/blood_vessel_lab.glb',
    parts: buildBloodVesselLab(),
    defaultScale: 0.95,
    defaultPosition: [0, 0, 0],
    sourceRecommendation: 'Custom Blender Vascular Histology GLB',
  },
  {
    id: 'cell_eukaryotic',
    title: 'Human Eukaryotic Cell & Organelles',
    category: 'cells',
    relPath: 'cells/cell_eukaryotic.glb',
    parts: buildCellEukaryotic(),
    defaultScale: 1.0,
    defaultPosition: [0, 0, 0],
    sourceRecommendation: 'NIH 3D Cellular Organelle GLB',
  },
  {
    id: 'dna_helix',
    title: 'DNA Double Helix',
    category: 'cells',
    relPath: 'cells/dna_helix.glb',
    parts: buildDnaHelix(),
    defaultScale: 0.95,
    defaultPosition: [0, 0, 0],
    sourceRecommendation: 'PDB / NIH 3D Molecular DNA GLB',
  },
];

const manifestAssets = {};

for (const spec of specs) {
  const fullOut = path.join(MODELS_DIR, spec.relPath);
  const bytes = writeGLB(fullOut, spec.parts);
  console.log(`Generated ${spec.relPath} (${(bytes / 1024).toFixed(1)} KB, ${spec.parts.length} meshes)`);
  manifestAssets[spec.id] = {
    id: spec.id,
    title: spec.title,
    category: spec.category,
    path: `/models/${spec.relPath}`,
    format: 'glb',
    assetStatus: 'sample-sculpted',
    license: 'HUMANVERSE Procedural Sample (CC0) — Replaceable with Production GLB',
    sourceRecommendation: spec.sourceRecommendation,
    meshParts: spec.parts.map((p) => p.name),
    defaultScale: spec.defaultScale,
    defaultPosition: spec.defaultPosition,
    notes: 'Multi-mesh named anatomical GLB ready for drop-in production replacement.',
  };
}

const manifest = {
  version: '1.0.0',
  generatedAt: new Date().toISOString(),
  replacementGuide:
    'Replace any sample .glb file in public/models/<category>/<file>.glb with a production CC-BY/CC0 anatomical GLB (such as Z-Anatomy or BodyParts3D) and update assetStatus to "production-glb".',
  assets: manifestAssets,
};

fs.writeFileSync(path.join(MODELS_DIR, 'manifest.json'), JSON.stringify(manifest, null, 2));
console.log('Wrote public/models/manifest.json');
