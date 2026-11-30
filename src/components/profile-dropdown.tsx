import { useEffect, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { LogIn } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useAuthStore } from '@/stores/auth-store'
import { getAvatarSrc } from '@/lib/avatar-presets'
import { currentPage } from '@/lib/guest'
import useDialogState from '@/hooks/use-dialog-state'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { SignOutDialog } from '@/components/sign-out-dialog'

export function ProfileDropdown() {
  const [open, setOpen] = useDialogState()
  const { t } = useTranslation()
  const user = useAuthStore((state) => state.auth.user)

  const name = user?.name || 'User'
  const email = user?.email || 'No email'
  const avatarStorageKey = `agentic-ai-profile-avatar:${user?.accountNo || user?.email || name}`
  const defaultAvatar = getAvatarSrc(
    user?.avatar,
    user?.accountNo || user?.email || name
  )
  const [customAvatar, setCustomAvatar] = useState<string | null>(null)
  const avatar = customAvatar || defaultAvatar

  useEffect(() => {
    const handleAvatarUpdate = (event: Event) => {
      const detail = (event as CustomEvent<string | null>).detail
      setCustomAvatar(typeof detail === 'string' ? detail : null)
    }
    window.addEventListener('agentic-ai-avatar-updated', handleAvatarUpdate)
    return () =>
      window.removeEventListener(
        'agentic-ai-avatar-updated',
        handleAvatarUpdate
      )
  }, [])

  useEffect(() => {
    try {
      setCustomAvatar(window.localStorage.getItem(avatarStorageKey))
    } catch {
      setCustomAvatar(null)
    }
  }, [avatarStorageKey])

  const initials = name
    .trim()
    .split(/\\s+/)
    .map((word) => word[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  // A visitor who has not signed in gets a way to sign in instead of a profile.
  if (!user) {
    return (
      <Button size='sm' asChild>
        <Link
          to='/sign-in'
          search={{ redirect: currentPage() }}
          aria-label={t('navigation.signIn')}
        >
          <LogIn className='size-4' />
          {/* Only the icon on a phone: the word does not fit beside the other buttons. */}
          <span className='hidden sm:inline'>{t('navigation.signIn')}</span>
        </Link>
      </Button>
    )
  }

  return (
    <>
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger asChild>
          <Button
            variant='ghost'
            className='relative h-8 w-8 rounded-full'
            aria-label={t('navigation.openProfileMenu')}
          >
            <Avatar className='h-8 w-8'>
              <AvatarImage src={avatar} alt={name} />
              <AvatarFallback>{initials || 'U'}</AvatarFallback>
            </Avatar>
          </Button>
        </DropdownMenuTrigger>

        <DropdownMenuContent className='w-56' align='end' forceMount>
          <DropdownMenuLabel className='font-normal'>
            <div className='flex flex-col gap-1.5'>
              <p className='text-sm leading-none font-medium'>{name}</p>
              <p className='text-xs leading-none text-muted-foreground'>
                {email}
              </p>
            </div>
          </DropdownMenuLabel>

          <DropdownMenuSeparator />

          <DropdownMenuGroup>
            <DropdownMenuItem asChild>
              <Link to='/profile'>
                {t('navigation.profile')}
                <DropdownMenuShortcut>⇧⌘P</DropdownMenuShortcut>
              </Link>
            </DropdownMenuItem>

            <DropdownMenuItem asChild>
              <Link to='/settings'>
                {t('navigation.billing')}
                <DropdownMenuShortcut>⌘B</DropdownMenuShortcut>
              </Link>
            </DropdownMenuItem>

            <DropdownMenuItem asChild>
              <Link to='/settings'>
                {t('navigation.settings')}
                <DropdownMenuShortcut>⌘S</DropdownMenuShortcut>
              </Link>
            </DropdownMenuItem>
          </DropdownMenuGroup>

          <DropdownMenuSeparator />

          <DropdownMenuItem variant='destructive' onClick={() => setOpen(true)}>
            {t('navigation.signOut')}
            <DropdownMenuShortcut className='text-current'>
              ⇧⌘Q
            </DropdownMenuShortcut>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <SignOutDialog open={!!open} onOpenChange={setOpen} />
    </>
  )
}
