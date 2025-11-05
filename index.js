const input = initElements("input")
const output = initElements("output")

function initElements(name) {
    const main = document.getElementById(name);
    const palette = document.getElementById(name + "_palette");
    const ref = document.getElementById(name + "_reference");
    const refPalette = document.getElementById(name + "_reference_palette");

    if (!main || !palette || !ref || !refPalette) {
        console.error("Missing one or more canvas elements for", name);
        return null;
    }

    const object = {
        name: name,
        canvas: main,
        context: main.getContext("2d"),
        palette: {
            canvas: palette,
            context: palette.getContext("2d"),
            points: []
        },
        reference: {
            canvas: ref,
            context: ref.getContext("2d"),
            palette: {
                canvas: refPalette,
                context: refPalette.getContext("2d"),
                points: []
            }
        }
    };

    [object, object.palette, object.reference, object.reference.palette].forEach(obj => {
        const isPalette = Array.isArray(obj.points);
        const isOutput = obj.name === "output";

        obj.canvas.width = 256;
        obj.canvas.height = isPalette ? 32 : 256;


        if(!isPalette && !isOutput) {
            obj.canvas.addEventListener("dragover", e => {
                e.preventDefault();
            });

            obj.canvas.addEventListener('dragenter', (e) => {
                obj.canvas.classList.add('dragging');
            });

            obj.canvas.addEventListener('dragleave', (e) => {
                obj.canvas.classList.remove('dragging');
            });

            obj.canvas.addEventListener("drop", e => {
                obj.canvas.classList.remove('dragging');

                e.preventDefault();

                const dt = e.dataTransfer;

                // 1. Handle dropped file
                if (dt.files && dt.files.length > 0) {
                    const file = dt.files[0];
                    if (file.type.startsWith("image/")) {
                        const url = URL.createObjectURL(file);
                        loadImage(url, obj);
                    } else {
                        alert("Please drop an image file.");
                    }
                    return;
                }

                // 2. Handle dropped image element or URL
                const text = dt.getData("text/uri-list") || dt.getData("text/plain");
                if (text && text.startsWith("http")) {
                    loadImage(text, obj);
                    return;
                }

                // 3. Handle dragged <img> element
                const imgEl = dt.items && [...dt.items]
                    .map(item => item.getAsString ? null : item.getAsFile())
                    .find(f => f && f.type.startsWith("image/"));
                if (imgEl) {
                    const url = URL.createObjectURL(imgEl);
                    loadImage(url, obj);
                    return;
                }

                alert("Unsupported drop type. Please drop an image file or image URL.");
            });

            obj.canvas.addEventListener("click", () => {
                const input = document.createElement("input");
                input.type = "file";
                input.accept = "image/*";
                input.onchange = e => {
                    const file = e.target.files[0];
                    if (file && file.type.startsWith("image/")) {
                        const url = URL.createObjectURL(file);
                        loadImage(url, obj);
                    }
                };
                input.click();
            });
        }
    });

    return object;
}

function loadImage(src, obj) {
    const img = new Image();
    img.crossOrigin = "anonymous"; // handle CORS for remote URLs
    img.onload = () => {
        obj.canvas.width = img.width;
        obj.canvas.height = img.height;
        obj.context.clearRect(0, 0, obj.canvas.width, obj.canvas.height);
        obj.context.drawImage(img, 0, 0, obj.canvas.width, obj.canvas.height);
        computePalette(obj);
        computeOutput();
    };
    img.onerror = () => alert("Failed to load image.");
    img.src = src;
}

function computeOutput() {
    let width = output.canvas.width = input.canvas.width;
    let height = output.canvas.height = input.canvas.height;
    recolorByPalette(input, output, width, height);
}
