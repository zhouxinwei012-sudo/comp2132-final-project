var MAX_WRONG = 6;

var words = [];
var currentWord = "";
var currentHint = "";
var guessedLetters = [];
var wrongGuesses = 0;
var gameOver = false;

var hangmanImage = document.getElementById("hangmanImage");
var hintText = document.getElementById("hintText");
var wrongCount = document.getElementById("wrongCount");
var guessedLettersText = document.getElementById("guessedLetters");
var wordDisplay = document.getElementById("wordDisplay");
var letterInput = document.getElementById("letterInput");
var guessBtn = document.getElementById("guessBtn");
var alphabetPanel = document.getElementById("alphabetPanel");
var messageBox = document.getElementById("messageBox");
var playAgainBtn = document.getElementById("playAgainBtn");

fetch("data/words.json")
  .then(function(response) {
    return response.json();
  })
  .then(function(data) {
    words = data;
    startNewGame();
  })
  .catch(function(error) {
    hintText.textContent = "Failed to load game data.";
    messageBox.textContent = "Error loading JSON data.";
    console.error(error);
  });

function startNewGame() {
  var randomIndex = Math.floor(Math.random() * words.length);
  var randomItem = words[randomIndex];

  currentWord = randomItem.word.toUpperCase();
  currentHint = randomItem.hint;
  guessedLetters = [];
  wrongGuesses = 0;
  gameOver = false;

  hintText.textContent = currentHint;
  wrongCount.textContent = wrongGuesses;
  guessedLettersText.textContent = "None";
  messageBox.textContent = "Start guessing!";
  letterInput.value = "";
  letterInput.disabled = false;
  guessBtn.disabled = false;
  playAgainBtn.disabled = true;

  updateHangmanImage();
  createAlphabetButtons();
  updateWordDisplay();
}

function createAlphabetButtons() {
  alphabetPanel.innerHTML = "";

  for (var i = 65; i <= 90; i++) {
    var letter = String.fromCharCode(i);
    var button = document.createElement("button");

    button.textContent = letter;
    button.className = "letter-btn";

    button.addEventListener("click", function() {
      processGuess(this.textContent);
    });

    alphabetPanel.appendChild(button);
  }
}

function updateWordDisplay() {
  var output = "";

  for (var i = 0; i < currentWord.length; i++) {
    var letter = currentWord[i];

    if (guessedLetters.indexOf(letter) !== -1) {
      output += '<span class="letter-box reveal">' + letter + '</span>';
    } else {
      output += '<span class="letter-box">_</span>';
    }
  }

  wordDisplay.innerHTML = output;
}

function updateHangmanImage() {
  hangmanImage.src = "images/hangman" + wrongGuesses + ".png";
}

function updateGuessedLetters() {
  if (guessedLetters.length > 0) {
    guessedLettersText.textContent = guessedLetters.join(", ");
  } else {
    guessedLettersText.textContent = "None";
  }
}

function disableLetterButton(letter) {
  var buttons = alphabetPanel.querySelectorAll("button");

  for (var i = 0; i < buttons.length; i++) {
    if (buttons[i].textContent === letter) {
      buttons[i].disabled = true;
      buttons[i].className = "letter-btn used";
    }
  }
}

function processGuess(inputLetter) {
  if (gameOver) {
    return;
  }

  var letter = inputLetter.toUpperCase();

  if (letter < "A" || letter > "Z" || letter.length !== 1) {
    messageBox.textContent = "Please enter one valid letter from A to Z.";
    return;
  }

  if (guessedLetters.indexOf(letter) !== -1) {
    messageBox.textContent = "You already guessed " + letter + ".";
    letterInput.value = "";
    return;
  }

  guessedLetters.push(letter);
  disableLetterButton(letter);
  updateGuessedLetters();

  if (currentWord.indexOf(letter) !== -1) {
    messageBox.textContent = "Good guess! " + letter + " is in the word.";
  } else {
    wrongGuesses++;
    wrongCount.textContent = wrongGuesses;
    updateHangmanImage();
    messageBox.textContent = "Sorry, " + letter + " is not in the word.";
  }

  updateWordDisplay();
  checkGameResult();
  letterInput.value = "";
  letterInput.focus();
}

function checkGameResult() {
  var allGuessed = true;

  for (var i = 0; i < currentWord.length; i++) {
    if (guessedLetters.indexOf(currentWord[i]) === -1) {
      allGuessed = false;
      break;
    }
  }

  if (allGuessed) {
    messageBox.textContent = "You won! The word was " + currentWord + ".";
    endGame();
    return;
  }

  if (wrongGuesses >= MAX_WRONG) {
    messageBox.textContent = "You lost! The word was " + currentWord + ".";

    var output = "";
    for (var i = 0; i < currentWord.length; i++) {
      output += '<span class="letter-box reveal">' + currentWord[i] + '</span>';
    }
    wordDisplay.innerHTML = output;

    endGame();
  }
}

function endGame() {
  gameOver = true;
  letterInput.disabled = true;
  guessBtn.disabled = true;
  playAgainBtn.disabled = false;

  var buttons = alphabetPanel.querySelectorAll("button");
  for (var i = 0; i < buttons.length; i++) {
    buttons[i].disabled = true;
  }
}

guessBtn.addEventListener("click", function() {
  processGuess(letterInput.value.trim());
});

letterInput.addEventListener("keydown", function(event) {
  if (event.key === "Enter") {
    processGuess(letterInput.value.trim());
  }
});

playAgainBtn.addEventListener("click", function() {
  startNewGame();
});