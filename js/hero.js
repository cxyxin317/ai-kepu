/* ============================================================
   首页 Hero 背景：Canvas 手写「神经网络粒子」
   每个光点是一个“神经元”，距离足够近时用线连起来并传递光脉冲。
   支持鼠标吸引、窗口自适应、离屏暂停、减少动态效果偏好。
   ============================================================ */
(function () {
    'use strict';

    var canvas = document.getElementById('neural');
    if (!canvas || !canvas.getContext) return;

    var ctx = canvas.getContext('2d');
    var W = 0, H = 0, dpr = 1;
    var nodes = [];
    var pulses = [];
    var mouse = { x: -9999, y: -9999, active: false };
    var rafId = null;
    var lastTime = 0;
    var running = true;

    var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var LINK_DIST = 140;

    function rand(a, b) { return a + Math.random() * (b - a); }

    function resize() {
        var rect = canvas.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) return;
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        W = rect.width;
        H = rect.height;
        canvas.width = Math.round(W * dpr);
        canvas.height = Math.round(H * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        build();
    }

    function build() {
        var count = Math.round(Math.min(92, Math.max(34, (W * H) / 15000)));
        nodes = [];
        for (var i = 0; i < count; i++) {
            nodes.push({
                x: rand(0, W),
                y: rand(0, H),
                vx: rand(-0.24, 0.24),
                vy: rand(-0.24, 0.24),
                r: rand(1.0, 2.3),
                hue: Math.random() < 0.62 ? 'cyan' : (Math.random() < 0.6 ? 'violet' : 'pink'),
                pulse: rand(0, Math.PI * 2)
            });
        }
        pulses = [];
    }

    var COLORS = {
        cyan: '34, 211, 238',
        violet: '139, 92, 246',
        pink: '244, 114, 182'
    };

    function tick(now) {
        if (!running) return;
        var dt = Math.min((now - lastTime) / 16.67, 3) || 1;
        lastTime = now;

        ctx.clearRect(0, 0, W, H);

        /* ---- 移动节点 ---- */
        for (var i = 0; i < nodes.length; i++) {
            var n = nodes[i];
            n.x += n.vx * dt;
            n.y += n.vy * dt;
            n.pulse += 0.03 * dt;

            if (n.x < -20) n.x = W + 20;
            if (n.x > W + 20) n.x = -20;
            if (n.y < -20) n.y = H + 20;
            if (n.y > H + 20) n.y = -20;

            /* 鼠标吸引：靠近的光点会被“吸”过去一点 */
            if (mouse.active) {
                var dx = mouse.x - n.x;
                var dy = mouse.y - n.y;
                var d2 = dx * dx + dy * dy;
                if (d2 < 240 * 240 && d2 > 1) {
                    var f = 0.0016 * dt;
                    n.vx += dx * f;
                    n.vy += dy * f;
                }
            }

            /* 限速，防止被吸飞 */
            var sp = Math.sqrt(n.vx * n.vx + n.vy * n.vy);
            if (sp > 0.9) {
                n.vx = (n.vx / sp) * 0.9;
                n.vy = (n.vy / sp) * 0.9;
            }
        }

        /* ---- 连线 ---- */
        ctx.lineWidth = 1;
        for (var a = 0; a < nodes.length; a++) {
            var na = nodes[a];
            for (var b = a + 1; b < nodes.length; b++) {
                var nb = nodes[b];
                var ddx = na.x - nb.x;
                var ddy = na.y - nb.y;
                var dist2 = ddx * ddx + ddy * ddy;
                if (dist2 < LINK_DIST * LINK_DIST) {
                    var dist = Math.sqrt(dist2);
                    var alpha = (1 - dist / LINK_DIST) * 0.42;
                    ctx.strokeStyle = 'rgba(103, 232, 249, ' + alpha.toFixed(3) + ')';
                    ctx.beginPath();
                    ctx.moveTo(na.x, na.y);
                    ctx.lineTo(nb.x, nb.y);
                    ctx.stroke();
                }
            }
        }

        /* ---- 鼠标与附近节点的连线 ---- */
        if (mouse.active) {
            for (var m = 0; m < nodes.length; m++) {
                var nm = nodes[m];
                var mdx = nm.x - mouse.x;
                var mdy = nm.y - mouse.y;
                var md = Math.sqrt(mdx * mdx + mdy * mdy);
                if (md < 200) {
                    ctx.strokeStyle = 'rgba(196, 181, 253, ' + ((1 - md / 200) * 0.45).toFixed(3) + ')';
                    ctx.beginPath();
                    ctx.moveTo(nm.x, nm.y);
                    ctx.lineTo(mouse.x, mouse.y);
                    ctx.stroke();
                }
            }
        }

        /* ---- 画节点 ---- */
        for (var k = 0; k < nodes.length; k++) {
            var nd = nodes[k];
            var rgb = COLORS[nd.hue];
            var glow = 0.55 + 0.45 * Math.sin(nd.pulse);

            ctx.beginPath();
            ctx.fillStyle = 'rgba(' + rgb + ', ' + (0.85 * glow + 0.1).toFixed(3) + ')';
            ctx.arc(nd.x, nd.y, nd.r, 0, Math.PI * 2);
            ctx.fill();

            ctx.beginPath();
            ctx.fillStyle = 'rgba(' + rgb + ', 0.12)';
            ctx.arc(nd.x, nd.y, nd.r * 4.2, 0, Math.PI * 2);
            ctx.fill();
        }

        /* ---- 偶尔划过一条“数据脉冲” ---- */
        if (Math.random() < 0.02 && nodes.length > 4) {
            pulses.push({ from: (Math.random() * nodes.length) | 0, to: (Math.random() * nodes.length) | 0, t: 0 });
        }
        for (var p = pulses.length - 1; p >= 0; p--) {
            var pu = pulses[p];
            var A = nodes[pu.from];
            var B = nodes[pu.to];
            if (!A || !B) { pulses.splice(p, 1); continue; }
            pu.t += 0.025 * dt;
            if (pu.t >= 1) { pulses.splice(p, 1); continue; }
            var px = A.x + (B.x - A.x) * pu.t;
            var py = A.y + (B.y - A.y) * pu.t;
            ctx.beginPath();
            ctx.fillStyle = 'rgba(165, 243, 252, ' + (1 - pu.t).toFixed(3) + ')';
            ctx.arc(px, py, 3.2, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.fillStyle = 'rgba(165, 243, 252, ' + (0.25 * (1 - pu.t)).toFixed(3) + ')';
            ctx.arc(px, py, 12, 0, Math.PI * 2);
            ctx.fill();
        }

        rafId = window.requestAnimationFrame(tick);
    }

    function start() {
        if (rafId !== null) return;
        running = true;
        lastTime = performance.now();
        rafId = window.requestAnimationFrame(tick);
    }

    function stop() {
        running = false;
        if (rafId !== null) {
            window.cancelAnimationFrame(rafId);
            rafId = null;
        }
    }

    /* ---------- 事件 ---------- */
    window.addEventListener('resize', function () {
        resize();
    });

    var hero = canvas.parentElement;
    hero.addEventListener('mousemove', function (e) {
        var rect = canvas.getBoundingClientRect();
        mouse.x = e.clientX - rect.left;
        mouse.y = e.clientY - rect.top;
        mouse.active = true;
    });
    hero.addEventListener('mouseleave', function () {
        mouse.active = false;
        mouse.x = -9999;
        mouse.y = -9999;
    });

    document.addEventListener('visibilitychange', function () {
        if (document.hidden) {
            stop();
        } else if (!reduceMotion) {
            start();
        }
    });

    /* ---------- 初始化 ---------- */
    resize();

    if (reduceMotion) {
        /* 静止画面：画一帧连线即可 */
        lastTime = performance.now();
        running = true;
        tick(performance.now());
        stop();
    } else {
        start();
    }
})();
