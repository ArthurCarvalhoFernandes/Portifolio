# The Art of Building — v0.2.0 Foundation

Portfólio de Arthur Carvalho. Base estática bilíngue e núcleo generativo migrado da PoC v0.1. O objetivo desta entrega é estabelecer a estrutura, não finalizar The Origin.

## Executar localmente (Windows / VS Code)

1. Instale Node.js 24 LTS e Git. Extraia o ZIP e abra **the-art-of-building-foundation** no VS Code.
2. No terminal PowerShell, execute:

```powershell
node -v
npm -v
npm install
npm run check:core
npm test
npm run check
npm run dev
```

Abra o endereço fornecido pelo Astro (normalmente http://localhost:4321/pt/). Ctrl+C encerra o servidor. Para gerar a versão estática: `npm run build`. Para visualizar: `npm run preview`. O índice está em `/pt/index/`; inglês em `/en/`.

**Primeira instalação:** não há package-lock.json, porque o registro npm não estava acessível durante a criação. Após `npm install` e `npm run verify` aprovados, versionar o lockfile. A CI exige `npm ci` e só deve ser ativada após esse commit. Dependências ainda não validadas em conjunto; não usar `--force` ou `--legacy-peer-deps` para ignorar conflitos. Astro 7.4.14 foi escolhido como baseline, não garantia de compatibilidade. Node 24 é alvo; o núcleo foi validado com Node 22.16 e TypeScript 5.8.3 disponíveis no ambiente.

## Escopo desta versão

- Astro estático, TypeScript strict e integração React; rotas PT/EN e índice profissional independente de JS.
- Cinco seções semânticas com navegação por âncoras. Ilha React acompanha a seção visível e preferência de movimento. Conteúdo provisório identificado como tal.
- CSS nativo, tokens cromáticos e de duração. Tipografia de sistema, símbolo provisório. Hero usa concept art aprovada (imagem estática temporária), não uma escultura renderizada em tempo real.
- Matemática da PoC portada para TS, sem dependências gráficas; store independente, transição reversível. Testes Node. Three.js declarado para V0.3, ainda não integrado à interface. Não há shader, câmera 3D, acervo funcional, estudos de caso ou laboratório definitivo nesta entrega.
- Workflow de CI preparado; deploy não ativado. Para simular base do GitHub Pages no PowerShell: `$env:DEPLOY_BASE='/Portifolio'; npm run build` (remova com `Remove-Item Env:DEPLOY_BASE`).

## Git

Nenhuma alteração foi realizada no repositório remoto. Preserve o histórico: em uma cópia limpa do repo original, crie a branch `feat/portfolio-v2`, copie o conteúdo deste projeto para a raiz (não o diretório externo nem node_modules), revise as alterações, gere o lockfile e valide antes do commit. Arquivos legados não devem ser apagados sem revisão. Não faça merge em main antes da publicação aprovada.

## Próxima entrega — V0.3 The Origin

Integrar Three.js, implementar renderizador com dispose, câmera, iluminação PBR, canvas persistente e qualidade adaptativa. Substituir a imagem temporária pela geometria procedural real, mantendo fallback acessível. Validar visualmente antes de ampliar os capítulos. Consultar `docs/architecture.md` e `docs/adr/0001-foundation.md`.
