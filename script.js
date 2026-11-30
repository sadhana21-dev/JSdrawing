const canvas = document.getElementById("drawingCanvas");
const ctx = canvas.getContext("2d");

const shapeSelect = document.getElementById("shape");
const clearButton = document.getElementById("clear");

let isDrawing = false;
let startX = 0;
let startY = 0;
let snapshot = null;

// Set canvas resolution
function resizeCanvas() {
    const rect = canvas.getBoundingClientRect();
    const oldImage = canvas.width && canvas.height
        ? canvas.toDataURL()
        : null;

    canvas.width = rect.width;
    canvas.height = rect.height;

    if (oldImage) {
        const image = new Image();
        image.onload = () => {
            ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
        };
        image.src = oldImage;
    }

    ctx.lineWidth = 2;
    ctx.strokeStyle = "#000000";
}

resizeCanvas();

function getPosition(event) {
    const rect = canvas.getBoundingClientRect();

    return {
        x: event.clientX - rect.left,
        y: event.clientY - rect.top
    };
}

// Mouse down: Start drawing
canvas.addEventListener("pointerdown", (event) => {
    if (event.button !== 0) return;

    isDrawing = true;
    canvas.setPointerCapture(event.pointerId);

    const position = getPosition(event);

    startX = position.x;
    startY = position.y;

    snapshot = ctx.getImageData(
        0, 0, canvas.width, canvas.height
    );
});

// Mouse move: Draw selected shape
canvas.addEventListener("pointermove", (event) => {
    if (!isDrawing) return;

    const position = getPosition(event);
    const currentX = position.x;
    const currentY = position.y;

    const selectedShape = shapeSelect.value;

    // Restore canvas before previewing shape
    ctx.putImageData(snapshot, 0, 0);

    ctx.beginPath();

    if (selectedShape === "line") {
        ctx.moveTo(startX, startY);
        ctx.lineTo(currentX, currentY);
        ctx.stroke();
    }

    else if (selectedShape === "rectangle") {
        ctx.strokeRect(
            startX,
            startY,
            currentX - startX,
            currentY - startY
        );
    }

    else if (selectedShape === "circle") {
        const radius = Math.sqrt(
            Math.pow(currentX - startX, 2) +
            Math.pow(currentY - startY, 2)
        );

        ctx.arc(startX, startY, radius, 0, 2 * Math.PI);
        ctx.stroke();
    }
});

// Mouse up: Finish drawing
function stopDrawing() {
    isDrawing = false;
    snapshot = null;
}

canvas.addEventListener("pointerup", stopDrawing);
canvas.addEventListener("pointercancel", stopDrawing);

// Clear canvas
clearButton.addEventListener("click", () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
});