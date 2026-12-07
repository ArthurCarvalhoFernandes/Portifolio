# NEXUS — The Art of Building

Arthur Carvalho · Portfolio 2.0 · Immersive Experience

Experiência espacial baseada em Astro, React, TypeScript e Three.js. O NEXUS substitui a página inicial editorial, sem remover a infraestrutura original. Esta entrega implementa a experiência navegável; o conteúdo profissional e o acabamento artístico continuam em desenvolvimento.

## Executar

Requer Node.js 24 (versão indicada em `.nvmrc`). No terminal da pasta do projeto:

```powershell
npm ci
npm run verify
npm run dev
```

Use o endereço exibido pelo Astro (normalmente `http://localhost:4321/pt/`). Não é necessário instalar novas dependências além das que já estão declaradas. Para analisar uma compilação: `npm run analyze`. Para testar a versão estática: `npm run preview` após o build.

## Rotas

- `/pt/`, `/en/`: NEXUS, com cinco setores e navegação por fragmento (`#archive`, etc.).
- `/pt/index/`, `/en/index/`: índice profissional em HTML estático, acessível sem WebGL ou JS.
- `/pt/editorial/`, `/en/editorial/`: experiência editorial anterior, preservada.
- `/lab/render-test/`: laboratório original do Three.js.

## Arquitetura

- `src/experience/nexus/`: experiência React, arquitetura procedural batelada, runtime Three.js e conteúdo PT/EN.
- `src/experience/core/spatial.ts`: poses, interpolação orbital e orçamento de pixels, independente de DOM.
- `src/experience/core/`: store, timeline, formação e testes originais.
- `src/experience/rendering/three/`: escultura paramétrica, materiais e laboratório original.
- `public/images/nexus-*.webp`: cinco imagens estáticas de contingência, geradas a partir do protótipo aprovado, sem sobreposição da interface.
- `docs/nexus.md`: decisões, limites e verificação.

## Atualizar a cópia existente

Faça uma cópia de segurança do diretório local. Extraia o ZIP de atualização na raiz de `Portifolio-V2`, substituindo arquivos de mesmo nome. Preserve `.git` e os arquivos originais não presentes no pacote. Não copie `node_modules`, `dist` nem `.astro` de outro sistema. Não faça merge na branch principal antes da aprovação.

O package-lock original permanece válido: a alteração em `package.json` adiciona somente o comando `analyze`. Nenhuma dependência nova foi acrescentada.
