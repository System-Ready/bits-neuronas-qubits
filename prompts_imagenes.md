# Prompts para imágenes generadas

Las portadas de cada bloque ya usan ilustraciones de los libros. Si generas estas imágenes y las guardas en `img/generadas/` con el nombre indicado, **sustituyen automáticamente** a las actuales: no hace falta tocar el código. Basta con volver a abrir `index.html`.

- **Formato**: 16:9, mínimo 1920×1080, JPG.
- **Encuadre**: la portada se muestra en la **mitad derecha** de la diapositiva, con un fundido hacia la izquierda. Conviene que lo importante quede en el centro-derecha y que el lado izquierdo sea oscuro.
- **Estilo común** (añádelo al final de cada prompt para mantener la coherencia con los libros):

> Retro-futuristic comic book illustration, halftone dot shading, deep black background, limited neon palette of cyan #2fe0d0, magenta #ff3d9a, amber #ffb020, green #7cf06a and soft violet #a98bff, cinematic lighting, high detail, no text, no letters, no logos, 16:9.

| archivo | bloque | prompt |
|---|---|---|
| `01_portada.jpg` | 1 · Cien años de máquinas pensantes | A long corridor of history: on the left a 1927 art-deco female robot, then a wartime code-breaking machine with rotating drums, a 1960s mainframe with tape reels, a glowing red camera eye, and at the far right end a simple glowing text box floating in the dark. |
| `02_portada.jpg` | 2 · Los ladrillos del aprendizaje | Giant translucent building blocks being stacked by small human figures; each block contains a different glowing symbol: a grid of numbers, a dial, a downhill path, a single neuron, layers of nodes, an arrow pointing backwards. Together they begin to form the silhouette of a tower. |
| `03_portada.jpg` | 3 · Dentro de un transformer | Cross-section of an enormous machine made of stacked transparent layers; streams of word fragments enter at the bottom, luminous threads connect every fragment to every other fragment inside each layer (attention), and a probability bar chart glows at the top. |
| `04_portada.jpg` | 4 · Por qué no es una IAG | A brilliant humanoid made of floating text and symbols stands before a real landscape it cannot touch; its hand passes through a flower. On the ground, its shadow is the shape of a library. Melancholic, contemplative mood. |
| `05_portada.jpg` | 5 · Agentes y razonamiento simulado | A robotic figure with many arms works at a desk covered with tools (terminal, magnifying glass, envelope, gears), following a long chain of glowing note cards that loops back on itself; some cards in the chain are subtly cracked. |
| `06_portada.jpg` | 6 · Entender no es resolver | A small delivery van on a hilltop at night looking over an infinite city of lights; countless glowing routes branch out from it and multiply exponentially toward the horizon until they become a dense luminous fog. |
| `07_portada.jpg` | 7 · IA y supercomputación | Interior of a vast supercomputer hall, endless rows of black racks with cyan and magenta indicator lights, thick cables overhead, heat haze rising, a single human silhouette walking down the central aisle for scale. |
| `08_portada.jpg` | 8 · Computación cuántica | A golden dilution-refrigerator "chandelier" of a quantum computer, hanging in darkness, made of stacked gold plates and coiled cables; around it, translucent spheres with arrows (Bloch spheres) float, and faint interference wave patterns ripple through the air. |
| `09_portada.jpg` | 9 · Tres maneras de calcular | Three paths leading to the same distant glowing city: a person walking on a paper tape road, a cyclist on a road made of neural network connections, and a plane flying through violet interference waves. Same destination, very different journeys. |
| `10_portada.jpg` | 10 · Bits, neuronas y qubits juntos | Three large overlapping translucent circles of light (cyan, magenta and violet) floating above a futuristic data center; where they overlap the colours mix into a bright white core, from which beams of light rise into the sky. |

## Fotografías reales (opcional)

Por los derechos, no he descargado fotografías de internet. Si las quieres, estas son seguras y buscarlas lleva poco tiempo; comprueba la licencia en la propia ficha. Para usarlas, guárdalas en `img/fotos/` y dime en qué diapositiva van:

- **ENIAC (1946)**: Wikimedia Commons, «Eniac.jpg» (Ejército de EE. UU., dominio público). Diapositiva de Bletchley o de los años 40.
- **Deep Blue**: Wikimedia Commons, «Deep Blue.jpg» (Computer History Museum, CC BY-SA). Diapositiva 1997.
- **Frontier o El Capitan**: fotos oficiales del Oak Ridge National Laboratory o del LLNL (dominio público del Gobierno de EE. UU.). Bloque 7.
- **MareNostrum 5**: página de prensa del BSC (pide permiso o usa la de su kit de prensa). Bloque 7.
- **Refrigerador cuántico**: kits de prensa de IBM Quantum y Google Quantum AI (revisa sus condiciones de uso). Diapositiva «¿Cómo se fabrica un qubit?».
