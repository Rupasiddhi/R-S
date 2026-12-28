/* අත්ථුද්ධාර: එක් ශබ්දයක අර්ථ අටුවා-ටීකාවල "…සද්දො … දිස්සති" යනුවෙන් ගණන් කළ සැටි.
   පාළි අර්ථ පද එම පාඨවලින්ම ගත් ඒවාය (tests/pada-engine.test.js මගින් තහවුරු කරයි); සිංහල තේරුම් මේ ඇප් එකට සකස් කළ ඒවාය. */
window.PadaAttha = (function () {
    const T = `
kusala: ārogya=නිරෝගී බව; anavajja=නිවැරදි (දොස් රහිත); cheka=දක්ෂ; sukhavipāka=සැප විපාක දෙන
dhamma: pariyatti=පර්යාප්තිය (උගත යුතු බුද්ධ වචනය); hetu=හේතුව; guṇa=ගුණය; sacca=සත්‍යය; samādhi=සමාධිය; paññā=ප්‍රඥාව; pakati=ප්‍රකෘතිය; sabhāva=ස්වභාවය; suññatā=ශූන්‍යතාව; puñña=පින; āpatti=ඇවත; ñeyya=දත යුතු දෙය; nissattanijjīvatā=සත්ත්ව-ජීව නොවන බව
cakka: sampatti=සම්පත්තිය; lakkhaṇa=චක්‍ර ලක්ෂණය; rathaṅga=රථ රෝදය; iriyāpatha=ඉරියව්ව; dāna=දානය; ratana=චක්‍ර රත්නය; dhamma=ධර්ම චක්‍රය; khuracakka=මුවහත් චක්‍රය
sādhu: āyācana=අයැදීම; sampaṭicchana=පිළිගැනීම; sampahaṃsana=සතුටු කරවීම; sundara=යහපත්; daḷhīkamma=තහවුරු කිරීම
abhikkanta: khaya=ගෙවී යාම; sundara=යහපත්; abhirūpa=රූපවත්; abbhanumodana=අනුමෝදනය
sahagata: tabbhāva=ඒ බවම; vokiṇṇa=මිශ්‍ර වූ; ārammaṇa=අරමුණ; nissaya=නිශ්‍රය; saṃsaṭṭha=එක් වූ
nāga: uraga=සර්පයා; hatthi=ඇතා; assa=අශ්වයා; goṇa=ගොනා; nāgarukkha=නා ගස; uttama=උතුම්; manussa=මිනිසා; nāmapaññatti=නාමයක්
kappa: abhisaddahana=ඇදහීම; vohāra=ව්‍යවහාරය; kāla=කාලය; paññatti=ප්‍රඥප්තිය (නම); chedana=කැපීම; vikappa=විකල්ප කිරීම; lesa=ලේශය; samantabhāva=හාත්පස බව; āyukappa=ආයු කල්පය; mahākappa=මහා කල්පය
vidhā: māna=මානය; saṇṭhāna=හැඩය; koṭṭhāsa=කොටස
brahma: mahābrahma=මහා බ්‍රහ්මයා; brāhmaṇa=බ්‍රාහ්මණයා; tathāgata=තථාගතයන් වහන්සේ; mātāpitu=මව්පියෝ; seṭṭha=ශ්‍රේෂ්ඨ
pariyāya: vāra=වාරය; desanā=දේශනාව; kāraṇa=කාරණය
agga: ādi=මුල; koṭi=කෙළවර; koṭṭhāsa=කොටස; seṭṭha=ශ්‍රේෂ්ඨ
ārambha: kamma=කර්මය; āpatti=ඇවත; kiriyā=ක්‍රියාව; vīriya=වීර්යය; hiṃsā=හිංසාව; vikopana=වනසාලීම
veda: ñāṇa=ඥානය; somanassa=සොම්නස; gantha=ග්‍රන්ථය (වේද ග්‍රන්ථ)
uḷāra: madhura=මිහිරි; seṭṭha=ශ්‍රේෂ්ඨ; vipula=මහත්
apadāna: kāraṇa=කාරණය; gahaṇa=ගැනීම; apagamana=ඉවත්ව යාම; paṭipāṭi=පිළිවෙළ; akkosana=ආක්‍රෝශය
samaya: samavāya=හේතු එක්වීම; khaṇa=ක්ෂණය (අවස්ථාව); kāla=කාලය; samūha=සමූහය; hetu=හේතුව
antara: kāraṇa=කාරණය; khaṇa=ක්ෂණය; citta=සිත; vemajjha=මැද; vivara=විවරය
brahmacariya: dāna=දානය; veyyāvacca=වතාවත් කිරීම; pañcasikkhāpadasīla=පන්සිල්; appamaññā=අප්‍රමාණ භාවනා (බ්‍රහ්මවිහාර); methunavirati=මෛථුනයෙන් වැළකීම; sadārasantosa=තම භාර්යාවගෙන් පමණක් සතුටු වීම; vīriya=වීර්යය; uposathaṅga=පෙහෙවස් අංග; ariyamagga=ආර්ය මාර්ගය; sāsana=ශාසනය
bodhi: rukkha=බෝධි වෘක්ෂය; magga=මාර්ගය; nibbāna=නිවන; sabbaññutaññāṇa=සර්වඥතා ඥානය
citta: paññatti=ප්‍රඥප්තිය (නම); viññāṇa=විඤ්ඤාණය (සිත); vicitta=විසිතුරු; cittakamma=සිතුවම
uppanna: atīta=අතීත; paṭiladdha=ලබන ලද; samuṭṭhita=හටගත්; avikkhambhita=යටපත් නොකළ; asamucchinna=මුලින් නොසිඳි; khaṇattayagata=ක්ෂණත්‍රයට පැමිණි
ṭhāna: issariya=ඓශ්වර්යය; ṭhiti=පැවැත්ම; khaṇa=ක්ෂණය; kāraṇa=කාරණය
anta: anta=අතුණු බහන්; abbhantara=ඇතුළත; mariyāda=සීමාව; lāmaka=පහත්; abhāva=අභාවය; koṭṭhāsa=කොටස; samīpa=සමීපය; padapūraṇa=පද පිරවීම
dukkha: dukkhavedanā=දුක්ඛ වේදනාව; dukkhavatthu=දුකට වස්තු වන දෙය; dukkhārammaṇa=දුක් වූ අරමුණ; dukkhapaccaya=දුකට හේතුව; dukkhaṭṭhāna=දුක් ඇති තැන
abhi: vuḍḍhi=වැඩීම; lakkhaṇa=ලක්ෂණය; pūjita=පිදුම් ලද; paricchinna=සීමා කරන ලද; adhika=අධික
saṅkhā: ñāṇa=ඥානය; koṭṭhāsa=කොටස; paññatti=ප්‍රඥප්තිය; gaṇanā=ගණන
vaṇṇa: chavi=සමේ පැහැය; thuti=ස්තුතිය; kulavagga=කුල වර්ගය; kāraṇa=කාරණය; saṇṭhāna=හැඩය; pamāṇa=ප්‍රමාණය; rūpāyatana=රූපායතනය; guṇa=ගුණය
vā: upamāna=උපමාව; samuccaya=එක් කිරීම; saṃsaya=සැකය; vikappa=විකල්පය; padapūraṇa=පද පිරවීම
uposatha: pātimokkhuddesa=පාමොක් දෙසීම; sīla=සිල්; upavāsa=උපවාසය; paññatti=නමක්; divasa=පොහෝ දිනය
rūpa: khandha=රූපස්කන්ධය; bhava=රූප භවය; nimitta=නිමිත්ත; paccaya=හේතුව; sarīra=ශරීරය; vaṇṇa=වර්ණය; saṇṭhāna=හැඩය
eka: añña=අන්‍ය; seṭṭha=ශ්‍රේෂ්ඨ; asahāya=තනි; saṅkhyā=එක යන ගණන
kaṃsa: bhuñjanapatta=ආහාර ගන්නා බඳුන; suvaṇṇādilohavisesa=රන් ආදී ලෝහ විශේෂය; catukahāpaṇa=කහවණු හතර
bhūta: pañcakkhandha=පඤ්චස්කන්ධය; amanussa=අමනුෂ්‍යයා; dhātu=ධාතු; vijjamāna=විද්‍යමාන; khīṇāsava=රහතන් වහන්සේ; satta=සත්ත්වයා; rukkha=ගස
bhaga: issariya=ඓශ්වර්යය; dhamma=ධර්මය; yasa=යසස; sirī=ශ්‍රීය; kāma=කැමැත්ත; payatta=ප්‍රයත්නය
gaṇḍa: phoṭa=ගෙඩිය (ගඩුව); kapola=කම්මුල
suvaṇṇa: chavisampatti=සමේ පැහැපත් බව; garuḷa=ගුරුළා; jātarūpa=රන්
dhūma: kodha=ක්‍රෝධය; taṇhā=තණ්හාව; vitakka=විතර්කය; kāmaguṇa=පස්කම් ගුණ; dhammadesanā=ධර්ම දේශනාව; pakatidhūma=සාමාන්‍ය දුම`;
    const o = {};
    T.trim().split('\n').forEach(l => { const i = l.indexOf(':'); o[l.slice(0, i)] = l.slice(i + 1).split(';').map(x => x.trim().split('=')); });
    return o;
})();
