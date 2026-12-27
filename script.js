const LETTER = {
    name: "Xianing",
    to: "Hii babyy Merry Christmas,",
    body: [
        "Another xmas with my baby more holidays to come.",
        "Merry christmas xianing thank you for being part of every single day for your warmth, patience, and how you make even the simple moments feel special, i hope magustuhan mo gifts ko sayo baby and this one, I'll work harder pa lalo para sayo, sa family, and especially sa sarili ko.",
        "Hope you are happy this season and your heart feels full like mine or buo basta ganon mga analogies ko hehe.",
        "Thankful to have you in my life, I love you xianing! Merry Christmas! <33"
    ],
    from: "Love,\nHumphrey"
};

const $ = id => document.getElementById(id);
$("name").textContent = "To: " + LETTER.name;
$("to").textContent = LETTER.to;
$("from").textContent = LETTER.from;
LETTER.body.forEach(t => {
    const p = document.createElement("p");
    p.textContent = t;
    $("body").append(p);
});
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

// Envelope: turn over, open, then show the letter
let timers = [];
$("env").onclick = () => {
    if (timers.length) return;
    const wait = calm ? 0 : 800;
    $("env").classList.add("turned");
    timers = [
        setTimeout(() => $("env").classList.add("opening"), wait),
        setTimeout(() => {
            $("env").hidden = true;
            $("letter").hidden = $("close").hidden = false;
            burst(5);
        }, wait * 2)
    ];
};
$("close").onclick = () => {
    timers = [];
    $("env").className = "";
    $("env").hidden = false;
    $("letter").hidden = $("close").hidden = true;
};
$("shake").onclick = () => burst(12);

// Lights: tap to switch off and on
const colors = ["#d9363e", "#f0a62b", "#2f9e62", "#2f78c4"];
Array.from({ length: 8 }).forEach((_, i) => {
    const b = document.createElement("button"), t = (i % 4 + .5) / 4;
    b.style.left = (i + .5) * 12.5 + "%";
    b.style.top = 10 + 104 * t * (1 - t) - 2 + "px";
    b.style.setProperty("--c", colors[i % 4]);
    b.setAttribute("aria-label", "Light " + (i + 1));
    b.onclick = () => b.classList.toggle("off");
    $("lights").append(b);
});

// Snow
const c = $("snow"), x = c.getContext("2d"), W = 6;
let w, h, pile = [], flakes = [], mouse = null;

function flake(y) {
    return { x: Math.random() * w, y, r: 1.5 + Math.random() * 3, vx: 0, vy: 0, s: Math.random() * 6, extra: false };
}

function size() {
    w = c.clientWidth;
    h = c.clientHeight;
    const d = devicePixelRatio || 1;
    c.width = w * d;
    c.height = h * d;
    x.setTransform(d, 0, 0, d, 0, 0);
    pile = Array.from({ length: Math.ceil(w / W) + 1 }, (_, i) => pile[i] || 12);
}

function burst(n) {
    for (let i = 0; i < n && flakes.length < 500; i++) {
        const f = flake(-Math.random() * h * .6);
        f.extra = true;
        flakes.push(f);
    }
}

size();
addEventListener("resize", size);
for (let i = 0; i < (calm ? 40 : 140); i++) flakes.push(flake(Math.random() * h));

const point = e => mouse = { x: e.clientX, y: e.clientY };
addEventListener("pointermove", point);
addEventListener("pointerdown", point);
["pointerup", "pointercancel"].forEach(n => addEventListener(n, e => {
    if (e.pointerType !== "mouse") mouse = null;
}));

function draw(t) {
    x.clearRect(0, 0, w, h);
    x.fillStyle = getComputedStyle(document.documentElement).getPropertyValue("--snow");

    // Falling flakes
    for (let i = flakes.length - 1; i >= 0; i--) {
        const f = flakes[i];
        if (mouse) {
            const dx = f.x - mouse.x, dy = f.y - mouse.y, d = Math.hypot(dx, dy);
            if (d < 70 && d > 0) {
                f.vx += dx / d * .6;
                f.vy += dy / d * .6;
            }
        }
        f.vx *= .93;
        f.vy *= .93;
        f.x += f.vx + Math.sin(t / 1100 + f.s) * .25;
        if (f.x < 0 || f.x > w) {
            if (f.extra) {
                flakes.splice(i, 1);
                continue;
            }
            Object.assign(f, flake(-5));
        }
        f.y += f.vy + f.r * .35;
        const col = Math.max(0, Math.min(pile.length - 1, Math.round(f.x / W)));
        if (f.y > h - pile[col]) {
            if (pile[col] < 90) pile[col] += f.r * .7;
            if (f.extra) {
                flakes.splice(i, 1);
                continue;
            }
            Object.assign(f, flake(-5));
        }
        x.beginPath();
        x.arc(f.x, f.y, f.r, 0, 7);
        x.fill();
    }

    // Sweeping the snow pile
    if (mouse) pile.forEach((p, i) => {
        if (Math.abs(i * W - mouse.x) < 30 && mouse.y > h - p - 10 && p > 4) {
            pile[i] = Math.max(4, p - 5);
            if (flakes.length < 500 && Math.random() < .01) {
                const f = flake(h - p - 8);
                f.x = i * W;
                f.vy = -2;
                f.vx = Math.random() - .5;
                f.extra = true;
                flakes.push(f);
            }
        }
    });

    // Smooth out and draw the pile
    for (let i = 1; i < pile.length - 1; i++) pile[i] += (pile[i - 1] + pile[i + 1] - 2 * pile[i]) * .15;
    pile[0] = pile[1];
    pile[pile.length - 1] = pile[pile.length - 2];
    x.beginPath();
    x.moveTo(0, h);
    pile.forEach((p, i) => x.lineTo(i * W, h - p));
    x.lineTo(w, h);
    x.fill();
    requestAnimationFrame(draw);
}
requestAnimationFrame(draw);