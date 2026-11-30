import type {
  GenericEventHandler,
  HTMLInputTypeAttribute,
  InputHTMLAttributes,
  LooseInputHTMLAttributes,
} from 'preact'
import { forwardRef } from 'preact/compat'
import { cn } from '../../lib/utils'

export interface InputProps
  extends Omit<LooseInputHTMLAttributes<HTMLInputElement>, 'type' | 'value' | 'onChange'> {
  type?: HTMLInputTypeAttribute
  disabled?: boolean
  value?: string | number
  onChange?: GenericEventHandler<HTMLInputElement>
  required?: boolean
  placeholder?: string
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, type = 'text', disabled, ...props }, ref) => {
    // Preact 11 types <input> as a union keyed on `type`; a runtime `type` prop
    // cannot be narrowed statically, so widen to the intrinsic attribute type.
    const inputProps = { type, disabled, ...props } as InputHTMLAttributes<HTMLInputElement>
    return (
      <input
        className={cn(
          'flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50',
          className
        )}
        ref={ref}
        {...inputProps}
      />
    )
  }
)

Input.displayName = 'Input'

export { Input }
