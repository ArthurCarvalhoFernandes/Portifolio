# NEXUS / OPTIC — Engineering & Professional Experience

This update is additive to Spatial & Cinematic Experience. It keeps the existing scene, OPTIC components and previous lab routes intact.

## Entry points

- `/{locale}/engineering/#process`: educational process model, manual/automatic control, fault injection, alarm acknowledgment, interlock reset, speed and trends.
- `/{locale}/engineering/#parametric`: closed twisted rectangular solid, indexed triangle mesh, computed surface area and volume, CPU projection, optional WebGL and OBJ export (mm).
- `/{locale}/engineering/#systems`: interactive conceptual map of the implemented application modules.
- `/{locale}/engineering/#archive`: portfolio case study and the two executable demonstrations. Client projects and professional outcomes require authorized source material.

The Structure, Archive and Playground primary controls open the matching station. The professional index includes direct links. Both locales are available. Switching stations unmounts the active experiment and resets its local state. The process timer pauses while its tab is hidden. Simulation is local, deterministic in simulated time, and not a PLC or a real plant model. No network calls or added dependencies. The optional WebGL renderer allocates on demand, renders on input/resize and disposes on unmount. The CPU projection uses depth-sorted triangles and approximate lighting, not a GPU-quality renderer. Reduced motion honors OS and existing OPTIC preferences.

## Verification

Run `npm run verify` (32 expected tests), then `npm run dev`. Test the four stations, including the fault latch, OBJ download, WebGL toggle, language navigation, and return to the immersive scene. No client data was embedded. Full Astro build and real WebGL rendering must be validated locally; the development environment has Node 22 and Windows-native package dependencies copied from the original project.
