import axios, { type AxiosRequestConfig } from 'axios';
import { config } from '../config';
import { logger } from './logger';

// Without a timeout, a QPay outage would leave customers waiting forever
const qpay = axios.create({ baseURL: config.qpay.baseUrl, timeout: 15_000 });

let cachedToken: string | null = null;
let tokenExpiresAt = 0;

const getAccessToken = async (): Promise<string> => {
  if (cachedToken && Date.now() < tokenExpiresAt) return cachedToken;

  const credentials = Buffer.from(
    `${config.qpay.username}:${config.qpay.password}`
  ).toString('base64');

  const res = await qpay.post(
    '/auth/token',
    {},
    { headers: { Authorization: `Basic ${credentials}` } }
  );

  cachedToken = res.data.access_token;
  // Seconds from now, or a moment in time (seconds since 1970): read either
  const expires = Number(res.data.expires_in) || 0;
  const seconds = expires > 1e9 ? expires - Date.now() / 1000 : expires;
  tokenExpiresAt = Date.now() + (seconds - 300) * 1000;
  return cachedToken!;
};

// A call with our token. If QPay no longer accepts it, get a new one and try
// once more.
const call = async (request: AxiosRequestConfig) => {
  const send = async () =>
    (
      await qpay.request({
        ...request,
        headers: { Authorization: `Bearer ${await getAccessToken()}` },
      })
    ).data;
  try {
    return await send();
  } catch (err) {
    if (!axios.isAxiosError(err) || err.response?.status !== 401) throw err;
    cachedToken = null;
    return send();
  }
};

export interface QPayInvoice {
  invoiceId: string;
  qrText: string;
  qrImage: string;
  urls: { name: string; description: string; logo: string; link: string }[];
}

export const createInvoice = async (params: {
  paymentId: string;
  amount: number;
  description: string;
}): Promise<QPayInvoice> => {
  const data = await call({
    method: 'post',
    url: '/invoice',
    data: {
      invoice_code: config.qpay.invoiceCode,
      sender_invoice_no: params.paymentId,
      invoice_receiver_code: 'terminal',
      invoice_description: params.description,
      amount: params.amount,
      callback_url: `${config.qpay.callbackUrl}?paymentId=${params.paymentId}`,
    },
  });

  return {
    invoiceId: data.invoice_id,
    qrText: data.qr_text,
    qrImage: data.qr_image,
    urls: data.urls ?? [],
  };
};

// Whether an invoice is paid in full. A smaller payment doesn't count: it is
// logged for the shop to sort out in QPay.
export const checkInvoicePaid = async (
  invoiceId: string,
  amount: number
): Promise<boolean> => {
  const data = await call({
    method: 'post',
    url: '/payment/check',
    data: {
      object_type: 'INVOICE',
      object_id: invoiceId,
      offset: { page_number: 1, page_limit: 100 },
    },
  });

  const paid = Number(data.paid_amount) || 0;
  if (!(data.count > 0) || paid <= 0) return false;
  if (paid < amount) {
    logger.error('QPay invoice paid short', undefined, {
      invoiceId,
      paid,
      amount,
    });
    return false;
  }
  return true;
};

export const cancelInvoice = async (invoiceId: string): Promise<void> => {
  await call({ method: 'delete', url: `/invoice/${invoiceId}` });
};
