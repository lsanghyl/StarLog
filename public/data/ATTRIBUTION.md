# HYG Star Database Attribution

- Dataset: HYG Star Database v4.1
- Author: David Nash / Astronexus
- Source: https://github.com/astronexus/HYG-Database
- License: Creative Commons Attribution-ShareAlike 4.0 International
- License URL: https://creativecommons.org/licenses/by-sa/4.0/

## Modifications

- Excluded the Sun.
- Filtered stars by apparent magnitude (≤ 6.5).
- Selected fields required for astronomical visualization.
- Converted right ascension from hours to degrees.
- Converted CSV data into JSON format.

The derived stars.json dataset is distributed under CC BY-SA 4.0.

## Earth Night Lights Texture

- Dataset: Black Marble 2016
- Provider: NASA Earth Observatory
- Source: https://science.nasa.gov/earth/earth-observatory/earth-at-night/maps/
- Original file: BlackMarble_2016_01deg.jpg
- Original resolution: 3600 x 1800
- Modified resolution: 2048 x 1024
- Usage: Emissive texture mapping for Earth night lights
- Local file: public/textures/earth_night.jpg

## Constellation Line Data

- Project: Stellarium
- Version: v23.4
- Sky Culture: Modern
- Repository: https://github.com/Stellarium/stellarium
- Source: https://raw.githubusercontent.com/Stellarium/stellarium/v23.4/skycultures/modern/constellationship.fab
- Original file: constellationship.fab
- Derived file: public/data/constellations.json
- License: Pending verification of the specific sky culture data license

### Modifications

- Selected the 12 zodiac constellations.
- Matched HIP identifiers with HYG star catalog entries.
- Converted constellation line data into JSON format.
- Generated 141 constellation line segments.

## Reused Course Materials

### Matrix Utility

- Local file: public/js/matrix.js
- Source: Computer Graphics course materials
- Usage: Matrix and vector operations for WebGL rendering

### Previous Coursework

- Source: Previous Computer Graphics assignment
- Author: Sanghyeon Lee
- Usage: Earth and Moon rendering, hierarchical modeling,
  texture mapping and lighting
- Extended with normal mapping, atmosphere rendering,
  night lights and eclipse simulation.

  ## Earth and Moon Surface Textures

- Source: Computer Graphics course materials
- Provider: Course instructor
- Local files:
  - public/textures/earth_texture.png
  - public/textures/moon_texture.png
- Usage: Surface texture mapping for Earth and Moon
- Reused from previous Computer Graphics coursework.
- Original image sources and redistribution licenses
  have not been independently verified.

## Earth Normal Map

- Provider: Solar System Scope
- Source: https://www.solarsystemscope.com/textures/
- Original format: TIFF
- Resolution: 2048 x 1024
- Local file: public/textures/earth_normal.png
- Usage: TBN-based normal mapping
- License: Creative Commons Attribution 4.0 International (CC BY 4.0)
- License URL: https://creativecommons.org/licenses/by/4.0/

### Modifications

- Converted TIFF image into RGB PNG format using Pillow.
- Applied adjustable normal mapping strength in GLSL.

