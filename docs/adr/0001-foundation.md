# ADR 0001 — Foundation

Status: implementação inicial, build Astro pendente.

Astro estático, React para a ilha de estado, TypeScript estrito, CSS nativo. Three.js declarado para a próxima entrega; ainda não importado pelo runtime. Usar HTML semântico e âncoras nativas. A imagem da escultura é concept art aprovada, não render de código. Não adicionar GSAP, Vitest, Zod, Playwright ou CMS antes de um uso concreto; testes iniciais usam node:test. O núcleo matemático da PoC foi migrado sem alterar a geometria.

A instalação não foi possível no ambiente de autoria (DNS do npm). O lockfile deve ser gerado e commitado após verificar a resolução e a compilação local. Não publicar antes da validação. O símbolo de infinito é provisório. As fontes usam Arial e Georgia até a escolha/licenciamento das fontes finais.
