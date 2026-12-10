# NEXUS / OPTIC — Spatial & Cinematic Experience

Atualização incremental sobre o pacote NEXUS-OPTIC aprovado. Não altera dependências, rotas, idioma, índice, laboratório editorial ou arquivos do Git. O cenário permanece procedural e executado pelo Three.js instalado no projeto.

## Recursos

- Pilares contínuos com seção superelíptica variável, superfície indexada e normais suavizadas. Rodapé central com perfil de revolução e chanfros curvos. Guarda-corpos translúcidos e novos pórticos de entrada nos quatro setores periféricos.
- Vegetação procedural com `InstancedMesh` (216 instâncias em uma chamada de desenho), luzes locais em ciano e âmbar, iluminação ambiente reequilibrada, cúpula de céu com gradiente e transição de atmosfera.
- Holograma esférico em GLSL, grade de latitude/longitude, contorno dependente da perspectiva e varredura animada; halo local com textura gerada em memória, sem passe de bloom de tela inteira.
- Sombra de contato procedural sob o núcleo em todos os perfis, sombras direcionais da escultura e dos anéis em High/Cinematic, mapa de sombra 1024². Materiais PBR existentes refinados; vidro aproximado por transparência, sem refração física.
- Interpolação de câmera quíntica com arco radial e elevação suave, preservando os pontos de chegada e retargeting sem salto posicional. Formação articulada dos anéis e vista explodida reversível com amortecimento independente da taxa de quadros. Em movimento reduzido, a inspeção muda diretamente de estado.
- Botão Vista explodida / Exploded view no Origin; desativado no fallback. Vista técnica, controles paramétricos do Playground, cinema, índice, preferências e idiomas preservados. O raycasting anterior continua disponível para abrir o diálogo de inspeção.

## Performance e limitações

Sem dependências novas; efeitos locais, instancing, orçamento de pixels e ciclo de renderização existente. Eco desativa o halo e não usa mapa de sombra; Balanced usa sombra de contato sem mapa direcional; High/Cinematic ativam sombras direcionais. O perfil visual exige benchmark real. Não é um pacote de modelos GLB/Blender, não usa volumetria física ou pós-processamento bloom e não pretende ser fotorrealista. As imagens de fallback anteriores permanecem inalteradas.

## Instalação (Windows / PowerShell)

Faça backup da pasta antes de aplicar. Encerre o servidor e execute na raiz `Portifolio-V2`:

```powershell
$zip = "$HOME\Downloads\NEXUS-Spatial-Cinematic-Atualizacao.zip"
Test-Path $zip
# Se True:
Expand-Archive -LiteralPath $zip -DestinationPath (Get-Location).Path -Force
npm run verify
npm run dev
```

Validação esperada: 26 testes. Abra `/pt/` e `/en/`. Confirme WebGL ativo, teste Vista explodida duas vezes, Repetir formação, Vista técnica, navegação em rápida sucessão, movimento reduzido e qualidade Balanced/High/Cinematic. Verifique Playground, mobile e modo cinema. Abra o console (F12) para identificar mensagens de shader/contexto. Compare FPS no mesmo viewport/perfil; não compare números do servidor dev com outros dispositivos como se fossem benchmark controlado.

## Validação realizada no ambiente de preparação

- TypeScript: `tsc -p tsconfig.core.json`, `tsc -p tests/tsconfig.json`, `tsc -p tsconfig.json` passaram.
- 26 testes unitários passaram, incluindo 4 novos testes de amortecimento, formação mecânica, geometria e descarte de recursos.
- Componente React isolado: navegação por 5 setores, diálogo e layout de 390 px sem overflow horizontal ou erro JS, em fallback estático. Novo botão desativado nesse modo.
- Build Astro completo não executado: Node disponível 22.16.0, Astro requer >=22.23.4 e o projeto fixa Node 24. WebGL indisponível no Chromium de preparação; shader, mapa de sombra, qualidade artística e FPS precisam ser validados no ambiente do usuário.
