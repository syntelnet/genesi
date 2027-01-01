import { cva } from "class-variance-authority";

/**
 * size: sm (36 px), md (40 px, o padrão, que a densidade da identidade troca) e lg (48 px). iconOnly: só o ícone, quadrado na altura do tamanho;
 * pede aria-label.
 * Em espera ele guarda o foco, e com o foco à vista volta à opacidade inteira: pela metade, o contorno não teria contraste.
 */
export const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-control text-sm font-medium transition-colors duration-fast focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50 aria-busy:cursor-default aria-busy:opacity-50 aria-busy:focus-visible:opacity-100 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary-hover",
        destructive:
          "bg-destructive text-destructive-foreground hover:bg-destructive/90",
        outline:
          "border border-border-strong bg-transparent text-foreground hover:bg-layer-hover",
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-layer-hover",
        ghost: "text-foreground hover:bg-layer-hover",
        link: "text-link underline-offset-4 hover:underline",
        // Contornos com cor, para ações que mudam a situação: verde resolve; marinho (azul-claro no
        // escuro, a família da ação principal) encaminha; reabrir é neutro, com o ícone amarelo:
        // não é um alerta, e o amarelo não tem contraste para texto.
        "outline-success": "border border-success bg-transparent text-success hover:bg-success/10",
        "outline-primary": "border border-accent-foreground bg-transparent text-accent-foreground hover:bg-accent",
        "outline-warning": "border border-border-strong bg-transparent text-foreground hover:bg-layer-hover [&_svg]:text-warning",
      },
      size: {
        sm: "h-9 px-3",
        md: "h-control px-4 py-2",
        lg: "h-12 px-6",
      },
      iconOnly: {
        true: "px-0 py-0",
        false: "",
      },
    },
    compoundVariants: [
      { iconOnly: true, size: "sm", class: "w-9" },
      { iconOnly: true, size: "md", class: "w-control" },
      { iconOnly: true, size: "lg", class: "w-12" },
    ],
    defaultVariants: {
      variant: "default",
      size: "md",
      iconOnly: false,
    },
  },
);
