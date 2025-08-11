export default class LevelSelectScene extends Phaser.Scene {
    constructor() {
        super({ key: 'LevelSelectScene' });
    }

    create() {
        // Background
        this.add.rectangle(500, 250, 1000, 500, 0x2F4F2F);
        
        // Title
        this.add.text(500, 50, 'Select Level', {
            fontSize: '48px',
            fill: '#FFD700',
            stroke: '#8B4513',
            strokeThickness: 4
        }).setOrigin(0.5);
        
        // Create level buttons (2 rows of 5)
        for (let i = 1; i <= 10; i++) {
            const row = Math.floor((i - 1) / 5);
            const col = (i - 1) % 5;
            const x = 300 + col * 100;
            const y = 150 + row * 100;
            
            const levelBtn = this.add.rectangle(x, y, 80, 80, 0x8B4513).setStrokeStyle(3, 0xFFD700).setInteractive();
            this.add.text(x, y, i.toString(), { fontSize: '24px', fill: '#FFFFFF', fontWeight: 'bold' }).setOrigin(0.5);
            
            levelBtn.on('pointerdown', () => {
                this.scene.start('GameScene', { mode: 'adventure', level: i });
            });
            
            levelBtn.on('pointerover', () => {
                levelBtn.setFillStyle(0xA0522D);
                levelBtn.setScale(1.1);
            });
            
            levelBtn.on('pointerout', () => {
                levelBtn.setFillStyle(0x8B4513);
                levelBtn.setScale(1.0);
            });
        }

        // Back Button
        const backBtn = this.add.rectangle(500, 450, 200, 50, 0x654321).setStrokeStyle(3, 0xFFD700).setInteractive();
        this.add.text(500, 450, 'Back to Menu', { fontSize: '20px', fill: '#FFFFFF' }).setOrigin(0.5);

        backBtn.on('pointerdown', () => this.scene.start('MainMenuScene'));
        backBtn.on('pointerover', () => backBtn.setFillStyle(0x8B4513));
        backBtn.on('pointerout', () => backBtn.setFillStyle(0x654321));
    }
}
