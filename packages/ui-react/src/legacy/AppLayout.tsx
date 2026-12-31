'use client'
import { SyntelCredit } from '../components/syntel-credit'
import { AppLayout as Shell, type AppLayoutProps } from '../shell/AppLayout'
import { KeepSpace } from '../shell/content'

/**
 * Casca do app: cabeçalho preso ao alto, menu lateral (no celular, no botão de menu), conteúdo e rodapé fixo.
 *
 *   <AppLayout title="Projetos" menu={menu} breadcrumbs={[{ label: 'Início', href: '/' }]}
 *     logo={(collapsed) => <MeuLogo symbol={collapsed} />} account={<AccountMenu user={user} onLogout={sair} />}
 *     footer="Acme Co.">
 *     …conteúdo…
 *   </AppLayout>
 *
 * breadcrumbs: o caminho até a tela, sem ela. Sem ele, aparece só "Início" (homeHref); na própria tela inicial,
 * passe []. flush: lista de ponta a ponta, da altura da janela no computador (InfiniteTable, SortableList); sem
 * ele, o conteúdo fica sobre o fundo bg-page, com margem, e os painéis em branco por cima. hero: abertura de ponta
 * a ponta antes do conteúdo com margem. credit: o nome do projeto, para o crédito da Syntel no rodapé; brand põe
 * outra assinatura no lugar dele. O título da aba (document.title) fica com o projeto.
 *
 * Rota de transição: é a casca neutra (shell/AppLayout.tsx) mais o crédito e o lugar guardado do logotipo e do rodapé.
 */
export function AppLayout({ credit = '', brand, ...props }: AppLayoutProps & {
  /** Nome do projeto no crédito da Syntel, à direita do rodapé; vazio, sem crédito */
  credit?: string
}) {
  return (
    <KeepSpace.Provider value>
      <Shell {...props} brand={brand || (credit && <SyntelCredit source={credit} campaign="rodape" />)} />
    </KeepSpace.Provider>
  )
}
