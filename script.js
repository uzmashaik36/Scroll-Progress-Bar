
// Utility: get document scroll metrics safely
function getScrollMetrics() {
    const { documentElement, body } = document;
    const scrollTop = documentElement.scrollTop || body.scrollTop;
    const scrollHeight = Math.max(
        body.scrollHeight, documentElement.scrollHeight,
        body.offsetHeight, documentElement.offsetHeight,
        body.clientHeight, documentElement.clientHeight
    );
    const clientHeight = documentElement.clientHeight;
    const maxScrollable = Math.max(1, scrollHeight - clientHeight);
    return { scrollTop, scrollHeight, clientHeight, maxScrollable };
}

const bar = document.getElementById('progressBar');
const fill = document.getElementById('progressFill');
const knob = document.getElementById('progressKnob');
const text = document.getElementById('progressText');
const toTop = document.getElementById('toTop');

let ticking = false;

function updateProgress() {
    const { scrollTop, maxScrollable } = getScrollMetrics();
    const pct = Math.min(100, Math.max(0, (scrollTop / maxScrollable) * 100));
    fill.style.width = pct + '%';
    knob.style.left = pct + '%';
    bar.setAttribute('aria-valuenow', pct.toFixed(0));
    text.textContent = Math.round(pct) + '%';
    // Show/hide back-to-top
    toTop.classList.toggle('show', pct > 20);
    ticking = false;
}

function requestTick() {
    if (!ticking) {
        window.requestAnimationFrame(updateProgress);
        ticking = true;
    }
}

// Scroll & Resize handlers
window.addEventListener('scroll', requestTick, { passive: true });
window.addEventListener('resize', requestTick);
window.addEventListener('load', requestTick);

// Click/drag to seek behavior
function seekFromEvent(clientX) {
    const rect = bar.getBoundingClientRect();
    const x = Math.min(Math.max(clientX - rect.left, 0), rect.width);
    const ratio = x / rect.width;
    const { maxScrollable } = getScrollMetrics();
    const target = ratio * maxScrollable;
    window.scrollTo({ top: target, behavior: 'smooth' });
}

bar.addEventListener('mousedown', (e) => { seekFromEvent(e.clientX); });
bar.addEventListener('touchstart', (e) => { if (e.touches[0]) seekFromEvent(e.touches[0].clientX); }, { passive: true });

// Keyboard accessibility: left/right to nudge, home/end to jump
bar.addEventListener('keydown', (e) => {
    const { scrollTop, maxScrollable } = getScrollMetrics();
    const step = 0.05 * maxScrollable; // 5%
    if (['ArrowLeft', 'ArrowRight', 'Home', 'End', 'PageUp', 'PageDown'].includes(e.key)) {
        e.preventDefault();
    }
    if (e.key === 'ArrowRight') window.scrollTo({ top: scrollTop + step, behavior: 'smooth' });
    if (e.key === 'ArrowLeft') window.scrollTo({ top: scrollTop - step, behavior: 'smooth' });
    if (e.key === 'PageDown') window.scrollTo({ top: scrollTop + maxScrollable * 0.2, behavior: 'smooth' });
    if (e.key === 'PageUp') window.scrollTo({ top: scrollTop - maxScrollable * 0.2, behavior: 'smooth' });
    if (e.key === 'Home') window.scrollTo({ top: 0, behavior: 'smooth' });
    if (e.key === 'End') window.scrollTo({ top: maxScrollable, behavior: 'smooth' });
});

// Back to top button
toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

// Initialize immediately in case user starts mid-page (e.g., hash links)
updateProgress();
