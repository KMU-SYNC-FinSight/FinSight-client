import type { ReactNode } from 'react'
import { AlertIcon, InfoIcon } from '@/components/icons'
import styles from './NoticeBox.module.css'

export type NoticeTone = 'brand' | 'neutral' | 'danger' | 'warning'

interface NoticeBoxProps {
  tone?: NoticeTone
  children: ReactNode
  /** 오류처럼 바로 읽혀야 하는 내용이면 alert */
  role?: 'alert' | 'note'
  className?: string
}

/** Figma `Feedback/Notice Box`. 오류·경고는 느낌표, 안내는 i 아이콘. */
export function NoticeBox({ tone = 'neutral', children, role, className }: NoticeBoxProps) {
  const Icon = tone === 'danger' || tone === 'warning' ? AlertIcon : InfoIcon
  return (
    <div
      className={className ? `${styles.box} ${className}` : styles.box}
      data-tone={tone}
      role={role ?? (tone === 'danger' ? 'alert' : undefined)}
    >
      <span className={styles.icon}>
        <Icon size={20} />
      </span>
      <div className={styles.text}>{children}</div>
    </div>
  )
}
