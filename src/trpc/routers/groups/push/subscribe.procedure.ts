import { prisma } from '@/lib/prisma'
import { baseProcedure } from '@/trpc/init'
import { nanoid } from 'nanoid'
import { z } from 'zod'

export const subscribePushProcedure = baseProcedure
  .input(
    z.object({
      groupId: z.string().min(1),
      participantId: z.string().optional(),
      endpoint: z.string().url(),
      p256dh: z.string().min(1),
      auth: z.string().min(1),
    }),
  )
  .mutation(async ({ input }) => {
    await prisma.pushSubscription.upsert({
      where: { endpoint_groupId: { endpoint: input.endpoint, groupId: input.groupId } },
      create: {
        id: nanoid(),
        endpoint: input.endpoint,
        p256dh: input.p256dh,
        auth: input.auth,
        groupId: input.groupId,
        participantId: input.participantId,
      },
      update: {
        p256dh: input.p256dh,
        auth: input.auth,
        participantId: input.participantId,
      },
    })
    return { success: true }
  })
