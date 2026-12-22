import type { IconName } from "@/components/landing/b/Icons";
import { LANDING_CHROME } from "@/lib/landing/routes";
import type { LandingCopy } from "./landing-b";
import { landingAreasConfirmed } from "./landing";

/**
 * The landing page in Malay (/renovasi-klang-valley), for the Malay ads (22 Dec 2026): the same
 * shape and the same rules as the English page (config/landing-b.ts), not a translation of it.
 *
 * The tone, as the client's agency set it for ROUANG: Malay as people in KL speak it, mixed with the
 * English words they use (renovate, design, quotation, interior), composed rather than chatty: no
 * "korang", no emoji, no questions that chase the reader, no "PERCUMA" shouting. The offer is the free
 * consultation, never a free design or quotation. The privacy lines stay formal.
 */

const AREAS_SHOWN = "Kuala\u00a0Lumpur dan Selangor";

export const ms: LandingCopy = {
  lang: "ms",
  meta: {
    title: "Renovate rumah di Kuala Lumpur dan Selangor · ROUANG",
    description:
      "ROUANG ialah syarikat pembinaan yang mendahulukan design, untuk rumah dan perniagaan di Kuala Lumpur dan Selangor. Tengok design dan quotation projek anda sebelum pembinaan bermula.",
  },
  action: LANDING_CHROME.ms.action,
  whatsapp: {
    action: "WhatsApp kami",
    greeting: "Hai ROUANG, saya nak bincang tentang satu projek.",
    opens: " (buka WhatsApp)",
    float: "WhatsApp ROUANG (buka WhatsApp)",
  },

  hero: {
    faces: {
      home: {
        lead: "Nak renovate rumah?",
        follow: "Tengok design dan quotation dulu.",
        line: `Syarikat pembinaan yang dahulukan design, untuk rumah di ${AREAS_SHOWN}.`,
        more: "Satu syarikat, dari lukisan pertama sampai serah kunci.",
        caption: "Rumah di {location}, dah siap · {role} oleh ROUANG",
        alt: "Melalui gerbang hitam ke pulau dapur dan pintu kaca berbentuk gerbang",
      },
      commercial: {
        lead: "Pernah terfikir siapa yang design interior Rembayung?",
        follow: "Kamilah orangnya.",
        line: `Syarikat pembinaan yang dahulukan design, untuk rumah dan perniagaan di ${AREAS_SHOWN}.`,
        more: "Design dan quotation projek anda siap dulu, sebelum pembinaan bermula.",
        caption: "Restoran {title}, {town} · {scope} oleh ROUANG",
        alt: "Ruang makan Rembayung di bawah bumbung kayu berbentuk A: sebuah pavilion kayu dengan nama restoran",
      },
    },
    factsLabel: "Tentang ROUANG",
    fallback: {
      lead: "Tengok design dan quotation projek anda dulu.",
      follow: "Di-design dan dibina oleh satu syarikat.",
      line: `Syarikat pembinaan yang dahulukan design, untuk rumah dan perniagaan di ${AREAS_SHOWN}.`,
    },
  },

  trust: {
    cidb: "Kontraktor berdaftar CIDB",
    founder: "Pengasas bersama dengan 13+ tahun dalam design, koordinasi projek dan pembinaan",
  },

  plan: {
    lead: "Apa projek yang anda rancang?",
    follow: "Pilih satu untuk mula.",
    when: "Plan nak renovate lepas Raya? Elok mula bincang dari sekarang.",
    notes: {
      "Full home renovation": "Seluruh rumah, dalam dan luar.",
      "Renovation and interior works": "Beberapa ruang, atau interior seluruh rumah.",
      "New build": "Rumah baru, dari design pertama.",
      "Restaurant or commercial space": "Restoran, kafe atau perniagaan lain.",
      "Not sure yet": "Cerita je apa yang sedang dirancang.",
    },
    kept: "Disimpan sebagai jawapan pertama anda.",
    next: "Teruskan",
    explore: "Tengok projek kami dulu",
  },

  work: {
    lead: "Tengok projek kami.",
    follow: "Dari lukisan pertama sampai ruang yang siap.",
    tabsLabel: "Projek",
    action: "Bincang projek macam ni",
    next: "Seterusnya",
    pictures: "{title}: gambar",
    proposal: "Cadangan design",
    previous: "Gambar sebelum",
    more: "Gambar seterusnya",
    film: { play: "Main video", loading: "Sedang buka video", label: "Video: {title}", sound: "dengan bunyi" },
    projects: {
      ampang: {
        status: "Dah siap",
        tagline: "Rumah putih, garisan hitam.",
        lead: "Rumah putih dengan garisan hitam: pintu gerbang berbingkai hitam, kabinet gelap dan kelengkapan tembaga, atas dinding putih.",
        points: [
          { title: "Gerbang di seluruh rumah.", body: "Pintu dan bukaan berbentuk gerbang berbingkai hitam, dari pintu depan sampai ruang persalinan." },
          { title: "Hitam, tembaga dan marmar.", body: "Kabinet hitam dengan pemegang tembaga, inlay marmar hitam putih di foyer, marmar berurat di dapur." },
          { title: "Walk-in wardrobe.", body: "Pulau berlampu bercorak alur di bawah candelier kristal, dan kerusi baldu merah dalam ceruk gerbang." },
        ],
        rooms: ["Dapur", "Ruang tamu", "Ruang makan", "Bilik air tetamu", "Walk-in wardrobe", "Bilik tidur utama", "Ruang persalinan", "Bilik air utama", "Pintu gerbang", "Kerusi baldu", "Fasad"],
      },
      "seri-wirani-bangi": {
        status: "Dalam pembinaan",
        tagline: "Perubahan yang terkawal, bukan ubah semuanya.",
        lead: "Rumah sedia ada yang diubah dengan terkawal: sambungan, kanopi dan skrin baru hanya di tempat yang perlu.",
        points: [
          { title: "Privasi, dengan cahaya.", body: "Dinding glass block dalam bingkai kayu masukkan cahaya lembut ke bahagian depan rumah." },
          { title: "Sambungan yang sepadan.", body: "Kanopi, bukaan dan skrin baru hanya di tempat terpilih, supaya bumbung condong masih jelas." },
          { title: "Teduh dari matahari.", body: "Cucur atap yang dalam, skrin bilah dan tanaman di tepi meneduhkan dinding." },
        ],
        rooms: [
          "Dari simpang jalan",
          "Di tapak: struktur sambungan",
          "Ruang makan",
          "Ruang tamu dan tangga",
          "Di tapak: bukaan baru",
          "Skrin glass block",
          "Sebelah taman",
          "Di tapak: dalam rumah, semasa kerja",
          "Dapur",
        ],
      },
      "kota-warisan-sepang": {
        status: "Cadangan design",
        tagline: "Butiran klasik yang memberi ruang untuk kehidupan keluarga.",
        lead: "Seluruh rumah di-design ruang demi ruang: dinding putih, gerbang, kayu dan batu cerah.",
        points: [
          { title: "Setiap ruang, divisualkan.", body: "Rumah ini, dalam dan luar, dalam {n} visualisasi, ruang demi ruang." },
          { title: "Dinding putih dan gerbang.", body: "Moulding dan gerbang memberi struktur pada ruang yang cerah, dengan bingkai hitam halus di pintu dan tingkap." },
          { title: "Kayu dan batu cerah.", body: "Lantai kayu di ruang bersama dan suite utama; batu cerah di backsplash dan pulau dapur." },
        ],
        rooms: ["Bahagian depan rumah", "Ruang tamu", "Ruang makan", "Dapur", "Ruang keluarga", "Bilik tidur utama", "Almari pakaian", "Bilik air utama", "Koridor"],
      },
      rembayung: {
        status: "Dibuka Januari 2026",
        note: "Restoran",
        tagline: "Restoran di Kampung Baru. Interiornya di-design oleh ROUANG.",
        lead: "Restoran di Kampung Baru. Interiornya di-design oleh ROUANG: satu dewan tinggi, kayu, rotan dan batik.",
        points: [
          { title: "Satu dewan, banyak ruang.", body: "Skrin kayu bilah, bingkai terbuka dan booth membahagikan satu dewan tinggi kepada ruang makan yang lebih kecil." },
          { title: "Batik di mana-mana.", body: "Dihampar atas bingkai kayu di siling, dipasang dalam skrin dan dilipat di rak terbuka." },
          { title: "Kayu, rotan dan terracotta.", body: "Perabot kayu, rotan dan bentwood, dengan lampu rotan anyaman, atas jubin terracotta dan simen bergilap." },
        ],
        rooms: [
          "Dewan panjang",
          "Bangku bertanaman",
          "Bumbung berlapik kayu",
          "Rotan, kayu dan batik",
          "Batik di rak terbuka",
          "Skrin dan lampu",
          "Ruang makan tingkat atas",
          "Gable kaca waktu malam",
          "Batik di siling",
        ],
      },
    },
  },

  how: {
    lead: "Quotation dari design,",
    follow: "bukan dari lakaran.",
    usual: "Quotation dari lakaran kasar meninggalkan design untuk diputuskan semasa kerja berjalan.",
    pointsLabel: "Cara projek berjalan dengan ROUANG",
    points: [
      { title: "Design dulu.", icon: "design" as IconName, body: "Projek anda dibangunkan bersama anda sampai jadi design penuh, sebelum apa-apa dibina.", short: "Dibangunkan bersama anda sampai design penuh." },
      { title: "Quotation dari design tu.", icon: "quotation" as IconName, body: "Anda nampak apa yang akan dibina, dan quotationnya, sebelum pembinaan bermula.", short: "Tengok design dan quotation dulu." },
      { title: "Satu syarikat sampai siap.", icon: "keys" as IconName, body: "ROUANG uruskan pembinaan design anda, sampai serah kunci.", short: "Pembinaan diurus sampai serah kunci." },
    ],
    sixSteps: null,
    founders: {
      title: "Orang di sebalik ROUANG.",
      lines: {
        "Zhafiri Zainol": "Lebih 13 tahun dalam design, koordinasi projek dan pembinaan.",
        "Shaidee Hafizi Khalid": "Pengalaman dalam design dan pembinaan, pembangunan perniagaan dan pengurusan klien.",
      },
    },
  },

  faq: {
    title: "Soalan biasa",
    items: [
      {
        q: "ROUANG buat apa?",
        a: "ROUANG syarikat pembinaan yang dahulukan design. Design, perancangan, pengurusan projek dan pembinaan berjalan dalam satu proses, dari perbincangan pertama sampai serah kunci.",
        confirmed: true,
      },
      {
        q: "ROUANG cover kawasan mana?",
        a: `Kebanyakannya ${AREAS_SHOWN}. Kalau projek anda di luar kawasan ni, beritahu kami di mana: kami pertimbangkan projek di tempat lain satu per satu.`,
        confirmed: landingAreasConfirmed(),
      },
      {
        q: "Peringkat design berbayar ke?",
        a: "Ya, tapi konsultasi pertama percuma. Kalau anda nak teruskan, anda lantik ROUANG untuk peringkat design berbayar, yang dipersetujui sebelum kerja design bermula.",
        confirmed: true,
      },
      {
        q: "Macam mana quotation dibuat?",
        a: "Ikut design. Bila design dah dibangunkan, kami sediakan cadangan projek dan quotation untuk kerja berdasarkan design tu.",
        confirmed: true,
      },
    ],
  },

  enquiry: {
    lead: "Cerita sikit tentang projek anda.",
    follow: "Tiga soalan ringkas.",
    intro: "Kami akan balas untuk atur konsultasi pertama anda, percuma.",
    sendBy: "whatsapp",
    whatsappSend: {
      action: "Hantar di WhatsApp",
      greeting: "Hai ROUANG, saya nak bincang tentang projek saya.",
      labels: {
        projectType: "Projek",
        budget: "Bajet",
        timeline: "Nak mula",
        propertyType: "Jenis hartanah",
        location: "Kawasan",
        name: "Nama",
        phone: "Telefon",
        email: "Emel",
        details: "Nota",
      },
      privacy: {
        en: "Your answers open in WhatsApp as a message to ROUANG. Nothing is sent until you press send there.",
        ms: "Jawapan anda dibuka dalam WhatsApp sebagai mesej kepada ROUANG. Tiada apa-apa dihantar sehingga anda menekan butang hantar di sana.",
      },
      privacyRecorded: {
        en: "When you press the button, your answers are saved in ROUANG’s enquiry records and open in WhatsApp as a message to us.",
        ms: "Apabila anda menekan butang ini, jawapan anda disimpan dalam rekod pertanyaan ROUANG dan dibuka dalam WhatsApp sebagai mesej kepada kami.",
      },
      done: {
        title: "Mesej anda dah sedia di WhatsApp.",
        body: "Tekan hantar di WhatsApp dan kami akan balas di sana untuk atur konsultasi pertama anda. Kalau WhatsApp tak terbuka, buka di sini.",
        again: "Buka WhatsApp",
        edit: "Tukar jawapan",
      },
    },
    whatsappLine: "Lebih senang tulis sendiri? WhatsApp kami terus.",
  },

  questions: {
    projectType: { legend: "Apa projek yang anda rancang?" },
    budgetTiming: {
      legend: "Bajet dan masa",
      budget: "Bajet untuk keseluruhan projek",
      budgetHint: "Anggaran kasar pun cukup.",
      timeline: "Bila nak mula?",
    },
    contact: {
      legend: "Di mana projeknya, dan macam mana kami boleh hubungi anda?",
      location: "Kawasan hartanah",
      locationHint: "Contohnya Shah\u00a0Alam",
      name: "Nama anda",
      phone: "Telefon atau WhatsApp",
      phoneHint: "Supaya kami boleh call atau WhatsApp anda semula",
      note: "Konsultasi pertama percuma. Selepas itu, peringkat design berbayar beri anda design penuh dan quotationnya, sebelum sebarang kerja pembinaan bermula.",
    },
  },

  form: {
    progress: "{n} daripada {total}",
    question: "Soalan {n} daripada {total}: ",
    back: "Kembali",
    next: "Seterusnya",
    told: "Apa yang anda beritahu kami",
    check: "Sila semak jawapan yang ditanda di bawah.",
    send: "Hantar pertanyaan",
    sending: "Sedang dihantar…",
    thanks: { title: "Terima kasih.", follow: "Pertanyaan anda dah sampai kepada ROUANG.", body: "Kami akan balas melalui maklumat yang anda beri, untuk atur konsultasi pertama anda." },
    privacyServer: {
      en: "We use these details to reply to your enquiry and to keep a record of it.",
      ms: "Kami menggunakan maklumat ini untuk membalas dan merekodkan pertanyaan anda.",
    },
    seePrivacy: { en: "See our", enLink: "privacy notice", ms: "Rujuk", msLink: "notis privasi", msAfter: "kami" },
    call: "Telefon",
    email: "Emel",
    errors: {
      projectType: "Sila pilih projek yang anda rancang.",
      propertyType: "Sila pilih jenis hartanah.",
      budget: "Sila pilih julat bajet, atau Belum pasti.",
      timeline: "Sila pilih bila anda nak mula.",
      location: "Sila beritahu kawasan, contohnya Shah\u00a0Alam.",
      name: "Sila beritahu nama anda.",
      phoneEmpty: "Sila beri nombor telefon atau WhatsApp, supaya kami boleh balas.",
      phone: "Sila masukkan nombor penuh, contohnya +60 12 345 6789.",
      email: "Alamat emel itu nampaknya tidak betul.",
    },
    options: {
      "Full home renovation": "Renovate satu rumah",
      "Renovation and interior works": "Renovate & kerja interior",
      "New build": "Bina rumah baru",
      "Restaurant or commercial space": "Restoran atau premis niaga",
      "Not sure yet": "Belum pasti",
      "RM150,000 to RM199,000": "RM150k – RM199k",
      "RM200,000 to RM249,000": "RM200k – RM249k",
      "RM250,000 to RM299,000": "RM250k – RM299k",
      "RM300,000 to RM349,000": "RM300k – RM349k",
      "RM350,000 to RM399,000": "RM350k – RM399k",
      "RM400,000 to RM449,000": "RM400k – RM449k",
      "RM450,000 to RM499,000": "RM450k – RM499k",
      "RM500,000 and above": "RM500k ke atas",
      "As soon as possible": "Secepat mungkin",
      "Within 3 months": "Dalam 3 bulan",
      "In 3 to 6 months": "Dalam 3 hingga 6 bulan",
      "In 6 to 12 months": "Dalam 6 hingga 12 bulan",
      "Just exploring for now": "Baru nak survey dulu",
    },
  },
};
