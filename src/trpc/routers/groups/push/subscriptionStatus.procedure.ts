import { prisma } from '@/lib/prisma'
import { baseProcedure } from '@/trpc/init'
import { z } from 'zod'

export const subscriptionStatusProcedure = baseProcedure
  .input(
    z.object({
      groupId: z.string().min(1),
      endpoint: z.string().min(1),
    }),
  )
  .query(async ({ input }) => {
    const sub = await prisma.pushSubscription.findUnique({
      where: {
        endpoint_groupId: { endpoint: input.endpoint, groupId: input.groupId },
      },
    })
    return { isSubscribed: !!sub }
  })
