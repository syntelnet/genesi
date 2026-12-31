import type { ReactNode } from 'react'
import './app.css'

export default function Layout({ children }: { children: ReactNode }) {
  return <html lang="pt-BR" data-genesi-scope="neutral" data-genesi-mode="light"><body>{children}</body></html>
}
