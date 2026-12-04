const BRAND = {
  name: 'أَرِيج',
  latin: 'Areej Parfums',
  tagline: 'دار العطور الفاخرة',
  city: 'الرياض',
  vat: '300012345600003',
  cr: '1010567890'
};

const ProductsData = [
  {
    id: 1,
    name: 'سُلطان العود',
    category: 'رجالي',
    family: 'عودي خشبي',
    price: 520,
    oldPrice: 640,
    rating: 4.8,
    reviews: 128,
    popularity: 98,
    concentration: 'أو دو بارفان',
    concentrationCode: 'EDP',
    sizeMl: 75,
    sizes: [
      { ml: 30, price: 240 },
      { ml: 75, price: 520 },
      { ml: 100, price: 640 }
    ],
    image: 'perfume_sultan_oud.png',
    description: 'تحفة عطرية رجالية تجمع بين عود كمبودي معتّق وقاعدة جلدية دافئة، مع لمسة من التوابل الملكية التي تمنح الحضورَ هيبةً لا تُنسى. يُفتَح على نَفَحات البرغموت والزعفران، ثم يستقرّ على عنبر ومسك الغزال ليطوف بفوحان آسر يدوم طوال اليوم.',
    shortDesc: 'عود كمبودي معتّق مع جلد دافع وتوابل ملكية.',
    notes: {
      top: ['برغموت كالابري', 'زعفران', 'هيل'],
      heart: ['عود كمبودي', 'جلد', 'إيريس'],
      base: ['عنبر رمادي', 'مسك', 'خشب الأرز']
    },
    ingredients: 'عطور مركّزة 22%، كحول نباتي، ماء مقطّر، خلاصة العود الطبيعي، زيت العنبر، مستخلص الجلد النباتي',
    longevity: 12,
    sillage: 'قوي جداً',
    occasions: ['مناسبات مسائية', 'اجتماعات رسمية', 'الشتاء'],
    gender: 'للرجال',
    badge: 'الأكثر مبيعاً',
    badgeClass: 'badge-premium',
    featured: true,
    inStock: true,
    tags: ['عود', 'رجالي', 'توابل', 'جلد', 'فاخر', 'مركّز'],
    createdAt: '2026-01-18'
  },
  {
    id: 2,
    name: 'عنبر نجد',
    category: 'رجالي',
    family: 'شرقي غني',
    price: 380,
    oldPrice: null,
    rating: 4.6,
    reviews: 94,
    popularity: 84,
    concentration: 'أو دو بارفان',
    concentrationCode: 'EDP',
    sizeMl: 90,
    sizes: [
      { ml: 50, price: 260 },
      { ml: 90, price: 380 },
      { ml: 120, price: 470 }
    ],
    image: 'perfume_anbar_najd.png',
    description: 'عنبر الصحراء كما لم تعرفه من قبل: صمغة عنبر دافئة تُروى بخشب الأرز والباتشولي، مع ومضة زعفران تعطي الافتتاحية عمقاً شرقياً أصيلاً. خيار مَن يُفضّل الحضور الهادئ الثقيل.',
    shortDesc: 'عنبر دافئ مع زعفران وخشب الأرز.',
    notes: {
      top: ['زعفران', 'برغموت', 'قرفة سيلانية'],
      heart: ['عنبر سائل', 'لبان ذكر', 'ورد طائفي'],
      base: ['خشب الأرز', 'باتشولي', 'فانيليا سوداء']
    },
    ingredients: 'زيت العنبر، خلاصة اللبان، زعفران، خشب الأرز، باتشولي، كحول نباتي 96%',
    longevity: 10,
    sillage: 'قوي',
    occasions: ['أجواء باردة', 'مجلس', 'سهرة'],
    gender: 'للرجال',
    badge: null,
    badgeClass: null,
    featured: false,
    inStock: true,
    tags: ['عنبر', 'رجالي', 'شرقي', 'زعفران', 'دافئ'],
    createdAt: '2025-11-06'
  },
  {
    id: 3,
    name: 'صدى الصندل',
    category: 'رجالي',
    family: 'خشبي منعش',
    price: 310,
    oldPrice: 360,
    rating: 4.4,
    reviews: 71,
    popularity: 66,
    concentration: 'أو دو تواليت',
    concentrationCode: 'EDT',
    sizeMl: 100,
    sizes: [
      { ml: 50, price: 190 },
      { ml: 100, price: 310 }
    ],
    image: 'perfume_sada_sandal.png',
    description: 'صندل مايسوري كريمي يمتزج بالفيتيفر الطازج وحبات الحبهان ليومٍ طويل في المكتب أو على الطريق. خفيف على البشرة، ثابت في الذاكرة، مثالي للاستخدام اليومي في صيف السعودية.',
    shortDesc: 'صندل كريمي وفيتيفر أخضر للاستخدام اليومي.',
    notes: {
      top: ['ليمون صقلي', 'نعناع', 'حبهان'],
      heart: ['صندل مايسوري', 'فيتيفر', 'ياسمين'],
      base: ['مسك أبيض', 'خشب الكشمير', 'عنبر فاتح']
    },
    ingredients: 'زيت الصندل الطبيعي، فيتيفر بوربون، حمضيات صقلية، مسك نباتي، كحول نباتي',
    longevity: 7,
    sillage: 'متوسط',
    occasions: ['دوام يومي', 'بعد الصلاة', 'الصيف'],
    gender: 'للرجال',
    badge: 'خصم 14%',
    badgeClass: 'badge-sale',
    featured: false,
    inStock: true,
    tags: ['صندل', 'رجالي', 'منعش', 'يومي', 'خشبي'],
    createdAt: '2025-09-12'
  },

  {
    id: 4,
    name: 'ياقوتة الورد',
    category: 'نسائي',
    family: 'زهري فواكهي',
    price: 420,
    oldPrice: 490,
    rating: 4.9,
    reviews: 203,
    popularity: 96,
    concentration: 'أو دو بارفان',
    concentrationCode: 'EDP',
    sizeMl: 75,
    sizes: [
      { ml: 30, price: 210 },
      { ml: 75, price: 420 },
      { ml: 100, price: 520 }
    ],
    image: 'perfume_yakout_ward.png',
    description: 'باقة ورد دمشقي مفتّحة على فراش من الفاونيا والتوت الوردي، تُغمَس في قاعدة مشمّية ناعمة تترك أثراً حريرياً على البشرة. أنثوية راقية تناسب النهار والسهرة على حدٍّ سواء.',
    shortDesc: 'ورد دمشقي وفاونيا بقاعدة مشمّية حريرية.',
    notes: {
      top: ['ليتشي', 'توت وردي', 'برغموت'],
      heart: ['ورد دمشقي', 'فاونيا', 'بنفسج'],
      base: ['مسكيات بيضاء', 'مسك', 'خشب أبيض']
    },
    ingredients: 'ماء الورد الدمشقي، زيت الورد العطري، خلاصة الفاونيا، مسك أبيض، كحول نباتي',
    longevity: 9,
    sillage: 'قوي',
    occasions: ['نهار أنيق', 'زفاف', 'موعد'],
    gender: 'للنساء',
    badge: 'الأكثر مبيعاً',
    badgeClass: 'badge-premium',
    featured: true,
    inStock: true,
    tags: ['ورد', 'نسائي', 'زهري', 'فاونيا', 'إشراق'],
    createdAt: '2026-02-02'
  },
  {
    id: 5,
    name: 'عسل الياسمين',
    category: 'نسائي',
    family: 'زهري شرقي',
    price: 340,
    oldPrice: null,
    rating: 4.7,
    reviews: 156,
    popularity: 88,
    concentration: 'أو دو بارفان',
    concentrationCode: 'EDP',
    sizeMl: 50,
    sizes: [
      { ml: 30, price: 220 },
      { ml: 50, price: 340 },
      { ml: 90, price: 480 }
    ],
    image: 'perfume_asal_yasmin.png',
    description: 'ياسمين مصري متفتّح عند الفجر يذوب في عسل السدر الجبلي، مع توبا روز وفانيليا بوربونية تمنح الذيل دفئاً ذهبياً. عطرٌ يشبه غروباً صحراوياً هادئاً.',
    shortDesc: 'ياسمين وعسل سدر بقاعدة فانيلا دافئة.',
    notes: {
      top: ['يوسفي', 'زهر البرتقال', 'خوخ أبيض'],
      heart: ['ياسمين إسباني', 'عسل سدر', 'زهور التوبيروز'],
      base: ['فانيليا بوربونية', 'باتشولي فاتح', 'كراميل مملّح']
    },
    ingredients: 'خلاصة الياسمين، عسل سدر طبيعي، زيت التوبا روز، فانيليا، كحول نباتي',
    longevity: 10,
    sillage: 'قوي',
    occasions: ['سهرة', 'شتاء', 'مناسبات عائلية'],
    gender: 'للنساء',
    badge: 'مميز',
    badgeClass: 'badge-gold',
    featured: true,
    inStock: true,
    tags: ['ياسمين', 'عسل', 'نسائي', 'دافئ', 'شرقي'],
    createdAt: '2025-12-20'
  },
  {
    id: 6,
    name: 'حرير الفانيليا',
    category: 'نسائي',
    family: 'غورماند ناعم',
    price: 290,
    oldPrice: null,
    rating: 4.5,
    reviews: 88,
    popularity: 70,
    concentration: 'أو دو بارفان',
    concentrationCode: 'EDP',
    sizeMl: 75,
    sizes: [
      { ml: 30, price: 160 },
      { ml: 75, price: 290 }
    ],
    image: 'perfume_hareer_vanilla.png',
    description: 'فانيليا مدغشقرية حقيقية تُنسَج مع حَبّ التونكا ولوزٍ محروق، فتخرج رائحة تشبه الحرير على الجلد. مثالية للنساء اللواتي يفضلن العطور الناعمة التي لا تعلو على الحضور.',
    shortDesc: 'فانيليا مدغشقرية وتونكا ولمسة لوز.',
    notes: {
      top: ['لوز محروق', 'قمر الدين'],
      heart: ['فانيليا مدغشقرية', 'تونكا بين', 'ياسمين ناعم'],
      base: ['مسك حريري', 'خشب الصندل', 'راتنج البنزوين']
    },
    ingredients: 'خلاصة الفانيليا الطبيعية، حبوب التونكا، زيت اللوز، مسك حريري، كحول نباتي',
    longevity: 8,
    sillage: 'متوسط',
    occasions: ['يومي', 'دافئ', 'قبل النوم'],
    gender: 'للنساء',
    badge: null,
    badgeClass: null,
    featured: false,
    inStock: true,
    tags: ['فانيليا', 'نسائي', 'ناعم', 'تونكا', 'حرير'],
    createdAt: '2025-10-01'
  },

  {
    id: 7,
    name: 'مسك الطهارة',
    category: 'للجنسين',
    family: 'مسكي نظيف',
    price: 260,
    oldPrice: 300,
    rating: 4.6,
    reviews: 174,
    popularity: 90,
    concentration: 'أو دو بارفان',
    concentrationCode: 'EDP',
    sizeMl: 60,
    sizes: [
      { ml: 30, price: 150 },
      { ml: 60, price: 260 },
      { ml: 100, price: 380 }
    ],
    image: 'perfume_misk_tahara.png',
    description: 'مسك أبيض نقي يُنسَج مع بتلات الإيريس وماء الورد، برائحة نظيفة تُشبه الملابس البيضاء بعد الشمس. خالٍ من الكحول في تركيبته الزيتية، ومناسب للاستخدام بعد الوضوء والصلاة.',
    shortDesc: 'مسك أبيض نقي بلمسة إيريس وورد.',
    notes: {
      top: ['ماء ورد', 'برغموت ناعم'],
      heart: ['إيريس', 'زهر الليمون', 'قطن أبيض'],
      base: ['مسك أبيض', 'صندل فاتح', 'أخشاب بيضاء']
    },
    ingredients: 'مسك أبيض طبيعي، زيت إيريس، ماء ورد، زبدة شيا عطرية، قاعدة زيتية خالية من الكحول',
    longevity: 6,
    sillage: 'هادئ',
    occasions: ['يومي', 'المسجد', 'العمل'],
    gender: 'للجنسين',
    badge: 'خصم 13%',
    badgeClass: 'badge-sale',
    featured: true,
    inStock: true,
    tags: ['مسك', 'للجنسين', 'نظيف', 'خفيف', 'يومي'],
    createdAt: '2025-08-15'
  },
  {
    id: 8,
    name: 'لبان الشرق',
    category: 'للجنسين',
    family: 'راتنجي بخوري',
    price: 330,
    oldPrice: null,
    rating: 4.4,
    reviews: 62,
    popularity: 62,
    concentration: 'أو دو بارفان',
    concentrationCode: 'EDP',
    sizeMl: 75,
    sizes: [
      { ml: 50, price: 250 },
      { ml: 75, price: 330 }
    ],
    image: 'perfume_luban_alsharq.png',
    description: 'لبان حُوجي ذهبي يُبخَّر مع خشب السِّدر ومقدارٍ من الفلفل الوردي، في توليفة روحانية عميقة تشبه مجالس البخور القديمة. عطر لمن يبحث عن أثرٍ لا يُنسى.',
    shortDesc: 'لبان حُوجي مع سدر وفلفل وردي.',
    notes: {
      top: ['فلفل وردي', 'كزبرة خضراء', 'ليمون أخضر'],
      heart: ['لبان حُوجي', 'خشب السِّدر', 'مُر'],
      base: ['تين وبخور', 'عنبر', 'جلد فاتح']
    },
    ingredients: 'راتنج اللبان الحقيقي، خشب السِّدر، الميُر، زيت العنبر، كحول نباتي',
    longevity: 11,
    sillage: 'قوي جداً',
    occasions: ['بخور', 'شتاء', 'مجلس'],
    gender: 'للجنسين',
    badge: null,
    badgeClass: null,
    featured: false,
    inStock: true,
    tags: ['لبان', 'بخور', 'للجنسين', 'راتنجي', 'روحاني'],
    createdAt: '2025-07-28'
  },
  {
    id: 9,
    name: 'زهر النارنج',
    category: 'للجنسين',
    family: 'حمضي عطري',
    price: 240,
    oldPrice: null,
    rating: 4.3,
    reviews: 57,
    popularity: 55,
    concentration: 'أو دو تواليت',
    concentrationCode: 'EDT',
    sizeMl: 100,
    sizes: [
      { ml: 50, price: 160 },
      { ml: 100, price: 240 }
    ],
    image: 'perfume_zahr_alnaranj.png',
    description: 'زهر البرتقال الأندلسي المقطوف مع أوراق البرتقال وإكليل الجبل على قاعدة مسك خفيفة. انتعاش متوسطي نظيف يكسر حرّظ الظهيرة ويمنح إحساس الاستحمام البارد.',
    shortDesc: 'زهر برتقال وبتيجرين بانتعاش متوسطي.',
    notes: {
      top: ['برتقال مرّ', 'ليمون', 'جريب فروت'],
      heart: ['زهر النارنج', 'أوراق البرتقال', 'إكليل الجبل'],
      base: ['مسك خفيف', 'أرز أبيض', 'عنبر نباتي']
    },
    ingredients: 'زيت النارنج، زيت إكليل الجبل، حمضيات متوسطية، مسك نباتي، كحول نباتي',
    longevity: 5,
    sillage: 'هادئ',
    occasions: ['صيف', 'رياضة', 'نهار'],
    gender: 'للجنسين',
    badge: 'جديد',
    badgeClass: 'badge-new',
    featured: false,
    inStock: true,
    tags: ['نارنج', 'حمضي', 'للجنسين', 'منعش', 'صيفي'],
    createdAt: '2026-03-05'
  },

  {
    id: 10,
    name: 'ورد الطائف',
    category: 'فاخر',
    family: 'وردي مطلق',
    price: 780,
    oldPrice: null,
    rating: 5,
    reviews: 141,
    popularity: 99,
    concentration: 'إكسترا دو بارفان',
    concentrationCode: 'Extrait',
    sizeMl: 50,
    sizes: [
      { ml: 20, price: 380 },
      { ml: 50, price: 780 },
      { ml: 100, price: 1380 }
    ],
    image: 'perfume_ward_taif.png',
    description: 'دهن الورد الطائفي الأصلي بنسبة تركيز عالية، مُقطَّر على ماء الورد في معصرة الطائف نفسها. قطرتان تكفيان ليومٍ كامل: ورد أحمر حقيقي بعسلٍ وخشبٍ فاتح، لمعة ذهبية على الجلد.',
    shortDesc: 'دهن ورد طائفي أصلي مـُقطَّر تقليدياً.',
    notes: {
      top: ['ورد طائفي طازج', 'قمر الدين'],
      heart: ['دهن الورد المطلق', 'عسل', 'زهور التوبيروز'],
      base: ['عود فاتح', 'عنبر', 'مسك حرير']
    },
    ingredients: 'دهن ورد طائفي طبيعي 100%، ماء ورد مركّز، عسل سدر، زيت العنبر، تركيز 32%',
    longevity: 16,
    sillage: 'أسطوري',
    occasions: ['أعراس', 'مناسبات كبرى', 'اقتناء حصري'],
    gender: 'نسائي / فاخر',
    badge: 'حصري',
    badgeClass: 'badge-exclusive',
    featured: true,
    inStock: true,
    tags: ['ورد الطائف', 'فاخر', 'دهن', 'إكسترا', 'حصري'],
    createdAt: '2026-01-05'
  },
  {
    id: 11,
    name: 'ليالي العود الملكي',
    category: 'فاخر',
    family: 'عودي ملكي',
    price: 890,
    oldPrice: 1050,
    rating: 4.9,
    reviews: 97,
    popularity: 94,
    concentration: 'إكسترا دو بارفان',
    concentrationCode: 'Extrait',
    sizeMl: 60,
    sizes: [
      { ml: 30, price: 490 },
      { ml: 60, price: 890 }
    ],
    image: 'perfume_layali_oud.png',
    description: 'عود هندي مُعتّق سبع سنوات، يُغلَّف بالزعفران والورد الطائفي والعنبر الأسود في زيتٍ ثقيل يتغيّر مع حرارة الجسم. عطر يقتنى ولا يُهدى إلا لعزيز.',
    shortDesc: 'عود هندي معتّق مع زعفران وعنبر أسود.',
    notes: {
      top: ['زعفران', 'ورد طائفي', 'هيل أخضر'],
      heart: ['عود هندي معتّق', 'جلد ملكي', 'مُر'],
      base: ['عنبر أسود', 'مسك غزال', 'خشب العود المحروق']
    },
    ingredients: 'عود هندي معتّق، دهن العود الطبيعي، زعفران، عنبر أسود، ماء ورد، تركيز 30%',
    longevity: 18,
    sillage: 'أسطوري',
    occasions: ['مجالس ملكية', 'شتاء', 'مناسبات رسمية'],
    gender: 'رجالي / فاخر',
    badge: 'حصري',
    badgeClass: 'badge-exclusive',
    featured: true,
    inStock: true,
    tags: ['عود هندي', 'فاخر', 'معتّق', 'عنبر', 'حصري'],
    createdAt: '2025-12-11'
  },
  {
    id: 12,
    name: 'جُمان البحر',
    category: 'فاخر',
    family: 'ملحي فاخر',
    price: 640,
    oldPrice: null,
    rating: 4.7,
    reviews: 48,
    popularity: 76,
    concentration: 'أو دو بارفان إنتنس',
    concentrationCode: 'EDP Intense',
    sizeMl: 50,
    sizes: [
      { ml: 30, price: 420 },
      { ml: 50, price: 640 }
    ],
    image: 'perfume_juman_al_bahr.png',
    description: 'عنبر النزا الرمادي المُذوّب على بياض اللؤلؤ والملح البحري وقطرات من المسك الأبيض. عطرٌ بحري فاخر لا يُشبه أحداً، هادئٌ في الافتتاح وعاصفٌ في الذيل.',
    shortDesc: 'عنبر نزا وملح بحري على قاعدة لؤلؤية.',
    notes: {
      top: ['ملح بحري', 'ليمون أمالفي', 'يوسفي هندي'],
      heart: ['عنبر نزا رمادي', 'إيريس', 'زهر الليمون'],
      base: ['لؤلؤ أبيض', 'مسك', 'خشب دافئ']
    },
    ingredients: 'صبغة العنبر الرمادي، مستخلص الإيريس، ملح بحري عطري، مسك أبيض، كحول نباتي نقي',
    longevity: 13,
    sillage: 'قوي',
    occasions: ['سهرة ساحلية', 'ربيع', 'مناسبات خاصة'],
    gender: 'للجنسين',
    badge: 'جديد',
    badgeClass: 'badge-new',
    featured: true,
    inStock: true,
    tags: ['عنبر نزا', 'فاخر', 'بحري', 'لؤلؤ', 'للجنسين'],
    createdAt: '2026-03-18'
  }
];

ProductsData.forEach(p => {
  p.images = [p.image];
});

const CATEGORIES = ['رجالي', 'نسائي', 'للجنسين', 'فاخر'];
const FAMILIES = [...new Set(ProductsData.map(p => p.family))];
const CONCENTRATIONS = [...new Set(ProductsData.map(p => p.concentrationCode))];
const PRICE_BOUNDS = {
  min: Math.min(...ProductsData.map(p => p.price)),
  max: Math.max(...ProductsData.map(p => p.price))
};

const Products = {
  getAll() { return ProductsData; },
  getById(id) { return ProductsData.find(p => p.id === Number(id)); },
  getFeatured() { return ProductsData.filter(p => p.featured).slice(0, 8); },
  getByCategory(cat) {
    if (!cat || cat === 'الكل') return ProductsData;
    return ProductsData.filter(p => p.category === cat);
  },
  getCategories() { return ['الكل', ...CATEGORIES]; },
  countByCategory(cat) { return this.getByCategory(cat).length; },
  getBestSellers(n = 4) {
    return [...ProductsData].sort((a, b) => b.popularity - a.popularity).slice(0, n);
  },
  getNewest(n = 4) {
    return [...ProductsData].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, n);
  },
  getRelated(product, n = 4) {
    if (!product) return [];
    const sameCat = ProductsData.filter(p => p.id !== product.id && p.category === product.category);
    const others = ProductsData.filter(p => p.id !== product.id && p.category !== product.category)
      .sort((a, b) => b.popularity - a.popularity);
    return [...sameCat, ...others].slice(0, n);
  },
  getCheapest() { return Math.min(...ProductsData.map(p => p.price)); },

  search(query) {
    const q = (query || '').trim().toLowerCase();
    if (!q) return ProductsData;
    const norm = s => (s || '').toLowerCase();
    return ProductsData.filter(p =>
      norm(p.name).includes(q) ||
      norm(p.description).includes(q) ||
      norm(p.shortDesc).includes(q) ||
      norm(p.category).includes(q) ||
      norm(p.family).includes(q) ||
      norm(p.concentration).includes(q) ||
      p.tags.some(t => norm(t).includes(q)) ||
      [...p.notes.top, ...p.notes.heart, ...p.notes.base].some(t => norm(t).includes(q))
    );
  },

  sort(list, mode) {
    const arr = [...list];
    switch (mode) {
      case 'price-asc': return arr.sort((a, b) => a.price - b.price);
      case 'price-desc': return arr.sort((a, b) => b.price - a.price);
      case 'rating': return arr.sort((a, b) => b.rating - a.rating);
      case 'newest': return arr.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      case 'name': return arr.sort((a, b) => a.name.localeCompare(b.name, 'ar'));
      case 'popular':
      default: return arr.sort((a, b) => b.popularity - a.popularity);
    }
  },

  renderStars(rating) {
    let html = '';
    for (let i = 1; i <= 5; i++) {
      if (rating >= i) html += '<i class="fas fa-star"></i>';
      else if (rating >= i - 0.5) html += '<i class="fas fa-star-half-alt"></i>';
      else html += '<i class="far fa-star"></i>';
    }
    return `<span class="stars">${html}</span>`;
  },

  cardMeta(product) {
    const save = product.oldPrice ? Math.round((1 - product.price / product.oldPrice) * 100) : 0;
    return `
      <div class="product-meta-row">
        <span><i class="fas fa-flask"></i> ${product.concentrationCode}</span>
        <span><i class="fas fa-ruler-vertical"></i> ${product.sizeMl} مل</span>
        <span><i class="fas fa-hourglass-half"></i> ${product.longevity} ساعة</span>
      </div>
      <p class="product-desc">${product.description}</p>
      ${save ? `<span class="save-price">وفّر ${save}%</span>` : ''}`;
  },

  renderCard(product, options = {}) {
    const { showFav = true, showOverlay = true } = options;
    const isFav = Store.isFavorite(product.id);
    const badge = product.badge
      ? `<span class="product-badge ${product.badgeClass || ''}">${product.badge}</span>` : '';
    const old = product.oldPrice ? `<span class="old-price">${Main.formatPrice(product.oldPrice, true)}</span>` : '';
    return `
      <article class="product-card card-enter" data-id="${product.id}">
        <div class="product-img-wrap">
          ${badge}
          <a href="product-details.html?id=${product.id}" aria-label="${product.name}">
            <img src="${Main.asset(product.image)}" alt="عطر ${product.name} من دار ${BRAND.name}" loading="lazy">
          </a>
          ${showFav ? `
          <button class="fav-btn ${isFav ? 'active' : ''}" data-fav="${product.id}" title="${isFav ? 'إزالة من المفضلة' : 'إضافة إلى المفضلة'}" aria-label="المفضلة">
            <i class="${isFav ? 'fas' : 'far'} fa-heart"></i>
          </button>` : ''}
          ${showOverlay ? `
          <div class="product-overlay">
            <a href="product-details.html?id=${product.id}" class="btn-overlay"><i class="fas fa-eye"></i> عرض سريع</a>
            <button class="btn-overlay" data-quick-add="${product.id}"><i class="fas fa-cart-plus"></i> إضافة</button>
          </div>` : ''}
        </div>
        <div class="product-info">
          <span class="product-cat">${product.category} • ${product.family}</span>
          <h3 class="product-name"><a href="product-details.html?id=${product.id}">${product.name}</a></h3>
          <p class="product-notes">${product.notes.top[0]} • ${product.notes.heart[0]} • ${product.notes.base[0]}</p>
          <div class="product-stars">${this.renderStars(product.rating)} <span>(${product.reviews})</span></div>
          <div class="product-pricing">
            <span class="product-price">${Main.formatPrice(product.price, true)}</span>
            ${old}
          </div>
          ${this.cardMeta(product)}
          <div class="product-actions">
            <a href="product-details.html?id=${product.id}" class="btn btn-outline-ink btn-sm">التفاصيل</a>
            <button class="btn btn-primary btn-sm btn-add-cart" data-add="${product.id}"><i class="fas fa-shopping-bag"></i> أضف للسلة</button>
          </div>
        </div>
      </article>`;
  },

  renderSkeletons(count = 4) {
    let html = '';
    for (let i = 0; i < count; i++) {
      html += `<div class="skeleton-card"><div class="skeleton-img"></div><div class="skeleton-line"></div><div class="skeleton-line short"></div></div>`;
    }
    return html;
  }
};

window.ProductsData = ProductsData;
window.Products = Products;
window.CATEGORIES = CATEGORIES;
window.FAMILIES = FAMILIES;
window.CONCENTRATIONS = CONCENTRATIONS;
window.PRICE_BOUNDS = PRICE_BOUNDS;
window.BRAND = BRAND;
