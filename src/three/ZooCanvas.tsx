import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { createZooTextures } from './textures';
import { createZooEnvironment } from './environment';
import {
  createDeer,
  createElephant,
  createGiraffe,
  createHorse,
  createRabbit,
  createTiger,
  createZookeeper,
  AnimatedEntity,
} from './animals3d';

export type ZooSceneMode =
  | 'INTRO'
  | 'STORY'
  | 'MAP'
  | 'ZONE_1'
  | 'ZONE_2'
  | 'ZONE_3'
  | 'EXIT';

interface ZooCanvasProps {
  mode: ZooSceneMode;
  dialogueStep: number;
  foundSpots: Record<string, boolean>;
  introReplayKey: number;
  onEntityClick: (id: string, label: string, isSearchSpot: boolean) => void;
}

const CAMERA_PRESETS: Record<
  Exclude<ZooSceneMode, 'INTRO'>,
  { pos: [number, number, number]; target: [number, number, number] }
> = {
  // Slide 2: Frame realistic Zookeeper cleanly in upper-center above dialogue panel
  STORY: {
    pos: [0.9, 2.55, 10.6],
    target: [-0.85, 1.25, 5.2],
  },
  // Slide 3: Elevated scenic aerial overview of the whole sunny zoo
  MAP: {
    pos: [0, 26, 22],
    target: [0, 0, -6.5],
  },
  // Zone 1: Left grassy paddock (Horse, Deer, Rabbits)
  ZONE_1: {
    pos: [-1.2, 4.8, 5.8],
    target: [-10.2, 1.15, -3.5],
  },
  // Zone 2: Right sandy yard & sparkling water pool (Elephant)
  ZONE_2: {
    pos: [1.4, 4.8, 5.4],
    target: [10.4, 1.85, -3.2],
  },
  // Zone 3: Right rear sculpted rock outcrop (Tiger)
  ZONE_3: {
    pos: [1.2, 5.2, -9.2],
    target: [10.8, 2.5, -19.8],
  },
  // Exit Celebration: Golden key glowing inside the open entrance plaza
  EXIT: {
    pos: [0, 4.8, 17.5],
    target: [0, 2.9, 6.2],
  },
};

// Reusable math objects outside render loop (zero GC)
const _targetPos = new THREE.Vector3();
const _targetLook = new THREE.Vector3();
const _currentLook = new THREE.Vector3(0, 3.4, 10);
const _pointer = new THREE.Vector2();

export function ZooCanvas({
  mode,
  dialogueStep,
  foundSpots,
  introReplayKey,
  onEntityClick,
}: ZooCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [webglError, setWebglError] = useState(false);

  // Store latest props in refs so WebGL context stays alive across state updates
  const modeRef = useRef<ZooSceneMode>(mode);
  const dialogueStepRef = useRef<number>(dialogueStep);
  const foundSpotsRef = useRef<Record<string, boolean>>(foundSpots);
  const onEntityClickRef = useRef(onEntityClick);
  const introTimerRef = useRef(0);

  modeRef.current = mode;
  dialogueStepRef.current = dialogueStep;
  foundSpotsRef.current = foundSpots;
  onEntityClickRef.current = onEntityClick;

  useEffect(() => {
    if (mode === 'INTRO') {
      introTimerRef.current = 0;
    }
  }, [mode, introReplayKey]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // Software WebGL guard (read from GPU renderer string only)
    const isSoftwareGl = (() => {
      try {
        const probe = document.createElement('canvas').getContext('webgl2');
        if (!probe) return true;
        const ext = probe.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
        const gpu = String(probe.getParameter(param));
        probe.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setSize(container.clientWidth || 1280, container.clientHeight || 720);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglError(true);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x9bd3f7);
    scene.fog = new THREE.FogExp2(0xdbeffb, 0.0065);

    // Studio environment reflections (PMREM RoomEnvironment)
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envRT = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(
      48,
      (container.clientWidth || 1280) / (container.clientHeight || 720),
      0.2,
      260
    );
    camera.position.set(0, 8.8, 36.5);
    _currentLook.set(0, 4.2, 11);
    camera.lookAt(_currentLook);

    // Cheerful sunny morning daylight 3-point lighting rig (realistic shadows + warm joyful bounce)
    const hemiLight = new THREE.HemisphereLight(0xbde6ff, 0x628c42, 1.0);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(0xfff3d1, 2.4);
    sunLight.position.set(22, 34, 24);
    sunLight.castShadow = !isSoftwareGl;
    sunLight.shadow.mapSize.width = 2048;
    sunLight.shadow.mapSize.height = 2048;
    sunLight.shadow.camera.near = 4;
    sunLight.shadow.camera.far = 110;
    sunLight.shadow.camera.left = -32;
    sunLight.shadow.camera.right = 32;
    sunLight.shadow.camera.top = 32;
    sunLight.shadow.camera.bottom = -32;
    sunLight.shadow.bias = -0.0005;
    sunLight.shadow.normalBias = 0.03;
    scene.add(sunLight);

    const rimLight = new THREE.DirectionalLight(0xd2ebff, 0.65);
    rimLight.position.set(-20, 14, -22);
    scene.add(rimLight);

    // Procedural Textures & Connected 3D Environment
    const textures = createZooTextures(renderer.capabilities.getMaxAnisotropy());
    const env = createZooEnvironment(textures);
    scene.add(env.group);

    // Build all animated 3D animals inside their safe enclosures
    const entities: Record<string, AnimatedEntity> = {};

    // Elephant in Right-Front Water Pool Yard
    const elephant = createElephant(textures);
    elephant.group.position.set(11.4, 0, -4.6);
    elephant.group.rotation.y = -0.95;
    scene.add(elephant.group);
    entities.gajah = elephant;

    // Giraffe in Left-Rear stretching up to tall tree leaves
    const giraffe = createGiraffe(textures);
    giraffe.group.position.set(-9.2, 0, -20.5);
    giraffe.group.rotation.y = -0.55;
    scene.add(giraffe.group);
    entities.zirafah = giraffe;

    // Tiger resting gracefully on sculpted rock platform in Right-Rear
    const tiger = createTiger(textures);
    tiger.group.position.set(11.0, 2.06, -19.8);
    tiger.group.rotation.y = -0.82;
    scene.add(tiger.group);
    entities.harimau = tiger;

    // Two Deer (stag with antlers + doe) grazing softly in Left-Front paddock
    const deer1 = createDeer(textures, 0.0, true);
    deer1.group.position.set(-12.8, 0, -7.2);
    deer1.group.rotation.y = 0.9;
    scene.add(deer1.group);
    entities.rusa1 = deer1;

    const deer2 = createDeer(textures, 2.2, false);
    deer2.group.position.set(-14.2, 0, -4.5);
    deer2.group.rotation.y = 1.25;
    scene.add(deer2.group);
    entities.rusa2 = deer2;

    // Brown Horse walking smoothly around Left-Front grassy paddock
    const horse = createHorse(textures, -10.4, -3.2);
    scene.add(horse.group);
    entities.kuda = horse;

    // Wild-tinted Rabbits hopping around carrots in Left-Front meadow
    const rabbit1 = createRabbit(textures, 0xffffff, -8.2, -0.5, 0.0);
    const rabbit2 = createRabbit(textures, 0xd6c7b4, -7.2, -1.6, 2.1);
    const rabbit3 = createRabbit(textures, 0xe8e2d8, -9.1, -1.3, 4.0);
    scene.add(rabbit1.group, rabbit2.group, rabbit3.group);
    entities.arnab1 = rabbit1;
    entities.arnab2 = rabbit2;
    entities.arnab3 = rabbit3;

    // Friendly 3D Zookeeper standing near the entrance plaza (Slide 2 star!)
    const zookeeper = createZookeeper(textures);
    zookeeper.group.position.set(-0.9, 0, 5.2);
    zookeeper.group.rotation.y = 0.42;
    scene.add(zookeeper.group);
    entities.zookeeper = zookeeper;

    // Clickable targets list
    const clickTargets: THREE.Object3D[] = [
      elephant.group,
      giraffe.group,
      tiger.group,
      deer1.group,
      deer2.group,
      horse.group,
      rabbit1.group,
      rabbit2.group,
      rabbit3.group,
      zookeeper.group,
      ...env.searchSpots.map((s) => s.mesh),
    ];

    const raycaster = new THREE.Raycaster();
    const handlePointerDown = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      _pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      _pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(_pointer, camera);
      const hits = raycaster.intersectObjects(clickTargets, true);
      if (hits.length > 0) {
        const hit = hits[0].object;
        const id = hit.userData.clickableId as string | undefined;
        const label = hit.userData.clickableLabel as string | undefined;
        const isSpot = Boolean(hit.userData.isSearchSpot);
        if (id && label) {
          // Play lively visual reaction on clicked animal
          Object.entries(entities).forEach(([key, ent]) => {
            if (key.startsWith(id) && ent.triggerReact) {
              ent.triggerReact();
            }
          });
          onEntityClickRef.current(id, label, isSpot);
        }
      }
    };
    renderer.domElement.addEventListener('pointerdown', handlePointerDown);

    // Subtle pointer hover cursor
    const handlePointerMove = (e: PointerEvent) => {
      if (isSoftwareGl) return;
      const rect = renderer.domElement.getBoundingClientRect();
      _pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      _pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(_pointer, camera);
      const hits = raycaster.intersectObjects(clickTargets, true);
      renderer.domElement.style.cursor = hits.length > 0 ? 'pointer' : 'default';
    };
    renderer.domElement.addEventListener('pointermove', handlePointerMove);

    // Resize observer
    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Continuous Animation Loop with software WebGL pacing
    let disposed = false;
    let frameId = 0;
    const clock = new THREE.Clock();
    let elapsedTotal = 0;
    let gateOpenProgress = 0;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function step() {
      if (disposed) return;
      const dt = Math.min(0.05, clock.getDelta());
      elapsedTotal += dt;

      const activeMode = modeRef.current;

      // Sync search spot visibility
      env.searchSpots.forEach((s) => {
        s.found = Boolean(foundSpotsRef.current[s.id]);
      });

      // Zookeeper dialogue posture
      zookeeper.setDialogueStep(dialogueStepRef.current);
      zookeeper.group.visible = true;

      // Show big floating Golden Key only during Exit celebration
      env.goldenKeyWorld.visible = activeMode === 'EXIT';

      // Camera Choreography
      if (activeMode === 'INTRO') {
        introTimerRef.current += dt;
        const t = introTimerRef.current;
        // Phase 1 (0 -> 2.2s): Wide cinematic view zooming gently toward closed gate
        // Phase 2 (1.8 -> 4.6s): Both double gates smoothly swing open!
        const gateTarget = THREE.MathUtils.clamp((t - 1.5) / 2.6, 0, 1);
        gateOpenProgress = THREE.MathUtils.damp(gateOpenProgress, gateTarget, 3.2, dt);

        if (t < 2.2) {
          const u = THREE.MathUtils.smoothstep(t, 0, 2.2);
          _targetPos.set(0, THREE.MathUtils.lerp(8.2, 5.4, u), THREE.MathUtils.lerp(34, 21.5, u));
          _targetLook.set(0, THREE.MathUtils.lerp(4.4, 3.6, u), 10.5);
        } else if (t < 6.4) {
          // Glide forward smoothly right through the open entrance archway!
          const u = THREE.MathUtils.smoothstep(t, 2.2, 6.4);
          _targetPos.set(
            Math.sin(u * Math.PI) * 0.8,
            THREE.MathUtils.lerp(5.4, 4.9, u),
            THREE.MathUtils.lerp(21.5, 9.2, u)
          );
          _targetLook.set(0, THREE.MathUtils.lerp(3.6, 2.4, u), THREE.MathUtils.lerp(10.5, -10.0, u));
        } else {
          // Gentle scenic welcoming hover showing the full zoo plaza & habitats
          _targetPos.set(Math.sin(elapsedTotal * 0.25) * 1.4, 4.95, 9.4 + Math.cos(elapsedTotal * 0.2) * 0.7);
          _targetLook.set(0, 2.35, -10.0);
        }
      } else {
        // Keep entrance gates gracefully open for all subsequent connected scenes
        gateOpenProgress = THREE.MathUtils.damp(gateOpenProgress, 1, 3.0, dt);
        const preset = CAMERA_PRESETS[activeMode];
        _targetPos.set(preset.pos[0], preset.pos[1], preset.pos[2]);
        _targetLook.set(preset.target[0], preset.target[1], preset.target[2]);
      }

      // Smooth exponential camera damping
      camera.position.x = THREE.MathUtils.damp(camera.position.x, _targetPos.x, 3.2, dt);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, _targetPos.y, 3.2, dt);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, _targetPos.z, 3.2, dt);

      _currentLook.x = THREE.MathUtils.damp(_currentLook.x, _targetLook.x, 3.8, dt);
      _currentLook.y = THREE.MathUtils.damp(_currentLook.y, _targetLook.y, 3.8, dt);
      _currentLook.z = THREE.MathUtils.damp(_currentLook.z, _targetLook.z, 3.8, dt);
      camera.lookAt(_currentLook);

      // Update environment & all animated 3D animals
      env.update(elapsedTotal, dt, gateOpenProgress);
      Object.values(entities).forEach((ent) => ent.update(elapsedTotal, dt));

      renderer.render(scene, camera);

      if (isSoftwareGl) afterDraw(step);
      else frameId = requestAnimationFrame(step);
    }

    step();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('pointerdown', handlePointerDown);
      renderer.domElement.removeEventListener('pointermove', handlePointerMove);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      envRT.dispose();
      textures.dispose();
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m.dispose());
          } else {
            obj.material.dispose();
          }
        }
      });
      renderer.dispose();
    };
  }, []);

  if (webglError) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-[#D8F0FF] p-8 text-center">
        <div className="max-w-md rounded-3xl border-2 border-[#E4DEC9] bg-white p-6 shadow-lg">
          <h2 className="font-display text-2xl font-extrabold text-[#15803D]">
            Selamat Datang ke Zoo!
          </h2>
          <p className="mt-2 text-sm text-[#4B5848]">
            Paparan 3D memerlukan sokongan WebGL. Sila muat semula halaman atau guna pelayar moden.
          </p>
        </div>
      </div>
    );
  }

  return <div ref={containerRef} className="h-full w-full" />;
}
