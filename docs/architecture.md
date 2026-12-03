# The Art of Building — Architecture

Status: proposta para aprovação · ADR baseline v0.1 · 2026-12-02

## Objetivo e limites

Portfólio autoral de Arthur Carvalho, com cinco capítulos (Origin, Structure, Archive, Playground, Author), identidade escultórica procedural, navegação experimental e acesso convencional ao conteúdo. Cobalt Atelier é a base; Nocturnal Titanium e Organic Intelligence são atmosferas complementares. Arquitetura e ficção científica são influências secundárias, não o tema. Não há backend, CMS, autenticação ou banco de dados no MVP.

## Decisões arquiteturais

| ADR | Decisão proposta | Motivo / custo |
| --- | --- | --- |
| 001 | Astro estático + TypeScript strict + React | HTML indexável; uma ilha React para interação; integração exige fronteiras explícitas. |
| 002 | Three.js direto | Reutilizar matemática e adaptador da PoC; assumir gerenciamento manual do ciclo de vida gráfico. |
| 003 | Runtime TS independente de React e Three.js | Testes determinísticos; interfaces pequenas; não criar motor genérico. |
| 004 | Um canvas persistente na rota da experiência | Evitar remontagem entre capítulos; não manter GPU ativa em estudos de caso ou índice. |
| 005 | Estado narrativo único e relógio gráfico único | Evitar animações concorrentes e estados duplicados. GSAP apenas para coreografia de interface quando necessário; CSS para microinterações. |
| 006 | Conteúdo Markdown/MDX local com schemas | Build estático reproduzível; sem CMS remoto inicial. |
| 007 | CSS nativo e tokens compartilhados | Identidade visual autoral, sem template ou framework de UI. |
| 008 | GitHub Pages + Actions como destino inicial | Hospedagem estática; configurar base para subdiretório; alternativa: domínio próprio ou host estático. |
| 009 | Fallback HTML + imagem estática | Conteúdo não depende de WebGL; fallback Canvas da PoC permanece experimento, não requisito de produção. |

Versões de dependências serão fixadas na inicialização após verificação de compatibilidade, segurança e build. Usar Node LTS suportado e npm com package-lock.json; CI usa npm ci. GSAP e GLSL customizado entram apenas se um caso de uso justificar.

## Rotas e composição

- `/`: entrada padrão PT-BR (ou redirecionamento estático para `/pt/`, a decidir ao configurar a publicação).
- `/pt/` e `/en/`: experiência com âncoras `#origin`, `#structure`, `#archive`, `#playground`, `#author`.
- `/{locale}/index/`: índice profissional sem 3D.
- `/{locale}/projects/[slug]/`: estudo de caso independente, pré-renderizado.
- `/{locale}/lab/[slug]/`: experimento independente quando necessário.
- URLs exemplificam caminhos relativos à base do site; cada idioma disponível deve ter canonical/hreflang apropriados.

Astro gera HTML semântico para seções e navegação. Uma ilha React controla canvas e painéis interativos. A navegação por links/âncoras e scroll permanece nativa; IntersectionObserver identifica seção ativa com histerese. A ilha comunica estado aos elementos HTML via ponte explícita de eventos e atributos. Hash, rolagem, foco e histórico não devem entrar em ciclos de sincronização. O canvas decorativo não recebe foco; apenas controles significativos são acessíveis. As ações do canvas têm equivalentes DOM.

## Estrutura proposta

```text
src/
  pages/[locale]/
    index.astro
    index/index.astro
    projects/[slug].astro
    lab/[slug].astro
  layouts/BaseLayout.astro
  sections/                 # HTML dos cinco capítulos
  components/ui/            # componentes acessíveis
  experience/
    ExperienceShell.tsx     # única ilha principal
    core/
      types.ts
      store.ts
      controller.ts
      timeline.ts
      chapters.ts
    geometry/
      math.ts
      ribbons.ts
      modular.ts
      fragments.ts
      organic.ts
    rendering/
      renderer-port.ts
      three/
        adapter.ts
        materials.ts
        lighting.ts
        camera.ts
        resources.ts
      quality.ts
    input/                  # scroll, pointer, teclado, resize
    features/               # archive, playground, inspector
  content/                  # projetos, experimentos, perfil
  content.config.ts
  i18n/
  styles/                   # tokens, base, layout, motion
public/                     # fontes licenciadas, imagens, CV
tests/                     # unit, integration, e2e (raiz)
docs/adr/
.github/workflows/
```

## Contratos e execução

`ChapterId = 'origin' | 'structure' | 'archive' | 'playground' | 'author'`.
O estado discreto contém capítulo desejado, capítulo estabilizado, qualidade, preferência de movimento, projeto selecionado e parâmetros de inspeção. O estado contínuo de frame (pesos de morph, câmera, iluminação e transforms) é mutável e interno ao runtime; não dispara render React a cada frame. React assina apenas snapshots discretos via useSyncExternalStore.

Geometry core retorna malhas tipadas: Float32Array de posições/normais, índices Uint16Array ou Uint32Array de acordo com quantidade de vértices, metadados dos módulos e transformações. Não importa React, Three.js ou DOM. O adaptador traduz buffers para BufferGeometry e implementa initialize, resize, setGeometry, render e dispose. Não expõe objetos Three.js ao core.

Eventos de navegação, inspeção e preferências alimentam o controlador. Transições amostram o estado atual no instante do retarget; reduced motion resolve imediatamente. Para topologias incompatíveis, usar módulos, dissolução/partículas e estados intermediários; morph direto requer correspondência entre vértices.

Um scheduler requestAnimationFrame agenda frames quando há animação ou invalidação, suspende em aba oculta e fora da área relevante; movimento ambiente pode ser desligado. Não recalcular malha no scroll; debouncing ou worker somente após medição. Em dispose: cancelar RAF, listeners, observers, timelines e liberar buffers, materiais, texturas, environment render targets e renderer. Perda de contexto: exibir fallback, permitir recriar canvas/runtime sem duplicar listeners.

## Dados e privacidade

Projetos: id estável, locale, slug, título, resumo, status, data, tecnologias, categoria, capa e alt, links opcionais, papel do autor, desafios, resultados, relações e corpo editorial. Relações validadas contra IDs existentes no build. Somente trabalhos autorizados e dados não confidenciais; projetos industriais devem ser anonimizados ou substituídos por exemplos próprios se necessário. Não inventar métricas ou projetos concluídos. Contato via email/link profissional no MVP; sem formulário falso. Nenhum token de API no bundle. GitHub API e analytics são opcionais e não bloqueiam o site.

## Performance e acessibilidade — metas iniciais

- Core Web Vitals: LCP <= 2,5 s; INP <= 200 ms; CLS <= 0,1 (p75 em campo quando houver dados suficientes).
- Lighthouse mobile: >= 95 em acessibilidade e SEO; >= 90 em performance como gate inicial, 95 como objetivo de refinamento; Lighthouse não comprova WCAG.
- Shell HTML/CSS/JS sem Three.js: orçamento inicial 150 KiB JS gzip; chunk gráfico inicial <= 300 KiB JS gzip, validar e ajustar com medição; carregamento assíncrono e nenhum modelo pesado obrigatório.
- DPR inicial máximo: 1 / 1.5 / 2 (baixo / médio / alto). Meta 60 fps desktop, 30 fps mobile; medir frame time em hardware real. Reduzir qualidade com histerese, não pelo user agent. Testar GPU integrada e telefone, não apenas notebook dedicado.
- Teclado, foco visível, contraste, zoom, prefers-reduced-motion, botão de pausa, sem scroll hijacking, conteúdo sem JS e fallback sem WebGL. WCAG 2.2 AA como objetivo a validar manualmente e com automação.

## Testes e publicação

- Unit: malhas finitas, índices, normais, costuras, parâmetros, determinismo, interrupção/reversão, estados inválidos.
- Integração: controller + adaptador fake, cleanup, preferências, seleção, histórico.
- E2E: links profundos, teclado, mobile, fallback WebGL, troca rápida de capítulo, retorno do estudo de caso, idioma, pausa. Testes gráficos em ambiente com WebGL funcional; não confundir fallback com GPU validada.
- CI: npm ci → astro check/typecheck → lint → unit → build → Playwright → preview/deploy após aprovação. Commits pequenos; main publicável; branch feat/portfolio-v2; preservar versão antiga com tag após conferir estado do repo.

## Sequência de implementação

1. Fundação: setup, rotas estáticas, tokens, navegação, conteúdo mínimo real, CI inicial.
2. Origin: portar matemática, adaptador Three.js, cena, fallback e interação; refinar forma e materiais com base nas concepts.
3. Structure: transição reversível, câmera, material e lifecycle; validar em GPU local.
4. Archive: dados reais, constelação, índice e primeiro estudo de caso.
5. Playground: inspetor, parâmetros, experimentos e documentação técnica.
6. Author: conteúdo pessoal, orgânico, formação, CV e contato; completar traduções.
7. Release: testes de regressão, auditoria de acessibilidade, performance, documentação e deploy.

Primeiro marco v0.2: Origin + Structure integrados à arquitetura, conteúdo HTML acessível, transições sem saltos, renderização Three.js validada localmente e build reproduzível. Sem aumentar escopo até esse marco.

## Evidência e pendências

PoC v0.1: npm test reexecutado nesta etapa, 4/4 aprovados. Three.js e WebGL2 ainda não validados em execução neste ambiente; sem benchmark real. Não há nova aplicação nem mudanças no repositório nesta etapa. Escolhas técnicas e orçamentos são propostas, não medições ou versões de dependências confirmadas.

## Referências oficiais

- https://docs.astro.build/en/concepts/islands/
- https://docs.astro.build/en/guides/content-collections/
- https://docs.astro.build/en/guides/routing/
- https://threejs.org/manual/pages/how-to-dispose-of-objects.html
- https://gsap.com/docs/v3/
- https://web.dev/articles/vitals
