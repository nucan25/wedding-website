import { normalizeImageGallery } from './adminAssetExport.js';
import heroImage from './assets/images/hero-1.svg';
import story1 from './assets/images/story-1.svg';
import story2 from './assets/images/story-2.svg';
import story3 from './assets/images/story-3.svg';
import story4 from './assets/images/story-3.svg';

const buildEvent = ({
  id,
  title,
  date,
  venueName,
  venueAddress,
  directionsUrl,
  googleMapsEmbedUrl,
  description,
  heroImage: eventHeroImage,
  coverAlt,
  buttonLabel,
}) => ({
  id,
  title,
  date,
  venueName,
  venueAddress,
  directionsUrl,
  googleMapsEmbedUrl,
  description,
  heroImage: eventHeroImage,
  coverAlt,
  buttonLabel,
});

export function readAdminOverrides() {
  if (typeof window === 'undefined') return {};

  if (window.__weddingProjectConfig) {
    try {
      return typeof window.__weddingProjectConfig === 'string'
        ? JSON.parse(window.__weddingProjectConfig)
        : window.__weddingProjectConfig;
    } catch {
      return {};
    }
  }

  try {
    const raw = window.localStorage.getItem(ADMIN_STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // Safari/private mode may block localStorage. Fall back to sessionStorage below.
  }

  try {
    const raw = window.sessionStorage.getItem(ADMIN_STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // Some browsers may also block sessionStorage in private mode.
  }

  if (typeof window !== 'undefined' && window.__weddingAdminCache) {
    try {
      return JSON.parse(window.__weddingAdminCache);
    } catch {
      return {};
    }
  }

  return {};
}

export function saveAdminOverrides(payload) {
  if (typeof window === 'undefined') return false;

  const value = JSON.stringify(payload);
  window.__weddingProjectConfig = payload;

  try {
    window.localStorage.setItem(ADMIN_STORAGE_KEY, value);
    return true;
  } catch {
    try {
      window.sessionStorage.setItem(ADMIN_STORAGE_KEY, value);
      return true;
    } catch {
      window.__weddingAdminCache = value;
      return true;
    }
  }
}

const defaultConfig = {
  couple: ['Sümeyye', 'Nurullah'],
  eventName: 'Düğün Davetiyesi',
  date: '2027-01-30T18:00:00+03:00',
  venueName: 'Armada Düğün ve Kongre Salonu',
  venueAddress: 'Harput Mahallesi, 5. Sk. No:17, 25070 Palandöken/Erzurum',
  directionsUrl:
    'https://www.google.com/maps/dir/Armada+D%C3%BC%C4%9F%C3%BCn+Ve+Kongre+Salonu,+Harput+Mahallesi,+5.+Sk.+No:17,+25070+Paland%C3%B6ken%2FErzurum/Armada+D%C3%BC%C4%9F%C3%BCn+Ve+Kongre+Salonu,+Harput+Mahallesi,+5.+Sk.+No:17,+25070+Paland%C3%B6ken%2FErzurum/@39.9373297,41.3578315,11.7z/data=!4m13!4m12!1m5!1m1!1s0x406e5ef3a39d4aff:0x32d2fe29f04edc56!2m2!1d41.2448973!2d39.8877113!1m5!1m1!1s0x406e5ef3a39d4aff:0x32d2fe29f04edc56!2m2!1d41.2448973!2d39.8877113?entry=ttu&g_ep=EgoyMDI2MTEwOS4wIKXMDSoASAFQAw%3D%3D',
  googleMapsEmbedUrl:
    'https://www.google.com/maps?q=Armada%20D%C3%BC%C4%9F%C3%BCn%20Ve%20Kongre%20Salonu%2C%20Harput%20Mahallesi%2C%205.%20Sk.%20No%3A17%2C%2025070%20Paland%C3%B6ken%2FErzurum&output=embed',
  siteUrl: 'https://simeyye-nurullah-wedding.nucan1996.workers.dev',
  musicTitle: 'Aşkın Mevsimi Olmaz Ki',
  musicUrl: '/audio/dugun.mp3',
  musicByEvent: {
    'event-wedding': {
      title: 'Düğün Teması',
      url: '/audio/dugun.mp3',
    },
    'event-kina': {
      title: 'Kına Teması',
      url: '/audio/kina.mp3',
    },
    'event-gelin-cikarma': {
      title: 'Gelin Çıkarma Teması',
      url: '/audio/gelin-cikarma.mp3',
    },
  },
  defaultEventId: 'event-wedding',
  events: {
    'event-wedding': buildEvent({
      id: 'event-wedding',
      title: 'Düğün',
      date: '2027-01-30T18:00:00+03:00',
      venueName: 'Armada Düğün ve Kongre Salonu',
      venueAddress: 'Harput Mahallesi, 5. Sk. No:17, 25070 Palandöken/Erzurum',
      directionsUrl:
        'https://www.google.com/maps/dir/Armada+D%C3%BC%C4%9F%C3%BCn+Ve+Kongre+Salonu,+Harput+Mahallesi,+5.+Sk.+No:17,+25070+Paland%C3%B6ken%2FErzurum/Armada+D%C3%BC%C4%9F%C3%BCn+Ve+Kongre+Salonu,+Harput+Mahallesi,+5.+Sk.+No:17,+25070+Paland%C3%B6ken%2FErzurum/@39.9373297,41.3578315,11.7z/data=!4m13!4m12!1m5!1m1!1s0x406e5ef3a39d4aff:0x32d2fe29f04edc56!2m2!1d41.2448973!2d39.8877113!1m5!1m1!1s0x406e5ef3a39d4aff:0x32d2fe29f04edc56!2m2!1d41.2448973!2d39.8877113?entry=ttu&g_ep=EgoyMDI2MTEwOS4wIKXMDSoASAFQAw%3D%3D',
      googleMapsEmbedUrl:
        'https://www.google.com/maps?q=Armada%20D%C3%BC%C4%9F%C3%BCn%20Ve%20Kongre%20Salonu%2C%20Harput%20Mahallesi%2C%205.%20Sk.%20No%3A17%2C%2025070%20Paland%C3%B6ken%2FErzurum&output=embed',
      description:
        'Yıllarca hayalini kurduğumuz gün geldi; sevdiklerimizle kucaklaşmalar, gözyaşları ve kahkahalarla dolu bir akşam geçireceğiz. Sizinle aynı salonda olmak bizim için en büyük mutluluk.',
      heroImage,
      coverAlt: 'Düğün kapak görseli',
      buttonLabel: 'Düğün',
    }),
    'event-kina': buildEvent({
      id: 'event-kina',
      title: 'Kına Gecesi',
      date: '2027-01-28T18:00:00+03:00',
      venueName: 'Canlar Düğün Salonu',
      venueAddress: 'Osmangazi, 13. Ara Sk., 25070 Palandöken/Erzurum',
      directionsUrl:
        'https://www.google.com/maps/search/?api=1&query=Canlar+D%C3%BC%C4%9F%C3%BCn+Salonu+Osmangazi+13.+Ara+Sk.+25070+Paland%C3%B6ken%2FErzurum',
      googleMapsEmbedUrl:
        'https://www.google.com/maps?q=Osmangazi%2C%2013.%20Ara%20Sk.%2C%2025070%20Paland%C3%B6ken%2FErzurum&output=embed',
      description:
        'Geleneklerimizi sevgiyle yaşayacağımız, aile sıcaklığının ve müziğin bir arada olduğu özel bir gece. Bu mutluluğu sizlerle paylaşmak istiyoruz.',
      heroImage: story2,
      coverAlt: 'Kına gecesi kapak görseli',
      buttonLabel: 'Kına',
    }),
    'event-gelin-cikarma': buildEvent({
      id: 'event-gelin-cikarma',
      title: 'Gelin Çıkarma',
      date: '2027-01-30T09:00:00+03:00',
      venueName: 'Yunus Emre Mah. Hürmet Sok. Doğuşehir Sitesi A Blok, Kayakyolu, Erzurum',
      venueAddress: 'Yunus Emre Mah. Hürmet Sok. Doğuşehir Sitesi A Blok, Kayakyolu, Erzurum',
      directionsUrl: 'https://www.google.com/maps?q=39.881035,41.275146',
      googleMapsEmbedUrl: 'https://www.google.com/maps?q=39.881035,41.275146&output=embed',
      description:
        'Sabahın erken saatlerinde başlayan konvoyumuz, gelin çıkarma coşkusu ve baba ocağından alınan dualarla dolu unutulmaz bir yolculuk.',
      heroImage: story3,
      coverAlt: 'Gelin çıkarma kapak görseli',
      buttonLabel: 'Gelin Çıkarma',
    }),
  },
  kınaEvent: {
    title: 'Kına Gecesi',
    date: '2027-01-28T18:00:00+03:00',
    venueName: 'Canlar Düğün Salonu',
    venueAddress: 'Osmangazi, 13. Ara Sk., 25070 Palandöken/Erzurum',
    directionsUrl:
      'https://www.google.com/maps/search/?api=1&query=Canlar+D%C3%BC%C4%9F%C3%BCn+Salonu+Osmangazi+13.+Ara+Sk.+25070+Paland%C3%B6ken%2FErzurum',
    description: 'Kına gecesi için özel bir karşılama ve aile toplantısı.',
  },
  gelinCikarmaEvent: {
    title: 'Sabah Gelin Çıkarma',
    date: '2027-01-30T09:00:00+03:00',
    venueName: 'Yunus Emre Mah. Hürmet Sok. Doğuşehir Sitesi A Blok, Kayakyolu, Erzurum',
    venueAddress: 'Yunus Emre Mah. Hürmet Sok. Doğuşehir Sitesi A Blok, Kayakyolu, Erzurum',
    directionsUrl: 'https://www.google.com/maps?q=39.881035,41.275146',
    description: 'Sabah gelin çıkarma için hazırlık ve yolculuk detayları.',
  },
  palette: 'romantik, sıcak krem + adaçayı yeşili, serif başlık',
  storyIntro:
    'Küçük tesadüflerle başlayan yolculuğumuz, her adımda büyüyen bir sevgiye dönüştü. Şimdi en güzel ‘merhaba’yı sizlere söyleme vaktimiz.',
  story: [
    {
      year: '2021',
      title: 'İlk Yolculuk',
      text: 'Karımı çokkkk seviyorummmm.',
      image: story2,
    },
    {
      year: '2024',
      title: 'Teklif',
      text: 'Karımı çokkkk seviyorummmm.',
      image: story3,
    },
    {
      year: '2027',
      title: 'Düğün Günü',
      text: 'Karımı çokkkk seviyorummmm.',
      image: story4,
    },
  ],
  storyByEvent: {
    'event-wedding': {
      intro: 'Karımı çokkkk seviyorummmm.',
      items: [
        {
          year: '2021',
          title: 'İlk Yolculuk',
          text: 'Karımı çokkkk seviyorummmm.',
          image: story2,
        },
        {
          year: '2024',
          title: 'Teklif',
          text: 'Karımı çokkkk seviyorummmm.',
          image: story3,
        },
        {
          year: '2027',
          title: 'Düğün Günü',
          text: 'Karımı çokkkk seviyorummmm.',
          image: story4,
        },
      ],
    },
    'event-kina': {
      intro: 'Karımı çokkkk seviyorummmm.',
      items: [
        {
          year: '2027',
          title: 'Kına Öncesi',
          text: 'Karımı çokkkk seviyorummmm.',
          image: story1,
        },
        {
          year: '2027',
          title: 'Aile Sıcaklığı',
          text: 'Karımı çokkkk seviyorummmm.',
          image: story2,
        },
        {
          year: '2027',
          title: 'Kına Anı',
          text: 'Karımı çokkkk seviyorummmm.',
          image: story3,
        },
      ],
    },
    'event-gelin-cikarma': {
      intro: 'Karımı çokkkk seviyorummmm.',
      items: [
        {
          year: '2027',
          title: 'Hazırlık',
          text: 'Karımı çokkkk seviyorummmm.',
          image: story2,
        },
        {
          year: '2027',
          title: 'Yolculuk',
          text: 'Karımı çokkkk seviyorummmm.',
          image: story3,
        },
        {
          year: '2027',
          title: 'Ayrılık ve Başlangıç',
          text: 'Karımı çokkkk seviyorummmm.',
          image: story4,
        },
      ],
    },
  },
  programByEvent: {
    'event-wedding': [
      {
        time: '18:00',
        title: 'Karşılama',
        description: 'Sevdiklerimizi sıcak bir karşılama ile ağırlıyoruz; heyecanımızı birlikte paylaşıyoruz.',
      },
      {
        time: '19:00',
        title: 'Tören',
        description: 'Nikâh törenimiz; kalpten gelen ‘evet’lerle yeni hayatımıza ‘merhaba’ dediğimiz an.',
      },
      {
        time: '19:15',
        title: 'Yemek',
        description: 'Akşam yemeğimiz ve kutlamamızın başlangıcı; sofrada bir araya geliyoruz.',
      },
      {
        time: '19:45',
        title: 'Dans',
        description: 'Müziğin ve dansın kalbimize dokunduğu, gecenin sonuna dek süren coşkulu eğlence.',
      },
    ],
    'event-kina': [
      {
        time: '18:00',
        title: 'Karşılama',
        description:
          'Ailemiz ve yakın dostlarımızla buluştuğumuz, sıcak bir hoş geldiniz ve ilk kahkahaların yankılandığı an.',
      },
      {
        time: '20:00',
        title: 'Kına Töreni',
        description: 'Ellerimize kına yakıldığı, dualar edildiği ve geleneğimizi sevgiyle yaşadığımız tören.',
      },
      {
        time: '20:30',
        title: 'Dans',
        description: 'Ritmin hiç düşmediği, sevdiğimiz şarkılarla gecenin sonuna dek süren eğlence ve dans.',
      },
    ],
    'event-gelin-cikarma': [
      {
        time: '09:00',
        title: 'Hazırlık',
        description: 'Sabahın ilk ışıklarıyla başlayan hazırlıklar, aile koşturmacası ve heyecan dolu bekleyiş.',
      },
      {
        time: '09:30',
        title: 'Yolculuk',
        description: 'Davul zurna ve kornalar eşliğinde gelin çıkarmaya doğru hareket ettiğimiz coşkulu konvoy.',
      },
      {
        time: '11:00',
        title: 'Damat Evine Dönüş',
        description: 'Konvoyumuzla damat evine dönüş; mutluluğumuz ve tebessümümüzle yeni günümüze devam.',
      },
    ],
  },
  faqsByEvent: {
    'event-wedding': [
      {
        question: 'Kıyafet kodu nedir?',
        answer: 'Şık ve resmî davet kıyafeti rica ediyoruz. Takım elbise veya abiye/elbise uygun olur.',
      },
      {
        question: 'Otopark var mı?',
        answer: 'Armada Düğün ve Kongre Salonu çevresinde misafir otoparkı mevcuttur.',
      },
      {
        question: 'Hava durumu için ne bilmeliyim?',
        answer: 'Akşam serin olabilir; ince bir mont veya şal yanınızda olsun. Karşılama 18.00’de başlıyor.',
      },
    ],
    'event-kina': [
      {
        question: 'Akşam ne zaman başlıyor?',
        answer: 'Kına gecesi karşılamamız 18.00’de başlıyor. Kına töreni 20.00, eğlence 20.30 civarında.',
      },
    ],
    'event-gelin-cikarma': [
      {
        question: 'Sabah saat kaçta başlıyor?',
        answer: 'Gelin çıkarma hazırlıkları 09.00’de başlıyor. Konvoy 09.30’da hareket ediyor.',
      },
      {
        question: 'Yolculuk için hazırlık gerekli mi?',
        answer: 'Sıcak ve rahat kıyafet, uygun ayakkabı ve şarjı dolu telefon yeterli.',
      },
    ],
  },
  program: [
    {
      time: '18:00',
      title: 'Karşılama',
      description: 'Sevdiklerimizi sıcak bir karşılama ile ağırlıyoruz; heyecanımızı birlikte paylaşıyoruz.',
    },
    {
      time: '19:00',
      title: 'Tören',
      description: 'Nikâh törenimiz; kalpten gelen ‘evet’lerle yeni hayatımıza ‘merhaba’ dediğimiz an.',
    },
    {
      time: '19:15',
      title: 'Yemek',
      description: 'Akşam yemeğimiz ve kutlamamızın başlangıcı; sofrada bir araya geliyoruz.',
    },
    {
      time: '19:45',
      title: 'Dans',
      description: 'Müziğin ve dansın kalbimize dokunduğu, gecenin sonuna dek süren coşkulu eğlence.',
    },
  ],
  faqs: [
    {
      question: 'Kıyafet kodu nedir?',
      answer:
        'Şık ve resmî davet kıyafeti rica ediyoruz. Kadınlar için elbise veya abiye, erkekler için takım elbise uygun olur.',
    },
    {
      question: 'Çocuklar katılabilir mi?',
      answer: 'Evet, çocuklarımızı da aramızda görmekten mutluluk duyarız.',
    },
    {
      question: 'Otopark var mı?',
      answer: 'Etkinlik mekânlarında misafir otoparkı bulunmaktadır.',
    },
    {
      question: 'Hava durumu için ne bilmeliyim?',
      answer: 'Ocak ayında Erzurum’da hava soğuk olabilir; mont veya şal getirmenizi öneririz.',
    },
    {
      question: 'Konaklama önerisi var mı?',
      answer: 'Şehir dışından gelen misafirlerimiz için bize ulaşabilirsiniz; yardımcı olmaktan memnuniyet duyarız.',
    },
  ],
  imageGallery: [story1, story2, story3],
  heroImage,
};

function mergeStoryByEvent(baseStoryByEvent, overrides = {}) {
  const merged = { ...baseStoryByEvent };

  Object.entries(overrides).forEach(([eventId, eventStory]) => {
    if (!eventStory) return;

    const baseEventStory = merged[eventId] ?? {};
    merged[eventId] = {
      ...baseEventStory,
      ...eventStory,
      items: Array.isArray(eventStory.items)
        ? eventStory.items.map((item, index) => ({
            ...(baseEventStory.items?.[index] ?? {}),
            ...item,
          }))
        : Array.isArray(baseEventStory.items)
          ? baseEventStory.items
          : [],
    };
  });

  return merged;
}

export function getWeddingConfig() {
  const adminOverrides = readAdminOverrides();
  const mergedProgramByEvent = {
    ...defaultConfig.programByEvent,
    ...(adminOverrides.programByEvent ?? {}),
  };
  const mergedFaqsByEvent = {
    ...defaultConfig.faqsByEvent,
    ...(adminOverrides.faqsByEvent ?? {}),
  };

  return {
    ...defaultConfig,
    ...adminOverrides,
    programByEvent: mergedProgramByEvent,
    faqsByEvent: mergedFaqsByEvent,
    program: Array.isArray(adminOverrides.program)
      ? adminOverrides.program
      : mergedProgramByEvent[defaultConfig.defaultEventId] ?? defaultConfig.program,
    faqs: Array.isArray(adminOverrides.faqs)
      ? adminOverrides.faqs
      : mergedFaqsByEvent[defaultConfig.defaultEventId] ?? defaultConfig.faqs,
    musicByEvent: {
      ...defaultConfig.musicByEvent,
      ...(adminOverrides.musicByEvent ?? {}),
    },
    events: Object.fromEntries(
      Object.entries(defaultConfig.events).map(([eventId, eventValue]) => [
        eventId,
        {
          ...eventValue,
          ...(adminOverrides.events?.[eventId] ?? {}),
          heroImage: adminOverrides.events?.[eventId]?.heroImage || eventValue.heroImage,
        },
      ]),
    ),
    storyByEvent: mergeStoryByEvent(defaultConfig.storyByEvent, adminOverrides.storyByEvent),
    imageGallery: normalizeImageGallery(
      Array.isArray(adminOverrides.imageGallery)
        ? adminOverrides.imageGallery
        : defaultConfig.imageGallery,
    ),
    heroImage: adminOverrides.heroImage || defaultConfig.heroImage,
  };
}

export const weddingConfig = getWeddingConfig();
export const ADMIN_PASSWORD = 'admin';
export const ADMIN_STORAGE_KEY = 'wedding-admin-config-v1';

export default weddingConfig;
