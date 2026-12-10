# Fontes e tratamento dos dados — Atlas Interativo de São Paulo (Agente A: dados e indicadores)

Versão de 08/12/2026. Arquivos desta pasta produzidos por este agente: `catalogo.json`, `municipios.json`, `setores_extra.json`, `recortes.json`, `series_municipio.json`. Data de acesso de todas as fontes baixadas nesta etapa: 8 dez. 2026. As bases reaproveitadas do Atlas Socioambiental do Estado de São Paulo (`/mnt/project-files/atlas-sp/`) têm suas referências completas nos arquivos `FONTES.md` de cada pasta (acesso em 6 dez. 2026).

## 1. Referências (ABNT)

### Baixadas nesta etapa
- INSTITUTO BRASILEIRO DE GEOGRAFIA E ESTATÍSTICA (IBGE). **Censo Demográfico 2022: Agregados por Setores Censitários – Pessoas indígenas** (Agregados_por_setores_pessoas_indigenas_BR.zip). Rio de Janeiro: IBGE, 2024. Disponível em: https://ftp.ibge.gov.br/Censos/Censo_Demografico_2022/Agregados_por_Setores_Censitarios/Agregados_por_Setor_csv/Agregados_por_setores_pessoas_indigenas_BR.zip. Acesso em: 8 dez. 2026. Variável V01690 (pessoa indígena).
- IBGE. **Censo Demográfico 2022: Agregados por Setores Censitários – Pessoas quilombolas** (Agregados_por_setores_pessoas_quilombolas_BR.zip). Rio de Janeiro: IBGE, 2024. Disponível em: https://ftp.ibge.gov.br/Censos/Censo_Demografico_2022/Agregados_por_Setores_Censitarios/Agregados_por_Setor_csv/Agregados_por_setores_pessoas_quilombolas_BR.zip. Acesso em: 8 dez. 2026. Variável V03196 (pessoa quilombola).
- IBGE. **Censo Demográfico 2022: Características urbanísticas do entorno dos domicílios – Agregados por setores, moradores** (Agregados_por_setores_entorno_moradores_BR.zip) e respectivo dicionário (dicionarios_de_dados_entorno.zip). Rio de Janeiro: IBGE, 2025. Disponível em: https://ftp.ibge.gov.br/Censos/Censo_Demografico_2022/Agregados_por_Setores_Censitarios_Caracteristicas_urbanisticas_do_entorno_dos_domicilios/. Acesso em: 8 dez. 2026. Variáveis V05200 (moradores em DPPO de setor com entorno) e V05227 (rampa para cadeirante – sim).
- IBGE. **Censo Demográfico 2022: Agregados por Municípios** – básico (20260520), características do domicílio 2 (20250417), pessoas indígenas, pessoas quilombolas, entorno (moradores). Disponível em: https://ftp.ibge.gov.br/Censos/Censo_Demografico_2022/Agregados_por_Setores_Censitarios/Agregados_por_Municipio_csv/ e .../Agregados_por_Setores_Censitarios_Caracteristicas_urbanisticas_do_entorno_dos_domicilios/Agregados_por_Municipio_csv/. Acesso em: 8 dez. 2026.
- IBGE. **Dicionário de dados dos Agregados por Setores Censitários** (dicionario_de_dados_agregados_por_setores_censitarios_20261113.xlsx). Disponível em: https://ftp.ibge.gov.br/Censos/Censo_Demografico_2022/Agregados_por_Setores_Censitarios/. Acesso em: 8 dez. 2026.
- IBGE. **Sistema IBGE de Recuperação Automática – SIDRA** (API https://apisidra.ibge.gov.br/values). Acesso em: 8 dez. 2026. Tabelas, por município de SP:
  - 202 – População residente, por sexo e situação do domicílio (1991, 2000, 2010; variável 93);
  - 4714 – População residente, área e densidade (2022);
  - 6579 – População residente estimada (2024 e 2025);
  - 9514 – População residente, por sexo, idade e forma de declaração da idade (2022; grupos quinquenais);
  - 9605 – População residente, por cor ou raça (2022);
  - 9718 – População residente, total e indígena, por localização do domicílio e quesito de declaração indígena (2022; variável 350, total);
  - 10089 – População residente, total e quilombola (2022; variável 4709, total);
  - 10331 – Ocupados que trabalhavam fora do domicílio, por tempo habitual de deslocamento ao trabalho principal (2022, amostra; variável 13556);
  - 10332 – Ocupados que trabalhavam fora do domicílio, por meio de transporte em que passa mais tempo (2022, amostra; variável 13377);
  - 5938 – Produto Interno Bruto dos Municípios a preços correntes e valor adicionado bruto por atividade (2021–2023; variáveis 37, 498, 513, 517, 6575, 525);
  - 6805 – Domicílios particulares permanentes ocupados, por tipo de esgotamento sanitário (2022; já baixada no Atlas SP, `censo/sidra/`).
- IBGE. **Composição das Regiões Metropolitanas, Aglomerações Urbanas e Regiões Integradas de Desenvolvimento** (Composicao_RM_2025.xlsx; Relatorio_Alteracoes_RM_2025.xlsx). Rio de Janeiro: IBGE, 2026. Disponível em: https://geoftp.ibge.gov.br/organizacao_do_territorio/estrutura_territorial/municipios_por_regioes_metropolitanas/Situacao_2020a2029/. Acesso em: 8 dez. 2026. (O caminho em ftp.ibge.gov.br indicado na tarefa responde 404; o mesmo conteúdo está em geoftp.ibge.gov.br.)
- IBGE. **Regiões de Influência das Cidades 2018: resultados definitivos – municípios, hierarquia e região** (REGIC2018_Municipios_Hierarquia_e_regiao.xlsx). Rio de Janeiro: IBGE, 2020. Disponível em: https://geoftp.ibge.gov.br/organizacao_do_territorio/divisao_regional/regioes_de_influencia_das_cidades/Regioes_de_influencia_das_cidades_2018_Resultados_definitivos/base_tabular/. Acesso em: 8 dez. 2026.
- IBGE. **API de agregados – metadados das tabelas SIDRA** (https://servicodados.ibge.gov.br/api/v3/agregados/{tabela}/metadados). Acesso em: 8 dez. 2026.

### Reaproveitadas do Atlas SP (referências completas nos FONTES.md de origem)
- IBGE, Censo 2022, Agregados por Setores (básico, demografia, cor ou raça, alfabetização, domicílio 2, entorno, renda do responsável) e malha de setores 2022: `atlas-sp/censo/` (indicadores por setor e por município, IVSA).
- Ministério da Saúde, DATASUS/TabNet: SIH/SUS (internações 2023–2025), SINAN (dengue), CNES (competência out./2026): `atlas-sp/saude/`.
- MapBiomas Coleção 11 (vegetação nativa 1985–2025) e MapBiomas 10 m Coleção 2 beta (uso 2023); INPE Programa Queimadas (2020–2025); Ministério das Cidades, SINISA 2025 (ref. 2024): `atlas-sp/ambiente/`.
- Valores por setor: distâncias (CNES + CNEFE 2022), Sentinel-2 L2A e Landsat 8/9 C2L2 (2026), APP/inundação/erosão: `atlas-sp/setores/*.csv.gz` e `atlas-sp/web/FONTES_agente1..3.md`. Os mesmos valores estão nos pacotes do site (`atlas-sp/mun/`).

## 2. Tratamento

### Regras gerais
- `CD_SETOR` lido como texto (15 dígitos). Sigilo "X" do IBGE é marcado à parte: **−1 = oculto** em `setores_extra.json`; `null` = sem dado (setor sem moradores, sem domicílios ou fora do levantamento de entorno). Nunca se somam percentuais: todo indicador parte de contagens.
- Resumos municipais seguem o guia: média ponderada pela população (indicadores de pessoas), pelos domicílios (indicadores de domicílio) ou pelos moradores pesquisados no entorno (V05200); população e densidade recalculadas. O campo `peso` de cada indicador em `catalogo.json` diz a regra; `catalogo.json → pesos_municipio` traz os pesos de cada município, para agregar RMs e regiões (Σ valor × peso ÷ Σ peso).
- Para indicadores do Censo já presentes no Atlas SP, o valor municipal é o do **agregado oficial por município** com a mesma fórmula (equivale à média ponderada dos setores pelo denominador).
- Onde o agregado municipal dos Agregados é apenas a soma dos setores sem os valores sigilosos (verificado: pessoas indígenas 34.469 na soma vs 55.331 na SIDRA 9718; fossa séptica, soma dos setores = arquivo municipal), o valor municipal vem da **SIDRA** (total oficial sem sigilo): `ind` (SIDRA 9718), `qui` (SIDRA 10089), `fos` e `ade` (SIDRA 6805). Consequência: `ade` municipal pode diferir de `esg + fos` em até 3,9 p.p. (mediana 0,23 p.p.), porque `esg` vem dos Agregados por município e `ade` da SIDRA 6805; em nenhum município `ade < esg`.

### Indicadores por setor novos (`setores_extra.json`)
| id | fórmula | sigilo |
|---|---|---|
| ind | 100 × V01690 ÷ V0001 | X → −1 (18.132 setores) |
| qui | 100 × V03196 ÷ V0001 | X → −1 (1.870) |
| fos | 100 × V00311 ÷ V0007 | X → −1 (10.557) |
| ade | 100 × (V00309 + V00310 + V00311) ÷ V0007 (Plansab) | parcela X conta 0 e o setor vai para `ade_aprox` (22.797 setores); todas as parcelas X → −1 (1.468) |
| ram | 100 × V05227 ÷ V05200 | sem X; setor fora do entorno → null |
| fav | 1 se o setor tem código de favela ou comunidade urbana (CD_FCU, propriedade `fc` dos pacotes), senão 0 | — |

Contagens (setores com moradores ou em FCU, 100.956 de 103.319): ind válidos 82.796 / ocultos 18.132; qui 99.058 / 1.870; fos 90.128 / 10.557; ade 99.217 / 1.468; ram 89.411 válidos, 11.545 sem levantamento de entorno; fav = 1 em 8.008 setores.

`setores_extra.json → ocultos` lista, por chave dos pacotes `../mun/`, os setores com moradores cujo valor vazio se deve ao sigilo (os pacotes não distinguem "oculto" de "sem dado"): cri 2.871; ido 2.233; pp 1.787; ind (cor ou raça) 18.080; ag 3.419; agd 1.757; esg 2.232; esp 1.685; lix 1.774; sb 8.680; anf 17.065; ren e rmd 1.697; entorno (arv, pav, cal, bue, ilu, oni) 423 cada.

### Indicadores por setor que já estão nos pacotes
Mapeados em `catalogo.json` (`origem: "pacote"`, `chave`): pop→p, dens→den, cri, ido, mor→md, ppa→pp, inc→ind (cor ou raça indígena), rme→ren, rmd, alf→anf, agu→ag, agd, esg, pre→esp, lix, ban→sb, pav, cal, ilu, oni, bue, arb→arv, arbd→ard, dub, dho→dup, des (em metros nos pacotes; `fator` 0,001 → km), uvilha→la, tst→ls, cveg→cv, vhab→vh, ndvi→nd, app, ina, erv, ivse→ie.
- **Atenção**: a chave `ind` dos pacotes é **cor ou raça indígena** (V01321); no catálogo ela se chama `inc`. O `ind` do catálogo é "Pessoas indígenas" (V01690) e vem de `setores_extra.json`.
- `uvilha` = `lst_anomalia`: temperatura de superfície do setor menos a **média simples** dos setores urbanos do município (o modelo do guia usa a mediana municipal). Município: média ponderada pela população dos setores urbanos.
- `cveg` usa NDVI ≥ 0,45 (o modelo UrbVerde usa 0,4); por isso **não** foi publicado como `uvveg`.
- Ambiência urbana (cveg, ndvi, tst, uvilha, vhab) no município: só setores urbanos, ponderados pela população. APP, inundação e erosão: média ponderada pela área do setor.

### Indicadores municipais
- `var` = (pop 2022 ÷ pop 2010 − 1) × 100 (SIDRA 4714 e 202). `p`, `p10`, `v`, `d` (hab./km², área do agregado municipal), `a` (km²).
- `mbtmed`: média dos pontos médios das faixas da SIDRA 10331 (2,5; 10,5; 22,5; 45; 90; 180; faixa aberta "mais de 4 horas" = 240 min, limite inferior). `mb1h`: % acima de 1 hora. `mbcol` (ônibus + BRT + trem/metrô + van), `mbati` (a pé + bicicleta), `mbind` (automóvel + táxi + motocicleta + mototáxi): % do total da SIDRA 10332. Amostra; só por município.
- `ecpib`: PIB 2023 (R$ mil). `ecpc` = PIB 2023 ÷ população do Censo 2022 (estimativa do atlas; difere do PIB per capita oficial). Participações no VAB (`ecagr`, `ecind`, `ecser`, `ecadm`): **2021**, último ano com detalhamento por atividade na tabela 5938 (2022 e 2023 respondem "..." em 08/12/2026).
- `acubs` = população dos setores com distância à USF/UBS ≤ 2 km ÷ população dos setores com dado.
- `fav` (municipal) = % da população em setores de favela ou comunidade urbana.
- `regic`: código da hierarquia urbana (1A…5) da REGIC 2018; `regic_ap` = município integrante de arranjo populacional (recebe a hierarquia do arranjo).
- Saúde (`saubs`, `saleit`, `sadrsai`, `saresp`, `sadeng`), meio ambiente (`amveg`, `amvvar`, `amfoc`, `amagr`, `ampas`, `amsil`, `amurb`), SINISA (`sies1`, `sies7`) e `ivsa`: colunas do `atlas_sp_municipios_consolidado.csv` (fórmulas nos DICIONARIO.md do Atlas SP).
- `catalogo.json → estado`: valor de referência do Estado (razão das somas ou média ponderada pelos pesos indicados; `null` onde não se agrega: mediana de renda, IVSA, REGIC, SINISA, variação da vegetação).

### Séries (`series_municipio.json`)
População 1991, 2000, 2010 (SIDRA 202), 2022 (4714) e estimativas 2024 e 2025 (6579; não comparáveis diretamente com censos); pirâmide 2022 por sexo e 21 faixas (9514); cor ou raça 2022 (9605); tempo e meio de deslocamento (10331, 10332), em pessoas; PIB 2021–2023 (5938). Chave "35" = soma dos municípios. Na SIDRA, "-" foi lido como zero e "..." como não se aplica (`null`: municípios instalados depois de 1991/2000).

### Recortes (`recortes.json`)
- **Regiões metropolitanas (9)** e **aglomeração urbana (1, Franca)** pela tabela oficial do IBGE (posição 2025), com lei complementar estadual e data por município e sub-regiões (RMSP: o Município de São Paulo aparece em 5 sub-regiões; nenhum município em duas RMs). RMSP 39 municípios (LC 1.139/2011); RM Campinas 20 (LC 870/2000 e LC 1.234/2014); RM Vale do Paraíba e Litoral Norte 39 (LC 1.166/2012); RM Sorocaba 27 (LC 1.241/2014 e LC 1.289/2016); RM Baixada Santista 9 (LC 815/1996); RM Ribeirão Preto 34 (LC 1.290/2016); RM Piracicaba 24 (LC 1.360/2021); RM São José do Rio Preto 37 (LC 1.359/2021); RM Jundiaí 7 (LC 1.362/2021); AU Franca 19 (LC 1.323/2018).
- Regiões geográficas imediatas (53) e intermediárias (11), IBGE 2017; arranjos populacionais da REGIC 2018 (65 em SP); concentrações urbanas do Censo 2022 (38, campo CD_CONCURB do arquivo Básico por município).

## 3. Validação (08/12/2026)
| Teste | Resultado |
|---|---|
| Municípios | 645, códigos únicos, todos 35xxxxx ✔ |
| População do Estado | 44.411.238 (soma de `p` = SIDRA 4714) ✔ |
| Tupã (3555000) | 63.928 hab.; 2010: 63.476; var. 0,71%; densidade 101,8 hab./km²; esgoto 94,21%; adequado 97,32%; REGIC 3B (arranjo) ✔ |
| Percentuais | todos os indicadores em % entre 0 e 100 nos municípios e nos setores ✔ |
| Pirâmide e cor | soma estadual = 44.411.238 nas duas tabelas ✔ |
| Recortes | RGI e RGInt cobrem os 645 municípios ✔ |
| Chaves dos pacotes | todas as `chave` do catálogo existem em `meta.json → chaves_setores` ✔ |

Nulos municipais por indicador: 0% em todos, exceto `sies1` 4,2% (27 municípios sem SINISA), `sies7` 30,9% e `amvvar` 0,2% (vegetação nativa = 0 em 1985). Setores: ver contagens na seção 2.

## 4. Lacunas
- **IDEB (idai)**: incorporado (ver abaixo). download.inep.gov.br é inacessível deste ambiente; os arquivos foram lidos pelo navegador da pessoa.
- **uvveg (NDVI ≥ 0,4)** e **uvimp (impermeabilização)**: não deriváveis das colunas por setor existentes sem reprocessar as cenas; publicado no lugar `cveg` (NDVI ≥ 0,45), com nome e limiar explícitos.
- **uvphab** e **dpa** (praças): dependem de OpenStreetMap/Overture, fora do ar; omitidos.
- **Regiões Administrativas do Estado**: sem fonte oficial acessível (SEADE não responde deste ambiente).
- **Emprego formal (RAIS/CAGED), PAM/PPM, SICONFI, MUNIC, Bolsa Família**: não levantados nesta versão.
- **Valor adicionado por atividade 2022–2023**: ainda não disponível na tabela SIDRA 5938; usado 2021.
- **Sexo por setor**: os Agregados por Setores não trazem todos os cruzamentos; dados por sexo só municipais (SIDRA 9514). Sexo é a variável do Censo e não mede identidade de gênero.

## Resíduos sólidos (09/12/2026)
- **iqr** – Qualidade do aterro que recebe o lixo (IQR 2025) e **rsupc** – lixo urbano gerado por habitante (kg/hab./dia). Fonte: CETESB, Inventário Estadual de Resíduos Sólidos Urbanos no Estado de São Paulo 2025 (Série Relatórios), anexo "Enquadramento dos municípios... quanto às condições ambientais dos aterros de destino de resíduos urbanos – IQR de 2024 a 2025". PDF baixado no computador da pessoa em 09/12/2026 (o site da CETESB bloqueia o servidor); tabela extraída com pdftotext -layout. Conferência: 613 municípios adequados (IQR > 7,0), 25 inadequados e 7 que enviam o lixo para outros estados, exatamente os totais do relatório. rsupc = t/dia da CETESB × 1.000 ÷ população do Censo 2022. Valor estadual do IQR = média ponderada pelas t/dia (9,2). Dados extraídos em /mnt/project-files/atlas-sp/iqr_limpo.json (inclui IQR 2024 e o aterro de destino).

## Gestão ambiental municipal (09/12/2026)
- **igam** e **mg_*** (cma, fma, pmsb, pgirs, csel, pea, clima, psa). Fonte: IBGE, MUNIC 2025 (aba Meio ambiente, Base_MUNIC_2025.xlsx) e MUNIC 2023 Suplemento de Saneamento Básico (Base_de_Dados_Suplemento_de_Saneamento_2023.xlsx, abas Dados Gerais, Resíduos Sólidos e Drenagem), ftp.ibge.gov.br/Perfil_Municipios. Variáveis: MMAM10 e MMAM101C (conselho e situação: ativo), MMAM17 (fundo), MMAM23 (PSA; em 2025 só é perguntado a quem declarou incentivos econômicos ambientais, MMAM23A; "-" = não), MMAM2011/MMAM2012 (lei sobre adaptação/mitigação da mudança do clima), SDG09 (PMSB), SDG38 (educação ambiental), SMRS13 (PGIRS), SMRS554 (coleta seletiva, invertida), SMAP119 (plano de adaptação). "Em elaboração" = não. Binários guardados como 0/100 (estado e regiões = % da população em municípios que têm). igam = soma de 8 itens (conselho ativo, fundo, PSA, PMSB, PGIRS, coleta seletiva, educação ambiental, clima). Até 09/12/2026 o atlas usava a MUNIC 2020 no bloco de meio ambiente; a auditoria de 10/12 trocou pela MUNIC 2025.
- **va** (ciclo 2025–2026) e **va24** (2024–2025): nota final no Programa Município VerdeAzul (Semil/SP). Tabelas extraídas do HTML das páginas de resultado da Semil (baixadas no computador da pessoa em 09/12/2026; semil.sp.gov.br bloqueia o servidor). 368 e 347 municípios participantes, todos casados com o código IBGE. Classes: < 50 em processo/participante; 50–74,9 qualificado; ≥ 75 certificado. Não participantes = "não participou do ciclo". Bruto em /mnt/project-files/atlas-sp/verdeazul_sp.json (inclui grupo, posição e resultado).

## Áreas contaminadas (09/12/2026)
- **acg** – áreas contaminadas em gerenciamento no município (todas as do cadastro, menos as reabilitadas para o uso declarado) e **acg10** – por 10 mil habitantes (Censo 2022). Fonte: CETESB / Semil, Cadastro de Áreas Contaminadas e Reabilitadas (SIGAM), 09/12/2026. Áreas casadas ao município pelo código do cadastro. Estado: 7.374 áreas cadastradas − 2.694 reabilitadas = 4.680 em gerenciamento; 1,05 por 10 mil hab. O número reflete também a fiscalização e o licenciamento (municípios mais industrializados e com mais postos têm mais áreas cadastradas), não só a contaminação.

## Mudanças climáticas e riscos (09/12/2026) – painel novo "clima"
- **rsPes, rsPesP, rsSet** – pessoas, % da população (Censo 2022) e setores em áreas de risco alto e muito alto do SGB. Só 102 municípios setorizados pelo SGB; os demais ficam "não setorizado pelo SGB" (não quer dizer sem risco; a capital, por exemplo, tem mapeamento próprio). Estado: 907 setores, 482.174 pessoas.
- **dsT, dsT10, dsInu, dsMm, dsSeca, dsTemp, dsFogo, dsObt, dsDes10, dsPrej** – Atlas Digital de Desastres no Brasil v1.1 (06/08/2026), registros de 1991 a 2025. Recorte de SP refeito a partir da base nacional (BD_Atlas_1991_2025_v1.1_2026.08.06_Consolidado.csv) com leitura que respeita aspas: 2.788 registros, 790 óbitos; excluídas as 7 epidemias (doenças infecciosas) → 2.781 registros e 777 óbitos. Grupos pela descricao_tipologia. Prejuízos = DM_total_danos_materiais + PE_PLePR; o CSV consolidado do Atlas Digital traz só os valores corrigidos pelo IGP-DI para dez./2022 (auditoria de 10/12/2026: antes o atlas os chamava de nominais). Desabrigados + desalojados ÷ população 2022 × 10.000. Conferido com o resumo por município gerado no computador da pessoa: só diferem os 7 municípios com registros de epidemia.
- **s2rec** – S2iD, portarias de reconhecimento de SE/ECP 2013–2025 (exportação anual consolidada, 508 linhas); excluídas as de doenças infecciosas (199, quase todas COVID-19) → 309.
- **seegB, seegPc, seegVar, seegEne, seegAgro, seegMut, seegRes** – SEEG coleção 14.0, dados municipais, CO2e GWP-AR5. Emissões brutas = linhas "Emissão" (sem "Remoção" e sem "NCI"), ano 2025. Total do estado inclui a linha "NA (SP)": 155,5 Mt CO2e (energia 55,6 %, agropecuária 22,0 %, resíduos 11,6 %, mudança de uso da terra 8,1 %, processos industriais 2,7 %). Per capita com a população de 2022.

## Educação básica (09/12/2026)
- **idai, idaf, idem** – INEP, IDEB 2025 por município, rede "Pública" (divulgacao_anos_iniciais|anos_finais|ensino_medio_municipios_2025.zip, divulgados em 05/08/2026; baixados no navegador da pessoa em 10/12/2026 e conferidos: os valores de 2023 do arquivo novo são idênticos aos da versão anterior do atlas). Estado: IDEB oficial da rede pública de SP (divulgacao_regioes_ufs_ideb_2025): 6,5 nos anos iniciais e 5,2 nos anos finais; no ensino médio o INEP não divulga a rede pública por UF, então o estado é a média dos municípios ponderada pela população. Regiões: média ponderada pela população. Valores guardados em /mnt/project-files/atlas-sp/auditoria_2026-12-10/ideb2025_SP_rede_publica.csv.
- **tdiEf, tdiEm** – INEP, Taxa de Distorção Idade-Série 2025 (TDI_2025_MUNICIPIOS), localização Total, dependência Pública. Estado e regiões: média ponderada pela população.
- **abEf, abEm** – INEP, Taxas de Rendimento 2025 (tx_rend_municipios_2025), taxa de abandono, Total, Pública. Estado e regiões: média ponderada pela população. Valores em /mnt/project-files/atlas-sp/auditoria_2026-12-10/fluxo2025_SP_rede_publica.csv.

## Painéis (09/12/2026)
- "Meio ambiente e clima" dividido a pedido da pessoa: **amb** = Natureza e território; **qamb** = Qualidade ambiental (água, ar, áreas contaminadas, resíduos, VerdeAzul, MUNIC); **clima** = Mudanças climáticas e riscos.

### Auditoria de 10/12/2026 (segunda rodada)
- **rendOc** trocado da SIDRA 10299 (variável 13502, rendimento de todas as fontes) para a SIDRA 10289, variável 13536 (rendimento de todos os trabalhos dos ocupados com rendimento de trabalho), que é o que o rótulo diz. Estado: valor oficial (R$ 3.460,03).
- **RAIS**: o arquivo RAIS_ESTAB_PUB soma 55.316.614 vínculos no Brasil, o estoque de 31/12/2023 usado como base pela RAIS 2024 (57.132.156 em 31/12/2024, +1.815.542). Rótulos passaram de 2024 para 2023.
- **CAGED**: saldo de 2025 no estado = 300.261 nos microdados (inclui declarações fora do prazo e exclusões posteriores); o MTE anunciou 311.228 em jan./2026. Nota acrescentada.
- **IDEB 2025, distorção e abandono 2025**: atualizados (antes 2023 e 2024).
- **MUNIC 2025**: conselho, fundo, PSA e lei sobre clima atualizados (antes MUNIC 2020).
- **dsPrej**: valores do Atlas Digital são corrigidos pelo IGP-DI para dez./2022, não nominais.
- Conferidos sem diferença: Censo 2022 (SIDRA 9514, 10056, 10324, 10299), IDEB/TDI/abandono 2023–2024 contra os arquivos do INEP, Bolsa Família (capital: R$ 480.000.032 no Portal da Transparência, igual), IQR 2025 contra o PDF da CETESB (28 municípios sorteados), áreas contaminadas (4.680 em gerenciamento no cadastro), estações de ar contra o Apêndice 4 de 2025, VerdeAzul 2025–2026 (117 certificados e 88 qualificados, como a Semil), SGB (907 setores e 482.174 pessoas no WFS), Atlas Digital (2.788 registros de SP na base nacional), MUNIC 2020/2023 (todas as variáveis batem com a base do IBGE).
