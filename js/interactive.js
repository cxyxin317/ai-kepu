/* ============================================================
   智启 AI · 页面交互脚本
   1) 3D 翻转卡片（点击 / 键盘也能翻）
   2) 神经元实验室（滑块 → 加权求和 → Sigmoid → 概率）
   3) 神经网络结构图（用 DOM / SVG API 动态生成 20 条连接）
   4) 应用领域筛选（DOM 增删 class 实现过滤）
   5) AI 生成艺术（Canvas 随机绘制）
   6) 语音朗读（Web Speech API）
   ============================================================ */
(function () {
    'use strict';

    /* ======================================================
       1. 3D 翻转卡片
       ====================================================== */
    var flips = document.querySelectorAll('.flip');
    Array.prototype.forEach.call(flips, function (card) {
        card.addEventListener('click', function () {
            card.classList.toggle('flipped');
        });
        card.addEventListener('keydown', function (e) {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                card.classList.toggle('flipped');
            }
        });
    });

    /* ======================================================
       2. 神经元实验室：识别“猫 or 狗”
       z = w1*x1 + w2*x2 + w3*x3 + b
       P(猫) = 1 / (1 + e^(-z))
       ====================================================== */
    var ear = document.getElementById('ear');
    var whisker = document.getElementById('whisker');
    var body = document.getElementById('body');

    if (ear && whisker && body) {
        var earOut = document.getElementById('earOut');
        var whiskerOut = document.getElementById('whiskerOut');
        var bodyOut = document.getElementById('bodyOut');
        var probNum = document.getElementById('probNum');
        var meterFill = document.getElementById('meterFill');
        var verdict = document.getElementById('verdict');
        var formula = document.getElementById('formula');
        var resetLab = document.getElementById('resetLab');

        var W1 = 0.45;   /* 耳朵尖的权重 */
        var W2 = 0.55;   /* 胡须长的权重 */
        var W3 = 0.30;   /* 体型圆的权重 */
        var BIAS = -6.0; /* 偏置：整体门槛 */

        function sigmoid(z) {
            return 1 / (1 + Math.exp(-z));
        }

        function updateNeuron() {
            var e = parseInt(ear.value, 10);
            var w = parseInt(whisker.value, 10);
            var b = parseInt(body.value, 10);

            earOut.textContent = e;
            whiskerOut.textContent = w;
            bodyOut.textContent = b;

            var z = W1 * e + W2 * w + W3 * b + BIAS;
            var p = sigmoid(z);
            var pct = Math.round(p * 100);

            probNum.textContent = pct;
            meterFill.style.width = pct + '%';

            var isCat = p >= 0.5;
            verdict.innerHTML = 'AI 认为：这更像 <b class="' + (isCat ? 'cat' : 'dog') + '">' + (isCat ? '猫' : '狗') + '</b>';

            formula.textContent =
                'z = 0.45×' + e + ' + 0.55×' + w + ' + 0.30×' + b + ' − 6.00 = ' + z.toFixed(2) + '\n' +
                'P(猫) = 1 / (1 + e^−z) = ' + (p * 100).toFixed(1) + '%';
        }

        ear.addEventListener('input', updateNeuron);
        whisker.addEventListener('input', updateNeuron);
        body.addEventListener('input', updateNeuron);

        if (resetLab) {
            resetLab.addEventListener('click', function () {
                ear.value = 8;
                whisker.value = 7;
                body.value = 4;
                updateNeuron();
            });
        }

        updateNeuron();
    }

    /* ======================================================
       3. 神经网络结构图（动态生成 SVG）
       输入层 3 → 隐藏层 4 → 输出层 2
       ====================================================== */
    var svg = document.getElementById('netSvg');
    if (svg) {
        var NS = 'http://www.w3.org/2000/svg';

        function el(name, attrs) {
            var node = document.createElementNS(NS, name);
            for (var key in attrs) {
                if (Object.prototype.hasOwnProperty.call(attrs, key)) {
                    node.setAttribute(key, attrs[key]);
                }
            }
            return node;
        }

        var layers = [
            { name: '输入层', x: 96, ys: [88, 172, 256], cls: 'input', labels: ['耳朵', '胡须', '体型'] },
            { name: '隐藏层', x: 380, ys: [58, 128, 198, 268], cls: 'hidden', labels: ['h1', 'h2', 'h3', 'h4'] },
            { name: '输出层', x: 664, ys: [122, 222], cls: 'output', labels: ['猫', '狗'] }
        ];

        /* 渐变（给脉冲线用） */
        var defs = el('defs', {});
        var grad = el('linearGradient', { id: 'netGrad', x1: '0', y1: '0', x2: '1', y2: '0' });
        grad.appendChild(el('stop', { offset: '0%', 'stop-color': '#22d3ee' }));
        grad.appendChild(el('stop', { offset: '50%', 'stop-color': '#a78bfa' }));
        grad.appendChild(el('stop', { offset: '100%', 'stop-color': '#f472b6' }));
        defs.appendChild(grad);
        svg.appendChild(defs);

        /* 先画连接线，保证节点压在线上方 */
        var pairs = [];
        for (var i = 0; i < layers[0].ys.length; i++) {
            for (var j = 0; j < layers[1].ys.length; j++) {
                pairs.push([layers[0].x, layers[0].ys[i], layers[1].x, layers[1].ys[j]]);
            }
        }
        for (var k = 0; k < layers[1].ys.length; k++) {
            for (var m = 0; m < layers[2].ys.length; m++) {
                pairs.push([layers[1].x, layers[1].ys[k], layers[2].x, layers[2].ys[m]]);
            }
        }

        pairs.forEach(function (p, idx) {
            svg.appendChild(el('line', {
                x1: p[0], y1: p[1], x2: p[2], y2: p[3],
                class: 'net-link'
            }));

            /* 挑选部分连接做“光脉冲”动画 */
            if (idx % 3 === 0) {
                var pulse = el('line', {
                    x1: p[0], y1: p[1], x2: p[2], y2: p[3],
                    class: 'net-pulse'
                });
                pulse.style.animationDelay = (-(idx * 0.37) % 3.2).toFixed(2) + 's';
                svg.appendChild(pulse);
            }
        });

        /* 再画节点与文字 */
        layers.forEach(function (layer) {
            layer.ys.forEach(function (y, idx) {
                var g = el('g', { class: 'node ' + layer.cls });
                g.appendChild(el('circle', { cx: layer.x, cy: y, r: 22 }));

                var txt = el('text', { x: layer.x, y: y + 4 });
                txt.textContent = layer.labels[idx];
                g.appendChild(txt);
                svg.appendChild(g);
            });

            var label = el('text', { x: layer.x, y: 314, class: 'layer-label' });
            label.textContent = layer.name + ' · ' + layer.ys.length + ' 个节点';
            svg.appendChild(label);
        });
    }

    /* ======================================================
       4. 应用领域筛选
       ====================================================== */
    var filterBtns = document.querySelectorAll('.filter-btn');
    var appCards = document.querySelectorAll('.app-card');
    var filterCount = document.getElementById('filterCount');

    if (filterBtns.length && appCards.length) {
        Array.prototype.forEach.call(filterBtns, function (btn) {
            btn.addEventListener('click', function () {
                var filter = btn.getAttribute('data-filter');
                var shown = 0;

                Array.prototype.forEach.call(filterBtns, function (b) {
                    var on = b === btn;
                    b.classList.toggle('active', on);
                    b.setAttribute('aria-pressed', on ? 'true' : 'false');
                });

                Array.prototype.forEach.call(appCards, function (card) {
                    var show = filter === 'all' || card.getAttribute('data-cat') === filter;
                    card.classList.toggle('hide', !show);
                    if (show) {
                        shown++;
                        /* 重新触发入场动画 */
                        card.style.animation = 'none';
                        void card.offsetWidth;
                        card.style.animation = '';
                    }
                });

                if (filterCount) {
                    filterCount.textContent = '显示 ' + shown + ' / ' + appCards.length + ' 个场景';
                }
            });
        });
    }

    /* ======================================================
       5. AI 生成艺术（Canvas）
       ====================================================== */
    var artCanvas = document.getElementById('artCanvas');
    if (artCanvas && artCanvas.getContext) {
        var actx = artCanvas.getContext('2d');
        var AW = artCanvas.width;
        var AH = artCanvas.height;
        var artMeta = document.getElementById('artMeta');
        var artPromptBtns = document.querySelectorAll('.prompt-btn');
        var artRegen = document.getElementById('artRegen');
        var artBtnMore = document.getElementById('artMore');
        var currentArt = 'star';

        function rand(a, b) { return a + Math.random() * (b - a); }

        var ART = {
            star: {
                name: '星空',
                desc: '提示词：璀璨星空 / 深蓝紫渐变 / 星云 / 流星',
                render: function () {
                    var g = actx.createLinearGradient(0, 0, AW * 0.4, AH);
                    g.addColorStop(0, '#050318');
                    g.addColorStop(0.55, '#140c3c');
                    g.addColorStop(1, '#2b1a63');
                    actx.fillStyle = g;
                    actx.fillRect(0, 0, AW, AH);

                    /* 星云 */
                    var nebulaColors = ['rgba(139,92,246,', 'rgba(34,211,238,', 'rgba(244,114,182,'];
                    for (var n = 0; n < 6; n++) {
                        var nx = rand(0, AW);
                        var ny = rand(0, AH * 0.8);
                        var nr = rand(120, 300);
                        var rg = actx.createRadialGradient(nx, ny, 0, nx, ny, nr);
                        var col = nebulaColors[n % 3];
                        rg.addColorStop(0, col + '0.22)');
                        rg.addColorStop(1, col + '0)');
                        actx.fillStyle = rg;
                        actx.fillRect(0, 0, AW, AH);
                    }

                    /* 星星 */
                    for (var s = 0; s < 220; s++) {
                        var sx = rand(0, AW);
                        var sy = rand(0, AH);
                        var r = Math.pow(Math.random(), 3) * 2.2 + 0.3;
                        var a = rand(0.35, 1);
                        actx.beginPath();
                        actx.fillStyle = 'rgba(255,255,255,' + a.toFixed(2) + ')';
                        actx.arc(sx, sy, r, 0, Math.PI * 2);
                        actx.fill();
                        if (r > 1.6) {
                            actx.strokeStyle = 'rgba(255,255,255,' + (a * 0.4).toFixed(2) + ')';
                            actx.lineWidth = 0.8;
                            actx.beginPath();
                            actx.moveTo(sx - r * 4, sy);
                            actx.lineTo(sx + r * 4, sy);
                            actx.moveTo(sx, sy - r * 4);
                            actx.lineTo(sx, sy + r * 4);
                            actx.stroke();
                        }
                    }

                    /* 流星 */
                    var mx = rand(AW * 0.55, AW * 0.9);
                    var my = rand(30, AH * 0.35);
                    var lineGrad = actx.createLinearGradient(mx, my, mx - 130, my + 70);
                    lineGrad.addColorStop(0, 'rgba(255,255,255,0.95)');
                    lineGrad.addColorStop(1, 'rgba(255,255,255,0)');
                    actx.strokeStyle = lineGrad;
                    actx.lineWidth = 2.4;
                    actx.beginPath();
                    actx.moveTo(mx, my);
                    actx.lineTo(mx - 130, my + 70);
                    actx.stroke();
                }
            },
            aurora: {
                name: '极光',
                desc: '提示词：极光 / 雪山剪影 / 绿色与紫色光带',
                render: function () {
                    var g = actx.createLinearGradient(0, 0, 0, AH);
                    g.addColorStop(0, '#020617');
                    g.addColorStop(0.55, '#06182e');
                    g.addColorStop(1, '#04203a');
                    actx.fillStyle = g;
                    actx.fillRect(0, 0, AW, AH);

                    /* 星点 */
                    for (var s = 0; s < 120; s++) {
                        actx.beginPath();
                        actx.fillStyle = 'rgba(255,255,255,' + rand(0.2, 0.8).toFixed(2) + ')';
                        actx.arc(rand(0, AW), rand(0, AH * 0.6), rand(0.3, 1.4), 0, Math.PI * 2);
                        actx.fill();
                    }

                    /* 极光带 */
                    actx.globalCompositeOperation = 'lighter';
                    var cols = [
                        ['rgba(52,211,153,', 'rgba(34,211,238,'],
                        ['rgba(34,211,238,', 'rgba(139,92,246,'],
                        ['rgba(163,230,53,', 'rgba(52,211,153,'],
                        ['rgba(139,92,246,', 'rgba(244,114,182,']
                    ];
                    for (var b = 0; b < 4; b++) {
                        var baseY = AH * (0.22 + b * 0.09);
                        var amp = rand(26, 52);
                        var freq = rand(0.006, 0.012);
                        var phase = rand(0, Math.PI * 2);
                        var topGrad = actx.createLinearGradient(0, baseY - amp * 2.4, 0, baseY + amp * 2.2);
                        topGrad.addColorStop(0, cols[b][1] + '0)');
                        topGrad.addColorStop(0.45, cols[b][0] + '0.55)');
                        topGrad.addColorStop(1, cols[b][1] + '0)');
                        actx.strokeStyle = topGrad;
                        actx.lineWidth = rand(20, 46);
                        actx.lineCap = 'round';
                        actx.beginPath();
                        for (var x = -20; x <= AW + 20; x += 6) {
                            var y = baseY + Math.sin(x * freq + phase) * amp + Math.sin(x * freq * 2.7 + phase) * amp * 0.32;
                            if (x === -20) actx.moveTo(x, y); else actx.lineTo(x, y);
                        }
                        actx.stroke();
                    }
                    actx.globalCompositeOperation = 'source-over';

                    /* 雪山剪影 */
                    actx.fillStyle = '#020a14';
                    actx.beginPath();
                    actx.moveTo(0, AH);
                    actx.lineTo(0, AH * 0.78);
                    actx.lineTo(AW * 0.08, AH * 0.7);
                    actx.lineTo(AW * 0.17, AH * 0.8);
                    actx.lineTo(AW * 0.3, AH * 0.64);
                    actx.lineTo(AW * 0.43, AH * 0.79);
                    actx.lineTo(AW * 0.56, AH * 0.72);
                    actx.lineTo(AW * 0.68, AH * 0.83);
                    actx.lineTo(AW * 0.81, AH * 0.7);
                    actx.lineTo(AW * 0.92, AH * 0.81);
                    actx.lineTo(AW, AH * 0.76);
                    actx.lineTo(AW, AH);
                    actx.closePath();
                    actx.fill();

                    /* 湖面倒影 */
                    var lake = actx.createLinearGradient(0, AH * 0.9, 0, AH);
                    lake.addColorStop(0, 'rgba(52,211,153,0.16)');
                    lake.addColorStop(1, 'rgba(34,211,238,0.02)');
                    actx.fillStyle = lake;
                    actx.fillRect(0, AH * 0.92, AW, AH * 0.08);
                }
            },
            sunset: {
                name: '落日',
                desc: '提示词：落日 / 暖橙渐变 / 海面波光 / 飞鸟',
                render: function () {
                    var sky = actx.createLinearGradient(0, 0, 0, AH * 0.62);
                    sky.addColorStop(0, '#1c1138');
                    sky.addColorStop(0.35, '#6d2a5c');
                    sky.addColorStop(0.7, '#e2584a');
                    sky.addColorStop(1, '#ffc46b');
                    actx.fillStyle = sky;
                    actx.fillRect(0, 0, AW, AH);

                    /* 太阳光晕 */
                    var sx = AW * rand(0.42, 0.62);
                    var sy = AH * 0.56;
                    var glow = actx.createRadialGradient(sx, sy, 0, sx, sy, 260);
                    glow.addColorStop(0, 'rgba(255,238,170,0.95)');
                    glow.addColorStop(0.25, 'rgba(255,190,110,0.65)');
                    glow.addColorStop(0.55, 'rgba(255,120,90,0.22)');
                    glow.addColorStop(1, 'rgba(255,120,90,0)');
                    actx.fillStyle = glow;
                    actx.fillRect(0, 0, AW, AH);

                    /* 太阳 */
                    actx.beginPath();
                    actx.fillStyle = '#fff3c4';
                    actx.arc(sx, sy, 52, 0, Math.PI * 2);
                    actx.fill();

                    /* 远山 */
                    actx.fillStyle = 'rgba(40,14,40,0.85)';
                    actx.beginPath();
                    actx.moveTo(0, AH * 0.62);
                    actx.lineTo(AW * 0.1, AH * 0.54);
                    actx.lineTo(AW * 0.2, AH * 0.6);
                    actx.lineTo(AW * 0.32, AH * 0.5);
                    actx.lineTo(AW * 0.45, AH * 0.61);
                    actx.lineTo(AW * 0.6, AH * 0.52);
                    actx.lineTo(AW * 0.74, AH * 0.6);
                    actx.lineTo(AW * 0.86, AH * 0.53);
                    actx.lineTo(AW, AH * 0.6);
                    actx.lineTo(AW, AH * 0.62);
                    actx.closePath();
                    actx.fill();

                    /* 海面 */
                    var sea = actx.createLinearGradient(0, AH * 0.62, 0, AH);
                    sea.addColorStop(0, '#b23a48');
                    sea.addColorStop(0.45, '#5c1f4a');
                    sea.addColorStop(1, '#1a0f33');
                    actx.fillStyle = sea;
                    actx.fillRect(0, AH * 0.62, AW, AH * 0.38);

                    /* 波光 */
                    for (var w = 0; w < 46; w++) {
                        var wy = AH * 0.64 + Math.pow(Math.random(), 1.4) * AH * 0.34;
                        var ww = rand(20, 90) * (1 - Math.abs(wy - AH * 0.64) / AH);
                        var wx = sx + rand(-1, 1) * (60 + (wy - AH * 0.62) * 1.6);
                        actx.fillStyle = 'rgba(255,214,140,' + rand(0.25, 0.8).toFixed(2) + ')';
                        actx.beginPath();
                        actx.ellipse(wx, wy, Math.max(ww, 6), rand(1, 2.6), 0, 0, Math.PI * 2);
                        actx.fill();
                    }

                    /* 飞鸟 */
                    actx.strokeStyle = 'rgba(30,12,32,0.85)';
                    actx.lineWidth = 2;
                    actx.lineCap = 'round';
                    for (var f = 0; f < 5; f++) {
                        var bx = rand(AW * 0.15, AW * 0.5);
                        var by = rand(AH * 0.2, AH * 0.42);
                        var bs = rand(8, 15);
                        actx.beginPath();
                        actx.moveTo(bx - bs, by);
                        actx.quadraticCurveTo(bx - bs * 0.4, by - bs * 0.7, bx, by);
                        actx.quadraticCurveTo(bx + bs * 0.4, by - bs * 0.7, bx + bs, by);
                        actx.stroke();
                    }
                }
            },
            ocean: {
                name: '深海',
                desc: '提示词：深海 / 光束 / 气泡 / 鲸影',
                render: function () {
                    var g = actx.createLinearGradient(0, 0, 0, AH);
                    g.addColorStop(0, '#062a52');
                    g.addColorStop(0.45, '#04203f');
                    g.addColorStop(1, '#020b1c');
                    actx.fillStyle = g;
                    actx.fillRect(0, 0, AW, AH);

                    /* 水面光斑 */
                    var top = actx.createLinearGradient(0, 0, 0, 120);
                    top.addColorStop(0, 'rgba(94,234,212,0.35)');
                    top.addColorStop(1, 'rgba(94,234,212,0)');
                    actx.fillStyle = top;
                    actx.fillRect(0, 0, AW, 120);

                    /* 光束 */
                    actx.globalCompositeOperation = 'lighter';
                    for (var r = 0; r < 7; r++) {
                        var x0 = rand(AW * 0.05, AW * 0.95);
                        var spread = rand(30, 110);
                        var len = rand(AH * 0.6, AH * 1.05);
                        var beam = actx.createLinearGradient(x0, 0, x0 + spread * 0.8, len);
                        beam.addColorStop(0, 'rgba(125,211,252,0.28)');
                        beam.addColorStop(1, 'rgba(125,211,252,0)');
                        actx.fillStyle = beam;
                        actx.beginPath();
                        actx.moveTo(x0 - 8, 0);
                        actx.lineTo(x0 + 8, 0);
                        actx.lineTo(x0 + spread * 1.6, len);
                        actx.lineTo(x0 + spread * 0.9, len);
                        actx.closePath();
                        actx.fill();
                    }
                    actx.globalCompositeOperation = 'source-over';

                    /* 鲸鱼剪影 */
                    actx.fillStyle = 'rgba(1,10,24,0.82)';
                    actx.beginPath();
                    actx.ellipse(AW * 0.62, AH * 0.64, 120, 46, -0.18, 0, Math.PI * 2);
                    actx.fill();
                    actx.beginPath();
                    actx.moveTo(AW * 0.5, AH * 0.66);
                    actx.lineTo(AW * 0.4, AH * 0.56);
                    actx.lineTo(AW * 0.42, AH * 0.7);
                    actx.closePath();
                    actx.fill();
                    actx.beginPath();
                    actx.arc(AW * 0.72, AH * 0.6, 4, 0, Math.PI * 2);
                    actx.fillStyle = 'rgba(125,211,252,0.75)';
                    actx.fill();

                    /* 气泡 */
                    for (var b = 0; b < 42; b++) {
                        var bx = rand(0, AW);
                        var by = rand(0, AH);
                        var br = rand(2, 9);
                        actx.beginPath();
                        actx.strokeStyle = 'rgba(165,243,252,' + rand(0.18, 0.65).toFixed(2) + ')';
                        actx.lineWidth = 1.2;
                        actx.arc(bx, by, br, 0, Math.PI * 2);
                        actx.stroke();
                        actx.beginPath();
                        actx.fillStyle = 'rgba(165,243,252,0.5)';
                        actx.arc(bx - br * 0.35, by - br * 0.35, br * 0.22, 0, Math.PI * 2);
                        actx.fill();
                    }

                    /* 浮游微粒 */
                    for (var p = 0; p < 90; p++) {
                        actx.beginPath();
                        actx.fillStyle = 'rgba(186,230,253,' + rand(0.08, 0.4).toFixed(2) + ')';
                        actx.arc(rand(0, AW), rand(0, AH), rand(0.5, 1.6), 0, Math.PI * 2);
                        actx.fill();
                    }
                }
            }
        };

        var artCount = 0;

        function renderArt(key) {
            if (!ART[key]) return;
            currentArt = key;
            ART[key].render();
            artCount++;

            if (artMeta) {
                artMeta.innerHTML = '当前作品：<b>' + ART[key].name + '</b> · ' + ART[key].desc + '<br>第 ' + artCount +
                    ' 幅 · 由 Canvas 逐笔随机绘制（每次生成都不一样）';
            }

            Array.prototype.forEach.call(artPromptBtns, function (b) {
                var on = b.getAttribute('data-art') === key;
                b.classList.toggle('active', on);
                b.setAttribute('aria-pressed', on ? 'true' : 'false');
            });
        }

        Array.prototype.forEach.call(artPromptBtns, function (btn) {
            btn.addEventListener('click', function () {
                renderArt(btn.getAttribute('data-art'));
            });
        });

        if (artRegen) {
            artRegen.addEventListener('click', function () {
                renderArt(currentArt);
            });
        }

        if (artBtnMore) {
            artBtnMore.addEventListener('click', function () {
                var keys = Object.keys(ART);
                var next = keys[(keys.indexOf(currentArt) + 1) % keys.length];
                renderArt(next);
            });
        }

        renderArt('star');
    }

    /* ======================================================
       6. 语音朗读（Web Speech API）
       ====================================================== */
    var speakBtn = document.getElementById('speakBtn');
    if (speakBtn) {
        speakBtn.addEventListener('click', function () {
            if (!('speechSynthesis' in window)) {
                speakBtn.textContent = '当前浏览器不支持语音朗读';
                return;
            }
            window.speechSynthesis.cancel();
            var utter = new SpeechSynthesisUtterance(
                '人工智能不是让机器拥有意识，而是让机器从数据中学习规律，再用这些规律去完成识别、预测和创造。它很强大，但也会犯错。'
            );
            utter.lang = 'zh-CN';
            utter.rate = 1;
            utter.pitch = 1;
            window.speechSynthesis.speak(utter);
        });
    }
})();
