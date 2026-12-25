import type { Dict } from './en';

// Written out rather than using the browser's Mongolian locale, which not
// every browser ships.
const dateParts = (iso: string) => {
  const [y, m, d] = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Ulaanbaatar',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  })
    .format(new Date(iso))
    .split('-')
    .map(Number);
  return { y, m, d };
};

const month = (value: string) => {
  const [y, m] = value.split('-').map(Number);
  return `${y} оны ${m}-р сар`;
};

// What the server and the forms say, by their English wording
const ERRORS: Record<string, string> = {
  'All fields required.': 'Бүх талбарыг бөглөнө үү.',
  'Passwords do not match.': 'Нууц үг таарахгүй байна.',
  'Login failed.': 'Нэвтэрч чадсангүй.',
  'Registration failed.': 'Бүртгэж чадсангүй.',
  'Email already in use': 'Энэ и-мэйл бүртгэлтэй байна',
  'Invalid credentials': 'И-мэйл эсвэл нууц үг буруу байна',
  'Name is required': 'Нэрээ оруулна уу',
  'Name must be at least 2 characters': 'Нэр дор хаяж 2 тэмдэгттэй байна',
  'Name is too long': 'Нэр хэт урт байна',
  'Invalid email address': 'И-мэйл хаяг буруу байна',
  'Email is too long': 'И-мэйл хэт урт байна',
  'Email is required': 'И-мэйлээ оруулна уу',
  'Password is required': 'Нууц үгээ оруулна уу',
  'Password must be at least 8 characters':
    'Нууц үг дор хаяж 8 тэмдэгттэй байна',
  'Password is too long': 'Нууц үг хэт урт байна',
  'Email and password are required': 'И-мэйл, нууц үгээ оруулна уу',
  'Phone number is required': 'Утасны дугаараа оруулна уу',
  'Enter an 8-digit phone number': '8 оронтой утасны дугаар оруулна уу',
  'Delivery address is required': 'Хүргэлтийн хаягаа оруулна уу',
  'Enter the full delivery address': 'Хүргэлтийн хаягаа бүтэн бичнэ үү',
  'Delivery address is too long': 'Хүргэлтийн хаяг хэт урт байна',
  'Delivery note is too long': 'Тэмдэглэл хэт урт байна',
  'Delivery details are required': 'Хүргэлтийн мэдээллээ оруулна уу',
  'No bottles chosen': 'Үнэртэн сонгоогүй байна',
  'You can pre-order at most 10 bottles at once':
    'Нэг удаад дээд тал нь 10 үнэртэн захиална',
  'One or more bottles can no longer be pre-ordered. Refresh and try again.':
    'Зарим үнэртнийг захиалах боломжгүй болсон байна. Хуудсаа шинэчлээд дахин оролдоно уу.',
  "Your pre-order is saved, but QPay didn't respond. Pay the deposit from your Orders page.":
    'Захиалга хадгалагдсан ч QPay хариу өгсөнгүй. Урьдчилгаагаа «Захиалга» хуудаснаас төлнө үү.',
  'Failed to place the pre-order': 'Захиалж чадсангүй',
  'Failed to create payment': 'Төлбөр үүсгэж чадсангүй',
  'Failed to create payment.': 'Төлбөр үүсгэж чадсангүй.',
  'Payment check failed': 'Төлбөр шалгаж чадсангүй',
  'Payment not found': 'Төлбөр олдсонгүй',
  'Invoice not found': 'Нэхэмжлэх олдсонгүй',
  'This is already paid': 'Аль хэдийн төлөгдсөн байна',
  'This pre-order was cancelled': 'Энэ захиалга цуцлагдсан байна',
  "The rest is due once your bottles arrive in UB. We'll email you.":
    'Үлдэгдлээ үнэртэн Улаанбаатарт ирсний дараа төлнө. Бид и-мэйлээр мэдэгдэнэ.',
  'The deposit for this pre-order is already settled':
    'Энэ захиалгын урьдчилгаа аль хэдийн төлөгдсөн байна',
  'Choose a plan': 'Багцаа сонгоно уу',
  'Choose who the boxes are for': 'Хэнд зориулсныг сонгоно уу',
  'Choose who the boxes are for.': 'Хэнд зориулсныг сонгоно уу.',
  'You already have an active subscription': 'Танд идэвхтэй захиалга байна',
  'Failed to subscribe': 'Захиалж чадсангүй',
  'This month is already paid': 'Энэ сарын төлбөр төлөгдсөн байна',
  'This subscription is cancelled': 'Энэ захиалга цуцлагдсан байна',
  'This link is no longer valid. Ask for a new one.':
    'Холбоос хүчингүй болсон байна. Шинээр авна уу.',
  'Something went wrong.': 'Алдаа гарлаа. Дахин оролдоно уу.',
  'Too many login attempts. Please try again in 15 minutes.':
    'Хэт олон удаа оролдлоо. 15 минутын дараа дахин оролдоно уу.',
  'Too many requests. Please slow down.':
    'Хэт олон хүсэлт илгээлээ. Түр хүлээгээд дахин оролдоно уу.',
  Unauthorized: 'Дахин нэвтэрнэ үү',
};

const GENERIC_ERROR = 'Алдаа гарлаа. Дахин оролдоно уу.';

export const mn: Dict = {
  date: (iso) => {
    const { y, m, d } = dateParts(iso);
    return `${y} оны ${m}-р сарын ${d}`;
  },
  month,

  layout: {
    collection: 'Цуглуулга',
    orders: 'Захиалга',
    subscription: 'Сарын хайрцаг',
    login: 'Нэвтрэх',
    logout: 'Гарах',
    cart: 'Сагс',
    menu: 'Цэс',
    tagline1: 'Сар бүрийн үнэртний хайрцаг,',
    tagline2: 'таалагдсан үнэрийнхээ бүтэн сав.',
    explore: 'Холбоос',
    myOrders: 'Миний захиалга',
    signIn: 'Нэвтрэх',
    createAccount: 'Бүртгүүлэх',
    contact: 'Холбоо барих',
    city: 'Улаанбаатар, Монгол',
    copyright: 'Сарын хайрцаг ба бүтэн савтай үнэртэн',
  },

  home: {
    eyebrow: 'Бүтэн савтай үнэртэн захиалгаар',
    title1: 'Манай',
    title2: 'Цуглуулга',
    subtitle:
      'Жинхэнэ үнэртнийг захиалгаар оруулж ирнэ. Талыг нь одоо, талыг нь ирэхээр төлнө.',
    explore: 'Үзэх',
    selection: 'Бидний сонголт',
    fragrances: 'Үнэртэн',
    pieces: 'төрөл',
    loadFailed: 'Цуглуулгыг ачаалж чадсангүй.',
    empty: 'Одоогоор үнэртэн алга',
    prev: '← Өмнөх',
    next: 'Дараах →',
    genuineTitle: 'Жинхэнэ үнэртэн',
    genuineText: 'Албан ёсны борлуулагчаас оруулж ирдэг',
    halfTitle: 'Талыг нь одоо төлнө',
    halfText: 'Үлдсэнийг нь Улаанбаатарт ирэхээр',
    tryTitle: 'Эхлээд туршаад үз',
    tryText: 'Сарын хайрцагт 5мл-ийн хоёр үнэр',
  },

  product: {
    preorder: 'Захиалах',
    fullBottle: 'бүтэн сав',
    halfNow: 'Одоо 50%',
    notFound: 'Үнэртэн олдсонгүй',
    backToCollection: '← Цуглуулга руу буцах',
    collection: '← Цуглуулга',
    price: 'Үнэ',
    payNow: (deposit) =>
      `Одоо ${deposit}₮ (50%), үлдсэнийг нь Улаанбаатарт ирэхээр төлнө.`,
    notes: 'Үнэрийн нот',
    importTime: 'Захиалгаар ирнэ · ихэвчлэн 1–2 долоо хоног',
    unavailable: 'Захиалах боломжгүй',
    inCart: (n) => `Сагсанд энэ үнэртнээс ${n} ширхэг байна`,
  },

  cart: {
    title: 'Таны захиалга',
    close: 'Сагс хаах',
    empty: 'Таны сагс хоосон байна',
    continue: 'Үргэлжлүүлэн үзэх',
    remove: (title) => `${title} хасах`,
    total: 'Нийт',
    payNow: 'Одоо төлөх (50%)',
    onArrival: 'Улаанбаатарт ирэхээр',
    terms:
      'Бүх үнэртнийг захиалгаар оруулж ирдэг бөгөөд ихэвчлэн 1–2 долоо хоног болно. Улаанбаатарт ирсний дараа та үлдэгдлээ 7 хоногийн дотор төлж, бид хүргэж өгнө. Бид нийлүүлэгчид захиалсны дараа урьдчилгааг буцаахгүй. Харин үнэртнийг олж чадахгүй бол буцаан олгоно.',
    checkout: 'Захиалах',
    viewOrders: 'Захиалгаа харах',
    back: 'Сагс руу буцах',
    quantity: 'Тоо ширхэг',
    decrease: 'Тоог хасах',
    increase: 'Тоог нэмэх',
  },

  delivery: {
    title: 'Хүргэлтийн мэдээлэл',
    phone: 'Утас',
    address: 'Хаяг',
    addressHint: 'Дүүрэг, хороо, байр, орц, тоот',
    note: 'Тэмдэглэл (заавал биш)',
    noteHint: 'Орцны код, залгахад тохиромжтой цаг…',
    to: (address, phone) => `Хүргэх хаяг: ${address} · ${phone}`,
  },

  payment: {
    title: 'QPay төлбөр',
    close: 'Хаах',
    generating: 'Нэхэмжлэх үүсгэж байна…',
    scan: 'QR уншуулж төлнө үү',
    qrAlt: 'QPay QR код',
    openBank: 'Эсвэл банкны аппаа нээнэ үү',
    waiting: 'Төлбөр хүлээж байна…',
    confirmed: 'Төлбөр төлөгдлөө',
    thanks: 'Баярлалаа',
    later: 'Дараа төлөх',
    pay: (amount) => `${amount}₮ QPay-ээр төлөх`,
    payShort: 'QPay-ээр төлөх',
  },

  orders: {
    your: 'Таны',
    title: 'Захиалга',
    intro:
      'Таны захиалсан бүтэн савтай үнэртнүүд. Сарын хайрцгаа «Сарын хайрцаг» хуудаснаас харна уу.',
    empty: 'Захиалга алга',
    emptyHint: 'Цуглуулгаас бүтэн савтай үнэртэн захиалаарай.',
    inProgress: 'Явагдаж буй',
    history: 'Түүх',
    progress: 'Захиалгын явц',
    placed: (id, date) => `Захиалга #${id}, ${date}`,
    overdue: 'Хугацаа хэтэрсэн — үлдэгдлээ төлнө үү',
    deposit: (amount, paid) =>
      `Урьдчилгаа (50%): ${amount}₮, ${paid ? 'төлсөн' : 'төлөөгүй'}`,
    rest: (amount, paid) =>
      `Үлдэгдэл: ${amount}₮, ${paid ? 'төлсөн' : 'ирэхээр төлнө'}`,
    depositDue: '50% урьдчилгаагаа төлбөл бид үнэртнийг тань захиална.',
    balanceDue: (date) =>
      `Таны үнэртэн Улаанбаатарт ирлээ. Үлдэгдлээ төлбөл бид хүргэж өгнө.${
        date ? ` Төлөх эцсийн хугацаа: ${date}.` : ''
      }`,
    cancel: 'Цуцлах',
    contactBefore:
      'Төлсөн захиалгаа өөрчлөх эсвэл цуцлах бол бидэнтэй холбогдоно уу:',
    contactOr: 'эсвэл',
    steps: {
      awaiting_deposit: 'Урьдчилгаа',
      ordering: 'Захиалсан',
      arrived: 'Ирсэн',
      paid: 'Төлсөн',
      delivered: 'Хүргэсэн',
      cancelled: 'Цуцалсан',
    },
    status: {
      awaiting_deposit: 'Урьдчилгаа төлөөгүй',
      ordering: 'Нийлүүлэгчээс захиалж байна',
      arrived: 'Ирсэн — үлдэгдлээ төлнө үү',
      paid: 'Төлсөн — хүргэлтэд гарна',
      delivered: 'Хүргэсэн',
      cancelled: 'Цуцалсан',
    },
  },

  subscription: {
    monthly: 'Сар бүр',
    boxTitle: 'Үнэртний хайрцаг',
    intro:
      'Сар бүр танд зориулж сонгосон 5мл-ийн хоёр шинэ үнэр. Нэг үнэр хэзээ ч давтагдахгүй. Сар бүр QPay-ээр төлнө. Аль нэг сард авахгүй бол зүгээр л төлөхгүй байхад болно.',
    plan: 'Багц',
    waitlist: 'Хүлээлгэ',
    perMonth: (price) => `${price}₮ / сар`,
    who: 'Хэнд зориулсан бэ?',
    forWhom: { him: 'Эрэгтэй', her: 'Эмэгтэй' },
    tiers: { arabian: 'араб', designer: 'дизайнер', niche: 'ниш' },
    joinWaitlist: (plan) => `${plan} багцын хүлээлгэд бүртгүүлэх`,
    subscribe: (price) => `Захиалах — ${price}₮ QPay-ээр төлөх`,
    active: 'Идэвхтэй',
    pending: 'Эхний төлбөр хүлээж байна',
    onWaitlist: 'Хүлээлгийн жагсаалтад',
    cancelled: 'Цуцалсан',
    your: 'Таны',
    title: 'Сарын хайрцаг',
    willEmail: (plan) => `${plan} багц нээгдэхээр и-мэйлээр мэдэгдэнэ.`,
    due: 'Төлөх төлбөр',
    boxFor: (m, amount) => `${m}ын хайрцаг · ${amount}₮`,
    payBy: '20-ноос өмнө төлнө үү. Хайрцаг 5-наас эхлэн хүргэгдэнэ.',
    boxes: 'Таны хайрцгууд',
    onItsWay: 'Хүргэлтэд гарсан',
    beingPacked: 'Бэлтгэж байна',
    surprise: 'Хоёр гэнэтийн бэлэг тань замдаа явж байна.',
    buyBottle: (price) => `Бүтэн савыг нь авах · ${price}₮`,
    cancelNote: 'Дахин нэхэмжлэх илгээхгүй. Төлсөн хайрцаг тань хүргэгдэнэ.',
    keep: 'Үргэлжлүүлэх',
    yesCancel: 'Тийм, цуцлах',
    cancel: 'Сарын хайрцгаа цуцлах',
    isCancelled: 'Таны захиалга цуцлагдсан. Хүссэн үедээ дахин бүртгүүлээрэй.',
    youAreOnWaitlist: (plan) =>
      `Та ${plan} багцын хүлээлгийн жагсаалтад байна. Нээгдэхээр и-мэйлээр мэдэгдэнэ.`,
    meanwhile: 'Энэ хооронд хайрцаг авмаар байна уу? Доорх багцаас сонгоорой.',
  },

  auth: {
    signInTitle: 'Бүртгэлдээ нэвтрэх',
    createTitle: 'Шинээр бүртгүүлэх',
    name: 'Нэр',
    namePlaceholder: 'Таны нэр',
    email: 'И-мэйл',
    password: 'Нууц үг',
    confirm: 'Нууц үг давтах',
    signIn: 'Нэвтрэх',
    create: 'Бүртгүүлэх',
    noAccount: 'Бүртгэлгүй юу?',
    createOne: 'Бүртгүүлэх',
    haveAccount: 'Бүртгэлтэй юу?',
    forgot: 'Нууц үгээ мартсан уу?',
    forgotTitle: 'Нууц үг сэргээх',
    forgotHelp:
      'Бүртгэлтэй и-мэйлээ оруулбал шинэ нууц үг тохируулах холбоос илгээнэ.',
    sendLink: 'Холбоос илгээх',
    resetSent: (email) =>
      `${email} хаяг бүртгэлтэй бол холбоос илгээгдлээ. Холбоос нэг цаг ажиллана. Спам хавтсаа бас шалгаарай.`,
    backToSignIn: 'Нэвтрэх хуудас руу буцах',
    resetTitle: 'Шинэ нууц үг тохируулах',
    newPassword: 'Шинэ нууц үг',
    savePassword: 'Нууц үг хадгалах',
    resetDone: 'Шинэ нууц үг хадгалагдлаа. Одоо шинэ нууц үгээрээ нэвтэрнэ үү.',
    newLink: 'Шинэ холбоос авах',
  },

  error: (message) => {
    if (!message) return '';
    const shipped = /^(\w+ \d{4}) boxes have shipped\./.exec(message);
    if (shipped)
      return 'Энэ сарын хайрцаг хүргэгдсэн. Дараагийн нэхэмжлэх 1-нд ирнэ.';
    return ERRORS[message] ?? GENERIC_ERROR;
  },
};
