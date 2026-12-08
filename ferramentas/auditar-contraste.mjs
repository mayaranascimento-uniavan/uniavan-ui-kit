// Calcula o contraste WCAG 2.x de cada par aprovado. Uso: node auditar-contraste.mjs
const pares = [
  // [versão, uso, texto, fundo]
  ['Núcleo', 'Corpo', '#1f2933', '#ffffff'],
  ['Núcleo', 'Texto secundário', '#4b5563', '#ffffff'],
  ['Núcleo', 'Texto secundário em card', '#4b5563', '#f5f7f6'],
  ['Núcleo', 'Secundário em barra e tabela', '#374151', '#f4f6f5'],
  ['Núcleo', 'Aviso de atenção', '#78350f', '#fef3c7'],
  ['Núcleo', 'Título de marca', '#004d25', '#ffffff'],
  ['Núcleo', 'Link', '#005c29', '#ffffff'],
  ['Núcleo', 'Botão (texto branco)', '#ffffff', '#005c29'],
  ['Núcleo', 'Texto no cabeçalho/rodapé', '#ffffff', '#00331a'],
  ['Núcleo', 'Texto suave no rodapé', '#d8f5c8', '#00331a'],
  ['Conteúdo', 'Corpo', '#333333', '#f3f3f3'],
  ['Conteúdo', 'Texto secundário', '#454545', '#f3f3f3'],
  ['Conteúdo', 'Título e link', '#39027c', '#f3f3f3'],
  ['Conteúdo', 'Título em card', '#39027c', '#ffffff'],
  ['Conteúdo', 'Botão (texto branco)', '#ffffff', '#1d5c1b'],
  ['Conteúdo', 'Texto no hero/cabeçalho', '#ffffff', '#1a0033'],
  ['Conteúdo', 'Destaque dourado no escuro', '#f6e184', '#1a0033'],
  ['Conteúdo', 'Texto suave no rodapé', '#e4d9ff', '#1a0033']
];
const lum = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255)
  .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
  .reduce((s, c, i) => s + c * [0.2126, 0.7152, 0.0722][i], 0);
let falhas = 0;
console.log('| Versão | Uso | Texto | Fundo | Contraste | Nível |\n| --- | --- | --- | --- | --- | --- |');
for (const [v, uso, t, f] of pares) {
  const [a, b] = [lum(t), lum(f)].sort((x, y) => y - x);
  const r = (a + 0.05) / (b + 0.05);
  if (r < 7) falhas++;
  console.log(`| ${v} | ${uso} | \`${t}\` | \`${f}\` | ${r.toFixed(2)}:1 | ${r >= 7 ? 'AAA' : r >= 4.5 ? 'AA' : 'REPROVA'} |`);
}
process.exitCode = falhas ? 1 : 0;
