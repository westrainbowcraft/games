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

const MissionTaskRect = {
  x: 300,
  y: 430,
  width: 400,
  height: 190,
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

const defaultData = {
  Money: 100,
  clickmoney: 1,
  UpgradeMoney: 5,
  DoubleMoney: 1000,
  MissionsPurchased: false,
  FirstMissionClaimed: false,
  Clickers: 0,
  BronzeClickers: 0,
  MoreClickersCost: 30000,
  MergeCost: 50000,
};

let data = loadSave();
let shopOpen = false;
let missionsOpen = false;
let upgradeHoldTimer = null;
let heldUpgradeRect = null;

const canvas = document.getElementById("game");
const screen = canvas.getContext("2d");

function loadSave() {
  try {
    const raw = window.localStorage.getItem(SAVE_KEY);
    if (!raw) {
      return { ...defaultData };
    }
    const saved = JSON.parse(raw);
    return {
      Money: Number(saved.Money) || defaultData.Money,
      clickmoney: Number(saved.clickmoney) || defaultData.clickmoney,
      UpgradeMoney: Number(saved.UpgradeMoney) || defaultData.UpgradeMoney,
      DoubleMoney: Number(saved.DoubleMoney) || defaultData.DoubleMoney,
      MissionsPurchased: saved.MissionsPurchased === true,
      FirstMissionClaimed: saved.FirstMissionClaimed === true,
      Clickers: Number(saved.Clickers) || defaultData.Clickers,
      BronzeClickers: Number(saved.BronzeClickers) || defaultData.BronzeClickers,
      MoreClickersCost: Number(saved.MoreClickersCost) || defaultData.MoreClickersCost,
      MergeCost: Number(saved.MergeCost) || defaultData.MergeCost,
    };
  } catch (error) {
    return { ...defaultData };
  }
}

function saveGame() {
  window.localStorage.setItem(SAVE_KEY, JSON.stringify(data));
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

function drawBackground() {
  if (data.clickmoney >= 1000) {
    drawIslandBackground();
  } else if (data.clickmoney >= 500) {
    drawRainstormBackground();
  } else if (data.clickmoney >= 200) {
    drawBlizzardBackground();
  } else {
    drawWaterfallBackground();
  }
}

function draw() {
  drawBackground();

  if (missionsOpen) {
    screen.fillStyle = "rgba(9, 36, 48, 0.78)";
    screen.fillRect(0, 0, WIDTH, HEIGHT);
    screen.fillStyle = "white";
    screen.font = "bold 76px Helvetica, Arial, sans-serif";
    screen.textAlign = "center";
    screen.textBaseline = "middle";
    screen.fillText("MISSIONS", WIDTH / 2, 280);

    screen.fillStyle = "#fff8dc";
    screen.fillRect(MissionTaskRect.x, MissionTaskRect.y, MissionTaskRect.width, MissionTaskRect.height);
    screen.strokeStyle = "#b58b42";
    screen.lineWidth = 5;
    screen.strokeRect(MissionTaskRect.x, MissionTaskRect.y, MissionTaskRect.width, MissionTaskRect.height);
    screen.fillStyle = "#183c49";
    screen.font = "bold 32px Helvetica, Arial, sans-serif";
    screen.fillText("First Mission", WIDTH / 2, 470);
    screen.font = "28px Helvetica, Arial, sans-serif";
    screen.fillText("Reach a click value of 100", WIDTH / 2, 520);
    if (data.FirstMissionClaimed) {
      screen.fillStyle = "#267e45";
      screen.font = "bold 27px Helvetica, Arial, sans-serif";
      screen.fillText("Completed! Clicker reward earned", WIDTH / 2, 570);
    } else if (data.clickmoney >= 100) {
      screen.fillStyle = "#b51625";
      screen.font = "bold 27px Helvetica, Arial, sans-serif";
      screen.fillText("Click here to claim your prize!", WIDTH / 2, 570);
    } else {
      screen.fillStyle = "#183c49";
      screen.font = "26px Helvetica, Arial, sans-serif";
      screen.fillText("Progress: " + data.clickmoney + " / 100", WIDTH / 2, 570);
    }
    screen.font = "26px Helvetica, Arial, sans-serif";
    screen.fillText("Prize: +500 click value and 1 clicker", WIDTH / 2, 690);
    screen.fillText("Click the book button to return", WIDTH / 2, 745);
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
    screen.fillStyle = "red";
    screen.font = "200px Helvetica, Arial, sans-serif";
    screen.textAlign = "center";
    screen.textBaseline = "middle";
    screen.lineWidth = 8;
    screen.strokeStyle = "rgba(0, 35, 45, 0.75)";
    screen.strokeText(String(data.clickmoney), WIDTH / 2, HEIGHT / 2);
    screen.fillText(String(data.clickmoney), WIDTH / 2, HEIGHT / 2);
  }

  const moneyLabel = "$" + String(data.Money);
  screen.font = "50px Helvetica, Arial, sans-serif";
  screen.textAlign = "left";
  screen.textBaseline = "top";
  const moneyWidth = screen.measureText(moneyLabel).width;
  screen.fillStyle = "white";
  screen.fillRect(0, 0, moneyWidth + 24, 70);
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

  if (data.MissionsPurchased && pointInRect(pos, MissionsToggleRect)) {
    missionsOpen = !missionsOpen;
    shopOpen = false;
    draw();
    return;
  }

  if (pointInRect(pos, ShopToggleRect)) {
    shopOpen = !shopOpen;
    missionsOpen = false;
    draw();
    return;
  }

  if (missionsOpen && !data.FirstMissionClaimed && data.clickmoney >= 100 && pointInRect(pos, MissionTaskRect)) {
    data.FirstMissionClaimed = true;
    data.Clickers += 1;
    data.clickmoney += 500;
    saveGame();
    draw();
    return;
  }

  if (!shopOpen && !missionsOpen && pointInRect(pos, Numberrect)) {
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
  if (heldUpgradeRect && !pointInRect(pos, heldUpgradeRect)) {
    stopUpgradeHold();
  }

  if (
    (data.MissionsPurchased && pointInRect(pos, MissionsToggleRect)) ||
    pointInRect(pos, ShopToggleRect) ||
    (shopOpen && (
      pointInRect(pos, Upgraderect) ||
      pointInRect(pos, Doublerect) ||
      pointInRect(pos, Missionsrect) ||
      (data.clickmoney >= 2000 && (pointInRect(pos, MoreClickersrect) || pointInRect(pos, MergeClickersrect)))
    )) ||
    (missionsOpen && !data.FirstMissionClaimed && data.clickmoney >= 100 && pointInRect(pos, MissionTaskRect)) ||
    (!shopOpen && !missionsOpen && pointInRect(pos, Numberrect))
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
window.addEventListener("pointerup", stopUpgradeHold);
window.addEventListener("pointercancel", stopUpgradeHold);
draw();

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
