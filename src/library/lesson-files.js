// One curriculum index. Four groups have an additional independently authored activity.
// Keep the primary reader, illustrations, lesson rigs and quiz tied to their own rows.
export const extensionGroups=['math','chem','geoPlus','english']
export const hasPractice=key=>extensionGroups.includes(key)
export const primaryFile=key=>`subjects/${hasPractice(key)?'core/':''}${key}.js`
