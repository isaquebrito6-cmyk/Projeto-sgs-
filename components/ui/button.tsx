import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

/**
 * Variantes alinhadas à NR-26 (cores de segurança):
 * - default / safety → verde (segurança, salvar, liberar)
 * - caution → amarelo (atenção, revisão)
 * - danger / destructive → vermelho (perigo, cancelar, excluir)
 * - mandatory → azul (obrigação, ação prescritiva)
 * - alert → laranja (alerta de risco)
 */
const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 active:scale-[0.98]",
  {
    variants: {
      variant: {
        default:
          "bg-safety-green text-safety-green-foreground shadow-sm hover:bg-[#256628] focus-visible:ring-safety-green",
        safety:
          "bg-safety-green text-safety-green-foreground shadow-sm hover:bg-[#256628] focus-visible:ring-safety-green",
        caution:
          "bg-safety-yellow text-safety-yellow-foreground shadow-sm hover:bg-[#F57F17] focus-visible:ring-safety-yellow",
        danger:
          "bg-safety-red text-safety-red-foreground shadow-sm hover:bg-[#B71C1C] focus-visible:ring-safety-red",
        destructive:
          "bg-safety-red text-safety-red-foreground shadow-sm hover:bg-[#B71C1C] focus-visible:ring-safety-red",
        mandatory:
          "bg-safety-blue text-safety-blue-foreground shadow-sm hover:bg-[#0D47A1] focus-visible:ring-safety-blue",
        alert:
          "bg-safety-orange text-safety-orange-foreground shadow-sm hover:bg-[#E65100] focus-visible:ring-safety-orange",
        outline:
          "border-2 border-sgs-700/30 bg-white text-sgs-900 shadow-sm hover:bg-sgs-50 hover:border-sgs-700/50 focus-visible:ring-sgs-600",
        secondary:
          "bg-sgs-100 text-sgs-900 shadow-sm hover:bg-sgs-200 focus-visible:ring-sgs-500",
        ghost:
          "text-sgs-800 hover:bg-sgs-100 hover:text-sgs-900 focus-visible:ring-sgs-500",
        link: "text-safety-blue underline-offset-4 hover:underline",
      },
      size: {
        default: "h-9 px-4 py-2",
        sm: "h-8 rounded-md px-3 text-xs",
        lg: "h-11 rounded-md px-8 text-base",
        icon: "h-9 w-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
