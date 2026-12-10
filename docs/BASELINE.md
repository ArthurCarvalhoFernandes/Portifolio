# Linha de base técnica do NEXUS

**Data:** 10 de dezembro de 2026  
**Checkpoint:** `e03d2bb15be6162fdeda38141305bf35ba58be39`  
**Ambiente:** `redesign/nexus` em `C:\Users\Arthur\Desktop\Portifolio-V2-Redesign`

As verificações de navegador usaram o build de produção servido pelo Astro Preview em loopback, com base `/`. O ambiente foi Windows (build 26200), Node 24.15.0, Intel Core 7 240H e Chrome 160.0.8195.19 em modo headless, com perfil temporário. Foram feitas passagens com SwiftShader e com a GPU Intel integrada via ANGLE/D3D11.

## Resultados medidos em build e navegador

### Instalação, testes e artefatos

- `npm.cmd ci --no-audit --no-fund` concluiu a instalação limpa do worktree com o lockfile do checkpoint. `package.json` e `package-lock.json` foram conferidos no Git.
- `npm.cmd run verify` passou na pasta original e no worktree. A tipagem do core e dos testes passou, **32 de 32 testes unitários** passaram e **11 páginas** foram geradas.
- `astro check` inspecionou 49 arquivos, com zero erros, zero warnings e dois hints TS6133 em `architecture.ts` (`blue` e `green` sem uso). O build manteve o aviso do Vite sobre chunk minificado acima de 500 kB.
- O diretório `dist/` do worktree contém **51 arquivos** e **1.574.211 bytes** (1.537,32 KiB), incluindo 11 HTMLs. Os dois builds produziram os mesmos assets JS, CSS, WOFF2 e WebP por SHA-256. Sete HTMLs diferiram nos IDs gerados das ilhas Astro, e `favicon.svg` diferiu na terminação de linha. Ao normalizar esses campos na comparação, os oito arquivos ficaram equivalentes.

`npm.cmd run analyze` mede JS, CSS, WebP e WOFF2. Gzip e Brotli são estimativas de compressão em memória por arquivo. A transferência observada por rota está registrada mais abaixo.

| Artefato | Bruto (KiB) | Gzip (KiB) | Brotli (KiB) |
| --- | ---: | ---: | ---: |
| Total dos tipos medidos | 1.429,72 | 812,34 | 773,72 |
| Three.js | 492,29 | 121,51 | 99,03 |
| Cliente de hidratação | 207,38 | 64,17 | 55,41 |
| Pôster inicial do NEXUS | 96,96 | 97,02 | 96,97 |
| Ilha de engenharia | 28,08 | 9,94 | 8,76 |
| Runtime do NEXUS | 19,93 | 8,20 | 7,30 |
| CSS do NEXUS | 19,15 | 5,13 | 4,48 |
| Ilha do NEXUS | 10,77 | 4,03 | 3,55 |

### Rotas, interação e acessibilidade

| Verificação | Comportamento observado |
| --- | --- |
| Rotas e recursos | HTTP 200 nas 11 rotas, incluindo os dois laboratórios, e nos 22 destinos locais distintos extraídos do HTML servido. O navegador abriu as páginas com título principal e `lang` e seguiu o redirecionamento de `/` para `/pt/`. Em uma passagem, a requisição automática do Chrome a `/favicon.ico` retornou 404. O `favicon.svg` está no build. Nenhuma exceção JavaScript não tratada foi capturada nos cenários executados. |
| Base em subdiretório | Um build separado com `DEPLOY_BASE=/nexus-baseline/` gerou 11 páginas em pasta temporária. A inspeção do HTML encontrou 19 destinos locais distintos com o prefixo e arquivos correspondentes, além do redirecionamento para `/nexus-baseline/pt/`. |
| NEXUS | O link direto `/pt/#structure` selecionou o setor correto. O dock percorreu Origin, Structure, Archive, Playground e Author. Voltar e avançar restaurou Playground e Author. O seletor de idioma abriu `/en/#author`. |
| Engenharia PT/EN | O link direto `#parametric` e a troca entre `#process`, `#parametric`, `#systems` e `#archive` renderizaram o conteúdo correspondente nos dois idiomas. |
| Responsividade | NEXUS PT e configurador EN foram inspecionados em larguras de 360, 390, 391, 850, 851 e 1366 px, sem overflow horizontal no documento nas amostras. A 850 px, o mapa cedeu espaço, o dock ficou acima do canvas e a grade da engenharia passou de duas para uma coluna. Um toque emulado a 390 × 844 px selecionou Author. |
| Teclado e movimento | Tab levou ao link de salto com contorno visível e Enter acionou `#main`. Enter abriu o diálogo pelo botão de detalhes, Escape fechou e devolveu o foco. Escape também saiu do modo cinema. A preferência de movimento reduzido do sistema foi aplicada e desabilitou o ajuste local enquanto ativa. |
| Índice sem JavaScript | `/pt/index/` entregou cinco alvos de âncora com execução de scripts desativada. O HTML de ambos os índices contém zero ilhas React. |

### WebGL e experimentos

- O NEXUS iniciou WebGL2 e exibiu o canvas. Ao provocar perda real do contexto com `WEBGL_lose_context` no NEXUS PT, o canvas saiu, o pôster ficou disponível, o seletor de qualidade foi desabilitado e o link para o índice continuou acessível. Em uma navegação EN com criação de contexto WebGL bloqueada, a inicialização exibiu `Static preview` e o pôster.
- No laboratório de processo, o relógio simulado avançou. A falha do motor acionou o intertravamento e o reconhecimento marcou os alarmes. A remoção da falha permitiu rearme. Reiniciar restaurou 420 L.
- No configurador, a edição de comprimento por teclado alterou área de 955,7 para 971,6 cm² e volume de 1.521,7 para 1.553,4 cm³. O download `nexus-parametric.obj` continha 5.526 bytes, 100 vértices, 196 faces e cabeçalho com unidade em milímetros. A visualização opcional WebGL iniciou e retornou à projeção CPU após perda de contexto.

### Carregamento em loopback

Três navegações por rota, com cache HTTP desabilitado, viewport de 1366 × 900 px, DPR 1, sem limitação de rede e com SwiftShader. Valores em mediana e intervalo mínimo–máximo. A transferência soma o documento e os recursos da mesma origem observados na janela de coleta. O indicador WebGL ativo foi observado por mudança no DOM após a inicialização.

| Rota | LCP (ms) | CLS | Transferência (KiB) | WebGL ativo (ms) |
| --- | ---: | ---: | ---: | ---: |
| `/pt/` | 864 (680–1.568) | 0,0308 (0,0304–0,0308) | 353,40 | 1.706 (1.613–2.345) |
| `/pt/index/` | 64 (44–1.192) | 0,0016 (0–0,0016) | 33,57 | Fora do cenário |
| `/pt/engineering/` | 304 (300–304) | 0,0016 (0–0,0016) | 125,70 | Fora do cenário |

O `h1` foi o candidato de LCP nas nove navegações medidas. As amostras do índice variaram de 44 a 1.192 ms. Usar a mesma configuração e ampliar a amostra antes de adotar limites de regressão para carregamento.

### Cadência e instrumentação gráfica

Medição no setor Origin, em Chrome headless com GPU Intel integrada via ANGLE/D3D11, viewport de 1366 × 900 px e DPR emulado 2. Cada perfil foi observado por cerca de 3,5 s após a aplicação. A coluna FPS vem do painel NEXUS. Os percentis são intervalos entre callbacks de `requestAnimationFrame` do navegador, uma medida de cadência de callbacks. O tempo de GPU por quadro permanece pendente.

| Perfil | Canvas (px) | Triângulos | Chamadas de desenho | FPS do painel | Intervalos | p50 / p95 / máximo (ms) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Eco | 1168 × 770 | 145.186 | 152 | 27 | 560 | 6,3 / 6,4 / 6,8 |
| Balanced | 1508 × 994 | 145.188 | 153 | 53 | 560 | 6,2 / 6,5 / 7,1 |
| High | 1827 × 1203 | 145.188 | 153 | 53 | 542 | 6,3 / 6,5 / 119,0 |
| Cinematic | 2304 × 1518 | 145.188 | 153 | 53 | 560 | 6,3 / 6,4 / 7,0 |

Uma janela de 2,3 s após acionar Origin → Structure em Balanced registrou 363 intervalos, p50 de 6,2 ms, p95 de 6,5 ms e máximo de 31,6 ms. O máximo de 119,0 ms em High veio de uma única passagem e requer repetição para avaliar recorrência. A passagem por software registrou 1 a 2 FPS no painel, com intervalos de callback insuficientes para percentis gráficos comparáveis.

## Observações de código

- A ilha NEXUS carrega o runtime por importação dinâmica após a montagem. O runtime limita DPR, área e frequência de desenho por perfil e pausa a agenda de frames em aba oculta. O fallback ocorre tanto por falha de inicialização quanto por perda de contexto. A implementação troca para o pôster e exige nova montagem para tentar inicializar o canvas novamente. [Ilha NEXUS](../src/experience/nexus/NexusExperience.tsx) · [Runtime](../src/experience/nexus/runtime.ts) · [Perfis gráficos](../src/experience/core/spatial.ts)
- Os fragmentos dos setores e estações têm seleção implementada no cliente. O índice profissional fornece as âncoras estáticas equivalentes aos cinco setores. [Ilha de engenharia](../src/experience/engineering/EngineeringExperience.tsx) · [Índice profissional](<../src/pages/[locale]/index/index.astro>)
- O configurador gera as medidas e o OBJ a partir da malha parametrizada, com renderização CPU SVG e caminho WebGL opcional. [Configurador](../src/experience/engineering/ParametricLab.tsx) · [Modelo paramétrico](../src/experience/core/parametric.ts)

## Verificações pendentes

- Repetir as medições em navegador com janela visível, no ambiente publicado e em dispositivos móveis físicos. Comparar cache frio e quente, rede móvel, outros navegadores, DPR nativo e versões de driver.
- Ampliar a amostra de carregamento e renderização. Medir latência de entrada, arraste contínuo do configurador e tempo de GPU por quadro com instrumentação adequada. Os números de laboratório desta execução registram a configuração descrita acima.
- Revisar com leitor de tela, zoom, contraste sobre a cena dinâmica e sequência completa de Tab em telas compactas. A inspeção executada cobriu controles e fluxos específicos.
- Validar a navegação real em hospedagem de subdiretório e os links externos. Para o editorial e os laboratórios, a cobertura de navegador verificou rota e conteúdo principal, com as interações detalhadas concentradas no NEXUS e na engenharia.
