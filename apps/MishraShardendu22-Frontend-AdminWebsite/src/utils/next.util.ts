/** Where to go after sign-in. Only pages of this site are accepted. */
export function safeNext(search: string): string {
  const next = new URLSearchParams(search).get('next') ?? ''
  return /^\/admin\/[\w/-]*$/.test(next) && !next.startsWith('/admin/login')
    ? next
    : '/admin/dashboard'
}
