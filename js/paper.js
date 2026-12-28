/* පසුබිම් වර්ණය තේරීම (css/apple.css හි html[data-paper]) */
(function () {
    'use strict';
    const KEY = 'rsPaper', root = document.documentElement;
    const LIST = [['', 'සුදු', '#FFFFFF'], ['cream', 'ක්‍රීම්', '#FCF7EA'], ['sepia', 'පුස්කොළ', '#F0E2C8'], ['green', 'ළා කොළ', '#DFEFDD'], ['blue', 'ළා නිල්', '#DDE9F5'], ['rose', 'ළා රෝස', '#F6E3E2'], ['gray', 'අළු', '#DEDEE3']];
    let cur = '';
    try { cur = localStorage.getItem(KEY) || ''; } catch (e) {}
    function apply(v) {
        cur = LIST.some(x => x[0] === v) ? v : '';
        if (cur) root.setAttribute('data-paper', cur); else root.removeAttribute('data-paper');
        document.querySelectorAll('#settingsPaper button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.paper === cur)));
        const m = document.querySelector('meta[name="theme-color"]');
        if (m && document.body && !root.classList.contains('night-mode')) m.setAttribute('content', getComputedStyle(document.body).getPropertyValue('--theme-light').trim() || '#F2F2F7');
    }
    function pick(v) { apply(v); try { if (cur) localStorage.setItem(KEY, cur); else localStorage.removeItem(KEY); } catch (e) {} }
    apply(cur);                                                     // පිටුව ඇඳීමට පෙර
    document.addEventListener('DOMContentLoaded', () => {
        const seg = document.getElementById('settingsAppearance'), at = seg && seg.closest('.settings-row'); if (!at) return;
        const row = document.createElement('div'); row.className = 'settings-row';
        row.innerHTML = `<span class="settings-label">පසුබිම් වර්ණය</span><div class="paper-row" id="settingsPaper" role="group" aria-label="පසුබිම් වර්ණය">${LIST.map(([k, n, c]) => `<button type="button" data-paper="${k}"><i style="background:${c}"></i>${n}</button>`).join('')}</div><span class="settings-hint">දිවා පෙනුමට පමණක් අදාළයි</span>`;
        at.after(row);
        row.addEventListener('click', e => { const b = e.target.closest('button'); if (b) pick(b.dataset.paper); });
        const r = document.getElementById('settingsReset'); if (r) r.addEventListener('click', () => pick(''));
        apply(cur);
    });
})();
