const distLab = culori.differenceEuclidean("oklab")

const toOklab = culori.converter("oklab");
const toRgb = culori.converter("rgb");

function kMeans(points, size) {
    if (points.length <= size)
        return points.map(p => ({ l: p.l, a: p.a, b: p.b }));

    const step = Math.max(1, Math.floor(points.length / size));

    let centroids = [];
    let assignments = new Array(points.length).fill(-1);

    for (let i = 0; i < size; i++) {
        const idx = Math.min(i * step, points.length - 1);
        centroids.push(points[idx]);
    }

    for (let iter = 0; iter < 50; iter++) {
        let moved = false;

        for (let i = 0; i < points.length; i++) {
            let best = 0;
            let bestDist = Infinity;
            for (let j = 0; j < centroids.length; j++) {
                const d = distLab(points[i], centroids[j]);
                if (d < bestDist) { bestDist = d; best = j; }
            }
            if (assignments[i] !== best) { assignments[i] = best; moved = true; }
        }

        if (!moved) break;

        const sums = centroids.map(() => ({ l: 0, a: 0, b: 0, count: 0 }));
        for (let i = 0; i < points.length; i++) {
            const c = assignments[i];
            const p = points[i];
            sums[c].l += p.l;
            sums[c].a += p.a;
            sums[c].b += p.b;
            sums[c].count++;
        }

        for (let j = 0; j < centroids.length; j++) {
            if (sums[j].count > 0) {
                centroids[j] = {
                    mode: "oklab",
                    l: sums[j].l / sums[j].count,
                    a: sums[j].a / sums[j].count,
                    b: sums[j].b / sums[j].count
                };
            }
        }
    }

    while (centroids.length < size)
        centroids.push({ ...centroids[centroids.length - 1] });

    return centroids;
}

function computePalette(obj) {
    const imageData = obj.context.getImageData(0, 0, obj.canvas.width, obj.canvas.height);
    const data = imageData.data;

    const total = Math.max(1, obj.canvas.width * obj.canvas.height);
    const step = Math.max(1, Math.floor(total / 5000));

    const points = [];
    for (let y = 0; y < obj.canvas.height; y += Math.max(1, Math.floor(Math.sqrt(step)))) {
        for (let x = 0; x < obj.canvas.width; x += Math.max(1, Math.floor(Math.sqrt(step)))) {
            const i = (y * obj.canvas.width + x) * 4;
            if (data[i + 3] === 0) continue;

            const r = data[i] / 255;
            const g = data[i + 1] / 255;
            const b = data[i + 2] / 255;

            points.push(toOklab({ mode: "rgb", r, g, b }));
        }
    }

    if (points.length === 0)
        return [];

    obj.palette.points = kMeans(points, settings.paletteSize).sort((a, b) => a.l - b.l)
    obj.palette.context.clearRect(0, 0, obj.palette.canvas.width, obj.palette.canvas.height);
    for(let i = 0; i < obj.palette.points.length; i++) {
        let step = obj.palette.canvas.width/obj.palette.points.length;
        let rgb = toRgb(obj.palette.points[i]);
        obj.palette.context.fillStyle = `rgb(${rgb.r*255}, ${rgb.g*255}, ${rgb.b*255})`;
        obj.palette.context.fillRect(i * step, 0, step, obj.palette.canvas.height);
    }
}



function recolorByPalette(input, output, width, height) {
    const imageData = input.context.getImageData(0, 0, width, height);
    const data = imageData.data;

    const inputPalette = input.reference.palette.points;
    const outputPalette = output.reference.palette.points;
    if(inputPalette.length === 0 || outputPalette.length === 0 || inputPalette.length !== outputPalette.length) {
        output.context.putImageData(imageData, 0, 0)
        computePalette(output)
        return
    }

    const inputAvgL = inputPalette.reduce((sum, lab) => sum + lab.l, 0) / inputPalette.length;
    const outputAvgL = outputPalette.reduce((sum, lab) => sum + lab.l, 0) / outputPalette.length;
    const lightnessRatio = outputAvgL / (inputAvgL || 1);

    for (let i = 0; i < data.length; i += 4) {
        if (data[i + 3] === 0)
            continue;

        const rgb = {
            mode: "rgb",
            r: data[i] / 255,
            g: data[i + 1] / 255,
            b: data[i + 2] / 255
        };
        const lab = toOklab(rgb);

        let bestIndex = 0;
        let bestDist = Infinity;
        for (let j = 0; j < inputPalette.length; j++) {
            const d = distLab(lab, inputPalette[j]);
            if (d < bestDist) {
                bestDist = d;
                bestIndex = j;
            }
        }

        const saturation = Math.sqrt(lab.a * lab.a + lab.b * lab.b);

        if (bestDist > settings.distanceThreshold || saturation < settings.saturationThreshold) {
            continue;
        }

        const source = inputPalette[bestIndex];
        const target = outputPalette[bestIndex];

        const newRgb = toRgb({
            mode: "oklab",
            l: Math.max(0, Math.min(1, lab.l * lightnessRatio)),
            a: lab.a + (target.a - source.a),
            b: lab.b + (target.b - source.b)
        });

        data[i] = Math.round(newRgb.r * 255);
        data[i + 1] = Math.round(newRgb.g * 255);
        data[i + 2] = Math.round(newRgb.b * 255);
    }

    output.context.putImageData(imageData, 0, 0)
    computePalette(output)
}
