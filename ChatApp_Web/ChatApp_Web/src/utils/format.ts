import { format, formatDistanceToNow, isToday, isYesterday } from 'date-fns'

export const formatMessageTime = (dateStr: string): string => {
  const date = new Date(dateStr)
  return format(date, 'HH:mm')
}

export const formatLastSeen = (dateStr: string): string => {
  const date = new Date(dateStr)
  if (isToday(date)) return `Today at ${format(date, 'HH:mm')}`
  if (isYesterday(date)) return `Yesterday at ${format(date, 'HH:mm')}`
  return format(date, 'MMM d, yyyy')
}

export const formatContactTime = (dateStr?: string): string => {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  if (isToday(date)) return format(date, 'HH:mm')
  if (isYesterday(date)) return 'Yesterday'
  return format(date, 'dd/MM/yyyy')
}

export const formatDateDivider = (dateStr: string): string => {
  const date = new Date(dateStr)
  if (isToday(date)) return 'Today'
  if (isYesterday(date)) return 'Yesterday'
  return format(date, 'MMMM d, yyyy')
}

export const getInitials = (name: string): string => {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}
