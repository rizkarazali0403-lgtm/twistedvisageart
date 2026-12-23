/* Default public content for Twisted Visage. Used as fallback and as normalization base. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.TV_DEFAULT_CONTENT = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  return {
  "version": 2,
  "languages": [
    "en",
    "id"
  ],
  "ui": {
    "en": {
      "skipToContent": "Skip to content",
      "loaderEyebrow": "One brand · Two worlds",
      "loaderTagline": "Art Beyond the Ordinary",
      "loaderSkip": "Skip intro",
      "navPortfolio": "Portfolio",
      "navCommission": "Commission",
      "navAbout": "About",
      "navCharacters": "Characters",
      "navContact": "Contact",
      "navTerms": "Terms",
      "brandHomeLabel": "Twisted Visage — Lixue home",
      "languageLabel": "Choose language",
      "worldSwitchLabel": "Choose a creative world — left for Lixue Day, right for Lilith Night",
      "day": "DAY",
      "night": "NIGHT",
      "lixueDayLabel": "Lixue",
      "lilithNightLabel": "Lilith",
      "openMenu": "Open menu",
      "closeMenu": "Close menu",
      "footerIntro": "One brand, two creative worlds. Clean design by day, supernatural art by night.",
      "footerTwoWorlds": "Two worlds",
      "footerExplore": "Explore",
      "footerBottom": "ONE BRAND · TWO WORLDS",
      "homeServices": "Services",
      "homeServicesHeading": "What {persona} creates",
      "homeServicesLead": "Every service belongs to one of the two creative personas — keeping each world distinct and easy to explore.",
      "cardAvailable": "Available as part of the {persona} creative world.",
      "homeCommission": "Commission",
      "homeExploreOther": "Explore the other world:",
      "homeReady": "Ready to begin?",
      "homeReadyTitle": "Let’s make something twisted.",
      "homeReadyLead": "Review the exact prices, then send your brief through the contact page.",
      "homeSeePrices": "See commission prices",
      "homeContact": "Contact",
      "portfolioEyebrow": "Portfolio · Index",
      "portfolioTitle": "Work from both worlds.",
      "viewAll": "All work",
      "filterByPersona": "Filter portfolio by persona",
      "filterCategories": "{title} categories",
      "viewWork": "View {title}",
      "workDay": "Day",
      "workNight": "Night",
      "reviewFlag": "Manual confirmation needed",
      "viewSample": "View sample →",
      "moreWorkTitle": "More work coming soon",
      "moreWorkText": "Space reserved for future uploads.",
      "priceExact": "Exact supplied prices",
      "priceCaption": "{title} — IDR and USD shown as supplied, with no conversion.",
      "priceType": "Type",
      "priceIdr": "IDR",
      "priceUsd": "USD",
      "commissionEyebrow": "Commission",
      "commissionTitle": "Choose your world.",
      "commissionLead": "Separate commission sections and exact prices for Lixue and Lilith. No values are converted or corrected.",
      "personaTabLixue": "Lixue — Design",
      "personaTabLilith": "Lilith — Art",
      "personaCommission": "{persona} commission",
      "commissionIntroLixue": "Design, made deliberate.",
      "commissionIntroLilith": "Art, made from the unknown.",
      "commissionIntroLead": "Select a service below, then send the brief through the contact page. Payment follows the 50% DP / 50% final policy.",
      "otherServicesHeading": "Other {persona} services",
      "customQuote": "Custom quote",
      "otherServicesNote": "No price is listed for these services — request a quote and the price will be confirmed before work starts.",
      "priceNoteTitle": "Price note:",
      "priceNote": "Prices may vary depending on design complexity and client requirements. All amounts are preserved exactly as supplied; additional fees are never automatically included in the base price.",
      "turnaroundTitle": "Estimated turnaround",
      "turnaroundNote": "This is an estimate, not a guaranteed delivery date.",
      "commissionStatusLabel": "Commission status",
      "statusOpen": "Open",
      "statusLimited": "Limited slots",
      "statusClosed": "Closed",
      "statusOpenNote": "Commission requests are currently open.",
      "statusLimitedNote": "Commission requests are accepted, but availability is limited.",
      "statusClosedNote": "Commission requests are currently closed. Please check back later.",
      "requestCommission": "Request a {persona} commission",
      "readTerms": "Read terms & conditions",
      "additionalFees": "Additional fees — Logo & Poster",
      "chargedSeparately": "Charged separately",
      "feesNote": "These fees are not included in the base prices. Each one is quoted and approved before work begins.",
      "termsEyebrow": "Terms & Conditions",
      "termsTitle": "Commission terms.",
      "termsLead": "The same seven sections in Bahasa Indonesia and English. Choose a language, then use the section list to jump to a clause.",
      "termsLanguage": "Terms language",
      "termsQuestions": "Questions? Contact us",
      "aboutEyebrow": "About",
      "aboutTitle": "One brand. Two worlds.",
      "aboutLead": "Twisted Visage is a single creative home with two distinct personas, each with its own visual language and set of services.",
      "aboutLixue": "Lixue works in daylight: bright, clean, elegant and professional design for identities, posters, and branding.",
      "aboutLilith": "Lilith works after dark: mysterious, artistic and supernatural illustration — anime, chibi, dark fantasy and folklore.",
      "personasEyebrow": "The personas",
      "personasTitle": "Two ways to create.",
      "personasLead": "You can switch worlds at any time from the header. Each world keeps its own homepage, services and commission section.",
      "dayMode": "Day mode",
      "nightMode": "Night mode",
      "visitLixue": "Visit Lixue →",
      "visitLilith": "Visit Lilith →",
      "aboutHowTitle": "How a commission works",
      "aboutHowText": "Brief → quote → 50% DP → preview → two free revisions → 50% final payment → final files.",
      "readTermsShort": "Read the terms",
      "charactersEyebrow": "Characters",
      "charactersTitle": "The faces of both worlds.",
      "charactersLead": "The two personas and the supplied character art that defines them. One slot is open for a future character reveal.",
      "charSlotTitle": "Character slot open",
      "charSlotText": "Reserved for a future upload.",
      "commissionCharacter": "Commission a character",
      "seePortfolio": "See the portfolio",
      "contactEyebrow": "Contact",
      "contactTitle": "Send your brief.",
      "contactLead": "Tell us which world your project belongs to and what you need. Prices and terms are on the Commission page.",
      "reachTitle": "Reach the studio",
      "reachLead": "Direct email and social links are configured privately by the owner in the admin Settings panel. Visitors never see administrative controls here.",
      "emailLabel": "Email",
      "instagramLabel": "Instagram",
      "tiktokLabel": "TikTok",
      "notConnected": "Not connected yet",
      "openProfile": "Open profile",
      "openLink": "Open →",
      "inquiryTitle": "Commission inquiry",
      "formName": "Your name",
      "formWorld": "Creative world",
      "formWorldLixue": "Lixue — Day / Design",
      "formWorldLilith": "Lilith — Night / Art",
      "formService": "Service",
      "formServicePlaceholder": "e.g. Logo Design, Anime Art",
      "formBrief": "Brief",
      "formBriefPlaceholder": "Describe the idea, size, references and deadline.",
      "formSubmit": "Send request",
      "formCheckPrices": "Check prices",
      "formStatus": "Send your brief to the studio. Reference images are optional and private.",
      "clipboardFail": "Clipboard is blocked here. Select the text in the form fields to copy it manually.",
      "validationRequired": "Please complete all required fields before copying the inquiry.",
      "copied": "Message copied. Paste it into your chosen contact channel.",
      "modalClose": "Close sample",
      "modalSource": "Source file:",
      "modalFlagged": "Flagged for manual confirmation",
      "modalCta": "Commission similar work",
      "notFoundEyebrow": "404",
      "notFoundTitle": "That page is not in this world.",
      "notFoundLead": "Return to Lixue or Lilith, or explore the portfolio.",
      "homeLixue": "Lixue home",
      "homeLilith": "Lilith home",
      "pageTitleHomeLixue": "Lixue — Day Mode",
      "pageTitleHomeLilith": "Lilith — Night Mode",
      "pageTitlePortfolio": "Portfolio",
      "pageTitleCommission": "Commission",
      "pageTitleTerms": "Terms & Conditions",
      "pageTitleAbout": "About",
      "pageTitleCharacters": "Characters",
      "pageTitleContact": "Contact",
      "pageTitle404": "Page not found",
      "inquiryMessageTitle": "Twisted Visage commission inquiry",
      "inquiryName": "Name:",
      "inquiryWorld": "World:",
      "inquiryService": "Service:",
      "inquiryBrief": "Brief:",
      "inquiryPayment": "Payment policy: 50% DP before work begins, 50% after preview approval.",
      "formCopy": "Copy message",
      "formEmail": "Email",
      "formEmailPlaceholder": "you@example.com",
      "refLabel": "Reference images (optional)",
      "refHint": "Add as many reference images as you need. You can remove a file before sending.",
      "refAdd": "Add images",
      "refPolicy": "References help explain your request (character/OC, pose, outfit, expression, color/mood, style). They are used to understand your request, not to directly copy another artist?s work.",
      "refNotePlaceholder": "Note for this image (optional): character, pose, color, mood, etc.",
      "refEmpty": "No reference images selected.",
      "refTotal": "{count} file(s) selected",
      "refRemove": "Remove",
      "refTooLarge": "\"{name}\" is too large. Max {max} MB per image.",
      "refBadType": "\"{name}\" is not supported. Use PNG, JPG/JPEG, WebP, or GIF.",
      "refReady": "References ready to send with your request.",
      "refUploading": "Uploading references?",
      "refUploadOk": "Your request and references were sent to the studio.",
      "refUploadFail": "Could not send references. Please check your connection and try again, or copy the message and contact the studio directly."
    },
    "id": {
      "skipToContent": "Lewati ke konten",
      "loaderEyebrow": "Satu brand · Dua dunia",
      "loaderTagline": "Seni di Luar Biasa",
      "loaderSkip": "Lewati intro",
      "navPortfolio": "Portofolio",
      "navCommission": "Komisi",
      "navAbout": "Tentang",
      "navCharacters": "Karakter",
      "navContact": "Kontak",
      "navTerms": "Syarat",
      "brandHomeLabel": "Twisted Visage — beranda Lixue",
      "languageLabel": "Pilih bahasa",
      "worldSwitchLabel": "Pilih dunia kreatif — kiri untuk Lixue Siang, kanan untuk Lilith Malam",
      "day": "SIANG",
      "night": "MALAM",
      "lixueDayLabel": "Lixue — Siang",
      "lilithNightLabel": "Lilith — Malam",
      "openMenu": "Buka menu",
      "closeMenu": "Tutup menu",
      "footerIntro": "Satu brand, dua dunia kreatif. Desain bersih di siang hari, seni supranatural di malam hari.",
      "footerTwoWorlds": "Dua dunia",
      "footerExplore": "Jelajahi",
      "footerBottom": "SATU BRAND · DUA DUNIA",
      "homeServices": "Layanan",
      "homeServicesHeading": "Apa yang dibuat {persona}",
      "homeServicesLead": "Setiap layanan hanya masuk ke satu dari dua persona kreatif — sehingga tiap dunia tetap jelas dan mudah dijelajahi.",
      "cardAvailable": "Tersedia sebagai bagian dari dunia kreatif {persona}.",
      "homeCommission": "Komisi",
      "homeExploreOther": "Jelajahi dunia lainnya:",
      "homeReady": "Siap memulai?",
      "homeReadyTitle": "Mari buat sesuatu yang twisted.",
      "homeReadyLead": "Tinjau harga yang tercantum, lalu kirim brief melalui halaman kontak.",
      "homeSeePrices": "Lihat harga komisi",
      "homeContact": "Kontak",
      "portfolioEyebrow": "Portofolio · Indeks",
      "portfolioTitle": "Karya dari kedua dunia.",
      "viewAll": "Semua karya",
      "filterByPersona": "Filter portofolio berdasarkan persona",
      "filterCategories": "Kategori {title}",
      "viewWork": "Lihat {title}",
      "workDay": "Siang",
      "workNight": "Malam",
      "reviewFlag": "Perlu konfirmasi manual",
      "viewSample": "Lihat sampel →",
      "moreWorkTitle": "Karya lain segera hadir",
      "moreWorkText": "Ruang disediakan untuk unggahan berikutnya.",
      "priceExact": "Harga persis seperti diberikan",
      "priceCaption": "{title} — IDR dan USD ditampilkan persis seperti diberikan, tanpa konversi.",
      "priceType": "Jenis",
      "priceIdr": "IDR",
      "priceUsd": "USD",
      "commissionEyebrow": "Komisi",
      "commissionTitle": "Pilih duniamu.",
      "commissionLead": "Bagian komisi dan harga terpisah untuk Lixue dan Lilith. Tidak ada nilai yang dikonversi atau diperbaiki.",
      "personaTabLixue": "Lixue — Desain",
      "personaTabLilith": "Lilith — Seni",
      "personaCommission": "Komisi {persona}",
      "commissionIntroLixue": "Desain yang dibuat dengan sengaja.",
      "commissionIntroLilith": "Seni yang lahir dari yang tak diketahui.",
      "commissionIntroLead": "Pilih layanan di bawah, lalu kirim brief melalui halaman kontak. Pembayaran mengikuti kebijakan DP 50% / pelunasan 50%.",
      "otherServicesHeading": "Layanan {persona} lainnya",
      "customQuote": "Harga khusus",
      "otherServicesNote": "Belum ada harga untuk layanan ini — minta penawaran, dan harga akan dikonfirmasi sebelum pekerjaan dimulai.",
      "priceNoteTitle": "Catatan harga:",
      "priceNote": "Harga dapat berubah sesuai kompleksitas desain dan kebutuhan klien. Semua nominal dipertahankan persis seperti diberikan; biaya tambahan tidak otomatis masuk dalam harga dasar.",
      "turnaroundTitle": "Estimasi pengerjaan",
      "turnaroundNote": "Ini adalah estimasi, bukan janji tanggal selesai.",
      "commissionStatusLabel": "Status komisi",
      "statusOpen": "Buka",
      "statusLimited": "Slot terbatas",
      "statusClosed": "Tutup",
      "statusOpenNote": "Permintaan komisi saat ini dibuka.",
      "statusLimitedNote": "Permintaan komisi diterima, tetapi ketersediaan terbatas.",
      "statusClosedNote": "Permintaan komisi saat ini ditutup. Silakan cek kembali nanti.",
      "requestCommission": "Ajukan komisi {persona}",
      "readTerms": "Baca syarat & ketentuan",
      "additionalFees": "Biaya tambahan — Logo & Poster",
      "chargedSeparately": "Ditagihkan terpisah",
      "feesNote": "Biaya ini tidak termasuk dalam harga dasar. Setiap biaya ditawarkan dan disetujui sebelum pekerjaan dimulai.",
      "termsEyebrow": "Syarat & Ketentuan",
      "termsTitle": "Syarat komisi.",
      "termsLead": "Tujuh bagian yang sama dalam Bahasa Indonesia dan English. Pilih bahasa, lalu gunakan daftar bagian untuk melompat ke klausul.",
      "termsLanguage": "Bahasa syarat",
      "termsQuestions": "Ada pertanyaan? Hubungi kami",
      "aboutEyebrow": "Tentang",
      "aboutTitle": "Satu brand. Dua dunia.",
      "aboutLead": "Twisted Visage adalah satu rumah kreatif dengan dua persona yang berbeda, masing-masing dengan bahasa visual dan layanan tersendiri.",
      "aboutLixue": "Lixue bekerja di siang hari: desain cerah, bersih, elegan, dan profesional untuk identitas, poster, dan branding.",
      "aboutLilith": "Lilith bekerja setelah gelap: ilustrasi misterius, artistik, dan supranatural — anime, chibi, dark fantasy, dan folklor.",
      "personasEyebrow": "Para persona",
      "personasTitle": "Dua cara berkarya.",
      "personasLead": "Kamu dapat berganti dunia kapan saja dari header. Setiap dunia memiliki beranda, layanan, dan bagian komisinya sendiri.",
      "dayMode": "Mode siang",
      "nightMode": "Mode malam",
      "visitLixue": "Kunjungi Lixue →",
      "visitLilith": "Kunjungi Lilith →",
      "aboutHowTitle": "Bagaimana komisi berjalan",
      "aboutHowText": "Brief → penawaran → DP 50% → preview → dua revisi gratis → pelunasan 50% → file final.",
      "readTermsShort": "Baca syarat",
      "charactersEyebrow": "Karakter",
      "charactersTitle": "Wajah dari kedua dunia.",
      "charactersLead": "Dua persona dan seni karakter yang diberikan yang mendefinisikannya. Satu slot terbuka untuk pengumuman karakter berikutnya.",
      "charSlotTitle": "Slot karakter terbuka",
      "charSlotText": "Disediakan untuk unggahan berikutnya.",
      "commissionCharacter": "Pesan komisi karakter",
      "seePortfolio": "Lihat portofolio",
      "contactEyebrow": "Kontak",
      "contactTitle": "Kirim brief-mu.",
      "contactLead": "Sebutkan dunia mana yang cocok untuk proyekmu dan apa yang kamu butuhkan. Harga dan syarat ada di halaman Komisi.",
      "reachTitle": "Hubungi studio",
      "reachLead": "Tautan email dan media sosial diatur secara pribadi oleh pemilik di panel Settings admin. Pengunjung tidak melihat kontrol administratif di sini.",
      "emailLabel": "Email",
      "instagramLabel": "Instagram",
      "tiktokLabel": "TikTok",
      "notConnected": "Belum terhubung",
      "openProfile": "Buka profil",
      "openLink": "Buka →",
      "inquiryTitle": "Pertanyaan komisi",
      "formName": "Nama kamu",
      "formWorld": "Dunia kreatif",
      "formWorldLixue": "Lixue — Siang / Desain",
      "formWorldLilith": "Lilith — Malam / Seni",
      "formService": "Layanan",
      "formServicePlaceholder": "Mis. Desain Logo, Seni Anime",
      "formBrief": "Brief",
      "formBriefPlaceholder": "Jelaskan ide, ukuran, referensi, dan tenggat.",
      "formSubmit": "Kirim permintaan",
      "formCheckPrices": "Cek harga",
      "formStatus": "Kirim brief kamu ke studio. Gambar referensi opsional dan bersifat pribadi.",
      "clipboardFail": "Clipboard diblokir di sini. Pilih teks pada kolom formulir untuk menyalin manual.",
      "validationRequired": "Lengkapi semua kolom wajib sebelum menyalin pertanyaan.",
      "copied": "Pesan tersalin. Tempelkan ke kanal kontak pilihanmu.",
      "modalClose": "Tutup sampel",
      "modalSource": "File sumber:",
      "modalFlagged": "Ditandai untuk konfirmasi manual",
      "modalCta": "Pesan karya serupa",
      "notFoundEyebrow": "404",
      "notFoundTitle": "Halaman itu tidak ada di dunia ini.",
      "notFoundLead": "Kembali ke Lixue atau Lilith, atau jelajahi portofolio.",
      "homeLixue": "Beranda Lixue",
      "homeLilith": "Beranda Lilith",
      "pageTitleHomeLixue": "Lixue — Mode Siang",
      "pageTitleHomeLilith": "Lilith — Mode Malam",
      "pageTitlePortfolio": "Portofolio",
      "pageTitleCommission": "Komisi",
      "pageTitleTerms": "Syarat & Ketentuan",
      "pageTitleAbout": "Tentang",
      "pageTitleCharacters": "Karakter",
      "pageTitleContact": "Kontak",
      "pageTitle404": "Halaman tidak ditemukan",
      "inquiryMessageTitle": "Pertanyaan komisi Twisted Visage",
      "inquiryName": "Nama:",
      "inquiryWorld": "Dunia:",
      "inquiryService": "Layanan:",
      "inquiryBrief": "Brief:",
      "inquiryPayment": "Kebijakan pembayaran: DP 50% sebelum pekerjaan dimulai, 50% setelah preview disetujui.",
      "formCopy": "Salin pesan",
      "formEmail": "Email",
      "formEmailPlaceholder": "nama@contoh.com",
      "refLabel": "Gambar referensi (opsional)",
      "refHint": "Tambahkan gambar referensi sebanyak yang dibutuhkan. Kamu bisa menghapus file yang salah sebelum mengirim.",
      "refAdd": "Tambah gambar",
      "refPolicy": "Referensi membantu menjelaskan permintaanmu (karakter/OC, pose, pakaian, ekspresi, warna/suasana, gaya). Referensi digunakan untuk memahami permintaan klien, bukan untuk menyalin karya seniman lain secara langsung.",
      "refNotePlaceholder": "Catatan untuk gambar ini (opsional): karakter, pose, warna, suasana, dll.",
      "refEmpty": "Belum ada gambar referensi dipilih.",
      "refTotal": "{count} file dipilih",
      "refRemove": "Hapus",
      "refTooLarge": "\"{name}\" terlalu besar. Maksimal {max} MB per gambar.",
      "refBadType": "\"{name}\" tidak didukung. Gunakan PNG, JPG/JPEG, WebP, atau GIF.",
      "refReady": "Referensi siap dikirim bersama permintaanmu.",
      "refUploading": "Mengunggah referensi?",
      "refUploadOk": "Permintaan dan referensi kamu sudah terkirim ke studio.",
      "refUploadFail": "Referensi gagal dikirim. Periksa koneksi lalu coba lagi, atau salin pesan dan hubungi studio secara langsung."
    }
  },
  "tagline": {
    "en": "Art Beyond the Ordinary",
    "id": "Seni di Luar Biasa"
  },
  "portfolioIntro": {
    "en": "Every supplied asset is filed by what it actually is. Both posters sit under Poster Design; original character art stays with illustration.",
    "id": "Setiap aset yang diberikan dikelompokkan sesuai isinya. Kedua poster masuk Poster Design; seni karakter orisinal tetap bersama ilustrasi."
  },
  "contact": {
    "email": "twistedvisageart@gmail.com",
    "instagram": "",
    "tiktok": ""
  },
  "commission": {
    "status": "open",
    "turnaround": {
      "en": "Normal turnaround time is approximately 5–7 days. Completion may take longer when there is a high commission queue or the artist has personal commitments.",
      "id": "Estimasi pengerjaan normal adalah sekitar 5–7 hari. Waktu pengerjaan dapat lebih lama apabila terdapat antrean commission yang padat atau kesibukan pribadi pemilik."
    }
  },
  "copy": {
    "lixue": {
      "eyebrow": {
        "en": "Lixue",
        "id": "Lixue"
      },
      "title": {
        "en": "Design with a",
        "id": "Desain dengan"
      },
      "emphasis": {
        "en": "clear point of view.",
        "id": "sudut pandang yang jelas."
      },
      "lead": {
        "en": "Bright, clean and professional visuals for brands that want to be understood at a glance. Graphic design, identity, posters - shaped with care.",
        "id": "Visual cerah, bersih, dan profesional untuk brand yang ingin dipahami sekilas. Desain grafis, identitas, poster - dibuat dengan perhatian penuh."
      },
      "badge": {
        "en": "Lixue",
        "id": "Lixue"
      },
      "note": {
        "en": "Switch to Lilith for original, anime, chibi and supernatural artwork.",
        "id": "Beralih ke Lilith untuk karya original, anime, chibi, dan supranatural."
      },
      "cta": {
        "en": "View design portfolio",
        "id": "Lihat portofolio desain"
      }
    },
    "lilith": {
      "eyebrow": {
        "en": "Lilith",
        "id": "Lilith"
      },
      "title": {
        "en": "Art for the things",
        "id": "Seni untuk hal-hal"
      },
      "emphasis": {
        "en": "words cannot hold.",
        "id": "yang tak bisa dikatakan."
      },
      "lead": {
        "en": "Mysterious, imaginative and supernatural illustration. From anime and chibi commissions to dark fantasy and Indonesian folklore.",
        "id": "Ilustrasi misterius, imajinatif, dan supranatural. Dari komisi anime dan chibi hingga dark fantasy dan folklor Indonesia."
      },
      "badge": {
        "en": "Lilith",
        "id": "Lilith"
      },
      "note": {
        "en": "Switch to Lixue for graphic design, branding, and posters.",
        "id": "Beralih ke Lixue untuk desain grafis, branding, dan poster."
      },
      "cta": {
        "en": "View illustration portfolio",
        "id": "Lihat portofolio ilustrasi"
      }
    }
  },
  "services": {
    "lixue": [
      {
        "en": "Logo Design",
        "id": "Desain Logo"
      },
      {
        "en": "Poster Design",
        "id": "Desain Poster"
      },
      {
        "en": "Branding & Visual Identity",
        "id": "Branding & Identitas Visual"
      }
    ],
    "lilith": [
      {
        "en": "Original Art",
        "id": "Seni Original"
      },
      {
        "en": "Anime Art",
        "id": "Seni Anime"
      },
      {
        "en": "Chibi Art",
        "id": "Seni Chibi"
      },
      {
        "en": "Dark Fantasy & Supernatural",
        "id": "Dark Fantasy & Supranatural"
      },
      {
        "en": "Indonesian Folklore",
        "id": "Folklor Indonesia"
      }
    ]
  },
  "otherServices": {
    "lixue": [
      {
        "en": "Branding & Visual Identity",
        "id": "Branding & Identitas Visual"
      }
    ],
    "lilith": [
      {
        "en": "Dark Fantasy & Supernatural",
        "id": "Dark Fantasy & Supranatural"
      },
      {
        "en": "Indonesian Folklore",
        "id": "Folklor Indonesia"
      }
    ]
  },
  "workGroups": [
    {
      "persona": "lixue",
      "title": {
        "en": "Lixue — Graphic Design",
        "id": "Lixue — Desain Grafis"
      },
      "items": [
        {
          "id": "logo",
          "label": {
            "en": "Logo Design",
            "id": "Desain Logo"
          }
        },
        {
          "id": "poster",
          "label": {
            "en": "Poster Design",
            "id": "Desain Poster"
          }
        },
        {
          "id": "branding",
          "label": {
            "en": "Branding & Visual Identity",
            "id": "Branding & Identitas Visual"
          }
        },
        {
          "id": "other-graphic",
          "label": {
            "en": "Other Graphic Design",
            "id": "Desain Grafis Lainnya"
          }
        }
      ]
    },
    {
      "persona": "lilith",
      "title": {
        "en": "Lilith — Illustration",
        "id": "Lilith — Ilustrasi"
      },
      "items": [
        {
          "id": "original",
          "label": {
            "en": "Original Art",
            "id": "Seni Original"
          }
        },
        {
          "id": "anime",
          "label": {
            "en": "Anime Art",
            "id": "Seni Anime"
          }
        },
        {
          "id": "chibi",
          "label": {
            "en": "Chibi Art",
            "id": "Seni Chibi"
          }
        },
        {
          "id": "dark",
          "label": {
            "en": "Dark Fantasy & Supernatural",
            "id": "Dark Fantasy & Supranatural"
          }
        },
        {
          "id": "folklore",
          "label": {
            "en": "Indonesian Folklore",
            "id": "Folklor Indonesia"
          }
        }
      ]
    }
  ],
  "works": [
    {
      "id": "work-lixue-identity",
      "title": {
        "en": "Lixue Visual Identity",
        "id": "Lixue Visual Identity"
      },
      "file": "lixue original art.png",
      "group": "lilith",
      "category": "original",
      "label": {
        "en": "Original Art",
        "id": "Seni Original"
      },
      "persona": "lilith",
      "img": "assets/twisted-visage/lixue original art.png",
      "detail": {
        "en": "Supplied Lixue identity artwork. Presented as visual identity, not as an illustration commission.",
        "id": "Karya identitas Lixue yang diberikan. Ditampilkan sebagai identitas visual, bukan komisi ilustrasi."
      },
      "review": false
    },
    {
      "id": "work-chessy-logo",
      "title": {
        "en": "Chessy Logo",
        "id": "Chessy Logo"
      },
      "file": "chessy logo_20261218191117.png",
      "group": "lixue",
      "category": "logo",
      "label": {
        "en": "Logo Design",
        "id": "Desain Logo"
      },
      "persona": "lixue",
      "img": "assets/twisted-visage/chessy logo_20261218191117.png",
      "detail": {
        "en": "Original Chessy logo artwork, shown at its source proportions.",
        "id": "Karya logo Chessy orisinal, ditampilkan sesuai proporsi sumbernya."
      },
      "review": false
    },
    {
      "id": "work-cheesy-poster",
      "title": {
        "en": "Cheesy Poster",
        "id": "Cheesy Poster"
      },
      "file": "poster_cheesy.png",
      "group": "lixue",
      "category": "poster",
      "label": {
        "en": "Poster Design",
        "id": "Desain Poster"
      },
      "persona": "lixue",
      "img": "assets/cheesy_docs/poster_cheesy.webp",
      "detail": {
        "en": "Poster sample from the supplied brand material.",
        "id": "Sampel poster dari materi brand yang diberikan."
      },
      "review": false
    },
    {
      "id": "work-cheese-poster",
      "title": {
        "en": "Cheese Roll & Jelly Milk Poster",
        "id": "Cheese Roll & Jelly Milk Poster"
      },
      "file": "cheese roll and jelly milk.png",
      "group": "lixue",
      "category": "poster",
      "label": {
        "en": "Poster Design",
        "id": "Desain Poster"
      },
      "persona": "lixue",
      "img": "assets/twisted-visage/cheese roll and jelly milk.png",
      "detail": {
        "en": "Second supplied poster, now filed under Poster Design.",
        "id": "Poster kedua yang diberikan, kini masuk dalam Desain Poster."
      },
      "review": false
    },
    {
      "id": "work-untitled-study",
      "title": {
        "en": "Untitled Design Study",
        "id": "Untitled Design Study"
      },
      "file": "Untitled10.png",
      "group": "lixue",
      "category": "poster",
      "label": {
        "en": "Poster Design",
        "id": "Desain Poster"
      },
      "persona": "lixue",
      "img": "assets/twisted-visage/Untitled10.webp",
      "detail": {
        "en": "Source file gives no reliable content cue. Kept separate and flagged for manual confirmation rather than guessed.",
        "id": "File sumber tidak memberi petunjuk isi yang pasti. Tetap dipisahkan dan ditandai untuk konfirmasi manual, bukan ditebak."
      },
      "review": true
    },
    {
      "id": "work-lilith-original",
      "title": {
        "en": "Lilith — Original Art",
        "id": "Lilith — Original Art"
      },
      "file": "Lilith original art.png",
      "group": "lilith",
      "category": "original",
      "label": {
        "en": "Original Art",
        "id": "Seni Original"
      },
      "persona": "lilith",
      "img": "assets/twisted-visage/Lilith original art.png",
      "detail": {
        "en": "Night-mode signature artwork from Lilith.",
        "id": "Karya khas mode malam dari Lilith."
      },
      "review": false
    },
    {
      "id": "work-folklore",
      "title": {
        "en": "Javanese Folklore",
        "id": "Javanese Folklore"
      },
      "file": "Javanese folklore original art style.png",
      "group": "lilith",
      "category": "folklore",
      "label": {
        "en": "Indonesian Folklore",
        "id": "Folklor Indonesia"
      },
      "persona": "lilith",
      "img": "assets/twisted-visage/Javanese folklore original art style.png",
      "detail": {
        "en": "Folklore-inspired original art style sample.",
        "id": "Sampel gaya seni original yang terinspirasi folklor."
      },
      "review": false
    },
    {
      "id": "work-anime-half",
      "title": {
        "en": "Anime — Half Body",
        "id": "Anime — Half Body"
      },
      "file": "half body (anime).png",
      "group": "lilith",
      "category": "anime",
      "label": {
        "en": "Anime Art",
        "id": "Seni Anime"
      },
      "persona": "lilith",
      "img": "assets/twisted-visage/half body (anime).png",
      "detail": {
        "en": "Half-body anime commission sample.",
        "id": "Sampel komisi anime setengah badan."
      },
      "review": false
    },
    {
      "id": "work-anime-couple",
      "title": {
        "en": "Anime — Couple",
        "id": "Anime — Couple"
      },
      "file": "couple (anime).png",
      "group": "lilith",
      "category": "anime",
      "label": {
        "en": "Anime Art",
        "id": "Seni Anime"
      },
      "persona": "lilith",
      "img": "assets/twisted-visage/couple (anime).png",
      "detail": {
        "en": "Two-character anime commission sample.",
        "id": "Sampel komisi anime dengan dua karakter."
      },
      "review": false
    },
    {
      "id": "work-chibi-full",
      "title": {
        "en": "Chibi — Full Body",
        "id": "Chibi — Full Body"
      },
      "file": "full body chibi form_20261218190351.png",
      "group": "lilith",
      "category": "chibi",
      "label": {
        "en": "Chibi Art",
        "id": "Seni Chibi"
      },
      "persona": "lilith",
      "img": "assets/twisted-visage/full body chibi form_20261218190351.png",
      "detail": {
        "en": "Full-body chibi commission sample.",
        "id": "Sampel komisi chibi seluruh tubuh."
      },
      "review": false
    },
    {
      "id": "work-original-half",
      "title": {
        "en": "Original — Half Body",
        "id": "Original — Half Body"
      },
      "file": "half body_20261218190406.png",
      "group": "lilith",
      "category": "chibi",
      "label": {
        "en": "Chibi Art",
        "id": "Seni Chibi"
      },
      "persona": "lilith",
      "img": "assets/twisted-visage/half body_20261218190406.png",
      "detail": {
        "en": "Half-body original art sample. Distinct from the anime and chibi sets.",
        "id": "Sampel seni original setengah badan. Berbeda dari kumpulan anime dan chibi."
      },
      "review": false
    }
  ],
  "characters": [
    {
      "id": "char-lilith",
      "title": "Lilith",
      "label": {
        "en": "Night persona",
        "id": "Persona malam"
      },
      "description": {
        "en": "Lilith is the night-facing persona of Twisted Visage. Her world holds original art, anime, chibi, dark fantasy and Indonesian folklore.",
        "id": "Lilith adalah persona malam Twisted Visage. Dunianya berisi seni original, anime, chibi, dark fantasy, dan folklor Indonesia."
      },
      "persona": "lilith",
      "img": "assets/twisted-visage/Lilith original art.png"
    },
    {
      "id": "char-lixue",
      "title": "Lixue",
      "label": {
        "en": "Day persona",
        "id": "Persona siang"
      },
      "description": {
        "en": "Lixue is the day-facing persona of Twisted Visage. Her world focuses on logo design, posters, and branding.",
        "id": "Lixue adalah persona siang Twisted Visage. Dunianya berfokus pada desain logo, poster, dan branding."
      },
      "persona": "lixue",
      "img": "assets/twisted-visage/lixue original art.png"
    },
    {
      "id": "char-folklore",
      "title": "Folklore Study",
      "label": {
        "en": "Indonesian folklore",
        "id": "Folklor Indonesia"
      },
      "description": {
        "en": "A supplied study inspired by Javanese folklore and original art styling.",
        "id": "Studi yang diberikan dan terinspirasi oleh folklor Jawa serta gaya seni original."
      },
      "persona": "lilith",
      "img": "assets/twisted-visage/Javanese folklore original art style.png"
    },
    {
      "id": "char-anime",
      "title": "Anime Study",
      "label": {
        "en": "Anime art",
        "id": "Seni anime"
      },
      "description": {
        "en": "Supplied anime-style character artwork, shown as part of Lilith’s illustration world.",
        "id": "Karya karakter bergaya anime yang diberikan, ditampilkan sebagai bagian dari dunia ilustrasi Lilith."
      },
      "persona": "lilith",
      "img": "assets/twisted-visage/half body (anime).png"
    },
    {
      "id": "char-chibi",
      "title": "Chibi Study",
      "label": {
        "en": "Chibi art",
        "id": "Seni chibi"
      },
      "description": {
        "en": "A full-body chibi sample from the supplied commission material.",
        "id": "Sampel chibi seluruh tubuh dari materi komisi yang diberikan."
      },
      "persona": "lilith",
      "img": "assets/twisted-visage/full body chibi form_20261218190351.png"
    },
    {
      "id": "char-slot",
      "title": "Development Slot",
      "label": {
        "en": "Future character",
        "id": "Karakter berikutnya"
      },
      "description": {
        "en": "Reserved for a future character reveal. No artwork has been assigned yet.",
        "id": "Disediakan untuk pengumuman karakter berikutnya. Belum ada seni yang ditetapkan."
      },
      "persona": "lixue",
      "img": ""
    }
  ],
  "prices": {
    "lixue": [
      {
        "title": {
          "en": "Logo Design",
          "id": "Desain Logo"
        },
        "active": true,
        "rows": [
          {
            "type": {
              "en": "Typography / Simple Logo",
              "id": "Tipografi / Logo Sederhana"
            },
            "idr": "Rp85.000",
            "usd": "$5",
            "active": true
          },
          {
            "type": {
              "en": "Minimalist Logo",
              "id": "Logo Minimalis"
            },
            "idr": "Rp150.000",
            "usd": "$9",
            "active": true
          },
          {
            "type": {
              "en": "Custom Illustrated Logo",
              "id": "Logo Ilustrasi Kustom"
            },
            "idr": "Rp250.000",
            "usd": "$15",
            "active": true
          },
          {
            "type": {
              "en": "Complex Branding Logo",
              "id": "Logo Branding Kompleks"
            },
            "idr": "Rp350.000–500.000",
            "usd": "$20–28",
            "active": true
          }
        ]
      },
      {
        "title": {
          "en": "Poster Design",
          "id": "Desain Poster"
        },
        "active": true,
        "rows": [
          {
            "type": {
              "en": "Simple Poster",
              "id": "Poster Sederhana"
            },
            "idr": "Rp65.000",
            "usd": "$4",
            "active": true
          },
          {
            "type": {
              "en": "Promotional Poster",
              "id": "Poster Promosi"
            },
            "idr": "Rp100.000",
            "usd": "$6",
            "active": true
          },
          {
            "type": {
              "en": "Detailed Poster",
              "id": "Poster Detail"
            },
            "idr": "Rp175.000",
            "usd": "$10",
            "active": true
          }
        ]
      }
    ],
    "lilith": [
      {
        "title": {
          "en": "Original Art",
          "id": "Seni Original"
        },
        "active": true,
        "rows": [
          {
            "type": {
              "en": "Bust Up",
              "id": "Bust Up"
            },
            "idr": "Rp65.000",
            "usd": "$28",
            "active": true
          },
          {
            "type": {
              "en": "Half Body",
              "id": "Half Body"
            },
            "idr": "Rp105.000",
            "usd": "$38",
            "active": true
          },
          {
            "type": {
              "en": "Full Body",
              "id": "Full Body"
            },
            "idr": "Rp155.000",
            "usd": "$40",
            "active": true
          }
        ]
      },
      {
        "title": {
          "en": "Anime Art",
          "id": "Seni Anime"
        },
        "active": true,
        "rows": [
          {
            "type": {
              "en": "Bust Up",
              "id": "Bust Up"
            },
            "idr": "Rp50.000",
            "usd": "$20",
            "active": true
          },
          {
            "type": {
              "en": "Half Body",
              "id": "Half Body"
            },
            "idr": "Rp85.000",
            "usd": "$22",
            "active": true
          },
          {
            "type": {
              "en": "Full Body",
              "id": "Full Body"
            },
            "idr": "Rp130.000",
            "usd": "$30",
            "active": true
          }
        ]
      },
      {
        "title": {
          "en": "Chibi Art",
          "id": "Seni Chibi"
        },
        "active": true,
        "rows": [
          {
            "type": {
              "en": "Bust Up",
              "id": "Bust Up"
            },
            "idr": "Rp25.000",
            "usd": "$18",
            "active": true
          },
          {
            "type": {
              "en": "Half Body",
              "id": "Half Body"
            },
            "idr": "Rp35.000",
            "usd": "$15",
            "active": true
          },
          {
            "type": {
              "en": "Full Body",
              "id": "Full Body"
            },
            "idr": "Rp50.000",
            "usd": "$20",
            "active": true
          }
        ]
      }
    ]
  },
  "fees": [
    {
      "title": {
        "en": "Extra Revision",
        "id": "Revisi Tambahan"
      },
      "text": {
        "en": "Rp10.000–25.000, depending on scope.",
        "id": "Rp10.000–25.000, tergantung ruang lingkup."
      }
    },
    {
      "title": {
        "en": "Urgent Commission",
        "id": "Komisi Mendesak"
      },
      "text": {
        "en": "+30% of the base price.",
        "id": "+30% dari harga dasar."
      }
    },
    {
      "title": {
        "en": "Editable / Source File",
        "id": "File Editable / Sumber"
      },
      "text": {
        "en": "+30–50% of the base price.",
        "id": "+30–50% dari harga dasar."
      }
    },
    {
      "title": {
        "en": "Commercial Usage",
        "id": "Penggunaan Komersial"
      },
      "text": {
        "en": "+30–50% of the base price.",
        "id": "+30–50% dari harga dasar."
      }
    }
  ]
};
});
