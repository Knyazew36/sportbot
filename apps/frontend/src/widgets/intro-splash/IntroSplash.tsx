import { motion } from 'motion/react'

import { useEffect } from 'react'
import { createPortal } from 'react-dom'

import { Title } from '@/shared/ui/kit/Typography'

const DURATION_MS = 1400

type IntroSplashProps = { onDone: () => void }

// Заставка запуска: знак и название на фоне приложения, затем гаснет. Тап пропускает
export const IntroSplash = ({ onDone }: IntroSplashProps) => {
  useEffect(() => {
    const id = window.setTimeout(onDone, DURATION_MS)
    return () => window.clearTimeout(id)
  }, [onDone])

  return createPortal(
    <motion.div
      className='bg-sb-paper text-sb-ink fixed inset-0 z-[1000] flex cursor-pointer flex-col items-center justify-center gap-5 select-none'
      onClick={onDone}
      animate={{ opacity: [1, 1, 0] }}
      transition={{ duration: DURATION_MS / 1000, times: [0, 0.8, 1], ease: 'easeOut' }}
    >
      <motion.svg
        viewBox='0 0 120 120'
        className='size-24'
        aria-hidden
        initial={{ scale: 0.7, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 380, damping: 22 }}
      >
        <rect
          width='120'
          height='120'
          rx='32'
          fill='#d1ffca'
        />
        <path
          d='M28 40 L58 60 L28 80 Z'
          fill='#006eff'
        />
        <path
          d='M62 40 L92 60 L62 80 Z'
          fill='#000000'
        />
      </motion.svg>
      <motion.div
        initial={{ y: 12, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.15, duration: 0.3 }}
      >
        <Title
          as='span'
          size='3xl'
        >
          СпортБот
        </Title>
      </motion.div>
    </motion.div>,
    document.body,
  )
}
