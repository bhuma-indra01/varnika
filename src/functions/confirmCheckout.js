import { db } from '@/api/db';
export const confirmCheckout = (payload) => db.functions.invoke("confirmCheckout", payload);