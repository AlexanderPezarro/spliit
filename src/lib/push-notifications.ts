import 'server-only'
import { prisma } from '@/lib/prisma'
import webpush from 'web-push'

export async function sendGroupPushNotifications(
  groupId: string,
  excludeParticipantId: string | undefined,
  payload: { title: string; body: string; url: string },
) {
  const publicKey = process.env.VAPID_PUBLIC_KEY
  const privateKey = process.env.VAPID_PRIVATE_KEY
  if (!publicKey || !privateKey) return

  const subscriptions = await prisma.pushSubscription.findMany({
    where: {
      groupId,
      ...(excludeParticipantId
        ? { NOT: { participantId: excludeParticipantId } }
        : {}),
    },
  })
  if (subscriptions.length === 0) return

  webpush.setVapidDetails('mailto:noreply@spliit.app', publicKey, privateKey)

  await Promise.allSettled(
    subscriptions.map(async (sub) => {
      try {
        await webpush.sendNotification(
          { endpoint: sub.endpoint, keys: { p256dh: sub.p256dh, auth: sub.auth } },
          JSON.stringify(payload),
        )
      } catch (err: unknown) {
        const status = (err as { statusCode?: number }).statusCode
        if (status === 410 || status === 404) {
          await prisma.pushSubscription.delete({ where: { id: sub.id } }).catch(() => {})
        }
      }
    }),
  )
}
