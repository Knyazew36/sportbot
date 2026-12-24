import { cn } from '@/shared/lib/utils'

import { usePinchZoom } from './use-pinch-zoom'

type ZoomableImageProps = {
  src: string
  alt: string
  /** false — фото ушло с экрана, масштаб сбрасывается */
  active: boolean
  className?: string
}

export const ZoomableImage = ({ src, alt, active, className }: ZoomableImageProps) => {
  const { boxRef, imageRef } = usePinchZoom(active)

  return (
    <div
      ref={boxRef}
      className={cn('w-full touch-none overflow-hidden select-none', className)}
    >
      <img
        ref={imageRef}
        src={src}
        alt={alt}
        draggable={false}
        className='size-full object-contain'
      />
    </div>
  )
}
