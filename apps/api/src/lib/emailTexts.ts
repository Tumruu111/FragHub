import type { Language } from '../../generated/prisma/enums';

// What customer emails say, in the customer's language. Alerts to the shop
// are English only and live next to the code that sends them.

interface Message {
  subject: string;
  heading: string;
  body: string;
  // Text of the button, which opens the customer's orders page
  action?: string;
}

const inUlaanbaatar = (d: Date) => {
  const [year, month, day] = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Ulaanbaatar',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  })
    .format(d)
    .split('-')
    .map(Number);
  return { year, month, day };
};

const en = {
  month: (month: string) =>
    new Date(`${month}-15T00:00:00Z`).toLocaleDateString('en-US', {
      month: 'long',
      year: 'numeric',
      timeZone: 'UTC',
    }),

  greeting: (name: string) => `Hi ${name},`,
  orderTitle: (id: string) => `Pre-order #${id}`,
  total: 'Total',
  deliverTo: (address: string, phone: string) =>
    `Delivering to ${address} · ${phone}`,

  depositReceived: (id: string): Message => ({
    subject: `We're ordering your bottles — pre-order ${id}`,
    heading: 'Deposit received',
    body: "Thank you! We're ordering your bottles from our supplier now. We'll email you when they arrive in UB, and you'll pay the rest then.",
    action: 'SEE YOUR ORDER',
  }),
  arrived: (dueBy: Date, days: number): Message => {
    const date = dueBy.toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      timeZone: 'Asia/Ulaanbaatar',
    });
    return {
      subject: 'Your bottles have arrived — pay the rest to get them delivered',
      heading: 'Your bottles are in UB',
      body: `Pay the rest by ${date} (${days} days) and we'll deliver them straight away.`,
      action: 'PAY WITH QPAY',
    };
  },
  paidInFull: (): Message => ({
    subject: 'Paid in full — your bottles are on their way',
    heading: 'Paid in full',
    body: "Thank you! We'll deliver your bottles to the address below shortly.",
    action: 'SEE YOUR ORDER',
  }),

  invoice: (name: string, month: string, lastDay: number, shipDay: number) => ({
    subject: `Your ${en.month(month)} Veritas box is ready to pay`,
    heading: 'Your monthly box',
    title: `${en.month(month)}, ${name}`,
    body: 'Two new 5ml decants are waiting for you this month.',
    deadline: `Pay by the ${lastDay}th and we'll send your box from the ${shipDay}th.`,
    plan: (plan: string) => `${plan} plan`,
    action: 'PAY WITH QPAY',
    skip: 'Skipping this month? Do nothing: no box is sent and nothing is charged.',
    cancel: 'You can cancel any time from your subscription page.',
  }),

  passwordReset: (minutes: number) => ({
    subject: 'Choose a new password — Veritas Parfums',
    heading: 'Choose a new password',
    body: `Use the button below to choose a new password. It works once, for ${minutes} minutes.`,
    action: 'CHOOSE A NEW PASSWORD',
    ignore:
      "Didn't ask for this? Ignore this email and your password stays the same.",
  }),
};

export type EmailTexts = typeof en;

const mn: EmailTexts = {
  month: (month) => {
    const [y, m] = month.split('-').map(Number);
    return `${y} оны ${m}-р сар`;
  },

  greeting: (name) => `Сайн байна уу, ${name}.`,
  orderTitle: (id) => `Захиалга #${id}`,
  total: 'Нийт',
  deliverTo: (address, phone) => `Хүргэх хаяг: ${address} · ${phone}`,

  depositReceived: (id) => ({
    subject: `Таны үнэртнийг захиалж байна — захиалга ${id}`,
    heading: 'Урьдчилгаа төлөгдлөө',
    body: 'Баярлалаа! Бид үнэртнийг тань нийлүүлэгчээс захиалж байна. Улаанбаатарт ирэхээр и-мэйлээр мэдэгдэх бөгөөд үлдэгдлээ тэр үед төлнө.',
    action: 'ЗАХИАЛГАА ХАРАХ',
  }),
  arrived: (dueBy, days) => {
    const { month, day } = inUlaanbaatar(dueBy);
    return {
      subject: 'Таны үнэртэн ирлээ — үлдэгдлээ төлөөд хүргүүлж аваарай',
      heading: 'Таны үнэртэн Улаанбаатарт ирлээ',
      body: `Үлдэгдлээ ${days} хоногийн дотор төлбөл бид шууд хүргэж өгнө. Төлөх эцсийн хугацаа: ${month}-р сарын ${day}.`,
      action: 'QPAY-ЭЭР ТӨЛӨХ',
    };
  },
  paidInFull: () => ({
    subject: 'Төлбөр бүрэн төлөгдлөө — үнэртнийг тань хүргэнэ',
    heading: 'Төлбөр бүрэн төлөгдлөө',
    body: 'Баярлалаа! Бид үнэртнийг тань доорх хаягаар удахгүй хүргэж өгнө.',
    action: 'ЗАХИАЛГАА ХАРАХ',
  }),

  invoice: (name, month, lastDay, shipDay) => ({
    subject: `${mn.month(month)}ын хайрцгийн төлбөрөө төлнө үү`,
    heading: 'Сарын хайрцаг',
    title: `${name}, ${mn.month(month)}`,
    body: 'Энэ сард 5мл-ийн хоёр шинэ үнэр таныг хүлээж байна.',
    deadline: `${lastDay}-ны дотор төлбөл хайрцаг тань ${shipDay}-наас эхлэн хүргэгдэнэ.`,
    plan: (plan) => `${plan} багц`,
    action: 'QPAY-ЭЭР ТӨЛӨХ',
    skip: 'Энэ сард авахгүй юу? Юу ч хийх шаардлагагүй: хайрцаг илгээхгүй, төлбөр авахгүй.',
    cancel: 'Та хүссэн үедээ «Сарын хайрцаг» хуудаснаас цуцлах боломжтой.',
  }),

  passwordReset: (minutes) => ({
    subject: 'Шинэ нууц үг тохируулах — Veritas Parfums',
    heading: 'Шинэ нууц үг тохируулах',
    body: `Доорх товчийг дарж шинэ нууц үгээ тохируулна уу. Холбоос ${minutes} минутын дотор нэг удаа ажиллана.`,
    action: 'НУУЦ ҮГ ТОХИРУУЛАХ',
    ignore:
      'Та хүсэлт илгээгээгүй бол энэ и-мэйлийг үл тоомсорлоорой. Нууц үг тань хэвээр үлдэнэ.',
  }),
};

export const EMAIL_TEXTS: Record<Language, EmailTexts> = { mn, en };
