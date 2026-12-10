# Auditoria do NEXUS — The Art of Building

**7 de dezembro de 2026 · Portfólio 2.0 · rev. d917aed com alterações locais**

O NEXUS compila, gera as 11 páginas previstas pelo código atual e passa os 32 testes unitários. Astro estático, os núcleos TypeScript de geometria e simulação, o store e o carregamento sob demanda dos renderizadores formam uma base reaproveitável. O maior risco da reformulação está na fronteira entre composição artística e execução da cena, hoje concentradas no runtime principal. A cobertura atual também deixa em aberto o comportamento integrado no navegador, sobretudo navegação, fallback, acessibilidade e custo gráfico real.

## Escopo e evidência

Auditoria da árvore local ativa, incluindo arquivos modificados e não rastreados. Foram inspecionados código, configuração, documentação, Git e HTML gerado. As verificações usaram as dependências instaladas, em Windows, com Node 24.15.0 e npm 11.12.1. Não houve instalação, consulta a serviços externos, execução em navegador, medição em dispositivos ou auditoria de advisories. As observações de runtime são de leitura de código. O build regenerou artefatos ignorados pelo Git.

| Verificação | Resultado observado |
| --- | --- |
| `npm run verify` (via `npm.cmd`) | Código de saída 0. Tipagem do core e dos testes aprovada, 32 testes aprovados e 11 páginas construídas. |
| `astro check`, dentro de `verify` | 49 arquivos, 0 erros, 0 warnings e 2 hints TS6133 em `architecture.ts`, pelas constantes `blue` e `green` sem uso. |
| Build de produção | Vite emitiu aviso de chunk minificado acima de 500 kB. Build realizado com a base padrão `/`. |
| `npm run analyze` | Código de saída 0. Tamanhos locais e estimativas de compressão registrados abaixo. |
| Verificação dos HTMLs gerados | 11 arquivos HTML lidos. Os destinos locais inspecionados em `href` e `src` existiam no build. Foram encontrados fragmentos dos setores e estações sem alvo estático, tratados no cliente. Links externos ficaram fora da verificação. |
| `npm ls --depth=0` e `git diff --check` | Dependências diretas instaladas sem problemas reportados. Diff rastreado sem erros de whitespace. Git sinalizou conversão futura de LF para CRLF em sete fontes já modificadas. |

## Estrutura, configuração e publicação

| Área | Responsabilidade atual |
| --- | --- |
| `src/pages`, `layouts`, `sections`, `components/navigation` | Rotas Astro, layout comum, HTML editorial e índice profissional. |
| `src/experience/core`, `geometry`, `src/i18n` | IDs de capítulos, estado, transições e poses, formação, modelos matemáticos e conteúdo editorial PT/EN. `tsconfig.core.json` valida esse conjunto sem DOM. |
| `src/experience/nexus` | Ilha React principal, conteúdo dos setores, cena procedural, runtime Three.js e componentes OPTIC. |
| `src/experience/rendering/three`, `components/SculptureCanvas.tsx`, `ExperienceShell.tsx` | Renderização e controles da experiência editorial e do laboratório original. O NEXUS compartilha a geração da escultura. |
| `src/experience/engineering` | Estação de engenharia com simulação, configurador, mapa de sistemas e acervo. |
| `src/styles`, `public` | CSS global, editorial, OPTIC, engenharia e ativos estáticos, incluindo cinco pôsteres WebP da cena. |
| `scripts`, `tests`, `.github/workflows`, `docs` | Análise de build, servidor estático auxiliar, testes, CI e decisões/notas de entrega. |
| `index.html`, `Css/`, `Images/`, `Certificados/` na raiz | Legado do portfólio anterior. O build Astro atual tem sua entrada em `src/pages/index.astro` e seus arquivos públicos em `public/`. |

O build local usa Astro 7.4.14, integração React 7.1.9, React e React DOM 19.3.1, Three.js 0.180.0, TypeScript 5.9.3 e fontes Manrope e Newsreader 5.3.0. O lockfile fixa o grafo e `.nvmrc` indica Node 24, alinhado com `engines`. Há configuração TypeScript estrita para aplicação, core e testes. O CI versionado usa Ubuntu, `npm ci` e `npm run verify` em pull requests e pushes nas duas branches configuradas. O workflow inspecionado só verifica. O ambiente publicado, uma instalação limpa e o build em subdiretório ficaram fora desta execução.

Astro gera saída estática, com barras finais e suporte a `DEPLOY_BASE`. A raiz encaminha para PT por meta refresh e oferece links PT/EN. As páginas PT/EN têm campo `lang`, título, descrição e link para pular ao conteúdo. O layout comum não gera canonical ou hreflang, embora a proposta arquitetural os mencione. Não há backend, autenticação ou banco nas rotas inspecionadas. As preferências gráficas são locais. O suporte a base de publicação e a estratégia bilíngue são reaproveitáveis e devem entrar na verificação de lançamento.

| Rota relativa à base | Função |
| --- | --- |
| `/{pt,en}/` | NEXUS com cinco setores. |
| `/{pt,en}/index/` | Índice profissional estático com cinco âncoras reais e zero ilhas React no HTML gerado. |
| `/{pt,en}/editorial/` | Editorial anterior, com duas ilhas e escultura carregada por visibilidade. |
| `/{pt,en}/engineering/` | Estações `#process`, `#parametric`, `#systems` e `#archive` em uma ilha React. |
| `/lab/optic/` e `/lab/render-test/` | Galeria dos controles OPTIC e laboratório isolado da renderização original. |

## Renderização, navegação e interface

**Motor 3D.** `nexus/runtime.ts` instancia um canvas WebGL persistente por montagem. Combina geometria procedural batelada de `architecture.ts`, formas de `architectural-forms.ts`, escultura modular compartilhada e efeitos de `atmosphere.ts`. Usa materiais PBR, ambiente PMREM, tone mapping ACES, vegetação instanciada, holograma em shader e sombra direcional nos perfis High e Cinematic. Os modelos e efeitos podem evoluir separadamente da matemática de composição da câmera, do controle de resolução e do ciclo de vida do canvas.

**Ciclo de vida.** Há descarte explícito de geometrias, materiais, ambiente, sombras, renderer, listeners, observer e RAF. Na perda de contexto ou falha de renderização o NEXUS muda para pôster e desativa controles gráficos. A recuperação automática na mesma montagem não está implementada. A construção aloca recursos antes de devolver `dispose()`; uma exceção após alocação parcial pode deixar recursos sem descarte explícito. Isolar aquisição e limpeza e testar falhas em etapas reduz o risco de trocar shaders, materiais ou composição.

**Navegação e animação.** O store por instância fornece snapshots discretos a `useSyncExternalStore`. Dock, mapa e cópia usam o mesmo capítulo, enquanto câmera, formação e efeitos avançam fora do React. A seleção usa `pushState`; hash e histórico reidratam o setor. A câmera interpola do estado atual em mudanças rápidas, e a redução de movimento resolve transições diretamente. A preferência combina sistema operacional e ajuste local. Há vista explodida, replay, vista técnica, anotação projetada e inspeção do núcleo por raycasting com diálogo equivalente no DOM.

**Pontos de acoplamento.** `runtime.ts` agrega inicialização, luz, composição, câmera, picking, telemetria e descarte. Ângulos aparecem separadamente em `core/spatial.ts` e `nexus/architecture.ts`; regras por setor se repetem entre runtime e interface. A seleção direta e a restauração do setor pelo histórico também executam efeitos diferentes: só a seleção direta limpa cinema e inspeção. A evolução pode preservar o identificador do setor, a interpolação e o contrato de atualização e mover parâmetros de câmera, iluminação, âncoras e composição para definições explícitas por setor. Convém testar histórico e mudanças rápidas antes da extração.

**OPTIC.** `OpticControls.tsx` oferece controles com semântica HTML, e `ui/` separa dock, mapa, painel, anotação e galeria. Preservar contratos de link, botão, switch, diálogo e instrumentação é uma escolha de baixo risco. A superfície visual pode ser substituída quando a direção artística for definida. A base atual mistura tokens, layout da cena e CSS específico de rota. A engenharia importa `nexus.css` e reutiliza classes de página da experiência imersiva. `BaseLayout` importa CSS editorial e as duas famílias tipográficas globalmente. Separar primitivas OPTIC de estilos de rota diminui o alcance das mudanças. Arquivos densos como `architecture.ts`, `runtime.ts` e os componentes de engenharia também dificultam revisão de alterações localizadas.

## Aplicações e conteúdo

| Sistema | O que preservar | Limitação ou ponto a validar |
| --- | --- | --- |
| Simulação industrial | `core/process.ts`, modelo determinístico de tanque, controle manual/automático, alarmes, falhas e intertravamentos. UI com comandos, estado e tendências. | Demonstração educacional. Timer e controles locais dependem da montagem e reiniciam ao trocar de estação. Confirmar conservação e intertravamentos também pela interface. |
| Configurador paramétrico | `core/parametric.ts`, malha indexada, medidas e exportação OBJ em mm. Projeção CPU e WebGL opcional, carregado por ação e renderizado por invalidação. | Alterar parâmetros recalcula malha e projeção. O caminho WebGL recalcula normais ao trocar a malha. Medir arraste de sliders e validar exportação em navegador antes de mudar a visualização. |
| Mapa de sistemas e acervo | Cópia PT/EN, navegação para demonstrações e acesso pelos setores e índice. | O mapa é conceitual. O acervo apresenta o portfólio e as duas demonstrações. Conteúdo está distribuído por módulos TS e JSX; o plano de coleções com schemas e rotas próprias de projetos ainda não aparece no código. |
| Editorial e laboratórios | Entradas isoladas para comparar regressões da escultura e experimentar componentes. | O editorial, o NEXUS e o configurador têm adaptadores e políticas diferentes para carregar e encerrar WebGL. Compartilhar contratos de ciclo de vida apenas onde o comportamento coincidir. |

## Desempenho

O analisador mede arquivos gerados e comprime cópias em memória. Os tamanhos abaixo são em KiB. O total de 1.429,72 KiB brutos abrange JS, CSS, WebP e WOFF2 do build inteiro. Transferência por rota, cache e compressão do servidor exigem observação de rede.

| Artefato | Bruto | gzip | Brotli |
| --- | ---: | ---: | ---: |
| Three.js (`three.module`) | 492,29 | 121,51 | 99,03 |
| Cliente de hidratação (`client`) | 207,38 | 64,17 | 55,41 |
| Ilha NEXUS | 10,77 | 4,03 | 3,55 |
| Runtime NEXUS | 19,93 | 8,20 | 7,30 |
| Ilha de engenharia | 28,08 | 9,94 | 8,76 |
| Pôster inicial WebP | 96,96 | 97,02 | 96,97 |

O runtime imersivo entra via import dinâmico disparado depois da hidratação. O import adia o trabalho inicial, mas inicia o 3D automaticamente. O limite de DPR e pixels por perfil, a pausa em aba oculta, o batching, o instancing e a ausência de pós-processamento de tela inteira limitam parte do custo. Com animação ativa o RAF continua mesmo com câmera estabilizada. Eco limita a frequência de desenho, mas ainda executa atualizações no RAF. Custos a perfilar incluem criação inicial de malhas e PMREM, sombras em perfis altos, materiais transparentes em camadas, renderização ambiente contínua e recomputação do configurador. O painel mostra contadores do renderer e FPS amostrado, inclusive via estado React quando recolhido. Esses contadores não medem tempo de GPU nem Core Web Vitals. Registrar uma linha de base por rota, viewport e perfil antes de alterar a cena permite atribuir regressões.

## Testes, acessibilidade e responsividade

Os nove arquivos unitários cobrem formação, geometria e perfis da escultura, arquitetura batelada, amortecimento e descarte de efeitos, interpolação de câmera, limites gráficos, projeção da anotação, snapshots do store, dinâmica e falhas do processo, topologia, medidas e OBJ. O CI pode verificar essas invariantes e a compilação. A cobertura atual deixa sem automação a hidratação, integração entre rotas, histórico, navegação por teclado, restauração de foco, perda de contexto real, download e renderização visual.

Há link de salto, landmarks, foco visível, rótulos, `aria-current`, diálogo nativo com tentativa de devolver foco ao acionador e alternativa HTML para inspeção pelo canvas. O índice estático entrega os cinco capítulos sem JavaScript. No HTML da estação de engenharia, o processo é a vista inicial e os outros links são fragmentos interpretados após hidratação. O HTML do NEXUS também não cria alvos nativos para os seus fragmentos. Isso limita links profundos sem scripts e deixa visibilidade e foco após troca de estação dependentes do cliente. Priorizar uma rota ou âncora estática para informação profissional essencial e testar a ordem de foco ao substituir conteúdo.

O CSS adapta composição, painel e dock, oculta mapa e anotação em telas compactas e reduz transparência nesses layouts. Em telas estreitas o dock passa acima do canvas e o painel vai para o fluxo da página. Como a ordem visual muda via CSS, conferir a sequência de Tab em relação às posições na tela. Contraste sobre fundos dinâmicos, zoom, texto longo PT/EN, toque, leitores de tela e navegadores com WebGL bloqueado permanecem sem validação nesta auditoria. Testar também Escape no cinema e diálogo, foco na troca de estação e limites de layout ao redor de 390 e 850 px.

## Documentação e Git

- `README.md` documenta execução e rotas iniciais do NEXUS, mas omite engenharia e galeria OPTIC. `docs/nexus.md` descreve decisões e critérios da primeira integração.
- `docs/architecture.md` é uma proposta. As previsões de coleções Markdown/MDX, rotas de estudos de caso e parte dos mecanismos de navegação e validação devem ser distinguidas da implementação. `docs/adr/0001-foundation.md` ainda marca build pendente, superado pelo resultado local atual.
- `docs/optic.md`, `docs/spatial-cinematic.md` e `docs/engineering.md` detalham entregas incrementais. Os números históricos de 22 e 26 testes e os bloqueios de build em Node 22 correspondem ao ambiente de preparação. A validação atual confirmou o build em Node 24 e 32 testes, mantendo a validação WebGL real em aberto.
- Branch ativa `feat/portfolio-v2` em `d917aed`, com distância 0/0 da referência local `origin/feat/portfolio-v2`. `main` local em `87bbc11`. O remoto não foi consultado. Antes do relatório havia 7 arquivos rastreados modificados, 28 arquivos não rastreados e nenhum item no índice. Entre os não rastreados estão módulos de cinemática, OPTIC e engenharia, suas rotas, documentação e testes. O resultado de `verify` caracteriza a cópia local e inclui esses arquivos.

## Prioridades para a reformulação

1. **Registrar o comportamento atual.** Cobrir PT/EN, setores e estações, links profundos, histórico, modo reduzido, teclado, diálogo, fallback e OBJ em navegador. Medir carga por rota, custo de inicialização e estabilidade de frames em hardware representativo. Confirmar a base de publicação.
2. **Preservar os contratos e reduzir o acoplamento visual.** Manter as rotas públicas, IDs de capítulos, store, APIs matemáticas, índice e recursos dos laboratórios. Consolidar dados espaciais por setor, tornar o descarte seguro durante falhas parciais e isolar estilos compartilhados dos estilos da cena.
3. **Corrigir lacunas de acesso e publicação.** Oferecer acesso estático à informação essencial das estações, validar foco e contraste e definir metadados bilíngues. Atualizar README e ADRs quando as decisões forem aprovadas e distinguir critérios futuros de verificações já executadas.

A prioridade acima é uma recomendação técnica. A escolha de materiais, iluminação, tipografia e composição depende da direção artística que será fornecida separadamente.
