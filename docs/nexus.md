# NEXUS — Immersive Experience / notas de implementação

## Decisões

- Migração da receita arquitetônica do protótipo NEXUS para BufferGeometry e materiais PBR do Three.js. Lotes agrupam geometrias com material e transformação comuns, reduzindo a necessidade de objetos independentes. A escultura existente e a função de formação foram reaproveitadas.
- Um runtime persistente atende aos cinco setores; o store original continua sendo a fonte do setor e da preferência de movimento. A câmera interpola em coordenadas polares, retomando da pose atual quando o destino muda. O mapa e o dock também funcionam como links para o índice estático sem JavaScript.
- Quatro perfis com limite de DPR e de pixels e alvo de taxa de desenho. Não há ajuste automático por FPS nesta entrega. O renderizador para quando a página fica oculta ou o movimento é reduzido, renderizando novamente em mudanças de estado e dimensões.
- Carregamento dinâmico do runtime após a montagem da interface. Se WebGL não estiver disponível ou houver perda de contexto, a interface mantém o conteúdo e utiliza imagens de contingência; não executa rasterização por CPU continuamente. A vista técnica e os controles dependentes de 3D ficam indisponíveis nesse caso.
- A interface bilíngue é React; o índice permanece HTML estático em Astro. O modo cinema pode ser encerrado pelo botão ou Escape. O diálogo usa `showModal` e devolve o foco ao acionador. A preferência do sistema de movimento reduzido prevalece sobre a escolha manual.

## Validação desta entrega

- TypeScript 5.9.3 do ZIP: `tsc -p tsconfig.core.json`, `tsc -p tests/tsconfig.json`, `tsc -p tsconfig.json` executados sem erros.
- Node 22.16.0 com strip-types: 19 testes aprovados (13 existentes + 6 novos). Os testes novos cobrem poses, transições, retargeting, orçamento de pixels, batches de geometria e UV/tangentes da escultura.
- Chromium: componente React isolado em harness local, cinco setores, diálogo, modo cinema e layout mobile sem overflow horizontal. O harness usou imagens embutidas, não é um build Astro. WebGL indisponível nesse ambiente; as capturas mostram o fallback.
- Build Astro integral não executado: o Astro instalado exige Node >=22.23.4 (o projeto exige Node 24), e os binários do ZIP são Windows. Validar `npm run verify` no ambiente original. Não há medição confiável de FPS em GPU, compressão de transferência, Lighthouse ou testes de perda de contexto real.

## Critérios para aceitar a integração

1. `npm run verify`: 19 testes e build sem erros.
2. Abrir `/pt/` e `/en/`, conferir `WebGL ativo`, percorrer todos os setores, interromper uma transição clicando em outro setor, testar voltar/avançar do navegador.
3. Testar vista técnica, repetição de formação, dispersão no Playground e qualidade gráfica. Reduzir movimento deve concluir as animações em andamento e impedir movimento contínuo. Com preferência de sistema ativa, o checkbox não permite reativar movimento.
4. Abrir o índice e o laboratório antigo. Testar modo cinema, Escape, Tab e mobile. Em navegador sem WebGL, o conteúdo e os links continuam acessíveis.

## Próximas melhorias (sem subdividir o cronograma)

Materiais e iluminação de maior qualidade, modelos autorais GLB, navegação com interação direta na cena, hologramas de dados reais, estudos de caso completos, laboratório digital twin, métricas de desempenho e acessibilidade. A qualidade gráfica atual ainda precisa ser avaliada no hardware real. Não há simulação industrial completa, fotorrealismo, bloom seletivo ou modelos Blender nesta entrega. O conteúdo de projetos adicionais não foi inventado.
