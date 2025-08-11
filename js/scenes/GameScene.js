export default class GameScene extends Phaser.Scene {
    constructor() {
        super({ key: 'GameScene' });
        this.plantsData = null;
        this.enemiesData = null;
        this.energy = 50;
        this.maxEnergy = 9900;
        this.selectedPlant = null;
        this.grid = [];
        this.plants = [];
        this.enemies = [];
        this.projectiles = [];
        this.cooldowns = {};
        this.gridCols = 9;
        this.gridRows = 5;
        this.gridStartX = 150;
        this.gridStartY = 50;
        this.cellSize = 80;
        this.gameWon = false;
        this.gameLost = false;
        this.waveStarted = false;
        this.enemiesSpawned = 0;
        this.enemiesKilled = 0;
        this.totalEnemies = 0;
        this.gameMode = 'adventure';
        this.currentLevel = 1;
        this.survivalTime = 0;
        this.difficultyMultiplier = 1.0;
        this.spawnInterval = 5000; // Initial spawn interval for infinite mode
        this.energyParticles = []; // Array to store energy particles
    }

    preload() {
        this.load.json('plants', 'plants.json');
        this.load.json('enemies', 'enemies.json');
        // this.load.image('pea', 'assets/pea.png');
        // this.load.image('zombie', 'assets/zombie.png');
    }

    init(data) {
        this.gameMode = data.mode || 'adventure';
        this.currentLevel = data.level || 1;
        this.resetGameVariables();
    }

    create() {
        this.plantsData = this.cache.json.get('plants').plants;
        this.enemiesData = this.cache.json.get('enemies').enemies;

        this.createGrid();
        this.createUI();
        this.updateEnergyDisplay(); // Initialize energy display
        this.setupInput();
        this.startEnergyGeneration();

        if (this.gameMode === 'adventure') {
            this.startAdventureWave();
        } else if (this.gameMode === 'infinite') {
            this.startInfiniteWave();
            this.startSurvivalTimer();
        }
    }

    createGrid() {
        for (let row = 0; row < this.gridRows; row++) {
            this.grid[row] = [];
            for (let col = 0; col < this.gridCols; col++) {
                const x = this.gridStartX + col * this.cellSize + this.cellSize / 2;
                const y = this.gridStartY + row * this.cellSize + this.cellSize / 2;
                const cell = this.add.rectangle(x, y, this.cellSize, this.cellSize, 0x000000, 0.1).setStrokeStyle(1, 0xffffff, 0.2);
                cell.setInteractive();
                cell.on('pointerdown', () => this.onCellClick(col, row));
                this.grid[row][col] = { x, y, occupied: false, plant: null };
            }
        }
    }

    createUI() {
        // This function is now primarily for in-game UI setup if needed.
        // The main HTML UI is handled outside of Phaser.
    }

    selectPlant(plantType) {
        const plantData = this.plantsData[plantType];
        const plantCard = document.getElementById(`plant-${plantType}`);

        if (plantCard.classList.contains('disabled') || this.energy < plantData.cost) {
            console.log('Plant is on cooldown or not enough energy.');
            return;
        }

        this.selectedPlant = plantType;
        document.querySelectorAll('.plant-card').forEach(card => card.classList.remove('selected'));
        plantCard.classList.add('selected');
    }

    onCellClick(col, row) {
        if (this.selectedPlant && !this.grid[row][col].occupied) {
            this.placePlant(col, row, this.selectedPlant);
        }
    }

    placePlant(col, row, plantType) {
        const plantData = this.plantsData[plantType];
        
        // Double-check energy before placing
        if (this.energy < plantData.cost) {
            console.log('Not enough energy to place plant!');
            return;
        }
        
        this.energy -= plantData.cost;
        this.updateEnergyDisplay();

        const cell = this.grid[row][col];
        // Create better visual representation
        let plantSprite;
        if (plantType === 'energy_flower') {
            plantSprite = this.add.text(cell.x, cell.y, '🌻', { fontSize: '40px' }).setOrigin(0.5);
        } else if (plantType === 'shooter') {
            plantSprite = this.add.text(cell.x, cell.y, '🌱', { fontSize: '40px' }).setOrigin(0.5);
        } else {
            plantSprite = this.add.text(cell.x, cell.y, '🌿', { fontSize: '40px' }).setOrigin(0.5);
        }
        
        cell.occupied = true;
        cell.plant = {
            sprite: plantSprite,
            type: plantType,
            data: plantData,
            health: plantData.health,
            maxHealth: plantData.health,
            lastAttack: 0,
            col: col,
            row: row,
            healthBarBg: null,
            healthBarFill: null,
            showingHealthBar: false
        };
        this.plants.push(cell.plant);

        this.cooldowns[plantType] = this.time.now + plantData.cooldown;
        this.selectedPlant = null;
        document.querySelectorAll('.plant-card').forEach(card => card.classList.remove('selected'));
    }

    startEnergyGeneration() {
        // Natural energy falls from sky every 12 seconds (25 energy per particle)
        this.time.addEvent({
            delay: 12000,
            callback: () => {
                this.spawnNaturalEnergyParticle();
            },
            loop: true
        });
        
        // Energy Flowers produce energy particles every 10 seconds
        this.time.addEvent({
            delay: 10000,
            callback: () => {
                this.updateEnergyFlowerProduction();
            },
            loop: true
        });
    }

    spawnNaturalEnergyParticle() {
        const x = Phaser.Math.Between(this.gridStartX, this.gridStartX + this.gridCols * this.cellSize);
        const y = -50; // Start above the screen
        
        const particle = this.add.text(x, y, '☀️', { fontSize: '30px' }).setOrigin(0.5);
        particle.setInteractive();
        
        const energyParticle = {
            sprite: particle,
            value: 25,
            type: 'natural'
        };
        
        this.energyParticles.push(energyParticle);
        
        // Make particle fall down
        this.tweens.add({
            targets: particle,
            y: this.sys.game.config.height + 50,
            duration: 8000,
            ease: 'Linear',
            onComplete: () => {
                this.removeEnergyParticle(energyParticle);
            }
        });
        
        // Click to collect
        particle.on('pointerdown', () => {
            this.collectEnergyParticle(energyParticle);
        });
    }

    updateEnergyFlowerProduction() {
        this.plants.forEach(plant => {
            if (plant.type === 'energy_flower') {
                this.spawnPlantEnergyParticle(plant);
            }
        });
    }

    spawnPlantEnergyParticle(plant) {
        const x = plant.sprite.x;
        const y = plant.sprite.y - 20;
        
        const particle = this.add.text(x, y, '💡', { fontSize: '25px' }).setOrigin(0.5);
        particle.setInteractive();
        
        const energyParticle = {
            sprite: particle,
            value: 25,
            type: 'plant',
            sourceX: x,
            sourceY: y
        };
        
        this.energyParticles.push(energyParticle);
        
        // Make particle float and fade after 10 seconds if not collected
        this.tweens.add({
            targets: particle,
            y: y - 30,
            alpha: 0.3,
            duration: 10000,
            ease: 'Linear',
            onComplete: () => {
                this.removeEnergyParticle(energyParticle);
            }
        });
        
        // Click to collect
        particle.on('pointerdown', () => {
            this.collectEnergyParticle(energyParticle);
        });
    }

    collectEnergyParticle(energyParticle) {
        this.energy = Math.min(this.energy + energyParticle.value, this.maxEnergy);
        this.updateEnergyDisplay();
        
        // Visual feedback
        const collectText = this.add.text(energyParticle.sprite.x, energyParticle.sprite.y, `+${energyParticle.value}`, {
            fontSize: '20px',
            fill: '#FFD700',
            stroke: '#000000',
            strokeThickness: 2
        }).setOrigin(0.5);
        
        this.tweens.add({
            targets: collectText,
            y: collectText.y - 30,
            alpha: 0,
            duration: 1000,
            onComplete: () => {
                collectText.destroy();
            }
        });
        
        this.removeEnergyParticle(energyParticle);
    }

    removeEnergyParticle(energyParticle) {
        energyParticle.sprite.destroy();
        this.energyParticles = this.energyParticles.filter(p => p !== energyParticle);
    }

    startWave() {
        this.waveStarted = true;
    }

    startAdventureWave() {
        this.totalEnemies = this.calculateTotalEnemiesForLevel();
        this.time.addEvent({
            delay: 3000, // Initial delay before first wave
            callback: () => {
                this.spawnEnemyWave('basic_walker');
            },
            repeat: this.totalEnemies - 1
        });
    }

    startInfiniteWave() {
        this.spawnInfiniteEnemy();
    }

    spawnInfiniteEnemy() {
        this.spawnEnemyWave('basic_walker');
        this.spawnInterval = Math.max(1000, this.spawnInterval * 0.98); // Decrease spawn time
        this.difficultyMultiplier += 0.05; // Increase difficulty

        this.time.delayedCall(this.spawnInterval, this.spawnInfiniteEnemy, [], this);
    }

    startSurvivalTimer() {
        this.time.addEvent({
            delay: 1000,
            callback: () => {
                this.survivalTime++;
                this.updateSurvivalDisplay();
            },
            loop: true
        });
    }

    updateSurvivalDisplay() {
        const minutes = Math.floor(this.survivalTime / 60).toString().padStart(2, '0');
        const seconds = (this.survivalTime % 60).toString().padStart(2, '0');
        document.getElementById('wave-info').textContent = `Time: ${minutes}:${seconds}`;
    }

    spawnEnemyWave(enemyType) {
        const lane = Phaser.Math.Between(0, this.gridRows - 1);
        this.spawnEnemy(enemyType, lane);
        this.enemiesSpawned++;
    }

    spawnEnemy(enemyType, lane) {
        const enemyData = this.enemiesData[enemyType];
        const y = this.gridStartY + lane * this.cellSize + this.cellSize / 2;
        const startX = this.sys.game.config.width + 50;

        const enemySprite = this.add.text(startX, y, '🧟', { fontSize: '40px', color: '#ff0000' }).setOrigin(0.5);
        
        // Create health bar background
        const healthBarBg = this.add.rectangle(startX, y - 35, 52, 10, 0x808080).setStrokeStyle(1, 0x000000);
        
        // Create health bar fill
        const healthBarFill = this.add.rectangle(startX, y - 35, 50, 8, 0x00ff00);

        const enemy = {
            sprite: enemySprite,
            healthBarBg: healthBarBg,
            healthBarFill: healthBarFill,
            type: enemyType,
            data: enemyData,
            health: enemyData.health * this.difficultyMultiplier,
            maxHealth: enemyData.health * this.difficultyMultiplier,
            lane: lane,
            x: startX,
            y: y,
            attacking: false,
            lastAttack: 0
        };
        this.enemies.push(enemy);
        this.startEnemyMovement(enemy);
    }

    update(time, delta) {
        if (this.gameWon || this.gameLost) return;

        this.updatePlants(time);
        this.updateEnemies(time);
        this.updateProjectiles();
        this.updateCooldowns(time);
        this.checkGameState();
    }

    updatePlants(time) {
        this.plants.forEach(plant => {
            // Check if plant is an attacker type and has a rate defined
            if (plant.data.type === 'attacker' && plant.data.rate > 0 && time - plant.lastAttack > plant.data.rate) {
                const target = this.findEnemyInLane(plant.row);
                if (target) {
                    this.shootProjectile(plant, target);
                    plant.lastAttack = time;
                }
            }
        });
    }

    updateEnemies(time) {
        for (let i = this.enemies.length - 1; i >= 0; i--) {
            const enemy = this.enemies[i];
            const targetCol = Math.floor((enemy.sprite.x - this.gridStartX) / this.cellSize);

            let plantInCell = null;
            if (targetCol >= 0 && targetCol < this.gridCols) {
                const cell = this.grid[enemy.lane][targetCol];
                if (cell && cell.occupied) {
                    plantInCell = cell.plant;
                }
            }

            if (plantInCell) {
                if (!enemy.attacking) {
                    enemy.attacking = true;
                    if (enemy.moveTween) enemy.moveTween.stop();
                }
                if (time - enemy.lastAttack > enemy.data.attackRate) {
                    plantInCell.health -= enemy.data.attackDamage;
                    enemy.lastAttack = time;
                    
                    // Show plant health bar when being attacked
                    if (!plantInCell.showingHealthBar) {
                        this.createPlantHealthBar(plantInCell);
                    }
                    this.updatePlantHealthBar(plantInCell);
                    
                    if (plantInCell.health <= 0) {
                        this.destroyPlant(plantInCell);
                        enemy.attacking = false;
                        this.startEnemyMovement(enemy);
                    }
                }
            } else if (enemy.attacking) {
                enemy.attacking = false;
                this.startEnemyMovement(enemy);
            }

            if (enemy.sprite.x < this.gridStartX - 20) {
                this.gameLost = true;
            }
        }
    }

    updateProjectiles() {
        for (let i = this.projectiles.length - 1; i >= 0; i--) {
            const projectile = this.projectiles[i];
            projectile.sprite.x += projectile.data.speed * 0.016; // Apply delta time for smooth movement

            let hit = false;
            for (let j = this.enemies.length - 1; j >= 0; j--) {
                const enemy = this.enemies[j];
                if (projectile.row === enemy.lane && Phaser.Geom.Intersects.RectangleToRectangle(projectile.sprite.getBounds(), enemy.sprite.getBounds())) {
                    enemy.health -= projectile.data.damage;
                    this.updateEnemyHealthBar(enemy);
                    if (enemy.health <= 0) {
                        this.destroyEnemy(enemy, j);
                    }
                    hit = true;
                    break;
                }
            }

            if (hit || projectile.sprite.x > this.sys.game.config.width) {
                projectile.sprite.destroy();
                this.projectiles.splice(i, 1);
            }
        }
    }

    shootProjectile(plant, target) {
        const projectileSprite = this.add.text(plant.sprite.x, plant.sprite.y, '●', { fontSize: '48px', color: '#00ff00' }).setOrigin(0.5);
        const projectile = {
            sprite: projectileSprite,
            data: plant.data.projectile || { damage: plant.data.damage, speed: 200 },
            row: plant.row
        };
        this.projectiles.push(projectile);
    }

    findEnemyInLane(lane) {
        return this.enemies.find(enemy => enemy.lane === lane && enemy.sprite.x < this.sys.game.config.width);
    }

    createPlantHealthBar(plant) {
        const x = plant.sprite.x;
        const y = plant.sprite.y - 35;
        
        // Create health bar background
        plant.healthBarBg = this.add.rectangle(x, y, 52, 10, 0x808080).setStrokeStyle(1, 0x000000);
        
        // Create health bar fill
        plant.healthBarFill = this.add.rectangle(x, y, 50, 8, 0x00ff00);
        
        plant.showingHealthBar = true;
    }

    updatePlantHealthBar(plant) {
        if (!plant.showingHealthBar) return;
        
        const healthPercent = plant.health / plant.maxHealth;
        const newWidth = 50 * healthPercent;
        
        // Update width and position to shrink from right to left
        plant.healthBarFill.displayWidth = newWidth;
        plant.healthBarFill.x = plant.sprite.x - 25 + (newWidth / 2);
        
        // Change color based on health percentage
        if (healthPercent > 0.6) {
            plant.healthBarFill.setFillStyle(0x00ff00); // Green
        } else if (healthPercent > 0.3) {
            plant.healthBarFill.setFillStyle(0xffff00); // Yellow
        } else {
            plant.healthBarFill.setFillStyle(0xff0000); // Red
        }
    }

    destroyPlant(plant) {
        plant.sprite.destroy();
        
        // Destroy health bar if it exists
        if (plant.showingHealthBar) {
            if (plant.healthBarBg) plant.healthBarBg.destroy();
            if (plant.healthBarFill) plant.healthBarFill.destroy();
        }
        
        this.grid[plant.row][plant.col].occupied = false;
        this.grid[plant.row][plant.col].plant = null;
        this.plants = this.plants.filter(p => p !== plant);
    }

    updateCooldowns(time) {
        document.querySelectorAll('.plant-card').forEach(card => {
            const plantType = card.id.split('-')[1];
            const plantData = this.plantsData[plantType];
            const cooldownTime = this.cooldowns[plantType];
            let timer = card.querySelector('.cooldown-timer');

            const onCooldown = cooldownTime > time;
            const notEnoughEnergy = this.energy < plantData.cost;

            if (onCooldown) {
                card.classList.add('disabled');
                if (!timer) {
                    timer = document.createElement('div');
                    timer.className = 'cooldown-timer';
                    card.appendChild(timer);
                }
                const remaining = Math.ceil((cooldownTime - time) / 1000);
                timer.textContent = remaining;
            } else if (notEnoughEnergy) {
                card.classList.add('disabled');
                if (timer) {
                    timer.remove();
                }
            } else {
                card.classList.remove('disabled');
                if (timer) {
                    timer.remove();
                }
            }
        });
    }

    checkGameState() {
        if (this.gameMode === 'adventure' && !this.gameWon && this.enemiesKilled >= this.totalEnemies && this.enemiesSpawned >= this.totalEnemies) {
            this.gameWon = true;
            this.showGameOver('You Won!');
        } else if (this.gameLost) {
            this.showGameOver('Zombies Ate Your Brains!');
        }
    }

    calculateTotalEnemiesForLevel() {
        return 10 + (this.currentLevel - 1) * 5;
    }

    showGameOver(message) {
        const overlay = this.add.rectangle(500, 250, 1000, 500, 0x000000, 0.7);
        const text = this.add.text(500, 200, message, { fontSize: '48px', fill: '#FF0000', align: 'center' }).setOrigin(0.5);

        const restartBtn = this.add.rectangle(500, 300, 200, 50, 0x8B4513).setInteractive();
        this.add.text(500, 300, 'Restart', { fontSize: '24px', fill: '#FFFFFF' }).setOrigin(0.5);

        const menuBtn = this.add.rectangle(500, 370, 200, 50, 0x654321).setInteractive();
        this.add.text(500, 370, 'Main Menu', { fontSize: '24px', fill: '#FFFFFF' }).setOrigin(0.5);

        restartBtn.on('pointerdown', () => this.restartGame());
        menuBtn.on('pointerdown', () => this.scene.start('MainMenuScene'));
    }

    restartGame() {
        this.cleanupGameState();
        this.scene.restart({ mode: this.gameMode, level: this.currentLevel });
    }

    cleanupGameState() {
        this.time.removeAllEvents();
        this.tweens.killAll();
        this.plants.forEach(p => p.sprite.destroy());
        this.enemies.forEach(e => {
            e.sprite.destroy();
            e.healthBarBg.destroy();
            e.healthBarFill.destroy();
        });
        this.projectiles.forEach(p => p.sprite.destroy());
        this.energyParticles.forEach(p => p.sprite.destroy());
        document.querySelectorAll('.cooldown-timer').forEach(timer => timer.remove());
        document.querySelectorAll('.plant-card').forEach(card => card.classList.remove('selected', 'disabled'));
    }

    resetGameVariables() {
        this.energy = 50;
        this.selectedPlant = null;
        this.plants = [];
        this.enemies = [];
        this.projectiles = [];
        this.energyParticles = [];
        this.cooldowns = {};
        this.gameWon = false;
        this.gameLost = false;
        this.waveStarted = false;
        this.enemiesSpawned = 0;
        this.enemiesKilled = 0;
        this.survivalTime = 0;
        this.difficultyMultiplier = 1.0;
        this.spawnInterval = 5000;

        if (this.grid.length > 0) {
            for (let row = 0; row < this.gridRows; row++) {
                for (let col = 0; col < this.gridCols; col++) {
                    if (this.grid[row] && this.grid[row][col]) {
                        this.grid[row][col].occupied = false;
                        this.grid[row][col].plant = null;
                    }
                }
            }
        }
        this.updateEnergyDisplay();
    }

    updateEnergyDisplay() {
        const energyEl = document.getElementById('energy-count');
        if (energyEl) energyEl.textContent = this.energy;
    }

    startEnemyMovement(enemy) {
        const targetX = -50;
        const distance = enemy.sprite.x - targetX;
        const duration = (distance / this.cellSize) * enemy.data.moveTime;

        enemy.moveTween = this.tweens.add({
            targets: [enemy.sprite, enemy.healthBarBg, enemy.healthBarFill],
            x: targetX,
            duration: duration,
            ease: 'Linear'
        });
    }

    updateEnemyHealthBar(enemy) {
        const healthPercent = enemy.health / enemy.maxHealth;
        const newWidth = 50 * healthPercent;
        
        // Update width and position to shrink from right to left
        enemy.healthBarFill.displayWidth = newWidth;
        enemy.healthBarFill.x = enemy.sprite.x - 25 + (newWidth / 2);
        
        // Change color based on health percentage
        if (healthPercent > 0.6) {
            enemy.healthBarFill.setFillStyle(0x00ff00); // Green
        } else if (healthPercent > 0.3) {
            enemy.healthBarFill.setFillStyle(0xffff00); // Yellow
        } else {
            enemy.healthBarFill.setFillStyle(0xff0000); // Red
        }
    }

    destroyEnemy(enemy, index) {
        if (enemy.moveTween) enemy.moveTween.stop();
        enemy.sprite.destroy();
        enemy.healthBarBg.destroy();
        enemy.healthBarFill.destroy();
        this.enemies.splice(index, 1);
        this.enemiesKilled++;
        this.energy = Math.min(this.energy + enemy.data.reward, this.maxEnergy);
        this.updateEnergyDisplay();
    }

    setupInput() {
        // Setup listeners for HTML plant cards
        document.querySelectorAll('.plant-card').forEach(card => {
            const plantType = card.id.split('-')[1];
            card.addEventListener('click', () => this.selectPlant(plantType));
        });
    }
}
