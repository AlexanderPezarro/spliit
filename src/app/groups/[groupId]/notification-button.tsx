'use client'

import { Button } from '@/components/ui/button'
import { useActiveUser } from '@/lib/hooks'
import { trpc } from '@/trpc/client'
import { Bell, BellOff, BellRing } from 'lucide-react'
import { useEffect, useState } from 'react'

function urlBase64ToUint8Array(base64String: string) {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4)
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/')
  const rawData = atob(base64)
  const outputArray = new Uint8Array(rawData.length)
  for (let i = 0; i < rawData.length; i++) {
    outputArray[i] = rawData.charCodeAt(i)
  }
  return outputArray
}

export function NotificationButton({ groupId }: { groupId: string }) {
  const [supported, setSupported] = useState(false)
  // undefined = still detecting, null = no browser subscription, string = endpoint
  const [endpoint, setEndpoint] = useState<string | null | undefined>(undefined)
  const [isPending, setIsPending] = useState(false)
  const [permissionDenied, setPermissionDenied] = useState(false)
  const activeUser = useActiveUser(groupId)

  const { data: vapidData } = trpc.groups.push.vapidPublicKey.useQuery(undefined, {
    enabled: supported,
  })

  const { data: subStatus, refetch: refetchStatus } =
    trpc.groups.push.subscriptionStatus.useQuery(
      { groupId, endpoint: endpoint! },
      { enabled: typeof endpoint === 'string' },
    )

  const subscribe = trpc.groups.push.subscribe.useMutation()
  const unsubscribe = trpc.groups.push.unsubscribe.useMutation()

  useEffect(() => {
    if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
      setEndpoint(null)
      return
    }
    setSupported(true)
    setPermissionDenied(Notification.permission === 'denied')
    navigator.serviceWorker.ready.then((reg) => {
      reg.pushManager.getSubscription().then((sub) => {
        setEndpoint(sub?.endpoint ?? null)
      })
    })
  }, [])

  if (!supported || !vapidData?.vapidPublicKey || endpoint === undefined) return null

  const isSubscribed = subStatus?.isSubscribed ?? false

  const handleToggle = async () => {
    setIsPending(true)
    try {
      if (isSubscribed && endpoint) {
        await unsubscribe.mutateAsync({ groupId, endpoint })
        await refetchStatus()
      } else {
        if (!vapidData?.vapidPublicKey) return
        const permission = await Notification.requestPermission()
        if (permission !== 'granted') {
          setPermissionDenied(true)
          return
        }
        const reg = await navigator.serviceWorker.ready
        let sub = await reg.pushManager.getSubscription()
        if (!sub) {
          sub = await reg.pushManager.subscribe({
            userVisibleOnly: true,
            applicationServerKey: urlBase64ToUint8Array(vapidData.vapidPublicKey),
          })
        }
        const json = sub.toJSON()
        setEndpoint(json.endpoint!)
        await subscribe.mutateAsync({
          groupId,
          participantId: activeUser ?? undefined,
          endpoint: json.endpoint!,
          p256dh: json.keys!.p256dh,
          auth: json.keys!.auth,
        })
        await refetchStatus()
      }
    } finally {
      setIsPending(false)
    }
  }

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={handleToggle}
      disabled={isPending || permissionDenied}
      title={
        permissionDenied
          ? 'Notifications blocked — enable in browser settings'
          : isSubscribed
            ? 'Disable notifications for this group'
            : 'Enable notifications for this group'
      }
    >
      {permissionDenied ? (
        <BellOff className="h-4 w-4 text-muted-foreground" />
      ) : isSubscribed ? (
        <BellRing className="h-4 w-4" />
      ) : (
        <Bell className="h-4 w-4" />
      )}
    </Button>
  )
}
