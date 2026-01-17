document.addEventListener("DOMContentLoaded", function() {
    let gameSequence = [];
    let userSequence = [];
    let gameStarted = false;
    let level = 0;
    let score = 0;
    let gameActive = false;
    
    const buttonColors = ["red", "blue", "yellow", "purple"];
    const buttonElements = {
        red: document.getElementById("red"),
        blue: document.getElementById("blue"),
        yellow: document.getElementById("yellow"),
        purple: document.getElementById("purple")
    };
    
    const statusDisplay = document.getElementById("status");
    const levelDisplay = document.getElementById("level");
    const scoreDisplay = document.getElementById("score");
    const startBtn = document.getElementById("startBtn");
    const resetBtn = document.getElementById("resetBtn");
    
    // Sound effects
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const colorSounds = {
        red: 523.25,
        blue: 392,
        yellow: 659.25,
        purple: 293.66
    };
    
    function playSound(frequency, duration = 150) {
        try {
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);
            
            oscillator.frequency.value = frequency;
            oscillator.type = "sine";
            
            gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + duration / 1000);
            
            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + duration / 1000);
        } catch (e) {
            console.log("Audio context error:", e);
        }
    }
    
    function buttonFlash(color) {
        return new Promise(resolve => {
            const btn = buttonElements[color];
            btn.classList.add("flash");
            playSound(colorSounds[color], 150);
            
            setTimeout(() => {
                btn.classList.remove("flash");
                setTimeout(resolve, 100);
            }, 150);
        });
    }
    
    function updateDisplay() {
        levelDisplay.textContent = level;
        scoreDisplay.textContent = score;
    }
    
    function generateRandomColor() {
        const randomIndex = Math.floor(Math.random() * 4);
        return buttonColors[randomIndex];
    }
    
    async function nextLevel() {
        userSequence = [];
        level++;
        score = level * 10;
        updateDisplay();
        statusDisplay.textContent = `Level ${level} - Simon's Turn`;
        
        const randomColor = generateRandomColor();
        gameSequence.push(randomColor);
        
        gameActive = false;
        await new Promise(resolve => setTimeout(resolve, 500));
        
        // Play the entire sequence
        for (let color of gameSequence) {
            await buttonFlash(color);
            await new Promise(resolve => setTimeout(resolve, 200));
        }
        
        gameActive = true;
        statusDisplay.textContent = `Level ${level} - Your Turn`;
    }
    
    function handleButtonClick(color) {
        if (!gameActive || !gameStarted) return;
        
        userSequence.push(color);
        buttonFlash(color);
        
        // Check if user's click matches the game sequence
        const index = userSequence.length - 1;
        
        if (userSequence[index] !== gameSequence[index]) {
            // Wrong! Game Over
            gameActive = false;
            statusDisplay.textContent = `Game Over! Final Score: ${score}. Press START to play again.`;
            gameStarted = false;
            startBtn.disabled = false;
            return;
        }
        
        // Check if user has completed the entire sequence
        if (userSequence.length === gameSequence.length) {
            gameActive = false;
            statusDisplay.textContent = "Great! Next level coming...";
            setTimeout(() => {
                nextLevel();
            }, 1000);
        }
    }
    
    function startGame() {
        if (gameStarted) return;
        
        gameStarted = true;
        gameActive = false;
        gameSequence = [];
        userSequence = [];
        level = 0;
        score = 0;
        updateDisplay();
        
        startBtn.disabled = true;
        statusDisplay.textContent = "Starting...";
        
        setTimeout(() => {
            nextLevel();
        }, 500);
    }
    
    function resetGame() {
        gameStarted = false;
        gameActive = false;
        gameSequence = [];
        userSequence = [];
        level = 0;
        score = 0;
        updateDisplay();
        statusDisplay.textContent = "Game Reset. Press START or Any Key to Begin";
        startBtn.disabled = false;
    }
    
    // Event Listeners
    startBtn.addEventListener("click", startGame);
    resetBtn.addEventListener("click", resetGame);
    
    document.addEventListener("keypress", (e) => {
        if (!gameStarted) {
            startGame();
        }
    });
    
    // Button click listeners
    Object.entries(buttonElements).forEach(([color, element]) => {
        element.addEventListener("click", () => {
            handleButtonClick(color);
        });
    });
    
    // Initialize display
    updateDisplay();
});

