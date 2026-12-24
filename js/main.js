/* ============================================================
   智启 AI · 人工智能科普站  |  全站公共脚本
   功能：阅读进度条、导航栏状态、移动端菜单、滚动进入动画、数字增长、回到顶部
   ============================================================ */
(function () {
    'use strict';

    var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* ---------- 1. 滚动：进度条 / 导航栏 / 回到顶部 ---------- */
    var header = document.getElementById('siteHeader');
    var progress = document.getElementById('progress');
    var toTop = document.getElementById('toTop');

    function onScroll() {
        var y = window.scrollY || document.documentElement.scrollTop || 0;
        var h = document.documentElement.scrollHeight - window.innerHeight;
        if (progress) {
            progress.style.width = (h > 0 ? Math.min(100, (y / h) * 100) : 0) + '%';
        }
        if (header) header.classList.toggle('scrolled', y > 12);
        if (toTop) toTop.classList.toggle('show', y > 560);
    }

    var ticking = false;
    window.addEventListener('scroll', function () {
        if (!ticking) {
            ticking = true;
            window.requestAnimationFrame(function () {
                onScroll();
                ticking = false;
            });
        }
    }, { passive: true });
    onScroll();

    if (toTop) {
        toTop.addEventListener('click', function () {
            window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
        });
    }

    /* ---------- 2. 移动端菜单 ---------- */
    var navToggle = document.getElementById('navToggle');
    var nav = document.getElementById('siteNav');

    function closeNav() {
        if (!nav || !navToggle) return;
        nav.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
        navToggle.setAttribute('aria-label', '打开导航');
    }

    if (navToggle && nav) {
        navToggle.addEventListener('click', function (e) {
            e.stopPropagation();
            var open = nav.classList.toggle('open');
            navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
            navToggle.setAttribute('aria-label', open ? '关闭导航' : '打开导航');
        });

        nav.addEventListener('click', function (e) {
            if (e.target.tagName === 'A') closeNav();
        });

        document.addEventListener('click', function (e) {
            if (nav.classList.contains('open') && !nav.contains(e.target) && e.target !== navToggle) {
                closeNav();
            }
        });

        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape') closeNav();
        });
    }

    /* ---------- 3. 滚动进入动画（IntersectionObserver） ---------- */
    var reveals = document.querySelectorAll('.reveal');

    if (reduceMotion || !('IntersectionObserver' in window)) {
        Array.prototype.forEach.call(reveals, function (el) { el.classList.add('in'); });
    } else {
        var revealObserver = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add('in');
                    revealObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });

        Array.prototype.forEach.call(reveals, function (el) { revealObserver.observe(el); });
    }

    /* ---------- 4. 数字增长动画 ---------- */
    var counters = document.querySelectorAll('[data-count]');

    function runCounter(el) {
        var target = parseFloat(el.getAttribute('data-count')) || 0;
        var decimals = parseInt(el.getAttribute('data-decimals') || '0', 10);
        var duration = 1500;
        var start = null;

        function step(now) {
            if (start === null) start = now;
            var p = Math.min((now - start) / duration, 1);
            var eased = 1 - Math.pow(1 - p, 3);          /* easeOutCubic */
            el.textContent = (target * eased).toFixed(decimals);
            if (p < 1) {
                window.requestAnimationFrame(step);
            } else {
                el.textContent = target.toFixed(decimals);
            }
        }
        window.requestAnimationFrame(step);
    }

    if (counters.length) {
        if (reduceMotion || !('IntersectionObserver' in window)) {
            Array.prototype.forEach.call(counters, function (el) {
                el.textContent = parseFloat(el.getAttribute('data-count')).toFixed(parseInt(el.getAttribute('data-decimals') || '0', 10));
            });
        } else {
            var counterObserver = new IntersectionObserver(function (entries) {
                entries.forEach(function (entry) {
                    if (entry.isIntersecting) {
                        runCounter(entry.target);
                        counterObserver.unobserve(entry.target);
                    }
                });
            }, { threshold: 0.5 });
            Array.prototype.forEach.call(counters, function (el) { counterObserver.observe(el); });
        }
    }

    /* ---------- 5. 页脚年份（自动） ---------- */
    var yearEl = document.getElementById('year');
    if (yearEl) yearEl.textContent = new Date().getFullYear();
})();
