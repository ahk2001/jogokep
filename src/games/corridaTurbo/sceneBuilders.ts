import * as THREE from 'three';
import type { CharacterId, Expression } from '../../types/arcade';
import { CHARACTERS } from '../../utils/assets';
import type { RunnerTheme } from './themes';
import { paintCharacterFaceTexture, type ThemeTextures } from './textures';

export const LANE_WIDTH = 2.75;
export const ROAD_WIDTH = LANE_WIDTH * 3 + 0.9; // ~9.15
export const SEGMENT_LENGTH = 36;
export const NUM_SEGMENTS = 5;

export const BUS_WIDTH = 2.32;
export const BUS_HEIGHT = 2.55;
export const BUS_LENGTH = 11.4;
export const RAMP_LENGTH = 6.2;

export type PowerUpType = 'turbo' | 'jetpack' | 'magnet' | 'shield' | 'sneakers';

export interface PlayerRig {
  root: THREE.Group;
  bodyGroup: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  cape: THREE.Mesh;
  headGroup: THREE.Group;
  auraMesh: THREE.Mesh;
  jetpackGroup: THREE.Group;
  jetFlameLeft: THREE.Mesh;
  jetFlameRight: THREE.Mesh;
  magnetRing: THREE.Mesh;
  shieldBubble: THREE.Mesh;
  sneakerGlowLeft: THREE.Mesh;
  sneakerGlowRight: THREE.Mesh;
  shadowDisc: THREE.Mesh;
  faceCanvas: HTMLCanvasElement;
  faceTexture: THREE.CanvasTexture;
  faceBackMat: THREE.MeshBasicMaterial;
  faceFrontMat: THREE.MeshBasicMaterial;
  lastExpression: Expression;
  faceLoaded: boolean;
  updateFace: (expression: Expression, force?: boolean) => void;
  setTurbo: (active: boolean, time: number) => void;
  setPowerEffects: (
    effects: {
      jetpack: boolean;
      magnet: boolean;
      shield: boolean;
      sneakers: boolean;
    },
    time: number
  ) => void;
  dispose: () => void;
}

export interface SharedPools {
  geometries: THREE.BufferGeometry[];
  materials: THREE.Material[];
  textures: THREE.Texture[];
  dispose: () => void;
}

export function createPool(): SharedPools {
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];
  return {
    geometries,
    materials,
    textures,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
      geometries.length = 0;
      materials.length = 0;
      textures.length = 0;
    },
  };
}

function trackG<T extends THREE.BufferGeometry>(pool: SharedPools, g: T): T {
  pool.geometries.push(g);
  return g;
}

function trackM<T extends THREE.Material>(pool: SharedPools, m: T): T {
  pool.materials.push(m);
  return m;
}

export function createSkyDome(
  theme: RunnerTheme,
  textures: ThemeTextures,
  pool: SharedPools
): THREE.Group {
  const group = new THREE.Group();

  // Domo vertical de gradiente realista
  const domeGeo = trackG(pool, new THREE.SphereGeometry(220, 20, 14));
  const domeMat = trackM(
    pool,
    new THREE.MeshBasicMaterial({
      map: textures.sky,
      side: THREE.BackSide,
      fog: false,
      depthWrite: false,
    })
  );
  const dome = new THREE.Mesh(domeGeo, domeMat);
  group.add(dome);

  // Sol luminoso + halo
  const sunGeo = trackG(pool, new THREE.SphereGeometry(11, 16, 16));
  const sunMat = trackM(
    pool,
    new THREE.MeshBasicMaterial({ color: theme.sunColor, fog: false })
  );
  const sun = new THREE.Mesh(sunGeo, sunMat);
  sun.position.set(36, 48, -145);
  group.add(sun);

  const haloGeo = trackG(pool, new THREE.SphereGeometry(20, 16, 16));
  const haloMat = trackM(
    pool,
    new THREE.MeshBasicMaterial({
      color: theme.sunColor,
      transparent: true,
      opacity: 0.25,
      fog: false,
      depthWrite: false,
    })
  );
  const halo = new THREE.Mesh(haloGeo, haloMat);
  halo.position.copy(sun.position);
  group.add(halo);

  // Arco-íris 3D gigante no horizonte do tema mágico
  if (theme.isRainbowRoad) {
    const rbColors = ['#FF4D7D', '#FF9B26', '#FFE047', '#3DDC84', '#38BDF8', '#A855F7'];
    rbColors.forEach((col, i) => {
      const r = 74 - i * 3.1;
      const archGeo = trackG(pool, new THREE.TorusGeometry(r, 1.4, 8, 40, Math.PI));
      const archMat = trackM(
        pool,
        new THREE.MeshBasicMaterial({ color: col, fog: false, transparent: true, opacity: 0.85 })
      );
      const arch = new THREE.Mesh(archGeo, archMat);
      arch.position.set(0, 0, -140);
      group.add(arch);
    });
  }

  // Nuvens 3D fofas no horizonte
  const cloudMat = trackM(
    pool,
    new THREE.MeshStandardMaterial({
      color: '#FFFFFF',
      roughness: 0.95,
      metalness: 0,
      fog: false,
      transparent: true,
      opacity: theme.propStyle === 'city' ? 0.52 : 0.9,
    })
  );
  const puffGeo = trackG(
    pool,
    theme.isPixel ? new THREE.BoxGeometry(8, 3.2, 6) : new THREE.SphereGeometry(5.2, 10, 8)
  );
  for (let i = 0; i < 8; i++) {
    const cloud = new THREE.Group();
    const angle = (i / 8) * Math.PI * 1.15 - Math.PI * 0.575;
    cloud.position.set(
      Math.sin(angle) * 110,
      26 + (i % 3) * 9,
      -Math.cos(angle) * 110 - 15
    );
    const puffs = theme.isPixel ? 2 : 3;
    for (let p = 0; p < puffs; p++) {
      const mesh = new THREE.Mesh(puffGeo, cloudMat);
      mesh.position.set((p - 1) * 5.2, p === 1 ? 1.8 : 0, (p % 2) * 1.4);
      if (!theme.isPixel) {
        mesh.scale.set(1.2, 0.72, 0.95);
      }
      cloud.add(mesh);
    }
    group.add(cloud);
  }

  return group;
}

export function createTrackSegment(
  theme: RunnerTheme,
  textures: ThemeTextures,
  pool: SharedPools
): THREE.Group {
  const seg = new THREE.Group();

  // Pista principal com textura procedural
  const roadGeo = trackG(pool, new THREE.PlaneGeometry(ROAD_WIDTH, SEGMENT_LENGTH));
  const roadMat = trackM(
    pool,
    new THREE.MeshStandardMaterial({
      map: textures.road,
      roughness: theme.roadRoughness,
      metalness: theme.roadMetalness,
    })
  );
  const road = new THREE.Mesh(roadGeo, roadMat);
  road.rotation.x = -Math.PI / 2;
  road.receiveShadow = true;
  seg.add(road);

  // Acostamento lateral amplo / terreno
  const groundW = 36;
  const groundGeo = trackG(pool, new THREE.PlaneGeometry(groundW, SEGMENT_LENGTH));
  const groundMat = trackM(
    pool,
    new THREE.MeshStandardMaterial({
      map: textures.ground,
      roughness: 0.96,
      metalness: 0.02,
    })
  );
  [-1, 1].forEach((side) => {
    const g = new THREE.Mesh(groundGeo, groundMat);
    g.rotation.x = -Math.PI / 2;
    g.position.set(side * (ROAD_WIDTH / 2 + groundW / 2), -0.02, 0);
    g.receiveShadow = true;
    seg.add(g);
  });

  // Faixa de mar brilhante à direita no tema Praia
  if (theme.isOceanSide) {
    const oceanGeo = trackG(pool, new THREE.PlaneGeometry(24, SEGMENT_LENGTH));
    const oceanMat = trackM(
      pool,
      new THREE.MeshStandardMaterial({
        color: '#0EA5E9',
        roughness: 0.16,
        metalness: 0.5,
        emissive: '#0284C7',
        emissiveIntensity: 0.18,
      })
    );
    const ocean = new THREE.Mesh(oceanGeo, oceanMat);
    ocean.rotation.x = -Math.PI / 2;
    ocean.position.set(ROAD_WIDTH / 2 + 21, 0.01, 0);
    seg.add(ocean);
  }

  // Meio-fio 3D zebrado elevado
  const curbW = 0.58;
  const curbH = 0.24;
  const curbGeo = trackG(pool, new THREE.BoxGeometry(curbW, curbH, SEGMENT_LENGTH));
  const curbMat = trackM(
    pool,
    new THREE.MeshStandardMaterial({
      map: textures.curb,
      roughness: 0.65,
      metalness: 0.08,
    })
  );
  [-1, 1].forEach((side) => {
    const curb = new THREE.Mesh(curbGeo, curbMat);
    curb.position.set(side * (ROAD_WIDTH / 2 + curbW / 2), curbH / 2 - 0.02, 0);
    curb.receiveShadow = true;
    curb.castShadow = true;
    seg.add(curb);
  });

  // Guardrail metálico / cerca temática lateral
  const railGeo = trackG(pool, new THREE.BoxGeometry(0.18, 0.26, SEGMENT_LENGTH));
  const railMat = trackM(
    pool,
    new THREE.MeshStandardMaterial({
      color: theme.railColor,
      roughness: theme.hasNeon ? 0.25 : 0.45,
      metalness: theme.hasNeon ? 0.5 : 0.65,
      emissive: theme.hasNeon ? theme.emissiveAccent : '#000000',
      emissiveIntensity: theme.hasNeon ? 0.45 : 0,
    })
  );
  const postGeo = trackG(pool, new THREE.BoxGeometry(0.22, 1.0, 0.22));
  const postMat = trackM(
    pool,
    new THREE.MeshStandardMaterial({
      color: theme.railPostColor,
      roughness: 0.55,
      metalness: 0.55,
    })
  );

  [-1, 1].forEach((side) => {
    const rx = side * (ROAD_WIDTH / 2 + 1.05);
    const rail = new THREE.Mesh(railGeo, railMat);
    rail.position.set(rx, 0.78, 0);
    seg.add(rail);
    for (let z = -SEGMENT_LENGTH / 2 + 4.5; z < SEGMENT_LENGTH / 2; z += 9) {
      const post = new THREE.Mesh(postGeo, postMat);
      post.position.set(rx, 0.48, z);
      post.castShadow = true;
      seg.add(post);
    }
  });

  // Decorações 3D ricas nas laterais do segmento
  const decorCount = 3;
  for (let i = 0; i < decorCount; i++) {
    const z = -SEGMENT_LENGTH / 2 + (i + 0.5) * (SEGMENT_LENGTH / decorCount);
    [-1, 1].forEach((side) => {
      // Na praia, mantém o lado direito mais aberto para ver o mar
      if (theme.isOceanSide && side === 1 && i === 1) return;
      const prop = createSideDecorProp(theme, textures, pool, side as -1 | 1, i);
      prop.position.set(side * (ROAD_WIDTH / 2 + 3.8 + (i % 2) * 1.4), 0, z);
      seg.add(prop);
    });
  }

  // Arco / pórtico panorâmico em cada segmento nos temas velocidade/mágico/glam
  if (theme.propStyle === 'speed' || theme.propStyle === 'rainbow' || theme.propStyle === 'glam') {
    const archColor =
      theme.propStyle === 'speed'
        ? '#00E5FF'
        : theme.propStyle === 'glam'
        ? '#F472B6'
        : '#FDE047';
    const archGeo = trackG(
      pool,
      new THREE.TorusGeometry(ROAD_WIDTH / 2 + 1.25, 0.24, 10, 28, Math.PI)
    );
    const archMat = trackM(
      pool,
      new THREE.MeshStandardMaterial({
        color: archColor,
        emissive: archColor,
        emissiveIntensity: 0.65,
        roughness: 0.2,
        metalness: 0.5,
      })
    );
    const arch = new THREE.Mesh(archGeo, archMat);
    arch.position.set(0, 0, -SEGMENT_LENGTH / 2 + 2);
    seg.add(arch);
  }

  return seg;
}

function createSideDecorProp(
  theme: RunnerTheme,
  textures: ThemeTextures,
  pool: SharedPools,
  side: -1 | 1,
  idx: number
): THREE.Group {
  const g = new THREE.Group();

  switch (theme.propStyle) {
    case 'city': {
      const h = 10 + ((idx * 7 + (side > 0 ? 3 : 1)) % 14);
      const bGeo = trackG(pool, new THREE.BoxGeometry(5.2, h, 5.6));
      const bMat = trackM(
        pool,
        new THREE.MeshStandardMaterial({
          map: textures.building,
          roughness: 0.55,
          metalness: 0.2,
        })
      );
      const building = new THREE.Mesh(bGeo, bMat);
      building.position.set(side * 3.8, h / 2, 0);
      building.castShadow = true;
      building.receiveShadow = true;
      g.add(building);

      // Poste urbano moderno mais perto da pista
      const poleGeo = trackG(pool, new THREE.CylinderGeometry(0.1, 0.14, 5.2, 6));
      const poleMat = trackM(
        pool,
        new THREE.MeshStandardMaterial({ color: '#475569', metalness: 0.7, roughness: 0.3 })
      );
      const pole = new THREE.Mesh(poleGeo, poleMat);
      pole.position.set(-side * 1.4, 2.6, 0);
      g.add(pole);

      const lampGeo = trackG(pool, new THREE.SphereGeometry(0.32, 8, 8));
      const lampMat = trackM(
        pool,
        new THREE.MeshBasicMaterial({ color: '#FDE047' })
      );
      const lamp = new THREE.Mesh(lampGeo, lampMat);
      lamp.position.set(-side * 0.6, 5.2, 0);
      g.add(lamp);
      break;
    }

    case 'stadium': {
      // Arquibancada elevada + bandeira/torre de luz
      const standGeo = trackG(pool, new THREE.BoxGeometry(4.5, 4.2, 9.5));
      const standMat = trackM(
        pool,
        new THREE.MeshStandardMaterial({ color: '#1E293B', roughness: 0.85 })
      );
      const stand = new THREE.Mesh(standGeo, standMat);
      stand.position.set(side * 3.4, 2.1, 0);
      g.add(stand);

      const roofGeo = trackG(pool, new THREE.BoxGeometry(5.6, 0.4, 10));
      const roofMat = trackM(
        pool,
        new THREE.MeshStandardMaterial({ color: '#F8FAFC', roughness: 0.4, metalness: 0.3 })
      );
      const roof = new THREE.Mesh(roofGeo, roofMat);
      roof.position.set(side * 3.2, 5.8, 0);
      g.add(roof);

      if (idx === 1) {
        const lightGeo = trackG(pool, new THREE.BoxGeometry(0.6, 1.4, 2.6));
        const lightMat = trackM(
          pool,
          new THREE.MeshBasicMaterial({ color: '#FFFDE7' })
        );
        const light = new THREE.Mesh(lightGeo, lightMat);
        light.position.set(side * 0.9, 6.2, 0);
        g.add(light);
      }
      break;
    }

    case 'minecraft': {
      // Árvore pixelada em blocos
      const trunkGeo = trackG(pool, new THREE.BoxGeometry(1.1, 4.2, 1.1));
      const trunkMat = trackM(
        pool,
        new THREE.MeshStandardMaterial({ color: '#6D4C41', roughness: 1 })
      );
      const trunk = new THREE.Mesh(trunkGeo, trunkMat);
      trunk.position.y = 2.1;
      trunk.castShadow = true;
      g.add(trunk);

      const leafGeo = trackG(pool, new THREE.BoxGeometry(3.4, 2.6, 3.4));
      const leafMat = trackM(
        pool,
        new THREE.MeshStandardMaterial({ color: '#2F8F3D', roughness: 0.98 })
      );
      const leaves = new THREE.Mesh(leafGeo, leafMat);
      leaves.position.y = 5.0;
      leaves.castShadow = true;
      g.add(leaves);

      const topGeo = trackG(pool, new THREE.BoxGeometry(2.0, 1.2, 2.0));
      const top = new THREE.Mesh(topGeo, leafMat);
      top.position.y = 6.8;
      g.add(top);

      // Tocha brilhante ocasional
      if (idx === 1) {
        const torchMat = trackM(pool, new THREE.MeshBasicMaterial({ color: '#FDE047' }));
        const flame = new THREE.Mesh(trackG(pool, new THREE.BoxGeometry(0.5, 0.5, 0.5)), torchMat);
        flame.position.set(-side * 1.4, 1.8, 0);
        g.add(flame);
      }
      break;
    }

    case 'beach':
    case 'glam': {
      // Coqueiro inclinado realista (verde na praia / pink-dourado na Barbie)
      const isGlam = theme.propStyle === 'glam';
      const trunkGeo = trackG(pool, new THREE.CylinderGeometry(0.22, 0.36, 6.2, 7));
      const trunkMat = trackM(
        pool,
        new THREE.MeshStandardMaterial({
          color: isGlam ? '#F472B6' : '#8D5524',
          roughness: isGlam ? 0.45 : 0.9,
        })
      );
      const trunk = new THREE.Mesh(trunkGeo, trunkMat);
      trunk.position.set(0, 2.9, 0);
      trunk.rotation.z = side * -0.18;
      trunk.castShadow = true;
      g.add(trunk);

      const leafMat = trackM(
        pool,
        new THREE.MeshStandardMaterial({
          color: isGlam ? '#EC4899' : '#16A34A',
          roughness: 0.72,
        })
      );
      const leafGeo = trackG(pool, new THREE.BoxGeometry(0.65, 0.14, 2.8));
      for (let f = 0; f < 5; f++) {
        const leaf = new THREE.Mesh(leafGeo, leafMat);
        leaf.position.set(side * 0.55, 5.8, 0);
        leaf.rotation.y = (f * Math.PI * 2) / 5;
        leaf.rotation.x = 0.42;
        leaf.translateZ(1.1);
        g.add(leaf);
      }

      if (idx === 0 && !isGlam) {
        // Guarda-sol colorido na areia
        const umbPole = new THREE.Mesh(
          trackG(pool, new THREE.CylinderGeometry(0.08, 0.08, 2.4, 6)),
          trackM(pool, new THREE.MeshStandardMaterial({ color: '#FFFFFF' }))
        );
        umbPole.position.set(-side * 1.4, 1.2, 2.2);
        g.add(umbPole);
        const umbTop = new THREE.Mesh(
          trackG(pool, new THREE.ConeGeometry(1.7, 0.7, 8)),
          trackM(pool, new THREE.MeshStandardMaterial({ color: '#FF6B6B', roughness: 0.8 }))
        );
        umbTop.position.set(-side * 1.4, 2.5, 2.2);
        umbTop.castShadow = true;
        g.add(umbTop);
      }
      break;
    }

    case 'ice': {
      // Cristal de gelo translúcido + pinheiro nevado
      if (idx % 2 === 0) {
        const crysGeo = trackG(pool, new THREE.OctahedronGeometry(1.6, 0));
        const crysMat = trackM(
          pool,
          new THREE.MeshStandardMaterial({
            color: '#7DD3FC',
            roughness: 0.12,
            metalness: 0.35,
            transparent: true,
            opacity: 0.86,
            emissive: '#0284C7',
            emissiveIntensity: 0.25,
          })
        );
        const crys = new THREE.Mesh(crysGeo, crysMat);
        crys.scale.set(0.85, 2.4, 0.85);
        crys.position.y = 2.6;
        crys.rotation.z = side * -0.14;
        crys.castShadow = true;
        g.add(crys);
      } else {
        const trunk = new THREE.Mesh(
          trackG(pool, new THREE.CylinderGeometry(0.26, 0.34, 1.8, 7)),
          trackM(pool, new THREE.MeshStandardMaterial({ color: '#6D4C41', roughness: 0.9 }))
        );
        trunk.position.y = 0.9;
        g.add(trunk);
        const coneMat = trackM(
          pool,
          new THREE.MeshStandardMaterial({ color: '#E0F2FE', roughness: 0.75 })
        );
        const c1 = new THREE.Mesh(trackG(pool, new THREE.ConeGeometry(1.9, 3.2, 8)), coneMat);
        c1.position.y = 2.9;
        c1.castShadow = true;
        g.add(c1);
        const c2 = new THREE.Mesh(trackG(pool, new THREE.ConeGeometry(1.3, 2.6, 8)), coneMat);
        c2.position.y = 4.6;
        c2.castShadow = true;
        g.add(c2);
      }
      break;
    }

    case 'rainbow': {
      // Pilar mágico brilhante com estrela / pirulito 3D
      const stick = new THREE.Mesh(
        trackG(pool, new THREE.CylinderGeometry(0.2, 0.2, 4.6, 8)),
        trackM(pool, new THREE.MeshStandardMaterial({ color: '#FFFFFF', roughness: 0.3 }))
      );
      stick.position.y = 2.3;
      g.add(stick);
      const candyColor = idx === 0 ? '#FF4D7D' : idx === 1 ? '#38BDF8' : '#FDE047';
      const candy = new THREE.Mesh(
        trackG(pool, new THREE.SphereGeometry(1.35, 14, 12)),
        trackM(
          pool,
          new THREE.MeshStandardMaterial({
            color: candyColor,
            emissive: candyColor,
            emissiveIntensity: 0.35,
            roughness: 0.22,
            metalness: 0.25,
          })
        )
      );
      candy.position.y = 5.1;
      g.add(candy);
      break;
    }

    case 'speed':
    case 'park':
    default: {
      // Árvore frondosa 3D em camadas realistas + poste moderno
      const trunk = new THREE.Mesh(
        trackG(pool, new THREE.CylinderGeometry(0.28, 0.42, 3.2, 7)),
        trackM(pool, new THREE.MeshStandardMaterial({ color: '#6D4C41', roughness: 0.92 }))
      );
      trunk.position.y = 1.6;
      trunk.castShadow = true;
      g.add(trunk);

      const foliageColor = idx === 1 ? '#1E8449' : '#27AE60';
      const fMat = trackM(
        pool,
        new THREE.MeshStandardMaterial({ color: foliageColor, roughness: 0.86 })
      );
      const f1 = new THREE.Mesh(trackG(pool, new THREE.DodecahedronGeometry(1.9, 1)), fMat);
      f1.position.y = 3.9;
      f1.castShadow = true;
      g.add(f1);
      const f2 = new THREE.Mesh(trackG(pool, new THREE.DodecahedronGeometry(1.35, 1)), fMat);
      f2.position.set(0.35, 5.2, -0.2);
      g.add(f2);

      if (idx === 1) {
        const lampPole = new THREE.Mesh(
          trackG(pool, new THREE.CylinderGeometry(0.09, 0.13, 5.6, 6)),
          trackM(pool, new THREE.MeshStandardMaterial({ color: '#64748B', metalness: 0.7, roughness: 0.35 }))
        );
        lampPole.position.set(-side * 1.9, 2.8, 0);
        g.add(lampPole);
        const bulb = new THREE.Mesh(
          trackG(pool, new THREE.SphereGeometry(0.28, 8, 8)),
          trackM(pool, new THREE.MeshBasicMaterial({ color: theme.propStyle === 'speed' ? '#00E5FF' : '#FEF08A' }))
        );
        bulb.position.set(-side * 1.25, 5.5, 0);
        g.add(bulb);
      }
      break;
    }
  }

  return g;
}

export function createPlayerRig(characterId: CharacterId): PlayerRig {
  const meta = CHARACTERS[characterId];
  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  const primaryMat = new THREE.MeshStandardMaterial({
    color: meta.primaryColor,
    roughness: 0.42,
    metalness: 0.12,
  });
  const secondaryMat = new THREE.MeshStandardMaterial({
    color: meta.secondaryColor,
    roughness: 0.55,
    metalness: 0.08,
  });
  const shoeMat = new THREE.MeshStandardMaterial({
    color: meta.accentColor,
    roughness: 0.35,
    metalness: 0.18,
  });
  const soleMat = new THREE.MeshStandardMaterial({
    color: '#FFFFFF',
    roughness: 0.5,
  });
  const skinMat = new THREE.MeshStandardMaterial({
    color: '#FFDCB5',
    roughness: 0.65,
  });

  // Tronco estilizado com volume 3D
  const torsoGeo = new THREE.BoxGeometry(0.92, 1.05, 0.56);
  const torso = new THREE.Mesh(torsoGeo, primaryMat);
  torso.position.y = 1.48;
  torso.castShadow = true;
  bodyGroup.add(torso);

  // Detalhe branco/mochila estilizada nas costas
  const packGeo = new THREE.BoxGeometry(0.62, 0.66, 0.24);
  const packMat = new THREE.MeshStandardMaterial({
    color: meta.accentColor,
    roughness: 0.35,
    metalness: 0.25,
  });
  const pack = new THREE.Mesh(packGeo, packMat);
  pack.position.set(0, 1.5, 0.34);
  pack.castShadow = true;
  bodyGroup.add(pack);

  // Capa heroica flutuando atrás
  const capeGeo = new THREE.PlaneGeometry(0.84, 1.15);
  const capeMat = new THREE.MeshStandardMaterial({
    color: meta.secondaryColor,
    side: THREE.DoubleSide,
    roughness: 0.55,
    emissive: meta.secondaryColor,
    emissiveIntensity: 0.12,
  });
  const cape = new THREE.Mesh(capeGeo, capeMat);
  cape.position.set(0, 1.38, 0.52);
  cape.rotation.x = 0.42;
  bodyGroup.add(cape);

  // Pernas articuladas
  const legGeo = new THREE.CylinderGeometry(0.18, 0.15, 0.78, 10);
  const shoeGeo = new THREE.BoxGeometry(0.32, 0.2, 0.52);
  const soleGeo = new THREE.BoxGeometry(0.34, 0.06, 0.54);

  const makeLeg = (xOff: number) => {
    const lg = new THREE.Group();
    lg.position.set(xOff, 0.96, 0);
    const legMesh = new THREE.Mesh(legGeo, secondaryMat);
    legMesh.position.y = -0.36;
    legMesh.castShadow = true;
    lg.add(legMesh);
    const shoe = new THREE.Mesh(shoeGeo, shoeMat);
    shoe.position.set(0, -0.78, -0.09);
    shoe.castShadow = true;
    lg.add(shoe);
    const sole = new THREE.Mesh(soleGeo, soleMat);
    sole.position.set(0, -0.89, -0.09);
    lg.add(sole);
    return lg;
  };
  const leftLeg = makeLeg(-0.24);
  const rightLeg = makeLeg(0.24);
  bodyGroup.add(leftLeg, rightLeg);

  // Braços articulados
  const armGeo = new THREE.CylinderGeometry(0.13, 0.11, 0.72, 10);
  const handGeo = new THREE.SphereGeometry(0.13, 10, 10);
  const makeArm = (xOff: number) => {
    const ag = new THREE.Group();
    ag.position.set(xOff, 1.86, 0);
    const armMesh = new THREE.Mesh(armGeo, primaryMat);
    armMesh.position.y = -0.34;
    armMesh.castShadow = true;
    ag.add(armMesh);
    const hand = new THREE.Mesh(handGeo, skinMat);
    hand.position.y = -0.72;
    ag.add(hand);
    return ag;
  };
  const leftArm = makeArm(-0.58);
  const rightArm = makeArm(0.58);
  bodyGroup.add(leftArm, rightArm);

  // Cabeça / Medalhão 3D com borda branca adesivo + foto real/avatar!
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 2.52, 0);
  bodyGroup.add(headGroup);

  const faceCanvas = document.createElement('canvas');
  faceCanvas.width = 256;
  faceCanvas.height = 256;
  const faceTexture = new THREE.CanvasTexture(faceCanvas);
  faceTexture.colorSpace = THREE.SRGBColorSpace;

  const headBorderGeo = new THREE.CylinderGeometry(0.62, 0.62, 0.28, 28);
  headBorderGeo.rotateX(Math.PI / 2);
  const headBorderMat = new THREE.MeshStandardMaterial({
    color: '#FFFFFF',
    roughness: 0.35,
    metalness: 0.1,
  });
  const headBorder = new THREE.Mesh(headBorderGeo, headBorderMat);
  headBorder.castShadow = true;
  headGroup.add(headBorder);

  const faceDiskGeo = new THREE.CircleGeometry(0.54, 28);
  const faceBackMat = new THREE.MeshBasicMaterial({ map: faceTexture });
  const faceBack = new THREE.Mesh(faceDiskGeo, faceBackMat);
  // Face voltada para a câmera (+Z) para o jogador ver o rosto/reações direto na cabeça!
  faceBack.position.z = 0.145;
  headGroup.add(faceBack);

  const faceFrontMat = new THREE.MeshBasicMaterial({ map: faceTexture });
  const faceFront = new THREE.Mesh(faceDiskGeo, faceFrontMat);
  faceFront.position.z = -0.145;
  faceFront.rotation.y = Math.PI;
  headGroup.add(faceFront);

  // Aura de energia para o modo TURBO
  const auraGeo = new THREE.TorusGeometry(1.18, 0.08, 10, 28);
  const auraMat = new THREE.MeshBasicMaterial({
    color: '#FDE047',
    transparent: true,
    opacity: 0.0,
  });
  const auraMesh = new THREE.Mesh(auraGeo, auraMat);
  auraMesh.position.y = 1.65;
  auraMesh.visible = false;
  root.add(auraMesh);

  // --- Mochila a Jato (VOAR / Jetpack) nas costas ---
  const jetpackGroup = new THREE.Group();
  jetpackGroup.position.set(0, 1.52, 0.44);
  jetpackGroup.visible = false;
  bodyGroup.add(jetpackGroup);

  const jetTankGeo = new THREE.CylinderGeometry(0.18, 0.18, 0.85, 10);
  const jetTankMat = new THREE.MeshStandardMaterial({
    color: '#F97316',
    metalness: 0.55,
    roughness: 0.25,
    emissive: '#EA580C',
    emissiveIntensity: 0.25,
  });
  const jetWingGeo = new THREE.BoxGeometry(1.55, 0.14, 0.45);
  const jetWingMat = new THREE.MeshStandardMaterial({
    color: '#38BDF8',
    metalness: 0.45,
    roughness: 0.22,
    emissive: '#0284C7',
    emissiveIntensity: 0.35,
  });
  const jetFlameGeo = new THREE.ConeGeometry(0.18, 0.95, 8);
  jetFlameGeo.rotateX(Math.PI);
  const jetFlameMat = new THREE.MeshBasicMaterial({
    color: '#38BDF8',
    transparent: true,
    opacity: 0.92,
  });

  const jetWing = new THREE.Mesh(jetWingGeo, jetWingMat);
  jetWing.position.set(0, 0.24, 0.04);
  jetpackGroup.add(jetWing);

  [-0.24, 0.24].forEach((tx) => {
    const tank = new THREE.Mesh(jetTankGeo, jetTankMat);
    tank.position.set(tx, 0, 0);
    jetpackGroup.add(tank);
  });

  const jetFlameLeft = new THREE.Mesh(jetFlameGeo, jetFlameMat);
  jetFlameLeft.position.set(-0.24, -0.78, 0);
  jetpackGroup.add(jetFlameLeft);
  const jetFlameRight = new THREE.Mesh(jetFlameGeo, jetFlameMat);
  jetFlameRight.position.set(0.24, -0.78, 0);
  jetpackGroup.add(jetFlameRight);

  // --- Anel do Ímã de Moedas ---
  const magnetRingGeo = new THREE.TorusGeometry(1.38, 0.06, 8, 28);
  magnetRingGeo.rotateX(Math.PI / 2);
  const magnetRingMat = new THREE.MeshBasicMaterial({
    color: '#F43F5E',
    transparent: true,
    opacity: 0.78,
  });
  const magnetRing = new THREE.Mesh(magnetRingGeo, magnetRingMat);
  magnetRing.position.y = 1.4;
  magnetRing.visible = false;
  bodyGroup.add(magnetRing);

  // --- Bolha do Escudo ---
  const shieldGeo = new THREE.SphereGeometry(1.58, 18, 14);
  const shieldMat = new THREE.MeshBasicMaterial({
    color: '#38BDF8',
    transparent: true,
    opacity: 0.24,
    wireframe: false,
    depthWrite: false,
  });
  const shieldBubble = new THREE.Mesh(shieldGeo, shieldMat);
  shieldBubble.position.y = 1.5;
  shieldBubble.visible = false;
  bodyGroup.add(shieldBubble);

  // --- Brilho nos pés (Tênis Super Pulo) ---
  const sneakerGlowGeo = new THREE.TorusGeometry(0.32, 0.065, 8, 16);
  sneakerGlowGeo.rotateX(Math.PI / 2);
  const sneakerGlowMat = new THREE.MeshBasicMaterial({
    color: '#4ADE80',
    transparent: true,
    opacity: 0.9,
  });
  const sneakerGlowLeft = new THREE.Mesh(sneakerGlowGeo, sneakerGlowMat);
  sneakerGlowLeft.position.set(0, -0.84, -0.05);
  sneakerGlowLeft.visible = false;
  leftLeg.add(sneakerGlowLeft);
  const sneakerGlowRight = new THREE.Mesh(sneakerGlowGeo, sneakerGlowMat);
  sneakerGlowRight.position.set(0, -0.84, -0.05);
  sneakerGlowRight.visible = false;
  rightLeg.add(sneakerGlowRight);

  // Sombra suave extra colada no chão/teto para leitura perfeita do pulo
  const shadowGeo = new THREE.CircleGeometry(0.85, 20);
  shadowGeo.rotateX(-Math.PI / 2);
  const shadowMat = new THREE.MeshBasicMaterial({
    color: '#000000',
    transparent: true,
    opacity: 0.34,
    depthWrite: false,
  });
  const shadowDisc = new THREE.Mesh(shadowGeo, shadowMat);
  shadowDisc.position.y = 0.03;
  root.add(shadowDisc);

  let lastExpression: Expression = 'feliz';
  let faceLoaded = paintCharacterFaceTexture(faceCanvas, characterId, 'feliz');
  faceTexture.needsUpdate = true;

  const updateFace = (expression: Expression, force = false) => {
    if (!force && lastExpression === expression && faceLoaded) return;
    lastExpression = expression;
    faceLoaded = paintCharacterFaceTexture(faceCanvas, characterId, expression);
    faceTexture.needsUpdate = true;
  };

  const setTurbo = (active: boolean, time: number) => {
    auraMesh.visible = active;
    if (active) {
      auraMat.opacity = 0.65 + Math.sin(time * 22) * 0.25;
      auraMesh.rotation.z = time * 6;
      const hue = (time * 1.4) % 1;
      auraMat.color.setHSL(hue, 1, 0.6);
      capeMat.color.setHSL((hue + 0.15) % 1, 1, 0.58);
      capeMat.emissive.setHSL((hue + 0.15) % 1, 1, 0.5);
      capeMat.emissiveIntensity = 0.7;
    } else {
      capeMat.color.set(meta.secondaryColor);
      capeMat.emissive.set(meta.secondaryColor);
      capeMat.emissiveIntensity = 0.12;
    }
  };

  const setPowerEffects = (
    effects: {
      jetpack: boolean;
      magnet: boolean;
      shield: boolean;
      sneakers: boolean;
    },
    time: number
  ) => {
    jetpackGroup.visible = effects.jetpack;
    if (effects.jetpack) {
      const fScale = 0.8 + Math.sin(time * 38) * 0.35;
      jetFlameLeft.scale.set(1, fScale, 1);
      jetFlameRight.scale.set(1, 0.85 + Math.cos(time * 34) * 0.32, 1);
      jetFlameMat.color.set(Math.floor(time * 24) % 2 === 0 ? '#38BDF8' : '#FDE047');
    }

    magnetRing.visible = effects.magnet;
    if (effects.magnet) {
      magnetRing.rotation.z = time * 5;
      const ms = 0.94 + Math.sin(time * 12) * 0.08;
      magnetRing.scale.set(ms, ms, ms);
      magnetRing.position.y = 1.35 + Math.sin(time * 8) * 0.25;
    }

    shieldBubble.visible = effects.shield;
    if (effects.shield) {
      const ss = 0.98 + Math.sin(time * 7) * 0.04;
      shieldBubble.scale.set(ss, ss, ss);
      shieldMat.opacity = 0.2 + Math.sin(time * 10) * 0.07;
    }

    sneakerGlowLeft.visible = effects.sneakers;
    sneakerGlowRight.visible = effects.sneakers;
    if (effects.sneakers) {
      const gs = 0.9 + Math.sin(time * 14) * 0.16;
      sneakerGlowLeft.scale.set(gs, gs, gs);
      sneakerGlowRight.scale.set(gs, gs, gs);
    }
  };

  const dispose = () => {
    [
      torsoGeo,
      packGeo,
      capeGeo,
      legGeo,
      shoeGeo,
      soleGeo,
      armGeo,
      handGeo,
      headBorderGeo,
      faceDiskGeo,
      auraGeo,
      jetTankGeo,
      jetWingGeo,
      jetFlameGeo,
      magnetRingGeo,
      shieldGeo,
      sneakerGlowGeo,
      shadowGeo,
    ].forEach((g) => g.dispose());
    [
      primaryMat,
      secondaryMat,
      shoeMat,
      soleMat,
      skinMat,
      packMat,
      capeMat,
      headBorderMat,
      faceBackMat,
      faceFrontMat,
      auraMat,
      jetTankMat,
      jetWingMat,
      jetFlameMat,
      magnetRingMat,
      shieldMat,
      sneakerGlowMat,
      shadowMat,
    ].forEach((m) => m.dispose());
    faceTexture.dispose();
  };

  return {
    root,
    bodyGroup,
    leftLeg,
    rightLeg,
    leftArm,
    rightArm,
    cape,
    headGroup,
    auraMesh,
    jetpackGroup,
    jetFlameLeft,
    jetFlameRight,
    magnetRing,
    shieldBubble,
    sneakerGlowLeft,
    sneakerGlowRight,
    shadowDisc,
    faceCanvas,
    faceTexture,
    faceBackMat,
    faceFrontMat,
    lastExpression,
    faceLoaded,
    updateFace,
    setTurbo,
    setPowerEffects,
    dispose,
  };
}

export interface EntityFactory {
  createHighObstacle: (variant: number) => THREE.Group;
  createBusObstacle: (variant: number, hasRamp: boolean) => THREE.Group;
  createLowObstacle: () => THREE.Group;
  createCoin: () => THREE.Group;
  createTurbo: () => THREE.Group;
  createPowerUp: (type: PowerUpType) => THREE.Group;
}

export function createEntityFactory(
  theme: RunnerTheme,
  textures: ThemeTextures,
  pool: SharedPools
): EntityFactory {
  // --- High obstacle shared assets ---
  const tntGeo =
    theme.highObsStyle === 'tnt' ? trackG(pool, new THREE.BoxGeometry(2.0, 2.15, 2.0)) : null;
  const tntMat =
    theme.highObsStyle === 'tnt' && textures.tnt
      ? trackM(pool, new THREE.MeshStandardMaterial({ map: textures.tnt, roughness: 0.9 }))
      : null;

  const iceGeo =
    theme.highObsStyle === 'iceBlock'
      ? trackG(pool, new THREE.BoxGeometry(2.05, 2.4, 1.85))
      : null;
  const iceSpikeGeo =
    theme.highObsStyle === 'iceBlock'
      ? trackG(pool, new THREE.ConeGeometry(1.0, 1.4, 6))
      : null;
  const iceMat =
    theme.highObsStyle === 'iceBlock'
      ? trackM(
          pool,
          new THREE.MeshStandardMaterial({
            color: '#38BDF8',
            roughness: 0.14,
            metalness: 0.35,
            transparent: true,
            opacity: 0.9,
            emissive: '#0284C7',
            emissiveIntensity: 0.22,
          })
        )
      : null;

  const barrierBaseGeo = trackG(pool, new THREE.BoxGeometry(2.2, 2.15, 1.15));
  const barrierPlateGeo = trackG(pool, new THREE.BoxGeometry(2.26, 0.52, 1.22));
  const barrierLampGeo = trackG(pool, new THREE.SphereGeometry(0.18, 8, 8));
  const hazardMat = trackM(
    pool,
    new THREE.MeshStandardMaterial({ map: textures.hazard, roughness: 0.44, metalness: 0.15 })
  );
  const warnLampMat = trackM(pool, new THREE.MeshBasicMaterial({ color: '#FF3B30' }));

  const carChassisGeo = trackG(pool, new THREE.BoxGeometry(2.05, 0.82, 3.6));
  const carCabinGeo = trackG(pool, new THREE.BoxGeometry(1.78, 0.72, 2.0));
  const carGlassGeo = trackG(pool, new THREE.BoxGeometry(1.82, 0.52, 1.66));
  const carWheelGeo = trackG(pool, new THREE.CylinderGeometry(0.36, 0.36, 0.28, 12));
  carWheelGeo.rotateZ(Math.PI / 2);
  const carRimGeo = trackG(pool, new THREE.CylinderGeometry(0.2, 0.2, 0.3, 8));
  carRimGeo.rotateZ(Math.PI / 2);
  const carTailGeo = trackG(pool, new THREE.BoxGeometry(0.42, 0.22, 0.08));

  const paintMats = theme.carColors.map((color) =>
    trackM(
      pool,
      new THREE.MeshStandardMaterial({
        color,
        roughness: theme.highObsStyle === 'car' ? 0.25 : 0.35,
        metalness: theme.highObsStyle === 'car' ? 0.55 : 0.35,
      })
    )
  );
  const glassMat = trackM(
    pool,
    new THREE.MeshStandardMaterial({ color: '#0F172A', roughness: 0.12, metalness: 0.85 })
  );
  const wheelMat = trackM(
    pool,
    new THREE.MeshStandardMaterial({ color: '#18181B', roughness: 0.85 })
  );
  const rimMat = trackM(
    pool,
    new THREE.MeshStandardMaterial({ color: '#E2E8F0', metalness: 0.8, roughness: 0.2 })
  );
  const tailLightMat = trackM(pool, new THREE.MeshBasicMaterial({ color: '#FF2D55' }));

  // --- Low obstacle shared assets ---
  const lowLegGeo = trackG(pool, new THREE.BoxGeometry(0.16, 1.05, 0.16));
  const lowBarGeo = trackG(pool, new THREE.BoxGeometry(2.25, 0.54, 0.28));
  const lowArrowGeo = trackG(pool, new THREE.ConeGeometry(0.28, 0.46, 4));
  const lowLegMat = trackM(
    pool,
    new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.45, metalness: 0.6 })
  );
  const lowArrowMat = trackM(
    pool,
    new THREE.MeshBasicMaterial({
      color: theme.emissiveAccent === '#38BDF8' ? '#4ADE80' : '#FDE047',
    })
  );

  // --- Coin shared assets ---
  const coinRingGeo = trackG(pool, new THREE.TorusGeometry(0.5, 0.13, 10, 22));
  const coinRingMat = trackM(
    pool,
    new THREE.MeshStandardMaterial({
      color: '#FFD60A',
      emissive: '#F59E0B',
      emissiveIntensity: 0.42,
      metalness: 0.92,
      roughness: 0.16,
    })
  );
  const coinGemGeo = trackG(pool, new THREE.OctahedronGeometry(0.54, 0));
  const coinGemMat = trackM(
    pool,
    new THREE.MeshStandardMaterial({
      color: theme.id === 'minecraft' ? '#10B981' : '#7DD3FC',
      emissive: theme.id === 'minecraft' ? '#10B981' : '#7DD3FC',
      emissiveIntensity: 0.35,
      metalness: 0.45,
      roughness: 0.12,
    })
  );
  const coinBallGeo = trackG(pool, new THREE.IcosahedronGeometry(0.48, 1));
  const coinBallBeltGeo = trackG(pool, new THREE.TorusGeometry(0.48, 0.05, 6, 16));
  const coinBallMat = trackM(
    pool,
    new THREE.MeshStandardMaterial({
      color: '#FFFFFF',
      roughness: 0.35,
      metalness: 0.15,
      emissive: '#FACC15',
      emissiveIntensity: 0.18,
    })
  );
  const coinBallBeltMat = trackM(pool, new THREE.MeshBasicMaterial({ color: '#111827' }));
  const coinStarGeo = trackG(pool, new THREE.OctahedronGeometry(0.52, 0));
  const coinStarMat = trackM(
    pool,
    new THREE.MeshStandardMaterial({
      color: '#FFE066',
      emissive: '#F59E0B',
      emissiveIntensity: 0.45,
      metalness: 0.78,
      roughness: 0.18,
    })
  );
  const coinCylGeo = trackG(pool, new THREE.CylinderGeometry(0.5, 0.5, 0.14, 20));
  coinCylGeo.rotateX(Math.PI / 2);
  const coinRimGeo = trackG(pool, new THREE.TorusGeometry(0.42, 0.05, 6, 18));
  const coinGoldMat = trackM(
    pool,
    new THREE.MeshStandardMaterial({
      color: '#FFD60A',
      emissive: '#D97706',
      emissiveIntensity: 0.34,
      metalness: 0.88,
      roughness: 0.18,
    })
  );
  const coinRimMat = trackM(
    pool,
    new THREE.MeshStandardMaterial({ color: '#FFF3B0', metalness: 0.9, roughness: 0.12 })
  );

  // --- Ônibus 3D (com teto plano corrável e rampa opcional!) ---
  const busBodyGeo = trackG(pool, new THREE.BoxGeometry(BUS_WIDTH, BUS_HEIGHT - 0.32, BUS_LENGTH));
  const busRoofGeo = trackG(pool, new THREE.BoxGeometry(BUS_WIDTH + 0.04, 0.16, BUS_LENGTH + 0.04));
  const busRoofLaneGeo = trackG(pool, new THREE.BoxGeometry(BUS_WIDTH * 0.56, 0.04, BUS_LENGTH - 0.6));
  const busStripeGeo = trackG(pool, new THREE.BoxGeometry(BUS_WIDTH + 0.06, 0.32, BUS_LENGTH + 0.02));
  const busWindowSideGeo = trackG(pool, new THREE.BoxGeometry(BUS_WIDTH + 0.05, 0.72, BUS_LENGTH - 1.3));
  const busWindshieldGeo = trackG(pool, new THREE.BoxGeometry(BUS_WIDTH - 0.34, 0.85, 0.1));
  const busSignGeo = trackG(pool, new THREE.BoxGeometry(1.42, 0.28, 0.09));
  const busWheelGeo = trackG(pool, new THREE.CylinderGeometry(0.46, 0.46, 0.3, 12));
  busWheelGeo.rotateZ(Math.PI / 2);
  const busRimGeo = trackG(pool, new THREE.CylinderGeometry(0.24, 0.24, 0.32, 8));
  busRimGeo.rotateZ(Math.PI / 2);
  const busLightGeo = trackG(pool, new THREE.BoxGeometry(0.48, 0.22, 0.09));
  const busRoofMat = trackM(
    pool,
    new THREE.MeshStandardMaterial({ color: '#E2E8F0', roughness: 0.55, metalness: 0.25 })
  );
  const busRoofLaneMat = trackM(
    pool,
    new THREE.MeshStandardMaterial({
      color: '#FDE047',
      emissive: '#F59E0B',
      emissiveIntensity: 0.18,
      roughness: 0.45,
    })
  );
  const busStripeMat = trackM(
    pool,
    new THREE.MeshStandardMaterial({ color: '#FFFFFF', roughness: 0.4, metalness: 0.1 })
  );
  const busSignMat = trackM(pool, new THREE.MeshBasicMaterial({ color: '#FDE047' }));
  const busHeadlightMat = trackM(pool, new THREE.MeshBasicMaterial({ color: '#FEF9C3' }));
  const busColors = ['#FACC15', '#2563EB', '#EF4444', '#10B981', '#EC4899', '#F97316'];
  const busBodyMats = busColors.map((c) =>
    trackM(pool, new THREE.MeshStandardMaterial({ color: c, roughness: 0.34, metalness: 0.25 }))
  );

  // Rampa inclinada para subir no ônibus (+Z voltado ao jogador)
  const rampHyp = Math.hypot(RAMP_LENGTH, BUS_HEIGHT);
  const rampAngle = Math.atan2(BUS_HEIGHT, RAMP_LENGTH);
  const rampDeckGeo = trackG(pool, new THREE.BoxGeometry(BUS_WIDTH, 0.24, rampHyp));
  const rampSideGeo = trackG(pool, new THREE.BoxGeometry(0.18, 0.45, rampHyp));
  const rampBaseGeo = trackG(pool, new THREE.BoxGeometry(BUS_WIDTH - 0.1, BUS_HEIGHT * 0.45, RAMP_LENGTH * 0.42));
  const rampArrowGeo = trackG(pool, new THREE.ConeGeometry(0.38, 0.58, 4));
  rampArrowGeo.rotateX(-Math.PI / 2);
  const rampDeckMat = trackM(
    pool,
    new THREE.MeshStandardMaterial({
      map: textures.hazard,
      roughness: 0.48,
      metalness: 0.15,
    })
  );
  const rampSideMat = trackM(
    pool,
    new THREE.MeshStandardMaterial({
      color: '#4ADE80',
      emissive: '#16A34A',
      emissiveIntensity: 0.35,
      roughness: 0.3,
    })
  );
  const rampBaseMat = trackM(
    pool,
    new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.7 })
  );
  const rampArrowMat = trackM(
    pool,
    new THREE.MeshBasicMaterial({ color: '#FDE047' })
  );

  // --- Turbo & Poderzinhos shared assets ---
  const turboCoreGeo = trackG(pool, new THREE.OctahedronGeometry(0.68, 0));
  const turboCoreMat = trackM(
    pool,
    new THREE.MeshStandardMaterial({
      color: '#FDE047',
      emissive: '#FACC15',
      emissiveIntensity: 0.85,
      metalness: 0.8,
      roughness: 0.1,
    })
  );
  const turboR1Geo = trackG(pool, new THREE.TorusGeometry(0.95, 0.08, 8, 24));
  const turboR1Mat = trackM(
    pool,
    new THREE.MeshBasicMaterial({ color: '#38BDF8', transparent: true, opacity: 0.9 })
  );
  const turboR2Geo = trackG(pool, new THREE.TorusGeometry(1.12, 0.06, 8, 24));
  const turboR2Mat = trackM(
    pool,
    new THREE.MeshBasicMaterial({ color: '#FF5E7E', transparent: true, opacity: 0.85 })
  );

  // Materiais dos novos poderzinhos
  const jetBodyMat = trackM(
    pool,
    new THREE.MeshStandardMaterial({
      color: '#F97316',
      emissive: '#EA580C',
      emissiveIntensity: 0.45,
      metalness: 0.5,
      roughness: 0.2,
    })
  );
  const jetWingMatP = trackM(
    pool,
    new THREE.MeshStandardMaterial({
      color: '#38BDF8',
      emissive: '#0284C7',
      emissiveIntensity: 0.55,
      metalness: 0.5,
      roughness: 0.2,
    })
  );
  const magnetMatRed = trackM(
    pool,
    new THREE.MeshStandardMaterial({
      color: '#EF4444',
      emissive: '#DC2626',
      emissiveIntensity: 0.42,
      roughness: 0.25,
      metalness: 0.4,
    })
  );
  const magnetMatSilver = trackM(
    pool,
    new THREE.MeshStandardMaterial({ color: '#F8FAFC', metalness: 0.85, roughness: 0.18 })
  );
  const shieldCoreMat = trackM(
    pool,
    new THREE.MeshStandardMaterial({
      color: '#38BDF8',
      emissive: '#0EA5E9',
      emissiveIntensity: 0.65,
      transparent: true,
      opacity: 0.82,
      metalness: 0.4,
      roughness: 0.12,
    })
  );
  const sneakerMatGreen = trackM(
    pool,
    new THREE.MeshStandardMaterial({
      color: '#22C55E',
      emissive: '#16A34A',
      emissiveIntensity: 0.5,
      roughness: 0.28,
      metalness: 0.25,
    })
  );
  const puRingGeo = trackG(pool, new THREE.TorusGeometry(0.96, 0.075, 8, 24));
  const puTankGeo = trackG(pool, new THREE.CylinderGeometry(0.19, 0.19, 0.82, 10));
  const puWingGeo = trackG(pool, new THREE.BoxGeometry(1.4, 0.14, 0.4));
  const puMagGeo = trackG(pool, new THREE.TorusGeometry(0.46, 0.16, 10, 18, Math.PI));
  const puMagTipGeo = trackG(pool, new THREE.BoxGeometry(0.3, 0.28, 0.3));
  const puShieldGeo = trackG(pool, new THREE.IcosahedronGeometry(0.58, 1));
  const puShoeBaseGeo = trackG(pool, new THREE.BoxGeometry(0.48, 0.26, 0.92));
  const puShoeTopGeo = trackG(pool, new THREE.BoxGeometry(0.46, 0.34, 0.5));
  const puArrowUpGeo = trackG(pool, new THREE.ConeGeometry(0.28, 0.46, 4));

  const createHighObstacle = (variant: number): THREE.Group => {
    const g = new THREE.Group();
    if (theme.highObsStyle === 'tnt' && tntGeo && tntMat) {
      const block = new THREE.Mesh(tntGeo, tntMat);
      block.position.y = 1.08;
      block.castShadow = true;
      block.receiveShadow = true;
      g.add(block);
      return g;
    }
    if (theme.highObsStyle === 'iceBlock' && iceGeo && iceSpikeGeo && iceMat) {
      const glacier = new THREE.Mesh(iceGeo, iceMat);
      glacier.position.y = 1.2;
      glacier.castShadow = true;
      g.add(glacier);
      const spike = new THREE.Mesh(iceSpikeGeo, iceMat);
      spike.position.set(0, 2.95, 0);
      g.add(spike);
      return g;
    }
    if (theme.highObsStyle === 'barrier' || theme.highObsStyle === 'archBlock') {
      const bodyMat = paintMats[variant % paintMats.length];
      const base = new THREE.Mesh(barrierBaseGeo, bodyMat);
      base.position.y = 1.08;
      base.castShadow = true;
      base.receiveShadow = true;
      g.add(base);
      const plate = new THREE.Mesh(barrierPlateGeo, hazardMat);
      plate.position.y = 1.42;
      g.add(plate);
      [-0.75, 0.75].forEach((x) => {
        const lamp = new THREE.Mesh(barrierLampGeo, warnLampMat);
        lamp.position.set(x, 2.3, 0);
        g.add(lamp);
      });
      return g;
    }
    // Carro esportivo / SUV 3D
    const paintMat = paintMats[variant % paintMats.length];
    const chassis = new THREE.Mesh(carChassisGeo, paintMat);
    chassis.position.y = 0.76;
    chassis.castShadow = true;
    chassis.receiveShadow = true;
    g.add(chassis);
    const cabin = new THREE.Mesh(carCabinGeo, paintMat);
    cabin.position.set(0, 1.48, 0.12);
    cabin.castShadow = true;
    g.add(cabin);
    const glass = new THREE.Mesh(carGlassGeo, glassMat);
    glass.position.set(0, 1.46, 0.12);
    g.add(glass);
    [
      [-0.98, 0.36, -1.15],
      [0.98, 0.36, -1.15],
      [-0.98, 0.36, 1.15],
      [0.98, 0.36, 1.15],
    ].forEach(([wx, wy, wz]) => {
      const wheel = new THREE.Mesh(carWheelGeo, wheelMat);
      wheel.position.set(wx, wy, wz);
      g.add(wheel);
      const rim = new THREE.Mesh(carRimGeo, rimMat);
      rim.position.set(wx, wy, wz);
      g.add(rim);
    });
    [-0.66, 0.66].forEach((lx) => {
      const tail = new THREE.Mesh(carTailGeo, tailLightMat);
      tail.position.set(lx, 0.84, 1.82);
      g.add(tail);
    });
    return g;
  };

  const createLowObstacle = (): THREE.Group => {
    const g = new THREE.Group();
    [-0.95, 0.95].forEach((x) => {
      const leg = new THREE.Mesh(lowLegGeo, lowLegMat);
      leg.position.set(x, 0.52, 0);
      leg.castShadow = true;
      g.add(leg);
    });
    const bar = new THREE.Mesh(lowBarGeo, hazardMat);
    bar.position.y = 0.82;
    bar.castShadow = true;
    g.add(bar);
    const arrow = new THREE.Mesh(lowArrowGeo, lowArrowMat);
    arrow.position.y = 1.52;
    arrow.name = 'jumpHint';
    g.add(arrow);
    return g;
  };

  const createCoin = (): THREE.Group => {
    const g = new THREE.Group();
    switch (theme.coinStyle) {
      case 'ring': {
        const ring = new THREE.Mesh(coinRingGeo, coinRingMat);
        ring.castShadow = true;
        g.add(ring);
        break;
      }
      case 'gem': {
        const gem = new THREE.Mesh(coinGemGeo, coinGemMat);
        gem.scale.set(0.82, 1.15, 0.82);
        gem.castShadow = true;
        g.add(gem);
        break;
      }
      case 'ball': {
        const ball = new THREE.Mesh(coinBallGeo, coinBallMat);
        ball.castShadow = true;
        g.add(ball);
        const belt = new THREE.Mesh(coinBallBeltGeo, coinBallBeltMat);
        g.add(belt);
        break;
      }
      case 'star': {
        const star = new THREE.Mesh(coinStarGeo, coinStarMat);
        star.scale.set(1.05, 1.05, 0.42);
        star.castShadow = true;
        g.add(star);
        break;
      }
      case 'coin':
      default: {
        const coin = new THREE.Mesh(coinCylGeo, coinGoldMat);
        coin.castShadow = true;
        g.add(coin);
        const rim = new THREE.Mesh(coinRimGeo, coinRimMat);
        rim.position.z = 0.07;
        g.add(rim);
        const rim2 = new THREE.Mesh(coinRimGeo, coinRimMat);
        rim2.position.z = -0.07;
        g.add(rim2);
        break;
      }
    }
    return g;
  };

  const createBusObstacle = (variant: number, hasRamp: boolean): THREE.Group => {
    const g = new THREE.Group();
    const bMat = busBodyMats[variant % busBodyMats.length];

    // Corpo principal do ônibus
    const body = new THREE.Mesh(busBodyGeo, bMat);
    body.position.y = (BUS_HEIGHT - 0.32) / 2 + 0.32;
    body.castShadow = true;
    body.receiveShadow = true;
    g.add(body);

    // Faixa branca lateral estilizada
    const stripe = new THREE.Mesh(busStripeGeo, busStripeMat);
    stripe.position.y = 1.05;
    g.add(stripe);

    // Janelas panorâmicas laterais
    const sideWins = new THREE.Mesh(busWindowSideGeo, glassMat);
    sideWins.position.y = 1.78;
    g.add(sideWins);

    // Para-brisa frontal (+Z voltado ao jogador) e traseiro (-Z)
    [BUS_LENGTH / 2 + 0.01, -BUS_LENGTH / 2 - 0.01].forEach((wz, idx) => {
      const ws = new THREE.Mesh(busWindshieldGeo, glassMat);
      ws.position.set(0, 1.78, wz);
      g.add(ws);

      const sign = new THREE.Mesh(busSignGeo, busSignMat);
      sign.position.set(0, 2.34, wz + (idx === 0 ? 0.02 : -0.02));
      g.add(sign);

      [-0.72, 0.72].forEach((lx) => {
        const lamp = new THREE.Mesh(busLightGeo, idx === 0 ? busHeadlightMat : tailLightMat);
        lamp.position.set(lx, 0.76, wz + (idx === 0 ? 0.02 : -0.02));
        g.add(lamp);
      });
    });

    // Teto plano claro com faixa dourada (deixa óbvio que dá pra correr por cima!)
    const roof = new THREE.Mesh(busRoofGeo, busRoofMat);
    roof.position.y = BUS_HEIGHT - 0.08;
    roof.receiveShadow = true;
    g.add(roof);

    const roofLane = new THREE.Mesh(busRoofLaneGeo, busRoofLaneMat);
    roofLane.position.y = BUS_HEIGHT + 0.01;
    g.add(roofLane);

    // 6 rodas (3 pares)
    const wheelZs = [-BUS_LENGTH * 0.34, 0, BUS_LENGTH * 0.34];
    for (const wz of wheelZs) {
      [-BUS_WIDTH / 2 - 0.06, BUS_WIDTH / 2 + 0.06].forEach((wx) => {
        const wheel = new THREE.Mesh(busWheelGeo, wheelMat);
        wheel.position.set(wx, 0.46, wz);
        g.add(wheel);
        const rim = new THREE.Mesh(busRimGeo, rimMat);
        rim.position.set(wx, 0.46, wz);
        g.add(rim);
      });
    }

    // Rampa acoplada na frente (+Z) para subir correndo!
    if (hasRamp) {
      const rampCenterZ = BUS_LENGTH / 2 + RAMP_LENGTH / 2;
      const rampCenterY = BUS_HEIGHT / 2 - 0.08;

      const deck = new THREE.Mesh(rampDeckGeo, rampDeckMat);
      deck.position.set(0, rampCenterY, rampCenterZ);
      deck.rotation.x = rampAngle;
      deck.castShadow = true;
      deck.receiveShadow = true;
      g.add(deck);

      [-BUS_WIDTH / 2, BUS_WIDTH / 2].forEach((sx) => {
        const rail = new THREE.Mesh(rampSideGeo, rampSideMat);
        rail.position.set(sx, rampCenterY + 0.14, rampCenterZ);
        rail.rotation.x = rampAngle;
        g.add(rail);
      });

      const support = new THREE.Mesh(rampBaseGeo, rampBaseMat);
      support.position.set(0, (BUS_HEIGHT * 0.45) / 2, BUS_LENGTH / 2 + RAMP_LENGTH * 0.22);
      g.add(support);

      // Setas luminosas indicando "SUBA AQUI!"
      [0.28, 0.58, 0.86].forEach((t, ai) => {
        const arrow = new THREE.Mesh(rampArrowGeo, rampArrowMat);
        const az = BUS_LENGTH / 2 + RAMP_LENGTH * (1 - t);
        const ay = BUS_HEIGHT * t + 0.34;
        arrow.position.set(0, ay, az);
        arrow.rotation.x = rampAngle - Math.PI / 2;
        arrow.name = `rampArrow${ai}`;
        g.add(arrow);
      });
    }

    return g;
  };

  const createTurbo = (): THREE.Group => {
    const g = new THREE.Group();
    const core = new THREE.Mesh(turboCoreGeo, turboCoreMat);
    core.scale.set(0.75, 1.35, 0.75);
    g.add(core);
    const r1 = new THREE.Mesh(turboR1Geo, turboR1Mat);
    r1.name = 'ring1';
    g.add(r1);
    const r2 = new THREE.Mesh(turboR2Geo, turboR2Mat);
    r2.rotation.x = Math.PI / 2;
    r2.name = 'ring2';
    g.add(r2);
    return g;
  };

  const createPowerUp = (type: PowerUpType): THREE.Group => {
    if (type === 'turbo') return createTurbo();

    const g = new THREE.Group();
    const ringMat =
      type === 'jetpack'
        ? turboR2Mat
        : type === 'magnet'
        ? magnetMatRed
        : type === 'shield'
        ? turboR1Mat
        : sneakerMatGreen;
    const ring = new THREE.Mesh(puRingGeo, ringMat);
    ring.name = 'ring1';
    g.add(ring);

    const ring2 = new THREE.Mesh(turboR2Geo, type === 'jetpack' ? turboCoreMat : ringMat);
    ring2.rotation.x = Math.PI / 2;
    ring2.name = 'ring2';
    g.add(ring2);

    if (type === 'jetpack') {
      const wing = new THREE.Mesh(puWingGeo, jetWingMatP);
      wing.position.set(0, 0.16, 0);
      g.add(wing);
      [-0.24, 0.24].forEach((tx) => {
        const tank = new THREE.Mesh(puTankGeo, jetBodyMat);
        tank.position.set(tx, -0.02, 0);
        g.add(tank);
      });
    } else if (type === 'magnet') {
      const mag = new THREE.Mesh(puMagGeo, magnetMatRed);
      mag.rotation.z = Math.PI;
      mag.position.y = 0.08;
      g.add(mag);
      [-0.46, 0.46].forEach((mx) => {
        const tip = new THREE.Mesh(puMagTipGeo, magnetMatSilver);
        tip.position.set(mx, 0.2, 0);
        g.add(tip);
      });
    } else if (type === 'shield') {
      const sh = new THREE.Mesh(puShieldGeo, shieldCoreMat);
      g.add(sh);
    } else {
      // Tênis Super Pulo
      const shoe = new THREE.Mesh(puShoeBaseGeo, sneakerMatGreen);
      shoe.position.set(0, -0.14, 0);
      g.add(shoe);
      const top = new THREE.Mesh(puShoeTopGeo, busStripeMat);
      top.position.set(0, 0.1, -0.14);
      g.add(top);
      const arr = new THREE.Mesh(puArrowUpGeo, turboCoreMat);
      arr.position.set(0, 0.56, 0);
      g.add(arr);
    }

    return g;
  };

  return { createHighObstacle, createBusObstacle, createLowObstacle, createCoin, createTurbo, createPowerUp };
}
