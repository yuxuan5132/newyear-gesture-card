/**
 * 界面：加载遮罩、上传按钮、祝福语轮换、放烟花、首次引导、保存图片、快捷键、状态条。
 */
import { STATE } from './config.js';
import { handleImageUpload } from './photos.js';
import { saveImage } from './capture.js';
import { burstFireworks } from './fireworks.js';
import { isDemoMode } from './demo.js';

const SEEN_KEY = 'newyear-tree:onboarded';

const BLESSINGS = [
    '这一年辛苦了。新的一年，睡得踏实，吃得香，想见的人都能见上，手头的事一件件顺下来。',
    '不祝你事事圆满，那太累了。愿你出错的时候有人兜着，想偷懒的时候心安理得，逢年过节总有一桌热饭等着你。',
    '旧账翻篇，新的一年轻装上阵。想做的事开个头，该放下的别再攥着。',
    '今年也陪你跨到这儿了。往后日子不用多漂亮，顺手、暖和、有人惦记就够了。',
];

let statusEl = null;
let debugEl = null;
let onboardingEl = null;
let wishIndex = 0;

export function initUI() {
    statusEl = document.getElementById('status-info');
    debugEl = document.getElementById('debug-info');
    onboardingEl = document.getElementById('onboarding');

    document.getElementById('file-input').addEventListener('change', handleImageUpload);
    document.getElementById('folder-input').addEventListener('change', handleImageUpload);
    document.getElementById('save-btn').addEventListener('click', onSave);
    document.getElementById('help-btn').addEventListener('click', () => toggleOnboarding(true));
    document.getElementById('onboarding-close').addEventListener('click', () => toggleOnboarding(false));
    document.getElementById('wish-btn').addEventListener('click', onNextWish);
    document.getElementById('firework-btn').addEventListener('click', onFirework);

    window.addEventListener('keydown', onKeyDown);

    if (!isDemoMode() && !hasSeenOnboarding()) toggleOnboarding(true);
}

function onNextWish() {
    wishIndex = (wishIndex + 1) % BLESSINGS.length;
    const el = document.getElementById('wish-text');
    if (!el) return;
    el.style.opacity = '0';
    setTimeout(() => {
        el.textContent = BLESSINGS[wishIndex];
        el.style.opacity = '1';
    }, 180);
}

function onFirework() {
    STATE.mode = 'SCATTER';
    STATE.focusTarget = null;
    burstFireworks(4);
}

/* ---------- 首次引导 ---------- */

function hasSeenOnboarding() {
    try {
        return localStorage.getItem(SEEN_KEY) === '1';
    } catch {
        return false;
    }
}

function toggleOnboarding(show) {
    if (!onboardingEl) return;
    onboardingEl.hidden = !show;

    if (show) return;
    try {
        localStorage.setItem(SEEN_KEY, '1');
    } catch {
        // 存不下就算了，下次再弹一遍也无伤大雅
    }
}

/* ---------- 保存图片 ---------- */

async function onSave(e) {
    const btn = e.currentTarget;
    const label = btn.textContent;
    btn.disabled = true;
    btn.textContent = '保存中…';

    try {
        const ok = await saveImage();
        btn.textContent = ok ? '已存好' : '保存失败';
    } catch (err) {
        console.error('[newyear] 保存图片失败', err);
        btn.textContent = '保存失败';
    }

    setTimeout(() => {
        btn.textContent = label;
        btn.disabled = false;
    }, 1600);
}

/* ---------- 快捷键 ---------- */

function onKeyDown(e) {
    if (e.target instanceof HTMLInputElement) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (isDemoMode()) return;

    if (e.key === 'Escape') {
        toggleOnboarding(false);
        return;
    }

    switch (e.key.toLowerCase()) {
        case 'h':
            document.body.classList.toggle('ui-hidden-all');
            break;
        case 'd':
            document.body.classList.toggle('debug-visible');
            break;
        case 't':
            STATE.mode = 'TREE';
            STATE.focusTarget = null;
            break;
        case 's':
            STATE.mode = 'SCATTER';
            STATE.focusTarget = null;
            break;
        case 'w':
            onNextWish();
            break;
    }
}

/* ---------- 状态显示 ---------- */

export function setStatus(text) {
    if (statusEl) statusEl.textContent = text;
}

export function setDebug(text) {
    if (debugEl) debugEl.textContent = text;
}

export function hideLoader() {
    const loader = document.getElementById('loader');
    if (!loader) return;
    loader.style.opacity = '0';
    setTimeout(() => loader.remove(), 800);
}
