// ==========================================================================
// පද රූපසිද්ධි සංහිතා - Service Worker
// --------------------------------------------------------------------------
// උපාය මාර්ගය: Stale-While-Revalidate
//   • Cache එකේ ඇති පිටපත වහාම ලබාදේ (offline හා වේගවත්).
//   • එම අවස්ථාවේම පසුබිමින් network එකෙන් අලුත් පිටපත ලබාගෙන cache යාවත්කාලීන කරයි.
//   • එබැවින් දත්ත ගොනුවක් වෙනස් කළ විට, පරිශීලකයාට ඊළඟ විවෘත කිරීමේදී අලුත් අන්තර්ගතය පෙනේ.
// නව ගොනුවක් index.html වෙත එක් කරන විට එය ASSETS_TO_CACHE ලැයිස්තුවටද එක් කරන්න.
// ==========================================================================

const CACHE_NAME = 'pada-rupasiddhi-v15.178.0';
const FONT_CACHE = 'pada-rupasiddhi-fonts-v1';

// Offline භාවිතය සඳහා Cache කරගත යුතු සියලුම අත්‍යවශ්‍ය ගොනු ලැයිස්තුව
const ASSETS_TO_CACHE = [
  './',
  './index.html',
  './manifest.json',
  './icons/buddha-dhammacakka.webp',

  // Stylesheets
  './css/themes.css',
  './css/main.css',
  './css/shadakara.css',
  './css/sanna.css',
  './css/sara.css',
  './css/byanjana.css',
  './css/niggahita.css',
  './css/pakati.css',
  './css/sources.css',
  './css/pothgula.css',
  './css/nama.css',
  './css/pada-sadhana.css',
  './css/karaka.css',
  './css/settings.css',
  './css/apple.css',
  './css/i18n.css',
  './js/paper.js',
  './js/i18n-en.js',
  './js/i18n.js',
  './js/icons.js',
  './css/pada-vigraha.css',

  // Core & View Scripts
  './js/search.js',
  './css/search.css',
  './js/app.js',
  './js/ai-connect.js',
  './js/ai-ask.js',
  './js/settings.js',
  './js/shadakara-explorer.js',
  './js/jinavacana-adhikara.js',
  './js/shadakara-view.js',
  './js/sanna-view.js',
  './js/sara-view.js',
  './js/byanjana-view.js',
  './js/niggahita-view.js',
  './js/pakati-view.js',
  './js/vibhatti-note.js',
  './js/nama-view.js',
  './js/pada-sadhana-view.js',
  './js/kitaka-links.js',
  './js/samasa-links.js',
  './js/karaka-view.js',

  // Data Files
  './data/0_shadakara_intro/shadakara_details.js',
  './data/1_sandhi/00_sandhi_intro.js',
  './data/1_sandhi/01_sanna.js',
  './data/1_sandhi/02_sara.js',
  './data/1_sandhi/03_byanjana.js',
  './data/1_sandhi/04_niggahita.js',
  './data/1_sandhi/05_pakati.js',
  './data/1_sandhi/07_sandhi_extra_examples.js',
  './data/2_nama/01_pullinga.js',
  './data/2_nama/01b_pullinga_sadhana.js',
  './data/2_nama/02_itthilinga.js',
  './data/2_nama/02b_itthilinga_sadhana.js',
  './data/2_nama/03_napumsakalinga.js',
  './data/2_nama/03b_napumsakalinga_sadhana.js',
  './data/2_nama/04_sabbanama.js',
  './data/2_nama/04b_sabbanama_sadhana.js',
  './data/2_nama/05_alinga.js',
  './data/2_nama/05b_alinga_sadhana.js',
  './data/2_nama/06_vibhattippaccaya.js',
  './data/2_nama/07_abyaya.js',
  './data/3_karaka/00_karaka_intro.js',
  './data/3_karaka/00_karaka_notes.js',
  './data/3_karaka/karaka_sutta_notes.js',
  './data/3_karaka/karaka_doc_notes.js',
  './data/4_samasa/01_samasa_abyayibhava.js',
  './data/4_samasa/02_samasa_kammadharaya.js',
  './data/4_samasa/03_samasa_digu.js',
  './data/4_samasa/04_samasa_tappurisa.js',
  './data/4_samasa/05_samasa_bahubbihi.js',
  './data/4_samasa/06_samasa_dvanda.js',
  './data/4_samasa/01b_samasa_abyayibhava_sadhana.js',
  './data/4_samasa/02b_samasa_kammadharaya_sadhana.js',
  './data/4_samasa/03b_samasa_digu_sadhana.js',
  './data/4_samasa/04b_samasa_tappurisa_sadhana.js',
  './data/4_samasa/05b_samasa_bahubbihi_sadhana.js',
  './data/4_samasa/06b_samasa_dvanda_sadhana.js',
  './data/4_samasa/samasa_sutta_notes.js',
  './data/4_samasa/samasa_tika.js',
  './data/5_taddhita/01_taddhita_apacca.js',
  './data/5_taddhita/02_taddhita_anekattha.js',
  './data/5_taddhita/03_taddhita_bhava.js',
  './data/5_taddhita/04_taddhita_visesa.js',
  './data/5_taddhita/05_taddhita_assatthi.js',
  './data/5_taddhita/06_taddhita_sankhya.js',
  './data/5_taddhita/07_taddhita_abyaya.js',
  './data/5_taddhita/01b_taddhita_apacca_sadhana.js',
  './data/5_taddhita/02b_taddhita_anekattha_sadhana.js',
  './data/5_taddhita/03b_taddhita_bhava_sadhana.js',
  './data/5_taddhita/04b_taddhita_visesa_sadhana.js',
  './data/5_taddhita/05b_taddhita_assatthi_sadhana.js',
  './data/5_taddhita/06b_taddhita_sankhya_sadhana.js',
  './data/5_taddhita/07b_taddhita_abyaya_sadhana.js',
  './data/5_taddhita/08_rupa_tasa_index.js',
  './data/5_taddhita/taddhita_sutta_notes.js',
  './data/5_taddhita/taddhita_tika.js',
  './data/6_akhyata/00_akhyata_intro.js',
  './data/6_akhyata/akhyata_varanagilla.js',
  './data/6_akhyata/01_akhyata_vibhatti.js',
  './data/6_akhyata/02_akhyata_adesa.js',
  './data/6_akhyata/03_akhyata_paccaya.js',
  './data/6_akhyata/04_akhyata_dhatuppaccaya.js',
  './data/6_akhyata/akhyata_sutta_notes.js',
  './data/6_akhyata/akhyata_tika.js',
  './data/6_akhyata/08_dhatu_cite.js',
  './data/19_sandhi_pada/index.js',
  './data/19_sandhi_pada/samasa.js',
  './data/6_akhyata/05b_akhyata_pada_sadhana.js',
  './data/7_kitaka/00_kitaka_intro.js',
  './data/7_kitaka/01_kitaka_kiccha.js',
  './data/7_kitaka/02_kitaka_tekalika.js',
  './data/7_kitaka/03_kitaka_atita.js',
  './data/7_kitaka/04_kitaka_tavetuna.js',
  './data/7_kitaka/05_kitaka_vattamana.js',
  './data/7_kitaka/06_kitaka_unadi.js',
  './data/7_kitaka/07b_kitaka_pada_sadhana.js',
  './data/7_kitaka/08_rupa_kita_index.js',
  './data/7_kitaka/kitaka_sutta_notes.js',
  './data/7_kitaka/kitaka_tika.js',
  './data/1_sandhi/sandhi_tika.js',
  './data/3_karaka/karaka_tika.js',
  './data/1_sandhi/sandhi_sutta_notes.js',
  './data/2_nama/nama_tika.js',
  './data/2_nama/nama_sutta_notes.js',
  './data/2_nama/nama_gatha_sanna.js',
  './js/sanna-extra.js',
  './js/sandhi-intro.js',
  './js/kitaka-intro.js',
  './css/kitaka-intro.css',
  './data/3_karaka/01_karaka_pathama.js',
  './data/3_karaka/02_karaka_dutiya.js',
  './data/3_karaka/03_karaka_tatiya.js',
  './data/3_karaka/04_karaka_catutthi.js',
  './data/3_karaka/05_karaka_pancami.js',
  './data/3_karaka/06_karaka_chatthi.js',
  './data/3_karaka/07_karaka_sattami.js',


  // ශබ්දකෝෂය — ව්‍යාකරණ සද්දසින්ධු
  './css/sabdakosa.css',
  './js/sabdakosa-view.js',
  './js/sources-view.js',
  './js/pothgula.js',
  './js/vivarana.js',
  './js/maha-kosa.js',
  './js/nama.js',
  './js/gatha-pada.js',
  './js/pothgula-view.js',
  './js/aruta.js',
  './js/aruta-view.js',
  './data/23_pothgula/index.json',
  './js/pali-sinhala.js',
  './js/pali-myanmar.js',
  './js/pb-kosa.js',
  './data/8_sabdakosa/sabdakosa_index.js',
  './data/8_sabdakosa/sabdakosa_front.js',
  './data/8_sabdakosa/sk_01.js',
  './data/8_sabdakosa/sk_02.js',
  './data/8_sabdakosa/sk_03.js',
  './data/8_sabdakosa/sk_04.js',
  './data/8_sabdakosa/sk_05.js',
  './data/8_sabdakosa/sk_06.js',
  './data/8_sabdakosa/sk_07.js',
  './data/8_sabdakosa/sk_08.js',
  './data/8_sabdakosa/sk_09.js',
  './data/8_sabdakosa/sk_10.js',
  './data/8_sabdakosa/sk_11.js',
  './data/8_sabdakosa/sk_12.js',
  './data/8_sabdakosa/sk_13.js',
  './data/8_sabdakosa/sk_14.js',
  './data/8_sabdakosa/sk_15.js',
  './data/8_sabdakosa/sk_16.js',
  './data/8_sabdakosa/sk_17.js',
  './data/8_sabdakosa/sk_18.js',
  './data/8_sabdakosa/sk_19.js',
  './data/8_sabdakosa/sk_20.js',
  './data/8_sabdakosa/sk_21.js',
  './data/8_sabdakosa/sk_22.js',
  './data/8_sabdakosa/sk_23.js',
  './data/8_sabdakosa/sk_24.js',
  './data/8_sabdakosa/sk_25.js',
  './data/8_sabdakosa/sk_26.js',
  './data/8_sabdakosa/sk_27.js',
  './data/8_sabdakosa/sk_28.js',
  './data/8_sabdakosa/sk_29.js',
  './data/8_sabdakosa/sk_30.js',
  './data/8_sabdakosa/sk_31.js',
  './data/8_sabdakosa/sk_32.js',
  './data/8_sabdakosa/sk_33.js',
  './data/8_sabdakosa/sk_34.js',
  './data/8_sabdakosa/sk_35.js',
  './data/8_sabdakosa/sk_36.js',
  './data/8_sabdakosa/sk_37.js',
  './data/8_sabdakosa/sk_38.js',
  './data/8_sabdakosa/sk_39.js',
  // පද විග්‍රහය (pk_NN.js තේරුම් ගොනු මුල් භාවිතයේදී ස්වයංක්‍රීයව cache වේ)
  './js/pada-pack.js',
  './js/pada-attha.js',
  './js/pada-engine.js',
  './js/pada-pdf.js',
  './js/saddaniti.js',
  './js/dhatu.js',
  './js/abhidhana.js',
  './js/atuwa.js',
  './js/pada-view.js',
  './js/vakya.js',
  './js/ai-prompt.js',
  './js/ai.js',
  './js/ai-message.js',
  './js/vakya-view.js',
  './js/vutta.js',
  './js/pdf-md.js',
  './js/gatha-md.js',
  './js/vutta-view.js',
  './data/21_vutta/vutta.json',
  './data/9_padakosa/core.js',
  './data/10_atthakatha/index.js',
  // Icons
  './icons/rs-192.png',
  './icons/rs-512.png',
  './icons/rs-maskable.png',
  './icons/rs-apple-180.png'
];

// 1. Install: සියලු ගොනු Cache කිරීම
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(ASSETS_TO_CACHE))
    // skipWaiting() මෙහි නැත: පරිශීලකයා "යාවත්කාලීන කරන්න" ක්ලික් කළ පසුව පමණක් සක්‍රීය වේ.
  );
});

// පරිශීලකයා යාවත්කාලීන බොත්තම ක්ලික් කළ විට පමණක් අලුත් version එක සක්‍රීය කිරීම
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

// 2. Activate: පැරණි Caches ඉවත් කිරීම
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((names) => Promise.all(
      names
        .filter((name) => name !== CACHE_NAME && name !== FONT_CACHE)
        .map((name) => caches.delete(name))
    )).then(() => self.clients.claim())
  );
});

// Google Fonts (වෙනත් origin) - cache-first, offline තුළද සිංහල අකුරු නිවැරදිව පෙන්වීමට
function isFontRequest(url) {
  return url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com';
}

// 3. Fetch
self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);

  if (isFontRequest(url)) {
    event.respondWith(
      caches.open(FONT_CACHE).then((cache) =>
        cache.match(request).then((cached) => cached || fetch(request).then((response) => {
          if (response && (response.ok || response.type === 'opaque')) {
            cache.put(request, response.clone());
          }
          return response;
        }))
      )
    );
    return;
  }

  // වෙනත් origin ඉල්ලීම් browser එකටම භාර දීම
  if (url.origin !== self.location.origin) return;
  // AI සඳහා වන server පිළිතුරු (MCP / පාඨ ගොනු) cache නොකරයි
  if (/^\/(api\/|mcp$|text$)/.test(url.pathname)) return;

  event.respondWith(
    caches.open(CACHE_NAME).then((cache) =>
      cache.match(request, { ignoreSearch: true }).then((cached) => {
        const networkFetch = fetch(request).then((response) => {
          if (response && response.ok && response.type === 'basic') {
            cache.put(request, response.clone());
          }
          return response;
        }).catch(() => {
          // Offline: පිටු ඉල්ලීමකට මූලික පිටුව ලබාදීම
          if (request.mode === 'navigate') {
            return cache.match('./index.html');
          }
          return undefined;
        });

        if (cached) {
          // පසුබිමින් යාවත්කාලීන කිරීම (Service worker නැවතීමට පෙර අවසන් වීමට ඉඩ දීම)
          event.waitUntil(networkFetch.catch(() => {}));
          return cached;
        }
        return networkFetch.then((response) => response || Response.error());
      })
    )
  );
});
