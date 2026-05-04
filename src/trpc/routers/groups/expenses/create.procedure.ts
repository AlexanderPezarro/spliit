import { createExpense, getGroup } from '@/lib/api'
import { sendGroupPushNotifications } from '@/lib/push-notifications'
import { expenseFormSchema } from '@/lib/schemas'
import { baseProcedure } from '@/trpc/init'
import { z } from 'zod'

export const createGroupExpenseProcedure = baseProcedure
  .input(
    z.object({
      groupId: z.string().min(1),
      expenseFormValues: expenseFormSchema,
      participantId: z.string().optional(),
    }),
  )
  .mutation(
    async ({ input: { groupId, expenseFormValues, participantId } }) => {
      const expense = await createExpense(
        expenseFormValues,
        groupId,
        participantId,
      )

      getGroup(groupId)
        .then((group) => {
          if (!group) return
          const paidByName =
            group.participants.find((p) => p.id === expenseFormValues.paidBy)
              ?.name ?? 'Someone'
          return sendGroupPushNotifications(groupId, participantId, {
            title: group.name,
            body: expenseFormValues.isReimbursement
              ? `${paidByName} recorded a payment`
              : `${paidByName} added "${expenseFormValues.title}"`,
            url: `/groups/${groupId}`,
          })
        })
        .catch(() => {})

      return { expenseId: expense.id }
    },
  )
