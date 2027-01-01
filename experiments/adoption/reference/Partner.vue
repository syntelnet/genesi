<script setup>
import { ref } from 'vue'
import { Button } from '@syntelnet/ui-vue/button'
import { FieldGroup } from '@syntelnet/ui-vue/field-group'
import { RadioGroup, RadioGroupItem } from '@syntelnet/ui-vue/radio-group'
import { GenesiScope } from '@syntelnet/ui-vue/experimental'
import { recipes } from '@syntelnet/recipes/experimental'

// Soma à receita do botão e troca a da opção. O resto da página fica com a padrão
const partner = {
  name: 'parceiro',
  recipes: {
    button: { root: (variants) => `${recipes.button.root(variants)} rounded-full px-6` },
    radioGroup: { root: () => 'grid gap-2', item: () => 'flex cursor-pointer gap-3 border border-border p-4 data-[state=checked]:border-primary' },
  },
}
const role = ref('read')
</script>

<template>
  <section aria-labelledby="parceiro" class="mt-8 grid max-w-md gap-4">
    <h2 id="parceiro" class="text-xl">Como fica no parceiro</h2>
    <GenesiScope :identity="partner" class="grid justify-items-start gap-4">
      <FieldGroup legend="Papel" v-slot="{ field }">
        <RadioGroup v-bind="field" v-model="role">
          <RadioGroupItem value="read" label="Leitura" description="Vê os projetos, sem alterar" />
          <RadioGroupItem value="edit" label="Edição" description="Altera os projetos" />
          <RadioGroupItem value="admin" label="Administração" description="Também convida e remove pessoas" />
        </RadioGroup>
      </FieldGroup>
      <Button>Aceitar convite</Button>
    </GenesiScope>
  </section>
</template>
