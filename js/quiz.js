/* ============================================================
   智启 AI · AI 认知小测验
   纯原生 JS：动态生成题目 → 表单验证 → 计算得分 → DOM 渲染成绩单
   ============================================================ */
(function () {
    'use strict';

    var form = document.getElementById('quizForm');
    if (!form) return;

    /* ---------- 题库 ---------- */
    var QUESTIONS = [
        {
            q: '人工智能（AI）最核心的目标是什么？',
            opts: [
                '让机器模拟人类的感知、学习、推理等智能行为',
                '让电脑的开关机速度更快',
                '把所有纸质书扫描成电子版',
                '让机器代替人类做所有决定'
            ],
            answer: 0,
            why: 'AI 是研究如何让机器表现出类似人类智能行为的技术，包括看懂、听懂、学习、推理和创造，而不是简单的“加快电脑速度”。'
        },
        {
            q: '下面关于“机器学习”的说法，哪一项是正确的？',
            opts: [
                '程序员把每一条规则都手写进程序里',
                '机器从大量数据中自己总结规律，再用规律做预测',
                '机器必须先拥有意识，才能开始学习',
                '机器学习只能在电脑上运行，和数学无关'
            ],
            answer: 1,
            why: '传统程序是“人写规则”，机器学习是“人给数据，机器找规律”。例如给大量猫和狗的照片，让模型自己学会区分它们的特征。'
        },
        {
            q: '像 ChatGPT 这样的大语言模型，生成文字时最基本的动作是什么？',
            opts: [
                '从互联网上复制一段现成的文章',
                '在数据库里查找到完全匹配的句子',
                '根据前文，预测下一个最可能出现的词（字）',
                '先想好整篇文章，再逐字敲出来'
            ],
            answer: 2,
            why: '大语言模型通过海量文本学习“词与词之间的概率关系”，生成时一个词一个词地预测下一个词，连起来就形成了流畅的回答。'
        },
        {
            q: '下面哪一项属于“生成式 AI”的应用？',
            opts: [
                '用文字描述“一只在月球上弹吉他的猫”，生成一张图片',
                '用计算器算出 253 × 17',
                '把 Word 文档另存为 PDF',
                '用 U 盘把文件复制到另一台电脑'
            ],
            answer: 0,
            why: '生成式 AI 能根据输入创造新的内容（图片、文字、音乐、视频等）。计算器、格式转换和文件复制都不具备“生成新内容”的智能。'
        },
        {
            q: 'AI 一本正经地说出完全错误的信息，这种现象通常被称作什么？',
            opts: [
                '死机',
                'AI 幻觉（Hallucination）',
                '系统蓝屏',
                '内存泄漏'
            ],
            answer: 1,
            why: '“AI 幻觉”是指模型生成了看似合理、实际上错误或虚构的内容。因此 AI 给出的信息需要查证，不能盲目相信。'
        },
        {
            q: '“Claude Opus 5.5”是哪家公司推出的旗舰大模型？',
            opts: [
                'OpenAI',
                'Anthropic',
                'Google DeepMind',
                '深度求索 DeepSeek'
            ],
            answer: 1,
            why: 'Claude 是 Anthropic 公司的大模型系列。2026 年 9 月发布的 Claude Opus 5.5 是 Claude 5.5 家族的首款模型，写代码和完成长任务都很强。OpenAI 的代表是 GPT / ChatGPT，Google 的是 Gemini，DeepSeek 是国产开源大模型。'
        }
    ];

    var LETTERS = ['A', 'B', 'C', 'D'];

    var listEl = document.getElementById('questionList');
    var nickInput = document.getElementById('nick');
    var emailInput = document.getElementById('email');
    var answeredCount = document.getElementById('answeredCount');
    var formMsg = document.getElementById('formMsg');
    var resultEl = document.getElementById('result');
    var scoreNum = document.getElementById('scoreNum');
    var scoreRing = document.getElementById('scoreRing');
    var resultTitle = document.getElementById('resultTitle');
    var resultDesc = document.getElementById('resultDesc');
    var reviewEl = document.getElementById('review');
    var retryBtn = document.getElementById('retryBtn');
    var resetBtn = document.getElementById('resetBtn');
    var submitBtn = document.getElementById('submitBtn');

    /* ---------- 动态生成题目（DOM 操作） ---------- */
    QUESTIONS.forEach(function (item, i) {
        var q = document.createElement('div');
        q.className = 'q';
        q.setAttribute('data-q', String(i));

        var title = document.createElement('p');
        title.className = 'q-title';
        var idx = document.createElement('span');
        idx.className = 'idx';
        idx.textContent = 'Q' + (i + 1);
        var text = document.createElement('span');
        text.textContent = item.q;
        title.appendChild(idx);
        title.appendChild(text);
        q.appendChild(title);

        var opts = document.createElement('div');
        opts.className = 'opts';

        item.opts.forEach(function (optText, j) {
            var label = document.createElement('label');
            label.className = 'opt';

            var input = document.createElement('input');
            input.type = 'radio';
            input.name = 'q' + i;
            input.value = String(j);

            var span = document.createElement('span');
            var letter = document.createElement('span');
            letter.className = 'letter';
            letter.textContent = LETTERS[j] + '.';
            span.appendChild(letter);
            span.appendChild(document.createTextNode(' ' + optText));

            label.appendChild(input);
            label.appendChild(span);
            opts.appendChild(label);
        });

        q.appendChild(opts);

        var err = document.createElement('p');
        err.className = 'err-msg';
        err.id = 'err-q' + i;
        err.textContent = '这道题还没有作答，请选择一个选项。';
        q.appendChild(err);

        listEl.appendChild(q);
    });

    /* ---------- 小工具 ---------- */
    function escapeHtml(str) {
        return String(str).replace(/[&<>"']/g, function (ch) {
            return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
        });
    }

    function setError(id, message) {
        var el = document.getElementById(id);
        if (!el) return;
        if (message) {
            el.textContent = message;
            el.classList.add('show');
        } else {
            el.classList.remove('show');
        }
    }

    function markInvalid(input, invalid) {
        if (!input) return;
        input.classList.toggle('invalid', !!invalid);
        input.setAttribute('aria-invalid', invalid ? 'true' : 'false');
    }

    function answeredCountNow() {
        var n = 0;
        for (var i = 0; i < QUESTIONS.length; i++) {
            if (form.querySelector('input[name="q' + i + '"]:checked')) n++;
        }
        return n;
    }

    function updateProgress() {
        if (answeredCount) answeredCount.textContent = String(answeredCountNow());

        /* 选了哪题就把那题的错误提示收起来 */
        for (var i = 0; i < QUESTIONS.length; i++) {
            if (form.querySelector('input[name="q' + i + '"]:checked')) {
                setError('err-q' + i, '');
                var qEl = form.querySelector('.q[data-q="' + i + '"]');
                if (qEl) qEl.classList.remove('invalid-q');
            }
        }
    }

    function clearErrors() {
        setError('err-nick', '');
        setError('err-email', '');
        markInvalid(nickInput, false);
        markInvalid(emailInput, false);
        for (var i = 0; i < QUESTIONS.length; i++) setError('err-q' + i, '');
        if (formMsg) formMsg.classList.remove('show');
    }

    form.addEventListener('change', updateProgress);

    /* 重置按钮：原生 reset 之后清掉错误状态 */
    if (resetBtn) {
        resetBtn.addEventListener('click', function () {
            window.setTimeout(function () {
                clearErrors();
                updateProgress();
            }, 0);
        });
    }

    /* ---------- 提交与验证 ---------- */
    form.addEventListener('submit', function (e) {
        e.preventDefault();

        clearErrors();

        var errors = [];
        var firstInvalid = null;

        /* 1) 昵称：2–12 个字符 */
        var nick = nickInput.value.trim();
        if (nick === '') {
            setError('err-nick', '请输入昵称，2–12 个字符。');
            markInvalid(nickInput, true);
            errors.push('nick');
            firstInvalid = firstInvalid || nickInput;
        } else if (nick.length < 2 || nick.length > 12) {
            setError('err-nick', '昵称长度需为 2–12 个字符，当前 ' + nick.length + ' 个字符。');
            markInvalid(nickInput, true);
            errors.push('nick');
            firstInvalid = firstInvalid || nickInput;
        }

        /* 2) 邮箱格式 */
        var email = emailInput.value.trim();
        var emailReg = /^[\w.+-]+@[\w-]+(\.[\w-]+)+$/;
        if (email === '') {
            setError('err-email', '请输入邮箱地址。');
            markInvalid(emailInput, true);
            errors.push('email');
            firstInvalid = firstInvalid || emailInput;
        } else if (!emailReg.test(email)) {
            setError('err-email', '邮箱格式不正确，正确格式如：name@example.com。');
            markInvalid(emailInput, true);
            errors.push('email');
            firstInvalid = firstInvalid || emailInput;
        }

        /* 3) 6 道题是否全部作答 */
        var answers = [];
        for (var i = 0; i < QUESTIONS.length; i++) {
            var checked = form.querySelector('input[name="q' + i + '"]:checked');
            if (!checked) {
                setError('err-q' + i, '这道题还没有作答，请选择一个选项。');
                errors.push('q' + i);
                if (!firstInvalid) {
                    var qEl = form.querySelector('.q[data-q="' + i + '"]');
                    if (qEl) firstInvalid = qEl.querySelector('input');
                }
                answers.push(-1);
            } else {
                answers.push(parseInt(checked.value, 10));
            }
        }

        if (errors.length) {
            if (formMsg) {
                formMsg.textContent = '提交失败：还有 ' + errors.length + ' 处需要修改，请查看下方的红色提示。';
                formMsg.classList.add('show');
            }
            if (firstInvalid && firstInvalid.focus) {
                firstInvalid.scrollIntoView({ behavior: 'smooth', block: 'center' });
                firstInvalid.focus({ preventScroll: true });
            }
            return;
        }

        /* ---------- 计分 ---------- */
        var score = 0;
        for (var s = 0; s < QUESTIONS.length; s++) {
            if (answers[s] === QUESTIONS[s].answer) score++;
        }

        var level;
        var total = QUESTIONS.length;
        if (score === total) {
            level = { title: 'AI 通 · 满分！', desc: '全部答对！你不仅知道 AI 是什么、主流大模型都有谁，还理解了它“预测下一个词”的原理，也清楚它会产生幻觉。可以去给同学科普了。' };
        } else if (score >= total - 1) {
            level = { title: 'AI 达人 · 很棒！', desc: '答对 ' + score + ' 题，只差一点点。看看下面的解析，把错的那一题补上，你就是 AI 通了。' };
        } else if (score >= 3) {
            level = { title: 'AI 观察者 · 不错！', desc: '答对 ' + score + ' 题，基础已经建立起来啦。去「AI 原理」页面逛一圈，再回来挑战一次。' };
        } else {
            level = { title: 'AI 新朋友 · 继续加油！', desc: '别灰心，认识 AI 就像交朋友。先看看「AI 原理」里的神经元实验室，再回来测一次吧。' };
        }

        /* ---------- 渲染成绩单 ---------- */
        var safeNick = escapeHtml(nick);
        var safeEmail = escapeHtml(email);

        scoreNum.textContent = String(score);
        resultTitle.textContent = level.title;

        resultDesc.innerHTML =
            '<b>' + safeNick + '</b>，你的成绩单已生成（' + safeEmail + '）。<br>' +
            '你答对了 <b>' + score + ' / ' + QUESTIONS.length + '</b> 题。' + level.desc +
            '<br><span style="color:#94a3b8;font-size:13.5px">· 本页为纯前端演示，成绩只在你的浏览器里显示，不会上传到任何服务器。</span>';

        /* 逐题回顾 */
        reviewEl.innerHTML = '';
        QUESTIONS.forEach(function (item, idx) {
            var userAns = answers[idx];
            var right = userAns === item.answer;

            var box = document.createElement('div');
            box.className = 'review-item ' + (right ? 'right' : 'wrong');

            var head = document.createElement('div');
            head.className = 'rv-head';
            var mark = document.createElement('span');
            mark.className = 'mark';
            mark.textContent = right ? '✓' : '✗';
            var qtext = document.createElement('span');
            qtext.textContent = '第 ' + (idx + 1) + ' 题：' + item.q;
            head.appendChild(mark);
            head.appendChild(qtext);
            box.appendChild(head);

            var ans = document.createElement('div');
            ans.className = 'ans';
            ans.innerHTML = '你的答案：<b>' + LETTERS[userAns] + '. ' + escapeHtml(item.opts[userAns]) + '</b>' +
                (right ? '' : '<br>正确答案：<b>' + LETTERS[item.answer] + '. ' + escapeHtml(item.opts[item.answer]) + '</b>');
            box.appendChild(ans);

            var why = document.createElement('div');
            why.className = 'why';
            why.textContent = '解析：' + item.why;
            box.appendChild(why);

            reviewEl.appendChild(box);
        });

        /* 隐藏表单，展示成绩 */
        form.style.display = 'none';
        resultEl.classList.add('show');

        /* 圆环进度：从 0 动画到目标分数 */
        if (scoreRing) {
            scoreRing.style.setProperty('--p', '0');
            window.requestAnimationFrame(function () {
                window.requestAnimationFrame(function () {
                    scoreRing.style.setProperty('--p', String((score / QUESTIONS.length) * 100));
                });
            });
        }

        resultEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    /* ---------- 再测一次 ---------- */
    if (retryBtn) {
        retryBtn.addEventListener('click', function () {
            form.reset();
            clearErrors();
            updateProgress();
            resultEl.classList.remove('show');
            form.style.display = '';
            if (scoreRing) scoreRing.style.setProperty('--p', '0');
            scrollToTop();
            if (nickInput) nickInput.focus({ preventScroll: true });
        });
    }

    function scrollToTop() {
        var quizTop = form.getBoundingClientRect().top + window.scrollY - 110;
        window.scrollTo({ top: quizTop, behavior: 'smooth' });
    }

    updateProgress();
})();
