export default class MainMenuScene extends Phaser.Scene {
    constructor() {
        super({ key: 'MainMenuScene' });
    }

    preload() {
        // Load any menu assets if needed
    }

    create() {
        // Background
        this.add.rectangle(500, 250, 1000, 500, 0x228B22);
        
        // Title
        this.add.text(500, 80, 'PvZ-Lite', {
            fontSize: '64px',
            fill: '#FFD700',
            stroke: '#8B4513',
            strokeThickness: 6,
            fontFamily: 'Arial Black'
        }).setOrigin(0.5);
        
        this.add.text(500, 130, 'Tower Defense Game', {
            fontSize: '24px',
            fill: '#FFFFFF',
            stroke: '#000000',
            strokeThickness: 2
        }).setOrigin(0.5);
        
        // Adventure Mode Button
        const adventureBtn = this.add.rectangle(500, 200, 300, 60, 0x8B4513).setStrokeStyle(4, 0xFFD700).setInteractive();
        this.add.text(500, 200, 'Adventure Mode', { fontSize: '24px', fill: '#FFFFFF', fontWeight: 'bold' }).setOrigin(0.5);
        
        // Infinite Mode Button
        const infiniteBtn = this.add.rectangle(500, 280, 300, 60, 0x654321).setStrokeStyle(4, 0xFFD700).setInteractive();
        this.add.text(500, 280, 'Infinite Mode', { fontSize: '24px', fill: '#FFFFFF', fontWeight: 'bold' }).setOrigin(0.5);
        
        // Instructions
        this.add.text(500, 380, 'Adventure: Complete levels 1-10\nInfinite: Survive as long as possible!', { fontSize: '16px', fill: '#CCCCCC', align: 'center' }).setOrigin(0.5);
        
        // Button interactions
        adventureBtn.on('pointerdown', () => this.scene.start('LevelSelectScene'));
        adventureBtn.on('pointerover', () => adventureBtn.setFillStyle(0xA0522D));
        adventureBtn.on('pointerout', () => adventureBtn.setFillStyle(0x8B4513));
        
        infiniteBtn.on('pointerdown', () => this.scene.start('GameScene', { mode: 'infinite' }));
        infiniteBtn.on('pointerover', () => infiniteBtn.setFillStyle(0x8B4513));
        infiniteBtn.on('pointerout', () => infiniteBtn.setFillStyle(0x654321));
    }
}
