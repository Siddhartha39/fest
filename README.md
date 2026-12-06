# IGNITIA'27 — Nevermore Edition

An interactive 3D gothic-academia technical & cultural festival website built with **Next.js 16**, **React 19**, **Three.js**, and **Tailwind CSS 4**. Visitors scroll through a full 3D Nevermore mansion—entering the Foyer, flipping the power switchboard, exploring 360° Club Rooms, solving multi-room clues to unlock an underground Secret Vault, and opening the Mystery Door.

---

## Tech Stack

| Layer | Technology | Version / Details |
| :--- | :--- | :--- |
| **Framework** | Next.js (App Router, Turbopack, Cache Components) | `16.5.0` |
| **UI Library** | React & React DOM | `19.3.1` |
| **Language** | TypeScript | `^5` |
| **3D Engine** | Three.js (`WebGLRenderer`, `CSS3DRenderer`, `CSS3DObject`, `Raycaster`, `CatmullRomCurve3`) | `^0.187.0` (`@types/three`) |
| **Styling** | Tailwind CSS + `@tailwindcss/turbopack` + custom SVG gothic cursors | `4.3.3` |
| **Icons** | Lucide React | `^1.88.0` |
| **Linting** | ESLint + `eslint-config-next` | `^10` / `16.5.0` |

---

## How the 3D House & Rooms Are Built

The entire 3D mansion is constructed procedurally inside [`src/components/NevermoreScene.tsx`](src/components/NevermoreScene.tsx):

### 1. Modular Room & Hall Architecture (`addHallSegment`)
- Each wing and room is generated via `addHallSegment(x, yBase, z, w, h, d, options)`, which builds:
  - Marble **floor** (`PlaneGeometry` rotated `-π/2`) and **coffered ceiling** (`createCeilingTexture()`).
  - 3D carved wood **ceiling beams** and a central longitudinal ridge beam.
  - Configurable **walls** (`openNorth`, `openSouth`, `openEast`, `openWest`) and optional `customWallMat`.
- Walls use `THREE.FrontSide` with `polygonOffset: true` (`polygonOffsetFactor: 1`, `polygonOffsetUnits: 1`) to prevent backface bleed and z-fighting.

### 2. Mansion Layout & Unique Room Designs
- **Exterior Grounds & Castle Facade**: Moonlit sky (`createMoonTexture()`), starfield, periodic lightning bolt flashes, iron front gates, garden-lined walkway, cypress trees, and twin gothic towers with slate roofs (`createSlateRoofTexture()`).
- **Foyer & Corridors**: Features the **Main Power Switchboard** on the West wall, framed posters, stained-glass dorm mural, and corridor side tables with lamps and vintage rotary telephones.
- **3 Enclosed Club Rooms (`24 × 24`)**:
  - **AI & Coding Guild** (`arcane` indigo & silver rune wall texture) — contains the `3 × 3` lock pattern clue (`createPatternClueTexture()`), bed with pillows & blanket, lamp, event posters, and 3D TV.
  - **Nightshade Robotics** (`robotics` brushed gunmetal & teal circuit wall texture) — displays the 4-digit vault code (`4729`) directly on the 3D TV screen (`createVaultCodeTexture()`).
  - **Cybersecurity Club** (`cyber` obsidian & crimson gothic arch wall texture) — includes lounge furniture, posters, and 3D TV.
- **Club Room Television Video (`CSS3DRenderer`)**:
  - Uses Three.js `CSS3DRenderer` + `CSS3DObject` (`addCssYouTubeScreen`) synced to the WebGL `camera` to embed YouTube playback directly onto the 3D TV screen in AI & Coding Guild and Cybersecurity Club.
  - The iframe `src` is **lazy-loaded only when the user enters that room** and cleared on exit, and `cssRenderer.render` is skipped whenever no TV is visible to keep navigation smooth.
- **Grand Banquet & Parlour Hall (`36 × 36`, height `12.2`)**:
  - Reached via the Grand Staircase up and the Downward Staircase.
  - Custom crimson-burgundy damask & mahogany wainscoting walls (`createBanquetWallTexture()`), 3D pilasters, wall sconces, velvet-draped dining tables & chairs, and a wall-mounted **Secret Vault Code Lever** (`createVaultSwitchPlateTexture()`).
- **Underground Secret Room (`26 × 26`, `yBase = -8.4`)**:
  - Placed at `yBase = -8.4` (ceiling at `y = -0.4`) so it never z-fights with the Banquet Hall floor at `y = 0.0`.
  - Unlocked by entering `4729` on the wall-mounted lever (`VaultCodeModal`), revealing a `"CLICK TO ENTER SECRET ROOM"` hatch (`createSecretHatchTexture()`) and side stairs.
  - Houses **4 steel lockers (`#01`–`#04`)** along the East wall; only **Locker #03** holds the Golden Key, while entering the `3 × 3` pattern (`1 → 2 → 5 → 8 → 9`) in `PatternLockModal` on any other locker displays *"Wrong locker! Try another locker."*
- **Grand Mystery Chamber (`36 × 36`)**:
  - Midnight constellation wall design (`createMysteryWallTexture()`), guarded by the double **Mystery Door** in the Upper Gallery. Unlocking it with the Golden Key swings both doors open and launches a flock of 9 sculpted 3D ravens.

---

## Animations, Lighting & Controls

- **Scroll-Driven Camera Path**: A `THREE.CatmullRomCurve3` defines the walkthrough from outside the main gates through every wing and staircase. Scroll progress is smoothed every frame via exponential damping (`currentProgress += (targetProgress - currentProgress) * 0.045`).
- **360° Room & Hall Exploration**: Entering a Club Room, the Banquet Hall, the Secret Room, or the Mystery Room switches to smooth 360° orbital camera movement (`lerp`) driven by scroll and subtle mouse parallax.
- **Interactive Raycasting**: `THREE.Raycaster` handles clicks on 3D club doors, the Foyer switchboard lever, the Banquet Hall vault lever, the Secret Room trapdoor/stairs, the 4 lockers, the Golden Key, and the Mystery Door.
- **Dynamic Scene Animations**:
  - Smooth lever rotations (switchboard & vault lever) and LED color transitions.
  - Double Mystery Door swing animation and 9 sculpted 3D ravens (`torso`, `head`, `beak`, `tail`, and articulated `wingL` / `wingR` flapping).
  - Rotating 3D Golden Key inside Locker #03, flickering chandelier candle flames, and periodic sky lightning flashes.
  - Custom obsidian-and-gold SVG cursors defined in [`src/app/globals.css`](src/app/globals.css).

---

## Project Structure

```text
src/
├── app/
│   ├── page.tsx               # Main 3D walkthrough, HUD overlays & puzzle modals
│   ├── contact/page.tsx       # Contact page & FAQ section
│   ├── events/page.tsx        # Events portal
│   ├── competitions/page.tsx  # Competitions portal
│   ├── hackathons/page.tsx    # Hackathons portal
│   ├── workshops/page.tsx     # Workshops portal
│   ├── sponsors/page.tsx      # Sponsors portal
│   ├── register/page.tsx      # Registration portal
│   ├── globals.css            # Tailwind v4 theme, keyframes & custom gothic cursors
│   └── layout.tsx             # Root layout & Google Fonts
├── components/
│   ├── NevermoreScene.tsx     # Core Three.js + CSS3DRenderer 3D mansion & animations
│   ├── PatternLockModal.tsx   # 3x3 pattern lock UI for the 4 Secret Room lockers
│   ├── VaultCodeModal.tsx     # 4-digit secret code keypad modal (code: 4729)
│   ├── HeroGothicCanvas.tsx   # Hero section atmospheric canvas
│   ├── HeroEmberCanvas.tsx    # Ember particle canvas
│   ├── FaqSection.tsx         # Accordion FAQ component (rendered on /contact)
│   ├── FestPortalPage.tsx     # Shared portal page layout
│   ├── ObservatoryScene.tsx   # Secondary 3D scene
│   ├── Navbar.tsx             # Top navigation bar
│   └── Preloader.tsx          # Initial loading screen
└── data/
    └── fest.ts                # Chapters, Club Rooms, events & FAQ data
```

---

## Getting Started

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build production bundle
npm run build

# Start production server
npm run start
```

Open [http://localhost:3000](http://localhost:3000) in your browser.
