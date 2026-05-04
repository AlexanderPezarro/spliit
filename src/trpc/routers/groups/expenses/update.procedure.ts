import { getGroup, updateExpense } from '@/lib/api'
import { sendGroupPushNotifications } from '@/lib/push-notifications'
import { expenseFormSchema } from '@/lib/schemas'
import { baseProcedure } from '@/trpc/init'
import { z } from 'zod'

export const updateGroupExpenseProcedure = baseProcedure
  .input(
    z.object({
      expenseId: z.string().min(1),
      groupId: z.string().min(1),
      expenseFormValues: expenseFormSchema,
      participantId: z.string().optional(),
    }),
  )
  .mutation(
    async ({
      input: { expenseId, groupId, expenseFormValues, participantId },
    }) => {
      const expense = await updateExpense(
        groupId,
        expenseId,
        expenseFormValues,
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
              ? `${paidByName} updated a payment`
              : `${paidByName} updated "${expenseFormValues.title}"`,
            url: `/groups/${groupId}`,
          })
        })
        .catch(() => {})

      return { expenseId: expense.id }
    },
  )
