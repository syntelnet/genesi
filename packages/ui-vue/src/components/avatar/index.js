export { default as Avatar } from "./Avatar.vue";
export { default as AvatarFallback } from "./AvatarFallback.vue";
export { default as AvatarImage } from "./AvatarImage.vue";

// Iniciais do nome para a foto que falta: "Ana Maria Souza" → "AS"
export const initials = (name) => {
  const words = (name || '').trim().split(/\s+/).filter((word) => !/^(d[aeo]s?|e)$/i.test(word))
  return ((words[0]?.[0] ?? '') + (words.length > 1 ? words.at(-1)[0] : '')).toUpperCase()
}

export { avatarVariant } from "@syntelnet/recipes";
