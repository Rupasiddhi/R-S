/* AI සම්බන්ධතාව: MCP ලිපිනය හා Antigravity වෙත paste කරන උපදෙස (සැකසුම් පැනලය හා connect.html දෙකටම පොදුයි).
   මේ ඇප් එක Antigravity හෝ Google ගිණුමකට පිවිසෙන්නේ නැත; පෙළක් පිටපත් කරනවා පමණයි.
   ගොනුව හා ආකෘතිය: https://antigravity.google/docs/mcp (2026-12-30 දින පරීක්ෂා කළේය) */
window.RSConnect = (function () {
    'use strict';
    const URL = 'https://rupasiddhi.vercel.app/api/mcp', FILE = '~/.gemini/config/mcp_config.json';
    const JSON_TEXT = JSON.stringify({ mcpServers: { rupasiddhi: { serverUrl: URL } } }, null, 2);
    const PROMPT = {
        si: `රූපසිද්ධි MCP සේවාදායකය ඔබේ (Antigravity) MCP සැකසුම්වලට එක් කරන්න. එය පාළි ව්‍යාකරණ සඳහා වූ, කියවීමට පමණක් වූ සේවාදායකයකි. ගිණුමක්, API යතුරක් හෝ sign-in අවශ්‍ය නැත.

1. මගේ home ෆෝල්ඩරයේ ඇති ${FILE} ගොනුව විවෘත කරන්න. එය නැත්නම් සාදන්න.
2. "mcpServers" තුළට මේ "rupasiddhi" කොටස එක් කරන්න:

${JSON_TEXT}

3. ගොනුවේ දැනටමත් ඇති අනෙක් සේවාදායක හා සැකසුම් කිසිවක් වෙනස් කරන්න හෝ මකන්න එපා. rupasiddhi.vercel.app ලිපිනයක් දැනටමත් ඇත්නම්, දෙවැන්නක් එක් නොකර එහි serverUrl පමණක් ඉහත ලිපිනයට හරවන්න.
4. ගොනුවේ JSON දැනටමත් වැරදි නම්, එය උඩින් ලියන්න එපා; මට කියන්න.
5. අවසානයේ ගොනුව නිවැරදි JSON දැයි පරීක්ෂා කර, "rupasiddhi" කොටස පමණක් මට පෙන්වන්න. වෙන කිසිවක් වෙනස් කරන්න එපා.
6. ඉන්පසු Antigravity වසා නැවත විවෘත කර, අලුත් සංවාදයක “රූපසිද්ධියෙන් පුරිසෙන පදයේ සාධනය පෙන්වන්න” යැයි අසන ලෙස මට මතක් කරන්න.

සිංහලෙන් පිළිතුරු දෙන්න.`,
        en: `Please add the Rupasiddhi MCP server to your own (Antigravity) MCP settings. It is a read-only server for Pāḷi grammar. It needs no account, API key or sign-in.

1. Open the file ${FILE} in my home folder. If it does not exist, create it.
2. Inside "mcpServers", add this "rupasiddhi" entry:

${JSON_TEXT}

3. Do not change or remove any other server or setting already in the file. If a rupasiddhi.vercel.app address is already there, do not add a second one; only change its serverUrl to the address above.
4. If the file is already invalid JSON, do not overwrite it; tell me instead.
5. At the end, check that the file is valid JSON and show me only the "rupasiddhi" entry. Change nothing else.
6. Then remind me to quit Antigravity, open it again, and ask in a new conversation: “Using Rupasiddhi, show the derivation of the word purisena.”

Answer in English.`
    };
    /* ChatGPT මෙවලම කැඳවුවත් අන්වය නීති මඟහරින තැන් (2027-01-01 පිළිතුරු දෙකකින්): පිළිතුර ලිවීමට පෙර පරීක්ෂා කළ යුතු දේ.
       සබැඳියට ගැළපෙන සේ කෙටි ඉංග්‍රීසියෙන්; නිදසුන් රෝම අකුරින් */
    const CHECK = 'Before you answer, check: 1. The gloss follows the anvaya order, not the word order of the text. 2. “na” is joined to its verb (na samanupassāmi). 3. Relative clauses are paired and come first (yathā … evaṃ, yaṃ … taṃ). 4. An adjective or pronoun is joined to its noun (idaṃ itthirūpaṃ). 5. Each word has one meaning, the one that fits here. 6. The translation covers every sentence, with the meanings of the gloss. 7. In a commentary, quote in Pāḷi the word explained and the words it is derived from, each with its meaning (“bālā”: balanti, they breathe).';
    // ChatGPT: @Rupasiddhi තෝරා පරිවර්තනයක් ඉල්ලන පණිවිඩය. මෙවලම නොකැඳවා මතකයෙන් පිළිතුරු දීම වැළැක්වීමට එය නමින්ම ඉල්ලයි
    const ASK = {
        si: `Rupasiddhi හි rs_translate මෙවලම කැඳවා (want: both), පහත පාළි පාඨය වෙනස් නොකර සම්පූර්ණයෙන් එයට දෙන්න. මෙවලම දෙන ක්‍රමයට හා හැඩයටම සිංහලෙන් පිළිතුරු දෙන්න. එහි අටුවා-ටීකා විවරණ අනුව අර්ථ තෝරන්න. මෙවලම කැඳවිය නොහැකි නම්, පරිවර්තනය නොකර ඒ බව කියන්න.

${CHECK}

පාළි පාඨය:
`,
        en: `Call the Rupasiddhi rs_translate tool (want: both) and give it the Pāḷi text below, complete and unchanged. Answer by the method and in the format it returns, but write the meanings and the translation in English. Choose the meanings by the commentary passages it returns. If you cannot call the tool, do not translate; tell me so.

${CHECK}

Pāḷi text:
`
    };
    /* ප්‍රශ්න ඇසීම (js/ai-ask.js, connect.html): මූලාශ්‍ර කියවා, සූත්‍ර අංකය හා පොත සමඟ පිළිතුරු දෙන ලෙස. සබැඳියට ගැළපෙන සේ කෙටි ඉංග්‍රීසියෙන් */
    const question = (who, lang) => `${who === 'gpt' ? '@Rupasiddhi ' : ''}Answer the question below with the Rupasiddhi tools (search, fetch, rs_sutta, rs_sadhana, rs_dhatu, rs_nirutti, rs_library, rs_book). Read the sources first; do not answer from memory. For each point give the sutta number (${lang === 'en' ? 'Rū.' : 'රූ.'}) or the book. If the sources do not answer it, say so. If you cannot call the tools, say so and do not answer. Answer in ${lang === 'en' ? 'English' : 'Sinhala'}.\n\n`;
    // clipboard API එක නැති හෝ අවහිර තැන්වල පැරණි ක්‍රමය; සාර්ථක නම් true
    async function copy(text) {
        try { await navigator.clipboard.writeText(text); return true; } catch (e) { /* පැරණි ක්‍රමයට */ }
        const t = document.createElement('textarea'), back = document.activeElement; let ok = false;
        t.value = text; t.setAttribute('readonly', ''); t.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
        document.body.appendChild(t); t.select();
        try { ok = document.execCommand('copy'); } catch (e) { /* අතින් පිටපත් කළ යුතුයි */ }
        t.remove(); if (back && back.focus) back.focus({ preventScroll: true });
        return ok;
    }
    return { url: URL, json: JSON_TEXT, prompt: lang => PROMPT[lang === 'en' ? 'en' : 'si'], check: CHECK, question, ask: lang => ASK[lang === 'en' ? 'en' : 'si'], copy };
})();
