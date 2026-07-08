import "./style.css";
import { supabase } from "./supabaseClient.js";

const BUCKET = "drawings";
const TABLE = "drawings";

const PROMPTS = [
  "Draw a tiny alien",
  "Draw your dream house",
  "Draw a happy cloud",
  "Draw a robot pet",
  "Draw a magical tree",
  "Draw a sleepy dragon",
  "Draw a pizza planet",
  "Draw a dancing flower",
  "Draw a cat astronaut",
  "Draw a monster with glasses",
  "Draw a cute ghost",
  "Draw your favorite snack",
];

const FRAME_STYLES = ["gold", "wood", "modern", "sticker", "polaroid"];

document.querySelector("#app").innerHTML = `
  <main class="page">
    <section class="draw-section">
      <h1>Doodle Gallery</h1>
      <p>Draw something, choose a tool, add a caption, and submit it to the public gallery.</p>

      <div class="prompt-box">
        <span id="promptText">Need an idea? Click the button.</span>
        <button id="promptBtn" type="button">Give me a prompt</button>
      </div>

      <canvas id="drawingCanvas" width="400" height="400"></canvas>

      <div class="tool-panel">
        <div class="tool-group">
          <span class="tool-label">Tool</span>
          <button class="tool-btn active" type="button" data-tool="pen">Pen</button>
          <button class="tool-btn" type="button" data-tool="rainbow">Rainbow</button>
          <button class="tool-btn" type="button" data-tool="highlighter">Highlighter</button>
          <button class="tool-btn" type="button" data-tool="spray">Spray</button>
          <button class="tool-btn" type="button" data-tool="pixel">Pixel</button>
          <button class="tool-btn" type="button" data-tool="stamp">Stamp</button>
          <button class="tool-btn" type="button" data-tool="shape">Shape</button>
          <button class="tool-btn" type="button" data-tool="fill">Fill</button>
          <button class="tool-btn" type="button" data-tool="eraser">Eraser</button>
        </div>

        <div class="tool-group">
          <span class="tool-label">Colors</span>
          <button class="color-btn active" type="button" data-color="#111827" style="--swatch: #111827;"></button>
          <button class="color-btn" type="button" data-color="#ef4444" style="--swatch: #ef4444;"></button>
          <button class="color-btn" type="button" data-color="#f97316" style="--swatch: #f97316;"></button>
          <button class="color-btn" type="button" data-color="#facc15" style="--swatch: #facc15;"></button>
          <button class="color-btn" type="button" data-color="#22c55e" style="--swatch: #22c55e;"></button>
          <button class="color-btn" type="button" data-color="#3b82f6" style="--swatch: #3b82f6;"></button>
          <button class="color-btn" type="button" data-color="#8b5cf6" style="--swatch: #8b5cf6;"></button>
          <button class="color-btn" type="button" data-color="#ec4899" style="--swatch: #ec4899;"></button>
          <input id="customColor" type="color" value="#111827" title="Choose custom color" />
        </div>

        <div class="tool-group size-group">
          <label for="brushSize" class="tool-label">Size</label>
          <input id="brushSize" type="range" min="2" max="50" value="8" />
          <span id="brushSizeValue">8px</span>
        </div>
      </div>

      <div class="controls">
        <input 
          id="captionInput" 
          type="text" 
          maxlength="140" 
          placeholder="Add a caption..."
        />

        <button id="submitDrawingBtn" type="button">Submit Drawing</button>
        <button id="clearCanvasBtn" type="button">Clear</button>
      </div>
    </section>

    <section class="gallery-section">
      <h2>Gallery</h2>
      <div id="gallery" class="gallery"></div>
    </section>
  </main>
`;

const canvas = document.querySelector("#drawingCanvas");
const ctx = canvas.getContext("2d");

const captionEl = document.querySelector("#captionInput");
const submitBtn = document.querySelector("#submitDrawingBtn");
const clearBtn = document.querySelector("#clearCanvasBtn");
const galleryEl = document.querySelector("#gallery");

const promptText = document.querySelector("#promptText");
const promptBtn = document.querySelector("#promptBtn");

const toolButtons = document.querySelectorAll(".tool-btn");
const colorButtons = document.querySelectorAll(".color-btn");
const customColorInput = document.querySelector("#customColor");
const brushSizeInput = document.querySelector("#brushSize");
const brushSizeValue = document.querySelector("#brushSizeValue");

let isDrawing = false;
let currentTool = "pen";
let currentColor = "#111827";
let brushSize = 8;
let rainbowHue = 0;

ctx.lineCap = "round";
ctx.lineJoin = "round";

function getPointerPosition(event) {
  const rect = canvas.getBoundingClientRect();

  return {
    x: (event.clientX - rect.left) * (canvas.width / rect.width),
    y: (event.clientY - rect.top) * (canvas.height / rect.height),
  };
}

function setActiveTool(tool) {
  currentTool = tool;

  toolButtons.forEach((button) => {
    button.classList.toggle("active", button.dataset.tool === tool);
  });
}

function setActiveColor(color) {
  currentColor = color;
  customColorInput.value = color;

  colorButtons.forEach((button) => {
    button.classList.toggle("active", button.dataset.color === color);
  });
}

function resetCanvasSettings() {
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = "source-over";
  ctx.shadowBlur = 0;
}

function drawPen(x, y) {
  resetCanvasSettings();

  ctx.strokeStyle = currentColor;
  ctx.lineWidth = brushSize;
  ctx.lineTo(x, y);
  ctx.stroke();
}

function drawRainbow(x, y) {
  resetCanvasSettings();

  ctx.strokeStyle = `hsl(${rainbowHue}, 95%, 55%)`;
  ctx.lineWidth = brushSize;
  ctx.lineTo(x, y);
  ctx.stroke();

  rainbowHue = (rainbowHue + 4) % 360;
}

function drawHighlighter(x, y) {
  resetCanvasSettings();

  ctx.globalAlpha = 0.28;
  ctx.strokeStyle = currentColor;
  ctx.lineWidth = brushSize * 2.2;
  ctx.lineTo(x, y);
  ctx.stroke();

  resetCanvasSettings();
}

function drawEraser(x, y) {
  ctx.globalCompositeOperation = "destination-out";
  ctx.globalAlpha = 1;
  ctx.lineWidth = brushSize * 1.7;
  ctx.lineTo(x, y);
  ctx.stroke();

  resetCanvasSettings();
}

function drawSpray(x, y) {
  resetCanvasSettings();

  ctx.fillStyle = currentColor;

  const density = brushSize * 2;

  for (let i = 0; i < density; i++) {
    const angle = Math.random() * Math.PI * 2;
    const radius = Math.random() * brushSize;

    const dotX = x + Math.cos(angle) * radius;
    const dotY = y + Math.sin(angle) * radius;

    ctx.beginPath();
    ctx.arc(dotX, dotY, Math.random() * 1.8 + 0.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawPixel(x, y) {
  resetCanvasSettings();

  const size = brushSize;
  const pixelX = Math.floor(x / size) * size;
  const pixelY = Math.floor(y / size) * size;

  ctx.fillStyle = currentColor;
  ctx.fillRect(pixelX, pixelY, size, size);
}

function drawStar(x, y, points = 5) {
  resetCanvasSettings();

  const outerRadius = brushSize * 1.8;
  const innerRadius = outerRadius / 2.3;

  ctx.fillStyle = currentColor;
  ctx.beginPath();

  for (let i = 0; i < points * 2; i++) {
    const radius = i % 2 === 0 ? outerRadius : innerRadius;
    const angle = (Math.PI / points) * i - Math.PI / 2;
    const px = x + Math.cos(angle) * radius;
    const py = y + Math.sin(angle) * radius;

    if (i === 0) {
      ctx.moveTo(px, py);
    } else {
      ctx.lineTo(px, py);
    }
  }

  ctx.closePath();
  ctx.fill();
}

function drawShape(x, y) {
  resetCanvasSettings();

  ctx.strokeStyle = currentColor;
  ctx.lineWidth = Math.max(3, brushSize / 3);

  const size = brushSize * 2.5;

  ctx.beginPath();

  if (Math.random() > 0.5) {
    ctx.arc(x, y, size / 2, 0, Math.PI * 2);
  } else {
    ctx.rect(x - size / 2, y - size / 2, size, size);
  }

  ctx.stroke();
}

function fillCanvasBackground(color) {
  const oldDrawing = document.createElement("canvas");
  oldDrawing.width = canvas.width;
  oldDrawing.height = canvas.height;

  const oldCtx = oldDrawing.getContext("2d");
  oldCtx.drawImage(canvas, 0, 0);

  resetCanvasSettings();

  ctx.fillStyle = color;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(oldDrawing, 0, 0);
}

function drawAtPosition(x, y) {
  if (currentTool === "pen") drawPen(x, y);
  if (currentTool === "rainbow") drawRainbow(x, y);
  if (currentTool === "highlighter") drawHighlighter(x, y);
  if (currentTool === "eraser") drawEraser(x, y);
  if (currentTool === "spray") drawSpray(x, y);
  if (currentTool === "pixel") drawPixel(x, y);
  if (currentTool === "stamp") drawStar(x, y);
  if (currentTool === "shape") drawShape(x, y);
}

function startDrawing(event) {
  const { x, y } = getPointerPosition(event);

  if (currentTool === "fill") {
    fillCanvasBackground(currentColor);
    return;
  }

  isDrawing = true;
  ctx.beginPath();
  ctx.moveTo(x, y);

  drawAtPosition(x, y);
}

function draw(event) {
  if (!isDrawing) return;

  event.preventDefault();

  const { x, y } = getPointerPosition(event);
  drawAtPosition(x, y);
}

function stopDrawing() {
  isDrawing = false;
  ctx.closePath();
}

canvas.addEventListener("pointerdown", startDrawing);
canvas.addEventListener("pointermove", draw);
canvas.addEventListener("pointerup", stopDrawing);
canvas.addEventListener("pointerleave", stopDrawing);
canvas.addEventListener("pointercancel", stopDrawing);

toolButtons.forEach((button) => {
  button.addEventListener("click", () => {
    setActiveTool(button.dataset.tool);
  });
});

colorButtons.forEach((button) => {
  button.addEventListener("click", () => {
    setActiveColor(button.dataset.color);
  });
});

customColorInput.addEventListener("input", () => {
  currentColor = customColorInput.value;

  colorButtons.forEach((button) => {
    button.classList.remove("active");
  });
});

brushSizeInput.addEventListener("input", () => {
  brushSize = Number(brushSizeInput.value);
  brushSizeValue.textContent = `${brushSize}px`;
});

promptBtn.addEventListener("click", () => {
  const prompt = PROMPTS[Math.floor(Math.random() * PROMPTS.length)];
  promptText.textContent = prompt;
});

function clearCanvas() {
  resetCanvasSettings();
  ctx.clearRect(0, 0, canvas.width, canvas.height);
}

function decideFlagging(pixelData) {
  let nonEmptyPixels = 0;

  for (let i = 3; i < pixelData.length; i += 4) {
    if (pixelData[i] !== 0) {
      nonEmptyPixels++;
    }
  }

  return nonEmptyPixels < 100;
}

function makeCenteredSquarePng(sourceCanvas, padding = 32) {
  const size = Math.max(sourceCanvas.width, sourceCanvas.height) + padding * 2;

  const exportCanvas = document.createElement("canvas");
  exportCanvas.width = size;
  exportCanvas.height = size;

  const exportCtx = exportCanvas.getContext("2d");

  exportCtx.fillStyle = "white";
  exportCtx.fillRect(0, 0, size, size);

  const x = (size - sourceCanvas.width) / 2;
  const y = (size - sourceCanvas.height) / 2;

  exportCtx.drawImage(sourceCanvas, x, y);

  return exportCanvas;
}

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

function getFrameStyle(seed = "") {
  let total = 0;

  for (let i = 0; i < seed.length; i++) {
    total += seed.charCodeAt(i);
  }

  return FRAME_STYLES[total % FRAME_STYLES.length];
}

function addToGallery(row, publicUrl) {
  const title = row.caption?.trim() || "Untitled";

  const monthYear = row.created_at
    ? new Intl.DateTimeFormat("en-US", {
        month: "short",
        year: "numeric",
      }).format(new Date(row.created_at))
    : "";

  const frameStyle = getFrameStyle(row.path || row.id || title);

  const card = document.createElement("div");
  card.className = `art-card frame-${frameStyle}`;

  if (row.flagged) {
    card.classList.add("flagged");
  }

  card.innerHTML = `
    <div class="frame-inner">
      <img src="${publicUrl}" alt="${escapeHtml(title)}" loading="lazy" />
    </div>

    <div class="placard">
      <h3>${escapeHtml(title)}</h3>
      <p>Anonymous${monthYear ? ` · ${monthYear}` : ""}</p>

      <button class="like-btn" type="button" data-id="${row.id}" data-likes="${row.likes ?? 0}">
        ❤️ <span>${row.likes ?? 0}</span>
      </button>
    </div>
  `;

  const likeBtn = card.querySelector(".like-btn");

  likeBtn.addEventListener("click", async () => {
    const currentLikes = Number(likeBtn.dataset.likes || 0);
    const newLikes = currentLikes + 1;

    likeBtn.dataset.likes = String(newLikes);
    likeBtn.querySelector("span").textContent = String(newLikes);
    likeBtn.disabled = true;

    const { error } = await supabase
      .from(TABLE)
      .update({ likes: newLikes })
      .eq("id", row.id);

    if (error) {
      console.error("Error liking drawing:", error);

      likeBtn.dataset.likes = String(currentLikes);
      likeBtn.querySelector("span").textContent = String(currentLikes);
      likeBtn.disabled = false;
      alert("Could not like this drawing. Check the console.");
      return;
    }

    likeBtn.textContent = `❤️ ${newLikes}`;
  });

  galleryEl.prepend(card);
}

async function submitDrawing() {
  if (!canvas || !ctx) return;

  try {
    const caption = (captionEl?.value ?? "").trim().slice(0, 140);

    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const flagged = decideFlagging(imageData.data);

    const exportCanvas = makeCenteredSquarePng(canvas, 32);

    const blob = await new Promise((resolve, reject) => {
      exportCanvas.toBlob(
        (b) => (b ? resolve(b) : reject(new Error("toBlob failed"))),
        "image/png"
      );
    });

    const filename = `${Date.now()}-${crypto.randomUUID()}.png`;
    const path = `public/${filename}`;

    const { error: uploadError } = await supabase.storage
      .from(BUCKET)
      .upload(path, blob, {
        contentType: "image/png",
        upsert: false,
      });

    if (uploadError) throw uploadError;

    const { data: insertedRow, error: insertError } = await supabase
      .from(TABLE)
      .insert([
        {
          path,
          caption,
          flagged,
          likes: 0,
        },
      ])
      .select("id, path, caption, flagged, created_at, likes")
      .single();

    if (insertError) throw insertError;

    const { data: publicData } = supabase.storage
      .from(BUCKET)
      .getPublicUrl(path);

    addToGallery(insertedRow, publicData.publicUrl);

    clearCanvas();

    if (captionEl) captionEl.value = "";
  } catch (err) {
    console.error("Error submitting drawing:", err);
    alert("Something went wrong. Check the browser console.");
  }
}

async function loadGallery(limit = 40) {
  if (!galleryEl) return;

  try {
    const { data, error } = await supabase
      .from(TABLE)
      .select("id, path, caption, flagged, created_at, likes")
      .order("created_at", { ascending: false })
      .limit(limit);

    if (error) throw error;

    const rows = data ?? [];

    galleryEl.innerHTML = "";

    for (const row of rows) {
      const { data: publicData } = supabase.storage
        .from(BUCKET)
        .getPublicUrl(row.path);

      addToGallery(row, publicData.publicUrl);
    }
  } catch (err) {
    console.error("Error loading gallery:", err);
  }
}

submitBtn.addEventListener("click", submitDrawing);
clearBtn.addEventListener("click", clearCanvas);

loadGallery();