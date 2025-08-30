
// DOM Elements
const imageUpload = document.getElementById('imageUpload');
const asciiWidth = document.getElementById('asciiWidth');
const asciiWidthValue = document.getElementById('asciiWidthValue');
const brightness = document.getElementById('brightness');
const brightnessValue = document.getElementById('brightnessValue');
const contrast = document.getElementById('contrast');
const contrastValue = document.getElementById('contrastValue');
const saturation = document.getElementById('saturation');
const saturationValue = document.getElementById('saturation-value');
const hue = document.getElementById('hue');
const hueValue = document.getElementById('hue-value');
const grayscale = document.getElementById('grayscale');
const grayscaleValue = document.getElementById('grayscale-value');
const sepia = document.getElementById('sepia');
const sepiaValue = document.getElementById('sepia-value');
const invert = document.getElementById('invert');
const invertValue = document.getElementById('invert-value');
const useThreshold = document.getElementById('use-threshold');
const thresholdOffset = document.getElementById('thresholdOffset');
const thresholdOffsetValue = document.getElementById('thresholdOffset-value');
const useSharpen = document.getElementById('use-sharpen');
const sharpness = document.getElementById('sharpness');
const sharpnessValue = document.getElementById('sharpness-value');
const useEdgeDetection = document.getElementById('use-edgeDetection');
const edgeIntensity = document.getElementById('edgeIntensity');
const edgeIntensityValue = document.getElementById('edgeIntensity-value');
const asciiScale = document.getElementById('asciiScale');
const spaceDensity = document.getElementById('spaceDensity');
const spaceDensityValue = document.getElementById('spaceDensity-value');
const dithering = document.getElementById('dithering');
const transparentFrame = document.getElementById('transparentFrame');
const transparentFrameValue = document.getElementById('transparentFrame-value');
const btnClipboard = document.getElementById('btn-clipboard');
const saveAscii = document.getElementById('saveAscii');
const saveAsPng = document.getElementById('saveAsPng');
const resetFilters = document.getElementById('reset-filters');
const imagePreview = document.getElementById('imagePreview');
const asciiArt = document.getElementById('asciiArt');

// Character sets
const characterSets = {
    normal: '@%#*+=-:. ',
    alphabetic: '@ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz',
    alphanumeric: '@%#*+=-:. 0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ',
    arrow: '→↗↑↖←↙↓↘',
    codepage437: '█▓▒░┼╬╫╪╩╨╧╦╥╤╣╢╡╠╟╞╝╜╛╚╙╘╗╖╕╔╓╒║═│',
    extended: '█▓▒░$@B%8&WM#*oahkbdpqwmZO0QLCJUYXzcvunxrjft/\\|()1{}[]?-_+~<>i!lI;:,"^`\'. ',
    grayscale: '@#%&*+=-:. ',
    minimalist: '@# ',
    math: '∑∏√∞∫≈≠≤≥÷×',
    normal2: '@%#*+=-:.· ',
    numerical: '0123456789',
    max: '$@B%8&WM#*oahkbdpqwmZO0QLCJUYXzcvunxrjft/\\|()1{}[]?-_+~<>i!lI;:,"^`\'. ',
    blockelement: '█▓▒░ '
};

// Current image data
let currentImage = null;
let processedImageData = null;

// Event Listeners
imageUpload.addEventListener('change', handleImageUpload);
useThreshold.addEventListener('change', toggleThreshold);
useSharpen.addEventListener('change', toggleSharpen);
useEdgeDetection.addEventListener('change', toggleEdgeDetection);
btnClipboard.addEventListener('click', copyToClipboard);
saveAscii.addEventListener('click', downloadAsText);
saveAsPng.addEventListener('click', downloadAsPng);
resetFilters.addEventListener('click', resetAllFilters);

// Add input event listeners to all filters to regenerate ASCII art
const filterInputs = [
    asciiWidth, brightness, contrast, saturation, hue,
    grayscale, sepia, invert, thresholdOffset, sharpness,
    edgeIntensity, spaceDensity, transparentFrame
];

filterInputs.forEach(input => {
    input.addEventListener('input', generateAsciiArt);
});

asciiScale.addEventListener('change', generateAsciiArt);
dithering.addEventListener('change', generateAsciiArt);

// Toggle disabled state for threshold, sharpen, and edge detection
function toggleThreshold() {
    thresholdOffset.disabled = !useThreshold.checked;
    generateAsciiArt();
}

function toggleSharpen() {
    sharpness.disabled = !useSharpen.checked;
    generateAsciiArt();
}

function toggleEdgeDetection() {
    edgeIntensity.disabled = !useEdgeDetection.checked;
    generateAsciiArt();
}

// Handle image upload
function handleImageUpload(e) {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function (event) {
        imagePreview.src = event.target.result;
        currentImage = event.target.result;

        // Auto-generate ASCII art when image is loaded
        setTimeout(generateAsciiArt, 100);
    };
    reader.readAsDataURL(file);
}

// Apply filters to image data
function applyFilters(imageData) {
    const data = imageData.data;
    const brightnessVal = parseInt(brightness.value) / 100;
    const contrastVal = parseInt(contrast.value) / 100;
    const saturationVal = parseInt(saturation.value) / 100;
    const hueVal = parseInt(hue.value);
    const grayscaleVal = parseInt(grayscale.value) / 100;
    const sepiaVal = parseInt(sepia.value) / 100;
    const invertVal = parseInt(invert.value) / 100;

    for (let i = 0; i < data.length; i += 4) {
        let r = data[i];
        let g = data[i + 1];
        let b = data[i + 2];

        // Apply brightness
        r *= brightnessVal;
        g *= brightnessVal;
        b *= brightnessVal;

        // Apply contrast
        const contrastFactor = (259 * (contrastVal + 255)) / (255 * (259 - contrastVal));
        r = constrain(contrastFactor * (r - 128) + 128);
        g = constrain(contrastFactor * (g - 128) + 128);
        b = constrain(contrastFactor * (b - 128) + 128);

        // Apply saturation
        const gray = 0.2989 * r + 0.5870 * g + 0.1140 * b;
        r = constrain(gray + saturationVal * (r - gray));
        g = constrain(gray + saturationVal * (g - gray));
        b = constrain(gray + saturationVal * (b - gray));

        // Apply hue (simplified version)
        if (hueVal !== 0) {
            const hsv = rgbToHsv(r, g, b);
            hsv[0] = (hsv[0] + hueVal / 360) % 1;
            const rgb = hsvToRgb(hsv[0], hsv[1], hsv[2]);
            r = rgb[0];
            g = rgb[1];
            b = rgb[2];
        }

        // Apply grayscale
        if (grayscaleVal > 0) {
            const gray = 0.2989 * r + 0.5870 * g + 0.1140 * b;
            r = lerp(r, gray, grayscaleVal);
            g = lerp(g, gray, grayscaleVal);
            b = lerp(b, gray, grayscaleVal);
        }

        // Apply sepia
        if (sepiaVal > 0) {
            const tr = constrain(0.393 * r + 0.769 * g + 0.189 * b);
            const tg = constrain(0.349 * r + 0.686 * g + 0.168 * b);
            const tb = constrain(0.272 * r + 0.534 * g + 0.131 * b);
            r = lerp(r, tr, sepiaVal);
            g = lerp(g, tg, sepiaVal);
            b = lerp(b, tb, sepiaVal);
        }

        // Apply invert
        if (invertVal > 0) {
            r = lerp(r, 255 - r, invertVal);
            g = lerp(g, 255 - g, invertVal);
            b = lerp(b, 255 - b, invertVal);
        }

        // Apply threshold
        if (useThreshold.checked) {
            const threshold = parseInt(thresholdOffset.value);
            const avg = (r + g + b) / 3;
            const value = avg > threshold ? 255 : 0;
            r = value;
            g = value;
            b = value;
        }

        data[i] = r;
        data[i + 1] = g;
        data[i + 2] = b;
    }

    // Apply sharpen and edge detection would go here in a more complete implementation

    return imageData;
}

// Helper functions for color manipulation
function constrain(value) {
    return Math.max(0, Math.min(255, value));
}

function lerp(a, b, t) {
    return a + (b - a) * t;
}

function rgbToHsv(r, g, b) {
    r /= 255;
    g /= 255;
    b /= 255;

    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    let h, s, v = max;

    const d = max - min;
    s = max === 0 ? 0 : d / max;

    if (max === min) {
        h = 0; // achromatic
    } else {
        switch (max) {
            case r: h = (g - b) / d + (g < b ? 6 : 0); break;
            case g: h = (b - r) / d + 2; break;
            case b: h = (r - g) / d + 4; break;
        }
        h /= 6;
    }

    return [h, s, v];
}

function hsvToRgb(h, s, v) {
    let r, g, b;

    const i = Math.floor(h * 6);
    const f = h * 6 - i;
    const p = v * (1 - s);
    const q = v * (1 - f * s);
    const t = v * (1 - (1 - f) * s);

    switch (i % 6) {
        case 0: r = v; g = t; b = p; break;
        case 1: r = q; g = v; b = p; break;
        case 2: r = p; g = v; b = t; break;
        case 3: r = p; g = q; b = v; break;
        case 4: r = t; g = p; b = v; break;
        case 5: r = v; g = p; b = q; break;
    }

    return [r * 255, g * 255, b * 255];
}

// Generate ASCII art
function generateAsciiArt() {
    if (!currentImage) {
        asciiArt.textContent = "Please upload an image first!";
        return;
    }

    const width = parseInt(asciiWidth.value);
    const chars = characterSets[asciiScale.value];
    const spaceDensityVal = parseInt(spaceDensity.value);

    const img = new Image();
    img.onload = function () {
        // Calculate dimensions while maintaining aspect ratio
        const aspectRatio = img.height / img.width;
        const height = Math.floor(width * aspectRatio * 0.5); // 0.5 to account for character aspect ratio

        // Create off-screen canvas
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');

        // Draw image to canvas
        ctx.drawImage(img, 0, 0, width, height);

        // Get image data
        let imageData = ctx.getImageData(0, 0, width, height);

        // Apply filters
        imageData = applyFilters(imageData);

        // Store processed image data for potential download
        processedImageData = imageData;

        // Generate ASCII art
        let ascii = '';
        const data = imageData.data;

        for (let y = 0; y < height; y++) {
            for (let x = 0; x < width; x++) {
                const idx = (y * width + x) * 4;
                const r = data[idx];
                const g = data[idx + 1];
                const b = data[idx + 2];

                // Calculate brightness
                const brightness = (0.299 * r + 0.587 * g + 0.114 * b) / 255;

                // Map brightness to character with space density adjustment
                let charIndex = Math.floor(brightness * (chars.length - 1));

                // Apply space density
                if (chars[charIndex] === ' ' && Math.random() > spaceDensityVal / 10) {
                    charIndex = Math.min(chars.length - 1, charIndex + 1);
                }

                ascii += chars[charIndex];
            }
            ascii += '\n';
        }

        // Display ASCII art
        asciiArt.textContent = ascii;
    };
    img.src = currentImage;
}

// Copy to clipboard
function copyToClipboard() {
    if (!asciiArt.textContent || asciiArt.textContent === "Your ASCII art will appear here") {
        alert("Please generate ASCII art first!");
        return;
    }

    navigator.clipboard.writeText(asciiArt.textContent)
        .then(() => {
            alert("ASCII art copied to clipboard!");
        })
        .catch(err => {
            console.error('Failed to copy: ', err);
            alert("Failed to copy to clipboard. Please try again.");
        });
}

// Download ASCII art as text file
function downloadAsText() {
    if (!asciiArt.textContent || asciiArt.textContent === "Your ASCII art will appear here") {
        alert("Please generate ASCII art first!");
        return;
    }

    const element = document.createElement('a');
    element.setAttribute('href', 'data:text/plain;charset=utf-8,' + encodeURIComponent(asciiArt.textContent));
    element.setAttribute('download', 'ascii-art.txt');

    element.style.display = 'none';
    document.body.appendChild(element);

    element.click();

    document.body.removeChild(element);
}

// Download as PNG (simplified version)
function downloadAsPng() {
    if (!processedImageData) {
        alert("Please generate ASCII art first!");
        return;
    }

    // Create a canvas with the processed image data
    const canvas = document.createElement('canvas');
    canvas.width = processedImageData.width;
    canvas.height = processedImageData.height;
    const ctx = canvas.getContext('2d');
    ctx.putImageData(processedImageData, 0, 0);

    // Convert to data URL and download
    const dataUrl = canvas.toDataURL('image/png');
    const element = document.createElement('a');
    element.setAttribute('href', dataUrl);
    element.setAttribute('download', 'ascii-art-image.png');

    element.style.display = 'none';
    document.body.appendChild(element);

    element.click();

    document.body.removeChild(element);
}

// Reset all filters to default values
function resetAllFilters() {
    asciiWidth.value = 100;
    brightness.value = 100;
    contrast.value = 100;
    saturation.value = 100;
    hue.value = 0;
    grayscale.value = 0;
    sepia.value = 0;
    invert.value = 0;
    useThreshold.checked = false;
    thresholdOffset.value = 128;
    useSharpen.checked = false;
    sharpness.value = 9;
    useEdgeDetection.checked = false;
    edgeIntensity.value = 1;
    asciiScale.value = 'normal';
    spaceDensity.value = 1;
    dithering.value = 'none';
    transparentFrame.value = 0;

    // Enable/disable sliders based on checkbox states
    toggleThreshold();
    toggleSharpen();
    toggleEdgeDetection();

    // Regenerate ASCII art
    generateAsciiArt();
}

