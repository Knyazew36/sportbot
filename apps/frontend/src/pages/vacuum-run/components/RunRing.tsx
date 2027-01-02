import { Ring } from '@/shared/ui/kit/Ring'
import { Digits, Poster, Text } from '@/shared/ui/kit/Typography'

type RunRingProps = { value: number; caption: string; fill: number; color: string }

// Большая цифра в кольце: читается лёжа на вытянутой руке
export const RunRing = ({ value, caption, fill, color }: RunRingProps) => (
  <div className='relative size-[280px] shrink-0'>
    <Ring
      value={fill}
      size={280}
      stroke={10}
      // Кольцо рисует дорожку вполсилы, поэтому цвет вдвое плотнее нужного
      track='color-mix(in oklab, var(--sb-ink) 16%, transparent)'
      bar={color}
      ticks={false}
      inset={-5}
      transitionMs={200}
    />
    <div className='absolute inset-0 flex flex-col items-center justify-center gap-1'>
      <Poster
        as='p'
        size='display'
        numeric
      >
        <Digits>{String(value)}</Digits>
      </Poster>
      <Text
        size='md'
        className='text-sb-ink/55'
      >
        {caption}
      </Text>
    </div>
  </div>
)
