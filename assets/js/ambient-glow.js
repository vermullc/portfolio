// Project pages: tints the light under the banner with colors taken
// from the banner image itself. The image is drawn onto a tiny canvas,
// the left, center and right thirds of its lower part are averaged,
// and the three colors are set on <body> as --amb-1, --amb-2, --amb-3.
// styles.css turns them into soft gradients. If anything fails
// (no banner, canvas blocked), the page keeps the default blue glow.

(function () {
    const banner = document.querySelector(".project-hero-img");
    if (!banner || !document.body.classList.contains("project-detail-page")) return;

    function reveal() {
        document.body.classList.add("ambient-ready");
    }

    // Averages one region, then pushes the result toward a clean,
    // mid-brightness version of its hue so dark or gray areas of the
    // photo still produce a color that reads as light, not mud.
    function toGlowColor(r, g, b) {
        r /= 255; g /= 255; b /= 255;
        const max = Math.max(r, g, b), min = Math.min(r, g, b);
        let h = 0, s = 0;
        const l = (max + min) / 2;
        const d = max - min;
        if (d > 0) {
            s = d / (1 - Math.abs(2 * l - 1));
            if (max === r) h = ((g - b) / d) % 6;
            else if (max === g) h = (b - r) / d + 2;
            else h = (r - g) / d + 4;
            h *= 60;
            if (h < 0) h += 360;
        }
        s = Math.min(1, Math.max(0.55, s * 1.25));
        return `hsl(${Math.round(h)} ${Math.round(s * 100)}% 52%)`;
    }

    function sample() {
        try {
            const W = 30, H = 10;
            const canvas = document.createElement("canvas");
            canvas.width = W;
            canvas.height = H;
            const ctx = canvas.getContext("2d", { willReadFrequently: true });
            ctx.drawImage(banner, 0, 0, W, H);
            const data = ctx.getImageData(0, 0, W, H).data;

            const colors = [];
            for (let third = 0; third < 3; third++) {
                let r = 0, g = 0, b = 0, n = 0;
                // lower 60% of the image, since it sits closest to the page
                for (let y = Math.floor(H * 0.4); y < H; y++) {
                    for (let x = Math.floor(W * third / 3); x < Math.floor(W * (third + 1) / 3); x++) {
                        const i = (y * W + x) * 4;
                        r += data[i]; g += data[i + 1]; b += data[i + 2]; n++;
                    }
                }
                colors.push(toGlowColor(r / n, g / n, b / n));
            }

            colors.forEach((c, i) => document.body.style.setProperty(`--amb-${i + 1}`, c));
        } catch (e) {
            // leave the default blue glow in place
        }
        reveal();
    }

    if (banner.complete && banner.naturalWidth > 0) {
        sample();
    } else {
        banner.addEventListener("load", sample, { once: true });
        banner.addEventListener("error", reveal, { once: true });
    }
})();
