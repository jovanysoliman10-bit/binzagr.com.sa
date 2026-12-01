export type JourneyChapter = {
  id: string
  number: string
  eyebrow: string
  eyebrowAr: string
  title: string
  titleAr: string
  body: string
  bodyAr: string
  start: number
  end: number
}

export const journeyChapters: JourneyChapter[] = [
  {
    id: 'origin',
    number: '01',
    eyebrow: 'Origin',
    eyebrowAr: 'المنشأ',
    title: 'From origin to every shelf.',
    titleAr: 'من المنشأ إلى كل رف.',
    body: "A single Binzagr container begins its journey at the port — carrying the world's brands toward homes across the Kingdom.",
    bodyAr: 'تبدأ رحلة حاوية واحدة من بن زقر في الميناء، حاملةً علامات عالمية نحو بيوت في جميع أنحاء المملكة.',
    start: 0,
    end: 0.145,
  },
  {
    id: 'lift',
    number: '02',
    eyebrow: 'The handover',
    eyebrowAr: 'التسليم',
    title: 'Precision, tonne by tonne.',
    titleAr: 'دقة بكل طن.',
    body: 'A gantry crane threads the container from quay to deck. Cable, weight and momentum move as one.',
    bodyAr: 'ترفع رافعة جسرية الحاوية من الرصيف إلى سطح السفينة. الكابل والوزن والحركة يعملون بتناغم.',
    start: 0.15,
    end: 0.3,
  },
  {
    id: 'ocean',
    number: '03',
    eyebrow: 'Open water',
    eyebrowAr: 'عرض البحر',
    title: 'Crossing oceans. Keeping promises.',
    titleAr: 'نعبر المحيطات. ونحفظ الوعود.',
    body: 'Across the sea, a single container carries more than cargo — it carries a standard.',
    bodyAr: 'عبر البحر، تحمل الحاوية أكثر من بضاعة — إنها تحمل معياراً.',
    start: 0.31,
    end: 0.595,
  },
  {
    id: 'arrival',
    number: '04',
    eyebrow: 'Arrival',
    eyebrowAr: 'الوصول',
    title: 'A new market. The same standard.',
    titleAr: 'سوق جديد. والمعيار نفسه.',
    body: "The ship berths in Saudi Arabia, where Binzagr's port teams take over.",
    bodyAr: 'ترسو السفينة في المملكة العربية السعودية، حيث تتولى فرق بن زقر في الميناء المهمة.',
    start: 0.605,
    end: 0.72,
  },
  {
    id: 'road',
    number: '05',
    eyebrow: 'The last mile',
    eyebrowAr: 'الطريق',
    title: 'From port to every shelf.',
    titleAr: 'من الميناء إلى كل رف.',
    body: "Loaded, checked and on the road. Binzagr's fleet connects the port to warehouses, retail and customers.",
    bodyAr: 'تُحمّل وتُفحص وتنطلق. أسطول بن زقر يربط الميناء بالمستودعات والتجزئة والعملاء.',
    start: 0.73,
    end: 0.935,
  },
  {
    id: 'inside',
    number: '06',
    eyebrow: 'Inside Binzagr',
    eyebrowAr: 'داخل بن زقر',
    title: 'Inside the network.',
    titleAr: 'داخل الشبكة.',
    body: 'From a single container to a nationwide distribution system.',
    bodyAr: 'من حاوية واحدة إلى نظام توزيع وطني.',
    start: 0.945,
    end: 1,
  },
]

export type JourneyStat = {
  value: string
  valueAr: string
  label: string
  labelAr: string
}

export const journeyStats: JourneyStat[] = [
  { value: '140+', valueAr: '140+', label: 'Years of legacy', labelAr: 'عاماً من الإرث' },
  { value: '700K+', valueAr: '700K+', label: 'Products moved daily', labelAr: 'منتج يومياً' },
  { value: '859', valueAr: '859', label: 'Trucks on the road', labelAr: 'شاحنة على الطريق' },
  { value: '15K', valueAr: '15K', label: 'Customers served daily', labelAr: 'عميل يومياً' },
  { value: 'KSA & GCC', valueAr: 'السعودية والخليج', label: 'Regional reach', labelAr: 'انتشار إقليمي' },
  {
    value: 'Food · Beverage',
    valueAr: 'غذائي · مشروبات',
    label: 'Personal Care · Home Care',
    labelAr: 'عناية شخصية · منزلية',
  },
]

export type RouteNode = {
  label: string
  labelAr: string
}

export const routeNodes: RouteNode[] = [
  { label: 'Origin', labelAr: 'المنشأ' },
  { label: 'Port', labelAr: 'الميناء' },
  { label: 'Ocean', labelAr: 'المحيط' },
  { label: 'Saudi Arabia', labelAr: 'السعودية' },
  { label: 'Warehouse', labelAr: 'المستودع' },
  { label: 'Customer', labelAr: 'العميل' },
]

export const journeyCopy = {
  en: {
    brandLine: 'Binzagr · Global logistics',
    location: 'Jeddah · Kingdom of Saudi Arabia',
    scroll: 'Scroll to begin',
    finalKicker: 'The journey continues',
    finalTitle: 'Inside the network.',
    finalBody:
      'From a single container to a nationwide distribution system — explore the people, brands and infrastructure behind Binzagr.',
    finalCta: 'Continue to our story',
    statsTitle: 'A network in motion',
    progress: 'Journey',
    reducedTitle: 'From origin to every shelf.',
    reducedBody:
      "A single Binzagr container travels from the international port to the Kingdom's shelves. 140+ years of trade, 859 trucks and a nationwide distribution network connect the world's brands with Saudi homes.",
    reducedStats: 'At a glance',
  },
  ar: {
    brandLine: 'بن زقر · الخدمات اللوجستية العالمية',
    location: 'جدة · المملكة العربية السعودية',
    scroll: 'مرّر للبدء',
    finalKicker: 'الرحلة مستمرة',
    finalTitle: 'داخل الشبكة.',
    finalBody:
      'من حاوية واحدة إلى نظام توزيع وطني — استكشف الأشخاص والعلامات والبنية التحتية التي تقف خلف بن زقر.',
    finalCta: 'تابع قصتنا',
    statsTitle: 'شبكة في حركة',
    progress: 'الرحلة',
    reducedTitle: 'من المنشأ إلى كل رف.',
    reducedBody:
      'تنتقل حاوية واحدة من بن زقر من الميناء الدولي إلى أرفف المملكة. أكثر من 140 عاماً من التجارة و859 شاحنة وشبكة توزيع وطنية تربط علامات العالم بالبيوت السعودية.',
    reducedStats: 'لمحة سريعة',
  },
} as const
