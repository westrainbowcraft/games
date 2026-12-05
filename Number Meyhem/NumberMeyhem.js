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
  x: 160,
  y: 430,
  width: 300,
  height: 180,
};

const Doublerect = {
  x: 540,
  y: 430,
  width: 300,
  height: 180,
};

const ShopToggleRect = {
  x: 900,
  y: 20,
  width: 80,
  height: 80,
};

const defaultData = {
  Money: 100,
  clickmoney: 1,
  UpgradeMoney: 5,
  DoubleMoney: 1000,
};

let data = loadSave();
let shopOpen = false;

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
  return Number(data.Money >= data.UpgradeMoney) + Number(data.Money >= data.DoubleMoney);
}

function mousePos(event) {
  const bounds = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - bounds.left) * WIDTH) / bounds.width,
    y: ((event.clientY - bounds.top) * HEIGHT) / bounds.height,
  };
}

function drawBackground() {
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

function draw() {
  drawBackground();

  if (shopOpen) {
    screen.fillStyle = "rgba(9, 36, 48, 0.72)";
    screen.fillRect(0, 0, WIDTH, HEIGHT);
    screen.fillStyle = "white";
    screen.font = "bold 76px Helvetica, Arial, sans-serif";
    screen.textAlign = "center";
    screen.textBaseline = "middle";
    screen.fillText("UPGRADES", WIDTH / 2, 280);

    screen.fillStyle = "white";
    screen.fillRect(Upgraderect.x, Upgraderect.y, Upgraderect.width, Upgraderect.height);
    screen.fillRect(Doublerect.x, Doublerect.y, Doublerect.width, Doublerect.height);
    screen.fillStyle = "#183c49";
    screen.font = "bold 36px Helvetica, Arial, sans-serif";
    screen.fillText("Add +1 per click", Upgraderect.x + Upgraderect.width / 2, 480);
    screen.font = "32px Helvetica, Arial, sans-serif";
    screen.fillText("Upgrade = $" + String(data.UpgradeMoney), Upgraderect.x + Upgraderect.width / 2, 550);
    screen.font = "bold 36px Helvetica, Arial, sans-serif";
    screen.fillText("Double click value", Doublerect.x + Doublerect.width / 2, 480);
    screen.font = "32px Helvetica, Arial, sans-serif";
    screen.fillText("Double = $" + String(data.DoubleMoney), Doublerect.x + Doublerect.width / 2, 550);
    screen.font = "28px Helvetica, Arial, sans-serif";
    screen.fillText("Click the $ button to return", WIDTH / 2, 700);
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

function onMouseDown(event) {
  const pos = mousePos(event);

  if (pointInRect(pos, ShopToggleRect)) {
    shopOpen = !shopOpen;
    draw();
    return;
  }

  if (!shopOpen && pointInRect(pos, Numberrect)) {
    data.Money = data.Money + data.clickmoney;
  }

  if (shopOpen && pointInRect(pos, Upgraderect)) {
    if (data.Money >= data.UpgradeMoney) {
      data.clickmoney = data.clickmoney + 1;
      data.Money = data.Money - data.UpgradeMoney;
      data.UpgradeMoney = data.UpgradeMoney + 5;
    }
  }

  if (shopOpen && pointInRect(pos, Doublerect) && data.Money >= data.DoubleMoney) {
    data.clickmoney = data.clickmoney * 2;
    data.Money = data.Money - data.DoubleMoney;
    data.DoubleMoney = data.DoubleMoney * 5;
  }

  saveGame();
  draw();
}

function onMouseMove(event) {
  const pos = mousePos(event);
  if (
    pointInRect(pos, ShopToggleRect) ||
    (shopOpen && (pointInRect(pos, Upgraderect) || pointInRect(pos, Doublerect))) ||
    (!shopOpen && pointInRect(pos, Numberrect))
  ) {
    canvas.style.cursor = "pointer";
  } else {
    canvas.style.cursor = "default";
  }
}

canvas.addEventListener("mousedown", onMouseDown);
canvas.addEventListener("mousemove", onMouseMove);
draw();
