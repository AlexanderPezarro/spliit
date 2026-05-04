import { baseProcedure } from '@/trpc/init'

export const vapidPublicKeyProcedure = baseProcedure.query(() => {
  return { vapidPublicKey: process.env.VAPID_PUBLIC_KEY ?? null }
})
