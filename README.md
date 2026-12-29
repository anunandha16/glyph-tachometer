# G1452: GLYPH TACHOMETER

A 2D mechanical adventure and balancing game built with **HTML5 Canvas**, **CSS3**, and **JavaScript**.

## How to Run Locally
1. Clone or download this repository.
2. Open `index.html` directly in any modern web browser (Chrome, Edge, Firefox), **or** serve the folder with a local static server:
   ```bash
   npx serve .
   ```
   and open the displayed `localhost` URL.

## Controls
- **Move**: `A` / `D`, `Left` / `Right` Arrow keys, or **Click** on the court
- **Jump**: `Space`, `W`, or `Up` Arrow
- **Toggle Obelisk Node**: Click the node or press `E` while standing in its zone
- **Adjust Shaft RPM**: Click `-` / `+` below any node, or press `Q` (`+10`) / `Z` (`-10`)
- **Pause / Resume**: `P` or `Esc`
- **Instant Restart**: `R`
- **Mute / Unmute Audio**: `M`

## Gameplay & Mechanics
- **Level 1 (Introductory Monolith Court)**: 2-node tachometer network (`West Obelisk`, `East Obelisk`), coupled flywheels, redline limit (`100 RPM`), and crystal balancing on a tilting beam with no wind.
- **Level 2 (Advanced Monolith Court)**: 3-node tachometer network (`West Obelisk`, `Crown Conduit`, `East Obelisk`), narrower crystal safe zone, and active eroding desert winds that push the beam.
- **Win Condition**: Activate all obelisk nodes and stabilize the crystal inside the central safe zone to `100%` without triggering a Redline Overload or shattering the crystal.
