import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { BellRing } from 'lucide-react';
import {
  HERO_DISHES,
  HERO_DISH_ORDER,
  buildQuickBiteStage,
  type HeroDishId,
  type QuickBiteStageAssets,
} from './hero3d/buildQuickBiteStage';

export type CameraViewMode = 'orbit' | 'closeup';

interface Hero3DSceneProps {
  curtainDone: boolean;
}

const MACRO_CAMERA_INTRO = {
  pos: [0.14, -0.35, 3.1] as const,
  look: [0.0, 0.04, 0.55] as const,
};

const CAMERA_VIEWS: Record<
  CameraViewMode,
  { pos: [number, number, number]; look: [number, number, number] }
> = {
  orbit: { pos: [0.0, 0.1, 5.0], look: [0.0, 0.04, 0.15] },
  closeup: { pos: [0.04, 0.05, 4.15], look: [0.0, 0.05, 0.55] },
};

// Module-scope reusable math helpers (zero GC in rAF)
const _targetPos = new THREE.Vector3();
const _targetLook = new THREE.Vector3(0.04, -0.02, 0);
const _currentLook = new THREE.Vector3(0.04, -0.02, 0);
const _raycaster = new THREE.Raycaster();
const _pointerNdc = new THREE.Vector2();
const _worldPos = new THREE.Vector3();

export function Hero3DScene({ curtainDone }: Hero3DSceneProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const tooltipRef = useRef<HTMLDivElement | null>(null);

  const [selectedDish, setSelectedDish] = useState<HeroDishId>('chai');
  const [hoveredDish, setHoveredDish] = useState<HeroDishId | null>(null);
  const [viewMode, setViewMode] = useState<CameraViewMode>('orbit');
  const [webglFailed, setWebglFailed] = useState(false);

  const selectedDishRef = useRef<HeroDishId>('chai');
  const viewModeRef = useRef<CameraViewMode>('orbit');
  const curtainDoneRef = useRef<boolean>(curtainDone);
  const stageRef = useRef<QuickBiteStageAssets | null>(null);
  const targetOrbitOffsetRef = useRef<number>(0);
  const pingImpulseRef = useRef<{ active: boolean; startMs: number; boostApplied: boolean }>({
    active: false,
    startMs: 0,
    boostApplied: false,
  });

  useEffect(() => {
    curtainDoneRef.current = curtainDone;
  }, [curtainDone]);

  useEffect(() => {
    viewModeRef.current = viewMode;
  }, [viewMode]);

  const selectDish = (dishId: HeroDishId, triggerPulse = true) => {
    setSelectedDish(dishId);
    selectedDishRef.current = dishId;

    const stage = stageRef.current;
    if (stage) {
      stage.updatePassTexture(dishId, triggerPulse);
      // Rotate orbital halo smoothly so selected artifact rests at left-flank spotlight
      const desiredSpotAngle = Math.PI * 0.94;
      const base = stage.artifacts[dishId].baseAngle;
      targetOrbitOffsetRef.current = desiredSpotAngle - base;
    }

    if (triggerPulse) {
      pingImpulseRef.current = {
        active: true,
        startMs: performance.now(),
        boostApplied: true,
      };
    }
  };

  const handleTriggerPing = () => {
    stageRef.current?.updatePassTexture(selectedDishRef.current, true);
    pingImpulseRef.current = {
      active: true,
      startMs: performance.now(),
      boostApplied: true,
    };
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = (() => {
      const probeCanvas = document.createElement('canvas');
      const gl = probeCanvas.getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
        preserveDrawingBuffer: isSoftwareGl,
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 1.75),
    );
    renderer.setClearColor(0x000000, 0);

    const width = container.clientWidth || 560;
    const height = container.clientHeight || 520;
    renderer.setSize(width, height);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.touchAction = 'pan-y';
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglFailed(true);
    };
    const onContextRestored = () => {
      setWebglFailed(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    const scene = new THREE.Scene();
    const assets = buildQuickBiteStage(renderer.capabilities.getMaxAnisotropy());
    stageRef.current = assets;
    scene.environment = assets.envTexture;
    scene.add(assets.rootGroup);

    const aspect = width / Math.max(height, 1);
    const camera = new THREE.PerspectiveCamera(46, aspect, 0.1, 50);
    const initAspectScale = aspect < 1.02 ? 1.18 : 1.0;
    const initCam = curtainDoneRef.current ? CAMERA_VIEWS.orbit : MACRO_CAMERA_INTRO;
    camera.position.set(
      initCam.pos[0],
      initCam.pos[1],
      initCam.pos[2] * initAspectScale,
    );
    _currentLook.set(initCam.look[0], initCam.look[1], initCam.look[2]);
    camera.lookAt(_currentLook);

    // 3-Point Warm Espresso-Studio Lighting Rig
    const hemiLight = new THREE.HemisphereLight(0xfff5ea, 0x2a1a16, 1.15);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff1dc, 2.2);
    keyLight.position.set(4.5, 5.2, 5.0);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xff5a4e, 0.95);
    fillLight.position.set(-4.5, 0.5, 3.5);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xf59e0b, 1.25);
    rimLight.position.set(-2.2, 3.4, -4.5);
    scene.add(rimLight);

    // Physics & Interaction Refs (zero React setState inside rAF)
    let targetYaw = 0;
    let targetPitch = 0;
    let currentYaw = 0;
    let currentPitch = 0;
    let yawVelocity = 0;
    let pitchVelocity = 0;
    let currentOrbitOffset = 0;
    let springBounceOffset = 0;
    let springBounceVel = 0;
    let settleRotY = curtainDoneRef.current ? 0 : 0.48;
    let settleRotVel = 0;
    let wasCurtainDone = curtainDoneRef.current;

    let isDragging = false;
    let pointerTravel = 0;
    let dragStartX = 0;
    let dragStartY = 0;
    let prevX = 0;
    let prevY = 0;
    let baseYaw = 0;
    let basePitch = 0;
    let currentHoverId: HeroDishId | null = null;
    let lastRaycastMs = 0;

    const canvasEl = renderer.domElement;

    const runRaycast = (clientX: number, clientY: number): HeroDishId | null => {
      const rect = canvasEl.getBoundingClientRect();
      _pointerNdc.x = ((clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
      _pointerNdc.y = -((clientY - rect.top) / Math.max(rect.height, 1)) * 2 + 1;
      _raycaster.setFromCamera(_pointerNdc, camera);
      const hits = _raycaster.intersectObjects(assets.raycastTargets, false);
      if (hits.length > 0) {
        return (hits[0].object.userData.dishId as HeroDishId) ?? null;
      }
      return null;
    };

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      pointerTravel = 0;
      dragStartX = e.clientX;
      dragStartY = e.clientY;
      prevX = e.clientX;
      prevY = e.clientY;
      baseYaw = targetYaw;
      basePitch = targetPitch;
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvasEl.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
      const ny = ((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2 - 1;

      if (isDragging) {
        pointerTravel += Math.hypot(e.clientX - prevX, e.clientY - prevY);
        const dx = (e.clientX - dragStartX) / Math.max(rect.width, 1);
        const dy = (e.clientY - dragStartY) / Math.max(rect.height, 1);
        const stepX = (e.clientX - prevX) / Math.max(rect.width, 1);
        const stepY = (e.clientY - prevY) / Math.max(rect.height, 1);
        yawVelocity = stepX * 14;
        pitchVelocity = stepY * 9;
        targetYaw = THREE.MathUtils.clamp(baseYaw + dx * 2.2, -1.15, 1.15);
        targetPitch = THREE.MathUtils.clamp(basePitch + dy * 1.1, -0.42, 0.42);
        prevX = e.clientX;
        prevY = e.clientY;
      } else if (e.pointerType === 'mouse') {
        targetYaw = nx * 0.24;
        targetPitch = ny * 0.14;

        const now = performance.now();
        if (now - lastRaycastMs > 32) {
          lastRaycastMs = now;
          const hitId = runRaycast(e.clientX, e.clientY);
          if (hitId !== currentHoverId) {
            currentHoverId = hitId;
            setHoveredDish(hitId);
            canvasEl.style.cursor = hitId ? 'pointer' : 'grab';
          }
        }
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (isDragging && pointerTravel < 8) {
        const hitId = runRaycast(e.clientX, e.clientY);
        if (hitId) {
          selectDish(hitId, true);
        }
      }
      isDragging = false;
    };

    const onPointerLeave = () => {
      isDragging = false;
      targetYaw = 0;
      targetPitch = 0;
      if (currentHoverId !== null) {
        currentHoverId = null;
        setHoveredDish(null);
        canvasEl.style.cursor = 'grab';
      }
    };

    canvasEl.addEventListener('pointerdown', onPointerDown);
    canvasEl.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    canvasEl.addEventListener('pointerleave', onPointerLeave);

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 560;
      const h = container.clientHeight || 520;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      renderer.render(scene, camera);
    };

    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);
    window.addEventListener('resize', handleResize);

    const startMs = performance.now();
    let prevMs = startMs;
    let frameId = 0;
    let disposed = false;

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
          frameId = window.setTimeout(cb, 24);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    const tick = () => {
      if (disposed) return;
      const nowMs = performance.now();
      const rawDt = Math.max(0.001, (nowMs - prevMs) / 1000);
      const dt = Math.min(rawDt, 0.033);
      const camDt = Math.min(rawDt, 0.14);
      const elapsed = (nowMs - startMs) / 1000;
      prevMs = nowMs;

      const damp = 1 - Math.exp(-9 * dt);

      if (!isDragging) {
        targetYaw = THREE.MathUtils.clamp(targetYaw + yawVelocity * dt, -1.15, 1.15);
        targetPitch = THREE.MathUtils.clamp(targetPitch + pitchVelocity * dt, -0.42, 0.42);
        const friction = Math.exp(-5.5 * dt);
        yawVelocity *= friction;
        pitchVelocity *= friction;
      }

      currentYaw = THREE.MathUtils.lerp(currentYaw, targetYaw, damp);
      currentPitch = THREE.MathUtils.lerp(currentPitch, targetPitch, damp);

      if (curtainDoneRef.current && !wasCurtainDone) {
        // Trigger weighted spring impulse as curtain splits open
        wasCurtainDone = true;
        springBounceVel = 2.2;
        settleRotVel = -3.4;
      } else if (!curtainDoneRef.current && wasCurtainDone) {
        // Replay Intro triggered: re-arm macro camera & spring angle behind curtain
        wasCurtainDone = false;
        settleRotY = 0.48;
        settleRotVel = 0;
      }

      if (curtainDoneRef.current) {
        // Underdamped weighted spring rotation settle around 0
        const rotForce = -52 * settleRotY - 10.5 * settleRotVel;
        settleRotVel += rotForce * dt;
        settleRotY += settleRotVel * dt;
      } else {
        settleRotY = THREE.MathUtils.lerp(settleRotY, 0.48, damp);
        settleRotVel = 0;
      }

      // Ping / selection spring impulse & ring wave
      if (pingImpulseRef.current.active) {
        const pingElapsed = (nowMs - pingImpulseRef.current.startMs) / 1000;
        if (pingElapsed < 0.05) {
          springBounceVel = 4.5;
        }
        const t = Math.min(pingElapsed / 0.9, 1);
        assets.pingRing.scale.setScalar(1 + t * 0.78);
        assets.pingMaterial.opacity = Math.sin(t * Math.PI) * 0.72;
        if (t >= 1) {
          pingImpulseRef.current.active = false;
          assets.pingMaterial.opacity = 0;
          assets.pingRing.scale.setScalar(1);
          if (pingImpulseRef.current.boostApplied) {
            pingImpulseRef.current.boostApplied = false;
            assets.updatePassTexture(selectedDishRef.current, false);
          }
        }
      }

      const springForce = -115 * springBounceOffset - 12 * springBounceVel;
      springBounceVel += springForce * dt;
      springBounceOffset += springBounceVel * dt;

      // Apply root transforms
      assets.rootGroup.rotation.y = currentYaw + Math.sin(elapsed * 0.42) * 0.04;
      assets.rootGroup.rotation.x = currentPitch;

      assets.tokenGroup.scale.setScalar(curtainDoneRef.current ? 1 : 0.96);
      assets.tokenGroup.position.y =
        0.1 + springBounceOffset + Math.sin(elapsed * 1.45) * 0.032;
      assets.tokenGroup.rotation.y =
        -0.1 + settleRotY + Math.sin(elapsed * 0.65) * 0.045;
      assets.tokenGroup.rotation.x =
        -0.04 + (curtainDoneRef.current ? 0 : 0.09);

      assets.sheenMesh.position.x = THREE.MathUtils.clamp(currentYaw * 0.42, -0.3, 0.3);
      assets.sheenMesh.position.y = THREE.MathUtils.clamp(-currentPitch * 0.45, -0.3, 0.3);
      assets.sheenMaterial.opacity =
        0.18 + Math.min(Math.abs(currentYaw) + Math.abs(currentPitch), 0.7) * 0.24;

      // Orbital halo & 3 clickable culinary artifacts orbiting cleanly around card flanks
      currentOrbitOffset = THREE.MathUtils.lerp(
        currentOrbitOffset,
        targetOrbitOffsetRef.current,
        1 - Math.exp(-7 * camDt),
      );
      const slowDrift = elapsed * 0.16;

      for (const id of HERO_DISH_ORDER) {
        const entry = assets.artifacts[id];
        const theta = entry.baseAngle + currentOrbitOffset + slowDrift;
        const radiusX = 1.88;
        const radiusY = 1.38;
        entry.group.position.set(
          Math.cos(theta) * radiusX,
          Math.sin(theta) * radiusY + Math.sin(elapsed * 1.8 + entry.baseAngle) * 0.05,
          Math.sin(theta) * 0.14,
        );
        entry.group.rotation.y = Math.sin(elapsed * 0.75 + entry.baseAngle) * 0.28;

        const isHovered = currentHoverId === id;
        const isSelected = selectedDishRef.current === id;
        const targetScale = isHovered ? 1.24 : isSelected ? 1.12 : 0.96;
        entry.currentScale = THREE.MathUtils.lerp(entry.currentScale, targetScale, damp);
        entry.group.scale.setScalar(entry.currentScale);
      }

      assets.updateSteam(elapsed);
      assets.ring2.rotation.z += dt * 0.14;

      // Damped camera sweep: macro (z: 3.1, y: -0.35) -> resting hero framing (z: 5.0, y: 0.1)
      const camAspectScale = camera.aspect < 1.02 ? 1.22 : 1.0;
      const preset = curtainDoneRef.current
        ? CAMERA_VIEWS[viewModeRef.current]
        : MACRO_CAMERA_INTRO;
      _targetPos.set(
        preset.pos[0],
        preset.pos[1],
        preset.pos[2] * camAspectScale,
      );
      _targetLook.set(preset.look[0], preset.look[1], preset.look[2]);
      const camLambda = curtainDoneRef.current ? 7.2 : 14;
      const camAlpha = 1 - Math.exp(-camLambda * camDt);
      camera.position.lerp(_targetPos, camAlpha);
      _currentLook.lerp(_targetLook, camAlpha);
      camera.lookAt(_currentLook);

      // Update floating worldToScreen tooltip coordinates without React setState
      if (currentHoverId && tooltipRef.current) {
        assets.artifacts[currentHoverId].group.getWorldPosition(_worldPos);
        _worldPos.y += 0.62;
        _worldPos.project(camera);
        const w = container.clientWidth || 560;
        const h = container.clientHeight || 520;
        const sx = THREE.MathUtils.clamp(((_worldPos.x + 1) / 2) * w, 90, w - 90);
        const sy = THREE.MathUtils.clamp(((-_worldPos.y + 1) / 2) * h, 40, h - 90);
        tooltipRef.current.style.transform = `translate3d(${sx}px, ${sy}px, 0) translate(-50%, -100%)`;
      }

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      disposed = true;
      stageRef.current = null;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('pointerup', onPointerUp);
      canvasEl.removeEventListener('pointerdown', onPointerDown);
      canvasEl.removeEventListener('pointermove', onPointerMove);
      canvasEl.removeEventListener('pointerleave', onPointerLeave);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener(
        'webglcontextrestored',
        onContextRestored,
      );

      assets.dispose();
      renderer.dispose();
    };
  }, []);

  const activeDishSpec = HERO_DISHES[selectedDish];
  const hoveredSpec = hoveredDish ? HERO_DISHES[hoveredDish] : null;

  return (
    <div
      data-testid="hero-3d-stage"
      data-selected-dish={selectedDish}
      data-view-mode={viewMode}
      className="relative h-[400px] lg:h-[550px] w-full overflow-hidden rounded-3xl border border-white/10 bg-[#14100F]/75 shadow-[0_30px_70px_-20px_rgba(0,0,0,0.85)]"
    >
      {/* Ambient Radial Flame-Red & Saffron Blooms behind WebGL */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 55% 42%, rgba(217, 43, 36, 0.22) 0%, rgba(245, 158, 11, 0.12) 38%, rgba(14, 11, 10, 0) 70%)',
        }}
      />

      {/* Dedicated WebGL Canvas Container */}
      <div
        ref={mountRef}
        aria-label="Interactive 3D QuickBite Smart Pickup Pass and orbiting culinary artifacts"
        className="relative z-10 h-full w-full cursor-grab active:cursor-grabbing"
      />

      {/* Floating Raycast Hover Tooltip (zero backdrop-blur over WebGL) */}
      <div
        ref={tooltipRef}
        aria-hidden={!hoveredSpec}
        className={`pointer-events-none absolute top-0 left-0 z-20 rounded-xl border border-white/15 bg-[#181312]/94 px-3.5 py-2 text-left shadow-xl transition-opacity duration-150 ${
          hoveredSpec ? 'opacity-100' : 'opacity-0'
        }`}
      >
        {hoveredSpec && (
          <>
            <p className="font-display text-xs font-bold text-white whitespace-nowrap">
              {hoveredSpec.name}
            </p>
            <p className="mt-0.5 font-mono-num text-[11px] text-[#F59E0B] whitespace-nowrap">
              ₹{hoveredSpec.priceInr} · ~{hoveredSpec.prepMins} mins · Click to preview
            </p>
          </>
        )}
      </div>

      {/* Top-Left Interactive Hint */}
      <div className="pointer-events-none absolute top-3.5 left-4 z-20 flex items-center gap-2 rounded-full border border-white/10 bg-[#181312]/88 px-3 py-1.5 text-[11px] font-mono-num text-white/75">
        <span>Active: {activeDishSpec.name}</span>
        <span aria-hidden="true" className="text-white/30">
          ·
        </span>
        <span className="text-[#4ADE80] font-bold">₹{activeDishSpec.priceInr}</span>
      </div>

      {/* Graceful WebGL Fallback */}
      {webglFailed && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-[#14100F] p-6">
          <div className="w-full max-w-[250px] rounded-2xl border border-[#E4BA68]/40 bg-[#1B1615] p-5 text-white shadow-xl">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#F59E0B]">
              QUICKBITE PICKUP PASS
            </p>
            <p className="mt-1.5 font-mono-num text-3xl font-bold">#QB-104</p>
            <p className="mt-2 text-sm font-semibold text-white">
              {activeDishSpec.name} · ₹{activeDishSpec.priceInr}
            </p>
            <p className="mt-2 text-xs text-white/70">
              ADCET Chougule&apos;s Cafe · Ready at Counter
            </p>
          </div>
        </div>
      )}

      {/* Bottom Dark Glass HUD Dock (solid rgba surface over WebGL, zero clipping) */}
      <div className="absolute bottom-3 left-1/2 z-20 -translate-x-1/2 flex w-[calc(100%-24px)] max-w-[490px] flex-col items-center gap-1.5 rounded-2xl border border-white/15 bg-[#161211]/95 px-2.5 py-2 shadow-2xl">
        <div
          role="group"
          aria-label="Quick dish pass switcher"
          className="flex flex-wrap items-center justify-center gap-1"
        >
          {HERO_DISH_ORDER.map((id) => {
            const dish = HERO_DISHES[id];
            const active = selectedDish === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => selectDish(id, true)}
                className={`whitespace-nowrap rounded-xl px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                  active
                    ? 'bg-[#D92B24] text-white'
                    : 'text-white/80 hover:bg-white/10 hover:text-white'
                }`}
              >
                {dish.shortLabel}
              </button>
            );
          })}
        </div>

        <div className="h-px w-full bg-white/10" aria-hidden="true" />

        <div
          role="group"
          aria-label="Camera view toggles and ready ping"
          className="flex flex-wrap items-center justify-center gap-1.5"
        >
          {(
            [
              { id: 'orbit', label: 'Full Orbit' },
              { id: 'closeup', label: 'Pass Close-Up' },
            ] as const
          ).map((mode) => {
            const active = viewMode === mode.id;
            return (
              <button
                key={mode.id}
                type="button"
                onClick={() => setViewMode(mode.id)}
                className={`whitespace-nowrap rounded-xl px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                  active
                    ? 'bg-white/18 text-white'
                    : 'text-white/75 hover:bg-white/10 hover:text-white'
                }`}
              >
                {mode.label}
              </button>
            );
          })}

          <button
            type="button"
            onClick={handleTriggerPing}
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl bg-[#F59E0B]/18 border border-[#F59E0B]/35 px-2.5 py-1 text-[11px] font-semibold text-[#FCD34D] transition-colors hover:bg-[#D92B24] hover:border-[#D92B24] hover:text-white"
          >
            <BellRing className="h-3.5 w-3.5" />
            <span>Trigger Ready Ping</span>
          </button>
        </div>
      </div>
    </div>
  );
}
