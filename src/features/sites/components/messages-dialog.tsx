import { useCallback, useEffect, useState } from 'react'
import { Clock, Eye, EyeOff, Inbox, Loader2, RefreshCw } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  getSiteMessages,
  setSiteMessageShown,
  type SiteDetail,
  type SiteMessage,
} from '../data/api'
import { siteErrorText } from '../lib/errors'

type Loaded =
  | { state: 'loading' }
  | { state: 'error'; text: string }
  | { state: 'ready'; messages: SiteMessage[]; test: boolean }

/** "rsvp" or "booking-form" as a person would write it. */
function plain(name: string): string {
  const text = name.replace(/[-_]+/g, ' ').trim()
  return text.charAt(0).toUpperCase() + text.slice(1)
}

/** What visitors sent through the website's forms, newest first. A wish in a guest
 * book appears on the website only after the owner shows it here. */
export function MessagesDialog({
  site,
  open,
  onOpenChange,
}: {
  site: SiteDetail
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const { t, i18n } = useTranslation()
  const [loaded, setLoaded] = useState<Loaded>({ state: 'loading' })
  const [changing, setChanging] = useState<number | null>(null)

  const load = useCallback(() => {
    setLoaded({ state: 'loading' })
    getSiteMessages(site.id)
      .then((result) => setLoaded({ state: 'ready', ...result }))
      .catch((error: unknown) =>
        setLoaded({ state: 'error', text: siteErrorText(t, error) })
      )
  }, [site.id, t])

  useEffect(() => {
    if (open) load()
  }, [open, load])

  const setShown = (message: SiteMessage, shown: boolean) => {
    setChanging(message.id)
    setSiteMessageShown(site.id, message.id, shown)
      .then(() => {
        setLoaded((current) =>
          current.state === 'ready'
            ? {
                ...current,
                messages: current.messages.map((item) =>
                  item.id === message.id ? { ...item, shown } : item
                ),
              }
            : current
        )
        toast.success(
          shown
            ? t('siteBuilder.messages.shownToast')
            : t('siteBuilder.messages.hiddenToast')
        )
      })
      .catch(() => toast.error(t('siteBuilder.messages.changeFailed')))
      .finally(() => setChanging(null))
  }

  const nameOf = (message: SiteMessage) =>
    message.fields.find((field) => field.name === 'name')?.value ||
    t('siteBuilder.messages.guest')

  const when = (at: string) =>
    // SQLite writes UTC as "2026-11-24 02:15:00".
    new Date(at.replace(' ', 'T') + 'Z').toLocaleString(i18n.language, {
      dateStyle: 'medium',
      timeStyle: 'short',
    })

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='max-h-screen overflow-y-auto sm:max-w-2xl'>
        <DialogHeader>
          <DialogTitle>{t('siteBuilder.messages.title')}</DialogTitle>
          <DialogDescription>
            {t('siteBuilder.messages.help')}
          </DialogDescription>
        </DialogHeader>

        {loaded.state === 'loading' ? (
          <p className='flex items-center gap-2 text-sm text-muted-foreground'>
            <Loader2 className='size-4 animate-spin' />
            {t('siteBuilder.messages.loading')}
          </p>
        ) : loaded.state === 'error' ? (
          <div role='alert' className='space-y-3 rounded-lg border p-4'>
            <p className='text-sm font-medium'>
              {t('siteBuilder.messages.error')}
            </p>
            <p className='text-sm text-muted-foreground'>{loaded.text}</p>
            <Button variant='outline' size='sm' onClick={load}>
              {t('siteBuilder.retry')}
            </Button>
          </div>
        ) : loaded.messages.length === 0 ? (
          <div className='rounded-xl border border-dashed p-8 text-center'>
            <Inbox className='mx-auto mb-3 size-8 text-muted-foreground' />
            <p className='font-medium'>
              {t('siteBuilder.messages.emptyTitle')}
            </p>
            <p className='mx-auto mt-1 max-w-sm text-sm text-muted-foreground'>
              {loaded.test
                ? t('siteBuilder.messages.emptyHelpTest')
                : t('siteBuilder.messages.emptyHelp')}
            </p>
          </div>
        ) : (
          <div className='space-y-3'>
            <div className='flex items-center justify-between gap-2'>
              <p className='text-xs text-muted-foreground'>
                {loaded.test
                  ? t('siteBuilder.messages.testNote')
                  : t('siteBuilder.messages.count', {
                      count: loaded.messages.length,
                    })}
              </p>
              <Button variant='ghost' size='sm' onClick={load}>
                <RefreshCw className='size-4' />
                {t('siteBuilder.messages.refresh')}
              </Button>
            </div>
            {loaded.messages.some((message) => message.guestbook) ? (
              <p className='rounded-lg bg-muted p-3 text-sm text-muted-foreground'>
                {t('siteBuilder.messages.wishesNote')}
              </p>
            ) : null}
            <ul className='space-y-3'>
              {loaded.messages.map((message) => (
                <li key={message.id} className='rounded-lg border p-4'>
                  <div className='mb-2 flex flex-wrap items-center justify-between gap-2'>
                    <p className='text-sm font-semibold'>
                      {plain(message.form)}
                    </p>
                    <p className='text-xs text-muted-foreground'>
                      {when(message.at)}
                    </p>
                  </div>
                  {message.guestbook ? (
                    <p
                      className={cn(
                        'mb-3 inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium',
                        message.shown
                          ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                          : 'bg-amber-500/10 text-amber-700 dark:text-amber-400'
                      )}
                    >
                      {message.shown ? (
                        <Eye className='size-4' />
                      ) : (
                        <Clock className='size-4' />
                      )}
                      {message.shown
                        ? t('siteBuilder.messages.shown')
                        : t('siteBuilder.messages.waiting')}
                    </p>
                  ) : null}
                  <dl className='grid gap-x-4 gap-y-1 text-sm sm:grid-cols-3'>
                    {message.fields.map((field) => (
                      <div key={field.name} className='contents'>
                        <dt className='text-muted-foreground'>
                          {plain(field.name)}
                        </dt>
                        <dd className='break-words whitespace-pre-wrap sm:col-span-2'>
                          {field.value || '-'}
                        </dd>
                      </div>
                    ))}
                  </dl>
                  {message.guestbook ? (
                    <div className='mt-3 flex justify-end'>
                      <Button
                        variant={message.shown ? 'outline' : 'default'}
                        size='sm'
                        disabled={changing !== null}
                        aria-label={
                          message.shown
                            ? t('siteBuilder.messages.hideLabel', {
                                name: nameOf(message),
                              })
                            : t('siteBuilder.messages.showLabel', {
                                name: nameOf(message),
                              })
                        }
                        onClick={() => setShown(message, !message.shown)}
                      >
                        {changing === message.id ? (
                          <Loader2 className='size-4 animate-spin' />
                        ) : message.shown ? (
                          <EyeOff className='size-4' />
                        ) : (
                          <Eye className='size-4' />
                        )}
                        {message.shown
                          ? t('siteBuilder.messages.hide')
                          : t('siteBuilder.messages.show')}
                      </Button>
                    </div>
                  ) : null}
                </li>
              ))}
            </ul>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
