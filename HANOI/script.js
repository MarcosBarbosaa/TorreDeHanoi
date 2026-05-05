let numDisks = 3;
let moves = 0;
let towers = [[], [], []];
let selectedTowerIndex = null;
let isAutoSolving = false;
let autoSolveTimeouts = [];

const diskCountInput = document.getElementById('diskCount');
const btnRestart = document.getElementById('btnRestart');
const btnSolve = document.getElementById('btnSolve');
const movesDisplay = document.getElementById('movesDisplay');
const winMessage = document.getElementById('winMessage');
const finalMovesDisplay = document.getElementById('finalMoves');
const btnPlayAgain = document.getElementById('btnPlayAgain');
const towerElements = document.querySelectorAll('.tower-wrapper');

const diskColors = [
    '#e74c3c', '#e67e22', '#f1c40f', '#2ecc71', 
    '#3498db', '#9b59b6', '#34495e', '#1abc9c'
];

function initGame() {
    clearAutoSolve();
    
    numDisks = parseInt(diskCountInput.value);
    if (numDisks < 3) numDisks = 3;
    if (numDisks > 8) numDisks = 8;
    diskCountInput.value = numDisks;

    moves = 0;
    selectedTowerIndex = null;
    isAutoSolving = false;
    updateMovesDisplay();
    winMessage.classList.add('hidden');
    btnSolve.disabled = false;
    diskCountInput.disabled = false;

    towers = [[], [], []];
    for (let i = numDisks; i >= 1; i--) {
        towers[0].push(i);
    }

    renderBoard();
}

function renderBoard() {
    for (let i = 0; i < 3; i++) {
        const container = document.getElementById(`tower-${i}`);
        container.innerHTML = '';

        towers[i].forEach((diskSize, index) => {
            const diskObj = document.createElement('div');
            diskObj.classList.add('disk');
            
            const minWidth = 30;
            const maxWidth = 90;
            const widthPercentage = minWidth + ((diskSize - 1) / (8 - 1)) * (maxWidth - minWidth);
            
            diskObj.style.width = `${widthPercentage}%`;
            diskObj.style.backgroundColor = diskColors[diskSize - 1];
            
            if (selectedTowerIndex === i && index === towers[i].length - 1) {
                diskObj.classList.add('selected');
            }

            container.appendChild(diskObj);
        });
    }
}

function handleTowerClick(clickedTowerIndex) {
    if (isAutoSolving) return;

    if (selectedTowerIndex === null) {
        if (towers[clickedTowerIndex].length > 0) {
            selectedTowerIndex = clickedTowerIndex;
            renderBoard();
        }
    } else {
        if (selectedTowerIndex === clickedTowerIndex) {
            selectedTowerIndex = null;
            renderBoard();
            return;
        }

        const sourceTower = towers[selectedTowerIndex];
        const targetTower = towers[clickedTowerIndex];

        const movingDisk = sourceTower[sourceTower.length - 1];
        const topTargetDisk = targetTower.length > 0 ? targetTower[targetTower.length - 1] : null;

        if (topTargetDisk === null || movingDisk < topTargetDisk) {
            targetTower.push(sourceTower.pop());
            moves++;
            updateMovesDisplay();
            selectedTowerIndex = null;
            renderBoard();
            checkWin();
        } else {
            selectedTowerIndex = null;
            renderBoard();
        }
    }
}

function updateMovesDisplay() {
    movesDisplay.innerText = moves;
}

function checkWin() {
    if (towers[2].length === numDisks || towers[1].length === numDisks) {
        winMessage.classList.remove('hidden');
        finalMovesDisplay.innerText = moves;
        btnSolve.disabled = true;
        diskCountInput.disabled = true;
    }
}

function solveHanoi() {
    if (isAutoSolving) return;
    
    initGame();
    isAutoSolving = true;
    btnSolve.disabled = true;
    diskCountInput.disabled = true;
    
    const movesList = [];
    
    function hanoi(n, source, target, aux) {
        if (n === 1) {
            movesList.push({ from: source, to: target });
            return;
        }
        hanoi(n - 1, source, aux, target);
        movesList.push({ from: source, to: target });
        hanoi(n - 1, aux, target, source);
    }

    hanoi(numDisks, 0, 2, 1);

    let delay = 500;
    movesList.forEach((move, i) => {
        const timeout = setTimeout(() => {
            const disk = towers[move.from].pop();
            towers[move.to].push(disk);
            moves++;
            updateMovesDisplay();
            renderBoard();

            if (i === movesList.length - 1) {
                isAutoSolving = false;
                checkWin();
            }
        }, delay * (i + 1));
        
        autoSolveTimeouts.push(timeout);
    });
}

function clearAutoSolve() {
    autoSolveTimeouts.forEach(clearTimeout);
    autoSolveTimeouts = [];
    isAutoSolving = false;
}

btnRestart.addEventListener('click', initGame);
btnPlayAgain.addEventListener('click', initGame);
btnSolve.addEventListener('click', solveHanoi);
diskCountInput.addEventListener('change', initGame);

towerElements.forEach((towerWrapper) => {
    towerWrapper.addEventListener('click', function() {
        const towerIndex = parseInt(this.getAttribute('data-tower'));
        handleTowerClick(towerIndex);
    });
});

window.onload = initGame;