
import {
  useEffect,
  useRef,
  useState,
} from 'react';


// 01. Component properties

interface SculptureCanvasProps {
  imageSrc: string;
  fallbackCaption: string;
  liveCaption: string;
}

type SceneRuntime = ReturnType<
  typeof import('../rendering/three/scene').createScene
>;


// 02. Sculpture component

export default function SculptureCanvas({
  imageSrc,
  fallbackCaption,
  liveCaption,
}: SculptureCanvasProps) {

  const containerRef = useRef<HTMLDivElement>(null);

  const [ready, setReady] = useState(false);


  // 03. Rendering lifecycle

  useEffect(() => {

    const container = containerRef.current;

    if (!container) return;

    let cancelled = false;

    let runtime: SceneRuntime | undefined;

    let canvas: HTMLCanvasElement | null = null;

    const root = document.documentElement;


    // 04. Synchronize motion preferences

    function syncMotion() {

      const reducedMotion =
        root.dataset.motion === 'reduced';

      runtime?.setMotionPaused(reducedMotion);

    }


    // 05. Resource cleanup

    function releaseScene() {

      canvas?.removeEventListener(
        'webglcontextlost',
        onContextLost
      );

      runtime?.dispose();

      runtime = undefined;
      canvas = null;

    }


    // 06. WebGL context loss

    function onContextLost() {

      if (cancelled) return;

      setReady(false);

      releaseScene();

      container?.replaceChildren();

      console.warn(
        '[SculptureCanvas] WebGL context lost. ' +
        'Static fallback activated.'
      );

    }


    // 07. Observe the accessibility preference

    const motionObserver = new MutationObserver(
      syncMotion
    );

    motionObserver.observe(root, {
      attributes: true,
      attributeFilter: ['data-motion'],
    });


    // 08. Dynamic renderer initialization

    async function initialize() {

      if (!container || cancelled) return;

      try {

        const { createScene } = await import(
          '../rendering/three/scene'
        );

        if (cancelled) return;

        runtime = createScene(container, {
          mode: 'hero',
        });

        canvas = container.querySelector('canvas');

        canvas?.addEventListener(
          'webglcontextlost',
          onContextLost
        );

        syncMotion();

        runtime.render();

        setReady(true);

      } catch (error) {

        if (cancelled) return;

        releaseScene();

        container.replaceChildren();

        setReady(false);

        console.warn(
          '[SculptureCanvas] Renderer unavailable.',
          error
        );

      }

    }

    void initialize();


    // 09. Component disposal

    return () => {

      cancelled = true;

      motionObserver.disconnect();

      releaseScene();

    };

  }, []);


  // 10. Component presentation

  return (

    <figure className="hero-art">

      <div
        className="sculpture-stage"
        data-ready={ready ? 'true' : 'false'}
      >

        <img
          className="sculpture-poster"
          src={imageSrc}
          alt=""
          width={1200}
          height={800}
          fetchPriority="high"
        />

        <div
          ref={containerRef}
          className="sculpture-canvas"
          aria-hidden="true"
        />

      </div>

      <figcaption>
        {ready ? liveCaption : fallbackCaption}
      </figcaption>

    </figure>

  );

}
