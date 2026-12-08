// Public resource contract for the built-in character visual provider (ADR D1.4).
// Paths are repository-relative; URL construction does not activate or load the provider.
export const defaultCharacterResources=Object.freeze({
 model:'apps/web/assets/characters/kinemiq-locomotion.glb',
 composition:'apps/gamebras-s147/personagem-j2.json'
});
export function defaultCharacterVisualURL(root=new URL('../../../',import.meta.url)){
 const url=new URL(defaultCharacterResources.model,root);
 url.searchParams.set('characterComposition',new URL(defaultCharacterResources.composition,root).href);
 return url;
}
