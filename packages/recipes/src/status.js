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

/**
 * O par suave de cada situação, no Notice e no Toast: fundo, texto e, dentro dele, o texto de apoio. Sem cores próprias na
 * identidade, é a camada com os textos de sempre
 */
export const statusSoft = {
  info: "bg-info-soft text-info-soft-foreground [--muted-foreground:var(--info-soft-muted-foreground)]",
  success: "bg-success-soft text-success-soft-foreground [--muted-foreground:var(--success-soft-muted-foreground)]",
  warning: "bg-warning-soft text-warning-soft-foreground [--muted-foreground:var(--warning-soft-muted-foreground)]",
  error: "bg-error-soft text-error-soft-foreground [--muted-foreground:var(--error-soft-muted-foreground)]",
};

/** Aviso na página: faixa à esquerda na cor da situação. status: info, success, warning ou error. */
export const noticeVariants = cva(
  "flex break-inside-avoid flex-wrap items-start gap-x-6 gap-y-3 border-l-4 px-4 py-3.5 text-sm",
  {
    variants: {
      status: {
        info: `border-l-info ${statusSoft.info}`,
        success: `border-l-success ${statusSoft.success}`,
        warning: `border-l-warning ${statusSoft.warning}`,
        error: `border-l-error ${statusSoft.error}`,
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
