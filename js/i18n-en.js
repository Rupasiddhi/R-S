/* ඉංග්‍රීසි දර්ශනයේ පෙළ (js/i18n.js). මේ පරිවර්තන මේ ඇප් එකට AI මගින් සකස් කළ ඒවාය; මූලාශ්‍රයකින් උපුටාගත් ඒවා නොවේ.
   පේළියක්: සිංහල ⇒ English. වරහන් තුළ පාළි පාරිභාෂික පදය තැබේ. තනි පද වාක්‍ය තුළද ගැළපේ; පාළි පද ස්වයංක්‍රීයව රෝමානු වේ. */
window.RS_EN = { exact: {}, tpl: [], zip: [] };
RS_EN.add = t => t.split('\n').forEach(l => { const i = l.indexOf('⇒'); if (i > 0) RS_EN.exact[l.slice(0, i).trim()] = l.slice(i + 1).trim(); });

/* ---------- ශීර්ෂය, වම් තීරුව, සැකසුම් ---------- */
RS_EN.add(`
රූපසිද්ධි සංහිතා ⇒ Rūpasiddhi Saṃhitā
ඇප් එකේ අලුත් ලිපිනය: ⇒ The app has a new address:
— අලුත් වෙනස්කම් මුලින්ම ලැබෙන්නේ එහිය. ස්ථාපනය කර ඇත්නම් එතැනින් නැවත ස්ථාපනය කරන්න. ⇒ — new changes appear there first. If you have installed the app, please install it again from there.
පසුව ⇒ Later
හරි ⇒ OK
යෙදුම ස්ථාපනය කරන්න ⇒ Install the app
මෙනුව සඟවන්න/පෙන්වන්න ⇒ Hide / show the menu
සූත්‍රයක්, පදයක්, සාධනයක් හෝ විස්තරයක් සොයන්න... ⇒ Search for a sutta, word, derivation or note…
සෙවුම් ප්‍රතිඵල ⇒ Search results
සැකසුම් ⇒ Settings
වසන්න ⇒ Close
භාෂාව / Language ⇒ Language / භාෂාව
අකුරු ප්‍රමාණය ⇒ Text size
අකුරු කුඩා කරන්න ⇒ Make the text smaller
අකුරු විශාල කරන්න ⇒ Make the text larger
අ− ⇒ A−
අ+ ⇒ A+
පෙනුම ⇒ Appearance
☀ දිවා ⇒ ☀ Light
☾ රාත්‍රී ⇒ ☾ Dark
⚙ ස්වයංක්‍රීය ⇒ ⚙ Auto
ස්වයංක්‍රීය: දුරකථනයේ / පරිගණකයේ සැකසුම අනුව ⇒ Auto: follows your phone or computer setting
පසුබිම් වර්ණය ⇒ Background colour
සුදු ⇒ White
ක්‍රීම් ⇒ Cream
පුස්කොළ ⇒ Palm leaf
ළා කොළ ⇒ Light green
ළා නිල් ⇒ Light blue
ළා රෝස ⇒ Light pink
අළු ⇒ Grey
දිවා පෙනුමට පමණක් අදාළයි ⇒ Applies to the light appearance only
අදහස් / යෝජනා එවන්න ⇒ Send comments or suggestions
🤖 AI සමඟ සම්බන්ධ කරන්න ⇒ 🤖 Connect with an AI
Claude වැනි AI එකකට රූපසිද්ධියේ සූත්‍ර, සන්නය හා පද සාධනය කෙළින්ම කියවා පිළිතුරු දීමට ඉඩ දෙන්න. නොමිලේ. ⇒ Let an AI such as Claude read the Rūpasiddhi suttas, the sannaya and the word derivations directly when it answers you. Free of charge.
Claude වෙත සම්බන්ධ කරන්න ↗ ⇒ Connect to Claude ↗
ඔබේ Claude ගිණුමට පිවිසෙන්න. ⇒ Sign in to your Claude account.
විවෘත වන කවුළුවේ ⇒ In the window that opens, press
, ඉන්පසු ⇒ , then
ඔබන්න. (පරීක්ෂා නොකළ connector බවට එන දැනුම්දීම සාමාන්‍ය දෙයකි.) ⇒ . (A notice saying the connector has not been reviewed is normal.)
අලුත් chat එකක අසන්න: “රූපසිද්ධියෙන් පුරිසෙන පදයේ සාධනය පෙන්වන්න” ⇒ In a new chat, ask: “Show the derivation of the word purisena from Rūpasiddhi”
නොමිලේ Claude ගිණුමකට එක් කළ හැක්කේ custom connector එකක් පමණි. ⇒ A free Claude account can add only one custom connector.
ChatGPT වෙත සම්බන්ධ කරන්න ↗ ⇒ Connect to ChatGPT ↗
බොත්තම එබූ විට ලිපිනය ස්වයංක්‍රීයව පිටපත් වේ. ⇒ The address is copied automatically when you press the button.
වෙබ් අඩවියට ⇒ website
පිවිසෙන්න (ඇප් එකෙන් නොහැක). ⇒ — open it in a browser (this cannot be done in the ChatGPT app).
Plugins පිටුවේ ⇒ On the Plugins page:
නම: ⇒ Name:
තැනට ලිපිනය අලවන්න (paste). ⇒ — paste the address there.
තෝරා, ⇒ — choose it, then tick
සලකුණු කර, ⇒ and press
ඔබන්න. ⇒ .
එය ⇒ Press
කර, අලුත් chat එකක ⇒ , then in a new chat choose
තෝරා අසන්න. ⇒ and ask your question.
මේ සඳහා සාමාන්‍යයෙන් ගෙවන ChatGPT ගිණුමක් අවශ්‍යයි. ⇒ This usually needs a paid ChatGPT account.
පියවරෙන් පියවර මාර්ගෝපදේශය ↗ ⇒ Step-by-step guide ↗
Antigravity වලට සම්බන්ධ කරන්න ⇒ Connect to Antigravity
බොත්තම එබූ විට Antigravity සඳහා උපදෙස පිටපත් වේ. ⇒ The button copies an instruction for Antigravity.
Antigravity සඳහා උපදෙස ⇒ Instruction for Antigravity
පරිගණකයේ Antigravity විවෘත කර, උපදෙස chat එකට අලවා (paste) යවන්න. ⇒ Open Antigravity on your computer, paste the instruction into the chat and send it.
සැකසුම් ගොනුව වෙනස් කිරීමට අවසර ඉල්ලුවොත් දෙන්න. ⇒ If it asks for permission to change its settings file, allow it.
Antigravity වසා නැවත විවෘත කර, අලුත් සංවාදයක අසන්න. ⇒ Quit Antigravity, open it again, and ask in a new conversation.
✓ උපදෙස පිටපත් විය. දැන් එය Antigravity chat එකට අලවා (paste) යවන්න. ⇒ ✓ Instruction copied. Now paste it into the Antigravity chat and send it.
ස්වයංක්‍රීයව පිටපත් කළ නොහැකි විය. පහත උපදෙස තෝරා පිටපත් කරන්න. ⇒ It could not be copied automatically. Select the instruction below and copy it.
වෙනත් AI සඳහා ලිපිනය (MCP) ⇒ Address for other AIs (MCP)
MCP ලිපිනය ⇒ MCP address
පිටපත් කරන්න ⇒ Copy
✓ පිටපත් විය ⇒ ✓ Copied
ලිපිනය තෝරා පිටපත් කරන්න ⇒ Select the address and copy it
✓ ලිපිනය පිටපත් විය. ChatGPT හි Server URL තැනට අලවන්න. ⇒ ✓ Address copied. Paste it into “Server URL” in ChatGPT.
පහත ලිපිනය අතින් පිටපත් කරන්න. ⇒ Please copy the address below by hand.
↺ යළි පිහිටුවන්න ⇒ ↺ Reset
⟳ යෙදුම යාවත්කාලීන කරන්න ⇒ ⟳ Update the app
ℹ️ අප ගැන ↗ ⇒ ℹ️ About us ↗
ඛාණ්ඩ ⇒ Chapters
ඛාණ්ඩ ලැයිස්තුව ⇒ Chapter list
ඛාණ්ඩ ලැයිස්තුව වම්පසට සඟවන්න ⇒ Hide the chapter list
ඛාණ්ඩ ලැයිස්තුව පෙන්වන්න ⇒ Show the chapter list
ඛාණ්ඩ හා සූත්‍ර වර්ගීකරණය ⇒ Chapters and suttas
🗂️ ඛාණ්ඩ වර්ගීකරණය ⇒ 🗂️ Chapters
ඛාණ්ඩ වර්ගීකරණය ⇒ Chapters
ෂඩාකාරය හැඳින්වීම ⇒ Introduction: the sixfold method
පද විග්‍රහය ⇒ Word analysis
ඕනෑම පදයක තේරුම, විසන්ධිය, සාධනය ⇒ Meaning, sandhi and derivation of any word
ගාථා විග්‍රහය හා බන්ධනය ⇒ Verse analysis & composition
වුත්තය, ගරු ලහු, ගණ, යති ⇒ Metre, heavy & light, gaṇa, caesura
ශබ්දකෝෂය ⇒ Glossary
ව්‍යාකරණ සද්දසින්ධු — පාරිභාෂික පද ⇒ Vyākaraṇa Saddasindhu — technical terms (in Sinhala)
පොත්ගුල ⇒ Library
පැරණි ව්‍යාකරණ හා සන්න ග්‍රන්ථ 72ක් ⇒ 72 old grammars and sannas (in Sinhala / Pāḷi)
මූලාශ්‍ර ⇒ Sources
මේ ඇප් එකට පදනම් වූ ග්‍රන්ථ ⇒ The books this app is based on
හැඳින්වීම ⇒ introduction
පද සාධනය ⇒ Word derivation
`);

/* ---------- මුල් පිටුව ---------- */
RS_EN.add(`
ධර්මචක්‍ර මුද්‍රාවෙන් වැඩහිඳින බුදුපිළිමය, සාරනාත් ⇒ Seated Buddha image in the Dhamma-wheel gesture, Sarnath
බුද්ධ වන්දනා ගාථාව ⇒ Verse in homage to the Buddha
වසන්තතිලකා වෘත්තය · මෙම ඇප් එකේ ⇒ Vasantatilakā metre · a new verse composed by AI (2026) with this app’s
කොටස උපයෝගී කරගෙන AI මගින් අලුතින් නිර්මාණය කරන ලද ගාථාවකි (2026) ⇒ section
ගාථා බන්ධනය ⇒ Verse composition
ගාථාවේ සන්නය හා සම්පූර්ණ විග්‍රහය ⇒ Word-by-word gloss and full analysis of the verse
සන්නය ⇒ Word-by-word gloss (sannaya)
වඳිමි. ⇒ I worship.
පදච්ඡේදය ⇒ Word division
පද සම්බන්ධය ⇒ Word relations
අන්වය ⇒ Prose order (anvaya)
සටහන් ⇒ Notes
උක්ත කර්තෘ, “වන්දාමි” යන්නට ⇒ expressed agent of “vandāmi”
විශේෂණ, “බුද්ධං” යන්නට ⇒ qualifies “buddhaṃ”
සාමී, “නාථං” යන්නට (රූ. 315–316) ⇒ possessor (sāmī) of “nāthaṃ” (Rūp. 315–316)
අනුක්ත කර්ම, “වන්දාමි” යන්නට (රූ. 284–285) ⇒ object (unexpressed kamma) of “vandāmi” (Rūp. 284–285)
කරණ, “වන්දාමි” යන්නට (රූ. 291–292) ⇒ instrument (karaṇa) of “vandāmi” (Rūp. 291–292)
ආඛ්‍යාත (කර්තෘකාරක) ⇒ finite verb (active voice)
පඤ්ඤා එව පභා පඤ්ඤාපභා; පඤ්ඤාපභාය හතං තමං යෙන සො පඤ්ඤාපභාහතතමො, තං (බහුබ්බීහි). මෙහි “තමං” යනු මෝහ අඳුරයි; “-තම” ප්‍රත්‍යය නොවේ. ⇒ paññā eva pabhā paññāpabhā; paññāpabhāya hataṃ tamaṃ yena so paññāpabhāhatatamo, taṃ (bahubbīhi). Here “tamaṃ” is the darkness of delusion, not the suffix “-tama”.
“නිධාන” නපුංසකලිඞ්ග නාමයක් බැවින් “බුද්ධං” හා ලිඞ්ගයෙන් සම නොවූව ද, විභක්තියෙන් හා වචනයෙන් සම ව එය විශේෂණය කරයි. ⇒ “nidhāna” is a neuter noun, so it does not match “buddhaṃ” in gender, but it agrees in case and number and qualifies it.
සංසාරො එව සාගරො සංසාරසාගරො; තස්මිං නිමුග්ගො ජනො, තස්ස. ⇒ saṃsāro eva sāgaro saṃsārasāgaro; tasmiṃ nimuggo jano, tassa.
සුවිසුද්ධං සීලං යස්ස සො සුවිසුද්ධසීලො, තං (බහුබ්බීහි). ⇒ suvisuddhaṃ sīlaṃ yassa so suvisuddhasīlo, taṃ (bahubbīhi).
මේ ගාථාව AI මගින් අලුතින් රචනා කළ එකකි; ත්‍රිපිටකයෙන් හෝ පැරණි ග්‍රන්ථයකින් ගත්තක් නොවේ. එබැවින් ජයන්ති පරිවර්තනයක් හෝ අටුවා විවරණයක් නැත. ⇒ This verse was newly composed by AI. It is not taken from the Tipiṭaka or any old book, so it has no Jayanti translation and no commentary.
සම වුත්ති · සෑම පාදයකම: ත භ ජ ජ ග ග ⇒ Even metre (samavutti) · every line: ta bha ja ja ga ga
පද අරුත: ⇒ Word meanings:
පද අරුත ⇒ Word meanings
ත භ ජා = තගණ - භගණ - ජගණයෝ වෙත් ද; ජ ගා ගො = (නැවත) ජගණ - ගරු දෙකක් වෙත් ද; වසන්තතිලකා = (ඒ වුත්තය) “වසන්තතිලකා” යයි; වුත්තා = කියන ලදි. ⇒ ta bha jā = if there are a ta-gaṇa, a bha-gaṇa and a ja-gaṇa; ja gā go = (again) a ja-gaṇa and two heavy syllables; vasantatilakā = (that metre) “Vasantatilakā”; vuttā = is called.
ඉදින් මෙම සක්කරී ඡන්දසෙහි යම් කිසි ගාථාවක සෑම පාදයක ම තගණ, භගණ, ජගණ දෙකක් හා ගරු දෙකක් යෙදේ නම් එම ගාථාව වසන්තතිලකා වුත්තය නම් වේ. ⇒ In the Sakkarī class (14 syllables), a verse whose every line has a ta-gaṇa, a bha-gaṇa, two ja-gaṇas and two heavy syllables is in the Vasantatilakā metre.
යම් ගාථාවකට වසන්ත ඍතුවෙහි වළාකුළක් බඳු වන බැවින් වසන්තතිලකා නම් වේ. ⇒ It is called Vasantatilakā because it adorns a verse as a cloud adorns the spring season.
පාද, ගරු ලහු හා ගණ ⇒ Lines, heavy & light syllables, gaṇas
∪ = ගරු (මත්තා 2), – = ලහු (මත්තා 1); වුත්තාලංකාරයේ සලකුණු ක්‍රමය. ⇒ ∪ = heavy (garu, 2 mattā), – = light (lahu, 1 mattā); the marks used in Vuttālaṅkāra.
ගරු ලහු නියමය: වුත්තෝදය 7–8. ⇒ Rule for heavy and light: Vuttodaya 7–8.
සියලු පාද පදයක අවසානයෙන්ම අවසන් වේ. නියමය: වුත්තෝදය 10; සුබෝධාලඞ්කාර 48–53. ⇒ Every line ends at the end of a word. Rule: Vuttodaya 10; Subodhālaṅkāra 48–53.
පිහිට · ස්වාමියා · බුදුරජ · නාථ දෙව්රජ ⇒ help, protection · lord · the Buddha · the god Nātha
නමස්කාර කරයි · වඳී · වඳියි · නමදියි ⇒ pays homage · worships · venerates · bows to
බුදුරද · මුනීන්ද්‍ර · මුනිරජ · බුදුරජ ⇒ the Buddha · chief of sages · king of sages
මූලාශ්‍ර: වුත්තාලංකාරය (වුත්තෝදය වර්ණනාව), වුත්තෝදය, සුබෝධාලඞ්කාරය (යති); පද විග්‍රහයට Digital Pāḷi Dictionary, පාලි-සිංහල ශබ්දකෝෂ. වුත්තය හඳුනාගත්තේ ඇප් එකේ ස්වයංක්‍රීය එන්ජිමෙනි. සන්නය, පරිවර්තනය හා ව්‍යාකරණ විග්‍රහය AI මගින් කළ එකකි; දෝෂ තිබිය හැකි ය. ⇒ Sources: Vuttālaṅkāra (commentary on Vuttodaya), Vuttodaya, Subodhālaṅkāra (yati); for word analysis, the Digital Pāḷi Dictionary and Pāḷi–Sinhala dictionaries. The metre was identified by the app’s own engine. The gloss, the translation and the grammatical analysis were made by AI and may contain mistakes.
පදය ⇒ Word
තේරුම ⇒ Meaning
සම්බන්ධය ⇒ Relation
ව්‍යාකරණය ⇒ Grammar
අක්ෂරය ⇒ Syllable
අක්ෂර ⇒ syllables
හේතුව ⇒ Reason
විසන්ධිය ⇒ Sandhi split
විග්‍රහය ⇒ Analysis
ෂඩාකාර විවරණය ⇒ The sixfold method explained
ප්‍රාරම්භක ව්‍යාකරණ ප්‍රවේශය ⇒ An introduction to the grammar
ශාසනික ආයාචනය ⇒ An appeal for the Sāsana
« ෂඩාකාර ලක්ෂණ ගාථාව » ⇒ « Verse defining the six modes »
« ඡබ්බිධ සූත්‍ර ලක්ෂණ ගාථාව » ⇒ « Verse defining the six kinds of sutta »
« 3. විධි සූත්‍ර (අෂ්ටවිධ විධි) විවරණ ගාථාව » ⇒ « Verse on the operative suttas (vidhi) »
« 5. අතිදෙස සූත්‍ර (සය ආකාර) විවරණ ගාථාව » ⇒ « Verse on the extension suttas (atidesa) »
මූල සූත්‍රය: ⇒ The sutta:
වෘත්තිය: ⇒ Vutti (explanation):
පරම්පරාගත නියාමය: ⇒ The traditional practice:
ලක්ෂණය ⇒ Definition
උදාහරණය ⇒ Example
නිදසුන ⇒ Example
නිදසුන් ⇒ Examples
🙏 ⇒ 🙏
`);

/* ෂඩාකාර විවරණය: data/0_shadakara_intro/shadakara_details.js හි ව්‍යුහයම (හිස් තැන් පාළි බැවින් රෝමානු අකුරින්) */
RS_EN.intro = {
    header_section: {
        title: 'The ancient sixfold (chaḷākāra) method, and what to know when using it',
        lead_paragraph: 'This Rūpasiddhi Saṃhitā was prepared to help the study of Padarūpasiddhi by the excellent old sixfold method. When using it, a basic understanding of that method is important. Since this valuable way of teaching is now disappearing, these notes are included here in the hope of giving some support to its survival. Anyone who reads such books with understanding will see how deep a knowledge is gained by studying grammar in this old way under a skilled teacher.',
        appeal: 'Today even the monks’ knowledge of Pāḷi is not at a satisfactory level. Most of those who study it do so for the sake of a job or a degree. So they do not even hope for a deep knowledge of the language. Because Pāḷi is little known, there is no opportunity to use the Dhamma books written in it. As a result, many wrong views spread in society under the cover of the pure Dhamma. The chief means of saving the Sāsana from this misfortune is to raise a group of monks who are devoted to practice and who know both Pāḷi and the Tipiṭaka. We therefore respectfully invite you to resolve to become a monk devoted to practice, with knowledge of the Dhamma and of Pāḷi.'
    },
    shadakara_definition: {
        title: 'What is the sixfold method?',
        description: 'The six modes used in explaining a grammatical sutta are called the sixfold method (chaḷākāra). Old grammatical works such as Mukhamattadīpanī, Rūpasiddhiṭīkā and Kaccāyanavaṇṇanā give the six as follows.',
        six_modes: [
            { name: 'sambandho (connection)', meaning: 'Joining the earlier and later words of the sutta so that they form one sentence is called connection.' },
            { name: 'padaṃ (word)', meaning: 'Showing the words of the sutta separately (resolving sandhi and so on) is called stating the words.' },
            { name: 'padattho (word meaning)', meaning: 'Construing the words of the sutta and giving their meanings is called stating the word meaning.' },
            { name: 'padaviggaho (word analysis)', meaning: 'Giving the analytical sentences (viggaha) of the compounds, taddhitas and kitakas found in the sutta, that is, showing how each word is formed, is called word analysis.' },
            { name: 'codanā (objection)', meaning: 'Asking about the purpose of the words of the sutta is called objection.' },
            { name: 'parihāro (reply)', meaning: 'Showing that the words of the sutta are meaningful and useful is called the reply.' }
        ]
    },
    sutta_structure: {
        title: 'The parts of a sutta (from the fourth sutta of Bālāvatāra)',
        four_parts: [{ part: 'Sutta' }, { part: 'Vutti (explanation)' }, { part: 'Examples' }, { part: 'Usage (payoga)' }]
    },
    method_of_shadakara: {
        title: 'The order in which the six modes of a sutta are stated',
        steps: [
            { order: '1. Recite the sutta in Pāḷi' },
            { order: '2. State the kind of sutta', example: 'aññe dīghā is a naming sutta (saññā) for the long vowels.' },
            { order: '3. Separate the words and count them', example: 'aññe is one word and dīghā is one word: two words (2).' },
            { order: '4. Word analysis', example: 'aññe is a masculine a-stem pronoun, nominative plural. dīghā is a masculine a-stem taddhita noun, nominative plural. (dīgho kālo etassāti dīgho; the suffix is ṇa in the sense of possession (atthyattha). The meaning is that these vowels are called long because, compared with the short vowels, they take a long time.)' },
            { order: '5. Connection and word meaning (with the words carried over)', example: 'To give the meaning of this sutta, the word “tattha” must be supplied from the sutta “tatthodantā sarā aṭṭha”. It is called a word carried over (anuvattita). (tattha: among those vowels; aññe: those other than the short ones; dīghā: are called long vowels.)\n\n* When carried-over words are shown, the terms “adhikāro”, “eva” and “vattate” are used. The Gaḍalādeṇi Sannaya on Bālāvatāra says that what is marked with “adhikāra” applies to many suttas, and what is marked with the other two applies to a few.' },
            { order: '6. Translate the vutti, the examples and so on', example: 'tattha saresu: among those vowels | rassehaññe: those other than the short ones | dīghā: are called long | kvaci: in some places | saṃyogato pubbe: coming before a conjunct | e o: the two, e and o | rassā iva uccante: are pronounced like short vowels | anantarā byañjanā: consonants standing next to each other with no vowel between | saṃyogo: are called a conjunct | ettha seyyo oṭṭho sotthi: ettha, seyyo, oṭṭho and sotthi are the examples.' },
            { order: '7. State the objection and the reply', example: 'Objection: kvacīti kiṃ? (Why does the vutti say “kvaci”, in some places?)\nReply: so that the vowel does not become short before a conjunct in cases such as “putto tyāhaṃ mahārāja”.' }
        ],
        paramparika_note: 'In the traditional way the teacher has the pupil recite all of the above word by word. At the beginning the word analysis and similar matters are not clear to the pupil. The teacher should tell the pupil that these will become clear later, and should make the pupil understand well what the sutta says and how it is applied.'
    },
    six_sutta_types: {
        title: 'The six kinds of sutta (6)',
        types: [
            { name: '1. Naming suttas (saññā)', description: 'Suttas that introduce the names used in grammar, such as letter, vowel, long vowel and short vowel.' },
            { name: '2. Interpretive suttas (paribhāsā)', description: 'Suttas that hold good throughout the grammar and throw light on all of it.', example: 'parasamaññā payoge (this is a paribhāsā because it allows the technical names of Sanskrit and other grammars to be used when needed).' },
            {
                name: '3. Operative suttas (vidhi), eight kinds', description: 'Suttas that prescribe the operations used in grammar, such as elision and substitution. They are of eight kinds.',
                eight_kinds: [
                    { type: 'Elision (lopa)', desc: 'suttas that prescribe the elision of a letter' },
                    { type: 'Substitution (ādesa)', desc: 'suttas that prescribe a substitute for a letter' },
                    { type: 'Lengthening (dīgha)', desc: 'suttas that prescribe the lengthening of a vowel' },
                    { type: 'Shortening (rassa)', desc: 'suttas that prescribe the shortening of a vowel' },
                    { type: 'Suffix (paccaya)', desc: 'suttas that prescribe suffixes such as taddhita and kitaka' },
                    { type: 'Ending (vibhatti)', desc: 'suttas that prescribe the endings of nouns and verbs' },
                    { type: 'Augment (āgama)', desc: 'suttas that give the insertion of a vowel, consonant or niggahīta' },
                    { type: 'Prohibition (paṭisedha)', desc: 'suttas that prevent another grammatical operation' }
                ],
                secondary_classification: {
                    title: 'Another, twofold division of the operative suttas:',
                    types: [
                        { name: 'vaṇṇuppādanarūpa', desc: 'the sutta that gives the insertion of a letter, “yavamadana…”.' },
                        { name: 'abhāvarūpa', desc: 'a sutta that states some absence. This again is of two kinds:\n1. nāsa (suttas that prescribe elision)\n2. nisedha (suttas that prevent a substitution that would otherwise apply, or that prescribe the natural form, pakati).' }
                    ]
                }
            },
            { name: '4. Restricting suttas (niyama)', description: 'Suttas that make a restriction, such as fixing which endings belong to which verbal tense. These suttas also belong to other classes such as paribhāsā and vidhi.', example: 'ayuvaṇṇānañcāyo vuddhi (a paribhāsā, because it applies throughout the grammar, and also a niyama, because it fixes ā, e and o as the vuddhi of a, i and u).' },
            {
                name: '5. Extension suttas (atidesa), six kinds', description: 'Suttas that state an extension. Applying the property of one thing to another is called extension (atidesa). Rūpasiddhi says that it is of six kinds.',
                six_kinds: [
                    { name: 'byapadesātidesa', desc: 'byapadesa is a designation, atidesa is a statement: a sutta that states a designation.' },
                    { name: 'nimittātidesa', desc: 'an extension sutta that gives the cause (nimitta) of an operation.' },
                    { name: 'taṃrūpātidesa', desc: 'an extension that applies a certain form (such as that of a suffix) in another place.' },
                    { name: 'taṃsabhāvātidesa', desc: 'suttas that extend a certain nature.' },
                    { name: 'suttātidesa', desc: 'a sutta that extends another sutta.' },
                    { name: 'kāriyātidesa', desc: 'an extension that applies an operation, such as a substitution, in a place other than its own.' }
                ]
            },
            {
                name: '6. Governing suttas (adhikāra), three kinds', description: 'Stating that a sutta or a word is to be added (carried over) when giving the meaning of another sutta is called adhikāra. It is of three kinds.',
                three_kinds: [
                    { name: 'sīhagatika (lion’s look)', desc: 'Applying to both the earlier and the later suttas, like a lion that looks both ahead and behind.' },
                    { name: 'maṇḍūkagatika (frog’s leap)', desc: 'Applying in one sutta, passing over several, and applying again in a later one, like the leaping of a frog.', example: 'The word “asarūpe”, carried over to the sutta “ivaṇṇo yaṃ navā”, is used in the earlier sutta “kvacāsavaṇṇaṃ lutte”, passes over several suttas and is then applied again.' },
                    { name: 'yathānupubbika (in regular order)', desc: 'A sutta or a word applying continuously, in order, from the place where it is stated.' }
                ]
            }
        ]
    },
    parsing_methodology: {
        title: 'How to state a word analysis',
        noun_parsing: {
            heading: 'Order for analysing a noun',
            steps: ['1. The stem ending of the word (a-stem, i-stem and so on)', '2. The gender of the word (masculine, feminine, neuter)', '3. The class of the word (taddhita, compound, kitaka, pronoun, imitative word and so on)', '4. The case of the word (nominative, accusative and so on)', '5. The number of the word (singular, plural)'],
            special_notes: 'Imitative words (anukaraṇa) are conventional words such as a, ā … aṃ, for which no etymology can be given and which are only cited. Particles (nipāta) are not declined, so no analysis is given for them.'
        },
        verb_parsing: {
            heading: 'Order for analysing a finite verb (ākhyāta)',
            steps: ['1. The verbal ending class (vattamānā present, pañcamī imperative, sattamī optative and so on)', '2. The voice (active kattukāraka, passive kammakāraka and so on)', '3. The voice of the ending (parassapada / attanopada)', '4. The person (third paṭhama, second majjhima, first uttama)', '5. The number of the word (singular, plural)'],
            example: { analysis: 'optative (sattamī), active voice, parassapada, third person singular.' }
        }
    },
    colophon: {
        sources_acknowledgment: 'Many books were a great help in preparing these notes, among them the Kaccāyana suttas, Rūpasiddhi, Mukhamattadīpanī, Kaccāyanavaṇṇanā, Rūpasiddhiṭīkā and the Rūpasiddhi sannaya Sandehavighātanī. May this merit lead those who wrote these books, and those who edited them, to Nibbāna.',
        final_blessing: 'There is much more to be learnt from teachers about the use of a sutta and about this sixfold method. The books named above give further details. We invite you to use them too, to study Pāḷi grammar step by step under a capable teacher, and so to open the way to knowing the Dhamma in its purity and, through that, the way to Nibbāna.'
    }
};
RS_EN.gatha = {
    meaning: 'I bow my head and worship the Buddha, the peerless lord of sages, who dispelled the darkness of delusion with the light of wisdom, a treasury of compassion, refuge of the people sunk in the ocean of saṃsāra, free from lust and every other fault, perfectly pure in virtue.',
    sanna: [[, 'I'], [, 'him who has dispelled the darkness of delusion with the light of wisdom'], [, 'who is a treasury of compassion'], [, 'who is the refuge of the people sunk in the ocean of saṃsāra'], [, 'who is free from lust and the other faults'], [, 'whose virtue is perfectly pure'], [, 'who has no equal'], [, 'who is the lord of sages'], [, 'the Buddha'], [, 'with my head'], [, 'I worship']]
};
RS_EN.vigraha = { rel: [[, 'I'], [, 'who dispelled darkness with the light of wisdom'], [, 'a treasury of compassion'], [, 'of the people sunk in the ocean of saṃsāra'], [, 'refuge'], [, 'free from lust and other faults'], [, 'of perfectly pure virtue'], [, 'without equal'], [, 'lord of sages'], [, 'the Buddha'], [, 'with the head'], [, 'I worship']] };
RS_EN.zip = () => [typeof ShadakaraDetails !== 'undefined' && [ShadakaraDetails, RS_EN.intro], typeof HOME_GATHA !== 'undefined' && [HOME_GATHA, RS_EN.gatha], typeof HOME_VIGRAHA !== 'undefined' && [HOME_VIGRAHA, RS_EN.vigraha]].filter(Boolean);

/* ---------- ව්‍යාකරණ පද ---------- */
RS_EN.add(`
නාම පදයක් ⇒ noun
නාම පද ⇒ nouns
ක්‍රියා පදයක් ⇒ verb
ක්‍රියාපද ⇒ verb
ක්‍රියාපදයක් ⇒ verb
ආඛ්‍යාත ⇒ finite verb (ākhyāta)
ආඛ්‍යාත පදයක් ⇒ finite verb (ākhyāta)
නාම නාම ⇒ noun (nāmanāma)
කිතක නාම ⇒ kitaka noun
කිතක ⇒ kitaka
කිතක පදය ⇒ Kitaka word
කිතක පදයකි ⇒ a kitaka word
සමාස ⇒ compound
සමාස නාම ⇒ compound noun
තද්ධිත ⇒ taddhita
තද්ධිත නාම ⇒ taddhita noun
සර්වනාම ⇒ pronoun
සබ්බනාම ⇒ pronoun
සංඛ්‍යා ⇒ numeral
සඞ්ඛ්‍යා ⇒ numeral
විශේෂණ ⇒ adjective
විශේෂණය ⇒ adjective
නිපාත ⇒ particle (nipāta)
උපසර්ග ⇒ prefix (upasagga)
උපසග්ග ⇒ prefix (upasagga)
අබ්‍යය ⇒ indeclinable
අව්‍යය ⇒ indeclinable
අතීත කිතක ⇒ past participle
වර්තමාන කිතක ⇒ present participle
අනාගත කිතක ⇒ future participle
කිච්ච කිතක ⇒ gerundive (kicca)
පූර්වක්‍රියා ⇒ absolutive
පූර්ව ක්‍රියා ⇒ absolutive
පූර්වක්‍රියා (ත්වා / ය) ⇒ absolutive (tvā / ya)
තුමන්ත ⇒ infinitive
පුල්ලිඞ්ග ⇒ masculine
පුල්ලිංග ⇒ masculine
ඉත්ථිලිඞ්ග ⇒ feminine
ඉත්ථිලිංග ⇒ feminine
නපුංසකලිඞ්ග ⇒ neuter
නපුංසකලිංග ⇒ neuter
ඒකවචන ⇒ singular
එකවචන ⇒ singular
ඒක වචන ⇒ singular
බහුවචන ⇒ plural
බහු වචන ⇒ plural
පඨමා ⇒ nominative
දුතියා ⇒ accusative
තතියා ⇒ instrumental
චතුත්ථී ⇒ dative
පඤ්චමී ⇒ ablative
ඡට්ඨී ⇒ genitive
සත්තමී ⇒ locative
ආලපන ⇒ vocative
පඤ්චමී (ආණත්ති) ⇒ imperative (pañcamī)
පඤ්චමී (ආණත්ති) විභත්ති ⇒ imperative (pañcamī)
සත්තමී (පරිකප්ප) ⇒ optative (sattamī)
සත්තමී (විධි) ⇒ optative (sattamī)
වත්තමානා ⇒ present
වත්තමානා විභත්ති ⇒ present
හිය්‍යත්තනී ⇒ imperfect (hiyyattanī)
හීයත්තනී ⇒ imperfect (hīyattanī)
අජ්ජතනී ⇒ aorist (ajjatanī)
පරොක්ඛා ⇒ perfect (parokkhā)
භවිස්සන්තී ⇒ future
කාලාතිපත්ති ⇒ conditional
ප්‍රථම පුරුෂ ⇒ third person
මධ්‍යම පුරුෂ ⇒ second person
උත්තම පුරුෂ ⇒ first person
පඨම පුරිස ⇒ third person
මජ්ඣිම පුරිස ⇒ second person
උත්තම පුරිස ⇒ first person
පුරුෂය ⇒ Person
පරස්සපද ⇒ parassapada
අත්තනොපද ⇒ attanopada
කර්තෘකාරක ⇒ active voice
කර්තෘ කාරක ⇒ active voice
කර්මකාරක ⇒ passive voice
කර්ම කාරක ⇒ passive voice
භාවකාරක ⇒ impersonal (bhāva)
ප්‍රයෝජ්‍ය ⇒ causative
කාරිත ⇒ causative (kārita)
කර්තෘ ⇒ agent
කර්තෘ / ලිඞ්ගත්ථ ⇒ subject / bare noun sense (liṅgattha)
පඨමා — කර්තෘ / ලිඞ්ගත්ථ (…තෙම, …තොමෝ) ⇒ nominative — subject / bare noun sense (liṅgattha)
කර්ම ⇒ object
කරණ ⇒ instrument
අනුක්ත කර්ම ⇒ unexpressed object
උක්ත කර්තෘ ⇒ expressed agent
ආලපන — ආමන්ත්‍රණ (එම්බා …) ⇒ vocative — address (“O …”)
ධාතු ⇒ root
ධාතුව ⇒ Root
ගණය ⇒ class
ධාතු ගණය ⇒ Root class
ප්‍රත්‍යය ⇒ suffix
විභක්තිය ⇒ Case
විභක්ති ⇒ case
විභත්තිය ⇒ Ending
විභත්ති ⇒ ending
ලිඞ්ගය ⇒ Gender
ලිංගය ⇒ Gender
වචනය ⇒ Number
කාලය ⇒ Tense
කාරකය ⇒ Voice
පද වර්ගය ⇒ Word class
ප්‍රකෘතිය ⇒ Stem
මූල ක්‍රියාපදය ⇒ Base verb
සමාස වර්ගය ⇒ Compound type
සන්ධි පදයකි ⇒ a sandhi word
සන්ධි පදයකි (පද කිහිපයක්) ⇒ a sandhi word (several words joined)
පද කිහිපයක් ⇒ several words
කම්මධාරය ⇒ kammadhāraya
තප්පුරිස ⇒ tappurisa
දුතියා තප්පුරිස ⇒ dutiyā tappurisa
තතියා තප්පුරිස ⇒ tatiyā tappurisa
චතුත්ථී තප්පුරිස ⇒ catutthī tappurisa
පඤ්චමී තප්පුරිස ⇒ pañcamī tappurisa
ඡට්ඨී තප්පුරිස ⇒ chaṭṭhī tappurisa
සත්තමී තප්පුරිස ⇒ sattamī tappurisa
බහුබ්බීහි ⇒ bahubbīhi
අබ්‍යයීභාව ⇒ abyayībhāva
අව්‍යයීභාව ⇒ abyayībhāva
දිගු ⇒ digu
ද්වන්ද ⇒ dvanda
ද්වන්ද්ව ⇒ dvanda
කත්තු සාධන ⇒ agent noun (kattusādhana)
කම්ම සාධන ⇒ object noun (kammasādhana)
භාව සාධන ⇒ action noun (bhāvasādhana)
කරණ සාධන ⇒ instrument noun (karaṇasādhana)
අකාරාන්ත ⇒ a-stem
ආකාරාන්ත ⇒ ā-stem
ඉකාරාන්ත ⇒ i-stem
ඊකාරාන්ත ⇒ ī-stem
උකාරාන්ත ⇒ u-stem
ඌකාරාන්ත ⇒ ū-stem
ඔකාරාන්ත ⇒ o-stem
හා ⇒ and
සහ ⇒ and
හෝ ⇒ or
ආදී ⇒ etc.
අනුව ⇒ according to
`);

/* ---------- පද විග්‍රහය ---------- */
RS_EN.add(`
🔬 පද විග්‍රහය ⇒ 🔬 Word analysis
🔬 පද විග්‍රහය (ග්‍රන්ථ අනුව) ⇒ 🔬 Word analysis (from the books)
පද විග්‍රහය (ග්‍රන්ථ අනුව) ⇒ Word analysis (from the books)
⏳ ග්‍රන්ථ අනුව පද විග්‍රහ කරමින්… ⇒ ⏳ Analysing the words from the books…
ග්‍රන්ථවලින් තහවුරු කළ විග්‍රහයක් හමු නොවීය ⇒ No analysis confirmed by the books was found
ඕනෑම පාළි පදයක් ලියන්න ⇒ Type any Pāḷi word
විග්‍රහ කරන්න ⇒ Analyse
⏳ විග්‍රහ කරමින්… ⇒ ⏳ Analysing…
⏳ සොයමින්… ⇒ ⏳ Searching…
අර්ථ පමණක් ⇒ Meanings only
සිංහල අර්ථ පමණක් ⇒ Sinhala meanings only
පෙන්විය යුතු කොටස් ⇒ Sections to show
පෙන්විය යුතු තොරතුරු ⇒ Information to show
🎚 පෙන්විය යුතු තොරතුරු: ⇒ 🎚 Information to show:
සියල්ල ⇒ All
සියල්ලම ⇒ All
තෝරාගත් කොටස් පමණක් පිටුවේත් PDF එකේත් පෙනේ. ඔබේ තේරීම මේ උපාංගයේ මතක තබා ගනී. ⇒ Only the sections you choose appear on the page and in the PDF. Your choice is remembered on this device.
ඉහළ “පෙන්විය යුතු තොරතුරු” හි තේරූ කොටස් පමණක් PDF එකට ඇතුළත් වේ. ⇒ Only the sections ticked under “Information to show” above go into the PDF.
📚 ශබ්දකෝෂ අර්ථ ⇒ 📚 Dictionary meanings
ශබ්දකෝෂ අර්ථ ⇒ Dictionary meanings
🏷 ව්‍යාකරණ හැඳින්වීම ⇒ 🏷 Grammatical description
ව්‍යාකරණ හැඳින්වීම ⇒ Grammatical description
ව්‍යාකරණ තොරතුරු ⇒ Grammatical details
📜 වරනැඟිල්ල ⇒ 📜 Declension / conjugation
වරනැඟිල්ල ⇒ Declension / conjugation
🧾 ධාතු පොත් හා සද්දනීතිය ⇒ 🧾 Root books and Saddanīti
ධාතු පොත් හා සද්දනීතිය ⇒ Root books and Saddanīti
📘 අනෙක් ශබ්දකෝෂ ⇒ 📘 Other dictionaries
අනෙක් ශබ්දකෝෂ ⇒ Other dictionaries
අට්ඨකථා හා ටීකා ⇒ Aṭṭhakathā and Ṭīkā
විග්‍රහය හා සාධනය ⇒ Analysis and derivation
📖 ත්‍රිපිටකය හා ජයන්ති පරිවර්තනය ⇒ 📖 Tipiṭaka and Jayanti translation (Sinhala)
ත්‍රිපිටකය හා ජයන්ති පරිවර්තනය ⇒ Tipiṭaka and Jayanti translation (Sinhala)
✍️ පාළි විග්‍රහය ⇒ ✍️ Pāḷi analysis
පාළි විග්‍රහය ⇒ Pāḷi analysis
⚙️ පද සාධනය ⇒ ⚙️ Word derivation
🔎 සමාන පද ⇒ 🔎 Similar words
සමාන පද ⇒ Similar words
සමාන පද: ⇒ Similar words:
විරුද්ධ පද: ⇒ Opposites:
📖 වාක්‍ය හා ඡේද පරිවර්තනය ⇒ 📖 Translate a sentence or passage
වාක්‍ය හා ඡේද පරිවර්තනය ⇒ Translate a sentence or passage
පාළි වාක්‍යයක් හෝ ඡේදයක් ලියන්න ⇒ Type a Pāḷi sentence or passage
පරිවර්තනය කරන්න ⇒ Translate
📕 තිපිටක පාළි-මියන්මා අභිධානය ⇒ 📕 Tipiṭaka Pāḷi–Myanmar Dictionary
තිපිටක පාළි-මියන්මා අභිධානය ⇒ Tipiṭaka Pāḷi–Myanmar Dictionary
ගොනුවක් ඇතුළත් කර නැත ⇒ no file loaded
අභිධාන ගොනුව (.json.gz) ඔබ සතු නම් මෙහි තෝරන්න. දත්ත මේ උපාංගයේ පමණක් තැන්පත් වේ; කිසිවකුට නොයවයි. ⇒ If you have the dictionary file (.json.gz), choose it here. The data is stored on this device only and is not sent to anyone.
📂 ගොනුව තෝරන්න ⇒ 📂 Choose the file
📚 මේ රූපයට විය හැකි පද 2ක් ⇒ 📚 2 possible words for this form
වාක්‍යයට ගැළපෙන පදය තෝරන්න; පහත විග්‍රහය ඊට අනුව වෙනස් වේ. ⇒ Choose the word that fits your sentence; the analysis below changes with it.
📤 PDF ලෙස බෙදාගන්න ⇒ 📤 Share as PDF
PDF ලෙස බෙදාගන්න ⇒ Share as PDF
📥 PDF බාගන්න ⇒ 📥 Download PDF
PDF බාගන්න ⇒ Download PDF
1. පද විභාගය ⇒ 1. Word division
2. පද සිද්ධිය ⇒ 2. Word formation
3. විග්‍රහ වාක්‍යය ⇒ 3. Analytical sentence (viggaha)
4. පදාර්ථය ⇒ 4. Word meaning
5. සන්දර්භය ⇒ 5. Context
පද විභාගය ⇒ Word division
පද සිද්ධිය ⇒ Word formation
විග්‍රහ වාක්‍යය ⇒ Analytical sentence (viggaha)
පදාර්ථය ⇒ Word meaning
සන්දර්භය ⇒ Context
විග්‍රහයේ අංග ⇒ Parts of the analysis
පදය සෑදී ඇති ආකාරය ⇒ How the word is formed
අර්ථ, අත්ථුද්ධාර, පර්යාය පද ⇒ meanings, atthuddhāra, synonyms
📗 ග්‍රන්ථයේ ඇති සාධනය ⇒ 📗 Derivation given in the book
ග්‍රන්ථයේ ඇති සාධනය ⇒ Derivation given in the book
📗 ග්‍රන්ථ සාධනය ⇒ 📗 Derivation from the book
ග්‍රන්ථ සාධනය ⇒ Derivation from the book
ඇප් එකේ ඇති ග්‍රන්ථ සාධනයම ⇒ exactly the book’s derivation, as held in this app
ඇප් එකේ ඇති ග්‍රන්ථ සාධනයම. ⇒ exactly the book’s derivation, as held in this app.
සූත්‍රය විවෘත කරන්න ⇒ Open the sutta
සූත්‍රය ⇒ Sutta
සාධන පියවර ⇒ Derivation step
අදාළ සූත්‍රය ⇒ Sutta applied
ව්‍යඤ්ජනයට ස්වරය එක් වේ ⇒ the vowel joins the consonant
සිද්ධ රූපය ⇒ Finished form
අවසන් ඵලය ⇒ final result
ග්‍රන්ථ පිටුව විවෘත කරන්න › ⇒ Open the book page ›
📜 විභක්ති වරනැඟිල්ල ⇒ 📜 Declension
විභක්ති වරනැඟිල්ල ⇒ Declension
📜 ආඛ්‍යාත වරනැඟිල්ල ⇒ 📜 Conjugation
ආඛ්‍යාත වරනැඟිල්ල ⇒ Conjugation
⚙️ විභක්ති පද සාධනය ⇒ ⚙️ Derivation of the inflected form
විභක්ති පද සාධනය ⇒ Derivation of the inflected form
⚙️ ආඛ්‍යාත පද සාධනය ⇒ ⚙️ Derivation of the verb
ආඛ්‍යාත පද සාධනය ⇒ Derivation of the verb
🧩 සමාස සාධනය ⇒ 🧩 Compound derivation
සමාස සාධනය ⇒ Compound derivation
🌱 කිතක සාධනය ⇒ 🌱 Kitaka derivation
කිතක සාධනය ⇒ Kitaka derivation
🌿 කිතක පදය ⇒ 🌿 Kitaka word
🔗 විසන්ධිය හා සන්ධි සාධනය ⇒ 🔗 Sandhi split and derivation
විසන්ධිය හා සන්ධි සාධනය ⇒ Sandhi split and derivation
රූපයක් ස්පර්ශ කළ විට එහි සාධනය පහත පෙන්වයි. රූප: ශබ්දකෝෂ රටාව අනුව. ⇒ Tap a form to see its derivation below. Forms follow the dictionary pattern.
⭐ සිංහල අර්ථය — මූලාශ්‍ර අනුව ⇒ ⭐ Sinhala meanings, by source
⭐ සිංහල අර්ථය ⇒ ⭐ Sinhala meaning
සිංහල අර්ථය ⇒ Sinhala meaning
මූලාශ්‍ර අනුව ⇒ by source
— පාළි විවරණ ඇත්නම් පහත “අත්ථුද්ධාරය” හා 5 වන කොටසේ ⇒ — any Pāḷi glosses are in “Atthuddhāra” below and in section 5
⏳ බුද්ධ ජයන්ති පරිවර්තනයේ වචන සොයමින්… ⇒ ⏳ Looking for the words used in the Buddha Jayanti translation…
— පොල්වත්තේ බුද්ධදත්ත හිමි ⇒ — Ven. Polwatte Buddhadatta
පොල්වත්තේ බුද්ධදත්ත හිමි ⇒ Ven. Polwatte Buddhadatta
මඩිතියවෙල සිරි සුමඞ්ගල හිමි ⇒ Ven. Madithiyawela Siri Sumangala
වස්කඩුවේ සුභූති හිමි ⇒ Ven. Waskaduwe Subhuti
කුළුපණ වජිරඤාණ හිමි ⇒ Ven. Kulupana Vajiranana
— විදුරුපොල පියතිස්ස මහානායක ස්ථවිරයන් වහන්සේ. ⇒ — Ven. Widurupola Piyatissa Mahānāyaka Thera.
ලෙඩි පණ්ඩිත ඌ මවුං ජී ⇒ Ledi Pandita U Maung Gyi
පාලි-සිංහල ශබ්දකෝෂය ⇒ Pāḷi–Sinhala Dictionary
පාලි-සිංහල අකාරාදිය ⇒ Pāḷi–Sinhala Akārādiya
පාළි-බුරුම අභිධානය ⇒ Pāḷi–Burmese Dictionary
පාලි භාෂාවතරණය II අභ්‍යාස ⇒ Pāli Bhāṣāvataraṇa II exercises
පාලි භාෂාවතරණය අඩවිය ⇒ the Pāli Bhāṣāvataraṇa website
— අභ්‍යාස අඩවියේ වචනමාලාව ⇒ — vocabulary of the exercise website
පා.භා. II ⇒ Pāli Bhāṣāvataraṇa II
— බුරුමයෙන් ⇒ — from Burmese
මුල් බුරුම පාඨය ⇒ Original Burmese text
🤖 AI එක් කළ සිංහල වචන ⇒ 🤖 Sinhala words added by AI
— ග්‍රන්ථයකින් උපුටාගත් ඒවා නොවේ ⇒ — not quoted from any book
— ග්‍රන්ථයකින් උපුටාගත් ඒවා නොවේ; සසඳා බලන්න ⇒ — not quoted from any book; please compare
සසඳා බලන්න ⇒ please compare
🤖 AI පරිවර්තනය ⇒ 🤖 AI translation
AI පරිවර්තනය ⇒ AI translation
— නොතහවුරු පරිවර්තනය ⇒ — unverified translation
📚 අත්ථුද්ධාරය ⇒ 📚 Atthuddhāra
පදයට ලැබෙන විවිධ අර්ථ ⇒ the various senses of the word
⏳ අට්ඨකථා-ටීකා අර්ථ සොයමින්… ⇒ ⏳ Looking for Aṭṭhakathā and Ṭīkā glosses…
📖 ශබ්දකෝෂවල සම්පූර්ණ පාඨය ⇒ 📖 Full text of the dictionaries (Sinhala)
ශබ්දකෝෂවල සම්පූර්ණ පාඨය ⇒ Full text of the dictionaries (Sinhala)
📖 DPD අර්ථ ⇒ 📖 DPD meanings
DPD අර්ථ ⇒ DPD meanings
අර්ථ කාණ්ඩ වශයෙන් ⇒ grouped by sense
තහවුරු නොකළ පරිවර්තනයකි — ඉංග්‍රීසි තේරුම සමඟ සසඳන්න ⇒ unverified translation — compare with the English meaning
තහවුරු නොකළ පරිවර්තනයකි ⇒ unverified translation
පරිවර්තකයන් තහවුරු කළ තේරුමකි ⇒ a meaning confirmed by the translators
— තහවුරු කළ පරිවර්තන ඇතුළත් ⇒ — includes confirmed translations
තහවුරු කළ සිංහල තේරුම්; ⇒ confirmed Sinhala meanings;
තහවුරු නොකළ පරිවර්තන. ⇒ unconfirmed translations.
📜 පෙළ · අටුවා · ටීකා අනුව අර්ථය ⇒ 📜 Meaning according to the Canon, Aṭṭhakathā and Ṭīkā
ටීකා අනුව අර්ථය ⇒ Meaning according to the Ṭīkā
ටීකා අනුව අර්ථ ⇒ Meanings according to the Ṭīkā
ටීකා අනුව ⇒ according to the Ṭīkā
යෙදෙන තැන් හා අටුවා ටීකා සාධක ⇒ passages, with Aṭṭhakathā and Ṭīkā evidence
ග්‍රන්ථවල ඇති පාළි විවරණ එසේම, මූලාශ්‍රය සමඟ. ⇒ The Pāḷi glosses exactly as they stand in the books, with their sources.
ඕනෑම පදයක් ස්පර්ශ කර ⇒ Tap any word for
එහි සිංහල තේරුම හා සාධනය බලන්න. පිටු අංකය: ඡට්ඨසඞ්ගායනා (TPR හි පිටු අංකයම). ⇒ its meaning and derivation. Page numbers: Chaṭṭhasaṅgāyanā edition (the same as in TPR).
⏳ අටුවා-ටීකා සොයමින්… ⇒ ⏳ Searching the Aṭṭhakathā and Ṭīkā…
🧩 වාක්‍යයේ අනෙක් පද සමඟ සම්බන්ධය ⇒ 🧩 Relation to the other words of the sentence
පදයක කාරක සම්බන්ධය හා එතැනට ගැළපෙන අර්ථය තීරණය වන්නේ වාක්‍යයෙනි. වාක්‍යය දුන් විට අන්වය, පද සම්බන්ධය හා සන්නය ලැබේ. ⇒ The syntactic role of a word and the meaning that fits are decided by the sentence. Give the sentence to get the prose order, the word relations and the gloss.
වාක්‍යයක් දී බලන්න › ⇒ Try a sentence ›
ℹ️ විශ්වාසනීයත්වය ⇒ ℹ️ How reliable is this?
රූපසිද්ධියේ සමාන පදයක සාධන පියවර/සූත්‍ර මේ පදයට යොදා සකස් කළේ ⇒ built by applying the steps and suttas of a similar word in Rūpasiddhi to this word
රූපසිද්ධියේ සමාන පදයක සාධන පියවර ⇒ derivation steps of a similar word in Rūpasiddhi
සූත්‍ර මේ පදයට යොදා සකස් කළේ ⇒ suttas applied to this word
සූත්‍ර මේ පදයට යොදා සකස් කළේ. ⇒ suttas applied to this word.
📘 පොතේ නයින් ⇒ 📘 By the book’s method
පොතේ නයින් ⇒ By the book’s method
📙 ශබ්දකෝෂ රටාව ⇒ 📙 Dictionary pattern
ශබ්දකෝෂ රටාව ⇒ Dictionary pattern
⚠️ අනුමානය ⇒ ⚠️ Guess
අනුමානය ⇒ Guess
රූප වරනැඟිල්ල පමණක් ශබ්දකෝෂ (DPD) රටාව අනුවයි — පද සාධනය සඳහා DPD භාවිත නොකරයි ⇒ only the table of forms follows the dictionary (DPD) pattern — DPD is not used for the derivation
රටාව අනුවයි ⇒ follows the pattern
ශබ්දකෝෂයේ නැති පදයකි — අවසාන අකුරු අනුව පමණක් කළ අනුමානයකි ⇒ not in the dictionary — a guess based only on the last letters
සිංහල අර්ථ: ⇒ Sinhala meanings:
. තේරුම් හා නිරුක්ති: ⇒ . Meanings and etymology:
තේරුම් හා නිරුක්ති ⇒ Meanings and etymology
). දත්ත මේ ඇප් එකට ගැළපෙන සේ සකස් කර ඇත. පෙළ, අට්ඨකථා, ටීකා, අභිධානප්පදීපිකා හා සද්දනීති පාඨ: ඡට්ඨසඞ්ගායනා සංස්කරණය © ⇒ ). The data has been adapted for this app. Canon, Aṭṭhakathā, Ṭīkā, Abhidhānappadīpikā and Saddanīti texts: Chaṭṭhasaṅgāyanā edition ©
(වාණිජ නොවන භාවිතය සඳහා). සිංහල පරිවර්තනය: බුද්ධ ජයන්ති ත්‍රිපිටකය © ⇒ (for non-commercial use). Sinhala translation: Buddha Jayanti Tipiṭaka ©
). තිපිටක පාළි-මියන්මා අභිධානය (ගොනුවක් ඇතුළත් කළ විට පමණි): ⇒ ). Tipiṭaka Pāḷi–Myanmar Dictionary (only when a file is loaded):
PM12E ව්‍යාපෘතිය ⇒ PM12E project
. ධාතු අර්ථ හා පාරිභාෂික පද: ⇒ . Root meanings and technical terms:
(Tipiṭaka Pāḷi Reader හි PEU). ධාතු අර්ථ හා පාරිභාෂික පද: ⇒ (PEU in Tipiṭaka Pāḷi Reader). Root meanings and technical terms:
📚 අභිධානප්පදීපිකා ⇒ 📚 Abhidhānappadīpikā
🧾 සද්දනීති ⇒ 🧾 Saddanīti
තෝරන්න ⇒ choose
මුල් පදය ⇒ Base word
මුල් පදය (ප්‍රකෘතිය) ⇒ Base word (stem)
මේ පදයෙන් ඇරඹෙන ⇒ Beginning with this word
මේ පදය ඇතුළත් ⇒ Containing this word
අක්ෂර වින්‍යාසයෙන් ආසන්න ⇒ Close in spelling
📗 අභිධානප්පදීපිකාව — පදය එන ගාථා ⇒ 📗 Abhidhānappadīpikā — verses with this word
පදය එන ගාථා ⇒ verses with this word
පර්යාය (සමානාර්ථ) පද එකට දැක්වෙන ගාථා, ටීකාවේ විග්‍රහය හා ධාතුව සමඟ. ගාථාවක පද කාණ්ඩ කිහිපයක් තිබිය හැකිය. පදයක් ස්පර්ශ කර තේරුම බලන්න. ⇒ Verses that list synonyms together, with the Ṭīkā’s analysis and the root. One verse may hold several groups of words. Tap a word for its meaning.
ටීකා ඡේදය සම්පූර්ණයෙන් ⇒ The full Ṭīkā passage
ත්‍රිපිටක පාළියේ මේ පදය එන තැන් — පදය විවරණය කළ තැන් මුලින්, බුද්ධ ජයන්ති සිංහල පරිවර්තනය සමඟ. ⇒ Where this word occurs in the Tipiṭaka — passages that explain it come first, with the Buddha Jayanti translation (Sinhala).
🔗 පදුද්ධාරය — එකම අර්ථයට යෙදෙන පද ⇒ 🔗 Paduddhāra — words with the same meaning
පදුද්ධාරය ⇒ Paduddhāra
එකම අර්ථයට යෙදෙන පද ⇒ words with the same meaning
මේ රූපයම ⇒ this very form
යෙදෙන තැනක්: ⇒ An occurrence:
පාළි පාඨ ග්‍රන්ථවල ඇති සැටියෙනි; පදයක් ස්පර්ශ කර තේරුම බලන්න. ⇒ The Pāḷi is as it stands in the books; tap a word for its meaning.
පාළි පාඨය ග්‍රන්ථයේ ඇති සැටියෙනි; පදයක් ස්පර්ශ කර තේරුම බලන්න. ⇒ The Pāḷi is as it stands in the book; tap a word for its meaning.
පාළි පාඨය ග්‍රන්ථයේ ඇති සැටියෙනි; පදයක් ස්පර්ශ කර තේරුම බලන්න. ධාතු අර්ථවල සිංහල තේරුම් මේ ඇප් එකට සකස් කළ ඒවාය. ⇒ The Pāḷi is as it stands in the book; tap a word for its meaning. The Sinhala renderings of the root meanings were prepared for this app.
අර්ථයෙන් සමාන (පර්යාය පද) ⇒ Same in meaning (synonyms)
අර්ථයෙන් සමාන ⇒ Same in meaning
පර්යාය පද ⇒ synonyms
🪷 බුද්ධ ජයන්ති පරිවර්තනයේ ⇒ 🪷 In the Buddha Jayanti translation (Sinhala)
පාළි පෙළ හා පරිවර්තනය සසඳා ස්වයංක්‍රීයව සොයාගත් වචන; පහත ඡේදවලින් තහවුරු කරගන්න. ⇒ Words found automatically by comparing the Pāḷi with the translation; please confirm them in the passages below.
— මේ රූපයට යෙදූ වචන; ස්වයංක්‍රීයව සොයාගත් ⇒ — words used for this form; found automatically
— මේ රූපයට යෙදූ වචන ⇒ — words used for this form
ස්වයංක්‍රීයව සොයාගත් ⇒ found automatically
මේ පදයට යෙදූ වචන නිශ්චිතව වෙන් කළ නොහැකි විය; ඡේද බලන්න. ⇒ The words used for this term could not be separated with certainty; see the passages.
අංක වලින් දැක්වෙන්නේ අභිධානප්පදීපිකාවේ ගාථාය. පදයක් ස්පර්ශ කර තේරුම බලන්න. ⇒ The numbers are verses of Abhidhānappadīpikā. Tap a word for its meaning.
පොතේ බලන්න ⇒ See it in the book
පදයක් ස්පර්ශ කර තේරුම බලන්න ⇒ tap a word for its meaning
සන්න හා පොත් ⇒ Sannas and books (Sinhala)
පොත මේ පදය විග්‍රහ කරන තැන් ⇒ Where the book analyses this word
පොත මේ පදය වෙනත් ධාතුවකින්ද විග්‍රහ කරයි ⇒ The book also derives this word from another root
පොතේ විවරණය ⇒ The book’s explanation
· ✍️ මේ පදය විග්‍රහ කර ඇත ⇒ · ✍️ this word is analysed here
· මේ පදය සඳහන් වේ ⇒ · mentions this word
අර්ථයේ සිංහල මේ ඇප් එකට සකස් කළ එකකි. පදයක් ස්පර්ශ කර තේරුම බලන්න. ⇒ The Sinhala meaning was prepared for this app. Tap a word for its meaning.
ග්‍රන්ථයේ මේ පදය එන තැන් ⇒ Where this word occurs in the book
පදය විවරණය කළ තැන් ⇒ passages that explain the word
ඊළඟ ඡේදය › ⇒ Next passage ›
සම්පූර්ණ ඡේදය ⇒ Full passage
ඡට්ඨසඞ්ගායනා පෙළේ පද විවරණ ⇒ word glosses in the Chaṭṭhasaṅgāyanā text
📜 අට්ඨකථා හා ටීකා — පදය විවරණය කළ තැන් ⇒ 📜 Aṭṭhakathā and Ṭīkā — passages that explain the word
පෙළ හා පරිවර්තනය ⇒ Text and translation
විය හැකි රූප ⇒ Possible forms
පොතේ නැති පදයකි. සමාස වර්ගය හා කොටස් ශබ්දකෝෂයෙන් (DPD); විග්‍රහය හා පියවර රූපසිද්ධි නයින් ස්වයංක්‍රීයව සකස් කළේ — ගුරුවරයකුගෙන් තහවුරු කරගන්න ⇒ This word is not in the book. The compound type and its parts come from the dictionary (DPD); the analysis and the steps were built automatically by the method of Rūpasiddhi — please confirm them with a teacher
ගුරුවරයකුගෙන් තහවුරු කරගන්න ⇒ please confirm with a teacher
රූපසිද්ධි නයින්, ශබ්දකෝෂයේ (DPD) සමාස වර්ගය අනුව ⇒ by the method of Rūpasiddhi, following the compound type in the dictionary (DPD)
රූපසිද්ධි නයින් ⇒ by the method of Rūpasiddhi
📖 ත්‍රිපිටකයේම දැක්වෙන අර්ථය ⇒ 📖 Meaning given in the Tipiṭaka itself
ත්‍රිපිටකයේම දැක්වෙන අර්ථය ⇒ Meaning given in the Tipiṭaka itself
“කතමො …?”, “අයං වුච්චති …”, “… නාම” ආදී ලෙස පෙළේම පදය විවරණය කළ තැන්. ⇒ Places where the Canon itself explains the word, with “katamo …?”, “ayaṃ vuccati …”, “… nāma” and so on.
⏳ ත්‍රිපිටකයේ අර්ථ විවරණ සොයමින්… ⇒ ⏳ Looking for explanations in the Tipiṭaka…
තවත් විවරණ ⇒ More explanations
🔎 චෝදනාව හා පරිහාරය ⇒ 🔎 Objection and reply
චෝදනාව හා පරිහාරය ⇒ Objection and reply
මේ පදය ගැන ග්‍රන්ථයේම නඟා විසඳන ප්‍රශ්න (ස්වයංක්‍රීයව සොයාගත්). ⇒ Questions about this word raised and settled in the books themselves (found automatically).
— අඩවියේ විස්තරය එසේම; රූපසිද්ධියෙන් උපුටාගත් සාධනයක් නොවේ — ග්‍රන්ථය සමඟ සසඳා බලන්න. ⇒ — as given on the website; not a derivation quoted from Rūpasiddhi — please compare with the book.
— අඩවියේ විස්තරය එසේම ⇒ — as given on the website
ශබ්ද වෙනස ⇒ Sound change
සන්ධි පදයක් බැවින් විග්‍රහ වාක්‍යයක් නැත. එක් එක් පදයේ විග්‍රහය එම පදය ස්පර්ශ කර බලන්න. ⇒ This is a sandhi word, so it has no analytical sentence. Tap each word for its own analysis.
විග්‍රහය › ⇒ Analysis ›
මේ පදය සඳහා අටුවා-ටීකා, අභිධානප්පදීපිකා හෝ සද්දනීති විවරණයක් හමු නොවීය. ⇒ No Aṭṭhakathā, Ṭīkā, Abhidhānappadīpikā or Saddanīti explanation was found for this word.
මේ පදයට අට්ඨකථා-ටීකාවල කෙටි අර්ථ විවරණයක් හමු නොවීය. ⇒ No short gloss of this word was found in the Aṭṭhakathā or Ṭīkā.
ග්‍රන්ථවලින් සෘජු විග්‍රහ වාක්‍යයක් හමු නොවීය. ⇒ No direct analytical sentence was found in the books.
රූපසිද්ධියේ පාඨය ⇒ Text of Rūpasiddhi
පොතේ පාඨය පමණි; පියවරෙන් පියවර සාධනයක් මෙහි නැත ⇒ the book’s text only; there is no step-by-step derivation here
රූපසිද්ධිය අනුව ⇒ according to Rūpasiddhi
සූත්‍රය හා විග්‍රහය රූපසිද්ධියෙනි; පියවර ඒ අනුව පෙළගස්වා ඇත ⇒ the sutta and the analysis are from Rūpasiddhi; the steps are arranged accordingly
සූත්‍රය රූපසිද්ධියෙන්; විග්‍රහය රූපසිද්ධි සන්නයෙන් ⇒ sutta from Rūpasiddhi; analysis from the Rūpasiddhi sannaya
සාධනය අනුවයි. ධාතු ගණය ⇒ Follows the derivation. Root class
සාධනය අනුවයි. ⇒ Follows the derivation.
නිරුක්තිය හා නිදසුන් සම්පූර්ණයෙන් ⇒ Full etymology and examples
ධාතුවේ අනෙක් අර්ථ ⇒ Other meanings of the root
(වාක්‍යයේ හැඩයෙන් හඳුනාගත්) ⇒ (recognised from the shape of the sentence)
🌱 ධාතුව ⇒ 🌱 The root
ධාත්වත්ථවණ්ණනාව හා ධාතුපාඨය අනුව ⇒ according to Dhātvatthavaṇṇanā and Dhātupāṭha
1927. පාලි ධාතුපාඨය ⇒ 1927. Pāli Dhātupāṭha
පාලි ධාතුපාඨය ⇒ Pāli Dhātupāṭha
Andersen හා Smith සංස්කරණය ⇒ edited by Andersen and Smith
සද්දනීති විවරණය ⇒ Saddanīti explanation
ඉතිරි විවරණය ⇒ rest of the explanation
🧾 සද්දනීතිය ⇒ 🧾 Saddanīti
සද්දනීතිය ⇒ Saddanīti
මේ පදයම උදාහරණයක් ලෙස එයි ⇒ this very word appears as an example
භූවාදි ගණය ⇒ bhūvādi class
රුධාදි ගණය ⇒ rudhādi class
දිවාදි ගණය ⇒ divādi class
ස්වාදි ගණය ⇒ svādi class
කියාදි ගණය ⇒ kiyādi class
තනාදි ගණය ⇒ tanādi class
චුරාදි ගණය ⇒ curādi class
පළමු කොටස ⇒ part one
📘 ව්‍යාකරණ සද්දසින්ධු ⇒ 📘 Vyākaraṇa Saddasindhu (Sinhala)
රූපසිද්ධි සන්නය ⇒ Rūpasiddhi sannaya
සද්දසාරත්ථජාලිනී සන්නය ⇒ Saddasāratthajālinī sannaya
සමන්තපාසාදිකා ව්‍යාඛ්‍යාව ⇒ commentary on Samantapāsādikā
බාලාවතාර වර්ණනාව ⇒ Bālāvatāra commentary
තත්වදීපිකාව ⇒ Tatvadīpikā
පද්‍යාවබෝධිනී ⇒ Padyāvabodhinī
සමන්තකූටවණ්ණනා ව්‍යාඛ්‍යාව ⇒ commentary on Samantakūṭavaṇṇanā
කච්චායන ව්‍යාකරණ ⇒ Kaccāyana grammar
ඇසුරින්. පාළි පාඨය පොත්වල ඇති සැටියෙනි; අර්ථයේ සිංහල මේ ඇප් එකට සකස් කළ එකකි. පදයක් ස්පර්ශ කර තේරුම බලන්න. ⇒ — based on these. The Pāḷi is as it stands in the books; the Sinhala meaning was prepared for this app. Tap a word for its meaning.
පාළි විවරණය ⇒ Pāḷi gloss
— පාළි විවරණය; පදයක් ස්පර්ශ කර තේරුම බලන්න ⇒ — Pāḷi gloss; tap a word for its meaning
— ඉදිරියට යාම ⇒ — going forward
යන අර්ථයි ⇒ is the meaning
`);
RS_EN.tpl.push(
    [/^පි\. ?([\d–\-, ]+)$/, 'p. $1'], [/^රූ\. ?([\d–\-, ]+)$/, 'Rūp. $1'], [/^කාණ්ඩ (\d+)$/, 'vol. $1'], [/^ගාථා ([\d–\-, ]+)$/, 'verse $1'], [/^අංක ([\d–\-, ]+)$/, 'no. $1'], [/^ඡේද ([\d,]+)$/, '$1 passages'],
    [/^උ(\d+)\. ?(.*)$/, m => `Up. ${m[1]}. ${I18n.tr(m[2]).replace(/^උ\d+\. /, '')}`],
    [/^තවත් ([\d,]+)ක් බලන්න$/, 'Show $1 more'], [/^තවත් ගාථා ([\d,]+)ක් බලන්න$/, 'Show $1 more verses'], [/^තවත් පෙළ පාඨ ([\d,]+)ක් බලන්න$/, 'Show $1 more passages of the Canon'], [/^තවත් විග්‍?රහ ([\d,]+)ක් ›$/, '$1 more analyses ›'],
    [/^(📚 )?මේ රූපයට විය හැකි පද (\d+)ක්$/u, (m) => `${m[1] || ''}${m[2]} possible words for this form`],
    [/^මේ පදය ඇප් එකේ ග්‍?රන්ථ සාධනවල (\d+) තැනක ඇත\.$/, 'This word is found in $1 of the app’s book derivations.'],
    [/^මේ රූපය (\d+) ආකාරයකට විය හැක — වාක්‍?යයේ අර්ථය අනුව තෝරන්න:$/, 'This form can be taken in $1 ways — choose by the meaning of the sentence:'],
    [/^පොතේ [“"]?(\S+?)[”"]? ශබ්දය \((\S+)\) අනුව වරනඟා ඇත\. රූපයක් ස්පර්ශ කළ විට එහි සාධනය පෙන්වයි\.$/, 'Declined like the book’s “$1” ($2). Tap a form to see its derivation.'],
    [/^(.*)අට්ඨකථා හා ටීකා සම්පූර්ණ පාඨයෙන් මේ පදය එන ඡේද ([\d,]+)කින්, වැඩියෙන්ම විවරණය කළ ඒවා මුලින්\. පදයක් ස්පර්ශ කර තේරුම බලන්න\.$/, 'From the $2 passages with this word in the full text of the Aṭṭhakathā and Ṭīkā, those that explain it most come first. Tap a word for its meaning.'],
    [/^පෙළ හා පරිවර්තනය: බුද්ධ ජයන්ති ත්‍?රිපිටකය © tipitaka\.lk — CC BY-ND 4\.0; (.*)$/, 'Text and translation: Buddha Jayanti Tipiṭaka © tipitaka.lk — CC BY-ND 4.0; $1'],
    [/^පිටු අංක ද එම මුද්‍?රණයේය\. මුළු ඡේද ([\d,]+)න් තෝරාගත් ([\d,]+)ක් පෙන්වයි\.$/, 'page numbers are of the same edition. Showing $2 passages chosen from $1.'], [/^පිටු අංක ද එම මුද්‍?රණයේය\.$/, 'page numbers are of the same edition.'],
    [/^(📖 )?යෙදෙන තැන් හා පරිවර්තනය බලන්න$/u, m => `${m[1] || ''}See the passages and translation`],
    [/^කිතක පදයකි — √(\S+) ධාතුවෙන් (\S+) ප්‍?රත්‍?යය \((.+?)\) \((.+)\)\.$/, m => `A kitaka word — from the root √${I18n.roman(m[1]).replace(/්/g, '')} with the suffix ${I18n.roman(m[2])} (${I18n.tr(m[3])}) (${I18n.tr(m[4])}).`],
    [/^([ක-ෆ][්-ෟ]?[ක-ෆඅ-ඖ්-ෟං]*) (-|\+)$/, m => `${I18n.roman(m[1])} ${m[2]}`], [/^([ක-ෆ]්)$/, m => I18n.roman(m[1])], [/^([ක-ෆ්-ෟං]+) > ([ක-ෆ්-ෟං]+)$/, m => `${I18n.roman(m[1])} > ${I18n.roman(m[2])}`],
    [/^(\S+) අනුව$/, 'according to $1'], [/^(\S+) බැවින්$/, null]
);
RS_EN.tpl = RS_EN.tpl.filter(x => x[1]);
RS_EN.add(`
විග්‍රහය රූපසිද්ධි සන්නයෙන් ⇒ analysis from the Rūpasiddhi sannaya
විග්‍රහය පොතේ සමාන පදවල නයින් ⇒ analysis by the method of similar words in the book
පොතේ නැති පදයකි. සමාස වර්ගය හා කොටස් ශබ්දකෝෂයෙන් (DPD); විග්‍රහ වාක්‍යය නිසැකව කිව නොහැකි බැවින්, එයත් ලොප් වන විභත්තියත් දක්වා නැත ⇒ This word is not in the book. The compound type and its parts come from the dictionary (DPD). The analytical sentence cannot be stated with certainty, so it and the elided ending are not shown
පොතේ හා ශබ්දකෝෂයේ නැති පදයකි. සමාස වර්ගය නිසැකව කිව නොහැකි බැවින්, විග්‍රහ වාක්‍යයත් ලොප් වන විභත්තියත් දක්වා නැත ⇒ This word is in neither the book nor the dictionary. The compound type cannot be stated with certainty, so the analytical sentence and the elided ending are not shown
අඩවියේ විස්තරය එසේම; රූපසිද්ධියෙන් උපුටාගත් සාධනයක් නොවේ — ග්‍රන්ථය සමඟ සසඳා බලන්න. ⇒ As given on the website; not a derivation quoted from Rūpasiddhi — please compare with the book.
📖 සන්න හා පොත් අනුව අර්ථය ⇒ 📖 Meaning according to the sannas and books
📖 අට්ඨකථා හා ටීකා අනුව අර්ථය ⇒ 📖 Meaning according to the Aṭṭhakathā and Ṭīkā
අට්ඨකථා හා ටීකා අනුව අර්ථය ⇒ Meaning according to the Aṭṭhakathā and Ṭīkā
අට්ඨකථා · ටීකා අනුව ⇒ According to the Aṭṭhakathā and Ṭīkā
📜 අට්ඨකථා · ටීකා අනුව අර්ථ ⇒ 📜 Meanings according to the Aṭṭhakathā and Ṭīkā
පහත පාළි විවරණ අනුව සකස් කළ සිංහල ⇒ Sinhala prepared from the Pāḷi glosses below
බුද්ධ ජයන්ති ත්‍රිපිටක පරිවර්තනය ⇒ Buddha Jayanti Tipiṭaka translation
මේ රූපයට යෙදූ වචන; ස්වයංක්‍රීයව සොයාගත් ⇒ words used for this form; found automatically
තහවුරු කළ පරිවර්තන ඇතුළත් ⇒ includes confirmed translations
නොතහවුරු පරිවර්තනය ⇒ unverified translation
නොතහවුරු ⇒ unverified
AI එක් කළ සිංහල වචන ⇒ Sinhala words added by AI
ග්‍රන්ථයකින් උපුටාගත් ඒවා නොවේ; සසඳා බලන්න ⇒ not quoted from any book; please compare
📖 අට්ඨකථා ⇒ 📖 Aṭṭhakathā
📜 අට්ඨකථා ⇒ 📜 Aṭṭhakathā
📑 ටීකා ⇒ 📑 Ṭīkā
අට්ඨකථා ⇒ Aṭṭhakathā
ටීකා ⇒ Ṭīkā
අටුවා ⇒ Aṭṭhakathā
අටුවා: ⇒ Aṭṭhakathā:
ටීකා: ⇒ Ṭīkā:
අටුවා-ටීකා: ⇒ Aṭṭhakathā–Ṭīkā:
අටුවා-ටීකා ⇒ Aṭṭhakathā–Ṭīkā
පෙළ ⇒ Canon
📜 පෙළ ⇒ 📜 Canon
අර්ථ ⇒ meanings
අර්ථය ⇒ Meaning
අට්ඨකථා-ටීකා දත්ත පූරණය කිරීමට නොහැකි විය. ⇒ The Aṭṭhakathā and Ṭīkā data could not be loaded.
අටුවා-ටීකා දත්ත පූරණය කිරීමට නොහැකි විය. ⇒ The Aṭṭhakathā and Ṭīkā data could not be loaded.
අර්ථ ලැයිස්තුවේ සිංහල තේරුම් මේ ඇප් එකට සකස් කළ ඒවාය. ⇒ The renderings in the list of meanings were prepared for this app.
⏳ පූරණය වෙමින්… ⇒ ⏳ Loading…
එකම රූපයේ ධාතු කිහිපයකි. පදයේ අර්ථයට ගැළපෙන ධාතුව තෝරාගන්න. ⇒ Several roots share this form. Choose the root that fits the meaning of the word.
පාළි පාඨය පොත්වල ඇති සැටියෙනි; අර්ථයේ සිංහල මේ ඇප් එකට සකස් කළ එකකි. පදයක් ස්පර්ශ කර තේරුම බලන්න. ⇒ The Pāḷi is as it stands in the books; the rendering of the meaning was prepared for this app. Tap a word for its meaning.
ධාතු අර්ථවල සිංහල තේරුම් මේ ඇප් එකට සකස් කළ ඒවාය. ⇒ The renderings of the root meanings were prepared for this app.
📗 අභිධානප්පදීපිකාසූචිය — අර්ථය හා නිරුක්තිය ⇒ 📗 Abhidhānappadīpikāsūci — meaning and etymology
අභිධානප්පදීපිකාසූචිය ⇒ Abhidhānappadīpikāsūci
අර්ථය හා නිරුක්තිය ⇒ meaning and etymology
නිපාතරතනාකරය ⇒ Nipātaratanākara
📜 නිපාතරතනාකරය ⇒ 📜 Nipātaratanākara
අර්ථ හා නිදසුන් සම්පූර්ණයෙන් ⇒ Full meanings and examples
පරියත්තිවිසාරදාචරිය ගුණානන්ද හිමි (1931). පාඨය පොතේ ඇති සැටියෙනි. ⇒ Pariyattivisāradācariya Ven. Gunananda (1931). The text is as it stands in the book.
ත්‍රිපිටක පාළියේ මේ පදය එන තැන් — පදය විවරණය කළ තැන් මුලින්, බුද්ධ ජයන්ති සිංහල පරිවර්තනය සමඟ ⇒ Where this word occurs in the Tipiṭaka — passages that explain it first, with the Buddha Jayanti translation (Sinhala)
එක් ශබ්දයක විවිධ අර්ථ අටුවා-ටීකා ආචාර්යයන් උදාහරණ සහිතව දැක්වූ තැන් ⇒ where the teachers of the Aṭṭhakathā and Ṭīkā list the various senses of one word, with examples
ගාථා හා ටීකාව ⇒ verses and Ṭīkā
ගාථා හා ටීකාව. ⇒ verses and Ṭīkā.
අභිධානප්පදීපිකාව ⇒ Abhidhānappadīpikā
තෝරාගත් කොටස්වලට අදාළ විවරණයක් මෙහි නැත. ඉහළ “පෙන්විය යුතු තොරතුරු” හි තවත් කොටස් තෝරන්න. ⇒ There is nothing here for the sections you chose. Tick more sections under “Information to show” above.
සම්පූර්ණ විවරණය කියවන්න ⇒ Read the full explanation
ශබ්දකෝෂ පිටුව › ⇒ Glossary page ›
ධාතුවක් ලෙස: ⇒ As a root:
විදුරුපොල පියතිස්ස මහානායක ස්ථවිරයන් වහන්සේගේ පාරිභාෂික ශබ්දකෝෂය. ⇒ The glossary of technical terms by Ven. Widurupola Piyatissa Mahānāyaka Thera (in Sinhala).
බුරුම භාෂාවෙන් වූ වෙළුම් 23ක මහා ශබ්දකෝෂයේ ඉංග්‍රීසි පරිවර්තනයයි (PM12E). විශ්වාස මට්ටම 7–10 වූ ප්‍රවිෂ්ට පමණි. ⇒ An English translation (PM12E) of the great 23-volume dictionary in Burmese. Only entries with a confidence level of 7–10.
පාළි සටහන් හා මූලාශ්‍ර ⇒ Pāḷi notes and sources
මෙය නිවැරදි අභිධාන ගොනුවක් නොවේ, නැතහොත් ගොනුව අසම්පූර්ණයි. ⇒ This is not a valid dictionary file, or the file is incomplete.
මේ බ්‍රව්සරය පැරණි වැඩියි. බ්‍රව්සරය (හෝ Android System WebView) යාවත්කාලීන කරන්න. ⇒ This browser is too old. Please update the browser (or Android System WebView).
වෙනත් ගොනුවක් තෝරන්න ⇒ Choose another file
ගොනුව තෝරන්න ⇒ Choose the file
🗑 මේ උපාංගයෙන් ඉවත් කරන්න ⇒ 🗑 Remove from this device
⏳ සකසමින්… ⇒ ⏳ Preparing…
තැන්පත් කළ නොහැකි විය. උපාංගයේ ඉඩ ප්‍රමාණය බලා නැවත උත්සාහ කරන්න. ⇒ It could not be stored. Check the free space on the device and try again.
මේ පදය ප්‍රධාන ශබ්දකෝෂයේ නැත; බුරුම අභිධානයේ ඇත. ⇒ This word is not in the main dictionary; it is in the Burmese dictionary.
පොතේ සමාන පදවල නයින් ⇒ by the method of similar words in the book
පොතේ විග්‍රහ නයින් සකස් කළේ; ග්‍රන්ථයකින් උපුටාගත් එකක් නොවේ. ⇒ Built by the book’s method of analysis; not quoted from any book.
පොතේ විග්‍රහ නයින් සකස් කළේ; ග්‍රන්ථයකින් උපුටාගත් එකක් නොවේ ⇒ built by the book’s method of analysis; not quoted from any book
පොතේ නයක් සමඟ සෘජුව නොගැළපෙන අවිධිමත් ශබ්දයකි; රූප ශබ්දකෝෂ රටාව අනුවයි. ⇒ An irregular word that does not directly fit any pattern in the book; the forms follow the dictionary pattern.
රූපයක් ස්පර්ශ කළ විට එහි සාධනය පෙන්වයි. ⇒ Tap a form to see its derivation.
මෙම රූපය රූපසිද්ධියේ නයින් සාධනය කළ නොහැකි බැවින් සාධනයක් දක්වා නැත. ⇒ This form cannot be derived by the method of Rūpasiddhi, so no derivation is shown.
මෙය විකල්ප රූපයකි. ⇒ This is an alternative form.
ලක්ඛණාදි චතුෂ්කය ⇒ The four: characteristic and so on
විශේෂය ⇒ Note
වන්තු / මන්තු ප්‍රත්‍යයාන්ත ⇒ ending in the suffix vantu / mantu
හේතු කර්තෘ (කාරිත) ⇒ causative agent (kārita)
විභත්ති සියල්ලටම “අං” (සූ. 336) ⇒ “aṃ” for all endings (sutta 336)
මේ රූපය ⇒ this form
ශබ්දකෝෂයේ රූප වගුවල නැති, ව්‍යාකරණ රීති අනුව හඳුනාගත් රූපයකි ⇒ a form not in the dictionary’s tables, recognised by grammatical rules
අධිකරණ සාධන ⇒ location noun (adhikaraṇasādhana)
අපාදාන සාධන ⇒ source noun (apādānasādhana)
සාමාන්‍ය හෝ ස්වභාව ලක්ෂණය ⇒ general or specific characteristic
කෘත්‍යය හෝ සම්පත්තිය ⇒ function or achievement
ඵලය හෝ වැටහෙන ආකාරය ⇒ result or manifestation
ආසන්න කාරණය ⇒ proximate cause
පොතේ සාධනයේ පියවර එසේම ⇒ the steps exactly as in the book’s derivation
අකාරාන්ත අබ්‍යයීභාවයෙන් පර විභත්තිවලට අං ආදේශ වේ ⇒ after an abyayībhāva ending in a, the endings are replaced by aṃ
තද්ධිත පදයකි ⇒ a taddhita word
දත්ත පූරණය කිරීමට නොහැකි විය. අන්තර්ජාල සබඳතාව පරීක්ෂා කර නැවත උත්සාහ කරන්න. ⇒ The data could not be loaded. Check your internet connection and try again.
දත්ත පූරණය කිරීමට නොහැකි විය. ⇒ The data could not be loaded.
පාළි පදයක් සිංහල හෝ Roman අකුරින් ලියන්න. ⇒ Type a Pāḷi word in Sinhala or Roman script.
📗 රූපසිද්ධියේ මේ පදය ⇒ 📗 This word in Rūpasiddhi
රූපසිද්ධියේ මේ පදය ⇒ This word in Rūpasiddhi
සන්ධි පදයක් ලෙස ⇒ as a sandhi word
සමාස පදයක් ලෙස ⇒ as a compound
උපසග්ග සහිත පදයක් ලෙස ⇒ as a word with a prefix
🔗 විසන්ධිය / පද බෙදීම ⇒ 🔗 Sandhi split / word division
🤖 AI බෙදීමකි; මූලාශ්‍රවලින් තවම තහවුරු කර නැත. අඩුපාඩුවක් දුටුවොත් පසුව නිවැරදි කෙරේ. ⇒ 🤖 Split by AI; not yet confirmed from the sources. Mistakes will be corrected later.
✅ පරිශීලකයා තහවුරු කළ බෙදීමකි. ⇒ ✅ Split confirmed by the user.
විසන්ධිය / පද බෙදීම ⇒ Sandhi split / word division
බෙදීම් කිහිපයක් විය හැකි බැවින් වාක්‍යාර්ථය අනුව තෝරන්න: ⇒ Several divisions are possible; choose by the meaning of the sentence:
මේ පදය ශබ්දකෝෂයේ තනි පදයක් ලෙස නැත. සන්ධි සූත්‍ර අනුව, සියලු කොටස් ශබ්දකෝෂගත වන ලෙස බෙදා ඇත. ⇒ This word is not in the dictionary as a single word. It has been divided by the sandhi suttas so that every part is in the dictionary.
වෙනත් අර්ථ: ⇒ Other meanings:
📖 සිංහල ශබ්දකෝෂවල අර්ථය ⇒ 📖 Meaning in the Sinhala dictionaries
⚠️ අනුමාන විග්‍රහය ⇒ ⚠️ Guessed analysis
අනුමාන විග්‍රහය ⇒ Guessed analysis
තේරුම දැක්විය නොහැක. ⇒ the meaning cannot be given.
අවසාන අකුරු පොතේ වරනැඟිලි සමඟ සසඳා විය හැකි ව්‍යාකරණය පමණක් පහත දක්වා ඇත. අක්ෂර වින්‍යාසයද පරීක්ෂා කරන්න. ⇒ Only the possible grammar is given below, by comparing the last letters with the book’s paradigms. Please check the spelling too.
දළ අර්ථය: කොටස්වල පළමු අර්ථ ස්වයංක්‍රීයව එක් කළේ; වාක්‍යයට අනුව සකසා ගන්න ⇒ Rough meaning: the first meanings of the parts, joined automatically; adjust it to your sentence
⭐ සම්පූර්ණ පදයේ අර්ථය ⇒ ⭐ Meaning of the whole word
මේ රූපයට විය හැකි පද ⇒ Possible words for this form
← පහත විග්‍රහය ⇒ ← analysed below
ධාතු අර්ථය ⇒ Root meaning
රූප: ⇒ Forms:
බුද්ධ ජයන්ති පරිවර්තනයේ යෙදූ වචන ⇒ Words used in the Buddha Jayanti translation
ශබ්දකෝෂවල අර්ථ ⇒ Dictionary meanings
AI මගින් සකස් කළ අර්ථ ⇒ Meanings prepared by AI
පෙළ පාඨ (බුද්ධ ජයන්ති ත්‍රිපිටකය) ⇒ Passages of the Canon (Buddha Jayanti Tipiṭaka)
[රූපසිද්ධිය] පොතේ පාඨය පමණි. ⇒ [Rūpasiddhi] The book’s text only.
[රූපසිද්ධිය] පොතේ සාධනයේ පියවර එසේම. ⇒ [Rūpasiddhi] The steps exactly as in the book’s derivation.
[රූපසිද්ධිය අනුව] සූත්‍රය හා විග්‍රහය පොතෙනි; පියවර ඒ අනුව පෙළගස්වා ඇත. ⇒ [According to Rūpasiddhi] The sutta and the analysis are from the book; the steps are arranged accordingly.
ශබ්දකෝෂයේ නැති පදයකි; තේරුම දැක්විය නොහැක. අවසාන අකුරු අනුව අනුමාන පමණි: ⇒ This word is not in the dictionary; its meaning cannot be given. Only guesses based on the last letters:
පද බෙදීම හා අර්ථය ⇒ Word division and meaning
⏳ PDF සකසමින්… ⇒ ⏳ Preparing the PDF…
✓ PDF සූදානම් — බෙදාගැනීමට බොත්තම නැවත ඔබන්න. ⇒ ✓ The PDF is ready — press the button again to share it.
✓ PDF සූදානම් — බොත්තම නැවත ඔබන්න. ⇒ ✓ The PDF is ready — press the button again.
PDF එක බාගැනීමට නොහැකි විය. නැවත උත්සාහ කරන්න. ⇒ The PDF could not be downloaded. Please try again.
PDF එක බෙදාගැනීමට නොහැකි විය. නැවත උත්සාහ කරන්න. ⇒ The PDF could not be shared. Please try again.
PDF එක සෑදීමට නොහැකි විය. නැවත උත්සාහ කරන්න. ⇒ The PDF could not be made. Please try again.
✓ අභිධානය ඇතුළත් කළා. ⇒ ✓ Dictionary loaded.
අභිධාන දත්ත මේ උපාංගයෙන් ඉවත් කරන්නද? ⇒ Remove the dictionary data from this device?
✓ ඉවත් කළා. ⇒ ✓ Removed.
පියවර ⇒ Step
සාධන පියවර / ක්‍රියාවලිය ⇒ Derivation step
අදාළ සූත්‍රය / නීතිය ⇒ Sutta / rule applied
සිද්ධ රූපය (අවසන් ඵලය): ⇒ Finished form (result):
අර්ථ හා නිදසුන් ⇒ Meanings and examples
නිරුක්තිය ⇒ Etymology
බුද්ධ නාමය ⇒ name of the Buddha
කරණ / අනුක්ත කර්තෘ (…ගෙන්, …විසින්) ⇒ instrument / agent of a passive (by …, with …)
අපාදාන (…ගෙන්, …කෙරෙන්) ⇒ source (from …)
අපාදාන ⇒ source (from …)
සම්බන්ධ (…ගේ, …යාගේ) ⇒ relation (of …)
සම්ප්‍රදාන (…ට, …පිණිස) ⇒ recipient (to …, for …)
කර්ම (…ව, …ට) ⇒ object
ආධාර (…හි, …කෙරෙහි) ⇒ location (in …, on …)
ආමන්ත්‍රණ (එම්බා …) ⇒ address (“O …”)
නපුංසකලිඞ්ග නාම ⇒ neuter noun
පුල්ලිඞ්ග නාම ⇒ masculine noun
ඉත්ථිලිඞ්ග නාම ⇒ feminine noun
නාම ⇒ noun
වත්තමාන කිතක (මාන / අන්ත) ⇒ present participle (māna / anta)
සන්ධි පදය ⇒ sandhi word
සමාසයෙහි පූර්ව පදය (විභක්ති ලෝපයෙන්) ⇒ first member of a compound (ending elided)
ප්‍රකෘති (මූල) රූපය — විභක්ති යෙදීමට පෙර ⇒ stem form — before any ending is added
ක්‍රියා පදය ⇒ verb
ක්‍රියා විශේෂණ ⇒ adverb
සංඛ්‍යා නාම ⇒ numeral
උපසර්ග යෝග ⇒ with a prefix
මෙම රූපය පොතේ වරනැඟිලි නයෙහි සෘජුව නැත; ශබ්දකෝෂ රූප වගුවට අනුවයි ⇒ this form is not directly in the book’s paradigms; it follows the dictionary’s table
මේ සූත්‍ර අතුරෙන් රූපයට ගැළපෙන විධියෙන් ⇒ by whichever of these suttas fits the form
කඳ සෑදීම ශබ්දකෝෂ නිරුක්තියට අනුවයි ⇒ the stem is formed according to the dictionary etymology
අදාළ ධාතුප්පච්චය විධිය අනුව ⇒ by the relevant rule for root suffixes
ස-ආගමය හා දීර්ඝය ⇒ insertion of s, and lengthening
විකල්ප රූපයකි ⇒ an alternative form
තද්ධිත සාධනය (රූපසිද්ධිය අනුව) ⇒ Taddhita derivation (according to Rūpasiddhi)
තද්ධිත සාධනය ⇒ Taddhita derivation
ශබ්ද විපර්යාසය (ශබ්දකෝෂ නිරුක්තියට අනුව) ⇒ sound change (according to the dictionary etymology)
සන්ධි විධි ⇒ sandhi rules
සමාසාන්ත / සන්ධි වෙනස්කම් සහිතව ⇒ with changes at the end of the compound / in sandhi
ධාත්වන්තයේ හා ප්‍රත්‍යයේ ර කාරයේ ලෝපය ⇒ elision of the root’s final consonant and of the r of the suffix
පොතේ: සංයෝගයක් අන්තයේ ඇති බැවින් වෘද්ධිය නොවේ ⇒ in the book: there is no vuddhi because the root ends in a conjunct
පොතේ නය අනුව ⇒ by the book’s method
ධාතු කඳ: ⇒ Verbal stem:
ධාතු කඳ ⇒ Verbal stem
ධාතු විපර්යාසය (ශබ්දකෝෂ නිරුක්තියට අනුව) ⇒ change in the root (according to the dictionary etymology)
කිච්ච සාධනය (ධාතුව + ප්‍රත්‍යය) ⇒ Kicca derivation (root + suffix)
කිතක සාධනය (ධාතුව + ප්‍රත්‍යය) ⇒ Kitaka derivation (root + suffix)
පොතේ නැති පදයකි. ප්‍රකෘතිය හා ප්‍රත්‍යය ශබ්දකෝෂයෙන් (DPD); පියවර රූපසිද්ධි සූත්‍ර නයින් ඇප් එක ස්වයංක්‍රීයව සකස් කළේ, ගුරුවරයකුගෙන් තහවුරු කරගන්න ⇒ Not in the book. Stem and suffix are from the dictionary (DPD); the steps were put together automatically by the app on the pattern of the Rūpasiddhi suttas. Please check with a teacher
පොතේ නැති පදයකි. ප්‍රකෘතිය හා ප්‍රත්‍යය ශබ්දකෝෂයෙන් (DPD); පියවර රූපසිද්ධි සූත්‍ර නයින් ඇප් එක ස්වයංක්‍රීයව සකස් කළේ, ගුරුවරයකුගෙන් තහවුරු කරගන්න. විග්‍රහ වාක්‍යයක් නොමැති තැන, ප්‍රත්‍යයේ අර්ථය සන්දර්භය අනුව තෝරාගත යුතුය ⇒ Not in the book. Stem and suffix are from the dictionary (DPD); the steps were put together automatically by the app on the pattern of the Rūpasiddhi suttas. Please check with a teacher. Where no analysis sentence (viggaha) is given, choose the sense of the suffix from the context
පොතේ නැති පදයකි. ප්‍රකෘතිය හා ප්‍රත්‍යය ශබ්දකෝෂයෙන් (DPD); පියවර රූපසිද්ධි සූත්‍ර නයින් ඇප් එක ස්වයංක්‍රීයව සකස් කළේ, ගුරුවරයකුගෙන් තහවුරු කරගන්න. ⇒ Not in the book. Stem and suffix are from the dictionary (DPD); the steps were put together automatically by the app on the pattern of the Rūpasiddhi suttas. Please check with a teacher.
පොතේ නැති පදයකි. ප්‍රකෘතිය හා ප්‍රත්‍යය ශබ්දකෝෂයෙන් (DPD); පියවර රූපසිද්ධි සූත්‍ර නයින් ඇප් එක ස්වයංක්‍රීයව සකස් කළේ, ගුරුවරයකුගෙන් තහවුරු කරගන්න. විග්‍රහ වාක්‍යයක් නොමැති තැන, ප්‍රත්‍යයේ අර්ථය සන්දර්භය අනුව තෝරාගත යුතුය. ⇒ Not in the book. Stem and suffix are from the dictionary (DPD); the steps were put together automatically by the app on the pattern of the Rūpasiddhi suttas. Please check with a teacher. Where no analysis sentence (viggaha) is given, choose the sense of the suffix from the context.
තද්ධිත සාධනය (රූපසිද්ධි සූත්‍ර නයින්) ⇒ Taddhita derivation (by the Rūpasiddhi suttas)
🌿 තද්ධිත සාධනය (රූපසිද්ධි සූත්‍ර නයින්) ⇒ 🌿 Taddhita derivation (by the Rūpasiddhi suttas)
කිතක සාධනය (රූපසිද්ධි සූත්‍ර නයින්) ⇒ Kitaka derivation (by the Rūpasiddhi suttas)
🌱 කිතක සාධනය (රූපසිද්ධි සූත්‍ර නයින්) ⇒ 🌱 Kitaka derivation (by the Rūpasiddhi suttas)
කිච්ච සාධනය (රූපසිද්ධි සූත්‍ර නයින්) ⇒ Kicca derivation (by the Rūpasiddhi suttas)
🌱 කිච්ච සාධනය (රූපසිද්ධි සූත්‍ර නයින්) ⇒ 🌱 Kicca derivation (by the Rūpasiddhi suttas)
විභත්තිප්පච්චයන්ත පද සාධනය (රූපසිද්ධි සූත්‍ර නයින්) ⇒ Derivation with a case-like suffix (by the Rūpasiddhi suttas)
🌿 විභත්තිප්පච්චයන්ත පද සාධනය (රූපසිද්ධි සූත්‍ර නයින්) ⇒ 🌿 Derivation with a case-like suffix (by the Rūpasiddhi suttas)
සන්ධිය ශබ්දකෝෂ නිරුක්තියට අනුවයි ⇒ the sandhi follows the dictionary etymology
Andersen හා Smith සංස්කරණය (1921) ඇසුරින් ⇒ based on the edition by Andersen and Smith (1921)
Safari හි පහළ ඇති බෙදාගන්න (Share) අයිකනය ඔබා "Add to Home Screen" තෝරන්න. ⇒ In Safari, press the Share icon at the bottom and choose "Add to Home Screen".
බ්‍රවුසරයේ මෙනුව (⋮) විවෘත කර "Install app" හෝ "Add to Home screen" තෝරන්න. ⇒ Open the browser menu (⋮) and choose "Install app" or "Add to Home screen".
📲 යෙදුම ස්ථාපනය කරන්න ⇒ 📲 Install the app
වෙනත් ⇒ Other
`);

/* ---------- වම් තීරුවේ ඛාණ්ඩ ---------- */
RS_EN.add(`
1. සන්ධිකණ්ඩ ⇒ 1. Sandhikaṇḍa — Sandhi
2. නාමකණ්ඩ ⇒ 2. Nāmakaṇḍa — Nouns
3. කාරකකණ්ඩ ⇒ 3. Kārakakaṇḍa — Syntax
4. සමාසකණ්ඩ ⇒ 4. Samāsakaṇḍa — Compounds
5. තද්ධිතකණ්ඩ ⇒ 5. Taddhitakaṇḍa — Secondary derivatives
6. ආඛ්‍යාතකණ්ඩ ⇒ 6. Ākhyātakaṇḍa — Verbs
7. කිබ්බිධානකණ්ඩ ⇒ 7. Kibbidhānakaṇḍa — Primary derivatives
ආරම්භක ගාථා ⇒ Opening verses
ආරම්භක ගාථා හා සන්නය ⇒ Opening verses with word-by-word gloss
ග්‍රන්ථාරම්භය ⇒ Beginning of the work
පළමු ගාථාව ⇒ Verse 1
දෙවන ගාථාව ⇒ Verse 2
ගාථාවලින් දැක්වෙන කරුණු ⇒ What the verses express
පදයෙන් පද සන්නය: ⇒ Word-by-word gloss:
සංඥා සූත්‍ර ⇒ Naming suttas (saññā)
ස්වර සන්ධි ⇒ Vowel sandhi
පකති සන්ධි ⇒ Pakati sandhi
ව්‍යංජන සන්ධි ⇒ Consonant sandhi
නිග්ගහීත සන්ධි ⇒ Niggahīta sandhi
පුල්ලිඞ්ගං ⇒ Masculine
පුල්ලිඞ්ග පද සාධනය ⇒ Masculine: derivations
ඉත්ථිලිඞ්ගං ⇒ Feminine
ඉත්ථිලිඞ්ග පද සාධනය ⇒ Feminine: derivations
නපුංසකලිඞ්ගං ⇒ Neuter
නපුංසකලිඞ්ග පද සාධනය ⇒ Neuter: derivations
සබ්බනාමං ⇒ Pronouns
සබ්බනාම පද සාධනය ⇒ Pronouns: derivations
අලිඞ්ගනාමං (තුම්හ-අම්හ, සඞ්ඛ්‍යා) ⇒ Genderless nouns (tumha, amha, numerals)
අලිඞ්ගනාම පද සාධනය ⇒ Genderless nouns: derivations
විභත්තිප්පච්චයවිධානං ⇒ Suffixes used as endings
අබ්‍යයපදං (උපසග්ග-නිපාත) ⇒ Indeclinables (prefixes, particles)
කාරක හැඳින්වීම ⇒ Introduction to kāraka
පඨමා — ලිඞ්ගත්ථ ⇒ Nominative — bare noun sense
දුතියා — කම්මකාරක ⇒ Accusative — object
තතියා — කරණ, කත්තු, හෙතු ⇒ Instrumental — instrument, agent, cause
චතුත්ථී — සම්පදානකාරක ⇒ Dative — recipient
පඤ්චමී — අපාදානකාරක ⇒ Ablative — source
ඡට්ඨී — සාමිසම්බන්ධ ⇒ Genitive — possession
සත්තමී — ඔකාසකාරක ⇒ Locative — location
අබ්‍යයීභාව සමාස ⇒ Abyayībhāva compounds
කම්මධාරය සමාස ⇒ Kammadhāraya compounds
දිගු සමාස ⇒ Digu compounds
තප්පුරිස සමාස ⇒ Tappurisa compounds
බහුබ්බීහි සමාස ⇒ Bahubbīhi compounds
ද්වන්ද්ව සමාස ⇒ Dvanda compounds
අබ්‍යයීභාව පද සාධනය ⇒ Abyayībhāva: derivations
කම්මධාරය පද සාධනය ⇒ Kammadhāraya: derivations
දිගු පද සාධනය ⇒ Digu: derivations
තප්පුරිස පද සාධනය ⇒ Tappurisa: derivations
බහුබ්බීහි පද සාධනය ⇒ Bahubbīhi: derivations
ද්වන්ද්ව පද සාධනය ⇒ Dvanda: derivations
අපච්චාර්ථ තද්ධිත ⇒ Taddhita of descent (apacca)
අනේකාර්ථ තද්ධිත ⇒ Taddhita of various senses
භාවාර්ථ තද්ධිත ⇒ Taddhita of state (bhāva)
විසෙසාර්ථ තද්ධිත ⇒ Taddhita of comparison (visesa)
අස්සත්ථි තද්ධිත ⇒ Taddhita of possession (assatthi)
සඞ්ඛ්‍යා තද්ධිත ⇒ Taddhita of number
අබ්‍යය තද්ධිත ⇒ Indeclinable taddhita
අපච්චාර්ථ තද්ධිත පද සාධනය ⇒ Taddhita of descent: derivations
අනේකාර්ථ තද්ධිත පද සාධනය ⇒ Taddhita of various senses: derivations
භාවාර්ථ තද්ධිත පද සාධනය ⇒ Taddhita of state: derivations
විසෙසාර්ථ තද්ධිත පද සාධනය ⇒ Taddhita of comparison: derivations
අස්සත්ථි තද්ධිත පද සාධනය ⇒ Taddhita of possession: derivations
සඞ්ඛ්‍යා තද්ධිත පද සාධනය ⇒ Taddhita of number: derivations
අබ්‍යය තද්ධිත පද සාධනය ⇒ Indeclinable taddhita: derivations
ආඛ්‍යාත හැඳින්වීම ⇒ Introduction to the verb
විභත්ති විධාන ⇒ The verbal endings
ධාතු ආදේශ ලොප විධි ⇒ Root substitution and elision
ධාතු ප්‍රත්‍යය විධි ⇒ Root-class suffixes
ධාතුප්පච්චයන්ත විධි ⇒ Derived stems (dhātuppaccaya)
කිබ්බිධාන හැඳින්වීම ⇒ Introduction to primary derivatives
කිච්චප්පච්චයන්තනය ⇒ Kicca suffixes
තෙකාලික කිතකප්පච්චයන්තනය ⇒ Kitaka suffixes of all three times
අතීතප්පච්චයන්තනය ⇒ Suffixes of the past
තවෙතුනාදිප්පච්චයන්තනය ⇒ Tave, tuna and similar suffixes
වත්තමාන-අනාගතකාලික ප්පච්චයන්තනය ⇒ Suffixes of the present and future
උණාදිප්පච්චයන්තනය ⇒ Uṇādi suffixes
කිතක පද සාධනය ⇒ Kitaka: derivations
සූත්‍ර ඇතුළත් කර නොමැත. ⇒ No suttas have been added.
`);
RS_EN.tpl.push(
    [/^(\S+?)නිකාය (.+)වග්ග (අට්ඨකථා|ටීකා|අභිනවටීකා)$/, m => `${cap(m[1])}nikāya ${cap(m[2])}vagga ${cap(m[3])}`],
    [/^(.+) (අට්ඨකථා|ටීකා|අභිනවටීකා|මහාටීකා|පාළි)$/, m => (/[ැෑේෝශෂඥ]/.test(m[1].replace(/වර්ණනා|පුරාණ-අභිනව/g, '')) || m[1].split(' ').length > 3 ? null : `${cap(m[1])} ${cap(m[2])}`)],
    [/^(\S+නිකාය|\S+පිටක|ධම්මපද|උදාන|ඉතිවුත්තක|සුත්තනිපාත|ථෙරගාථා|ථෙරීගාථා|විමානවත්ථු|පෙතවත්ථු|අපදාන) ([\d.]+)$/, m => `${cap(m[1])} ${m[2]}`],
    [/^(\S+නිකාය|\S+පිටකය|\S+පාළි|\S+දීපනී|\S+දීපනී ටීකා|\S+විභාවිනී|අභිධානප්පදීපිකා|අභිධානප්පදීපිකා ටීකා|සද්දනීති|සද්දනීති පදමාලා|සද්දනීති ධාතුමාලා|පදරූපසිද්ධිය?|රූපසිද්ධි(?:ය|ටීකා)?|බාලාවතාරය?|වුත්තෝදයවණ්ණනා)$/, m => cap(m[1])],
    [/^(\S+?)(කණ්ඩ|වග්ග)$/, m => cap(m[0])],
    [/^කොටස් (\d+)ක්$/, '$1 sections'], [/^(🌱 )?[“"](.+)[”"] ධාතුව — සද්දනීතිය අනුව අර්ථ$/u, m => `${m[1] || ''}The root “${I18n.roman(m[2])}” — meanings according to Saddanīti`],
    [/^(📜 )?නිපාතරතනාකරය — [“"](.+)[”"]$/u, m => `${m[1] || ''}Nipātaratanākara — “${I18n.roman(m[2])}”`],
    [/^මුළු ඡේද ([\d,]+)න් තෝරාගත් ([\d,]+)ක් පෙන්වයි\.$/, 'Showing $2 passages chosen from $1.'], [/^(.*) · විශ්වාස මට්ටම (\d+)\/10$/, '$1 · confidence level $2/10'],
    [/^✓ ඇතුළත් කර ඇත · පද ([\d,]+)$/, '✓ loaded · $1 words'], [/^(.+) — පදය හමු විය$/, '$1 — word found'], [/^← යෙදූ පදයට \((.+)\)$/, '← back to the word entered ($1)'],
    [/^(.*)පොතේ “(\S+?)” ශබ්දය \((\S+)\) අනුව වරනඟා ඇත\.$/, '$1Declined like the book’s “$2” ($3).'],
    [/^(\S+) \(අබ්‍?යයීභාව සමාසය\)$/, '$1 (abyayībhāva compound)'], [/^වෙනත් ග්‍?රන්ථවල දැක්වෙන අයුරු(?: \((\d+)\))?$/, m => `As shown in other books${m[1] ? ` (${m[1]})` : ''}`], [/^සූ\. ?([\d–-]+)$/, 'sutta $1'],
    [/^සූත්‍?රය රූපසිද්ධියෙන්, (.+); පියවර ඒ අනුව පෙළගස්වා ඇත$/, 'the sutta is from Rūpasiddhi, $1; the steps are arranged accordingly'], [/^\[රූපසිද්ධිය අනුව\] සූත්‍?රය පොතෙන්, (.+); පියවර ඒ අනුව පෙළගස්වා ඇත\.$/, '[According to Rūpasiddhi] The sutta is from the book, $1; the steps are arranged accordingly.'],
    [/^ශබ්දකෝෂයේ \(DPD\) මෙය “(.+)” ලෙස ඇතත්, මෙහි ගත්තේ රූපසිද්ධියේ වර්ගයයි\.$/, 'The dictionary (DPD) gives this as “$1”, but the class used here is that of Rūpasiddhi.'],
    [/^(🌱 )?ධාතුවකි: √(.+)$/u, m => `${m[1] || ''}A root: √${I18n.roman(m[2])}`], [/^“(.+)” යනු විභත්ති ගත් පදයක් නොව, පද සෑදෙන ධාතුවකි\.$/, m => `“${I18n.roman(m[1])}” is not an inflected word but a root from which words are formed.`],
    [/^(.+) උදාහරණයකි; ශබ්දකෝෂයේ නැත\.$/, '$1 example; it is not in the dictionary.'], [/^“(.+)” සම්පූර්ණ විග්‍?රහය ›$/, m => `Full analysis of “${I18n.roman(m[1])}” ›`], [/^(.*) ?ප්‍?රකෘතිය “(.+)” \((.+)\) නම්: (.*)$/, m => `${m[1]} if the stem is “${I18n.roman(m[2])}” (${I18n.tr(m[3])}): ${I18n.tr(m[4])}`],
    [/^“(.+)” පදය (.+); දන්නා කොටස්වලට බෙදීමටද නොහැකි විය\. එබැවින්$/, m => `“${I18n.roman(m[1])}” ${/ඉහත/.test(m[2]) ? 'is not in the dictionary (the text of Rūpasiddhi is given above)' : 'is in neither the book derivations nor the dictionary'}, and it could not be divided into known parts. So`],
    [/^“(.+)” හඳුනාගත නොහැකි විය\. අක්ෂර වින්‍?යාසය පරීක්ෂා කරන්න\.$/, m => `“${I18n.roman(m[1])}” could not be recognised. Please check the spelling.`],
    [/^✓ PDF එක බාගත විය: (.*)$/, m => `✓ PDF downloaded: ${m[1]}`], [/^✓ PDF එක Documents ෆෝල්ඩරයේ සුරැකිණි: (.*)$/, m => `✓ PDF saved in the Documents folder: ${m[1]}`],
    [/^1\. “(.+)” ප්‍?රකෘතිය සෑදීම$/, m => `1. Forming the stem “${I18n.roman(m[1])}”`], [/^2\. “(.+)” ප්‍?රකෘතියෙන් විභක්ති රූපය සෑදීම$/, m => `2. Forming the inflected word from the stem “${I18n.roman(m[1])}”`],
    [/^(.+) = පඨමා විභත්තියේ (\S+) \((.+)\)\. විග්‍?රහයේ රූපයේ “(.+)” ලෙස නොපෙනුණත්, ලොප් වන විභත්තිය හඳුනාගැනීමට මෙහි දක්වා ඇත\.$/, m => `${I18n.roman(m[1])} = nominative ${I18n.tr(m[2])} (${I18n.tr(m[3])}). It is not visible as “${I18n.roman(m[4])}” in the analysis, but is given here to show which ending is elided.`], [/^යො = පඨමා විභත්තියේ බහුවචනය \((.+)\)\.$/, m => `yo = nominative plural (${I18n.tr(m[1])}).`],
    [/^වුද්ධිය හා (.+) ආදේශය$/, m => `vuddhi and the substitution of ${I18n.roman(m[1])}`], [/^පොතේ: “(.+)”$/, m => `in the book: “${I18n.roman(m[1])}”`], [/^(.+) සාධනය \(රූපසිද්ධිය\)(.*)$/, m => `${I18n.tr(m[1])} derivation (Rūpasiddhi)${I18n.tr(m[2])}`],
    [/^බුරුමයෙන්: (.+)$/, m => `from Burmese: ${I18n.tr(m[1])}`], [/^අවුරුද්ද$/, 'year']
);
function cap(s) { const r = I18n.roman(s).replace(/^aṭṭhakathā$/, 'Aṭṭhakathā'); return r.charAt(0).toUpperCase() + r.slice(1); }

/* ---------- වාක්‍ය පරිවර්තනය හා AI ---------- */
RS_EN.add(`
⏳ ත්‍රිපිටක පෙළේ සොයමින්… ⇒ ⏳ Searching the Tipiṭaka…
පාළි පෙළ හා සිංහල පරිවර්තනය: බුද්ධ ජයන්ති ත්‍රිපිටකය © ⇒ Pāḷi text and Sinhala translation: Buddha Jayanti Tipiṭaka ©
මෙහි සිංහල පරිවර්තනයක් මූලාශ්‍රයේ නැත. ⇒ The source has no Sinhala translation here.
මේ පිටුවේ අධෝලිපි ⇒ Footnotes on this page
අධෝලිපි: ⇒ Footnotes:
පද සාධනය බැලීමට පදයක් ක්ලික් කරන්න. ⇒ Click a word to see its derivation.
⏳ අට්ඨකථා හා ටීකාවල සොයමින්… ⇒ ⏳ Searching the Aṭṭhakathā and Ṭīkā…
අට්ඨකථා හා ටීකා දත්ත පූරණය කිරීමට නොහැකි විය. අන්තර්ජාල සබඳතාව පරීක්ෂා කරන්න. ⇒ The Aṭṭhakathā and Ṭīkā data could not be loaded. Check your internet connection.
📜 අට්ඨකථා හා ටීකා පෙළේ ඇත ⇒ 📜 Found in the Aṭṭhakathā and Ṭīkā
✓ දුන් පාඨය සම්පූර්ණයෙන්ම හමු විය. ⇒ ✓ The whole passage was found.
මේ ග්‍රන්ථවල සිංහල පරිවර්තනයක් යෙදුමේ නැත; පරිවර්තනය AI මඟින් ලබාගන්න. ⇒ The app has no translation of these books; use the AI translation.
📑 අට්ඨකථා හා ටීකා විවරණය ⇒ 📑 Aṭṭhakathā and Ṭīkā explanation
අට්ඨකථා හා ටීකා විවරණය ⇒ Aṭṭhakathā and Ṭīkā explanation
අට්ඨකථා හා ටීකා විවරණ ⇒ Aṭṭhakathā and Ṭīkā explanations
අට්ඨකථා හා ටීකා පාඨ ⇒ Aṭṭhakathā and Ṭīkā passages
අට්ඨකථා හා ටීකා විවරණය සහිතව ⇒ with the Aṭṭhakathā and Ṭīkā explanation
මේ පාඨයේ පද උපුටා විවරණය කරන ඡේද (ස්වයංක්‍රීයව තෝරාගත්). AI පරිවර්තනයටද මේවා යොදාගනී. ⇒ Passages that quote and explain words of this text (chosen automatically). They are also used for the AI translation.
📜 අට්ඨකථා හා ටීකාවල උපුටා ඇති තැන් ⇒ 📜 Quoted in the Aṭṭhakathā and Ṭīkā
අට්ඨකථා හා ටීකාවල උපුටා ඇති තැන් ⇒ Quoted in the Aṭṭhakathā and Ṭīkā
📖 ත්‍රිපිටක පෙළේ හමු නොවීය ⇒ 📖 Not found in the Tipiṭaka
ත්‍රිපිටකයේ සෙවීමට අවම වශයෙන් පද දෙකක් අවශ්‍යයි. ⇒ At least two words are needed to search the Tipiṭaka.
මේ පාඨය බුද්ධ ජයන්ති ත්‍රිපිටක පෙළේ හෝ අට්ඨකථා හා ටීකා පෙළේ හමු නොවීය (පට්ඨානය මෙහි ඇතුළත් නැත). ⇒ This passage was not found in the Buddha Jayanti Tipiṭaka, the Aṭṭhakathā or the Ṭīkā (the Paṭṭhāna is not included here).
AI පරිවර්තනය ඉහතින් ලබාගන්න. ⇒ Get the AI translation above.
📖 බුද්ධ ජයන්ති පරිවර්තනය ⇒ 📖 Buddha Jayanti translation (Sinhala)
බුද්ධ ජයන්ති පරිවර්තනය ⇒ Buddha Jayanti translation (Sinhala)
✓ දුන් පාඨය ත්‍රිපිටක පෙළේ ඇත. ⇒ ✓ The passage is in the Tipiṭaka.
ගැළපෙන පද තද පාටින් දැක්වේ. සම්පූර්ණ ඡේදයේ පරිවර්තනය මෙහි ඇත. ⇒ Matching words are shown in bold. The translation of the whole passage is given here.
✓ දුන් පාඨය ත්‍රිපිටක පෙළේ ඇත. ගැළපෙන පද තද පාටින් දැක්වේ. සම්පූර්ණ ඡේදයේ පරිවර්තනය මෙහි ඇත. ⇒ ✓ The passage is in the Tipiṭaka. Matching words are shown in bold. The translation of the whole passage is given here.
සිංහල හෝ Roman අකුරින්… ⇒ In Sinhala or Roman script…
යතුරක් නැතිව: පිටපත් කර වෙනත් AI ඇප් එකකට දමන්න ⇒ Without a key: copy this into another AI app
පාළි පාඨය, නීති, පද විග්‍රහය හා අට්ඨකථා/ටීකා විවරණ පිටපත් වේ. එය ඔබ භාවිත කරන AI ඇප් එකක අලවන්න. ⇒ This copies the Pāḷi text, the rules, the word analysis and the Aṭṭhakathā/Ṭīkā explanations. Paste it into any AI app you use.
යතුරක් නැතිව: ඔබේ Claude ගිණුමෙන් පරිවර්තනය කරන්න ⇒ Without a key: translate with your own Claude account
මේ ඇප් එකේ පරිවර්තන උපදෙස්, පද විග්‍රහය හා අට්ඨකථා/ටීකා විවරණ Claude විසින්ම කියවා, ඉහත තේරූ දේ ලියා දෙයි. ⇒ Claude itself reads this app’s translation rules, word analysis and Aṭṭhakathā/Ṭīkā explanations, and writes what you chose above.
පළමු වර පමණක්: ⇒ First time only:
Rupasiddhi සම්බන්ධ කරන්න ↗ ⇒ Connect Rupasiddhi ↗
මේ පාඨය Claude හි විවෘත කරන්න ↗ ⇒ Open this passage in Claude ↗
පාඨය Claude හි ලියැවී නැත්නම් එය අලවන්න (බොත්තම එබූ විට පිටපත් වේ). ⇒ If the text does not appear in Claude, paste it (it is copied when you press the button).
මේ පාඨය දිගු නිසා Claude හි එය නොලියැවේ. බොත්තම එබූ විට පිටපත් වේ; Claude හි පණිවිඩ කොටුවේ Ctrl + V (දුරකථනයේ: Paste) මගින් අලවා යවන්න. ⇒ This text is too long to appear in Claude by itself. The button copies it; in Claude’s message box, paste it with Ctrl + V (on a phone: Paste) and send.
✓ පාඨය පිටපත් කළා. දැන් Claude හි පණිවිඩ කොටුවේ Ctrl + V (දුරකථනයේ: Paste) මගින් අලවා යවන්න. ⇒ ✓ Text copied. Now paste it into Claude’s message box with Ctrl + V (on a phone: Paste) and send.
PDF එකක් ගැනීමට: ⇒ To get a PDF:
පිළිතුර ලැබුණු පසු Claude හි මෙසේ ලියන්න: ⇒ after the answer appears, write this in Claude:
“පාළි පාඨයත් සමඟ මේ පිළිතුර Rupasiddhi හි rs_pdf මෙවලමෙන් PDF කරන්න” ⇒ “Make a PDF of this answer, with the Pāḷi text, using the Rupasiddhi rs_pdf tool”
සම්පූර්ණ විග්‍රහය ⇒ Full analysis
සන්නය, තේරුම, පදච්ඡේදය, පද සම්බන්ධය හා අන්වය ⇒ Gloss, meaning, word division, word relations and prose order
පද සම්බන්ධය හා අන්වය ⇒ word relations and prose order
සන්නය හා තේරුම ⇒ Gloss and meaning
සන්නය හා සිංහල තේරුම පමණයි ⇒ The gloss and the meaning only
තේරුම පමණයි ⇒ Meaning only
සාමාන්‍ය සිංහල තේරුම පමණයි ⇒ The plain meaning only
සන්නය පමණයි ⇒ Gloss only
පදයෙන් පදයට අර්ථය පමණයි ⇒ The word-by-word meaning only
ලබාගන්නා දේ ⇒ What to get
⚠️ ස්වයංක්‍රීය පරීක්ෂාව: මේ පද සන්නයේ එසේම නැත — ⇒ ⚠️ Automatic check: these words are not found as they stand in the gloss —
⚠️ ස්වයංක්‍රීය පරීක්ෂාව: මේ පද පදච්ඡේදයේ ඇතත් අන්වයේ එසේම නැත — ⇒ ⚠️ Automatic check: these words are in the word division but not, as they stand, in the prose order —
. එම තැන් පරීක්ෂා කරන්න, නැත්නම් නැවත ලබාගන්න. ⇒ . Check those places, or get the translation again.
පඨමං කරෙ පදච්ඡෙදං — මුලින්ම පද වෙන් කරන්න ⇒ paṭhamaṃ kare padacchedaṃ — first separate the words
ආදො ක්‍රියා තතො කත්තා — ක්‍රියාව, ඉන්පසු කර්තෘ ⇒ ādo kriyā tato kattā — the verb, then the agent
කර්ම, කරණ, සම්ප්‍රදාන, අවධි, ආධාර ගලපන්න ⇒ Fit in the object, instrument, recipient, source and location
තබ්බිසෙසනං — විශේෂණය විශේෂ්‍යයට යා කරන්න ⇒ tabbisesanaṃ — join each adjective to its noun
අධ්‍යාහාර පද ( ) තුළ දක්වන්න ⇒ Show supplied words in ( )
අන්වයට අනුව සිංහල අර්ථය ලියන්න ⇒ Write the meaning following the prose order
AI වාක්‍යය විග්‍රහ කරමින්… ⇒ The AI is analysing the sentence…
· සාමාන්‍යයෙන් විනාඩියක් පමණ ⇒ · usually about a minute
AI වෙත දුන් විවරණ ග්‍රන්ථ: ⇒ Commentaries given to the AI:
මේ පාඨයට අට්ඨකථා හෝ ටීකා විවරණයක් හමු නොවූ නිසා, AI වෙත දුන්නේ පාඨය හා නීති පමණි. ⇒ No Aṭṭhakathā or Ṭīkā explanation was found for this passage, so the AI was given only the text and the rules.
(තේරූ මොඩලය නොලැබුණු නිසා) ⇒ (because the chosen model was not available)
සරල මොඩලයකි: වැරදි වැඩි විය හැක; ප්‍රධාන මොඩලයක සීමාව අලුත් වූ පසු නැවත ලබාගන්න ⇒ A simpler model: it may make more mistakes; get it again when the limit of a main model is renewed
නොමිලේ සීමාව තුළ නම් වියදමක් නැත; ගෙවන ගිණුමක නම් ⇒ no cost within the free limit; on a paid account
AI පරිවර්තනයකි; වැරදි විය හැක. ⇒ This is an AI translation and may be wrong.
ග්‍රන්ථ සමඟ සසඳන්න. ⇒ Compare it with the books.
අද සීමාව අවසන් ⇒ today’s limit is used up
ඉතිරිය නොදනී ⇒ remaining amount unknown
ආසන්න වශයෙන් ⇒ approximately
අවසන් ⇒ used up
දෛනික සීමාව ⇒ daily limit
ඉතිරි ප්‍රමාණය Google යෙදුම්වලට දන්වන්නේ නැත. එබැවින් මෙහි ගණන් කරන්නේ ⇒ Google does not tell apps how much is left. So what is counted here is only the requests sent
මේ උපාංගයෙන් ⇒ from this device
යැවූ ඉල්ලීම් පමණි; එම යතුර වෙනත් තැනක භාවිත කළොත් සැබෑ ඉතිරිය අඩු විය හැක. ඔබ කිසිවක් ලිවිය යුතු නැත: මුලින් ගන්නේ නොමිලේ ගිණුමක සාමාන්‍ය සීමාවයි, සීමාව ඉක්මවූ විට Google දන්වන නියම අගය ස්වයංක්‍රීයව සටහන් වේ. නියම භාවිතය බැලීමට: ⇒ ; if the same key is used elsewhere, less may really be left. You do not need to enter anything: at first the usual limit of a free account is assumed, and when the limit is passed the exact figure given by Google is recorded automatically. To see the exact usage:
ඔබේම ⇒ With your own
යතුරකින් (නොමිලේ ලබාගත හැක) පරිවර්තනයක්, අන්වයක් හා පද සම්බන්ධයක් මෙතැනම ලබාගන්න. ⇒ key (available free) you can get a translation, prose order and word relations right here.
🤖 AI පරිවර්තනය ලබාගන්න ⇒ 🤖 Get the AI translation
AI පරිවර්තනය ලබාගන්න ⇒ Get the AI translation
නැවත ලබාගන්න ⇒ Get it again
↻ නැවත ලබාගන්න ⇒ ↻ Get it again
නවත්වන්න ⇒ Stop
AI මොඩලය ⇒ AI model
නැත ⇒ none
පිළිතුර ලියමින්… ⇒ Writing the answer…
ත්‍රිපිටක දත්ත පූරණය කිරීමට නොහැකි විය. අන්තර්ජාල සබඳතාව පරීක්ෂා කර නැවත උත්සාහ කරන්න. ⇒ The Tipiṭaka data could not be loaded. Check your internet connection and try again.
PDF එකට ඇතුළත් කරන්න ⇒ Include in the PDF
සිංහල පරිවර්තනය ⇒ Sinhala translation
පරිවර්තනය ⇒ Translation
පාඨය ඇති ග්‍රන්ථය ⇒ Book containing the passage
පාළි පරිවර්තනය ⇒ Pāḷi translation
පාළි පාඨය ⇒ Pāḷi text
පාළි ගාථාව ⇒ Pāḷi verse
සන්නය, පදච්ඡේදය, පද සම්බන්ධය හා අන්වය සහිතව ⇒ with gloss, word division, word relations and prose order
සිංහල තේරුම ⇒ Meaning
✓ පාඨය පිටපත් කළා. Claude හි එය ලියැවී නැත්නම් අලවන්න. ⇒ ✓ Text copied. If it does not appear in Claude, paste it.
පිටපත් කිරීමට නොහැකි විය; පාඨය Claude හි අතින් අලවන්න. ⇒ It could not be copied; please enter the text in Claude by hand.
✓ පිටපත් කළා. දැන් AI ඇප් එකක අලවන්න. ⇒ ✓ Copied. Now paste it into an AI app.
පිටපත් කිරීමට නොහැකි විය. ⇒ It could not be copied.
PDF එකට දැමීමට යමක් තෝරා නැත. ඉහත කොටසක් තෝරන්න, නැත්නම් AI පරිවර්තනය ලබාගන්න. ⇒ Nothing is chosen for the PDF. Choose a part above, or get the AI translation.
PDF එකට දැමීමට පරිවර්තනයක් තවම නැත. පළමුව AI පරිවර්තනය ලබාගන්න. ⇒ There is no translation for the PDF yet. Get the AI translation first.
PDF එකට දැමීමට යමක් තෝරා නැත. ඉහත කොටසක් තෝරන්න. ⇒ Nothing is chosen for the PDF. Choose a part above.
පිටපත් කරන්න ⇒ Copy
📋 පිටපත් කරන්න ⇒ 📋 Copy
Gemini Helium — නොමිලේ සීමාවක් ඇත; ඒවායින් හොඳම ⇒ Gemini Helium — has a free limit; the best of the free ones
Gemini Hydrogen — නොමිලේ සීමාවක් ඇත ⇒ Gemini Hydrogen — has a free limit
Gemini Carbon — වඩාත් බලවත්; ගෙවන ගිණුම් සඳහා ⇒ Gemini Carbon — more powerful; for paid accounts
Claude Opus 5.6 — වඩා නිවැරදි ⇒ Claude Opus 5.6 — more accurate
Claude Sonnet 5.6 — වියදම අඩු ⇒ Claude Sonnet 5.6 — costs less
මෙය පරිපාලක (admin) යතුරකි. සාමාන්‍ය API යතුරක් භාවිත කරන්න. ⇒ This is an admin key. Use an ordinary API key.
යතුර හඳුනාගත නොහැක. Gemini යතුරු “AIza” හෝ “AQ.” ලෙසත්, Claude යතුරු “sk-ant-” ලෙසත් ආරම්භ වේ. ⇒ The key was not recognised. Gemini keys begin with “AIza” or “AQ.”, and Claude keys with “sk-ant-”.
Google මේ යතුර පිළිගත්තේ නැත. අලුත් යතුරක් නම් විනාඩියකින් නැවත උත්සාහ කරන්න. ⇒ Google did not accept this key. If it is a new key, try again in a minute.
යතුර පරීක්ෂා කළ නොහැක. අන්තර්ජාල සබඳතාව බලන්න. ⇒ The key could not be checked. Check your internet connection.
මේ උපාංගයේ යතුර තැබිය නොහැක. ⇒ The key cannot be kept on this device.
නවතා දමන ලදි. ⇒ Stopped.
Google මේ යතුර පිළිගත්තේ නැත. අලුත් යතුරක් නම් විනාඩියකින් නැවත උත්සාහ කරන්න; නැත්නම් වෙනත් යතුරක් දමන්න. ⇒ Google did not accept this key. If it is a new key, try again in a minute; otherwise enter another key.
Gemini භාවිත සීමාව ඉක්මවා ඇත. ටික වේලාවකින් නැවත උත්සාහ කරන්න; නැත්නම් වෙනත් මොඩලයක් තෝරන්න. ⇒ The Gemini usage limit has been passed. Try again in a while, or choose another model.
මේ මොඩලය දැන් නොලැබේ. වෙනත් මොඩලයක් තෝරන්න. ⇒ This model is not available now. Choose another model.
Gemini API ඔබේ රටට / ප්‍රදේශයට ලබාගත නොහැකි බව Google දන්වයි. ⇒ Google says that the Gemini API is not available in your country or region.
Gemini මොඩල සියල්ල දැන් කාර්යබහුලයි. විනාඩි කිහිපයකින් නැවත උත්සාහ කරන්න. ⇒ All the Gemini models are busy now. Try again in a few minutes.
AI පරිවර්තනය ලබාගත නොහැකි විය. ⇒ The AI translation could not be obtained.
AI සේවයට සම්බන්ධ විය නොහැක. අන්තර්ජාල සබඳතාව පරීක්ෂා කරන්න. ⇒ The AI service could not be reached. Check your internet connection.
යතුර පිළිගත්තේ නැත. එය අවලංගු කර හෝ වැරදි විය හැක. යතුර ඉවත් කර නිවැරදි එකක් දමන්න. ⇒ The key was not accepted. It may have been revoked or may be wrong. Remove it and enter a correct one.
ඔබේ API ගිණුමේ මුදල් ශේෂය ප්‍රමාණවත් නැත. Claude Console හි Billing බලන්න. ⇒ Your API account does not have enough credit. See Billing in the Claude Console.
මේ යතුරට මේ මොඩලය භාවිත කිරීමට අවසර නැත. වෙනත් මොඩලයක් තෝරන්න. ⇒ This key may not use this model. Choose another model.
මේ මොඩලය ඔබේ ගිණුමට නොලැබේ. වෙනත් මොඩලයක් තෝරන්න. ⇒ This model is not available to your account. Choose another model.
ඉල්ලීම් වැඩියි. ටික වේලාවකින් නැවත උත්සාහ කරන්න. ⇒ Too many requests. Try again in a while.
AI සේවය දැන් කාර්යබහුලයි. ටික වේලාවකින් නැවත උත්සාහ කරන්න. ⇒ The AI service is busy now. Try again in a while.
මොඩල සියල්ල කාර්යබහුලයි. ටිකකින් නැවත උත්සාහ කරමින්… ⇒ All the models are busy. Trying again shortly…
පිළිතුර සම්පූර්ණ නොවිය හැක. නැවත උත්සාහ කරන්න. ⇒ The answer may be incomplete. Please try again.
AI සේවය පිළිතුරක් දුන්නේ නැත. නැවත උත්සාහ කරන්න. ⇒ The AI service gave no answer. Please try again.
AI සේවය මේ ඉල්ලීමට පිළිතුරු දීම ප්‍රතික්ෂේප කළේය. ⇒ The AI service declined to answer this request.
පිළිතුර දිගු වැඩි නිසා අගින් කැපී ඇත. කෙටි කොටස් වශයෙන් උත්සාහ කරන්න. ⇒ The answer was too long and has been cut off. Try shorter parts.
යතුරක් නැත ⇒ no key
🔑 ඔබේම නොමිලේ Gemini API යතුරක් ලබාගන්නා හැටි ⇒ 🔑 How to get your own free Gemini API key
Google AI Studio විවෘත කරන්න. ⇒ Open Google AI Studio.
ඔබේ Google (Gmail) ගිණුමෙන් පිවිසෙන්න. ⇒ Sign in with your Google (Gmail) account.
නියමවලට එකඟ වන්න. ⇒ Accept the terms.
පළමු වර පමණක් Google හි නියම (Terms of Service) පෙන්වයි. එකඟ වූ විට යතුරක් ඉබේම සෑදී තිබිය හැක; එසේ නම් 4 වන පියවරට යන්න. ⇒ Google shows its Terms of Service the first time only. Once you accept, a key may already have been made for you; if so, go to step 4.
“Create API key” ඔබන්න. ⇒ Press “Create API key”.
ව්‍යාපෘතියක් (project) ඇසුවොත් ලැයිස්තුවේ ඇති එකක් තෝරන්න, නැත්නම් අලුත් එකක් සාදන්න. ⇒ If it asks for a project, choose one from the list or create a new one.
යතුර පිටපත් කරන්න (Copy). ⇒ Copy the key.
එය “AQ.” හෝ “AIza” ලෙස ආරම්භ වන දිගු අකුරු පෙළකි. ⇒ It is a long string of characters that begins with “AQ.” or “AIza”.
මෙහි ආපසු ඇවිත් පහත කොටුවේ අලවන්න. ⇒ Come back here and paste it in the box below.
ඉන්පසු “තබන්න” ඔබන්න. ⇒ Then press “Save”.
නොමිලේ සීමාවට සාමාන්‍යයෙන් බැංකු කාඩ්පතක් අවශ්‍ය නැත. අලුත් යතුරක් ක්‍රියාත්මක වීමට විනාඩියක් පමණ ගත විය හැක; පිළිගත්තේ නැත්නම් විනාඩියකින් නැවත උත්සාහ කරන්න. පාසල් හෝ කාර්යාල ගිණුමකින් යතුරක් සෑදිය නොහැකි නම් පෞද්ගලික Gmail ගිණුමක් භාවිත කරන්න. යතුර මුරපදයක් මෙන් රහසිගතව තබාගන්න; කිසිවෙකුට නොදෙන්න. ⇒ The free limit does not normally need a bank card. A new key can take about a minute to start working; if it is not accepted, try again in a minute. If a school or work account cannot create a key, use a personal Gmail account. Keep the key secret, like a password, and do not give it to anyone.
✨ Gemini හි අසන්න ⇒ ✨ Ask in Gemini
යතුරක් නැතිව: ඔබේ ChatGPT ගිණුමෙන් පරිවර්තනය කරන්න ⇒ Without a key: translate with your own ChatGPT account
ChatGPT වෙත Rupasiddhi එක් කරන ආකාරය ↗ ⇒ How to add Rupasiddhi to ChatGPT ↗
මේ පාඨය ChatGPT හි විවෘත කරන්න ↗ ⇒ Open this passage in ChatGPT ↗
ChatGPT හි ⇒ In ChatGPT, press
ඔබා යවන්න. ⇒ and send.
මේ පාඨය දිගු නිසා ChatGPT හි එය නොලියැවේ. බොත්තම එබූ විට පිටපත් වේ; ChatGPT හි පණිවිඩ කොටුවේ අලවා (Paste) යවන්න. ⇒ This text is too long to appear in ChatGPT by itself. The button copies it; paste it into ChatGPT’s message box and send.
පණිවිඩය ChatGPT හි ලියැවී නැත්නම් එය අලවන්න (බොත්තම එබූ විට පිටපත් වේ). ⇒ If the message does not appear in ChatGPT, paste it (it is copied when you press the button).
Rupasiddhi එක් කළ ගිණුමට ඇතුළු වී සිටිය යුතුයි. මෙවලම නොකැඳවූයේ නම්, කොටුවේ @ ටයිප් කර Rupasiddhi තෝරා නැවත යවන්න. ⇒ You must be logged in to the account where you added Rupasiddhi. If the tool was not called, type @ in the box, choose Rupasiddhi and send again.
✓ පණිවිඩය පිටපත් කළා. දැන් ChatGPT හි පණිවිඩ කොටුවේ අලවා (Paste) යවන්න. ⇒ ✓ Message copied. Now paste it into ChatGPT’s message box and send.
✓ පණිවිඩය පිටපත් කළා. ChatGPT හි එය ලියැවී නැත්නම් අලවන්න. ⇒ ✓ Message copied. If it does not appear in ChatGPT, paste it.
පිටපත් කිරීමට නොහැකි විය; පාඨය ChatGPT හි අතින් අලවන්න. ⇒ It could not be copied; please enter the text in ChatGPT by hand.
ඔබේ Gemini ගිණුම ⇒ Your Gemini account
යතුරක් නැතිව: ඔබේ Gemini ගිණුමෙන් පරිවර්තනය කරන්න ⇒ Without a key: translate with your own Gemini account
මේ ඇප් එකේ පරිවර්තන උපදෙස්, පද විග්‍රහය හා අට්ඨකථා/ටීකා විවරණ Gemini විසින්ම Rupasiddhi මෙවලමෙන් කියවා, ඉහත තේරූ දේ ලියා දෙයි. ⇒ Gemini itself reads this app’s translation instructions, word analysis and commentary passages through the Rupasiddhi tool, and writes what you chose above.
Gemini වෙත Rupasiddhi එක් කරන ආකාරය ↗ ⇒ How to add Rupasiddhi to Gemini ↗
පිටපත් කර Gemini විවෘත කරන්න ↗ ⇒ Copy and open Gemini ↗
Gemini හි පණිවිඩ කොටුවේ @ ටයිප් කර Rupasiddhi තෝරන්න. ඉන්පසු අලවා (Paste) යවන්න. ⇒ In Gemini’s message box, type @ and choose Rupasiddhi. Then paste and send.
පරිගණකයේ Gemini ඇප් එක භාවිත කරන්නේ නම්, එය විවෘත කර එහි අලවන්න. ඔබේ ගිණුමට Rupasiddhi එක් කළ නොහැකි නම්, පහත “වෙනත් ක්‍රම” තුළ ඇති Gemini බොත්තම භාවිත කරන්න. ⇒ If you use the Gemini app on a computer, open it and paste there. If Rupasiddhi cannot be added to your account, use the Gemini button under “Other ways” below.
✓ පිටපත් කළා. Gemini හි Pro තෝරා, @ ටයිප් කර Rupasiddhi තෝරා, අලවා (Paste) යවන්න. ⇒ ✓ Copied. In Gemini, choose Pro, type @, choose Rupasiddhi, then paste and send.
Gemini Pro නිර්දේශිතයි ⇒ Gemini Pro recommended
Gemini හි මොඩල තේරීමෙන් ⇒ In Gemini’s model menu, choose
තෝරන්න. හොඳ පරිවර්තනයක් ලැබෙන්නේ එයිනි. ⇒ — it gives the better translation.
Rupasiddhi සම්බන්ධ නොකර, Gemini හි ⇒ In Gemini, without connecting Rupasiddhi
Free ගිණුම ⇒ Free account
සීමාවට ගැළපෙන සේ විවරණ කෙටි කර යවයි ⇒ Shortens the commentary to fit the limit
Pro ගිණුම (ගෙවන) ⇒ Pro account (paid)
අටුවා-ටීකා හා පද විග්‍රහය කිසිවක් කෙටි නොකර යවයි ⇒ Sends all the commentary and word analysis, nothing shortened
API යතුරක් නැතිව, ඔබේම Gemini ගිණුමෙන් (Free හෝ Pro). උපදෙස් හා මේ පාඨය පිටපත් වී Gemini විවෘත වේ; එහි කොටුවේ අලවා (Paste) යවන්න. ⇒ No API key needed: it uses your own Gemini account (Free or Pro). The instructions and this text are copied and Gemini opens; paste them in its box and send.
පාඨය දිගු නිසා කොටස් කර ඇත. එක් කොටසක පිළිතුර ලැබුණු පසු ඊළඟ කොටස අලුත් චැට් එකක අලවන්න. ⇒ The text is long, so it is split into parts. After the answer to one part, paste the next part in a new chat.
⏳ සකසමින්… ⇒ ⏳ Preparing…
✓ පිටපත් කළා. දැන් Gemini හි කොටුවේ අලවා (Paste) යවන්න. ⇒ ✓ Copied. Now paste it in the Gemini box and send.
Free ගිණුමේ සීමාවට ගැළපෙන සේ විවරණ හා පද විග්‍රහය කෙටි කර ඇත. පාළි පාඨය සම්පූර්ණයි. ⇒ The commentary and word analysis were shortened to fit the limit of a Free account. The Pāḷi text is complete.
Gemini විවෘත නොවූයේ නම් මෙතැන ඔබන්න ↗ ⇒ If Gemini did not open, press here ↗
පාඨය සකස් කළ නොහැකි විය. අන්තර්ජාල සබඳතාව පරීක්ෂා කර නැවත උත්සාහ කරන්න. ⇒ The text could not be prepared. Check your internet connection and try again.
පිටපත් කළ නොහැකි විය. බොත්තම නැවත ඔබන්න. ⇒ It could not be copied. Press the button again.
තබන්න ⇒ Save
වෙනත් යතුරක් (Gemini හෝ Claude) ⇒ Another key (Gemini or Claude)
API යතුර ⇒ API key
තබා ඇති යතුරු ඉවත් කරන්න ⇒ Remove the saved keys
මේ උපාංගයේ මතක තබාගන්න ⇒ Remember on this device
යතුර තැබෙන්නේ මේ උපාංගයේ පමණයි; අදාළ AI සේවයට හැර වෙනත් server එකකට නොයවයි. බෙදාගන්නා පරිගණකයක නම් “මතක තබාගන්න” ඉවත් කරන්න. නොමිලේ Gemini සේවයේදී Google ඔබ යවන පාඨ ඔවුන්ගේ සේවා දියුණු කිරීමට යොදාගනී. ⇒ The key is kept on this device only and is not sent to any server except the AI service concerned. On a shared computer, untick “Remember on this device”. With the free Gemini service, Google uses the text you send to improve its services.
Claude යතුරක් ⇒ A Claude key
ද භාවිත කළ හැක (ගෙවිය යුතුයි). ⇒ can also be used (paid).
AI පරිවර්තන යතුර ⇒ AI translation key
🤖 AI පරිවර්තන යතුර ⇒ 🤖 AI translation key
🤖 AI යතුර ⇒ 🤖 AI key
AI යතුර ⇒ AI key
පරිවර්තනය හා විග්‍රහය ⇒ Translation and analysis
සන්නය හා තේරුම පමණයි ⇒ The gloss and the meaning only
ජයන්ති පරිවර්තනය ⇒ Jayanti translation
අද ⇒ today
හෙට ⇒ tomorrow
පද ⇒ Words
ක්‍රියාව ⇒ Verb
අන්වය අනුව අර්ථය ⇒ Meaning in prose order
ඊළඟ කොටස ⇒ next part
`);
RS_EN.tpl.push(
    [/^✨ Gemini හි අසන්න · කොටස (\d+) \/ (\d+)$/, '✨ Ask in Gemini · part $1 / $2'],
    [/^දුන් පාඨයෙන් (\d+)%ක් (?:මේ ඡේදයට )?ගැළපේ; පාඨ වෙනස්කම් තිබිය හැක\.(?: (.*))?$/, m => `${m[1]}% of the passage matches; there may be variant readings.${m[2] ? ' ' + I18n.tr(m[2]) : ''}`],
    [/^මේ පාඨය ඇති වෙනත් තැන්(?: \((\d+)\))?$/, m => `Other places with this passage${m[1] ? ` (${m[1]})` : ''}`], [/^තැන් (\d+)ක්$/, '$1 places'],
    [/^\) — පාඨය වෙනස් කර නැත(?:; (\S+) දින පිටපත)?\. අට්ඨකථා හා ටීකා: ඡට්ඨසඞ්ගායනා ත්‍?රිපිටකය \(CST\) © (.*), වාණිජ නොවන භාවිතයට\. AI වෙත යවන පද විග්‍?රහය: (.*)$/, m => `) — text unchanged${m[1] ? `; copy of ${m[1]}` : ''}. Aṭṭhakathā and Ṭīkā: Chaṭṭhasaṅgāyanā Tipiṭaka (CST) © ${m[2]}, for non-commercial use. Word analysis sent to the AI: ${m[3]}`],
    [/^; (\S+) දින පිටපත$/, '; copy of $1'],
    [/^පහත ඇත්තේ “(.+)” පිළිතුරයි\. “(.+)” සඳහා “නැවත ලබාගන්න” ඔබන්න\.$/, 'The answer below is for “$1”. For “$2”, press “Get it again”.'],
    [/^පිළිතුර ලියමින්… ?(.*)$/, 'Writing the answer… $1'], [/^ග්‍?රන්ථ සමඟ සසඳන්න\. (.+)$/, 'Compare it with the books. $1'], [/^දළ වියදම ඩොලර් ([\d.]+)$/, 'approximate cost $$$1'],
    [/^· නැවත ලැබෙන්නේ (.+)$/, '· available again $1'], [/^අද නොමිලේ සීමාව අවසන්\. නැවත ලැබෙන්නේ (.+)\.$/, 'Today’s free limit is used up. It is available again $1.'],
    [/^අද ඉල්ලීම් (\d+)ක් ·?$/, '$1 requests today ·'], [/^(?:· )?ඉතිරි (\d+)(?:කි|ක්)?(?: \/ (\d+))?$/, m => `${m[0][0] === '·' ? '· ' : ''}${m[1]}${m[2] ? ` / ${m[2]}` : ''} left`], [/^භාවිත (\d+), සීමාව (\d+)$/, 'used $1, limit $2'],
    [/^මේ පාඨයට ඉල්ලීම් (\d+)ක් අවශ්‍?යයි; (.+) හි ඉතිරිය (.+?)යි\. සීමාව අවසන් වුවහොත් වෙනත් නොමිලේ මොඩලයකට මාරු වේ\.$/, 'This passage needs $1 requests; $2 has $3 left. If the limit is used up, another free model is used.'],
    [/^මේ පාඨය දිගු නිසා ඉල්ලීම් (\d+)ක් වැය වේ\.$/, 'This passage is long and will use $1 requests.'], [/^(.+) දෛනික සීමාව$/, '$1 daily limit'], [/^නොමිලේ සීමාව: (.+)$/, 'Free limit: $1'], [/^අද (.+)$/, 'today $1'], [/^හෙට (.+)$/, 'tomorrow $1'],
    [/^(පෙ|ප)\.ව\. (\d+:\d+)ට$/, m => `at ${m[2]} ${m[1] === 'පෙ' ? 'am' : 'pm'}`], [/^\. සීමාව අලුත් වන්නේ (.+)\.$/, '. The limit is renewed $1.'],
    [/^ඔබන විට පාළි පාඨය, පද විග්‍?රහය(, ජයන්ති පරිවර්තනය)?, අට්ඨකථා\/ටීකා විවරණ හා අන්වය නීති (.+) වෙත යවයි\.$/, m => `When you press this, the Pāḷi text, the word analysis${m[1] ? ', the Jayanti translation' : ''}, the Aṭṭhakathā/Ṭīkā explanations and the rules for prose order are sent to ${m[2]}.`],
    [/^කොටස (\d+) \/ (\d+)$/, 'part $1 / $2'], [/^දිගු පාඨයකි: (.+) විග්‍?රහ කරමින්…$/, 'A long passage: analysing $1…'], [/^⚠️ (.+) සිට ඉතිරි කොටස් පරිවර්තනය වී නැත\.$/, '⚠️ The parts from $1 onwards have not been translated.'],
    [/^\(දෝෂය (.+)\)$/, '(error $1)'], [/^(.+) දැන් නොලැබේ\. (.+) උත්සාහ කරමින්…$/, '$1 is not available now. Trying $2…'], [/^විනාඩියකට දෙන සීමාව ඉක්මවිණි\. තත්පර (\d+)කින් නැවත උත්සාහ කරයි…$/, 'The per-minute limit has been passed. Trying again in $1 seconds…'],
    [/^✓ (.+) යතුර තබා ඇත$/, '✓ $1 key saved'], [/^(🤖 )?AI යතුර: (.+)$/u, m => `${m[1] || ''}AI key: ${I18n.tr(m[2])}`], [/^වාක්‍?යය (\d+)$/, 'Sentence $1'],
    [/^ස්වයංක්‍?රීය පරීක්ෂාව: පදච්ඡේදයේ ඇති මේ පද අන්වයේ එසේම නැත — (.+)\. එම තැන් පරීක්ෂා කරන්න\.$/, 'Automatic check: these words of the word division are not, as they stand, in the prose order — $1. Check those places.'],
    [/^පරිවර්තනය හා විග්‍?රහය: (.+) \(AI\)\. වැරදි තිබිය හැක; ග්‍?රන්ථ සමඟ සසඳන්න\. AI වෙත යැවූ පද විග්‍?රහය: (.+)$/, 'Translation and analysis: $1 (AI). It may contain mistakes; compare it with the books. Word analysis sent to the AI: $2'],
    [/^පාළි පෙළ හා ජයන්ති පරිවර්තනය: බුද්ධ ජයන්ති ත්‍?රිපිටකය (.+)$/, 'Pāḷi text and Jayanti translation: Buddha Jayanti Tipiṭaka $1'], [/^අට්ඨකථා හා ටීකා: ඡට්ඨසඞ්ගායනා ත්‍?රිපිටකය \(CST\) © Vipassana Research Institute — වාණිජ නොවන භාවිතයට\.$/, 'Aṭṭhakathā and Ṭīkā: Chaṭṭhasaṅgāyanā Tipiṭaka (CST) © Vipassana Research Institute — for non-commercial use.']
);

/* ---------- ගාථා විග්‍රහය හා බන්ධනය ---------- */
RS_EN.add(`
ගරු ⇒ heavy
ලහු ⇒ light
ගරු (මත්තා 2) ⇒ heavy (2 mattā)
ලහු (මත්තා 1) ⇒ light (1 mattā)
— වුත්තාලංකාරයේ සලකුණු ක්‍රමය ⇒ — the signs used in Vuttālaṅkāra
හ්‍රස්ව ⇒ short vowel
දීඝ ⇒ long vowel
නිග්ගහීතය පරව ⇒ followed by niggahīta (ṃ)
සංයෝගයට පෙර ⇒ before a conjunct consonant
ඊළඟ පදයේ මුල සංයෝගයට පෙර ⇒ before a conjunct at the start of the next word
පාදාන්ත හ්‍රස්වය (කැමති නම් ගරු) ⇒ short vowel at the end of a line (heavy if wished)
“රිය” හි ඉකාරය වෙනම අක්ෂරයක් ලෙස නොගෙන (“විරි” එක් ගරුවක්) ⇒ the i of “riya” not counted as a separate syllable (“viri” = one heavy)
පාද මුල ලහු දෙකක් එක් ගරුවක් ලෙස ⇒ two light syllables at the start of a line taken as one heavy
වුත්තය ⇒ Metre
🎼 වුත්තය ⇒ 🎼 Metre
යතිය ⇒ Caesura (yati)
යති නියම ⇒ Rules for the caesura
ගණය ⇒ gaṇa
සලකුණු ⇒ Signs
හේතුව ⇒ Reason
අර්ධය ⇒ Half
පූර්වාර්ධය ⇒ First half
අපරාර්ධය ⇒ Second half
පාදාන්තය ⇒ line ending
පාදාන්තය නොගැළපේ ⇒ the line ending does not fit
ආසන්න ⇒ close
සම වුත්ති ⇒ Even metres (samavutti)
සෑම පාදයකම ⇒ every line
විසම පාද ⇒ lines 1 and 3
සම පාද ⇒ lines 2 and 4
අඩ්ඪසම වුත්ති ⇒ Half-even metres (aḍḍhasamavutti)
විසම වුත්ති ⇒ Uneven metres (visamavutti)
මත්තා වුත්ති ⇒ Metres measured by mattā (mattāvutti)
වත්ත ⇒ vatta
උපජාති ⇒ upajāti
වෙතාලීය ජාතිය ⇒ Vetālīya class
මත්තාසමක ජාතිය ⇒ Mattāsamaka class
අරියා ජාතිය ⇒ Ariyā class
අරියා ජාතියේ පූර්වාර්ධයක් ⇒ A first half of the Ariyā class
අරියා ජාතියේ අපරාර්ධයක් ⇒ A second half of the Ariyā class
අරියාගීති අර්ධයක් ⇒ A half-verse of Ariyāgīti
උපජාති ස්වභාවයේ මිශ්‍ර ගාථාවකි ⇒ A mixed verse of the upajāti type
නමක්කාරටීකාවේ එන පාඨය අනුව (ත්ජා ජ්ගා ගරුනා); වුත්තාලංකාරයේ අක්ෂර 10කි ⇒ According to the reading in the Namakkāraṭīkā (tjā jgā garunā); in Vuttālaṅkāra it has 10 syllables
රතු ඉර: ගණ තුනකින් පසු පාදය බෙදෙන තැන (20–21). ⇒ Red line: where the line divides after three gaṇas (20–21).
වුත්තාලංකාරය (වුත්තෝදය වර්ණනාව) ⇒ Vuttālaṅkāra (commentary on Vuttodaya)
වුත්තාලංකාරය ⇒ Vuttālaṅkāra
වුත්තෝදය ⇒ Vuttodaya
සුබෝධාලඞ්කාර ⇒ Subodhālaṅkāra
සුබෝධාලඞ්කාරය ⇒ Subodhālaṅkāra
නමක්කාරටීකා ⇒ Namakkāraṭīkā
ජාතකටීකා ⇒ Jātakaṭīkā
පොතේ පද අරුත හා විස්තරය ⇒ The book’s word meanings and explanation
මේ ගාථාව විග්‍රහ කරන්න › ⇒ Analyse this verse ›
පළමු අර්ධයේ අගය ⇒ end of the first half
සියලු පාද පදයක අවසානයෙන්ම අවසන් වේ. ⇒ Every line ends at the end of a word.
වුත්තයේ නියමිත යති සියල්ල නිවැරදියි. ⇒ All the caesuras required by the metre are correct.
6 වන ගණයේ පළමු ලහුවෙන් පසු ⇒ after the first light syllable of gaṇa 6
7 වන ගණය සබ්බලහු බැවින් 6 වැන්න අගින් ⇒ at the end of gaṇa 6, because gaṇa 7 is all light
5 වන ගණය සබ්බලහු බැවින් 4 වැන්න අගින් ⇒ at the end of gaṇa 4, because gaṇa 5 is all light
මෙහි හ්‍රස්වයකට පසු එන පදමුල සංයෝගයක් ඇතත් එම හ්‍රස්වය ලහු ලෙස ගෙන ඇත (වුත්තෝදය 8–9). ⇒ Here a short vowel stands before a conjunct that begins the next word, but it is counted as light (Vuttodaya 8–9).
මේ ලක්ෂණයටද ගැළපේ: ⇒ It also fits:
පාඨය කෙටි වැඩියි ⇒ The text is too short
වුත්තය තීරණය කිරීමට සම්පූර්ණ ගාථාවක් හෝ අර්ධයක් දෙන්න. ⇒ Give a whole verse, or half of one, so that the metre can be found.
සාමඤ්ඤගාථා ⇒ Sāmaññagāthā (a verse with only the general name)
පොතේ එකදු වුත්තයකට හෝ සම්පූර්ණයෙන් නොගැළපේ. ⇒ It does not fully fit any metre in the book.
ළඟම වුත්තය: ⇒ Closest metre:
ඔබ බැඳි ගාථාවක් නම් “ගාථා බන්ධනය” යටතේ නිවැරදි කරන්න. ලිවීමේ දෝෂ හෝ පාද වෙන් කිරීමද පරීක්ෂා කරන්න. ⇒ If you composed this verse, correct it under “Verse composition”. Check the spelling and the division into lines too.
එක් එක් අක්ෂරය ගරු හෝ ලහු වීමට හේතුව ⇒ Why each syllable is heavy or light
නියමය: වුත්තෝදය 7–8. ⇒ Rule: Vuttodaya 7–8.
නියමය: වුත්තෝදය 10; සුබෝධාලඞ්කාර 48–53. ⇒ Rules: Vuttodaya 10; Subodhālaṅkāra 48–53.
විග්‍රහයක් හමු නොවීය ⇒ no analysis found
පරිවර්තන දත්ත පූරණය කිරීමට නොහැකි විය. අන්තර්ජාල සබඳතාව පරීක්ෂා කරන්න. ⇒ The translation data could not be loaded. Check your internet connection.
⏳ ත්‍රිපිටක පෙළේ හා අටුවා ටීකාවල සොයමින්… ⇒ ⏳ Searching the Tipiṭaka, Aṭṭhakathā and Ṭīkā…
වුත්තය, ගරු ලහු, ගණ හා යතිය ⇒ Metre, heavy and light, gaṇas and caesura
ඉහත AI පරිවර්තනය ලබාගෙන ඇත්නම් එයද ඇතුළත් වේ. ⇒ The AI translation above is included too, if you have got it.
ගාථා විග්‍රහය ⇒ Verse analysis
ගාථා බන්ධනය ⇒ Verse composition
රූපසිද්ධි සංහිතා — ගාථා විග්‍රහය ⇒ Rūpasiddhi Saṃhitā — Verse analysis
පද විග්‍රහය: Digital Pāḷi Dictionary © Bodhirasa Bhikkhu (CC BY-NC-SA 4.0), පාලි-සිංහල ශබ්දකෝෂ (CC BY-NC-ND 4.0). ⇒ Word analysis: Digital Pāḷi Dictionary © Bodhirasa Bhikkhu (CC BY-NC-SA 4.0), Pāḷi–Sinhala dictionaries (CC BY-NC-ND 4.0).
AI පරිවර්තනය අවසන් වන තෙක් රැඳී, නැවත ඔබන්න. ⇒ Wait until the AI translation is finished, then press again.
පහසුවෙන් පටන් ගන්න ⇒ An easy start
පථ්‍යාවත්තං (අක්ෂර 8) ⇒ pathyāvattaṃ (8 syllables)
මත්තාසමකාදිය (39–44) ⇒ mattāsamaka and related (39–44)
මත්තා 16; අග ගරු ⇒ 16 mattā; heavy at the end
මත්තා 30: මත්තා 4 බැගින් ගණ 7ක් හා ගරුවක්. ඔත්තේ ගණ ජගණ නොවේ; 6 වැන්න ජගණ හෝ ලහු 4 ⇒ 30 mattā: seven gaṇas of 4 mattā each and one heavy. Odd gaṇas are not ja; the 6th is ja or four light
මත්තා 27: 6 වන ගණය වෙනුවට එක් ලහුවක් පමණි; ඔත්තේ ගණ ජගණ නොවේ ⇒ 27 mattā: a single light syllable in place of gaṇa 6; odd gaṇas are not ja
අවශ්‍ය ⇒ required
ඔබේ ⇒ yours
අවසාන හ්‍රස්වය ගරු වීමට ඊළඟ පදය සංයෝගයකින් ආරම්භ විය යුතුය. ⇒ For the last short vowel to be heavy, the next word must begin with a conjunct.
✓ පාදය නිවැරදියි · ⇒ ✓ The line is correct ·
✓ පාදය නිවැරදියි ⇒ ✓ The line is correct
මීළඟ තැනට ගැළපේ ⇒ fits the next place
ඊළඟ පදය සංයෝගයකින් ඇරඹේ නම් ගැළපේ ⇒ fits if the next word begins with a conjunct
මීළඟ තැනට නොගැළපේ ⇒ does not fit the next place
ගැළපේ ⇒ fits
නොගැළපේ ⇒ does not fit
ඊළඟ පදය සංයෝගයකින් ඇරඹේ නම් ⇒ if the next word begins with a conjunct
. පදය ඔබන විට පාදයට එක් වේ. ⇒ . Tap a word to add it to the line.
අභිධානප්පදීපිකාවේ මේ පදය හමු නොවීය. ⇒ This word was not found in the Abhidhānappadīpikā.
එකම ගාථාවේ වෙනත් අර්ථ ඇති පදද තිබිය හැක. අර්ථයත්, විභක්තියත් ඔබ තෝරාගත යුතුය; මෙහි බලන්නේ ගරු ලහු පමණි. ⇒ The same verse may contain words with other meanings. You must choose the meaning and the case yourself; only heavy and light are checked here.
ලියූ පදය: ⇒ Word entered:
✍️ 1. වුත්තය තෝරන්න ⇒ ✍️ 1. Choose a metre
✍️ 2. පාද බඳින්න ⇒ ✍️ 2. Compose the lines
📚 3. ගැළපෙන පද සොයන්න ⇒ 📚 3. Find words that fit
1. වුත්තය තෝරන්න ⇒ 1. Choose a metre
2. පාද බඳින්න ⇒ 2. Compose the lines
3. ගැළපෙන පද සොයන්න ⇒ 3. Find words that fit
කැමති එකක්. උඩ පේළිය අවශ්‍ය රටාව, යට පේළිය ඔබේ අක්ෂරවල බර. ⇒ either. The upper row is the required pattern; the lower row is the weight of your syllables.
මුළු ගාථාව විග්‍රහ කරන්න ⇒ Analyse the whole verse
මකන්න ⇒ Clear
පදයක් ලියන්න. අභිධානප්පදීපිකාවේ සමානාර්ථ පද, ඒවායේ ගරු ලහු සමඟ ලැබේ. පදය එක් වන්නේ ඔබ අවසන් වරට ලියූ පාදයටයි. ⇒ Type a word to get its synonyms from the Abhidhānappadīpikā with their heavy and light syllables. A word is added to the line you wrote in last.
🛠️ වෘත්තය රැකීමේ විධි (ඡන්දානුරක්ඛණ) ⇒ 🛠️ Ways to keep the metre (chandānurakkhaṇa)
වෘත්තය රැකීමේ විධි (ඡන්දානුරක්ඛණ) ⇒ Ways to keep the metre (chandānurakkhaṇa)
අර්ථය නොවෙනස්ව ගරු ලහු ගළපා ගැනීමට ග්‍රන්ථවල පෙන්වා ඇති විධි. ලකුණු කළ තැන්වල පමණක්, පරෙස්සමින් යොදන්න. ⇒ Methods shown in the books for adjusting heavy and light without changing the meaning. Use them with care, and only where the books allow.
රූපසිද්ධි සූත්‍රය ⇒ Rūpasiddhi sutta
පාද කොමාවකින් හෝ පේළියකින් වෙන් කරන්න. සිංහල හෝ Roman අකුරින්… ⇒ Separate the lines with commas or new lines. In Sinhala or Roman script…
පාළි ගාථාවක් ලියන්න / අලවන්න ⇒ Type or paste a Pāḷi verse
ගාථාව විග්‍රහ කරන්න ⇒ Analyse the verse
පාලි භාෂාවතරණය අඩවිය ⇒ the Pāli Bhāṣāvataraṇaya website
වුත්ත නියම හා විස්තර: වුත්තාලංකාරය (වුත්තෝදය වර්ණනාව) — ⇒ Metre rules and explanations: Vuttālaṅkāra (commentary on Vuttodaya) —
. තවත් මූලාශ්‍ර: වුත්තෝදය පාළි, සුබෝධාලඞ්කාරය (යති), නමක්කාරපාළි හා නමක්කාරටීකා (උදාහරණ, ඡන්දානුරක්ඛණ), පදරූපසිද්ධි, සද්දනීති, ජාතකටීකා, අභිධානප්පදීපිකා — ඡට්ඨසඞ්ගායනා පෙළ © Vipassana Research Institute. වුත්තය හඳුනාගන්නේ ස්වයංක්‍රීයවයි. ⇒ . Other sources: Vuttodaya, Subodhālaṅkāra (caesura), Namakkārapāḷi and Namakkāraṭīkā (examples, keeping the metre), Padarūpasiddhi, Saddanīti, Jātakaṭīkā, Abhidhānappadīpikā — Chaṭṭhasaṅgāyanā text © Vipassana Research Institute. The metre is recognised automatically.
වුත්තයක් තෝරා, පාදයෙන් පාදය ලියන්න. ලියන විටම ගරු ලහු පරීක්ෂා වේ. ⇒ Choose a metre and write line by line. Heavy and light are checked as you type.
පොතේ පෙළ පූරණය කිරීමට නොහැකි විය; වුත්තය හඳුනාගැනීම පමණක් පෙන්වයි. ⇒ The book’s text could not be loaded; only the recognition of the metre is shown.
ලියූ පාද සියල්ල මකන්නද? ⇒ Clear all the lines you have written?
පළමුව සියලු පාද ලියන්න. ⇒ Write all the lines first.
✓ ගාථාව පිටපත් කළා. ⇒ ✓ Verse copied.
පළමු අක්ෂරයට පසු සගණයකි ⇒ a sa-gaṇa after the first syllable
පළමු අක්ෂරයට පසු නගණයකි ⇒ a na-gaṇa after the first syllable
6 වන ගණය වෙනුවට එක් ලහුවක් විය යුතුය (17) ⇒ there must be a single light syllable in place of gaṇa 6 (17)
6 වන ගණය ජගණයක් හෝ ලහු හතරක් විය යුතුය (17) ⇒ gaṇa 6 must be ja or four light syllables (17)
7 වන ගණයෙන් පසු ඇත්තේ එක් ගරුවක් පමණි ⇒ only one heavy syllable may follow gaṇa 7
සම පාදයේ මුල නොකඩවා ලහු හයක් නොයෙදේ (29) ⇒ lines 2 and 4 may not begin with six light syllables in a row (29)
පාදාන්තයේ ගණ රටාව නොගැළපේ ⇒ the gaṇa pattern at the end of the line does not fit
මත්තා 16ක් ඇත; නමුත් 39–43 ලක්ෂණයක් නැත (9 වන මත්තාව ලහු විය යුතුය) ⇒ there are 16 mattā, but none of the features of 39–43 (the 9th mattā must be light)
මත්තා 16 ඉක්මවයි ⇒ more than 16 mattā
∪ = ගරු (මත්තා 2), − = ලහු (මත්තා 1); වුත්තාලංකාරයේ සලකුණු ක්‍රමය. තද අකුරින්: නොගැළපෙන අක්ෂර. ⇒ ∪ = heavy (2 mattā), − = light (1 mattā); the signs used in Vuttālaṅkāra. In bold: syllables that do not fit.
මුල් අක්ෂර 4 ⇒ first 4 syllables
✓ සියලු පාද පදයක අවසානයෙන්ම අවසන් වේ. ⇒ ✓ Every line ends at the end of a word.
හ්‍රස්වය දීර්ඝ කිරීම ⇒ Lengthening a short vowel
දීර්ඝය හ්‍රස්ව කිරීම ⇒ Shortening a long vowel
ව්‍යඤ්ජනය ද්විත්ව කිරීම ⇒ Doubling a consonant
නිග්ගහීතය ලොප් කිරීම ⇒ Dropping the niggahīta
ස්වරයට පෙර නිග්ගහීතය ලොප් කර සන්ධි කිරීම (අක්ෂරයක් අඩු වේ) ⇒ Dropping the niggahīta before a vowel and joining (one syllable fewer)
ම, ර ආදි ආගම යෙදීම (සන්ධියෙන් අක්ෂරයක් අඩු නොවී පවතී) ⇒ Inserting m, r and so on (so that no syllable is lost through sandhi)
සන්ධිය කිරීම හෝ නොකිරීම තේරීම ⇒ Choosing whether to make the sandhi or not
නිග්ගහීතය ආගම කිරීම ⇒ Inserting a niggahīta
ද්විත්ව ව්‍යඤ්ජනයෙන් එකක් ලොප් කිරීම ⇒ Dropping one of a doubled consonant
පදයක කොටසක් ලොප් කිරීම ⇒ Dropping part of a word
පද පිළිවෙළ මාරු කිරීම ⇒ Changing the order of the words
වචන හෝ විභක්ති විපල්ලාසය ⇒ Change of number or case
ගාථා පාදයේ අවසානයෙහිද, විශේෂයෙන් ගාථා අර්ධයේ අවසානයෙහිද යතිය තිබිය යුතුය. පදයක් මැද යතිය යෙදිය හැක්කේ එහි දෙපසම අක්ෂර එකකට වඩා ඇත්නම් පමණි: චාමී-කරවණ්ණං හරි; සිඤ්ච-තීව වැරදියි. ⇒ There must be a caesura at the end of a line, and above all at the end of a half-verse. It may fall inside a word only if there is more than one syllable on each side: cāmī-karavaṇṇaṃ is right; siñca-tīva is wrong.
විභක්ති ලෝපයෙන් සන්ධි වූ ස්වරය පෙර පදයේ අවසානය ලෙස ගැනේ (සබ්බො-පමාතීතං); විභක්ති ලෝප නොවූ තැන පසු පදයේ මුල ලෙස ගැනේ (පත්ත-ස්සොපමා). යකාරාදි ආදේශද පසු පදයේ මුලට අයත්ය (වන්දා-ම්‍යනන්තමතිං). ⇒ A vowel joined after the elision of a case ending counts as the end of the first word (sabbo-pamātītaṃ); where the ending is not elided it counts as the beginning of the next word (patta-ssopamā). Substitutes such as y also belong to the beginning of the next word (vandā-myanantamatiṃ).
ච, ව ආදි නිපාත පෙර පදයටම බැඳේ; ඒවායින් පසුව යතිය තබන්න. ප ආදි උපසර්ග පසු පදයට බැඳේ; ඒවාට පෙර යතිය තබන්න. ⇒ Particles such as ca and va belong to the preceding word, so place the caesura after them. Prefixes such as pa belong to the following word, so place the caesura before them.
`);
RS_EN.tpl.push(
    [/^අක්ෂර (\d+)(?: \((\S+)\))? · මත්තා (\d+)(.*)$/, m => `${m[1]} syllables${m[2] ? ` (${I18n.roman(m[2])})` : ''} · ${m[3]} mattā${I18n.tr(m[4])}`], [/^අක්ෂර (\d+)$/, '$1 syllables'], [/^අක්ෂර (\d+) \/ (\d+)(.*)$/, m => `${m[1]} / ${m[2]} syllables${I18n.tr(m[3])}`], [/^අක්ෂර (\d+) \((\S+)\)$/, m => `${m[1]} syllables (${I18n.roman(m[2])})`],
    [/^මත්තා (\d+)$/, '$1 mattā'], [/^මත්තා (\d+) \/ (\d+)(.*)$/, m => `${m[1]} / ${m[2]} mattā${I18n.tr(m[3])}`], [/^(\d+) පාදය(:?)$/, 'Line $1$2'], [/^(\d+) පාදය: (.+)$/, m => `line ${m[1]}: ${I18n.tr(m[2])}`], [/^(\d+) පාදය (\S)කාර$/, m => `line ${m[1]}: ${I18n.roman(m[2])}`], [/^(\d+) පාදයේ අගය$/, 'end of line $1'],
    [/^(\d+) පාදයට:$/, 'For line $1:'], [/^(පූර්වාර්ධය|අපරාර්ධය)ට:$/, m => `For the ${m[1][0] === 'ප' ? 'first' : 'second'} half:`],
    [/^(\d+) පාදයේ (\d+) වන අක්ෂරයෙන් පසු$/, 'line $1, after syllable $2'], [/^(විසම පාද|සම පාද|සෑම පාදයකම): ([\u0d80-\u0dff\s]+)$/, m => `${I18n.tr(m[1])}: ${I18n.roman(m[2])}`],
    [/^((?:✓ |⚠️ )?)(.+): පදයේ අවසානයේම ය\.$/, m => `${m[1]}${I18n.tr(m[2])}: exactly at the end of a word.`], [/^((?:✓ |⚠️ )?)(.+): පදයක් මැදට වැටේ; දෙපසම අක්ෂර එකකට වඩා ඇති බැවින් වරදක් නොවේ\.$/, m => `${m[1]}${I18n.tr(m[2])}: falls inside a word; this is not a fault, as there is more than one syllable on each side.`],
    [/^((?:✓ |⚠️ )?)(.+): පදයක් මැදට වැටේ, එක් පසක ඇත්තේ එක් අක්ෂරයකි \(යතිහීන දෝෂයකි\)\.$/, m => `${m[1]}${I18n.tr(m[2])}: falls inside a word, with only one syllable on one side (the fault called yatihīna).`],
    [/^ගාථාව (\d+) · (.+)$/, 'Verse $1 · $2'], [/^ගාථාව (\d+): (.+)$/, 'Verse $1: $2'], [/^මේ වුත්තයේ උදාහරණ ගාථා \((\d+)\)$/, 'Example verses in this metre ($1)'], [/^(?:— )?වුත්තෝදය ([\d–-]+)$/, 'Vuttodaya $1'],
    [/^(⚠️ )?අක්ෂර දෙකක් එකක් ලෙස ගෙන ඇත: (.+)\. පොතේ උදාහරණවල \(67, 127\) ක්‍?රමය මෙයයි\.$/u, m => `${m[1] || ''}Two syllables are counted as one: ${I18n.tr(m[2])}. This is the method of the book’s examples (67, 127).`],
    [/^(⚠️ )?([\d, ]+) පාදයේ පළමු අක්ෂරයට පසු සගණයක් හෝ නගණයක් ඇත\. වත්තයේ සාමාන්‍?ය නියමයට \(118\) එය නොගැළපේ; ගාථාව වෙනස් නොකර එසේම තැබිය යුතුය \(128\)\.$/u, m => `${m[1] || ''}Line ${m[2]} has a sa- or na-gaṇa after the first syllable. That does not fit the general rule for vatta (118); the verse must be left as it stands and not altered (128).`],
    [/^\((\d+)\)\. නොගැළපෙන අක්ෂර (\d+)ක් පහත (?:රතුවෙන්|තද අකුරින්) පෙන්වා ඇත\.$/, '($1). $2 syllables that do not fit are marked below.'], [/^\((\d+)\)\.$/, '($1).'], [/^නොගැළපෙන අක්ෂර (\d+)ක් පහත (?:රතුවෙන්|තද අකුරින්) පෙන්වා ඇත\.$/, '$1 syllables that do not fit are marked below.'],
    [/^උපජාති ස්වභාවයේ මිශ්‍?ර ගාථාවකි\.(?: (.+))?$/, m => `A mixed verse of the upajāti type.${m[1] ? ' ' + I18n.tr(m[1]) : ''}`], [/^ළඟම වුත්තය: (\S+) \((\d+)\)\.(?: (.+))?$/, m => `Closest metre: ${I18n.roman(m[1])} (${m[2]}).${m[3] ? ' ' + I18n.tr(m[3]) : ''}`],
    [/^වත්ත ජාතියට \(118–127\) සමීපයි\. (.+)\.$/, m => `Close to the vatta class (118–127). ${m[1].split('; ').map(I18n.tr).join('; ')}.`], [/^(?:(\S+) )?\((\d+)\) වුත්තයට සමීපයි\. (.+)\.$/, m => `${m[1] ? I18n.roman(m[1]) + ' ' : ''}(${m[2]}): close to this metre. ${m[3].split('; ').map(I18n.tr).join('; ')}.`],
    [/^මුල මත්තා (\d+)ක් \((\d+)ක් විය යුතුය\)$/, '$1 mattā at the start (should be $2)'], [/^අක්ෂර (\d+)ක් \(8ක් විය යුතුය\)$/, '$1 syllables (should be 8)'], [/^මුල මත්තා (\d+)$/, 'first $1 mattā'], [/^අග (ගරු|ලහු)$/, 'last: $1'], [/^සලකුණු: (.+)$/, 'Signs: $1'],
    [/^අක්ෂර 8\. මුල් අක්ෂර 4න් පසු (\S+)ගණය \((.+)\); පළමු අක්ෂරයට පසු සගණ, නගණ නොයෙදේ$/, m => `8 syllables. After the first 4 syllables, ${I18n.roman(m[1])}-gaṇa (${m[2]}); no sa- or na-gaṇa after the first syllable`],
    [/^([\u0d80-\u0dff ]+) · යතිය: ([\d, ]+) අක්ෂරවලින්$/, m => `${I18n.roman(m[1])} · caesura after groups of ${m[2]} syllables`], [/^මුලින් මත්තා (\d+)( \(නොකඩවා ලහු හයක් නැතිව\))?, අගින් (.+)$/, m => `${m[1]} mattā at the start${m[2] ? ' (without six light syllables in a row)' : ''}, ending in ${m[3]}`],
    [/^(\S+) \((\d+)\) — අක්ෂර (\d+)$/, m => `${I18n.roman(m[1])} (${m[2]}) — ${m[3]} syllables`], [/^(✓ පාදය නිවැරදියි · )?පාදාන්තයට පෙර මත්තා (\S+) \/ (\d+)(.*)$/, m => `${m[1] ? '✓ The line is correct · ' : ''}${m[2]} / ${m[3]} mattā before the line ending${I18n.tr(m[4])}`],
    [/^(✓ පාදය නිවැරදියි · )(.+)$/, m => `✓ The line is correct · ${I18n.tr(m[2])}`], [/^ඊළඟට: (.+)$/, 'next: $1'], [/^(\d+) වන අක්ෂරයෙන් පසු යතිය පදයක් මැදට වැටේ; එක් පසක ඇත්තේ එක් අක්ෂරයකි$/, 'the caesura after syllable $1 falls inside a word, with only one syllable on one side'],
    [/^(\d+) වන අක්ෂරය (ගරු|ලහු) විය යුතුය; “(.+)” (ගරු|ලහු) \((.+)\)$/, m => `syllable ${m[1]} must be ${I18n.tr(m[2])}; “${I18n.roman(m[3])}” is ${I18n.tr(m[4])} (${I18n.tr(m[5])})`], [/^අක්ෂර (\d+)ක් වැඩියි$/, '$1 syllables too many'], [/^පළමු අක්ෂරයට පසු (සගණයක්|නගණයක්) නොයෙදේ \(118\)$/, m => `no ${m[1][0] === 'ස' ? 'sa' : 'na'}-gaṇa may come after the first syllable (118)`],
    [/^(\d+) වන ගණය මත්තා හතරකින් නොකැපේ$/, 'gaṇa $1 does not divide at four mattā'], [/^(\d+) වන ගණය ජගණය නොවිය යුතුය \(17\)$/, 'gaṇa $1 must not be ja (17)'], [/^මුල මත්තා (\d+)කි; (\d+)ක් විය යුතුය$/, '$1 mattā at the start; there should be $2'],
    [/^ගණ තුනකින් පසු පාදය බෙදෙන්නේ (\d+) වන අක්ෂරයෙන් පසුවයි \(20–21\)\.$/, 'The line divides after three gaṇas, after syllable $1 (20–21).'], [/^(\d+)\. (\S+ගණ|ගරු|ලහු)$/, m => `${m[1]}. ${I18n.tr(m[2])}`], [/^([මනභයජසරත])ගණ$/, m => `${I18n.roman(m[1])}-gaṇa`],
    [/^මූලාශ්‍?ර: (.+), වුත්තෝදය, සුබෝධාලඞ්කාරය \(යති\), නමක්කාරපාළි හා ටීකා \(උදාහරණ\)\. වුත්තය හඳුනාගත්තේ රූපසිද්ධි ඇප් එකේ ස්වයංක්‍?රීය එන්ජිමෙනි\.$/, 'Sources: $1, Vuttodaya, Subodhālaṅkāra (caesura), Namakkārapāḷi and its Ṭīkā (examples). The metre was recognised by the Rūpasiddhi app’s automatic engine.'],
    [/^(PDF එකට දැමීමට යමක් තෝරා නැත)\.$/, 'Nothing is chosen for the PDF.']
);
/* එක් එක් වුත්තයේ නියමය ඉංග්‍රීසියෙන්: ගණ රටා js/vutta.js (Vutta.SAMA, ADDHA) වෙතින්; ඉතිරිය වුත්තෝදය ගාථා අනුව මේ ඇප් එකට සකස් කළ කෙටි සටහන් */
RS_EN.METRE = {
    17: 'Ariyā, first half: seven gaṇas of four mattā and a final heavy syllable. The sixth gaṇa is ja or four light syllables, and the odd gaṇas are never ja. In the second half a single light syllable stands in place of the sixth gaṇa.', 18: 'Caesura in Ariyā: if the sixth gaṇa of the first half is all light, it falls after its first light syllable; if the seventh is all light, at the end of the sixth; in the second half, if the fifth is all light, at the end of the fourth.',
    19: 'The general form of Ariyā: a verse with the features stated above.', 20: 'Pathyā: in both halves the first line ends after three gaṇas.', 21: 'Vipulā: in both halves the first line runs past three gaṇas.', 22: 'Capalā: the second and fourth gaṇas are ja, with heavy syllables on both sides.', 23: 'Mukhacapalā: the first half has the features of Capalā, the second half those of Pathyā.', 24: 'Jaghanacapalā: the first half has the features of Pathyā, the second half those of Capalā.',
    25: 'Gīti: both halves follow the first half of Ariyā (30 mattā).', 26: 'Upagīti: both halves follow the second half of Ariyā (27 mattā).', 27: 'Uggīti: the two halves of Ariyā in reverse order (27 and 30 mattā).', 28: 'Ariyāgīti: the first half of Ariyā with one more heavy syllable at the end; the second half is the same.',
    29: 'Vetālīya: lines 1 and 3 begin with six mattā, lines 2 and 4 with eight; then come ra, one light and one heavy. In lines 2 and 4 the opening may not be six light syllables in a row.', 30: 'Opacchandasaka: begins like Vetālīya and ends in ra and ya.', 31: 'Āpātalikā: begins like Vetālīya and ends in bha and two heavy syllables.', 32: 'Dakkhiṇantikā: a Vetālīya with ja at the beginning of every line.', 33: 'Udiccavutti: ja stands at the beginning of lines 1 and 3 only.', 34: 'Paccavutti: lines 2 and 4 begin with a heavy syllable and ja.', 35: 'Pavattaka: lines 1 and 3 as in Udiccavutti, lines 2 and 4 as in Paccavutti.', 36: 'Aparantikā: all four lines are like the even lines of Pavattaka.', 37: 'Cāruhāsinī: all four lines are like the odd lines of Pavattaka.',
    38: 'Acaladhiti: sixteen light syllables in every line.', 39: 'Mattāsamaka: sixteen mattā in each line; the ninth is light and the last syllable is heavy.', 40: 'Visiloka: after the first four mattā comes ja, or na and a light syllable.', 41: 'Vānavāsikā: after the first eight mattā comes ja, or na and a light syllable.', 42: 'Citrā: the fifth, eighth and ninth mattā are light.', 43: 'Upacitrā: after eight mattā come a heavy, a light and ya.', 44: 'Pādākulaka: a verse whose lines are drawn from the different metres of the Mattāsamaka class.',
    65: 'Upajāti: lines of Indavajirā and Upendavajirā mixed in one verse.', 118: 'Vatta: eight syllables in each line. No sa or na comes after the first syllable, and ya follows the first four syllables.', 119: 'Pathyāvatta: in lines 2 and 4 ja follows the first four syllables (in lines 1 and 3, ya). This is the usual form of the eight-syllable verse.', 120: 'Viparītapathyāvatta: ja follows the first four syllables in lines 1 and 3, and ya in lines 2 and 4.', 121: 'Capalāvatta: na follows the first four syllables in lines 1 and 3, and ya in lines 2 and 4.',
    122: 'Piṅgala’s Vipulā: the seventh syllable is light in lines 2 and 4 only.', 123: 'Setava’s Vipulā: the seventh syllable is light in every line.', 124: 'Bhakāravipulā: bha follows the first four syllables.', 125: 'Rakāravipulā: ra follows the first four syllables.', 126: 'Nakāravipulā: na follows the first four syllables.', 127: 'Takāravipulā: ta follows the first four syllables; the other vipulās are to be understood in the same way.', 128: 'A metre not described in this book but found in use, with uneven syllables or lines, is known simply by the general name gāthā.'
};
RS_EN.metre = function (no, V) {
    const s = V.SAMA.find(x => x.no === no), a = V.ADDHA.find(x => x.no === no), n = p => p.length, r = I18n.roman, g = x => r(x).replace(/\bga\b/g, 'heavy').replace(/\bla\b/g, 'light').split(' ').join(', ');
    if (RS_EN.METRE[no]) return RS_EN.METRE[no];
    const name = x => { const t = r(x.name); return t.charAt(0).toUpperCase() + t.slice(1); };
    if (s) return `${name(s)}: ${n(s.p)} syllables in every line — ${g(s.g)}.${s.yati ? ` The caesura divides the line into ${s.yati.join(' + ')} syllables.` : ''}`;
    return a ? `${name(a)}: lines 1 and 3 — ${g(a.g)} (${n(a.p)} syllables); lines 2 and 4 — ${g(a.g2)} (${n(a.q)} syllables).` : '';
};

/* ---------- ධාතු අර්ථ (js/saddaniti.js, js/dhatu.js) හා පොදු අර්ථ ---------- */
(function () {
    const a = 'යාම|ගමන්|හිංසා කිරීම|ශබ්ද කිරීම|බැඳීම|දිලිසීම|කීම|කතා කිරීම|එක් රැස් වීම|සිඳීම|කැපීම|අපැහැදිලි ශබ්දය|ගෙවී යාම|ඇද වීම|පැහැදිලි වචන කීම|කැමති වීම|පෙළඹවීම|මෙහෙයවීම|ස්නේහය|තෙත් බව|පාලනය|රැකීම|අනාදර කිරීම|වැසීම|ආවරණය|පිසීම|ඉසීම|තෙත් කිරීම|උඩට නැඟීම|කම්පා වීම|අත්හැරීම|දැවීම|දීම|දැරීම|කෑම|අනුභවය|රස විඳීම|පූජා කිරීම|සිනාසීම|ගිලිහී වැටීම|ගැනීම|ඉල්ලීම|සොරකම|වැළැක්වීම|ගැටීම|වියළීම|ප්‍රශංසා කිරීම|පිරවීම|දැමීම|පෙළීම|බිය වීම|දැකීම|සමත් බව|හැකිළීම|අහුලා ගැනීම|වෙළීම|තැළීම|ගැසීම|දැනීම|විහිදීම|මුවහත් කිරීම|ලැබීම|හැඳීම|නොපෙනී යාම|නූල් විවීම|පෝෂණය|සෙලවීම|දුකසේ ජීවත් වීම|වාසය කිරීම|පැතිරීම|ශෝක කිරීම|ඉවත් කිරීම|ස්තුති කිරීම|තුනී කිරීම|පීඩා වීම|සේවනය|සිතීම|සම්බන්ධ වීම|උමතු වීම|බැණීම|තර්ජනය|යැවීම|ගමන නැවතීම|සිටීම|ගමන වැළැක්වීම|ලීලා පෙන්වීම|කෝප වීම|රිදීම|පිනවීම|ඇඳීම|සෑරීම|දෂ්ට කිරීම|පානය|අලංකාර කිරීම|අවබෝධය|ප්‍රාණ ගැනීම|ජීවත් වීම|ගෙතීම|වැඩීම|රෝගය|පැළීම|සමාධිය|ඇසීම|උත්සාහ කිරීම|විතර්කය|මානය|පිරිසිදු බව|මැනීම|විනාශ කිරීම|ඇලීම|ඇදව යාම|හැදෑරීම|සැක කිරීම|ලකුණු කිරීම|සිපගැනීම|වැළකීම|වංචාව|වර්ණනා කිරීම|චුත වීම|පිපාසය|යුද්ධය|රාගය|පැහැ ගැන්වීම|පිරිසිදු වීම|විදීම|පිපීම|මත් වීම|කැළඹීම|නින්දිත ශබ්දය|නින්දා කිරීම|වැඳීම හා ස්තුතිය|වෑස්සීම|මිදීම|ප්‍රසූත කිරීම|මැඩීම|පැවැත්ම|වීම|කිරීම|ගෙන යාම|ජය ගැනීම|පිරිසිදු කිරීම|පැමිණීම|පහළ වීම|ඉපදීම|මරණය|නිදීම|හිඳීම|ඉවසීම|සතුට|වමනය|අනුභව කිරීම|නැසීම|ලිවීම|බෙදීම|රුචි වීම|හික්මවීම|ක්‍රීඩා කිරීම|රඳවා ගැනීම|සන්සිඳීම|විශ්වාසය|වාසය|ස්පර්ශය|පිටත් වීම|විමසීම|පලා යාම|වැටීම|තරණය කිරීම|නැඟීම|සමාධානය|විනාශය'.split('|');
    const b = 'going|movement|harming|making a sound|binding|shining|saying|speaking|gathering together|cutting|severing|an indistinct sound|wasting away|being crooked|speaking clearly|wishing|urging|impelling|affection|wetness|governing|protecting|treating with disrespect|covering|enclosing|cooking|sprinkling|wetting|rising up|trembling|giving up|burning|giving|bearing|eating|consuming|tasting|worshipping|laughing|slipping down|taking|begging|theft|preventing|striking against|drying|praising|filling|throwing|oppressing|fearing|seeing|being able|shrinking|gleaning|wrapping|beating|hitting|knowing|spreading out|sharpening|obtaining|putting on|disappearing|weaving threads|nourishing|shaking|living in hardship|dwelling|pervading|grieving|removing|extolling|making thin|being distressed|attending on|thinking|being connected|going mad|abusing|threatening|sending|ceasing to move|standing|obstructing movement|coquetry|being angry|hurting|gladdening|drawing|scratching|biting|drinking|adorning|understanding|breathing|living|tying together|growing|illness|splitting|concentration|hearing|striving|thought|conceit|cleanness|measuring|destroying|clinging|going crookedly|studying|doubting|marking|kissing|avoiding|deceit|boasting|passing away|thirst|war|passion|dyeing|becoming pure|piercing|blossoming|being intoxicated|stirring|a contemptible sound|blaming|saluting and praising|oozing|releasing|giving birth|crushing|existing|being|doing|carrying|conquering|cleansing|reaching|appearing|being born|death|sleeping|sitting|enduring|satisfaction|vomiting|enjoying|killing|writing|dividing|pleasing|training|playing|holding|calming|trust|residence|touch|setting out|asking|fleeing|falling|crossing|climbing|composure|ruin'.split('|');
    if (a.length !== b.length) console.error('i18n: ධාතු අර්ථ ගණන නොගැළපේ', a.length, b.length); a.forEach((k, i) => { if (!(k in RS_EN.exact)) RS_EN.exact[k] = b[i]; });
})();
RS_EN.tpl = RS_EN.tpl.filter(x => x[1]);
RS_EN.add(`
කර්තෘ / ලිඞ්ගත්ථ (…තෙම, …තොමෝ) ⇒ subject / bare noun sense (liṅgattha)
පුරුෂ ⇒ person
පොතේ ⇒ in the book:
සාධනය අනුවයි. ⇒ — by the method of this derivation.
`);
RS_EN.tpl.unshift([/^ධාත්වත්ථවණ්ණනාව: .+\. පාළි පාඨය පොත්වල ඇති සැටියෙනි; අර්ථයේ සිංහල .+$/, 'Dhātvatthavaṇṇanā: Ven. Kulupana Vajirañāṇa, 1927. Pāli Dhātupāṭha: based on the edition by Andersen and Smith (1921). The Pāḷi is as it stands in the books; the renderings of the meanings were prepared for this app. Tap a word for its meaning.']);

// ධාතු අර්ථ (data/25_maha_kosa/artha.txt හි සිංහල පද); AI පරිවර්තන
RS_EN.add(`
ඈත් කිරීම ⇒ throwing far
විසි කිරීම ⇒ flinging
ඇඟ නැමීම ⇒ bending the body
ලැජ්ජා වීම ⇒ being ashamed
තැවීම ⇒ suffering heat
තැවීමට පත් කිරීම ⇒ tormenting
බිඳීම ⇒ breaking
ආක්‍රෝශ කිරීම ⇒ reviling
වැනීම ⇒ describing
පැහැය ⇒ colour
ඇමතීම ⇒ addressing
මන්ත්‍රණය ⇒ consulting
අවයවය ⇒ a limb
අල්ප වීම ⇒ being little
ස්ථූල වීම ⇒ being stout
සතුටු වීම ⇒ rejoicing
පිහිටීම ⇒ being established
සැපවත් වීම ⇒ being happy
ශක්තිය ⇒ power
සමත් වීම ⇒ being able
දිග් වීම ⇒ being long
සිහි කිරීම ⇒ remembering
හැඬගැසීම ⇒ calling
හැඬීම ⇒ weeping
කඩා බිඳීම ⇒ breaking to pieces
ගිලිහීම ⇒ dropping off
කිපීම ⇒ being angry
වැදීම ⇒ giving birth
වැගිරීම ⇒ flowing
වැළඳ ගැනීම ⇒ embracing
සතුටු කිරීම ⇒ gladdening
රැස් කිරීම ⇒ heaping up
ඇස් පියා ගැනීම ⇒ closing the eyes
ඇස් ඇරීම ⇒ opening the eyes
විකල වීම ⇒ being defective
පරිභව කිරීම ⇒ insulting
බැලීම ⇒ looking
ගඳ සුවඳ ගැනීම ⇒ smelling
ඇඹරීම ⇒ grinding
අවබෝධ කිරීම ⇒ understanding
පහර දීම ⇒ striking
කිලිටි වීම ⇒ being defiled
පිළියෙල කිරීම ⇒ preparing
ඉසුරුමත් බව ⇒ lordship
කම්පා කිරීම ⇒ shaking
වියීම ⇒ weaving
එක් වීම ⇒ coming together
තෘප්තිය ⇒ satisfaction
මුළා වීම ⇒ being deluded
උත්සාහය ⇒ effort
කැමැත්ත ⇒ liking
දීප්තිය ⇒ splendour
ස්පර්ශ කිරීම ⇒ touching
පිරිමැදීම ⇒ stroking
නිදි වැරීම ⇒ being wakeful
දෙකට කැඩීම ⇒ splitting in two
සිද්ධ වීම ⇒ being accomplished
සෙවීම ⇒ seeking
විශේෂ කිරීම ⇒ distinguishing
අලස වීම ⇒ being lazy
සැරසීම ⇒ adorning
දුබල වීම ⇒ being weak
දැල්වීම ⇒ kindling
ප්‍රකාශ කිරීම ⇒ explaining
හැඟවීම ⇒ indicating
උච්චාරණය ⇒ uttering
අප්‍රකට බව ⇒ indistinctness
පහළට යාම ⇒ going down
ලොල් වීම ⇒ being greedy
මළ පහ කිරීම ⇒ voiding excrement
වේගවත් ගමන ⇒ moving swiftly
පැහැදීම ⇒ being serene
අහංකාර වීම ⇒ being proud
තැති ගැනීම ⇒ being terrified
පෙරළීම ⇒ turning over
බලහත්කාරය ⇒ force
ව්‍යවහාරය ⇒ usage
විසිරීම ⇒ scattering
වංචා කිරීම ⇒ cheating
නුවණ ⇒ wisdom
දුකින් යාම ⇒ going with difficulty
ස්ථිර බව ⇒ firmness
මංගල්‍යය ⇒ auspiciousness
භජනය කිරීම ⇒ resorting to
තියුණු කිරීම ⇒ sharpening
ධාන්‍යය ⇒ grain
සඟවා ගැනීම ⇒ hiding
මුව ස්පර්ශ කිරීම ⇒ touching with the mouth
මුහුණේ කොටස ⇒ a part of the face
මෛථුනය ⇒ sexual union
ක්ලාන්ත වීම ⇒ being weary
පියවර තැබීම ⇒ stepping
නැවතීම ⇒ ceasing
නැමීම ⇒ bending
ගෞරව කිරීම ⇒ honouring
මහත් බව ⇒ greatness
ඊර්ෂ්‍යාව ⇒ envy
පිළිකුල් කිරීම ⇒ loathing
අප්‍රිය බව ⇒ being unloved
අවසර දීම ⇒ giving leave
විලාසය ⇒ grace
ලීලාව ⇒ play
ආලේප කිරීම ⇒ smearing
පිරිහීම ⇒ declining
වයස් ගෙවී යාම ⇒ growing old
භාණ්ඩ හුවමාරුව ⇒ exchange of goods
රැවටීම ⇒ deceiving
සංවර වීම ⇒ being restrained
ශක්තිය දීම ⇒ giving strength
ප්‍රකාශ වීම ⇒ being manifest
ඔසවා තැබීම ⇒ lifting up
යහපත් වීම ⇒ being good
හෙබීම ⇒ being beautiful
රහසින් කතා කිරීම ⇒ speaking in secret
ලිහිල් වීම ⇒ being loose
මේඝ ගර්ජනය ⇒ thundering
සොරකම් කිරීම ⇒ stealing
වික්‍රමය ⇒ valour
පුදුම කරවීම ⇒ astonishing
තද වීම ⇒ being stiff
නැවැත්වීම ⇒ stopping
උපස්තම්භක වීම ⇒ supporting
ප්‍රගල්භ බව ⇒ boldness
ඇති කිරීම ⇒ producing
එක්ව තද වීම ⇒ being compact
බැදීම ⇒ roasting
විද්‍යාව ඉගෙනීම ⇒ learning
ප්‍රමාද වීම ⇒ being heedless
කැලතීම ⇒ churning
ඍජු වීම ⇒ being straight
පරිභෝග කිරීම ⇒ using
යටිකුරු කිරීම ⇒ turning upside down
ගිලීම ⇒ sinking
පසුබෑම ⇒ settling down
මැරීම ⇒ dying
ළදරු බව ⇒ childishness
කලහ කිරීම ⇒ quarrelling
තනිව හැසිරීම ⇒ faring alone
ඇදීම ⇒ pulling
හැඳිනීම ⇒ recognising
නිරන්තර ගමන ⇒ going continually
නූල් කැටීම ⇒ spinning thread
පැතීම ⇒ longing
දුක් විඳීම ⇒ suffering
වංශය ⇒ lineage
කඳුළු හෙළීම ⇒ shedding tears
පුහුණු කිරීම ⇒ practising
හැඟීම ⇒ supposing
සෙමින් යාම ⇒ going slowly
කරුණාව ⇒ compassion
බීජ වැපිරීම ⇒ sowing seed
සාහසික වීම ⇒ being rash
ආපසු දීම ⇒ giving back
මිශ්‍ර කිරීම ⇒ mixing
පිදීම ⇒ honouring with offerings
දක්ෂ බව ⇒ skill
වක් වීම ⇒ being bent
කලබල වීම ⇒ being agitated
ඉදිරියට යාම ⇒ going forward
ඇතිරීම ⇒ strewing
වේගයෙන් යාම ⇒ going fast
මමායනය ⇒ cherishing as mine
ගණන් කිරීම ⇒ counting
නෑකම ⇒ kinship
නිදර්ශනය ⇒ an example
සේදීම ⇒ washing
වැඳීම ⇒ paying homage
අනුශාසනය ⇒ instruction
සිනාසීම (මඳ) ⇒ smiling
ප්‍රධාන වීම ⇒ being chief
හැසිරීම ⇒ faring
විරේක කිරීම ⇒ purging
යෙදීම ⇒ joining
දීන බව ⇒ wretchedness
දමනය කිරීම ⇒ taming
දිය වීම ⇒ melting
සිත විසිරීම ⇒ distraction of mind
කෙඳිරීම ⇒ moaning
රළු බව ⇒ harshness
පැනීම ⇒ jumping
පව් කිරීම ⇒ doing evil
පහළට හෙළීම ⇒ throwing down
පවුල නඩත්තු කිරීම ⇒ supporting a family
නිරන්තර බව ⇒ continuity
අණ කිරීම ⇒ commanding
විධානය ⇒ a rule
යැපීම ⇒ subsisting
ගැරහීම ⇒ blaming
කාලය දැක්වීම ⇒ stating the time
කැරකීම ⇒ revolving
තර්ක කිරීම ⇒ reasoning
උරුවම් බෑම ⇒ whistling
ආරම්භ කිරීම ⇒ beginning
යෝග්‍ය බව ⇒ suitability
දොස් හෙළි කිරීම ⇒ revealing faults
කැසීම ⇒ itching
තක්කල සුවඳ ⇒ the scent of takkala
දුරු කිරීම ⇒ removing
නොඉවසීම ⇒ not enduring
පිඬු කිරීම ⇒ making into a ball
උරච්චි කිරීම ⇒ rubbing
කිමිදීම ⇒ diving
බියකරු හඬ ⇒ a fearful cry
කටු ඇණීම ⇒ pricking with thorns
ලිංග විකලතාව ⇒ defect of the sexual organ
නොසිටීම ⇒ not standing still
තෙමීම ⇒ being wet
එක්වීම ⇒ coming together
ගැබ් ගැනීම ⇒ conceiving
පැහැදිලිව කීම ⇒ speaking clearly
නැටීම ⇒ dancing
සෙනෙහස ⇒ affection
කුඩු කිරීම ⇒ pulverising
හිස් වීම ⇒ being empty
නොසිනාසීම ⇒ not laughing
ප්‍රකට වීම ⇒ becoming manifest
වෙහෙස ⇒ weariness
උස් හඬ ⇒ a loud sound
මුඩු කිරීම ⇒ shaving the head
උපනයනය ⇒ initiation
වත් නියම කිරීම ⇒ prescribing observances
එළඹීම ⇒ approaching
සිහි මුළා වීම ⇒ fainting
ඇසීම (ප්‍රශ්න) ⇒ asking
මැඩ පැවැත්වීම ⇒ overcoming
හෙණ හඬ ⇒ the sound of thunder
වැළඳීම ⇒ embracing
හැරීම ⇒ leaving
මුදා හැරීම ⇒ releasing
දේව පූජාව ⇒ worship of gods
එක් කිරීම ⇒ bringing together
වැසීම (වැසි) ⇒ raining
කැලඹීම ⇒ stirring
ප්‍රසිද්ධ කිරීම ⇒ making known
අහසින් යාම ⇒ going through the sky
කෙටීම ⇒ pounding
දිව කැලඹීම ⇒ moving the tongue
නිපුණ බව ⇒ cleverness
ප්‍රතිඥාව ⇒ a vow
ධෛර්යය ⇒ steadfastness
සිසිල් කර සතුටු කිරීම ⇒ cooling and gladdening
සීතල වීම ⇒ being cold
ශාස්ත්‍රය ⇒ a science
ඇසුරු කිරීම ⇒ relying on
සැඟවීම ⇒ concealing
යුද කිරීම ⇒ fighting
බැඳී සිටීම ⇒ being bound
බෙදා දීම (ආහාර) ⇒ serving food
දුගඳ ⇒ a bad smell
පාවීම ⇒ floating
උඤ්ඡා චර්යාව ⇒ gleaning
කර්කශ බව ⇒ roughness
විශ්වාස කිරීම ⇒ trusting
ජය ගැනීමේ කැමැත්ත ⇒ desire to conquer
ගැළපීම ⇒ fitting together
සිත් ගැනීම ⇒ winning over
සිද්ධ කිරීම ⇒ accomplishing
අනුකරණය ⇒ imitation
ගිජු වීම ⇒ being greedy
නිරෝධය ⇒ cessation
ඇතුළු කිරීම ⇒ inserting
දැක්වීම ⇒ showing
වෙන් වීම ⇒ separating
පීම ⇒ drinking
කේලාම් කීම ⇒ slandering
නොමනා කථාව ⇒ improper talk
දඬුවම් දීම ⇒ punishing
ගුණය ⇒ a quality
විස්තර කිරීම ⇒ explaining in detail
කොළ පැහැය ⇒ green colour
අපකාරය ⇒ injury
උපකාරය ⇒ help
විසිතුරු කිරීම ⇒ making colourful
එල්ලීම ⇒ hanging
බඩගිනි වීම ⇒ being hungry
වැවීම ⇒ growing
ලැවීම ⇒ reaping
ඉගෙනීම ⇒ learning
සමර්ථ බව ⇒ competence
ප්‍රමාණවත් බව ⇒ sufficiency
තිබීම ⇒ existing
නිම කිරීම ⇒ completing
ඉක්ම යාම ⇒ passing beyond
පැසසීම ⇒ praising
අවුල් වීම ⇒ being confused
උස් වීම ⇒ being high
කුණු වීම ⇒ being rotten
අපවාදය ⇒ censure
ඝන වීම ⇒ being dense
වේදනාව ⇒ pain
පැන යාම ⇒ leaping forth
ඉදිරීම ⇒ pulling out
එසවීම ⇒ raising
තද බව ⇒ hardness
උවටැන් කිරීම ⇒ attending on
පිහිටුවීම ⇒ setting up
තැබීම ⇒ placing
බිහිසුණු බව ⇒ dreadfulness
පිපිරීම ⇒ bursting
සැසීම ⇒ planing
එතෙර වීම ⇒ crossing over
ඉක්මන් වීම ⇒ hurrying
දැඩි බව ⇒ firmness
සොඬ බව ⇒ addiction to drink
දිවීම ⇒ running
නිත්‍ය බව ⇒ permanence
පිරිසිඳ ගැනීම ⇒ comprehending
පිඹීම ⇒ blowing
සියුම් බව ⇒ fineness
සුළං සැලීම ⇒ fanning
රෝග පිළියම් කිරීම ⇒ treating illness
බිරීම ⇒ barking
කළකිරීම ⇒ being discontented
ප්‍රමාණ කිරීම ⇒ measuring
මෝරා යාම ⇒ ripening
මසුරු බව ⇒ stinginess
මුත්‍ර කිරීම ⇒ urinating
නිහඬ වීම ⇒ being silent
වක් බව ⇒ crookedness
රූප නිර්මාණය ⇒ creating a form
ඉක්ම පැනීම ⇒ leaping over
විරල බව ⇒ sparseness
සියුම් කිරීම ⇒ making fine
සිත ⇒ mind
මැසීම ⇒ sewing
හැඩවීම ⇒ shaping
බොරු කීම ⇒ lying
පැද්දීම ⇒ swinging
වටිනාකම ⇒ value
ආලෝකය ⇒ light
භාර දීම ⇒ handing over
වාක්‍ය ගොතනය ⇒ composing a sentence
ද්‍රව්‍යය ⇒ substance
මිටි බව ⇒ shortness
මිල ⇒ price
මැවීම ⇒ creating
දිය කිරීම ⇒ liquefying
ලේශය ⇒ a trace
ප්‍රකට බව ⇒ clearness
ඇතුළු වීම ⇒ entering
වෑයම් කිරීම ⇒ striving
බලයෙන් මැඩීම ⇒ crushing by force
සැනසීම ⇒ consoling
නිතර බව ⇒ frequency
කැස්ස ⇒ coughing
`);
RS_EN.add(`
විස්තරය: ⇒ Explanation:
අර්ථය (ඉංග්‍රීසි) ⇒ Meaning (English)
අන්තය ⇒ Ending
පාදාන්ත හ්‍රස්වය ⇒ short vowel at the end of a line
(කැමති නම් ගරු) ⇒ (heavy if wished)
කැමති නම් ගරු ⇒ heavy if wished
`);
RS_EN.add(`
පරිවර්තනයකට නම්, පහත පණිවිඩය පිටපත් කර අලවා, ඊට යටින් පාළි පාඨය දමා යවන්න. හැකි නම් ⇒ For a translation, copy the message below, paste it, add the Pāḷi text under it and send. If you can, choose a
මොඩලයක් තෝරන්න. ⇒ model.
පරිවර්තන පණිවිඩය පිටපත් කරන්න ⇒ Copy the translation message
ChatGPT සඳහා පරිවර්තන පණිවිඩය ⇒ Translation message for ChatGPT
✓ පණිවිඩය පිටපත් විය. ChatGPT හි @Rupasiddhi තෝරා අලවන්න. ⇒ ✓ Message copied. In ChatGPT, choose @Rupasiddhi and paste it.
ස්වයංක්‍රීයව පිටපත් කළ නොහැකි විය. පහත පණිවිඩය තෝරා පිටපත් කරන්න. ⇒ It could not be copied automatically. Select the message below and copy it.
මේ සඳහා බොහෝ විට ගෙවන ChatGPT ගිණුමක් අවශ්‍යයි; සමහර නොමිලේ ගිණුම්වලත් ක්‍රියා කරයි. ⇒ This usually needs a paid ChatGPT account; it also works on some free accounts.
AI පිළිතුරක් PDF කරන්න ↗ ⇒ Make a PDF from an AI answer ↗
ChatGPT සාදන PDF වල සිංහල අකුරු කැඩේ. පිළිතුර පිටපත් කර මෙහි අලවන්න. ⇒ Sinhala letters break in PDFs made by ChatGPT. Copy the answer and paste it here.
`);

/* ---------- පරිවර්තන ක්‍රම හා ප්‍රශ්න ඇසීම (js/ai-ask.js) ---------- */
RS_EN.add(`
නිර්දේශිතයි ⇒ Recommended
API යතුරෙන්, මෙතැනම ⇒ With an API key, right here
පරිවර්තනයට වෙනත් ක්‍රම (Gemini ඇප් එක, ChatGPT) ⇒ Other ways to translate (Gemini app, ChatGPT)
මේ ක්‍රමවලින් ලැබෙන පරිවර්තනයේ ගුණාත්මකභාවය වරින් වර වෙනස් විය හැක. හැකි නම් API යතුරක් හෝ Claude භාවිත කරන්න. ⇒ The quality of translations from these can vary from one time to the next. If you can, use an API key or Claude.
❓ ප්‍රශ්නයක් අසන්න ⇒ ❓ Ask a question
පාළි ව්‍යාකරණ ප්‍රශ්නයක් ඔබේම ChatGPT හෝ Claude ගිණුමෙන් අසන්න. රූපසිද්ධියේ සූත්‍ර හා පොත් බලා, මූලාශ්‍රය සමඟ පිළිතුරු දෙන ලෙස පණිවිඩයෙන් ඉල්ලයි. ⇒ Ask a Pāḷi grammar question with your own ChatGPT or Claude account. The message asks it to look in the suttas and books of Rūpasiddhi and to answer with the source.
ඔබේ ප්‍රශ්නය ⇒ Your question
සූදානම් ප්‍රශ්න (ඔබා වෙනස් කරගන්න) ⇒ Ready-made questions (press one, then change it)
මේ පාඨයේ විභක්ති ⇒ Cases in this passage
පදයක් සෑදෙන හැටි ⇒ How a word is formed
සූත්‍රයක් පහදන්න ⇒ Explain a sutta
ධාතුවක අර්ථය ⇒ Meaning of a root
කාරකයක් පහදන්න ⇒ Explain a kāraka
ChatGPT ගෙන් අසන්න ↗ ⇒ Ask ChatGPT ↗
Claude ගෙන් අසන්න ↗ ⇒ Ask Claude ↗
පළමු වර පමණක්, ඔබේ ගිණුමට Rupasiddhi එක් කළ යුතුයි: ⇒ The first time only, you need to add Rupasiddhi to your account:
පළමුව ප්‍රශ්නය ලියන්න. ⇒ Write the question first.
පිටපත් කිරීමට නොහැකි විය; ප්‍රශ්නය ChatGPT හි අතින් අලවන්න. ⇒ It could not be copied; please enter the question in ChatGPT by hand.
පිටපත් කිරීමට නොහැකි විය; ප්‍රශ්නය Claude හි අතින් අලවන්න. ⇒ It could not be copied; please enter the question in Claude by hand.
✓ ප්‍රශ්නය දිගු නිසා පිටපත් කළා. ChatGPT හි පණිවිඩ කොටුවේ අලවා (Paste) යවන්න. ⇒ ✓ The question is long, so it was copied. Paste it into ChatGPT’s message box and send.
✓ ප්‍රශ්නය දිගු නිසා පිටපත් කළා. Claude හි පණිවිඩ කොටුවේ අලවා (Paste) යවන්න. ⇒ ✓ The question is long, so it was copied. Paste it into Claude’s message box and send.
✓ ප්‍රශ්නය පිටපත් කළා. ChatGPT හි එය ලියැවී නැත්නම් අලවන්න. ⇒ ✓ Question copied. If it does not appear in ChatGPT, paste it.
✓ ප්‍රශ්නය පිටපත් කළා. Claude හි එය ලියැවී නැත්නම් අලවන්න. ⇒ ✓ Question copied. If it does not appear in Claude, paste it.
පරිවර්තනයට: ⇒ For translation:
Gemini API යතුර හෝ Claude (නිර්දේශිතයි) ⇒ a Gemini API key or Claude (recommended)
ප්‍රශ්න ඇසීමට: ⇒ For questions:
ChatGPT හෝ Claude ⇒ ChatGPT or Claude
ChatGPT එකෙන් පරිවර්තනයක් ගන්නේ නම් ⇒ If you want a translation from ChatGPT
පරිවර්තනයට වඩා හොඳ Gemini API යතුර හෝ Claude ය. ChatGPT භාවිත කරන්නේ නම්, පහත පණිවිඩය පිටපත් කර අලවා, ඊට යටින් පාළි පාඨය දමා යවන්න. ⇒ For translation, a Gemini API key or Claude is better. If you do use ChatGPT, copy the message below, paste it, add the Pāḷi text under it and send.
`);

/* ---------- ග්‍රන්ථ සාධක සහිත ෂඩාකාරය ---------- */
RS_EN.add(`
පිටුව: ⇒ Page:
මුද්‍රණය: ⇒ Printed:
තහවුරු නැත ⇒ not confirmed
සෘජු ග්‍රන්ථ සාධකයකි ⇒ Direct quotation
ග්‍රන්ථ ඇසුරෙන් සම්පාදිතයි ⇒ Compiled from the books
සිංහල තේරුම මේ ඇප් එකට සකස් කළකි ⇒ Sinhala meaning prepared for this app
`);
