import { prisma } from '@/lib/prisma'
import { baseProcedure } from '@/trpc/init'
import { z } from 'zod'

export const unsubscribePushProcedure = baseProcedure
  .input(
    z.object({
      groupId: z.string().min(1),
      endpoint: z.string().min(1),
    }),
  )
  .mutation(async ({ input }) => {
    await prisma.pushSubscription.deleteMany({
      where: { groupId: input.groupId, endpoint: input.endpoint },
    })
    return { success: true }
  })
