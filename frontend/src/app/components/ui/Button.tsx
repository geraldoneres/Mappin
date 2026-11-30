import { Slot } from '@radix-ui/react-slot';
import { cn } from '../../lib/cn';

const variantes = {
  primary: 'bg-primary text-primary-foreground shadow-sm hover:bg-primary-hover active:translate-y-px',
  outline: 'border border-border bg-card hover:border-primary/50 hover:bg-accent hover:text-accent-foreground',
  ghost: 'hover:bg-muted',
  destructive: 'bg-destructive text-white hover:opacity-90',
};
const tamanhos = { sm: 'h-9 px-4 text-sm', md: 'h-11 px-5 text-sm', lg: 'h-12 px-7 text-base' };

type Props = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: keyof typeof variantes;
  size?: keyof typeof tamanhos;
  asChild?: boolean;
};

export function Button({ variant = 'primary', size = 'md', asChild, className, ...p }: Props) {
  const Comp = asChild ? Slot : 'button';
  return (
    <Comp
      className={cn(
        'inline-flex cursor-pointer items-center justify-center gap-2 rounded-full font-semibold transition',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
        'disabled:pointer-events-none disabled:opacity-50',
        variantes[variant], tamanhos[size], className,
      )}
      {...p}
    />
  );
}
