# 🎮 Frontier Arcade

**The ultimate retro gaming collection for Frontier Tower's arcade cabinets!**

Built for the vertical tech community at [Frontier Tower](https://frontiertower.io) in downtown San Francisco, this arcade collection features four distinct games designed for cabinet play and social gaming experiences.

---

## 🚀 Quick Start

### Automated Setup (Recommended)

Clone the repository and run the automated setup script:

```bash
git clone https://github.com/frontiertower/frontier-arcade.git
cd frontier-arcade
bash setup_frontier_arcade.sh
```

The setup script automatically:
1. **Clones all game submodules** (DinoBlasterRunner, Pac-Man, SketchBattles, Tower-Madness)
2. **Installs `uv`** (fast Python package installer) and refreshes your shell
3. **Installs Python 3.12.10** with uv
4. **Creates virtual environments** for the arcade portal API
5. **Installs all dependencies** automatically

After setup completes, follow the on-screen instructions to:
1. Start the backend API server
2. Start the frontend development server
3. Access the arcade portal at `http://localhost:5173`

### Running the Arcade Portal

**Backend (API Server):**
```bash
cd arcade-portal/api
source .venv/bin/activate
uvicorn app.main:app --reload
# Running at http://localhost:8000
```

**Frontend (Portal UI):**
```bash
# In a new terminal
cd arcade-portal/frontend
npm install
npm run dev
# Running at http://localhost:5173
```

**Access Points:**
- **Portal Home:** http://localhost:5173
- **Admin Dashboard:** http://localhost:5173/admin (real-time metrics)
- **API Docs:** http://localhost:8000/docs
- **Health Check:** http://localhost:8000/api/v1/health

### Manual Setup

If you prefer manual setup:

```bash
git clone https://github.com/frontiertower/frontier-arcade.git
cd frontier-arcade

# Clone submodules
git submodule update --init --recursive

# Setup API
cd arcade-portal/api
python -m venv .venv
source .venv/bin/activate
pip install -e .

# Setup frontend (in new terminal)
cd arcade-portal/frontend
npm install
```

---

## 🎯 Game Collection

<details>
<summary><h3>🟡 Pac-Man Clone</h3></summary>

**Platform:** Python + Pygame  
**Genre:** Classic Arcade  
**Players:** Single Player  

#### The Deets
- **Tech Stack:** Pure Python with pygame 2.5+
- **Classic retro gameplay** with authentic mechanics
- **Modular architecture** with separate systems for audio, characters, maze, and game logic
- **Perfect for arcade cabinets** with simple directional controls
- **Optimized performance** for consistent 60fps gameplay

#### Key Features
- Authentic Pac-Man mechanics and AI ghost behavior
- Sound effects and classic arcade audio
- Maze-based gameplay with power pellets and scoring
- Clean, maintainable codebase with separation of concerns

#### Controls
- Arrow keys for movement
- Classic arcade cabinet joystick compatible

#### Installation
```bash
cd pacman
pip install -r requirements.txt
python main.py
```

#### File Structure
```
pacman/
├── main.py           # Entry point
├── src/
│   ├── game.py       # Core game logic (37k lines)
│   ├── characters.py # Player and ghost AI (22k lines)
│   ├── maze.py       # Level generation and collision
│   ├── audio.py      # Sound management
│   └── settings.py   # Game configuration
└── assets/           # Sprites and sounds
```

</details>

<details>
<summary><h3>🎨 Sketch Battles</h3></summary>

**Platform:** Next.js + React  
**Genre:** Social Drawing Game  
**Players:** 1v1 Multiplayer  

#### The Deets
- **Tech Stack:** Next.js 15, React 19, TypeScript, Supabase
- **Real-time multiplayer** drawing battles with live updates
- **Touch-optimized** for tablet/touch screen arcade setups
- **Complete game loop** from lobby to scoring with spectator-friendly design
- **Database-backed** with user sessions and game history

#### Key Features
- Real-time drawing canvas with Konva.js for smooth performance
- Room-based multiplayer with 6-character join codes
- 60-second timed drawing rounds with auto-submission
- Manual voting system with side-by-side drawing comparison
- Responsive design optimized for arcade touch screens
- Anonymous authentication with usernames
- Drawing tools: brush sizes (2-15px), 12-color palette, eraser

#### Technology Highlights
- **Supabase** for real-time sync, auth, and image storage
- **Konva.js** for high-performance drawing canvas
- **TypeScript** for type safety and maintainability
- **TailwindCSS** for responsive arcade-friendly UI

#### Installation
```bash
cd SketchBattles
npm install
npm run dev
```

#### Arcade Setup
- Works best with touch screen displays
- Can adapt to tablet-style arcade cabinets
- Supports multiple simultaneous games/rooms

</details>

<details>
<summary><h3>🦕 Dino Blaster Runner</h3></summary>

**Platform:** Python + Pygame  
**Genre:** Action Platformer / Endless Runner  
**Players:** Single Player  

#### The Deets
- **Tech Stack:** Python 3.x with pygame, modular game architecture
- **Endless runner** meets **shoot-em-up** in a dinosaur-themed adventure
- **Complex systems** including bosses, power-ups, combo scoring, and stage progression
- **Arcade-optimized** with simple 2-button gameplay (jump + shoot)
- **High-score driven** gameplay perfect for competitive arcade sessions

#### Key Features
- **Auto-running gameplay** with jump and shoot mechanics
- **Dynamic difficulty scaling** with stage-based progression
- **Boss battles** with the Sky Guardian and special attack patterns
- **Power-up system** with temporary abilities and visual effects
- **Combo scoring** with multipliers and bonus systems
- **Hazard management** with environmental obstacles
- **Audio system** with dynamic sound effects
- **Persistent leaderboards** for arcade competition

#### Advanced Systems
- **Stage Manager** for progressive difficulty and themes
- **Enemy variety** with different AI behaviors and spawn patterns
- **Projectile physics** for both player and enemy attacks
- **Input Manager** for responsive arcade controls
- **UI system** with real-time score, health, and power-up displays

#### Controls
- **Jump:** Space bar / Arcade button 1
- **Shoot:** Enter/Ctrl / Arcade button 2
- **Restart:** R key
- **Pause:** P key

#### Installation
```bash
cd DinoBlasterRunner
pip install pygame>=2.5.0
python main.py
```

#### File Structure
```
DinoBlasterRunner/
├── main.py              # Game entry point (21k lines)
├── player.py            # Player mechanics and physics
├── enemies/             # Enemy types and AI
├── bosses/              # Boss battle systems
├── powerups.py          # Power-up systems
├── stage_manager.py     # Difficulty progression
├── audio.py             # Sound effects
└── settings.py          # Game configuration
```

</details>

<details>
<summary><h3>🏢 Tower Madness</h3></summary>

**Platform:** Python + Pygame  
**Genre:** Simulation / Strategy  
**Players:** 1-2 Players (Co-op/Competitive)  

#### The Deets
- **Tech Stack:** Python with pygame, async web compatibility
- **Elevator operator simulator** set in the actual Frontier Tower SF
- **Meta-gaming experience** - play AS the building you're IN
- **2-player arcade support** with cooperative and competitive modes
- **Rich narrative** with 19 unique floors and special events

#### Key Features
- **19 Unique Floors** each with distinct themes and purposes
- **Dynamic disaster system** including floods and emergency evacuations
- **Special NPCs** including real Frontier Tower personalities
- **2-Player modes** with split controls and shared objectives
- **Visual effects** with floor-specific lighting and particle systems
- **Real-time scoring** with delivery bonuses and penalties
- **Chaos/Harmony system** affecting gameplay balance

#### Floor Highlights
- **Floor 4:** Alan's Good Robot Lab (love-powered robots!)
- **Floor 2:** The Spaceship (event space - meta: where game was built!)
- **Basement:** Robot Fight Club (evil robots escape upward)
- **Roof:** Secret Rave (ultimate escape destination)
- **Street Level:** Navigate SF urban challenges to reach entrance

#### Special Events
- **Flood Disasters** 🌊 - Rising water threatens lower floors
- **Hackathon Events** 💻 - Floor 2 floods with developers
- **Demo Buttons** - Instant disaster triggers for arcade demos
- **Hero Appearances** - Xeno resolves ALL disasters when rescued

#### 2-Player Arcade Features
- **Split Controls:** Player 1 = elevator movement, Player 2 = doors/systems
- **Cooperative Mode:** Work together to manage passenger flow
- **Competitive Mode:** Individual scoring while sharing disasters
- **Dual Scoring:** Both individual and team performance tracking

#### Controls
- **W/↑:** Move elevator UP
- **S/↓:** Move elevator DOWN
- **E/Space:** Open/Close doors
- **P:** Pause
- **Demo Buttons:** Top-right corner for instant events

#### Installation
```bash
cd Tower-Madness
pip install -r requirements.txt
python main.py
```

#### Scoring System
- **+10:** Basic passenger delivery
- **+20:** Good Robot to Floor 4
- **+30:** Anyone to Secret Roof Rave
- **+100:** Rescue Xeno (ends all disasters!)
- **-10:** Passenger patience timeout
- **-20:** Evil robot escapes to upper floors

</details>

---

## 🎮 Arcade Cabinet Compatibility

| Game | Single Player | Multiplayer | Touch Screen | Standard Controls |
|------|---------------|-------------|--------------|-------------------|
| **Pac-Man** | ✅ | ❌ | ❌ | ✅ Perfect |
| **Sketch Battles** | ❌ | ✅ (1v1) | ✅ Required | 🔶 Limited |
| **Dino Blaster** | ✅ | ❌ | ❌ | ✅ Perfect |
| **Tower Madness** | ✅ | ✅ (Co-op) | ❌ | ✅ Perfect |

---

## 🛠️ Technical Requirements

### Hardware Recommendations
- **CPU:** Modern multi-core processor
- **RAM:** 4GB+ for smooth operation
- **Display:** 1920x1080 minimum (4K preferred for Sketch Battles)
- **Input:** Arcade joysticks + 2-4 buttons per player
- **Optional:** Touch screen for Sketch Battles

### Software Dependencies
```bash
# Python games (Pac-Man, Dino Blaster, Tower Madness)
pip install pygame>=2.5.0

# Sketch Battles (Next.js)
npm install
```

### Network Requirements
- **Sketch Battles:** Internet connection for Supabase backend
- **Other games:** Fully offline capable

---

## 🏗️ Development & Customization

### Game Modifications
Each game is designed with modular architecture for easy customization:

- **Pac-Man:** Modify `src/settings.py` for speed, scoring, and difficulty
- **Sketch Battles:** Adjust room settings and drawing tools in configuration files
- **Dino Blaster:** Customize enemies, power-ups, and difficulty in respective modules
- **Tower Madness:** Add floors, NPCs, and events through the game entity system

### Arcade Integration
All Python games support:
- Custom key mapping for arcade buttons
- Fullscreen display modes
- High-score persistence
- Demo/attract modes

---

## 📊 Game Statistics

| Metric | Pac-Man | Sketch Battles | Dino Blaster | Tower Madness |
|--------|---------|----------------|--------------|---------------|
| **Lines of Code** | ~82K | ~15K+ | ~60K+ | ~50K+ |
| **Avg Session** | 5-10 min | 3-5 min | 2-8 min | 10-20 min |
| **Replay Value** | High | Very High | Very High | High |
| **Social Factor** | Low | Very High | Medium | High |
| **Skill Ceiling** | High | Medium | High | Medium |

---

## 🎯 Perfect For

- **Frontier Tower residents** experiencing their building in game form
- **Retro arcade enthusiasts** wanting classic and modern gameplay
- **Social gaming sessions** with friends and colleagues
- **Tech community events** and hackathon entertainment
- **Nostalgic gamers** and modern indie game fans

---

## 🤝 Contributing

Each game maintains its own development workflow:
- Fork the main repository
- Make changes in the appropriate submodule
- Test on target arcade hardware
- Submit pull requests with cabinet compatibility notes

---

## 📞 Support

- **General Issues:** Create issues in this main repository
- **Game-Specific Issues:** Use the individual game repositories
- **Arcade Hardware:** Contact Frontier Tower tech team

---

**Built with ♥ for the Frontier Tower community**

*Bringing retro gaming culture to the vertical village of frontier technologies*