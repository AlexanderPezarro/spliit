import { createTRPCRouter } from '@/trpc/init'
import { subscriptionStatusProcedure } from './subscriptionStatus.procedure'
import { subscribePushProcedure } from './subscribe.procedure'
import { unsubscribePushProcedure } from './unsubscribe.procedure'
import { vapidPublicKeyProcedure } from './vapidPublicKey.procedure'

export const groupPushRouter = createTRPCRouter({
  subscribe: subscribePushProcedure,
  unsubscribe: unsubscribePushProcedure,
  vapidPublicKey: vapidPublicKeyProcedure,
  subscriptionStatus: subscriptionStatusProcedure,
})
