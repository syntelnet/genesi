import { cva } from "class-variance-authority";

/**
 * O campo do Genesi: fundo de campo, linha embaixo (ou contorno inteiro, pelo token field-outline), foco e erro com contorno. Base de Input, Textarea, Select,
 * Combobox e busca. size: md (40 px, o padrão) ou lg (56 px e texto de 16 px, para as telas de entrada).
 * Com erro, o foco engrossa o contorno: só a cor não basta para notar que o foco chegou.
 * O texto é de 16 px no celular em qualquer tamanho: menor que isso, o iPhone aproxima a tela ao tocar no campo.
 */
export const fieldBase =
  "w-full rounded-control border-0 border-x-[length:var(--field-outline)] border-t-[length:var(--field-outline)] border-b border-border-strong bg-field px-3 py-2 text-base text-foreground placeholder:text-placeholder sm:text-sm focus:border-border-strong focus:outline focus:outline-2 focus:-outline-offset-2 focus:outline-ring focus:ring-0 aria-[invalid=true]:outline aria-[invalid=true]:outline-2 aria-[invalid=true]:-outline-offset-2 aria-[invalid=true]:outline-error aria-[invalid=true]:focus:outline-4 aria-[invalid=true]:focus:-outline-offset-4 aria-[invalid=true]:focus:outline-ring disabled:cursor-not-allowed disabled:opacity-50";

export const fieldVariants = cva(fieldBase, {
  variants: {
    size: {
      md: "h-10",
      lg: "h-14 sm:text-base",
      // Descontinuado: default é md
      default: "h-10",
    },
    multiline: {
      true: "h-auto min-h-20",
      false: "",
    },
  },
  defaultVariants: { size: "md", multiline: false },
});

/** Busca: o campo com a lupa à esquerda e o X à direita. size: md (40 px) ou lg (48 px, acima de listas). */
export const searchFieldVariants = cva(`${fieldBase} pl-10 pr-10`, {
  variants: { size: { md: "h-10", lg: "h-12" } },
  defaultVariants: { size: "md" },
});

/** O botão de limpar da busca, na altura do campo. */
export const searchClearVariants = cva(
  "absolute right-0 flex w-10 items-center justify-center text-muted-foreground hover:text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
  { variants: { size: { md: "h-10", lg: "h-12" } }, defaultVariants: { size: "md" } },
);
