import { db } from '@/api/db';
export const createCheckoutSession = (payload) => db.functions.invoke("createCheckoutSession", payload);