export const WEDDING_IMAGES = {
  splashWatercolor: '/src/assets/images/watercolor_couple_splash_1796593920047.jpg',
  heroLakeside: '/src/assets/images/lakeside_couple_hero_1796593920984.jpg',
  heroWatercolorPortrait: '/assets/aistudio/image_c87f69d2.png',
  momentLaughterWater: '/assets/aistudio/image_441f579b.png',
  momentHeritageSteps: '/assets/aistudio/image_2a2dc1e2.png',
  momentBoundByGrace: '/assets/aistudio/image_7b4399ed.png',
  curtainLeft: '/src/assets/images/watercolor_curtain_left_1796594513062.jpg',
  curtainRight: '/src/assets/images/watercolor_curtain_right_1796594513473.jpg',
  botanicalWreath: '/src/assets/images/watercolor_botanical_wreath_1796594514889.jpg',
  palaceFacade: '/src/assets/images/palace_arch_facade_1796594851246.jpg',
  carvedDoors: '/src/assets/images/carved_palace_doors_1796594852889.jpg',
  toranGarland: '/src/assets/images/watercolor_toran_garland_1796594854064.jpg',
  vineTopRight: '/src/assets/images/watercolor_vine_topright_1796594854862.jpg',
  panoramaLeft: '/src/assets/images/panorama_left_garden_1796594855710.jpg',
  panoramaRight: '/src/assets/images/panorama_right_mandap_1796594857124.jpg',
  sandstoneArch: '/src/assets/images/watercolor_sandstone_arch_1796595487085.jpg',
  chhatriPavilion: '/src/assets/images/watercolor_chhatri_pavilion_1796595488111.jpg',
  saveTheDateTemple: '/assets/aistudio/image_9afcad78.png',
  haldiArch: '/src/assets/images/haldi_royal_arch_frame_1796596215272.jpg',
  haldiToran: '/src/assets/images/haldi_marigold_hearts_1796596217437.jpg',
  baleArch: '/src/assets/images/bale_ivory_arch_frame_1796596219405.jpg',
  baleFoliage: '/src/assets/images/bale_bottom_foliage_1796596218894.jpg',
  muhurthamArch: '/src/assets/images/muhurtham_gold_arch_frame_1796596220079.jpg',
  muhurthamFoliage: '/src/assets/images/muhurtham_night_foliage_1796596221742.jpg',
  muhurthamLanterns: '/src/assets/images/ceremony_muhurtham_lanterns_1796595718540.jpg',
  patrikaCover: '/assets/aistudio/image_5c1a3ed2.png',
  patrikaSpread: '/assets/aistudio/image_1b1ef589.png',
  patrikaGanesha: '/src/assets/images/patrika_ganesha_emblem_1796651737353.jpg',
  heroRoyalArchway: '/src/assets/images/hero_royal_archway_palace_1796664338107.jpg',
  heroElephantsLotus: '/src/assets/images/hero_elephants_lotus_pond_1796664334271.jpg',
  rsvpTempleFooter:
    'https://lh3.googleusercontent.com/aida/ALJJyrD_e8AS9BvR104aXc4IVWV8yemMrX7ULW5yO7TyrxAhqoAOM2OqcNyThIgbD50fECjKJa6VB_ofETROu1YoM5XtNFBVianpy4ISD45sJZPcodKja_I_2u8AffD9WT-18vxTlvtVg4W_9qOl8k8a9CN2yr9amvwnXOuuAZBnr6_XpzClz4bxfg9_2askvDpB385_XzxQFTSwhdlXDyw5uZPN4rqi62XqFJGm2C5b0lriWovZJn4b8zFIZKQJOg',
} as const;

export const COUPLE_DETAILS = {
  invocation: '|| ಶ್ರೀ ಯಲ್ಲಮ್ಮ ದೇವಿ ಪ್ರಸನ್ನ ||',
  monogram: 'P & P',
  bride: {
    name: 'Pooja',
    degree: 'M.Sc.',
    parents: 'Smt. Shailaja & Sri Gurappa Dangi',
    hometown: 'Handiganur, Sindagi',
  },
  groom: {
    name: 'Prashad',
    degree: 'B.E.',
    parents: 'Smt. Kalpana & Sri Hanumantha',
    hometown: 'Sindagi, Vijayapura',
  },
  hostingFamily: 'Dangi Family • Handiganur, Sindagi',
  dateDisplay: '27 . 12 . 2026',
  fullDateDisplay: 'Sunday, 27 December 2026',
  muhurthamTime: '12:15 PM',
  lagna: 'Abhijit Lagna',
  city: 'Sindagi',
  venueName: 'Gundagi Function Hall',
  venueAddress: 'Moratagi Road, Sindagi, Vijayapura – 586128',
  mapsUrl: 'https://maps.app.goo.gl/t6GfrNst8Tk5ZQ7SA?g_st=aw',
  contacts: [
    { label: '+91 86601 78025', tel: '+918660178025' },
    { label: '+91 86602 11028', tel: '+918660211028' },
  ],
} as const;

export const STORY_MOMENTS = [
  {
    id: 'laughter-by-water',
    image: WEDDING_IMAGES.momentLaughterWater,
    imageClassName: 'object-cover object-top',
    alt: 'Prashad and Pooja laughing warmly at each other beside the water in ivory and emerald attire',
    caption: 'Laughter by the Water',
    detail: 'Every glance, a quiet promise',
  },
  {
    id: 'heritage-steps',
    image: WEDDING_IMAGES.momentHeritageSteps,
    imageClassName: 'object-cover object-[45%_55%] scale-[1.06]',
    alt: 'Prashad and Pooja seated together on grey granite steps holding hands and smiling',
    caption: 'On Heritage Steps',
    detail: 'Hand in hand, step by step',
  },
  {
    id: 'bound-by-grace',
    image: WEDDING_IMAGES.momentBoundByGrace,
    imageClassName: 'object-cover object-center',
    alt: 'Prashad and Pooja standing full-length by the water holding hands in traditional ivory attire',
    caption: 'Bound by Grace',
    detail: 'Rooted in tradition, stepping into forever',
  },
] as const;

export type CeremonyId = '24-dec' | '25-dec' | '27-dec';

export interface CeremonyAttire {
  kicker: string;
  headline: string;
  paletteName: string;
  swatches: Array<{ name: string; hex: string }>;
  forHer: {
    title: string;
    detail: string;
  };
  forHim: {
    title: string;
    detail: string;
  };
  note: string;
}

export interface ItineraryDay {
  id: CeremonyId;
  tabLabel: string;
  dateFull: string;
  dateLine: string;
  title: string;
  plaqueTitle: string;
  subtitle: string;
  time: string;
  lagna?: string;
  venueKicker?: string;
  venue?: string;
  showDirections?: boolean;
  emblem: 'haldi' | 'bale' | 'muhurtham';
  attire: CeremonyAttire;
}

export const ITINERARY_DAYS: ItineraryDay[] = [
  {
    id: '24-dec',
    tabLabel: '24 DEC',
    dateFull: 'Thursday, 24 December 2026',
    dateLine: 'THURSDAY  |  24TH  |  DECEMBER',
    title: 'HALDI',
    plaqueTitle: 'Haldi',
    subtitle: 'Turmeric, Marigold & Joyful Blessings',
    time: 'Morning Festivities',
    emblem: 'haldi',
    attire: {
      kicker: 'HALDI DRESS CODE',
      headline: 'Yellow, Mustard & Ivory',
      paletteName: 'Turmeric Yellow, Mustard & Warm Ivory',
      swatches: [
        { name: 'Turmeric', hex: '#E3AD2B' },
        { name: 'Mustard', hex: '#C2821B' },
        { name: 'Warm Ivory', hex: '#FAF6EE' },
      ],
      forHer: {
        title: 'Yellow or Ivory Traditional Wear',
        detail: 'Breezy cotton-silk saree, kurta set, or floral lehenga in mustard & ivory',
      },
      forHim: {
        title: 'Mustard or Ivory Kurta',
        detail: 'Light cotton or linen traditional kurta paired with ivory pyjama',
      },
      note: 'Sunlit, breathable traditional wear welcomed for an intimate morning of turmeric blessings.',
    },
  },
  {
    id: '25-dec',
    tabLabel: '25 DEC',
    dateFull: 'Friday, 25 December 2026',
    dateLine: 'FRIDAY  |  25TH  |  DECEMBER',
    title: 'BALE SASTRA',
    plaqueTitle: 'Bale Sastra',
    subtitle: 'The Sacred Green Bangle Ceremony',
    time: 'Auspicious Morning Ritual',
    emblem: 'bale',
    attire: {
      kicker: 'BALE SASTRA DRESS CODE',
      headline: 'Emerald Green & Gold',
      paletteName: 'Emerald Green, Antique Gold & Soft Ivory',
      swatches: [
        { name: 'Emerald', hex: '#154D3B' },
        { name: 'Antique Gold', hex: '#C8A24A' },
        { name: 'Warm Ivory', hex: '#FAF6EE' },
      ],
      forHer: {
        title: 'Emerald Green & Gold Silk Saree',
        detail: 'Traditional silk or Ilkal handloom saree paired with auspicious green glass bangles',
      },
      forHim: {
        title: 'Traditional Silk Kurta',
        detail: 'Emerald green or warm ivory traditional kurta with antique gold zari detailing',
      },
      note: 'Celebrating prosperity and sacred blessings in emerald green and gold heritage weaves.',
    },
  },
  {
    id: '27-dec',
    tabLabel: '27 DEC',
    dateFull: 'Sunday, 27 December 2026',
    dateLine: 'SUNDAY  |  27TH  |  DECEMBER',
    title: 'MUHURTHAM',
    plaqueTitle: 'Muhurtham',
    subtitle: '12:15 PM  •  Abhijit Lagna',
    time: '12:15 PM',
    lagna: 'Abhijit Lagna',
    venueKicker: 'VENUE',
    venue: 'Gundagi Function Hall, Moratagi Road, Sindagi, Vijayapura',
    showDirections: true,
    emblem: 'muhurtham',
    attire: {
      kicker: 'MUHURTHAM DRESS CODE',
      headline: 'Heritage Silks & Veshti',
      paletteName: 'Kanjeevaram Silk, Warm Ivory & Antique Gold',
      swatches: [
        { name: 'Forest Green', hex: '#1F3A2E' },
        { name: 'Warm Ivory', hex: '#FAF6EE' },
        { name: 'Antique Gold', hex: '#C8A24A' },
      ],
      forHer: {
        title: 'Kanjeevaram Silk Saree',
        detail: 'Rich Kanjeevaram or Mysore silk in ivory, emerald, or royal temple-gold borders',
      },
      forHim: {
        title: 'Traditional Veshti or Silk Kurta',
        detail: 'Ivory silk veshti (panche) & angavastram or festive silk kurta with zari trim',
      },
      note: 'Classic South Indian heritage attire welcomed for the sacred Abhijit Lagna Muhurtham.',
    },
  },
];

export function downloadWeddingCalendarEvent(): void {
  // 27 Dec 2026 12:15 PM IST = 06:45 AM UTC
  const icsLines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Pooja and Prasad Wedding//Invitation//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    'UID:pooja-prasad-muhurtham-20261227@shubhavivah.in',
    'DTSTAMP:20261206T080000Z',
    'DTSTART:20261227T064500Z',
    'DTEND:20261227T094500Z',
    'SUMMARY:Pooja & Prasad — Wedding Muhurtham',
    'DESCRIPTION:Shubha Vivah of Pooja (M.Sc.) & Prasad (B.E.). Muhurtham at 12:15 PM IST (Abhijit Lagna). Attire: Deep Forest Green, Warm Ivory & Antique Gold. Directions: https://maps.app.goo.gl/t6GfrNst8Tk5ZQ7SA?g_st=aw',
    'LOCATION:Gundagi Function Hall, Moratagi Road, Sindagi, Vijayapura - 586128',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([icsLines], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'Pooja-Prasad-Wedding-27Dec2026.ics';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
