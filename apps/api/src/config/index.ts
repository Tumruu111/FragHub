const isDev = process.env.NODE_ENV !== 'production';

// Which websites may call the API from a browser. Comma-separated, e.g.
// "https://veritasparfums.com,https://www.veritasparfums.com". When it is not
// set, development allows the local Vite site, and production refuses to start
// instead of letting every website in.
const allowedOrigins = (): string[] => {
  const list = (process.env.ALLOWED_ORIGIN ?? '')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);
  if (list.length) return list;
  if (isDev) return ['http://localhost:5173'];
  throw new Error('ALLOWED_ORIGIN must be set in production');
};

// Secrets anyone could guess would let them log in as the admin. In production
// refuse to start with one that is short or still the .env.example text.
const checkedSecret = (name: string, required: boolean): string => {
  const value = process.env[name] ?? '';
  if (isDev || (!value && !required)) return value;
  if (value.length < 32 || value.startsWith('generate with'))
    throw new Error(
      `${name} must be a random value of at least 32 characters in production`
    );
  return value;
};

export const config = {
  port: process.env.PORT || 3333,
  nodeEnv: process.env.NODE_ENV || 'development',
  isDev,

  // How many proxies sit in front of the API, so that login limits count each
  // visitor and not the proxy. deploy/ puts one there: Caddy.
  trustProxy: Number(process.env.TRUST_PROXY ?? (isDev ? 0 : 1)),

  db: {
    url: process.env.DATABASE_URL!,
  },

  auth: {
    jwtSecret: checkedSecret('JWT_SECRET', true),
    jwtExpiresIn: '7d',
    // Only needed while creating an admin; without it nobody can
    adminSecretKey: checkedSecret('ADMIN_SECRET_KEY', false),
    bcryptRounds: 10,
  },

  // Where the shop is, for links in emails
  siteUrl: (process.env.SITE_URL || 'http://localhost:5173').replace(
    /\/+$/,
    ''
  ),

  cors: {
    origin: allowedOrigins(),
  },

  email: {
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: Number(process.env.SMTP_PORT) || 465,
    secure: process.env.SMTP_SECURE !== 'false',
    user: process.env.SMTP_USER!,
    pass: process.env.SMTP_PASS!,
    from: process.env.SMTP_FROM || 'Veritas Parfums <parfumsveritas@gmail.com>',
    adminAlert: process.env.ADMIN_ALERT_EMAIL || process.env.SMTP_USER!,
  },

  qpay: {
    username: process.env.QPAY_USERNAME!,
    password: process.env.QPAY_PASSWORD!,
    invoiceCode: process.env.QPAY_INVOICE_CODE!,
    callbackUrl: process.env.QPAY_CALLBACK_URL!,
    baseUrl: 'https://merchant.qpay.mn/v2',
  },

  s3: {
    region: process.env.AWS_REGION!,
    endpoint: process.env.AWS_ENDPOINT,
    accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
    bucket: process.env.AWS_BUCKET!,
    publicUpload: process.env.AWS_FILE_UPLOAD_TYPE === 'public',
    // Public address of the bucket for "public" uploads, e.g.
    // https://pub-xxxx.r2.dev/my-bucket
    publicUrl: process.env.AWS_PUBLIC_URL?.replace(/\/+$/, ''),
  },
} as const;
