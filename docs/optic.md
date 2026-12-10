# NEXUS / OPTIC — Architectural Glass Interface

Atualização incremental sobre `NEXUS-Atualizacao-Portifolio-V2.zip`, aplicada ao projeto original enviado em `Portifolio-V2.zip`. Sem dependências novas. Os cinco ambientes, a geometria, as rotas editoriais e o laboratório de renderização anterior permanecem.

## Instalação (Windows / PowerShell)

1. Faça uma cópia da pasta atual ou um commit de segurança. Pare o servidor com Ctrl+C.
2. Na raiz `C:\Users\Arthur\Desktop\Portifolio-V2`, extraia o ZIP com `Expand-Archive -LiteralPath "$HOME\Downloads\NEXUS-OPTIC-Atualizacao.zip" -DestinationPath (Get-Location).Path -Force`. Ajuste o caminho do ZIP se necessário. Não arraste para `src` no VS Code.
3. Execute `npm run verify`; são esperados 22 testes. Execute `npm run dev` e abra `/pt/`, `/en/` e `/lab/optic/`.

## Design system

- `ui/OpticControls.tsx`: ações, links, ícones SVG, superfície de comando, painel e switch.
- `ui/SpatialNavigation.tsx`: dock unificado e mapa ligados ao mesmo estado de setor.
- `ui/InstrumentPanel.tsx`: instrumentação recolhível com dados reais do runtime, configuração e preferência de movimento.
- `ui/SpatialAnnotation.tsx`: anotação HTML ancorada na projeção de coordenadas reais do mundo 3D.
- `ui/OpticGallery.tsx` + `pages/lab/optic.astro`: laboratório isolado de componentes; seus estados não alteram a cena principal.
- `styles/optic/`: tokens, componentes, composição responsiva e motion. `nexus.css` é o ponto de entrada. Vidro fumê, vidro claro e cerâmica técnica têm funções distintas. O desfoque é limitado e removido no perfil Eco e em telas compactas. Não há refração óptica física.

## Interações e qualidade

- Navegação, índice, diálogo e preferências do sistema preservados. Qualidade e redução manual de movimento são guardadas localmente quando o armazenamento está disponível.
- A câmera projeta uma anotação por setor (apenas desktop e quando a transição termina); atualizações de posição são limitadas a aproximadamente 12,5 Hz, sem renderizar React a cada quadro. A anotação se oculta durante a transição, em telas compactas e quando o painel de instrumentação está aberto. O botão Sobre este setor continua acessível em todos os modos.
- Clique direto no núcleo (Origin) usa raycasting sobre suas malhas reais. Abre o mesmo diálogo acessível pela interface. Outros setores têm anotações, não seleção individual de cada objeto. Os componentes não são hologramas GLSL nesta entrega.
- A resposta ao cursor usa amortecimento exponencial. Alterações de DPR não reiniciam a trajetória da câmera; cruzar o breakpoint móvel adapta o enquadramento. Modo cinema oculta controles contextuais.
- Os perfis existentes continuam manuais; não foi incluído ajuste automático por FPS nem benchmark de ganho de desempenho.

## Verificações realizadas

- TypeScript: configurações do core, testes e aplicação sem erros. Node 22.16.0: 22 testes aprovados (19 anteriores e 3 novos, de projeção, limites visuais e visibilidade durante transição).
- Chromium: componente React isolado com fallback, navegação dos cinco setores, mapa, painel, switch, diálogo e restauração do foco, modo cinema e layout 390 px. Não houve erros JavaScript inesperados. As capturas são de contingência, não do WebGL.
- Build Astro bloqueado pela versão do Node local (projeto exige 24; Astro instalado exige >=22.23.4). Validação do Astro, persistência em origem real, raycasting, projeção ao vivo, transições da câmera e desempenho GPU devem ser confirmados no computador do usuário. O laboratório de componentes foi tipado, mas a rota Astro não foi executada aqui.

## Critérios locais

- Verificar `WebGL ativo`; expandir/recolher a instrumentação e alternar perfis sem salto de câmera.
- Inspecionar o núcleo clicando nele ou na anotação, verificar Esc e retorno de foco. Verificar que os cinco setores e o histórico do navegador funcionam.
- Ativar a redução de movimento e recarregar a página; confirmar a preferência. Testar a rota `/lab/optic/`, versão inglesa, mobile, modo cinema e o índice profissional.
- Conferir se a cena não é sobreposta indevidamente em resoluções diferentes. Anotar FPS e qualidade visual antes/depois em condições equivalentes. Não há alterações na geometria arquitetônica ou novos projetos profissionais neste pacote.
