import { cva } from "class-variance-authority";

export const avatarVariants = cva(
  "inline-flex items-center justify-center font-normal text-foreground select-none shrink-0 bg-secondary overflow-hidden",
  {
    variants: {
      size: {
        xs: "h-8 w-8 text-xs",
        sm: "h-10 w-10 text-xs",
        md: "h-16 w-16 text-2xl",
        lg: "h-32 w-32 text-5xl",
      },
      shape: {
        circle: "rounded-full",
        square: "rounded-none",
      },
    },
  },
);
