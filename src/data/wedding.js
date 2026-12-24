/**
 * Wedding configuration data — copied from the printed invitation card.
 *
 * Sections with an empty list are hidden on the page: fill in `contacts` or
 * `programme` and they appear automatically.
 */

export const weddingData = {
  couple: {
    groom: {
      km: "ហ៊ាន សម្បត្តិ",
      en: "Hean Sambath",
      shortKm: "សម្បត្តិ",
      shortEn: "Sambath",
      initialKm: "ស",
      initialEn: "S"
    },
    bride: {
      km: "តុន ចាន់ថង",
      en: "Ton ChanThorng",
      shortKm: "ចាន់ថង",
      shortEn: "ChanThorng",
      initialKm: "ថ",
      initialEn: "T"
    }
  },
  families: {
    groom: {
      father: { km: "លោក សរ ហ៊ុន", en: "Mr. Sor Hun" },
      mother: { km: "អ្នកស្រី សយ ចំរើន", en: "Mrs. Suy Chomroen" }
    },
    bride: {
      father: { km: "លោក តុន ប៊ុនភ្លន់", en: "Mr. Ton Bunplon" },
      mother: { km: "អ្នកស្រី ទឹម ស៊ីថា", en: "Mrs. Tim Sitha" }
    }
  },
  date: "2027-02-13T17:00:00+07:00",
  timeIsPlaceholder: false,
  dateIsPlaceholder: false,
  lunar: {
    km: "ត្រូវនឹងថ្ងៃសៅរ៍ ៧កើត ខែមាឃ ឆ្នាំមមី អដ្ឋស័ក ព.ស.២៥៧០",
    en: "7th waxing day of Meak, Year of the Horse, B.E. 2570"
  },
  venue: {
    name: {
      km: "គេហដ្ឋានខាងស្រី",
      en: "The Bride’s House"
    },
    address: {
      km: "ភូមិកំពង់ថ្កូវ២ ឃុំកំពង់ថ្កូវ ស្រុកក្រឡាញ់ ខេត្តសៀមរាប",
      en: "Kompong Tkav II Village, Kompong Tkav Commune, Krolanh District, Siem Reap Province"
    },
    // Location of the "Scan Map" QR printed on the card
    lat: 13.5908269,
    lng: 103.4134261,
    mapsUrl: "https://www.google.com/maps/search/?api=1&query=13.5908269,103.4134261",
    note: {
      km: "(ខាងលិចមន្ទីរពេទ្យបង្អែកស្រុកក្រឡាញ់)",
      en: "(West of Krolanh Referral Hospital)"
    }
  },
  // e.g. { label: "012 345 678", tel: "+85512345678" }
  contacts: [],
  // e.g. { km: "កម្មវិធីទី១ …", en: "Day 1 · …", rows: [
  //        { t: "05:00", pkm: "ល្ងាច", pen: "PM", km: "…", en: "…", main: true } ] }
  programme: [],
  films: [
    {
      id: "film-1",
      km: "អង្គរវត្ត",
      en: "Angkor Wat"
    },
    {
      id: "film-3",
      km: "រឿងរ៉ាវរបស់យើង",
      en: "Our story"
    },
    {
      id: "film-2",
      km: "ក្រោមម្លប់ប្រាសាទ",
      en: "In the temple’s shade"
    }
  ],
  story: [],
  gift: {
    enabled: true,
    accounts: [
      {
        side: { km: "តុន ចាន់ថង", en: "Ton ChanThorng" },
        bank: "ABA · KHQR",
        name: "CHANTHANG TON",
        qr: "/img/gift/khqr.webp"
      }
    ]
  },
  music: "/audio/ភ្ជាប់និស្ស័យ.m4a",
  siteUrl: "https://together-one-pi.vercel.app"
};
