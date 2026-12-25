import type { PreorderStatus } from '../../types/order';
import type { ListingTier } from '../../types/listing';
import type { SubscriberFor } from '../../types/subscription';

// Every customer-facing text. mn.ts must have the same keys: a missing one
// fails the typecheck.
export const en = {
  // "2026-12-02T…" → "December 2, 2026"
  date: (iso: string) =>
    new Date(iso).toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
      timeZone: 'Asia/Ulaanbaatar',
    }),
  // "2026-12" → "December 2026"
  month: (month: string) =>
    new Date(`${month}-15T00:00:00Z`).toLocaleDateString('en-US', {
      month: 'long',
      year: 'numeric',
      timeZone: 'UTC',
    }),

  layout: {
    collection: 'Collection',
    orders: 'Orders',
    subscription: 'Subscription',
    login: 'Login',
    logout: 'Logout',
    cart: 'Cart',
    menu: 'Menu',
    tagline1: 'A monthly perfume subscription,',
    tagline2: 'and the full bottles you fall for.',
    explore: 'Explore',
    myOrders: 'My orders',
    signIn: 'Sign in',
    createAccount: 'Create account',
    contact: 'Contact us',
    city: 'Ulaanbaatar, Mongolia',
    copyright: 'Perfume subscription & full bottles',
  },

  home: {
    eyebrow: 'Full bottles by pre-order',
    title1: 'The',
    title2: 'Collection',
    subtitle:
      'Genuine bottles imported to order. Pay half now, half when it lands.',
    explore: 'Explore now',
    selection: 'Our selection',
    fragrances: 'Fragrances',
    pieces: 'pieces',
    loadFailed: 'Failed to load the collection.',
    empty: 'No fragrances yet',
    prev: '← Prev',
    next: 'Next →',
    genuineTitle: 'Genuine bottles',
    genuineText: 'Imported from authorized sellers',
    halfTitle: 'Pay half now',
    halfText: 'The rest when it arrives in UB',
    tryTitle: 'Try before you buy',
    tryText: 'Two 5ml decants a month with a subscription',
  },

  product: {
    preorder: 'Pre-order',
    fullBottle: 'full bottle',
    halfNow: 'Pay 50% now',
    notFound: 'Fragrance not found',
    backToCollection: '← Back to collection',
    collection: '← Collection',
    price: 'Price',
    payNow: (deposit: string) =>
      `Pay ${deposit}₮ (50%) now and the rest when it arrives in UB.`,
    notes: 'Fragrance notes',
    importTime: 'Imported to order · usually 1–2 weeks',
    unavailable: 'Not available to order',
    inCart: (n: number) => `${n} of this bottle already in your cart`,
  },

  cart: {
    title: 'Your pre-order',
    close: 'Close cart',
    empty: 'Your cart is empty',
    continue: 'Continue shopping',
    remove: (title: string) => `Remove ${title}`,
    total: 'Total',
    payNow: 'Pay now (50%)',
    onArrival: 'When it arrives in UB',
    terms:
      "We import every bottle to order, usually in 1–2 weeks. Once it lands in UB you pay the rest within 7 days and we deliver. The deposit can't be refunded once we've ordered, unless we can't get the bottle.",
    checkout: 'Checkout',
    viewOrders: 'View your orders',
    back: 'Back to cart',
    quantity: 'Quantity',
    decrease: 'Decrease quantity',
    increase: 'Increase quantity',
  },

  delivery: {
    title: 'Delivery details',
    phone: 'Phone',
    address: 'Address',
    addressHint: 'District, khoroo, building, entrance, apartment',
    note: 'Note (optional)',
    noteHint: 'Door code, best time to call…',
    to: (address: string, phone: string) =>
      `Delivering to ${address} · ${phone}`,
  },

  payment: {
    title: 'QPay checkout',
    close: 'Close',
    generating: 'Generating invoice…',
    scan: 'Scan to pay',
    qrAlt: 'QPay QR code',
    openBank: 'Or open your banking app',
    waiting: 'Awaiting payment…',
    confirmed: 'Payment confirmed',
    thanks: 'Thank you',
    later: 'Pay later',
    pay: (amount: string) => `Pay ${amount}₮ with QPay`,
    payShort: 'Pay with QPay',
  },

  orders: {
    your: 'Your',
    title: 'Orders',
    intro:
      'Full bottles you pre-ordered. Your subscription boxes are on your subscription page.',
    empty: 'No orders yet',
    emptyHint: 'Pre-order a full bottle from the collection.',
    inProgress: 'In progress',
    history: 'History',
    progress: 'Pre-order progress',
    placed: (id: string, date: string) => `Pre-order #${id}, placed ${date}`,
    overdue: 'Overdue — pay the rest',
    deposit: (amount: string, paid: boolean) =>
      `Deposit (50%): ${amount}₮, ${paid ? 'paid' : 'not paid yet'}`,
    rest: (amount: string, paid: boolean) =>
      `The rest: ${amount}₮, ${paid ? 'paid' : 'due on arrival'}`,
    depositDue: 'Pay the 50% deposit and we’ll order your bottles.',
    balanceDue: (date: string | null) =>
      `Your bottles are in UB. Pay the rest${
        date ? ` by ${date}` : ''
      } and we’ll deliver them.`,
    cancel: 'Cancel',
    contactBefore: 'Need to change or cancel a paid pre-order? Contact us at',
    contactOr: 'or',
    steps: {
      awaiting_deposit: 'Deposit',
      ordering: 'Ordered',
      arrived: 'In UB',
      paid: 'Paid',
      delivered: 'Delivered',
      cancelled: 'Cancelled',
    } as Record<PreorderStatus, string>,
    status: {
      awaiting_deposit: 'Deposit not paid',
      ordering: 'Ordering from supplier',
      arrived: 'Arrived — pay the rest',
      paid: 'Paid — out for delivery',
      delivered: 'Delivered',
      cancelled: 'Cancelled',
    } as Record<PreorderStatus, string>,
  },

  subscription: {
    monthly: 'Monthly',
    boxTitle: 'The Decant Box',
    intro:
      'Two new 5ml decants every month, chosen for you. Never the same scent twice. Pay each month with QPay; skip a month by simply not paying.',
    plan: 'Plan',
    waitlist: 'Waitlist',
    perMonth: (price: string) => `${price}₮ / month`,
    who: 'Who is it for?',
    forWhom: { him: 'For him', her: 'For her' } as Record<
      SubscriberFor,
      string
    >,
    tiers: {
      arabian: 'Arabian',
      designer: 'Designer',
      niche: 'Niche',
    } as Record<ListingTier, string>,
    joinWaitlist: (plan: string) => `Join the ${plan} waitlist`,
    subscribe: (price: string) => `Subscribe — pay ${price}₮ with QPay`,
    active: 'Active',
    pending: 'Awaiting first payment',
    onWaitlist: 'On the waitlist',
    cancelled: 'Cancelled',
    your: 'Your',
    title: 'Subscription',
    willEmail: (plan: string) => `We'll email you when ${plan} opens.`,
    due: 'Due',
    boxFor: (month: string, amount: string) => `${month} box · ${amount}₮`,
    payBy: 'Pay by the 20th; boxes go out from the 5th.',
    boxes: 'Your boxes',
    onItsWay: 'On its way',
    beingPacked: 'Being packed',
    surprise: 'Two surprises on the way.',
    buyBottle: (price: string) => `Buy the full bottle · ${price}₮`,
    cancelNote:
      "No more invoices will be sent. A box you've already paid for still arrives.",
    keep: 'Keep my subscription',
    yesCancel: 'Yes, cancel',
    cancel: 'Cancel subscription',
    isCancelled: 'Your subscription is cancelled. Sign up again any time.',
    youAreOnWaitlist: (plan: string) =>
      `You're on the ${plan} waitlist. We'll email you when it opens.`,
    meanwhile: 'Want boxes in the meantime? Subscribe to an open plan below.',
  },

  auth: {
    signInTitle: 'Sign in to your account',
    createTitle: 'Create your account',
    name: 'Name',
    namePlaceholder: 'Your name',
    email: 'Email',
    password: 'Password',
    confirm: 'Confirm password',
    signIn: 'Sign in',
    create: 'Create account',
    noAccount: 'No account?',
    createOne: 'Create one',
    haveAccount: 'Have an account?',
    forgot: 'Forgot your password?',
    forgotTitle: 'Reset your password',
    forgotHelp:
      "Enter your account's email and we'll send you a link to choose a new password.",
    sendLink: 'Send the link',
    resetSent: (email: string) =>
      `If ${email} has an account, a link is on its way. It works for an hour. Check your spam folder too.`,
    backToSignIn: 'Back to sign in',
    resetTitle: 'Choose a new password',
    newPassword: 'New password',
    savePassword: 'Save password',
    resetDone: 'Your new password is saved. Sign in with it to carry on.',
    newLink: 'Get a new link',
  },

  // The server and the forms word their errors in English already
  error: (message: string): string => message,
};

export type Dict = typeof en;
