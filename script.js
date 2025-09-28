// Global variables for game state and DOM elements
// EXPANDED TO 18 PAIRS FOR A 6x6 GRID (36 cards total)
const cardEmojis = [
    '🍔', '🍩', '🍕', '🌮', '🍦', '🍟', 
    '🍿', '🍎', '🍓', '🍇', '🍉', '🥝',
    '🍒', '🍋', '🍍', '🥕', '🥨', '🥐'
];
const gameGrid = document.getElementById('game-grid');
const movesCountElement = document.getElementById('moves-count');
const timerValueElement = document.getElementById('timer-value');
const messageBoard = document.getElementById('message-board');
const resetButton = document.getElementById('reset-button');
const winModal = document.getElementById('win-modal');

let cards = [];
let cardsFlipped = [];
let moves = 0;
let matchedPairs = 0;
let gameTimer;
let timeElapsed = 0;
let isGameActive = false;
let isProcessing = false;

// --- Utility Functions ---

/**
 * Formats total seconds into a M:SS string.
 * @param {number} totalSeconds - The total number of seconds elapsed.
 * @returns {string} The formatted time string.
 */
function formatTime(totalSeconds) {
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
}

/**
 * Fisher-Yates shuffle algorithm.
 * @param {Array<any>} array - The array to shuffle.
 */
function shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
}

// --- Game Logic ---

/**
 * Initializes or resets the game state and UI.
 */
function startGame() {
    // Reset game state variables
    cards = [];
    cardsFlipped = [];
    moves = 0;
    matchedPairs = 0;
    timeElapsed = 0;
    isProcessing = false;

    clearInterval(gameTimer);
    gameTimer = null;
    isGameActive = false;

    // Update UI
    movesCountElement.textContent = moves;
    timerValueElement.textContent = formatTime(timeElapsed);
    messageBoard.textContent = 'A challenging 6x6 grid! Flip two cards to find a match!';
    resetButton.textContent = 'Reset Game';

    // Generate card deck (18 pairs = 36 cards)
    const fullDeck = [...cardEmojis, ...cardEmojis];
    shuffleArray(fullDeck);

    // Clear existing grid and render new cards
    gameGrid.innerHTML = '';
    cards = fullDeck.map((emoji, index) => {
        const cardElement = createCardElement(emoji, index);
        gameGrid.appendChild(cardElement);
        return {
            id: index,
            value: emoji,
            element: cardElement,
            isFlipped: false,
            isMatched: false
        };
    });
}

/**
 * Creates the DOM element for a single card.
 * @param {string} emoji - The emoji symbol for the card front.
 * @param {number} id - The unique ID for the card.
 * @returns {HTMLElement} The created card element.
 */
function createCardElement(emoji, id) {
    const card = document.createElement('div');
    card.classList.add('card');
    card.dataset.id = id;
    card.addEventListener('click', () => handleCardClick(card));

    const front = document.createElement('div');
    front.classList.add('card-face', 'card-front');
    front.textContent = emoji;

    const back = document.createElement('div');
    back.classList.add('card-face', 'card-back');
    back.textContent = '?';

    card.appendChild(front);
    card.appendChild(back);

    return card;
}

/**
 * Starts the game timer.
 */
function startTimer() {
    if (gameTimer) return;
    isGameActive = true;
    gameTimer = setInterval(() => {
        timeElapsed++;
        timerValueElement.textContent = formatTime(timeElapsed);
    }, 1000);
    resetButton.textContent = 'Reset Game';
}

/**
 * Handles the click event on a card element.
 * @param {HTMLElement} cardElement - The DOM element of the card clicked.
 */
function handleCardClick(cardElement) {
    if (!isGameActive) {
        // Start the timer on the first click
        startTimer();
    }

    const cardId = parseInt(cardElement.dataset.id, 10);
    const card = cards[cardId];

    if (card.isFlipped || card.isMatched || isProcessing || cardsFlipped.length >= 2) {
        return;
    }

    // Flip the card
    cardElement.classList.add('is-flipped');
    card.isFlipped = true;
    cardsFlipped.push(card);

    if (cardsFlipped.length === 2) {
        isProcessing = true;
        incrementMoves();
        checkForMatch();
    }
}

function incrementMoves() {
    moves++;
    movesCountElement.textContent = moves;
}

function checkForMatch() {
    const [card1, card2] = cardsFlipped;

    if (card1.value === card2.value) {
        handleMatch(card1, card2);
    } else {
        handleNoMatch(card1, card2);
    }
}

/**
 * Handles a successful match.
 */
function handleMatch(card1, card2) {
    matchedPairs++;
    messageBoard.textContent = `Match Found! ${card1.value} is a pair!`;

    // Mark as matched and apply visual styles
    card1.isMatched = true;
    card2.isMatched = true;
    card1.element.classList.add('is-matched');
    card2.element.classList.add('is-matched');

    cardsFlipped = [];
    isProcessing = false;

    // Check for win condition against the full emoji array length (18)
    if (matchedPairs === cardEmojis.length) {
        setTimeout(gameOver, 500);
    }
}

/**
 * Handles a failed match.
 */
function handleNoMatch(card1, card2) {
    messageBoard.textContent = 'No match, try again!';

    // Wait a moment, then flip them back
    setTimeout(() => {
        card1.element.classList.remove('is-flipped');
        card2.element.classList.remove('is-flipped');
        card1.isFlipped = false;
        card2.isFlipped = false;

        cardsFlipped = [];
        isProcessing = false;
    }, 1000);
}

/**
 * Called when the game is over.
 */
function gameOver() {
    clearInterval(gameTimer);
    isGameActive = false;

    // Display modal with results
    document.getElementById('final-time').textContent = formatTime(timeElapsed);
    document.getElementById('final-moves').textContent = moves;
    winModal.style.display = 'flex';
}

/**
 * Hides the modal and restarts the game.
 */
function closeModal() {
    winModal.style.display = 'none';
    startGame();
}

// --- Event Listeners and Initialization ---

resetButton.addEventListener('click', startGame);

// Expose closeModal globally so it can be called from the HTML button
window.closeModal = closeModal;

// Initialize the game when the script loads
window.onload = startGame;

