import { useState } from 'react'
import { Button, CodeSnippet, ContentSwitcher, Notice } from '@syntelnet/ui-react'
import { pretty } from '../../../docs/src/playground/lab.js'
import { TABS, css, modeName, text } from '../../../docs/src/playground/ui.js'
import { RoleField, type Field } from './RoleField'
import { usePlayground } from './usePlayground'

const plural = (count: number) => (count === 1 ? '1 erro nos dados' : `${count} erros nos dados`)

export function Editor() {
  const { lab, state } = usePlayground()
  const [tab, setTab] = useState('controls')
  const id = state.editing
  const slot = state.slots[id]
  const mode = modeName[lab.modeOf(id) as keyof typeof modeName]
  return (
    <aside className={css.aside} aria-label="Editor da identidade">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <ContentSwitcher value={id} label="Identidade em edição" size="sm" options={lab.structures} onValueChange={(editing) => lab.view({ editing })} />
        <Button size="sm" variant="ghost" disabled={!slot.changed} onClick={() => { lab.reset(id); setTab('controls') }}>Restaurar tudo</Button>
      </div>
      <ContentSwitcher value={tab} onValueChange={setTab} label="Formato" size="sm" options={TABS} />

      {slot.errors.length > 0 && (
        <Notice status="error" title={plural(slot.errors.length)}>
          <ul className="grid gap-1 text-xs">{slot.errors.slice(0, 6).map((item: string) => <li key={item} className="break-words">{item}</li>)}</ul>
          <p className="mt-1 text-xs">{text.invalid}</p>
        </Notice>
      )}

      {tab === 'controls' && (
        <>
          <p className={css.note}>{`Editando ${slot.label}: tema ${mode}${slot.density ? `, densidade ${slot.density}` : ''}.`}</p>
          <Controls id={id} />
        </>
      )}
      {tab === 'data' && <Data key={id} id={id} />}
      {tab === 'css' && (
        <>
          <p className={css.note}>O que <code>identityCss</code> gera para o projeto.</p>
          <CodeSnippet key={id} variant="multi" language="css" label="CSS da identidade" code={slot.css} />
        </>
      )}
      {tab === 'dtcg' && <Dtcg key={id} id={id} />}

      {slot.warnings.length > 0 && (
        <details className={css.details}>
          <summary className={css.summary}>Avisos <span className={css.count}>{slot.warnings.length}</span></summary>
          <ul className="grid list-disc gap-1 pb-4 pl-4 text-xs text-muted-foreground">{slot.warnings.map((item: string) => <li key={item}>{item}</li>)}</ul>
        </details>
      )}
    </aside>
  )
}

function Controls({ id }: { id: string }) {
  const { lab } = usePlayground()
  const palette: Field[] = lab.palette(id).map((tone) => ({ ...tone, text: tone.value, use: '', placeholder: '', sliders: [], setText: tone.set, setColor: tone.set }))
  return (
    <div>
      {palette.length > 0 && (
        <details className={css.details} open>
          <summary className={css.summary}>Paleta <span className={css.count}>{palette.filter((item) => item.changed).length || ''}</span></summary>
          <div className={css.fields}>
            <p className={css.note}>Mudar um tom muda todos os papéis que apontam para ele.</p>
            {palette.map((tone) => <RoleField key={`${id}-${tone.name}`} field={tone} />)}
          </div>
        </details>
      )}
      {lab.sections(id).map((section) => (
        <details key={section.label} className={css.details}>
          <summary className={css.summary}>{section.label} <span className={css.count}>{section.changed ? `${section.changed} mudou` : ''}</span></summary>
          <div className={css.fields}>
            {section.note && <p className={css.note}>{section.note}</p>}
            {(section.fields as Field[]).map((field) => <RoleField key={`${id}-${field.name}`} field={field} />)}
            {section.missing && (
              <div className="grid justify-items-start gap-2">
                <p className={css.note}>Esta identidade não declara o grupo: {section.missing.use} ficam sem cor. O grupo entra inteiro.</p>
                <Button size="sm" variant="outline" onClick={section.missing.declare}>Declarar com valores de exemplo</Button>
              </div>
            )}
          </div>
        </details>
      ))}
    </div>
  )
}

const Problem = ({ children }: { children: string }) => (children ? <p role="alert" className="whitespace-pre-line break-words text-xs text-error">{children}</p> : null)

function Data({ id }: { id: string }) {
  const { lab, state } = usePlayground()
  const [draft, setDraft] = useState(() => pretty(state.slots[id].source))
  const [problem, setProblem] = useState('')
  function write(value: string) {
    setDraft(value)
    try { lab.setSource(id, JSON.parse(value)); setProblem('') } catch (error) { setProblem(`O texto não é um JSON válido: ${(error as Error).message}`) }
  }
  return (
    <>
      <p className={css.note}>{text.data}</p>
      <textarea className={css.area} aria-label="Dados da identidade, em JSON" spellCheck={false} value={draft} onChange={(event) => write(event.target.value)} />
      <Problem>{problem}</Problem>
    </>
  )
}

function Dtcg({ id }: { id: string }) {
  const { lab } = usePlayground()
  const [file] = useState(() => lab.dtcg(id))
  const [draft, setDraft] = useState(file.text)
  const [lost, setLost] = useState<string[]>(file.lost)
  const [problem, setProblem] = useState('')
  function bring() {
    try { setLost(lab.importDtcg(id, draft)); setProblem('') } catch (error) { setProblem((error as Error).message) }
  }
  return (
    <>
      <p className={css.note}>{text.dtcg}</p>
      <textarea className={css.area} aria-label="Arquivos DTCG, em JSON" spellCheck={false} value={draft} onChange={(event) => setDraft(event.target.value)} />
      <Button size="sm" variant="outline" className="justify-self-start" onClick={bring}>Importar o texto</Button>
      {lost.length > 0 && <div className={css.note}><p>O que não coube do outro lado:</p><ul className="list-disc pl-4">{lost.map((item) => <li key={item} className="break-words">{item}</li>)}</ul></div>}
      <Problem>{problem}</Problem>
    </>
  )
}
