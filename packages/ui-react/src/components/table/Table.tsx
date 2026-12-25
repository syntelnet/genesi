import type { HTMLAttributes, ReactNode, TdHTMLAttributes, ThHTMLAttributes } from 'react'
import { cn } from '../../lib/utils'

export function Table({ className, ...rest }: HTMLAttributes<HTMLTableElement>) {
  return (
    <div className="relative w-full overflow-auto print:overflow-visible">
      <table className={cn('w-full caption-bottom text-sm', className)} {...rest} />
    </div>
  )
}
export const TableHeader = ({ className, ...rest }: HTMLAttributes<HTMLTableSectionElement>) => <thead className={cn('bg-layer-accent [&_tr]:border-b', className)} {...rest} />
export const TableBody = ({ className, ...rest }: HTMLAttributes<HTMLTableSectionElement>) => <tbody className={cn('[&_tr:last-child]:border-0', className)} {...rest} />
export const TableFooter = ({ className, ...rest }: HTMLAttributes<HTMLTableSectionElement>) => <tfoot className={cn('border-t bg-muted/50 font-medium [&>tr]:last:border-b-0', className)} {...rest} />
export const TableRow = ({ className, ...rest }: HTMLAttributes<HTMLTableRowElement>) => <tr className={cn('border-b transition-colors duration-100 hover:bg-layer data-[state=selected]:bg-muted', className)} {...rest} />
export const TableHead = ({ className, ...rest }: ThHTMLAttributes<HTMLTableCellElement>) => <th className={cn('h-12 px-4 text-left align-middle font-semibold text-foreground [&:has([role=checkbox])]:pr-0', className)} {...rest} />
export const TableCell = ({ className, ...rest }: TdHTMLAttributes<HTMLTableCellElement>) => <td className={cn('p-4 align-middle [&:has([role=checkbox])]:pr-0', className)} {...rest} />
export const TableCaption = ({ className, ...rest }: HTMLAttributes<HTMLTableCaptionElement>) => <caption className={cn('mt-4 text-sm text-muted-foreground', className)} {...rest} />

/** Linha de lista vazia, na largura de todas as colunas */
export function TableEmpty({ colSpan = 1, className, children }: { colSpan?: number; className?: string; children?: ReactNode }) {
  return (
    <TableRow>
      <TableCell colSpan={colSpan} className={cn('p-4 whitespace-nowrap align-middle text-sm text-foreground', className)}>
        <div className="flex items-center justify-center py-10">{children}</div>
      </TableCell>
    </TableRow>
  )
}
