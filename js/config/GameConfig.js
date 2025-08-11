import MainMenuScene from '../scenes/MainMenuScene.js';
import LevelSelectScene from '../scenes/LevelSelectScene.js';
import GameScene from '../scenes/GameScene.js';

const GameConfig = {
    type: Phaser.AUTO,
    width: 1000,
    height: 500,
    parent: 'game-container',
    backgroundColor: '#228B22',
    scene: [MainMenuScene, LevelSelectScene, GameScene],
    physics: {
        default: 'arcade',
        arcade: {
            gravity: { y: 0 },
            debug: false
        }
    },
    scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH
    }
};

export default GameConfig;
