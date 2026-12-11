
const art = document.getElementById("ascii-art");
const percentage = document.getElementById("percentage");
const renderStatus = document.getElementById("render-status");
const editorStatus = document.getElementById("editor-status");

const canvas = document.createElement("canvas");
const ctx = canvas.getContext("2d");

const COLS = 88;
const ROWS = 55;
const CELL_W = 10;
const CELL_H = 12;

canvas.width = COLS * CELL_W;
canvas.height = ROWS * CELL_H;

// Rosa azul
const roseSVG = `
<svg xmlns="http://www.w3.org/2000/svg" width="880" height="660" viewBox="0 0 880 660">
<defs>
<radialGradient id="petal" cx="40%" cy="30%">
<stop stop-color="#e2faff"/>
<stop offset=".25" stop-color="#63caff"/>
<stop offset=".65" stop-color="#1265d8"/>
<stop offset="1" stop-color="#061c59"/>
</radialGradient>
<linearGradient id="leaf" x2="1" y2="1">
<stop stop-color="#8af5e3"/>
<stop offset=".5" stop-color="#168f91"/>
<stop offset="1" stop-color="#073a48"/>
</linearGradient>
<radialGradient id="center">
<stop stop-color="#efffff"/>
<stop offset=".35" stop-color="#62d6ff"/>
<stop offset="1" stop-color="#0646a7"/>
</radialGradient>
<filter id="glow">
<feGaussianBlur stdDeviation="15"/>
</filter>
</defs>

<ellipse cx="440" cy="250" rx="190" ry="190"
fill="#087aff" opacity=".25" filter="url(#glow)"/>

<path d="M440 340 C430 430 470 510 443 650"
stroke="#25a78f" stroke-width="15" fill="none" stroke-linecap="round"/>

<path d="M440 485 C340 390 240 420 258 492
C295 555 385 528 440 485Z"
fill="url(#leaf)" stroke="#6edfcf" stroke-width="3"/>

<path d="M440 485 Q340 473 273 485"
stroke="#b0ffe9" fill="none" stroke-width="2"/>

<path d="M446 545 C530 444 635 465 618 532
C589 588 505 578 446 545Z"
fill="url(#leaf)" stroke="#6edfcf" stroke-width="3"/>

<path d="M446 545 Q535 525 610 517"
stroke="#b0ffe9" fill="none" stroke-width="2"/>

<ellipse cx="440" cy="250" rx="145" ry="140"
fill="#063d91" opacity=".7"/>

<path d="M440 255 C300 215 290 95 385 75
C440 58 482 145 440 255Z"
fill="url(#petal)" stroke="#66caff" stroke-width="3"/>

<path d="M440 255 C495 100 620 100 635 190
C645 260 525 295 440 255Z"
fill="url(#petal)" stroke="#66caff" stroke-width="3"/>

<path d="M440 255 C565 270 600 390 510 407
C455 420 420 325 440 255Z"
fill="url(#petal)" stroke="#66caff" stroke-width="3"/>

<path d="M440 255 C355 365 235 330 255 230
C270 165 390 180 440 255Z"
fill="url(#petal)" stroke="#66caff" stroke-width="3"/>

<path d="M440 260 C355 205 375 105 430 115
C505 125 505 205 440 260Z"
fill="url(#petal)" stroke="#a1e4ff" stroke-width="3"/>

<path d="M440 260 C480 155 575 185 558 252
C543 310 465 305 440 260Z"
fill="url(#petal)" stroke="#a1e4ff" stroke-width="3"/>

<path d="M440 260 C490 325 450 390 390 360
C335 330 380 260 440 260Z"
fill="url(#petal)" stroke="#a1e4ff" stroke-width="3"/>

<path d="M440 260 C365 315 315 265 350 215
C385 165 430 205 440 260Z"
fill="url(#petal)" stroke="#a1e4ff" stroke-width="3"/>

<path d="M440 260 C405 205 430 160 465 180
C500 200 475 245 440 260Z"
fill="#a6eaff" stroke="#e0faff" stroke-width="3"/>

<path d="M440 260 C495 225 520 265 485 295
C460 317 435 286 440 260Z"
fill="#3ca9f6" stroke="#a9edff" stroke-width="3"/>

<path d="M440 260 C420 305 375 285 390 250
C400 225 428 235 440 260Z"
fill="#83dfff" stroke="#d8f8ff" stroke-width="3"/>

<path d="M437 248 C462 228 481 250 467 271
C455 288 427 277 437 248Z"
fill="url(#center)" stroke="#e1faff" stroke-width="3"/>

<circle cx="448" cy="258" r="9" fill="#e7ffff"/>
<circle cx="448" cy="258" r="3" fill="#fff"/>

<g fill="#dffaff">
<circle cx="380" cy="130" r="5"/>
<circle cx="520" cy="205" r="4"/>
<circle cx="350" cy="270" r="4"/>
<circle cx="485" cy="350" r="5"/>
<circle cx="440" cy="80" r="3"/>
</g>
</svg>`;

// Carregar desenho
function loadRose() {
    return new Promise((resolve, reject) => {
        const image = new Image();
        image.onload = () => resolve(image);
        image.onerror = reject;
        image.src = "data:image/svg+xml;charset=utf-8," +
            encodeURIComponent(roseSVG);
    });
}

const glyphs = " .,:-~=+*ox%#@&";

function getColor(lum, x, y) {
    const variation = Math.sin(x * .13 + y * .08);
    const r = Math.round(25 + lum * .13);
    const g = Math.round(85 + lum * .42 + variation * 15);
    const b = Math.round(145 + lum * .42);

    return `rgb(${r},${g},${Math.min(255, b)})`;
}

// Converter imagem em ASCII
async function convertToASCII() {
    const rose = await loadRose();

    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const scale = Math.min(
        canvas.width / rose.width,
        canvas.height / rose.height
    );

    const w = rose.width * scale;
    const h = rose.height * scale;

    ctx.drawImage(
        rose,
        (canvas.width - w) / 2,
        (canvas.height - h) / 2,
        w,
        h
    );

    const pixels = ctx.getImageData(
        0, 0, canvas.width, canvas.height
    ).data;

    const result = [];

    for (let y = 0; y < ROWS; y++) {
        const row = [];

        for (let x = 0; x < COLS; x++) {
            const index =
                (Math.floor(y * CELL_H) * canvas.width +
                Math.floor(x * CELL_W)) * 4;

            const r = pixels[index];
            const g = pixels[index + 1];
            const b = pixels[index + 2];
            const alpha = pixels[index + 3];

            const lum = .299 * r + .587 * g + .114 * b;

            if (alpha < 20 || lum < 13) {
                row.push(null);
                continue;
            }

            const glyphIndex = Math.min(
                glyphs.length - 1,
                Math.floor(lum / 255 * (glyphs.length - 1))
            );

            row.push({
                char: glyphs[glyphIndex],
                color: getColor(lum, x, y)
            });
        }

        result.push(row);
    }

    return result;
}

// Desenhar a rosa
function renderASCII(data) {
    let currentRow = 0;
    art.innerHTML = "";

    renderStatus.textContent = "BUILDING FLOWER...";

    function drawFrame() {
        const fragment = document.createDocumentFragment();

        for (
            let y = currentRow;
            y < Math.min(currentRow + 2, ROWS);
            y++
        ) {
            const line = document.createElement("div");

            for (let x = 0; x < COLS; x++) {
                const pixel = data[y][x];

                if (!pixel) {
                    line.appendChild(document.createTextNode(" "));
                    continue;
                }

                const span = document.createElement("span");
                span.className = "glyph";
                span.textContent = pixel.char;
                span.style.color = pixel.color;

                span.style.setProperty(
                    "--delay",
                    ((x * 17 + y * 23) % 2500) / 1000 + "s"
                );

                line.appendChild(span);
            }

            fragment.appendChild(line);
        }

        art.appendChild(fragment);
        currentRow += 2;

        const progress = Math.min(
            100,
            Math.round(currentRow / ROWS * 100)
        );

        percentage.textContent =
            String(progress).padStart(3, "0") + "%";

        if (currentRow < ROWS) {
            requestAnimationFrame(drawFrame);
        } else {
            renderStatus.textContent = "LOVE RENDERED";
            editorStatus.textContent = "● READY";
            art.classList.add("finished");
        }
    }

    drawFrame();
}

// Partículas luminosas
function createParticles() {
    const frame = document.querySelector(".flower-frame");

    for (let i = 0; i < 35; i++) {
        const particle = document.createElement("span");

        particle.className = "particle";
        particle.textContent = ["✦", "·", "✧", "⋆"][
            Math.floor(Math.random() * 4)
        ];

        particle.style.left = Math.random() * 100 + "%";
        particle.style.top = Math.random() * 100 + "%";
        particle.style.setProperty(
            "--duration",
            (3 + Math.random() * 5) + "s"
        );
        particle.style.setProperty(
            "--delay",
            (Math.random() * 5) + "s"
        );

        frame.appendChild(particle);
    }
}

// Código de amor
const codeLines = Array.from({ length: 18 }, () =>
    '<span class="str">"eu te amo"</span>;'
);

function showCode() {
    const code = document.getElementById("code");
    const numbers = document.getElementById("line-numbers");

    code.innerHTML = "";
    numbers.textContent = "";

    codeLines.forEach((line, index) => {
        const row = document.createElement("div");
        row.className = "code-line";
        row.innerHTML = line;
        row.style.animationDelay = index * 100 + "ms";

        code.appendChild(row);
        numbers.textContent += (index + 1) + "\n";
    });
}

// Inicializar
createParticles();
showCode();

convertToASCII()
    .then(renderASCII)
    .catch(error => {
        console.error(error);
        renderStatus.textContent = "RENDER ERROR";
    });
