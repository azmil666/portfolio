import { forwardRef, useState } from 'react'
import { motion as Motion, useReducedMotion } from 'framer-motion'
import './Button3D.css'

const SPRING_TRANSITION = {
  type: 'spring',
  stiffness: 520,
  damping: 28,
  mass: 0.7,
}

/**
 * Reusable Vice City-themed tactile 3D button powered by Framer Motion.
 * Automatically adapts to the portfolio's default and water themes via CSS variables.
 */
const Button3D = forwardRef(function Button3D(
  {
    children,
    variant = 'primary',
    size = 'md',
    type = 'button',
    disabled = false,
    className = '',
    onClick,
    onPointerDown,
    onPointerUp,
    onPointerLeave,
    onPointerCancel,
    onBlur,
    ...rest
  },
  ref
) {
  const [isPressed, setIsPressed] = useState(false)
  const prefersReducedMotion = useReducedMotion()

  const handlePointerDown = (e) => {
    if (!disabled) setIsPressed(true)
    onPointerDown?.(e)
  }

  const handlePointerRelease = (e, callback) => {
    if (isPressed) setIsPressed(false)
    callback?.(e)
  }

  const classes = [
    'btn-3d',
    `btn-3d--${variant}`,
    `btn-3d--${size}`,
    className,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <Motion.button
      ref={ref}
      type={type}
      disabled={disabled}
      className={classes}
      data-pressed={isPressed && !disabled ? 'true' : undefined}
      onClick={onClick}
      onPointerDown={handlePointerDown}
      onPointerUp={(e) => handlePointerRelease(e, onPointerUp)}
      onPointerLeave={(e) => handlePointerRelease(e, onPointerLeave)}
      onPointerCancel={(e) => handlePointerRelease(e, onPointerCancel)}
      onBlur={(e) => handlePointerRelease(e, onBlur)}
      animate={
        prefersReducedMotion
          ? undefined
          : {
              y: isPressed && !disabled ? 3 : 0,
              scale: isPressed && !disabled ? 0.985 : 1,
            }
      }
      whileHover={
        disabled || prefersReducedMotion
          ? undefined
          : {
              y: -1.5,
              scale: 1.01,
            }
      }
      whileTap={
        disabled || prefersReducedMotion
          ? undefined
          : {
              y: 3,
              scale: 0.985,
            }
      }
      transition={prefersReducedMotion ? { duration: 0 } : SPRING_TRANSITION}
      {...rest}
    >
      {children}
    </Motion.button>
  )
})

export default Button3D
