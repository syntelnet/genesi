import type { compose } from '../shared/compose.js'

export type Composed = ReturnType<typeof compose>
export type Chart = NonNullable<Composed['memo']['chart']>
