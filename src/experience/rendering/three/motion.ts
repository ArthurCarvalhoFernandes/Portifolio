
import type { Group } from 'three';

import type {
  OrbitControls
} from 'three/addons/controls/OrbitControls.js';


// 01. Motion configuration

const MOTION = {
  cycleDuration: 25,
  floatingDuration: 6,

  orbitalAmplitude: 14 * Math.PI / 180,
  pointerAmplitude: 10 * Math.PI / 180,

  floatingHeight: 0.08,
  pointerHeight: 0.025,

  damping: 4,
  maxDelta: 0.05,
} as const;


// 02. Controller dependencies

interface MotionOptions {
  container: HTMLElement;
  rig: Group;
  controls: OrbitControls;
  render: () => void;

  onFrame?: (delta: number) => void;
  onMotionDisabled?: () => void;
}


// 03. Ambient Motion Controller

export function createAmbientMotion({
  container,
  rig,
  controls,
  render,
  onFrame,
  onMotionDisabled,
}: MotionOptions) {

  const mediaQuery = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  );

  let disposed = false;
  let paused = false;
  let visible = false;
  let interacting = false;

  let frameId: number | null = null;
  let previousTime: number | null = null;

  let elapsed = 0;

  const pointer = {
    x: 0,
    y: 0,
  };

  const smoothedPointer = {
    x: 0,
    y: 0,
  };


  // 04. Animation conditions

  function canAnimate() {

    return (
      !disposed &&
      !paused &&
      visible &&
      !interacting &&
      !document.hidden &&
      !mediaQuery.matches
    );
  }


  // 05. Pointer tracking

  function onPointerMove(event: PointerEvent) {

    if (event.pointerType !== 'mouse') return;
    if (interacting || !canAnimate()) return;

    const bounds = container.getBoundingClientRect();

    if (!bounds.width || !bounds.height) return;

    const x =
      ((event.clientX - bounds.left) / bounds.width)
      * 2 - 1;

    const y =
      ((event.clientY - bounds.top) / bounds.height)
      * 2 - 1;

    pointer.x = Math.max(-1, Math.min(1, x));
    pointer.y = Math.max(-1, Math.min(1, y));
  }

  function resetPointer() {
    pointer.x = 0;
    pointer.y = 0;
  }


  // 06. Frame calculation

  function animate(now: number) {

    frameId = null;

    if (!canAnimate()) {
      previousTime = null;
      return;
    }

    const delta = previousTime === null
      ? 0
      : Math.min(
          (now - previousTime) / 1000,
          MOTION.maxDelta
        );

    previousTime = now;

    elapsed += delta;


    // Frame-rate-independent interpolation

    const alpha =
      1 - Math.exp(-MOTION.damping * delta);

    smoothedPointer.x +=
      (pointer.x - smoothedPointer.x) * alpha;

    smoothedPointer.y +=
      (pointer.y - smoothedPointer.y) * alpha;


    // Ambient rotation

    const orbitalPhase =
      elapsed * Math.PI * 2 /
      MOTION.cycleDuration;

    const ambientRotation =
      Math.sin(orbitalPhase) *
      MOTION.orbitalAmplitude;


    // Pointer rotation

    const pointerRotation =
      smoothedPointer.x *
      MOTION.pointerAmplitude;

    rig.rotation.y =
      ambientRotation + pointerRotation;


    // Floating movement

    const floatingPhase =
      elapsed * Math.PI * 2 /
      MOTION.floatingDuration;

    const floatingOffset =
      (1 - Math.cos(floatingPhase)) *
      MOTION.floatingHeight * 0.5;

    const pointerOffset =
      -smoothedPointer.y *
      MOTION.pointerHeight;

    rig.position.y = Math.max(
      0,
      floatingOffset + pointerOffset
    );


    // Update narrative animations

    onFrame?.(delta);

    // Render current frame

    render();

    frameId = requestAnimationFrame(animate);
  }


  // 07. Animation lifecycle

  function stop() {

    if (frameId !== null) {
      cancelAnimationFrame(frameId);
      frameId = null;
    }

    previousTime = null;
  }

  function sync() {

    if (disposed) return;

    if (paused || mediaQuery.matches) {
      stop();

      onMotionDisabled?.();

      return;
    }

    if (!canAnimate()) {
      stop();
      return;
    }

    if (frameId === null) {
      frameId = requestAnimationFrame(animate);
    }
  }


  // 08. Manual orbit interaction

  function onInteractionStart() {
    interacting = true;
    resetPointer();
    sync();
  }

  function onInteractionEnd() {
    interacting = false;
    sync();
  }


  // 09. Document visibility

  function onVisibilityChange() {

    if (document.hidden) {
      resetPointer();
    }

    sync();
  }


  // 10. Manual pause

  function setPaused(value: boolean) {

    paused = value;

    if (paused) {
      resetPointer();
    }

    sync();
  }


  // 11. Viewport visibility

  const observer = new IntersectionObserver(
    ([entry]) => {

      visible = entry?.isIntersecting ?? false;

      if (!visible) {
        resetPointer();
      }

      sync();
    },
    {
      threshold: 0,
    }
  );

  observer.observe(container);


  // 12. Register events

  container.addEventListener(
    'pointermove',
    onPointerMove
  );

  container.addEventListener(
    'pointerleave',
    resetPointer
  );

  controls.addEventListener(
    'start',
    onInteractionStart
  );

  controls.addEventListener(
    'end',
    onInteractionEnd
  );

  document.addEventListener(
    'visibilitychange',
    onVisibilityChange
  );

  mediaQuery.addEventListener(
    'change',
    sync
  );

  sync();


  // 13. Resource cleanup

  function dispose() {

    if (disposed) return;
    disposed = true;

    stop();

    observer.disconnect();

    container.removeEventListener(
      'pointermove',
      onPointerMove
    );

    container.removeEventListener(
      'pointerleave',
      resetPointer
    );

    controls.removeEventListener(
      'start',
      onInteractionStart
    );

    controls.removeEventListener(
      'end',
      onInteractionEnd
    );

    document.removeEventListener(
      'visibilitychange',
      onVisibilityChange
    );

    mediaQuery.removeEventListener(
      'change',
      sync
    );
  }


  return {
    setPaused,

    isMotionAllowed: () =>
      !disposed &&
      !paused &&
      !mediaQuery.matches,

    dispose,
  };
}
