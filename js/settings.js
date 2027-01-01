// ==========================================================================
// පද රූපසිද්ධි සංහිතා - සැකසුම් (js/settings.js)
// Header දකුණු පස ඇති ⚙ බොත්තමෙන් විවෘත වන පැනලය:
//   • අකුරු ප්‍රමාණය  • පෙනුම (ස්වයංක්‍රීය / දිවා / රාත්‍රී)
//   • සැකසුම් යළි පිහිටුවීම  • යෙදුම යාවත්කාලීන කිරීම
// සැකසුම් localStorage හි ගබඩා වේ (නොමැති වුවද යෙදුම නිසි ලෙස ක්‍රියා කරයි).
// ==========================================================================

const RS_SETTINGS_KEY = 'rupasiddhi-settings';
const RS_APP_VERSION = 'v15.4.0';
const RS_FONT_MIN = 50;
const RS_FONT_MAX = 150;
const RS_FONT_STEP = 10;
// දුරකථන (mobile) උපාංගද? — අකුරු ප්‍රමාණයේ පෙරනිමිය දුරකථනයේදී පමණක් 80% වේ
const RS_IS_MOBILE = (function () {
    try {
        if (/Android.+Mobile|iPhone|iPod|Windows Phone/i.test(navigator.userAgent)) return true;
        return !!(window.matchMedia && window.matchMedia('(max-width: 640px)').matches);
    } catch (e) { return false; }
})();
const RS_DEFAULT_FONT = RS_IS_MOBILE ? 80 : 100;
const RS_DEFAULTS = { fontScale: RS_DEFAULT_FONT, fontChosen: false, appearance: 'light' };

function rsLoadSettings() {
    try {
        const raw = localStorage.getItem(RS_SETTINGS_KEY);
        if (raw) {
            const saved = JSON.parse(raw);
            // පරිශීලකයා අකුරු ප්‍රමාණය තමන් වෙනස් කර නොමැති නම් (පැරණි සැකසුම් ඇතුළුව) උපාංගයේ පෙරනිමිය භාවිත කිරීම
            if (!saved.fontChosen) delete saved.fontScale;
            return Object.assign({}, RS_DEFAULTS, saved);
        }
    } catch (e) { /* storage නොමැත */ }
    return Object.assign({}, RS_DEFAULTS);
}

function rsSaveSettings(s) {
    try { localStorage.setItem(RS_SETTINGS_KEY, JSON.stringify(s)); } catch (e) { /* නොසලකන්න */ }
}

const rsDarkQuery = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

function rsApplySettings(s) {
    const root = document.documentElement;
    root.style.fontSize = s.fontScale === 100 ? '' : (s.fontScale + '%');
    const night = s.appearance === 'dark' || (s.appearance === 'auto' && rsDarkQuery && rsDarkQuery.matches);
    root.classList.toggle('night-mode', !!night);
}

// පිටුව ඇඳීමට පෙර ම යෙදීම (සුදු "flash" එකක් නොවීමට)
let rsSettings = rsLoadSettings();
rsApplySettings(rsSettings);

function rsSyncPanel() {
    const out = document.getElementById('settingsFontValue');
    if (out) out.textContent = rsSettings.fontScale + '%';
    const dec = document.getElementById('settingsFontDec');
    const inc = document.getElementById('settingsFontInc');
    if (dec) dec.disabled = rsSettings.fontScale <= RS_FONT_MIN;
    if (inc) inc.disabled = rsSettings.fontScale >= RS_FONT_MAX;
    document.querySelectorAll('#settingsAppearance button').forEach(b => {
        b.setAttribute('aria-pressed', String(b.dataset.value === rsSettings.appearance));
    });
}

function rsUpdate(patch) {
    rsSettings = Object.assign({}, rsSettings, patch);
    rsSaveSettings(rsSettings);
    rsApplySettings(rsSettings);
    rsSyncPanel();
}

async function rsRefreshApp() {
    try {
        if ('serviceWorker' in navigator) {
            const regs = await navigator.serviceWorker.getRegistrations();
            await Promise.all(regs.map(r => r.update().catch(() => {})));
        }
        if (window.caches) {
            const keys = await caches.keys();
            await Promise.all(keys.filter(k => !k.includes('fonts')).map(k => caches.delete(k)));
        }
    } catch (e) { /* නොසලකන්න */ }
    location.reload();
}

document.addEventListener('DOMContentLoaded', () => {
    const btn = document.getElementById('btnSettings');
    const panel = document.getElementById('settingsPanel');
    if (!btn || !panel) return;

    const open = (state) => {
        panel.classList.toggle('open', state);
        btn.setAttribute('aria-expanded', String(state));
    };

    btn.addEventListener('click', (e) => {
        e.stopPropagation();
        open(!panel.classList.contains('open'));
    });
    panel.addEventListener('click', (e) => {
        e.stopPropagation();
        // click එක document වෙත නොයන නිසා භාෂා බොත්තම් (js/i18n.js) මෙහිදී ක්‍රියාත්මක කළ යුතුයි
        const l = e.target.closest('[data-setlang]');
        if (l && window.I18n) I18n.set(l.dataset.setlang);
    });
    document.addEventListener('click', () => open(false));
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && panel.classList.contains('open')) { open(false); btn.focus(); }
    });
    document.getElementById('settingsClose').addEventListener('click', () => open(false));

    document.getElementById('settingsFontDec').addEventListener('click', () =>
        rsUpdate({ fontScale: Math.max(RS_FONT_MIN, rsSettings.fontScale - RS_FONT_STEP), fontChosen: true }));
    document.getElementById('settingsFontInc').addEventListener('click', () =>
        rsUpdate({ fontScale: Math.min(RS_FONT_MAX, rsSettings.fontScale + RS_FONT_STEP), fontChosen: true }));

    document.querySelectorAll('#settingsAppearance button').forEach(b =>
        b.addEventListener('click', () => rsUpdate({ appearance: b.dataset.value })));

    document.getElementById('settingsReset').addEventListener('click', () => rsUpdate(Object.assign({}, RS_DEFAULTS)));
    document.getElementById('settingsRefresh').addEventListener('click', rsRefreshApp);

    // AI සම්බන්ධතා ලිපිනය පිටපත් කිරීම
    const aiUrl = document.getElementById('settingsAiUrl'), aiCopy = document.getElementById('settingsAiCopy');
    if (aiUrl && aiCopy) {
        aiUrl.addEventListener('focus', () => aiUrl.select());
        // ChatGPT: පෝරමය පුරවන link එකක් නැති නිසා, ලිපිනය පිටපත් කර Plugins පිටුව විවෘත කරයි
        const gpt = document.getElementById('settingsAiGpt'), gptMsg = document.getElementById('settingsAiGptMsg');
        if (gpt) gpt.addEventListener('click', () => {
            let ok = false;
            aiUrl.select(); try { ok = document.execCommand('copy'); } catch (e) { /* නොසලකන්න */ }
            const show = v => { if (gptMsg) gptMsg.textContent = v ? '✓ ලිපිනය පිටපත් විය. ChatGPT හි Server URL තැනට අලවන්න.' : 'පහත ලිපිනය අතින් පිටපත් කරන්න.'; };
            show(ok);
            if (!ok && navigator.clipboard) navigator.clipboard.writeText(aiUrl.value).then(() => show(true), () => {});
        });
        aiCopy.addEventListener('click', async () => {
            let ok = false;
            try { await navigator.clipboard.writeText(aiUrl.value); ok = true; }
            catch (e) { aiUrl.focus(); aiUrl.select(); try { ok = document.execCommand('copy'); } catch (e2) { /* නොසලකන්න */ } }
            aiCopy.textContent = ok ? '✓ පිටපත් විය' : 'ලිපිනය තෝරා පිටපත් කරන්න';
            setTimeout(() => { aiCopy.textContent = 'පිටපත් කරන්න'; }, 2500);
        });
    }

    // Antigravity: උපදෙස පිටපත් කරයි; පිටපත් කළ නොහැකි නම් අතින් ගැනීමට පෙන්වයි
    const anti = document.getElementById('settingsAiAnti'), antiMsg = document.getElementById('settingsAiAntiMsg'), antiText = document.getElementById('settingsAiAntiText');
    if (anti && antiMsg && antiText && window.RSConnect) {
        const HINT = 'බොත්තම එබූ විට Antigravity සඳහා උපදෙස පිටපත් වේ.';
        anti.addEventListener('click', async () => {
            const text = RSConnect.prompt(window.I18n && I18n.en ? 'en' : 'si'), ok = await RSConnect.copy(text);
            antiMsg.textContent = ok ? '✓ උපදෙස පිටපත් විය. දැන් එය Antigravity chat එකට අලවා (paste) යවන්න.' : 'ස්වයංක්‍රීයව පිටපත් කළ නොහැකි විය. පහත උපදෙස තෝරා පිටපත් කරන්න.';
            antiText.hidden = ok; antiText.value = text;
            if (!ok) { antiText.focus(); antiText.select(); }
        });
        // භාෂාව මාරු කළ විට පැරණි භාෂාවේ උපදෙස ඉවත් කිරීම
        document.addEventListener('rslang', () => { antiMsg.textContent = HINT; antiText.hidden = true; antiText.value = ''; });
    }

    // ප්‍රශ්න ඇසීමේ කොටස (js/ai-ask.js) විවෘත කිරීම
    const aiQ = document.getElementById('settingsAiQ');
    if (aiQ) aiQ.addEventListener('click', () => { if (!window.RSAsk) return; open(false); RSAsk.show(); });

    // ChatGPT: පරිවර්තනය ඉල්ලන පණිවිඩය
    const ask = document.getElementById('settingsAiAsk'), askMsg = document.getElementById('settingsAiAskMsg'), askText = document.getElementById('settingsAiAskText');
    if (ask && askMsg && askText && window.RSConnect) {
        ask.addEventListener('click', async () => {
            const text = RSConnect.ask(window.I18n && I18n.en ? 'en' : 'si'), ok = await RSConnect.copy(text);
            askMsg.textContent = ok ? '✓ පණිවිඩය පිටපත් විය. ChatGPT හි @Rupasiddhi තෝරා අලවන්න.' : 'ස්වයංක්‍රීයව පිටපත් කළ නොහැකි විය. පහත පණිවිඩය තෝරා පිටපත් කරන්න.';
            askText.hidden = ok; askText.value = text;
            if (!ok) { askText.focus(); askText.select(); }
        });
        document.addEventListener('rslang', () => { askMsg.textContent = ''; askText.hidden = true; askText.value = ''; });
    }

    const ver = document.getElementById('settingsVersion');
    if (ver) ver.textContent = 'රූපසිද්ධි සංහිතා ' + RS_APP_VERSION;

    // අදහස් / යෝජනා - ඊමේල් යෙදුම විවෘත කරයි (ලිපිනය මෙතැනින් වෙනස් කරන්න)
    const RS_FEEDBACK_EMAIL = 'buddhisteducationallibrary@gmail.com';
    const fb = document.getElementById('settingsFeedback');
    if (fb) {
        const subject = 'රූපසිද්ධි සංහිතා - අදහස් / යෝජනා (' + RS_APP_VERSION + ')';
        const body = 'ඔබේ අදහස / යෝජනාව මෙතැන ලියන්න:\n\n\n';
        fb.href = 'mailto:' + RS_FEEDBACK_EMAIL + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    }

    if (rsDarkQuery && rsDarkQuery.addEventListener) {
        rsDarkQuery.addEventListener('change', () => rsApplySettings(rsSettings));
    }

    rsSyncPanel();
});
