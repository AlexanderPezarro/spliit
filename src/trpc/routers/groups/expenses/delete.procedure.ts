import { deleteExpense, getExpense, getGroup } from '@/lib/api'
import { sendGroupPushNotifications } from '@/lib/push-notifications'
import { baseProcedure } from '@/trpc/init'
import { z } from 'zod'

export const deleteGroupExpenseProcedure = baseProcedure
  .input(
    z.object({
      expenseId: z.string().min(1),
      groupId: z.string().min(1),
      participantId: z.string().optional(),
    }),
  )
  .mutation(async ({ input: { expenseId, groupId, participantId } }) => {
    const [expense, group] = await Promise.all([
      getExpense(groupId, expenseId),
      getGroup(groupId),
    ])

    await deleteExpense(groupId, expenseId, participantId)

    if (group) {
      sendGroupPushNotifications(groupId, participantId, {
        title: group.name,
        body: `"${expense?.title ?? 'An expense'}" was deleted`,
        url: `/groups/${groupId}`,
      }).catch(() => {})
    }

    return {}
  })
