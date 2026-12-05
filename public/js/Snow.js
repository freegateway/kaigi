'use strict';
// Seasonal snowfall, based on https://codepen.io/tutsplus/pen/BaVqjvg
(() => {
    const container = document.getElementById('snow-container');
    if (!container) return;
    const motion = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    const month = new Date().getMonth();
    if ((month !== 0 && month !== 11) || motion?.matches) {
        container.remove();
        return;
    }
    const flakes = ['\u2744', '\u2745', '\u2746'];
    let removed = false,
        timer;
    function removeSnow() {
        if (removed) return;
        removed = true;
        clearTimeout(timer);
        window.removeEventListener('click', removeSnow);
        window.removeEventListener('load', start);
        motion?.removeEventListener?.('change', motionChanged);
        container.style.opacity = '0';
        setTimeout(() => container.remove(), 500);
    }
    function motionChanged(event) {
        if (event.matches) removeSnow();
    }
    function start() {
        if (removed) return;
        const fragment = document.createDocumentFragment();
        for (let i = 0; i < 30; i++) {
            const flake = document.createElement('div');
            flake.className = 'snow';
            flake.textContent = flakes[Math.floor(Math.random() * flakes.length)];
            flake.style.cssText = `top: -${Math.floor(Math.random() * 100)}%; left: ${Math.floor(Math.random() * 100)}%; font-size: ${25 + Math.floor(Math.random() * 25)}px; animation-duration: ${10 + Math.floor(Math.random() * 10)}s;`;
            fragment.append(flake);
        }
        container.append(fragment);
        timer = setTimeout(removeSnow, 60000);
    }
    window.addEventListener('click', removeSnow, { once: true });
    motion?.addEventListener?.('change', motionChanged);
    if (document.readyState === 'complete') start();
    else window.addEventListener('load', start, { once: true });
})();
