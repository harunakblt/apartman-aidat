const settings=(window as any).apartman
export const url=settings.url.trim().replace(/\/$/,'')
export const key=settings.key.trim()
