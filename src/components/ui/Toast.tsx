import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { AlertIcon, CheckIcon } from '@/components/icons'
import { cn } from '@/lib/cn'

type ToastTone = 'default' | 'danger'

interface ToastItem {
  id: number
  message: string
  tone: ToastTone
}

interface ToastApi {
  show: (message: string, tone?: ToastTone) => void
  error: (message: string) => void
}

const ToastContext = createContext<ToastApi | null>(null)

const DURATION = 2600

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([])
  const nextId = useRef(1)
  // 언마운트 후 setState 를 막기 위해 타이머를 모아둔다.
  const timers = useRef<Map<number, ReturnType<typeof setTimeout>>>(new Map())

  const dismiss = useCallback((id: number) => {
    setItems((prev) => prev.filter((item) => item.id !== id))
    const timer = timers.current.get(id)
    if (timer) {
      clearTimeout(timer)
      timers.current.delete(id)
    }
  }, [])

  const show = useCallback(
    (message: string, tone: ToastTone = 'default') => {
      const id = nextId.current++
      setItems((prev) => [...prev, { id, message, tone }])
      timers.current.set(
        id,
        setTimeout(() => dismiss(id), DURATION),
      )
    },
    [dismiss],
  )

  const api = useMemo<ToastApi>(
    () => ({ show, error: (message: string) => show(message, 'danger') }),
    [show],
  )

  return (
    <ToastContext.Provider value={api}>
      {children}
      {/* 프레임 하단에 뜨는 짧은 알림. 탭바 위로 올라온다. */}
      <div
        className="pointer-events-none fixed bottom-[calc(var(--tabbar-h)+var(--safe-bottom)+--spacing(4))] left-1/2 z-60 flex w-[min(var(--frame-max)-2rem,100vw-2rem)] -translate-x-1/2 flex-col gap-2"
        role="status"
        aria-live="polite"
      >
        {items.map((item) => (
          <div
            key={item.id}
            className="flex animate-toast-in items-center gap-2 rounded-md bg-inverse/88 px-4 py-3 text-body font-medium text-on-ink shadow-raised backdrop-blur-sm"
          >
            {/* WDS Toast 는 배경을 바꾸지 않고 아이콘 색으로 구분한다 */}
            <span
              className={cn(
                'grid shrink-0 place-items-center',
                item.tone === 'danger' ? 'text-negative' : 'text-brand',
              )}
            >
              {item.tone === 'danger' ? <AlertIcon size={20} /> : <CheckIcon size={20} />}
            </span>
            {item.message}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast(): ToastApi {
  const context = useContext(ToastContext)
  if (!context) {
    throw new Error('useToast 는 ToastProvider 안에서만 쓸 수 있습니다.')
  }
  return context
}
