import Stripe from 'stripe';

if (!process.env.STRIPE_SECRET_KEY) {
  throw new Error('STRIPE_SECRET_KEY is not set in environment variables');
}

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: '2024-12-18.acacia',
  typescript: true,
});

export const STRIPE_PLANS = {
  FREE: {
    name: 'FREE',
    price: 0,
    priceId: null,
  },
  PRO: {
    name: 'PRO',
    price: 29,
    priceId: process.env.STRIPE_PRO_PRICE_ID || 'price_pro_monthly',
  },
} as const;

export type PlanType = keyof typeof STRIPE_PLANS;