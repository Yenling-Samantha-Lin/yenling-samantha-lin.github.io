// 1. Find the elements on the page
const hoursInput = document.querySelector("#hours");
const minutesInput = document.querySelector("#minutes");
const secondsInput = document.querySelector("#seconds");
const startButton = document.querySelector("#start");
const cancelButton = document.querySelector("#cancel");
const message = document.querySelector("#message");
const treeA = document.querySelector("#tree-a");
const treeB = document.querySelector("#tree-b");
const ring = document.querySelector(".tree-ring");
const ringLine = document.querySelector(".tree-ring rect");

let timeLeft = 0;       // seconds left
let totalTime = 0;      // the full time, to work out the %
let timerId = null;     // the running timer (null = not running)
let isPaused = false;   // is the timer paused?
let currentStage = 0;   // which tree is showing now
let showingA = true;    // is picture A in front?
let audioCtx = null;    // for the beep sound

// 2. Read the 3 boxes and change everything into seconds
function readTime() {
  const h = Number(hoursInput.value);
  const m = Number(minutesInput.value);
  const s = Number(secondsInput.value);
  return h * 3600 + m * 60 + s;
}

// 3. Show the seconds in the 3 boxes, like 00 : 05 : 00
function showTime() {
  const h = Math.floor(timeLeft / 3600);
  const m = Math.floor((timeLeft % 3600) / 60);
  const s = timeLeft % 60;
  hoursInput.value = String(h).padStart(2, "0");
  minutesInput.value = String(m).padStart(2, "0");
  secondsInput.value = String(s).padStart(2, "0");
}

// 4. Choose the tree picture, and fade smoothly to it
function showTree() {
  const progress = (totalTime - timeLeft) / totalTime;  // 0 to 1
  let stage = 1;
  if (progress > 0.75) {
    stage = 4;
  } else if (progress > 0.5) {
    stage = 3;
  } else if (progress > 0.25) {
    stage = 2;
  }
  if (stage === currentStage) return;  // same tree, no change
  currentStage = stage;

  const front = showingA ? treeA : treeB;
  const back = showingA ? treeB : treeA;
  back.src = "../images/tree-" + stage + ".jpg";
  back.classList.remove("tree-hidden");  // fade in the new tree
  front.classList.add("tree-hidden");    // fade out the old tree
  showingA = !showingA;
}

// 5. Make the line shorter as time goes by
function showRing() {
  ringLine.style.strokeDashoffset = 100 * (totalTime - timeLeft) / totalTime;
}

// 6. Lock or unlock the 3 boxes
function lockInputs(locked) {
  hoursInput.disabled = locked;
  minutesInput.disabled = locked;
  secondsInput.disabled = locked;
}

// 7. Beep beep beep!
function playBeeps() {
  if (!audioCtx) return;
  for (let i = 0; i < 3; i++) {
    const sound = audioCtx.createOscillator();
    const volume = audioCtx.createGain();
    sound.frequency.value = 880;   // a high, clear note
    volume.gain.value = 0.2;       // not too loud
    sound.connect(volume);
    volume.connect(audioCtx.destination);
    const startAt = audioCtx.currentTime + i * 0.4;
    sound.start(startAt);
    sound.stop(startAt + 0.2);     // each beep lasts 0.2 seconds
  }
}

// 8. Every second: take away 1 second
function tick() {
  timeLeft = timeLeft - 1;
  showTime();
  showTree();
  showRing();
  if (timeLeft <= 0) {
    clearInterval(timerId);
    timerId = null;
    message.textContent = "Time's up! 🔔";
    startButton.textContent = "Start";
    lockInputs(false);
    playBeeps();
  }
}

// 9. Start, Pause and Resume (all one button)
startButton.addEventListener("click", () => {
  // Running? Then pause.
  if (timerId !== null) {
    clearInterval(timerId);
    timerId = null;
    isPaused = true;
    startButton.textContent = "Resume";
    return;
  }
  // Paused? Then keep going.
  if (isPaused) {
    isPaused = false;
    startButton.textContent = "Pause";
    timerId = setInterval(tick, 1000);
    return;
  }
  // Otherwise, a brand new start.
  timeLeft = readTime();
  if (timeLeft <= 0) {
    message.textContent = "Please enter a time first.";
    return;
  }
  if (!audioCtx) audioCtx = new AudioContext();  // get the sound ready
  message.textContent = "";
  totalTime = timeLeft;
  currentStage = 0;
  ring.classList.add("is-running");
  lockInputs(true);
  showTree();
  showRing();
  startButton.textContent = "Pause";
  timerId = setInterval(tick, 1000);
});

// 10. Cancel: stop and reset everything
cancelButton.addEventListener("click", () => {
  clearInterval(timerId);
  timerId = null;
  isPaused = false;
  startButton.textContent = "Start";
  message.textContent = "";
  lockInputs(false);
  if (totalTime > 0) timeLeft = totalTime;  // back to the time you set
  showTime();
  ring.classList.remove("is-running");
  ringLine.style.strokeDashoffset = 0;
  treeA.src = "../images/tree-4.jpg";      // back to the big tree
  treeA.classList.remove("tree-hidden");
  treeB.classList.add("tree-hidden");
  showingA = true;
  currentStage = 0;
});

// 11. When the page opens, show 00 : 05 : 00
timeLeft = readTime();
showTime();