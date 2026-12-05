// Made by West and David on April 9th 2025
// Web version

const WIDTH = 1000;
const HEIGHT = 1000;
const SAVE_KEY = "number-meyhem-save";

const Numberrect = {
  x: WIDTH / 3,
  y: HEIGHT / 3,
  width: WIDTH / 3,
  height: HEIGHT / 3,
};

const Upgraderect = {
  x: 50,
  y: 330,
  width: 280,
  height: 160,
};

const Doublerect = {
  x: 360,
  y: 330,
  width: 280,
  height: 160,
};

const Missionsrect = {
  x: 670,
  y: 330,
  width: 280,
  height: 160,
};

const MoreClickersrect = {
  x: 205,
  y: 550,
  width: 280,
  height: 160,
};

const MergeClickersrect = {
  x: 515,
  y: 550,
  width: 280,
  height: 160,
};

const ShopToggleRect = {
  x: 900,
  y: 20,
  width: 80,
  height: 80,
};

const MissionsToggleRect = {
  x: 810,
  y: 20,
  width: 80,
  height: 80,
};

const LeaderboardToggleRect = {
  x: 720,
  y: 20,
  width: 80,
  height: 80,
};

const missions = [
  { target: 100, clickValueReward: 500, clickerReward: 1 },
  { target: 1000, clickValueReward: 500, clickerReward: 1 },
  { target: 5000, clickValueReward: 2500, clickerReward: 5 },
  { target: 10000, clickValueReward: 4000, clickerReward: 10 },
  { target: 100000, clickValueReward: 20000, clickerReward: 20 },
];

function missionRect(index) {
  return {
    x: 100,
    y: 285 + index * 94,
    width: 800,
    height: 82,
  };
}

const defaultData = {
  Money: 100,
  clickmoney: 1,
  UpgradeMoney: 5,
  DoubleMoney: 1000,
  MissionsPurchased: false,
  MissionsClaimed: [false, false, false, false, false],
  Clickers: 0,
  BronzeClickers: 0,
  MoreClickersCost: 30000,
  MergeCost: 50000,
};

let data = loadSave();
let shopOpen = false;
let missionsOpen = false;
let leaderboardOpen = false;
let leaderboardPlayers = [];
let leaderboardScroll = 0;
let leaderboardMessage = "Connecting to leaderboard...";
let leaderboardFirebase = null;
let leaderboardPlayerRef = null;
let moneyBoxRect = { x: 0, y: 0, width: 140, height: 70 };
let moneyTapCount = 0;
let lastMoneyTapAt = 0;
let upgradeHoldTimer = null;
let heldUpgradeRect = null;

const canvas = document.getElementById("game");
const screen = canvas.getContext("2d");

function loadSave() {
  try {
    const raw = window.localStorage.getItem(SAVE_KEY);
    if (!raw) {
      return { ...defaultData, MissionsClaimed: [...defaultData.MissionsClaimed] };
    }
    const saved = JSON.parse(raw);
    return {
      Money: Number(saved.Money) || defaultData.Money,
      clickmoney: Number(saved.clickmoney) || defaultData.clickmoney,
      UpgradeMoney: Number(saved.UpgradeMoney) || defaultData.UpgradeMoney,
      DoubleMoney: Number(saved.DoubleMoney) || defaultData.DoubleMoney,
      MissionsPurchased: saved.MissionsPurchased === true,
      MissionsClaimed: missions.map((_, index) =>
        Array.isArray(saved.MissionsClaimed)
          ? saved.MissionsClaimed[index] === true
          : index === 0 && saved.FirstMissionClaimed === true
      ),
      Clickers: Number(saved.Clickers) || defaultData.Clickers,
      BronzeClickers: Number(saved.BronzeClickers) || defaultData.BronzeClickers,
      MoreClickersCost: Number(saved.MoreClickersCost) || defaultData.MoreClickersCost,
      MergeCost: Number(saved.MergeCost) || defaultData.MergeCost,
    };
  } catch (error) {
    return { ...defaultData, MissionsClaimed: [...defaultData.MissionsClaimed] };
  }
}

function getAvailableMissionIndex() {
  const index = data.MissionsClaimed.findIndex((claimed) => !claimed);
  return index === -1 ? null : index;
}

function getPlayerNickname(playerNumber) {
  const colors = [
    "Amber", "Azure", "Coral", "Clover", "Lilac", "Mango", "Mint", "Peach",
    "Ruby", "Sage", "Silver", "Sunny", "Teal", "Violet", "Apricot", "Indigo",
    "Rose", "Turquoise", "Cocoa", "Lavender",
  ];
  const animals = [
    "Otter", "Fox", "Bunny", "Panda", "Koala", "Penguin", "Hedgehog", "Raccoon",
    "Kitten", "Puppy", "Dolphin", "Turtle", "Lamb", "Squirrel", "Duck", "Fawn",
    "Badger", "Beaver", "Robin", "Hamster", "Capybara", "Seal", "Owl", "Deer",
    "Ferret", "Mole", "Parrot", "Puffin", "Quokka", "Sloth", "Swan", "Whale",
    "Chinchilla", "Gecko", "Llama", "Marmot", "Mink", "Mouse", "Narwhal", "Yak",
  ];
  const extraWords = [
    "Bouncy", "Cozy", "Daring", "Fluffy", "Gentle", "Happy", "Jolly", "Kind",
    "Lucky", "Merry", "Nimble", "Peppy", "Quiet", "Sleepy", "Tiny", "Wiggly",
    "Zippy", "Dreamy", "Curious", "Friendly",
  ];

  const id = Math.max(0, Math.floor(Number(playerNumber) || 1) - 1);
  const combinationCount = colors.length * animals.length;
  const combinationIndex = (id * 137 + 431) % combinationCount;
  const color = colors[Math.floor(combinationIndex / animals.length)];
  const animal = animals[combinationIndex % animals.length];
  let extraIndex = Math.floor(id / combinationCount);
  const extraName = [];
  while (extraIndex > 0) {
    extraName.unshift(extraWords[extraIndex % extraWords.length]);
    extraIndex = Math.floor(extraIndex / extraWords.length);
  }
  return [color, ...extraName, animal].join(" ");
}

function saveGame() {
  window.localStorage.setItem(SAVE_KEY, JSON.stringify(data));
}

async function updateLeaderboardScore() {
  if (!leaderboardFirebase || !leaderboardPlayerRef) {
    return;
  }

  try {
    await leaderboardFirebase.update(leaderboardPlayerRef, {
      clickValue: data.clickmoney,
      online: true,
      lastSeen: leaderboardFirebase.serverTimestamp(),
    });
  } catch (error) {
    leaderboardMessage = "Leaderboard update failed: " + (error.code || error.message || "unknown error");
    draw();
  }
}

async function initializeLeaderboard() {
  const config = window.NUMBER_MAYHEM_FIREBASE_CONFIG;
  if (!config || !config.apiKey || !config.databaseURL) {
    leaderboardMessage = "Firebase setup is needed for the shared leaderboard.";
    draw();
    return;
  }

  try {
    const appModule = await import("https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js");
    const authModule = await import("https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js");
    const databaseModule = await import("https://www.gstatic.com/firebasejs/10.12.5/firebase-database.js");
    const app = appModule.getApps().find((existingApp) => existingApp.name === "number-mayhem") ||
      appModule.initializeApp(config, "number-mayhem");
    const auth = authModule.getAuth(app);

    let unsubscribeAuth = () => {};
    let user = await new Promise((resolve, reject) => {
      unsubscribeAuth = authModule.onAuthStateChanged(
        auth,
        (currentUser) => {
          unsubscribeAuth();
          resolve(currentUser);
        },
        reject
      );
    });
    if (!user) {
      const credential = await authModule.signInAnonymously(auth);
      user = credential.user;
    }

    const database = databaseModule.getDatabase(app);
    const playersRef = databaseModule.ref(database, "numberMayhem/players");
    const playerRef = databaseModule.ref(database, "numberMayhem/players/" + user.uid);
    const playerSnapshot = await databaseModule.get(playerRef);
    let playerNumber = Number(playerSnapshot.val()?.playerNumber);

    if (!Number.isInteger(playerNumber) || playerNumber < 1) {
      const counterRef = databaseModule.ref(database, "numberMayhem/meta/playerCount");
      const transaction = await databaseModule.runTransaction(counterRef, (currentCount) =>
        (Number(currentCount) || 0) + 1
      );
      if (!transaction.committed) {
        throw new Error("Could not assign a player number.");
      }
      playerNumber = Number(transaction.snapshot.val());
    }

    await databaseModule.update(playerRef, {
      playerNumber,
      clickValue: data.clickmoney,
      online: true,
      lastSeen: databaseModule.serverTimestamp(),
    });
    await databaseModule.onDisconnect(playerRef).update({
      online: false,
      lastSeen: databaseModule.serverTimestamp(),
    });

    leaderboardFirebase = {
      update: databaseModule.update,
      serverTimestamp: databaseModule.serverTimestamp,
    };
    leaderboardPlayerRef = playerRef;
    leaderboardMessage = "Updates every minute • You are " + getPlayerNickname(playerNumber);

    databaseModule.onValue(
      playersRef,
      (snapshot) => {
        const players = snapshot.val() || {};
        leaderboardPlayers = Object.values(players)
          .filter((player) => Number.isInteger(Number(player.playerNumber)))
          .sort((a, b) =>
            Number(b.clickValue || 0) - Number(a.clickValue || 0) ||
            Number(a.playerNumber) - Number(b.playerNumber)
          );
        leaderboardScroll = Math.min(leaderboardScroll, Math.max(0, leaderboardPlayers.length - 8));
        draw();
      },
      (error) => {
        leaderboardMessage = "Leaderboard read failed: " + (error.code || error.message || "unknown error");
        draw();
      }
    );
    await updateLeaderboardScore();
  } catch (error) {
    leaderboardMessage = "Leaderboard connection failed: " + (error.code || error.message || "unknown error");
    draw();
  }
}

function pointInRect(pos, rect) {
  return (
    pos.x >= rect.x &&
    pos.x <= rect.x + rect.width &&
    pos.y >= rect.y &&
    pos.y <= rect.y + rect.height
  );
}

function countAffordableUpgrades() {
  return (
    Number(data.Money >= data.UpgradeMoney) +
    Number(data.Money >= data.DoubleMoney) +
    Number(!data.MissionsPurchased && data.Money >= 10000) +
    Number(data.clickmoney >= 2000 && data.Money >= data.MoreClickersCost) +
    Number(data.clickmoney >= 2000 && data.Clickers >= 5 && data.Money >= data.MergeCost)
  );
}

function mousePos(event) {
  const bounds = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - bounds.left) * WIDTH) / bounds.width,
    y: ((event.clientY - bounds.top) * HEIGHT) / bounds.height,
  };
}

function drawWaterfallBackground() {
  const sky = screen.createLinearGradient(0, 0, 0, HEIGHT);
  sky.addColorStop(0, "#76c9e8");
  sky.addColorStop(0.55, "#d2eff2");
  sky.addColorStop(1, "#55a9bb");
  screen.fillStyle = sky;
  screen.fillRect(0, 0, WIDTH, HEIGHT);

  // Soft clouds and distant mountain peaks give the scene depth.
  screen.fillStyle = "rgba(255, 255, 255, 0.48)";
  [[155, 150, 100], [820, 120, 130], [440, 215, 72]].forEach(([x, y, radius]) => {
    screen.beginPath();
    screen.arc(x, y, radius, 0, Math.PI * 2);
    screen.fill();
  });

  screen.fillStyle = "#789d9b";
  screen.beginPath();
  screen.moveTo(0, 570);
  screen.lineTo(150, 230);
  screen.lineTo(270, 440);
  screen.lineTo(430, 175);
  screen.lineTo(650, 540);
  screen.lineTo(790, 260);
  screen.lineTo(1000, 565);
  screen.lineTo(1000, 760);
  screen.lineTo(0, 760);
  screen.closePath();
  screen.fill();

  screen.fillStyle = "#4d7775";
  screen.beginPath();
  screen.moveTo(0, 665);
  screen.lineTo(250, 365);
  screen.lineTo(410, 600);
  screen.lineTo(600, 300);
  screen.lineTo(820, 650);
  screen.lineTo(930, 430);
  screen.lineTo(1000, 535);
  screen.lineTo(1000, 830);
  screen.lineTo(0, 830);
  screen.closePath();
  screen.fill();

  // Snow caps on the tallest peaks.
  screen.fillStyle = "rgba(238, 250, 246, 0.9)";
  screen.beginPath();
  screen.moveTo(150, 230);
  screen.lineTo(205, 325);
  screen.lineTo(175, 312);
  screen.lineTo(155, 340);
  screen.lineTo(133, 310);
  screen.lineTo(110, 329);
  screen.closePath();
  screen.fill();
  screen.beginPath();
  screen.moveTo(430, 175);
  screen.lineTo(492, 280);
  screen.lineTo(456, 263);
  screen.lineTo(430, 300);
  screen.lineTo(402, 260);
  screen.lineTo(372, 282);
  screen.closePath();
  screen.fill();

  // Waterfall spilling from the mountain into the river below.
  const water = screen.createLinearGradient(610, 0, 760, 0);
  water.addColorStop(0, "rgba(125, 225, 241, 0.78)");
  water.addColorStop(0.45, "rgba(232, 252, 255, 0.95)");
  water.addColorStop(1, "rgba(72, 179, 213, 0.84)");
  screen.fillStyle = water;
  screen.beginPath();
  screen.moveTo(600, 300);
  screen.lineTo(710, 300);
  screen.bezierCurveTo(700, 420, 755, 555, 724, 700);
  screen.bezierCurveTo(710, 770, 760, 830, 800, 875);
  screen.lineTo(520, 875);
  screen.bezierCurveTo(580, 820, 635, 760, 620, 690);
  screen.bezierCurveTo(590, 550, 630, 420, 600, 300);
  screen.closePath();
  screen.fill();

  screen.strokeStyle = "rgba(255, 255, 255, 0.75)";
  screen.lineWidth = 9;
  [[643, 370, 626, 650], [676, 340, 685, 690], [704, 390, 720, 660]].forEach(([x1, y1, x2, y2]) => {
    screen.beginPath();
    screen.moveTo(x1, y1);
    screen.bezierCurveTo(x1 + 18, y1 + 100, x2 - 18, y2 - 100, x2, y2);
    screen.stroke();
  });

  const river = screen.createLinearGradient(0, 825, 0, 1000);
  river.addColorStop(0, "#65c5d5");
  river.addColorStop(1, "#247f9e");
  screen.fillStyle = river;
  screen.fillRect(0, 875, WIDTH, 125);
  screen.strokeStyle = "rgba(226, 252, 255, 0.45)";
  screen.lineWidth = 5;
  [900, 940, 980].forEach((y, index) => {
    screen.beginPath();
    screen.moveTo(40 + index * 75, y);
    screen.quadraticCurveTo(270, y - 15, 440, y);
    screen.quadraticCurveTo(690, y + 15, 950, y - 2);
    screen.stroke();
  });

  // Forested valley edges frame the waterfall.
  screen.fillStyle = "#315d50";
  [[0, 750], [82, 790], [930, 760], [1000, 720], [170, 815], [865, 820]].forEach(([x, y]) => {
    screen.beginPath();
    screen.moveTo(x - 70, 890);
    screen.lineTo(x, y);
    screen.lineTo(x + 70, 890);
    screen.closePath();
    screen.fill();
  });
}

function drawBlizzardBackground() {
  const sky = screen.createLinearGradient(0, 0, 0, HEIGHT);
  sky.addColorStop(0, "#526b83");
  sky.addColorStop(0.58, "#a9c5d6");
  sky.addColorStop(1, "#edf7fa");
  screen.fillStyle = sky;
  screen.fillRect(0, 0, WIDTH, HEIGHT);

  screen.fillStyle = "rgba(224, 239, 248, 0.72)";
  [[130, 180, 190, 85], [470, 120, 230, 100], [835, 205, 230, 90]].forEach(([x, y, rx, ry]) => {
    screen.beginPath();
    screen.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    screen.fill();
  });

  screen.fillStyle = "#718ba0";
  screen.beginPath();
  screen.moveTo(0, 710);
  screen.lineTo(180, 390);
  screen.lineTo(350, 650);
  screen.lineTo(590, 330);
  screen.lineTo(800, 665);
  screen.lineTo(940, 420);
  screen.lineTo(1000, 510);
  screen.lineTo(1000, 1000);
  screen.lineTo(0, 1000);
  screen.closePath();
  screen.fill();

  screen.fillStyle = "#edf7fa";
  screen.beginPath();
  screen.moveTo(0, 820);
  screen.quadraticCurveTo(250, 760, 500, 835);
  screen.quadraticCurveTo(760, 900, 1000, 790);
  screen.lineTo(1000, 1000);
  screen.lineTo(0, 1000);
  screen.closePath();
  screen.fill();

  // Dense diagonal snow and gusts make the scene feel like a whiteout.
  screen.lineWidth = 5;
  screen.strokeStyle = "rgba(255, 255, 255, 0.78)";
  for (let i = 0; i < 75; i += 1) {
    const x = (i * 137 + 41) % WIDTH;
    const y = (i * 197 + 73) % HEIGHT;
    const length = 28 + (i % 5) * 9;
    screen.beginPath();
    screen.moveTo(x, y);
    screen.lineTo(x - length, y + length * 0.55);
    screen.stroke();
  }
  screen.strokeStyle = "rgba(231, 248, 255, 0.68)";
  screen.lineWidth = 12;
  [[70, 430], [650, 310], [430, 730]].forEach(([x, y]) => {
    screen.beginPath();
    screen.moveTo(x, y);
    screen.quadraticCurveTo(x + 170, y - 85, x + 330, y - 30);
    screen.stroke();
  });
}

function drawRainstormBackground() {
  const sky = screen.createLinearGradient(0, 0, 0, HEIGHT);
  sky.addColorStop(0, "#172234");
  sky.addColorStop(0.62, "#39485d");
  sky.addColorStop(1, "#172b3b");
  screen.fillStyle = sky;
  screen.fillRect(0, 0, WIDTH, HEIGHT);

  screen.fillStyle = "#263344";
  [[115, 145, 210, 105], [420, 115, 250, 120], [760, 150, 260, 110], [970, 210, 170, 95]].forEach(([x, y, rx, ry]) => {
    screen.beginPath();
    screen.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    screen.fill();
  });

  // Rain slants across the whole scene.
  screen.strokeStyle = "rgba(170, 211, 235, 0.62)";
  screen.lineWidth = 4;
  for (let i = 0; i < 100; i += 1) {
    const x = (i * 113 + 27) % WIDTH;
    const y = (i * 181 + 19) % HEIGHT;
    screen.beginPath();
    screen.moveTo(x, y);
    screen.lineTo(x - 24, y + 58);
    screen.stroke();
  }

  screen.fillStyle = "#172b34";
  screen.beginPath();
  screen.moveTo(0, 805);
  screen.lineTo(170, 725);
  screen.lineTo(360, 800);
  screen.lineTo(610, 700);
  screen.lineTo(830, 790);
  screen.lineTo(1000, 720);
  screen.lineTo(1000, 1000);
  screen.lineTo(0, 1000);
  screen.closePath();
  screen.fill();

  // Bright jagged bolts with a soft glow against the storm clouds.
  screen.save();
  screen.shadowColor = "#e9f8ff";
  screen.shadowBlur = 35;
  screen.strokeStyle = "#f4fbff";
  screen.lineWidth = 13;
  screen.lineJoin = "miter";
  screen.beginPath();
  screen.moveTo(760, 190);
  screen.lineTo(700, 360);
  screen.lineTo(765, 350);
  screen.lineTo(680, 565);
  screen.stroke();
  screen.beginPath();
  screen.moveTo(275, 160);
  screen.lineTo(230, 300);
  screen.lineTo(285, 290);
  screen.lineTo(220, 445);
  screen.stroke();
  screen.restore();
}

function drawIslandBackground() {
  const sky = screen.createLinearGradient(0, 0, 0, HEIGHT);
  sky.addColorStop(0, "#62c9ee");
  sky.addColorStop(0.55, "#b8eff4");
  sky.addColorStop(1, "#32a9c5");
  screen.fillStyle = sky;
  screen.fillRect(0, 0, WIDTH, HEIGHT);

  screen.fillStyle = "#fff2a8";
  screen.beginPath();
  screen.arc(820, 165, 82, 0, Math.PI * 2);
  screen.fill();

  screen.fillStyle = "rgba(255, 255, 255, 0.78)";
  [[160, 170, 105, 35], [470, 240, 125, 40], [770, 310, 95, 30]].forEach(([x, y, rx, ry]) => {
    screen.beginPath();
    screen.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    screen.fill();
  });

  // Shallow turquoise water with gentle wave lines.
  screen.fillStyle = "#23a9c3";
  screen.fillRect(0, 590, WIDTH, 410);
  screen.strokeStyle = "rgba(213, 250, 255, 0.55)";
  screen.lineWidth = 6;
  [[645, 105, 180], [760, 155, 260], [885, 70, 145], [950, 210, 230]].forEach(([y, x, length]) => {
    screen.beginPath();
    screen.moveTo(x, y);
    screen.quadraticCurveTo(x + length / 2, y - 14, x + length, y);
    screen.stroke();
  });

  // A sandy island rising above the water.
  screen.fillStyle = "#e8c77d";
  screen.beginPath();
  screen.moveTo(100, 710);
  screen.quadraticCurveTo(250, 640, 380, 675);
  screen.quadraticCurveTo(500, 575, 650, 645);
  screen.quadraticCurveTo(805, 615, 920, 705);
  screen.quadraticCurveTo(820, 800, 700, 815);
  screen.quadraticCurveTo(440, 860, 240, 800);
  screen.quadraticCurveTo(145, 780, 100, 710);
  screen.fill();

  screen.fillStyle = "#39a85b";
  screen.beginPath();
  screen.moveTo(190, 700);
  screen.quadraticCurveTo(315, 625, 425, 672);
  screen.quadraticCurveTo(535, 590, 650, 650);
  screen.quadraticCurveTo(785, 625, 850, 700);
  screen.quadraticCurveTo(650, 740, 460, 730);
  screen.quadraticCurveTo(300, 750, 190, 700);
  screen.fill();

  // Small island house.
  screen.fillStyle = "#fff1cf";
  screen.fillRect(465, 515, 125, 110);
  screen.fillStyle = "#9c563c";
  screen.beginPath();
  screen.moveTo(445, 520);
  screen.lineTo(528, 445);
  screen.lineTo(610, 520);
  screen.closePath();
  screen.fill();
  screen.fillStyle = "#6b4934";
  screen.fillRect(514, 565, 35, 60);
  screen.fillStyle = "#79cfe0";
  screen.fillRect(478, 540, 27, 27);
  screen.fillRect(552, 540, 27, 27);

  // A palm tree gives the island a tropical silhouette.
  screen.strokeStyle = "#795333";
  screen.lineWidth = 18;
  screen.beginPath();
  screen.moveTo(730, 690);
  screen.quadraticCurveTo(760, 570, 720, 470);
  screen.stroke();
  screen.strokeStyle = "#267e45";
  screen.lineWidth = 15;
  [[720, 470, 620, 435], [720, 470, 650, 490], [720, 470, 810, 410], [720, 470, 825, 475], [720, 470, 750, 370]].forEach(([x1, y1, x2, y2]) => {
    screen.beginPath();
    screen.moveTo(x1, y1);
    screen.quadraticCurveTo((x1 + x2) / 2, y2 - 25, x2, y2);
    screen.stroke();
  });
}

function drawHawaiiBackground() {
  const sky = screen.createLinearGradient(0, 0, 0, HEIGHT);
  sky.addColorStop(0, "#42bce3");
  sky.addColorStop(0.52, "#ffd18a");
  sky.addColorStop(1, "#fa8e68");
  screen.fillStyle = sky;
  screen.fillRect(0, 0, WIDTH, HEIGHT);

  screen.fillStyle = "#fff0aa";
  screen.beginPath();
  screen.arc(230, 270, 95, 0, Math.PI * 2);
  screen.fill();

  screen.fillStyle = "#1c9ebc";
  screen.fillRect(0, 565, WIDTH, 435);
  screen.fillStyle = "#176c7c";
  screen.beginPath();
  screen.moveTo(0, 665);
  screen.lineTo(170, 455);
  screen.lineTo(315, 610);
  screen.lineTo(510, 420);
  screen.lineTo(740, 645);
  screen.lineTo(900, 500);
  screen.lineTo(1000, 570);
  screen.lineTo(1000, 750);
  screen.lineTo(0, 750);
  screen.closePath();
  screen.fill();

  screen.fillStyle = "#e8c486";
  screen.beginPath();
  screen.moveTo(0, 810);
  screen.quadraticCurveTo(240, 745, 460, 815);
  screen.quadraticCurveTo(700, 875, 1000, 785);
  screen.lineTo(1000, 1000);
  screen.lineTo(0, 1000);
  screen.closePath();
  screen.fill();

  screen.strokeStyle = "#68462f";
  screen.lineWidth = 22;
  screen.beginPath();
  screen.moveTo(825, 830);
  screen.quadraticCurveTo(790, 650, 845, 465);
  screen.stroke();
  screen.strokeStyle = "#247448";
  screen.lineWidth = 17;
  [[845, 465, 690, 420], [845, 465, 705, 500], [845, 465, 965, 390], [845, 465, 990, 480], [845, 465, 870, 350]].forEach(([x1, y1, x2, y2]) => {
    screen.beginPath();
    screen.moveTo(x1, y1);
    screen.quadraticCurveTo((x1 + x2) / 2, y2 - 25, x2, y2);
    screen.stroke();
  });
}

function drawMilitaryBaseBackground() {
  const sky = screen.createLinearGradient(0, 0, 0, HEIGHT);
  sky.addColorStop(0, "#72877c");
  sky.addColorStop(0.65, "#b2b29a");
  sky.addColorStop(1, "#4e5947");
  screen.fillStyle = sky;
  screen.fillRect(0, 0, WIDTH, HEIGHT);

  // Low hills and a subdued camouflage ground.
  screen.fillStyle = "#4d6549";
  screen.beginPath();
  screen.moveTo(0, 650);
  screen.quadraticCurveTo(230, 560, 420, 655);
  screen.quadraticCurveTo(720, 535, 1000, 640);
  screen.lineTo(1000, 1000);
  screen.lineTo(0, 1000);
  screen.closePath();
  screen.fill();
  screen.fillStyle = "#66724d";
  [[90, 760, 200, 80], [430, 880, 260, 100], [820, 740, 240, 95]].forEach(([x, y, rx, ry]) => {
    screen.beginPath();
    screen.ellipse(x, y, rx, ry, -0.15, 0, Math.PI * 2);
    screen.fill();
  });

  // Barracks building.
  screen.fillStyle = "#b0aa83";
  screen.fillRect(260, 440, 380, 250);
  screen.fillStyle = "#525c4d";
  screen.beginPath();
  screen.moveTo(230, 445);
  screen.lineTo(450, 335);
  screen.lineTo(670, 445);
  screen.closePath();
  screen.fill();
  screen.fillStyle = "#526454";
  [300, 390, 480, 570].forEach((x) => screen.fillRect(x, 500, 48, 65));
  screen.fillStyle = "#554a37";
  screen.fillRect(420, 590, 65, 100);

  // Simple watchtower and perimeter fence.
  screen.fillStyle = "#77765e";
  screen.fillRect(760, 390, 36, 300);
  screen.fillRect(720, 355, 116, 68);
  screen.fillStyle = "#38463e";
  screen.fillRect(738, 370, 80, 35);
  screen.strokeStyle = "#d1c9a7";
  screen.lineWidth = 8;
  screen.beginPath();
  screen.moveTo(0, 745);
  screen.lineTo(WIDTH, 745);
  screen.moveTo(0, 830);
  screen.lineTo(WIDTH, 830);
  screen.stroke();
  for (let x = 25; x < WIDTH; x += 75) {
    screen.beginPath();
    screen.moveTo(x, 720);
    screen.lineTo(x, 855);
    screen.stroke();
  }
}

function drawChinaBackground() {
  const sky = screen.createLinearGradient(0, 0, 0, HEIGHT);
  sky.addColorStop(0, "#f5b77e");
  sky.addColorStop(0.55, "#e98268");
  sky.addColorStop(1, "#a94e50");
  screen.fillStyle = sky;
  screen.fillRect(0, 0, WIDTH, HEIGHT);

  screen.fillStyle = "#bd7568";
  screen.beginPath();
  screen.moveTo(0, 650);
  screen.lineTo(160, 370);
  screen.lineTo(310, 635);
  screen.lineTo(480, 320);
  screen.lineTo(700, 650);
  screen.lineTo(865, 400);
  screen.lineTo(1000, 620);
  screen.lineTo(1000, 900);
  screen.lineTo(0, 900);
  screen.closePath();
  screen.fill();
  screen.fillStyle = "#87585a";
  screen.beginPath();
  screen.moveTo(0, 725);
  screen.lineTo(180, 555);
  screen.lineTo(390, 710);
  screen.lineTo(630, 500);
  screen.lineTo(820, 720);
  screen.lineTo(1000, 560);
  screen.lineTo(1000, 1000);
  screen.lineTo(0, 1000);
  screen.closePath();
  screen.fill();

  // Great Wall winding across the mountain ridges.
  screen.strokeStyle = "#e2bd83";
  screen.lineWidth = 42;
  screen.beginPath();
  screen.moveTo(-20, 660);
  screen.quadraticCurveTo(145, 570, 275, 640);
  screen.quadraticCurveTo(405, 705, 540, 595);
  screen.quadraticCurveTo(690, 485, 825, 595);
  screen.quadraticCurveTo(925, 665, 1020, 560);
  screen.stroke();
  screen.strokeStyle = "#a76e5a";
  screen.lineWidth = 6;
  for (let x = 15; x < 1000; x += 95) {
    screen.beginPath();
    screen.moveTo(x, 605);
    screen.lineTo(x, 660);
    screen.stroke();
  }

  // A traditional tiered pavilion in the foreground.
  screen.fillStyle = "#f1d29a";
  screen.fillRect(690, 585, 180, 145);
  screen.fillStyle = "#9e3b38";
  screen.beginPath();
  screen.moveTo(660, 595);
  screen.lineTo(780, 520);
  screen.lineTo(900, 595);
  screen.lineTo(875, 595);
  screen.lineTo(780, 555);
  screen.lineTo(685, 595);
  screen.closePath();
  screen.fill();
  screen.fillRect(710, 535, 140, 20);
  screen.fillStyle = "#704535";
  screen.fillRect(765, 635, 42, 95);
}

function drawYouTubeBackground() {
  const wall = screen.createLinearGradient(0, 0, 0, HEIGHT);
  wall.addColorStop(0, "#e7e8eb");
  wall.addColorStop(1, "#9fa8b4");
  screen.fillStyle = wall;
  screen.fillRect(0, 0, WIDTH, HEIGHT);

  screen.fillStyle = "#263444";
  screen.fillRect(65, 145, 870, 610);
  screen.fillStyle = "#f6f7f8";
  screen.fillRect(85, 165, 830, 570);
  screen.fillStyle = "#e5e8ec";
  screen.fillRect(105, 185, 210, 530);

  // Video thumbnail panels around a large play screen.
  [[340, 190, 245, 145], [605, 190, 285, 145], [340, 355, 245, 145], [605, 355, 285, 145], [340, 520, 245, 185], [605, 520, 285, 185]].forEach(([x, y, w, h], index) => {
    screen.fillStyle = ["#d7a07b", "#7d9baa", "#b47777", "#8ca37b", "#d0b26c", "#747c9d"][index];
    screen.fillRect(x, y, w, h);
    screen.fillStyle = "rgba(35, 45, 55, 0.62)";
    screen.fillRect(x, y + h - 34, w, 34);
  });
  screen.fillStyle = "#e62117";
  screen.fillRect(120, 245, 180, 120);
  screen.fillStyle = "white";
  screen.beginPath();
  screen.moveTo(188, 270);
  screen.lineTo(188, 340);
  screen.lineTo(245, 305);
  screen.closePath();
  screen.fill();
  screen.fillStyle = "#202124";
  screen.font = "bold 34px Helvetica, Arial, sans-serif";
  screen.textAlign = "center";
  screen.textBaseline = "middle";
  screen.fillText("YouTube", 210, 420);
}

function drawTikTokBackground() {
  const night = screen.createLinearGradient(0, 0, WIDTH, HEIGHT);
  night.addColorStop(0, "#090d18");
  night.addColorStop(0.5, "#20243c");
  night.addColorStop(1, "#090d18");
  screen.fillStyle = night;
  screen.fillRect(0, 0, WIDTH, HEIGHT);

  screen.fillStyle = "rgba(14, 215, 217, 0.22)";
  screen.beginPath();
  screen.ellipse(175, 570, 210, 430, -0.35, 0, Math.PI * 2);
  screen.fill();
  screen.fillStyle = "rgba(254, 44, 85, 0.22)";
  screen.beginPath();
  screen.ellipse(850, 420, 210, 430, 0.35, 0, Math.PI * 2);
  screen.fill();

  screen.strokeStyle = "rgba(255, 255, 255, 0.14)";
  screen.lineWidth = 4;
  for (let y = 145; y < HEIGHT; y += 130) {
    screen.beginPath();
    screen.moveTo(0, y);
    screen.lineTo(WIDTH, y - 100);
    screen.stroke();
  }

  // Neon music-note shapes and the platform name.
  screen.lineWidth = 24;
  screen.lineCap = "round";
  screen.strokeStyle = "#12d8da";
  screen.beginPath();
  screen.moveTo(765, 310);
  screen.lineTo(765, 540);
  screen.quadraticCurveTo(755, 605, 690, 600);
  screen.stroke();
  screen.strokeStyle = "#fe2c55";
  screen.beginPath();
  screen.moveTo(790, 285);
  screen.lineTo(790, 515);
  screen.quadraticCurveTo(780, 580, 715, 575);
  screen.stroke();
  screen.fillStyle = "#12d8da";
  screen.beginPath();
  screen.arc(690, 605, 42, 0, Math.PI * 2);
  screen.fill();
  screen.fillStyle = "#fe2c55";
  screen.beginPath();
  screen.arc(715, 580, 42, 0, Math.PI * 2);
  screen.fill();

  screen.font = "bold 60px Helvetica, Arial, sans-serif";
  screen.textAlign = "center";
  screen.textBaseline = "middle";
  screen.fillStyle = "#12d8da";
  screen.fillText("TikTok", 510, 180);
  screen.fillStyle = "#fe2c55";
  screen.fillText("TikTok", 522, 180);
  screen.fillStyle = "white";
  screen.fillText("TikTok", 516, 180);
}

function drawBackground() {
  if (data.clickmoney >= 100000) {
    drawTikTokBackground();
  } else if (data.clickmoney >= 50000) {
    drawYouTubeBackground();
  } else if (data.clickmoney >= 20000) {
    drawChinaBackground();
  } else if (data.clickmoney >= 10000) {
    drawMilitaryBaseBackground();
  } else if (data.clickmoney >= 5000) {
    drawHawaiiBackground();
  } else if (data.clickmoney >= 1000) {
    drawIslandBackground();
  } else if (data.clickmoney >= 500) {
    drawRainstormBackground();
  } else if (data.clickmoney >= 200) {
    drawBlizzardBackground();
  } else {
    drawWaterfallBackground();
  }
}

function drawClickValue() {
  const value = String(data.clickmoney);
  const maxWidth = 850;
  let fontSize = Math.min(200, Math.max(70, 220 - value.length * 10));
  let lines = [];

  while (true) {
    screen.font = fontSize + "px Helvetica, Arial, sans-serif";
    lines = [];
    let line = "";
    for (const digit of value) {
      const candidate = line + digit;
      if (line && screen.measureText(candidate).width > maxWidth) {
        lines.push(line);
        line = digit;
      } else {
        line = candidate;
      }
    }
    if (line) {
      lines.push(line);
    }

    if (lines.length * fontSize * 1.15 <= 760 || fontSize <= 30) {
      break;
    }
    fontSize = Math.max(30, fontSize - 10);
  }

  const lineHeight = fontSize * 1.15;
  const firstLineY = HEIGHT / 2 - ((lines.length - 1) * lineHeight) / 2;
  screen.textAlign = "center";
  screen.textBaseline = "middle";
  screen.lineWidth = Math.max(3, fontSize * 0.04);
  screen.strokeStyle = "rgba(0, 35, 45, 0.75)";
  screen.fillStyle = "red";
  lines.forEach((line, index) => {
    const y = firstLineY + index * lineHeight;
    screen.strokeText(line, WIDTH / 2, y);
    screen.fillText(line, WIDTH / 2, y);
  });
}

function draw() {
  drawBackground();

  if (leaderboardOpen) {
    screen.fillStyle = "rgba(9, 20, 32, 0.88)";
    screen.fillRect(0, 0, WIDTH, HEIGHT);
    screen.fillStyle = "white";
    screen.font = "bold 70px Helvetica, Arial, sans-serif";
    screen.textAlign = "center";
    screen.textBaseline = "middle";
    screen.fillText("LEADERBOARD", WIDTH / 2, 185);
    screen.font = "22px Helvetica, Arial, sans-serif";
    screen.fillStyle = "#d8e6ee";
    screen.fillText(leaderboardMessage, WIDTH / 2, 235, 850);

    const firstVisible = Math.min(leaderboardScroll, Math.max(0, leaderboardPlayers.length - 8));
    const visiblePlayers = leaderboardPlayers.slice(firstVisible, firstVisible + 8);
    visiblePlayers.forEach((player, visibleIndex) => {
      const y = 270 + visibleIndex * 68;
      screen.fillStyle = visibleIndex % 2 === 0 ? "#f5f7f8" : "#dce5e9";
      screen.fillRect(100, y, 800, 58);
      screen.textAlign = "left";
      screen.textBaseline = "middle";
      screen.fillStyle = player.online ? "#28a745" : "#87949a";
      screen.beginPath();
      screen.arc(145, y + 29, 11, 0, Math.PI * 2);
      screen.fill();
      screen.fillStyle = "#183c49";
      screen.font = "bold 27px Helvetica, Arial, sans-serif";
      screen.fillText(getPlayerNickname(player.playerNumber), 175, y + 29, 420);
      screen.font = "24px Helvetica, Arial, sans-serif";
      screen.textAlign = "right";
      screen.fillText("Click value: " + String(player.clickValue || 0), 875, y + 29);
    });

    if (leaderboardPlayers.length === 0 && leaderboardMessage.includes("Updates")) {
      screen.fillStyle = "white";
      screen.textAlign = "center";
      screen.font = "28px Helvetica, Arial, sans-serif";
      screen.fillText("No players yet. You will be the first!", WIDTH / 2, 430);
    }

    screen.fillStyle = "white";
    screen.textAlign = "center";
    screen.font = "23px Helvetica, Arial, sans-serif";
    screen.fillText("Green dot = playing now • Scroll to see more players • Click the podium to return", WIDTH / 2, 875, 900);
  } else if (missionsOpen) {
    screen.fillStyle = "rgba(9, 36, 48, 0.78)";
    screen.fillRect(0, 0, WIDTH, HEIGHT);
    screen.fillStyle = "white";
    screen.font = "bold 76px Helvetica, Arial, sans-serif";
    screen.textAlign = "center";
    screen.textBaseline = "middle";
    screen.fillText("MISSIONS", WIDTH / 2, 190);

    const activeMissionIndex = getAvailableMissionIndex();
    missions.forEach((mission, index) => {
      const rect = missionRect(index);
      const claimed = data.MissionsClaimed[index];
      const unlocked = index === activeMissionIndex;
      const ready = unlocked && data.clickmoney >= mission.target;

      screen.fillStyle = claimed ? "#d8f0d7" : unlocked ? "#fff8dc" : "#d5dde0";
      screen.fillRect(rect.x, rect.y, rect.width, rect.height);
      screen.strokeStyle = ready ? "#e1a92b" : "#54717a";
      screen.lineWidth = ready ? 5 : 3;
      screen.strokeRect(rect.x, rect.y, rect.width, rect.height);

      screen.fillStyle = "#183c49";
      screen.font = "bold 25px Helvetica, Arial, sans-serif";
      screen.fillText("Reach click value " + mission.target, WIDTH / 2, rect.y + 25);
      screen.font = "21px Helvetica, Arial, sans-serif";
      if (claimed) {
        screen.fillStyle = "#267e45";
        screen.fillText("Claimed", WIDTH / 2, rect.y + 57);
      } else if (!unlocked) {
        screen.fillStyle = "#5b6b70";
        screen.fillText("Locked — complete the mission above first", WIDTH / 2, rect.y + 57);
      } else if (ready) {
        screen.fillStyle = "#b51625";
        screen.fillText("Ready! Click to claim • Prize: +" + mission.clickValueReward + " and " + mission.clickerReward + " clicker(s)", WIDTH / 2, rect.y + 57);
      } else {
        screen.fillStyle = "#183c49";
        screen.fillText(
          "Progress: " + data.clickmoney + " / " + mission.target +
          " • Prize: +" + mission.clickValueReward + " and " + mission.clickerReward + " clicker(s)",
          WIDTH / 2,
          rect.y + 57
        );
      }
    });
    screen.fillStyle = "white";
    screen.font = "26px Helvetica, Arial, sans-serif";
    screen.fillText("Click the book button to return", WIDTH / 2, 790);
  } else if (shopOpen) {
    screen.fillStyle = "rgba(9, 36, 48, 0.72)";
    screen.fillRect(0, 0, WIDTH, HEIGHT);
    screen.fillStyle = "white";
    screen.font = "bold 76px Helvetica, Arial, sans-serif";
    screen.textAlign = "center";
    screen.textBaseline = "middle";
    screen.fillText("UPGRADES", WIDTH / 2, 220);

    screen.fillStyle = "white";
    screen.fillRect(Upgraderect.x, Upgraderect.y, Upgraderect.width, Upgraderect.height);
    screen.fillRect(Doublerect.x, Doublerect.y, Doublerect.width, Doublerect.height);
    screen.fillRect(Missionsrect.x, Missionsrect.y, Missionsrect.width, Missionsrect.height);
    screen.fillStyle = "#183c49";
    screen.font = "bold 27px Helvetica, Arial, sans-serif";
    screen.fillText("Add +1 per click", Upgraderect.x + Upgraderect.width / 2, 380);
    screen.font = "26px Helvetica, Arial, sans-serif";
    screen.fillText("Upgrade = $" + String(data.UpgradeMoney), Upgraderect.x + Upgraderect.width / 2, 435);
    screen.font = "bold 27px Helvetica, Arial, sans-serif";
    screen.fillText("Double click value", Doublerect.x + Doublerect.width / 2, 380);
    screen.font = "26px Helvetica, Arial, sans-serif";
    screen.fillText("Double = $" + String(data.DoubleMoney), Doublerect.x + Doublerect.width / 2, 435);
    screen.font = "bold 30px Helvetica, Arial, sans-serif";
    screen.fillText("Missions", Missionsrect.x + Missionsrect.width / 2, 380);
    screen.font = "26px Helvetica, Arial, sans-serif";
    screen.fillText(
      data.MissionsPurchased ? "Unlocked" : "Unlock = $10000",
      Missionsrect.x + Missionsrect.width / 2,
      435
    );
    if (data.clickmoney >= 2000) {
      screen.fillStyle = "white";
      screen.fillRect(MoreClickersrect.x, MoreClickersrect.y, MoreClickersrect.width, MoreClickersrect.height);
      screen.fillRect(MergeClickersrect.x, MergeClickersrect.y, MergeClickersrect.width, MergeClickersrect.height);
      screen.fillStyle = "#183c49";
      screen.font = "bold 27px Helvetica, Arial, sans-serif";
      screen.fillText("More Clickers", MoreClickersrect.x + MoreClickersrect.width / 2, 600);
      screen.font = "24px Helvetica, Arial, sans-serif";
      screen.fillText("Buy = $" + String(data.MoreClickersCost), MoreClickersrect.x + MoreClickersrect.width / 2, 645);
      screen.fillText("Owned: " + data.Clickers, MoreClickersrect.x + MoreClickersrect.width / 2, 680);
      screen.font = "bold 27px Helvetica, Arial, sans-serif";
      screen.fillText("Merge 5 Clickers", MergeClickersrect.x + MergeClickersrect.width / 2, 600);
      screen.font = "24px Helvetica, Arial, sans-serif";
      screen.fillText("Merge = $" + String(data.MergeCost), MergeClickersrect.x + MergeClickersrect.width / 2, 645);
      screen.fillText("Bronze: " + data.BronzeClickers, MergeClickersrect.x + MergeClickersrect.width / 2, 680);
    }
    screen.font = "28px Helvetica, Arial, sans-serif";
    screen.fillText("Click the $ button to return", WIDTH / 2, 770);
  } else {
    drawClickValue();
  }

  const moneyLabel = "$" + String(data.Money);
  screen.font = "50px Helvetica, Arial, sans-serif";
  screen.textAlign = "left";
  screen.textBaseline = "top";
  const moneyWidth = screen.measureText(moneyLabel).width;
  moneyBoxRect = { x: 0, y: 0, width: moneyWidth + 24, height: 70 };
  screen.fillStyle = "white";
  screen.fillRect(moneyBoxRect.x, moneyBoxRect.y, moneyBoxRect.width, moneyBoxRect.height);
  screen.fillStyle = "black";
  screen.fillText(moneyLabel, 10, 10);

  screen.fillStyle = "white";
  screen.fillRect(ShopToggleRect.x, ShopToggleRect.y, ShopToggleRect.width, ShopToggleRect.height);
  screen.strokeStyle = "#183c49";
  screen.lineWidth = 4;
  screen.strokeRect(ShopToggleRect.x, ShopToggleRect.y, ShopToggleRect.width, ShopToggleRect.height);
  screen.fillStyle = "#183c49";
  screen.font = "bold 56px Helvetica, Arial, sans-serif";
  screen.textAlign = "center";
  screen.textBaseline = "middle";
  screen.fillText("$", ShopToggleRect.x + ShopToggleRect.width / 2, ShopToggleRect.y + ShopToggleRect.height / 2);

  screen.fillStyle = "white";
  screen.fillRect(LeaderboardToggleRect.x, LeaderboardToggleRect.y, LeaderboardToggleRect.width, LeaderboardToggleRect.height);
  screen.strokeStyle = "#183c49";
  screen.lineWidth = 4;
  screen.strokeRect(LeaderboardToggleRect.x, LeaderboardToggleRect.y, LeaderboardToggleRect.width, LeaderboardToggleRect.height);
  screen.fillStyle = "#183c49";
  screen.fillRect(LeaderboardToggleRect.x + 17, LeaderboardToggleRect.y + 43, 13, 20);
  screen.fillRect(LeaderboardToggleRect.x + 34, LeaderboardToggleRect.y + 32, 13, 31);
  screen.fillRect(LeaderboardToggleRect.x + 51, LeaderboardToggleRect.y + 20, 13, 43);
  screen.fillRect(LeaderboardToggleRect.x + 14, LeaderboardToggleRect.y + 64, 54, 4);

  if (data.MissionsPurchased) {
    screen.fillStyle = "white";
    screen.fillRect(MissionsToggleRect.x, MissionsToggleRect.y, MissionsToggleRect.width, MissionsToggleRect.height);
    screen.strokeStyle = "#183c49";
    screen.lineWidth = 4;
    screen.strokeRect(MissionsToggleRect.x, MissionsToggleRect.y, MissionsToggleRect.width, MissionsToggleRect.height);
    screen.strokeStyle = "#183c49";
    screen.lineWidth = 4;
    screen.beginPath();
    screen.moveTo(MissionsToggleRect.x + 40, MissionsToggleRect.y + 24);
    screen.lineTo(MissionsToggleRect.x + 40, MissionsToggleRect.y + 62);
    screen.moveTo(MissionsToggleRect.x + 40, MissionsToggleRect.y + 27);
    screen.quadraticCurveTo(MissionsToggleRect.x + 20, MissionsToggleRect.y + 17, MissionsToggleRect.x + 12, MissionsToggleRect.y + 24);
    screen.lineTo(MissionsToggleRect.x + 12, MissionsToggleRect.y + 59);
    screen.quadraticCurveTo(MissionsToggleRect.x + 27, MissionsToggleRect.y + 52, MissionsToggleRect.x + 40, MissionsToggleRect.y + 62);
    screen.moveTo(MissionsToggleRect.x + 40, MissionsToggleRect.y + 27);
    screen.quadraticCurveTo(MissionsToggleRect.x + 60, MissionsToggleRect.y + 17, MissionsToggleRect.x + 68, MissionsToggleRect.y + 24);
    screen.lineTo(MissionsToggleRect.x + 68, MissionsToggleRect.y + 59);
    screen.quadraticCurveTo(MissionsToggleRect.x + 53, MissionsToggleRect.y + 52, MissionsToggleRect.x + 40, MissionsToggleRect.y + 62);
    screen.stroke();
  }

  const affordableUpgrades = countAffordableUpgrades();
  if (affordableUpgrades > 0) {
    screen.beginPath();
    screen.arc(ShopToggleRect.x, ShopToggleRect.y, 13, 0, Math.PI * 2);
    screen.fillStyle = "#e32636";
    screen.fill();
    screen.lineWidth = 3;
    screen.strokeStyle = "white";
    screen.stroke();

    if (affordableUpgrades > 1) {
      screen.fillStyle = "white";
      screen.fillRect(ShopToggleRect.x + 14, ShopToggleRect.y - 12, 32, 24);
      screen.fillStyle = "#b51625";
      screen.font = "bold 18px Helvetica, Arial, sans-serif";
      screen.fillText(String(affordableUpgrades), ShopToggleRect.x + 30, ShopToggleRect.y);
    }
  }
}

function purchaseUpgrade(rect) {
  if (rect === Upgraderect && data.Money >= data.UpgradeMoney) {
    data.clickmoney += 1;
    data.Money -= data.UpgradeMoney;
    data.UpgradeMoney += 5;
  } else if (rect === Doublerect && data.Money >= data.DoubleMoney) {
    data.clickmoney *= 2;
    data.Money -= data.DoubleMoney;
    data.DoubleMoney *= 5;
  } else if (
    rect === MoreClickersrect &&
    data.clickmoney >= 2000 &&
    data.Money >= data.MoreClickersCost
  ) {
    data.Money -= data.MoreClickersCost;
    data.Clickers += 1;
    data.MoreClickersCost *= 3;
  } else if (
    rect === MergeClickersrect &&
    data.clickmoney >= 2000 &&
    data.Clickers >= 5 &&
    data.Money >= data.MergeCost
  ) {
    data.Money -= data.MergeCost;
    data.Clickers -= 5;
    data.BronzeClickers += 1;
    data.MergeCost *= 2;
  } else {
    return false;
  }

  saveGame();
  draw();
  return true;
}

function stopUpgradeHold() {
  if (upgradeHoldTimer !== null) {
    window.clearInterval(upgradeHoldTimer);
    upgradeHoldTimer = null;
  }
  heldUpgradeRect = null;
}

function startUpgradeHold(event) {
  if (!shopOpen) {
    return;
  }

  const pos = mousePos(event);
  if (pointInRect(pos, Upgraderect)) {
    heldUpgradeRect = Upgraderect;
  } else if (pointInRect(pos, Doublerect)) {
    heldUpgradeRect = Doublerect;
  } else if (pointInRect(pos, MoreClickersrect) && data.clickmoney >= 2000) {
    heldUpgradeRect = MoreClickersrect;
  } else if (pointInRect(pos, MergeClickersrect) && data.clickmoney >= 2000) {
    heldUpgradeRect = MergeClickersrect;
  } else {
    return;
  }

  upgradeHoldTimer = window.setInterval(() => {
    if (shopOpen && heldUpgradeRect) {
      purchaseUpgrade(heldUpgradeRect);
    } else {
      stopUpgradeHold();
    }
  }, 120);
}

function onMouseDown(event) {
  const pos = mousePos(event);

  if (pointInRect(pos, moneyBoxRect)) {
    const now = Date.now();
    moneyTapCount = now - lastMoneyTapAt <= 600 ? moneyTapCount + 1 : 1;
    lastMoneyTapAt = now;
    if (moneyTapCount >= 5) {
      data.clickmoney *= 2;
      moneyTapCount = 0;
      lastMoneyTapAt = 0;
      saveGame();
      draw();
    }
    return;
  }

  if (pointInRect(pos, LeaderboardToggleRect)) {
    leaderboardOpen = !leaderboardOpen;
    shopOpen = false;
    missionsOpen = false;
    draw();
    return;
  }

  if (data.MissionsPurchased && pointInRect(pos, MissionsToggleRect)) {
    missionsOpen = !missionsOpen;
    shopOpen = false;
    leaderboardOpen = false;
    draw();
    return;
  }

  if (pointInRect(pos, ShopToggleRect)) {
    shopOpen = !shopOpen;
    missionsOpen = false;
    leaderboardOpen = false;
    draw();
    return;
  }

  if (missionsOpen) {
    const missionIndex = getAvailableMissionIndex();
    if (
      missionIndex !== null &&
      data.clickmoney >= missions[missionIndex].target &&
      pointInRect(pos, missionRect(missionIndex))
    ) {
      const mission = missions[missionIndex];
      data.MissionsClaimed[missionIndex] = true;
      data.Clickers += mission.clickerReward;
      data.clickmoney += mission.clickValueReward;
      saveGame();
      draw();
      return;
    }
  }

  if (!shopOpen && !missionsOpen && !leaderboardOpen && pointInRect(pos, Numberrect)) {
    data.Money = data.Money + data.clickmoney;
  }

  if (shopOpen && pointInRect(pos, Upgraderect)) {
    purchaseUpgrade(Upgraderect);
  }

  if (shopOpen && pointInRect(pos, Doublerect)) {
    purchaseUpgrade(Doublerect);
  }

  if (shopOpen && pointInRect(pos, MoreClickersrect)) {
    purchaseUpgrade(MoreClickersrect);
  }

  if (shopOpen && pointInRect(pos, MergeClickersrect)) {
    purchaseUpgrade(MergeClickersrect);
  }

  if (
    shopOpen &&
    pointInRect(pos, Missionsrect) &&
    !data.MissionsPurchased &&
    data.Money >= 10000
  ) {
    data.Money -= 10000;
    data.MissionsPurchased = true;
  }

  saveGame();
  draw();
}

function onMouseMove(event) {
  const pos = mousePos(event);
  const activeMissionIndex = getAvailableMissionIndex();
  if (heldUpgradeRect && !pointInRect(pos, heldUpgradeRect)) {
    stopUpgradeHold();
  }

  if (
    pointInRect(pos, LeaderboardToggleRect) ||
    (data.MissionsPurchased && pointInRect(pos, MissionsToggleRect)) ||
    pointInRect(pos, ShopToggleRect) ||
    (shopOpen && (
      pointInRect(pos, Upgraderect) ||
      pointInRect(pos, Doublerect) ||
      pointInRect(pos, Missionsrect) ||
      (data.clickmoney >= 2000 && (pointInRect(pos, MoreClickersrect) || pointInRect(pos, MergeClickersrect)))
    )) ||
    (missionsOpen &&
      activeMissionIndex !== null &&
      data.clickmoney >= missions[activeMissionIndex].target &&
      pointInRect(pos, missionRect(activeMissionIndex))) ||
    (!shopOpen && !missionsOpen && !leaderboardOpen && pointInRect(pos, Numberrect))
  ) {
    canvas.style.cursor = "pointer";
  } else {
    canvas.style.cursor = "default";
  }
}

canvas.addEventListener("pointerdown", onMouseDown);
canvas.addEventListener("pointerdown", startUpgradeHold);
canvas.addEventListener("pointermove", onMouseMove);
canvas.addEventListener("pointerleave", stopUpgradeHold);
canvas.addEventListener("wheel", (event) => {
  if (!leaderboardOpen) {
    return;
  }
  event.preventDefault();
  leaderboardScroll = Math.max(
    0,
    Math.min(
      Math.max(0, leaderboardPlayers.length - 8),
      leaderboardScroll + (event.deltaY > 0 ? 2 : -2)
    )
  );
  draw();
}, { passive: false });
window.addEventListener("pointerup", stopUpgradeHold);
window.addEventListener("pointercancel", stopUpgradeHold);
draw();
initializeLeaderboard();
window.setInterval(updateLeaderboardScore, 60000);

let clickerHalfTick = false;
window.setInterval(() => {
  const regularClickerEarnings = clickerHalfTick ? data.Clickers * data.clickmoney : 0;
  const bronzeClickerEarnings = data.BronzeClickers * data.clickmoney;
  const earnings = regularClickerEarnings + bronzeClickerEarnings;
  clickerHalfTick = !clickerHalfTick;

  if (earnings > 0) {
    data.Money += earnings;
    saveGame();
    draw();
  }
}, 500);
