# PvZ-Lite - Tower Defense Game

A web-based tower defense game inspired by Plants vs Zombies, built with **Phaser.js**.

## 🎮 Game Features

- **5x3 Grid**: Strategic placement area for your defenders
- **Two Plant Types**:
  - 🌻 **Energy Flower** (50 energy): Produces energy over time
  - 🌱 **Shooter** (100 energy): Attacks zombies in its lane
- **Enemy Waves**: Survive waves of Basic Walker zombies
- **Resource Management**: Collect and spend energy wisely
- **Win Condition**: Defeat all 5 zombies in the wave
- **Loss Condition**: Don't let zombies reach your house!

## 🚀 How to Play

1. **Start the Server**: Run `python server.py` in the game directory
2. **Open Browser**: Navigate to `http://localhost:8000`
3. **Place Plants**: Click a plant card, then click an empty grid cell
4. **Manage Energy**: Collect falling energy particles by clicking them
5. **Defend**: Your plants will automatically attack zombies
6. **Survive**: Don't let any zombie reach the leftmost column!

## 📋 Game Mechanics

### Energy System
- **Starting Energy**: 50
- **Max Energy**: 9,900
- **Natural Energy**: Falls from sky every 12 seconds (25 energy per particle)
- **Plant Production**: Energy Flowers produce 1 energy particle every 10 seconds

### Plant Stats
| Plant | Cost | Health | Damage | Rate | Cooldown |
|-------|------|--------|---------|------|----------|
| Energy Flower | 50 | 100 HP | 0 | 10s | 7.5s |
| Shooter | 100 | 100 HP | 10 | 1.5s | 7.5s |

### Enemy Stats
| Enemy | Health | Speed | Damage | Attack Rate |
|-------|--------|-------|---------|-------------|
| Basic Walker | 50 HP | 1 cell/5s | 50 | 1s |

## 🛠️ Technical Details

- **Framework**: Phaser.js 3.70.0
- **Data Storage**: JSON files for plants and enemies
- **Architecture**: Single-scene game with modular data loading
- **UI**: HTML overlay with CSS styling
- **Server**: Python HTTP server for local development

## 📁 Project Structure

```
pvz/
├── index.html          # Main game page
├── game.js            # Phaser.js game logic
├── plants.json        # Plant data and stats
├── enemies.json       # Enemy data and wave configuration
├── server.py          # Local development server
└── README.md          # This file
```

## 🎯 MVP Specifications Met

✅ 5x3 grid layout  
✅ Two defender types (Energy Flower, Shooter)  
✅ One enemy type (Basic Walker)  
✅ Resource management (Energy system)  
✅ Automated combat  
✅ Single scripted wave (5 enemies)  
✅ Win/loss conditions  
✅ JSON data storage  
✅ Cooldown system  
✅ Plant placement mechanics  

Enjoy defending your house! 🏠🌻
