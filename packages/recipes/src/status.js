import { cva } from "class-variance-authority";

/**
 * A cor de cada situação, para o ícone que acompanha o texto (a cor nunca é a única pista).
 * status: success, warning, error, info ou neutral. Notice, StatusIndicator e InlineLoading partem dela.
 */
export const statusColor = cva("", {
  variants: {
    status: {
      success: "text-success",
      warning: "text-warning",
      error: "text-error",
      info: "text-info",
      neutral: "text-placeholder",
    },
  },
  defaultVariants: { status: "neutral" },
});

/** Aviso na página: faixa à esquerda na cor da situação. status: info, success, warning ou error. */
export const noticeVariants = cva(
  "flex break-inside-avoid flex-wrap items-start gap-x-6 gap-y-3 border-l-4 bg-layer px-4 py-3.5 text-sm",
  {
    variants: {
      status: {
        info: "border-l-info",
        success: "border-l-success",
        warning: "border-l-warning",
        error: "border-l-error",
      },
    },
    defaultVariants: { status: "info" },
  },
);

/** Ícone do carregamento na linha. status: active (gira), finished (salta com o ✓) ou error. */
export const inlineLoadingIconVariants = cva("h-4 w-4 shrink-0", {
  variants: {
    status: {
      active: "animate-spin text-link",
      finished: "animate-pop text-success",
      error: "text-error",
    },
  },
  defaultVariants: { status: "active" },
});
