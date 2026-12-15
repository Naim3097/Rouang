/**
 * Privacy notice text, English and Bahasa Malaysia.
 *
 * Structured around the eight items a written notice must cover under s.7(1) of the Personal
 * Data Protection Act 2010 (Act 709), and published in both the national language and English
 * as s.7(3) requires. The controller's name, registration, address and email come from the company
 * profile (November 2026); the text still needs a review by its legal adviser before launch
 * (see docs/CONFIRMATIONS.md).
 *
 * 2 Dec 2026: "What we collect" and "What you have to give us" now say which answers each form
 * needs, since the renovation enquiry page (/home-renovation-klang-valley) requires a budget range,
 * a start time, the property type, the area and a phone number. 3 Dec 2026: corrected against the
 * forms' own checks (lib/enquiry/validate.ts): the main form also requires whether the project is
 * for a home or a business, the renovation page also requires what the visitor is planning, and the
 * list of what we collect names the kind of work. Nothing else changed. For ROUANG's approval with
 * the rest of the notice.
 *
 * 15 Dec 2026: "Who else handles it" names Google Sheets (the renovation page's lead sheet,
 * lib/enquiry/sheet.ts) and WhatsApp (that page's form opens it), and "Keeping it safe" says
 * enquiries may be kept in a spreadsheet as well as a database. The agency that runs the website
 * holds that sheet for ROUANG and shares it with them, so both sections name it too. Later that day
 * the sheet took in every form and the presses on WhatsApp, phone and email links, and the campaign
 * tags were kept across the whole site (components/layout/EntryPoints.tsx): "What we collect" says so.
 * For approval with the rest.
 *
 * 15 Dec 2026, later: Google Analytics runs from the first page with a notice and "Turn off", instead
 * of waiting for permission (lib/analytics.ts, asksFirst(), for who is still asked). "Analytics
 * cookies" and "Who else handles it" say so in both languages.
 */

export type NoticeSection = { id: string; title: string; paragraphs: string[]; list?: string[] };

type Vars = {
  controller: string;
  /** SSM registration number, when known. */
  registrationNo: string | null;
  /** Postal address on one line, when known. */
  address: string | null;
  contact: string;
};

export function privacyNotice({ controller, registrationNo, address, contact }: Vars): { en: NoticeSection[]; ms: NoticeSection[] } {
  // "ROUANG GLOBAL (SSM registration no. …) ("we"), of <address>, is the data controller …"
  const who = {
    en: `${controller}${registrationNo ? ` (SSM registration no. ${registrationNo})` : ""} ("we")${address ? `, of ${address},` : ""}`,
    ms: `${controller}${registrationNo ? ` (no. pendaftaran SSM ${registrationNo})` : ""} ("kami")${address ? `, beralamat di ${address},` : ""}`,
  };
  return {
    en: [
      {
        id: "who",
        title: "Who we are",
        paragraphs: [
          `${who.en} is the data controller for personal data collected through this website. This notice is given under the Personal Data Protection Act 2010.`,
        ],
      },
      {
        id: "what",
        title: "What we collect, and where it comes from",
        paragraphs: [
          "We collect personal data directly from you, only when you choose to send us a project enquiry:",
          "We also record the page you sent the form from, the site that linked you to us and any campaign tags in the link you followed. Your browser keeps these for up to 90 days, so that we know which link or advert brought you here; they reach us only if you send a form or press a WhatsApp, phone or email link.",
          "If you press a WhatsApp, phone or email link on this site, we record that it was pressed, on which page and how you reached the site, without your name or number. For WhatsApp, a short reference code is also written into your message, so that we can match your message to that record. You can delete the code before you send it.",
          "To protect the form from spam we keep a one-way scrambled version (a hash) of your internet address for a short period. We do not store the address itself.",
        ],
        list: [
          "your name, and an email address and/or phone number;",
          "whether the project is for a home or a business, the kind of work you are planning, the type of space and where it is;",
          "a budget range and when you would like to start;",
          "your message about the project.",
        ],
      },
      {
        id: "why",
        title: "Why we use it",
        paragraphs: [
          "We use your details to reply to your enquiry, to discuss and prepare a proposal for your project at your request, to keep a record of enquiries and how they progressed, and to protect the form against abuse. We do not sell your data and we do not use it for advertising.",
        ],
      },
      {
        id: "required",
        title: "What you have to give us",
        paragraphs: [
          "On our main enquiry form, your name, a way to reply (email or phone), whether the project is for a home or a business, and a short message are needed for us to answer; everything else is optional. On our renovation enquiry page, what you are planning, your name, a phone number, the area, the type of property, a budget range (or \"Not sure yet\") and when you would like to start are needed to send the form; your email address and any further details are optional. If you leave out what is needed, we cannot reply.",
        ],
      },
      {
        id: "sharing",
        title: "Who else handles it",
        paragraphs: [
          "Your details are processed on our behalf by service providers (data processors): our website host (Vercel), our database provider (Supabase), Google (Google Sheets), where we keep a record of enquiries from this website, our email provider, which notifies us of new enquiries, and the agency that looks after this website and keeps that record for us. Unless you turn analytics off, Google Analytics also receives information about how the site is used. These providers may store data on servers outside Malaysia; we use them only on terms that protect your data.",
          "Our renovation enquiry page opens WhatsApp with your answers written as a message to us. Messages you send there are carried by WhatsApp (Meta) under its own privacy policy.",
          "If your project goes ahead and you agree, we may share the details needed with contractors or suppliers working on it. We do not disclose your data to anyone else unless the law requires it.",
        ],
      },
      {
        id: "analytics",
        title: "Analytics cookies",
        paragraphs: [
          "We use Google Analytics to understand how people use the site, for example which pages are read and whether the enquiry form is used. It sets cookies and receives information such as the pages you visit and your type of device. When you send an enquiry it is told the kind of project and any budget range you chose, but not your name, phone number, email address or message. Advertising features are switched off.",
          "It runs from your first page unless you turn it off. To do that, press \"Turn off\" in the message shown on your first visit, or use the \"Analytics settings\" link at the bottom of any page. We then delete its cookies and do not run it again in that browser unless you allow it. If your device is set to a European time zone, or your browser blocks storage or asks sites not to share your data, it runs only after you allow it. Google explains how it uses this information at policies.google.com/technologies/partner-sites.",
        ],
      },
      {
        id: "rights",
        title: "Your choices and rights",
        paragraphs: [
          `You can ask to see the personal data we hold about you, ask us to correct it, ask us to limit how we use it, or withdraw your consent. Contact us at ${contact}${address ? ", or write to us at the address above" : ""}. We may need to confirm who you are before acting on a request, and we will reply within the time the law allows.`,
        ],
      },
      {
        id: "retention",
        title: "How long we keep it",
        paragraphs: [
          "We keep enquiry details only as long as we need them for your enquiry and any project that follows, and then delete them: normally within two years of our last contact, unless we are working together or the law requires us to keep them longer.",
        ],
      },
      {
        id: "security",
        title: "Keeping it safe",
        paragraphs: [
          "Enquiries are sent over an encrypted connection and stored in a database or a spreadsheet that is not publicly readable. Only people at ROUANG and at the agency that looks after this website who need them can see them. If a data breach happens that is likely to cause you significant harm, we will tell you and the Personal Data Protection Commissioner as the law requires.",
        ],
      },
      {
        id: "changes",
        title: "Changes to this notice",
        paragraphs: ["If we change how we use personal data we will update this notice and the date at the top of the page."],
      },
    ],
    ms: [
      {
        id: "siapa",
        title: "Siapa kami",
        paragraphs: [
          `${who.ms} ialah pengawal data bagi data peribadi yang dikumpul melalui laman web ini. Notis ini diberikan di bawah Akta Perlindungan Data Peribadi 2010.`,
        ],
      },
      {
        id: "apa",
        title: "Data yang kami kumpul dan sumbernya",
        paragraphs: [
          "Kami mengumpul data peribadi terus daripada anda, hanya apabila anda memilih untuk menghantar pertanyaan projek:",
          "Kami juga merekodkan halaman tempat borang dihantar, laman yang memautkan anda kepada kami dan sebarang tag kempen pada pautan yang anda ikuti. Pelayar anda menyimpan maklumat ini sehingga 90 hari supaya kami tahu pautan atau iklan mana yang membawa anda ke sini; ia hanya sampai kepada kami jika anda menghantar borang atau menekan pautan WhatsApp, telefon atau e-mel.",
          "Jika anda menekan pautan WhatsApp, telefon atau e-mel di laman ini, kami merekodkan bahawa pautan itu ditekan, di halaman mana dan bagaimana anda sampai ke laman ini, tanpa nama atau nombor anda. Bagi WhatsApp, kod rujukan ringkas turut ditulis dalam mesej anda supaya kami dapat memadankan mesej anda dengan rekod tersebut. Anda boleh memadam kod itu sebelum menghantarnya.",
          "Untuk melindungi borang daripada spam, kami menyimpan versi sehala (hash) alamat internet anda untuk tempoh yang singkat. Kami tidak menyimpan alamat itu sendiri.",
        ],
        list: [
          "nama anda, dan alamat e-mel dan/atau nombor telefon;",
          "sama ada projek untuk rumah atau perniagaan, jenis kerja yang dirancang, jenis ruang dan lokasinya;",
          "anggaran bajet dan bila anda ingin bermula;",
          "mesej anda tentang projek.",
        ],
      },
      {
        id: "tujuan",
        title: "Tujuan kami menggunakannya",
        paragraphs: [
          "Kami menggunakan maklumat anda untuk membalas pertanyaan anda, membincangkan dan menyediakan cadangan bagi projek anda atas permintaan anda, menyimpan rekod pertanyaan dan perkembangannya, dan melindungi borang daripada penyalahgunaan. Kami tidak menjual data anda dan tidak menggunakannya untuk pengiklanan.",
        ],
      },
      {
        id: "wajib",
        title: "Maklumat yang wajib diberikan",
        paragraphs: [
          "Di borang pertanyaan utama kami, nama anda, cara untuk dihubungi (e-mel atau telefon), sama ada projek untuk rumah atau perniagaan, dan mesej ringkas diperlukan untuk kami membalas; maklumat lain adalah pilihan. Di halaman pertanyaan pengubahsuaian kami, apa yang anda rancang, nama anda, nombor telefon, kawasan, jenis hartanah, anggaran bajet (atau \"Not sure yet\") dan bila anda ingin bermula diperlukan untuk menghantar borang; e-mel dan butiran lain adalah pilihan. Tanpa maklumat yang diperlukan, kami tidak dapat membalas.",
        ],
      },
      {
        id: "pihak-lain",
        title: "Pihak lain yang mengendalikan data",
        paragraphs: [
          "Maklumat anda diproses bagi pihak kami oleh pembekal perkhidmatan (pemproses data): hos laman web kami (Vercel), pembekal pangkalan data kami (Supabase), Google (Google Sheets), tempat kami menyimpan rekod pertanyaan daripada laman web ini, pembekal e-mel kami yang memaklumkan kami tentang pertanyaan baharu, dan agensi yang menguruskan laman web ini serta menyimpan rekod tersebut bagi pihak kami. Melainkan anda mematikan analitik, Google Analytics turut menerima maklumat tentang cara laman ini digunakan. Pembekal ini mungkin menyimpan data di pelayan di luar Malaysia; kami hanya menggunakan mereka atas terma yang melindungi data anda.",
          "Halaman pertanyaan pengubahsuaian kami membuka WhatsApp dengan jawapan anda sebagai mesej kepada kami. Mesej yang anda hantar di sana dikendalikan oleh WhatsApp (Meta) di bawah dasar privasinya sendiri.",
          "Jika projek anda diteruskan dan anda bersetuju, kami mungkin berkongsi maklumat yang diperlukan dengan kontraktor atau pembekal yang terlibat. Kami tidak mendedahkan data anda kepada pihak lain melainkan jika dikehendaki oleh undang-undang.",
        ],
      },
      {
        id: "analitik",
        title: "Kuki analitik",
        paragraphs: [
          "Kami menggunakan Google Analytics untuk memahami cara laman ini digunakan, contohnya halaman yang dibaca dan sama ada borang pertanyaan digunakan. Ia menetapkan kuki dan menerima maklumat seperti halaman yang anda lawati dan jenis peranti anda. Apabila anda menghantar pertanyaan, ia menerima jenis projek dan julat bajet yang anda pilih (jika ada), tetapi bukan nama, nombor telefon, alamat e-mel atau mesej anda. Ciri pengiklanan dimatikan.",
          "Ia berjalan dari halaman pertama anda melainkan anda mematikannya. Untuk mematikannya, tekan \"Turn off\" dalam mesej yang dipaparkan semasa lawatan pertama anda, atau gunakan pautan \"Analytics settings\" di bahagian bawah mana-mana halaman. Kami kemudian memadam kukinya dan tidak menjalankannya lagi dalam pelayar itu melainkan anda membenarkannya. Jika peranti anda ditetapkan kepada zon waktu Eropah, atau pelayar anda menyekat storan atau meminta laman web supaya tidak berkongsi data anda, ia hanya berjalan selepas anda membenarkannya.",
        ],
      },
      {
        id: "hak",
        title: "Pilihan dan hak anda",
        paragraphs: [
          `Anda boleh meminta untuk melihat data peribadi yang kami simpan tentang anda, meminta kami membetulkannya, mengehadkan penggunaannya, atau menarik balik persetujuan anda. Hubungi kami di ${contact}${address ? " atau tulis kepada kami di alamat di atas" : ""}. Kami mungkin perlu mengesahkan identiti anda sebelum bertindak atas permintaan, dan kami akan membalas dalam tempoh yang dibenarkan oleh undang-undang.`,
        ],
      },
      {
        id: "tempoh",
        title: "Tempoh simpanan",
        paragraphs: [
          "Kami menyimpan maklumat pertanyaan hanya selama yang diperlukan untuk pertanyaan anda dan sebarang projek berikutnya, kemudian memadamkannya: biasanya dalam tempoh dua tahun dari hubungan terakhir kita, melainkan kita sedang bekerjasama atau undang-undang menghendaki tempoh yang lebih lama.",
        ],
      },
      {
        id: "keselamatan",
        title: "Keselamatan",
        paragraphs: [
          "Pertanyaan dihantar melalui sambungan yang disulitkan dan disimpan dalam pangkalan data atau hamparan yang tidak boleh dibaca oleh orang awam. Hanya kakitangan ROUANG dan agensi yang menguruskan laman web ini yang memerlukannya boleh melihatnya. Jika berlaku pelanggaran data yang mungkin menyebabkan kemudaratan ketara kepada anda, kami akan memaklumkan anda dan Pesuruhjaya Perlindungan Data Peribadi seperti yang dikehendaki oleh undang-undang.",
        ],
      },
      {
        id: "perubahan",
        title: "Perubahan pada notis ini",
        paragraphs: ["Jika kami mengubah cara kami menggunakan data peribadi, kami akan mengemas kini notis ini dan tarikh di bahagian atas halaman."],
      },
    ],
  };
}
