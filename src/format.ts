export const km = (n: number) => `${n.toLocaleString('en-IE')} km`

export const longDate = (isoDate: string) =>
  new Date(isoDate).toLocaleDateString('en-IE', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  })
