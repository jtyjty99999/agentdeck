export type ToastType = 'success' | 'info' | 'warn'

export type ToastFn = (text: string, type?: ToastType) => void
