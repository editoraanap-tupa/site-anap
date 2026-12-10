# Fontes e método – camadas do Atlas Interativo de São Paulo (Agente B)

Instituto ANAP. Processamento em 08/12/2026. Todas as camadas estão em `data/camadas/` (GeoJSON, SIRGAS 2000 – EPSG:4674, equivalente ao WGS84 na escala do atlas, coordenadas com 5 casas decimais; 4 casas nas camadas de referência nacional) ou em `data/tiles/<id>/` (ladrilhos PNG de 1°×1°, nome `{lat sul}_{lon oeste}.png`, com `index.json` contendo bounds, legenda, fonte, data e resolução). O catálogo completo, com estilo e legenda sugeridos, está em `data/camadas/index.json`. Conforme pedido, **a imagem CBERS-4A (bCb) não foi incluída**.

Regra territorial: todas as camadas temáticas foram recortadas pelo limite do Estado de São Paulo (união da malha municipal IBGE 2022). Fora de SP entram só limites e nomes (Brasil, UFs e municípios vizinhos).

## Referências (ABNT)

- IBGE – INSTITUTO BRASILEIRO DE GEOGRAFIA E ESTATÍSTICA. **Malha de Setores Censitários do Censo Demográfico 2022 com atributos – São Paulo** (SP_setores_CD2022.gpkg). Rio de Janeiro: IBGE, 2024. Disponível em: https://ftp.ibge.gov.br/Censos/Censo_Demografico_2022/Agregados_por_Setores_Censitarios/malha_com_atributos/setores/gpkg/UF/SP/. Acesso em: 8 dez. 2026.
- IBGE. **Malha Municipal 2022** – São Paulo (API de Malhas Geográficas, v3). Disponível em: https://servicodados.ibge.gov.br/api/v3/malhas. Acesso em: 6 dez. 2026.
- IBGE. **Divisão Regional do Brasil em Regiões Geográficas Imediatas e Regiões Geográficas Intermediárias**: 2017. Rio de Janeiro: IBGE, 2017 (composição dos atributos CD_RGI/CD_RGINT da malha de setores 2022).
- IBGE. **Quadro geográfico de referência do Censo Demográfico 2022**: Unidades de Conservação (CGMAT:qg_2022_820_uc), Terras Indígenas (CGMAT:qg_2022_610_terraindigena__v02) e Territórios Quilombolas (CGMAT:qg_2022_620_territorioquilombola__v02). Serviço WFS. Disponível em: https://geoservicos.ibge.gov.br/geoserver/CGMAT/wfs. Acesso em: 8 dez. 2026.
- IBGE. **Base Cartográfica Contínua do Brasil, escala 1:250.000 – BC250, versão 2025**: trecho rodoviário, trecho ferroviário, trecho hidroviário, complexo portuário, complexo aeroportuário, pista de pouso, trecho de duto, estações geradoras de energia elétrica, hidrelétricas, cemitérios, extração mineral e cidades. Serviço WFS (CCAR:BC250_2025_*). Disponível em: https://geoservicos.ibge.gov.br/geoserver/wfs. Acesso em: 8 dez. 2026.
- IBGE. **Bacias Hidrográficas do Brasil – ottocodificação (BHB250)**, níveis 3 a 6. Serviço WFS (CREN:bacias_nivel_3 a CREN:bacias_nivel_6). Disponível em: https://geoservicos.ibge.gov.br/geoserver/CREN/wfs. Acesso em: 8 dez. 2026.
- IBGE. **Biomas e Sistema Costeiro-Marinho do Brasil**: compatível com a escala 1:250.000. Rio de Janeiro: IBGE, 2019. Serviço WFS CREN:lm_bioma_250. Acesso em: 8 dez. 2026.
- IBGE. **Mapa de Clima do Brasil**, escala 1:5.000.000. Rio de Janeiro: IBGE, 2002. Serviço WFS CREN:clima_5000. Acesso em: 8 dez. 2026.
- IBGE. **Banco de Dados de Informações Ambientais (BDiA)**: bases contínuas de Pedologia, Geologia, Geomorfologia e Vegetação, escala 1:250.000. Serviço WFS (BDIA:pedo_area, BDIA:geol_area, BDIA:geom_area, BDIA:vege_area). Disponível em: https://geoservicos.ibge.gov.br/geoserver/BDIA/wfs. Acesso em: 8 dez. 2026.
- EUROPEAN SPACE AGENCY. **Copernicus DEM GLO-30** (modelo digital de superfície, 1″ ≈ 30 m), distribuição em COG 1°×1°. 2021. Disponível em: https://copernicus-dem-30m.s3.amazonaws.com. Acesso em: 8 dez. 2026. © DLR e.V. 2010–2014 e © Airbus Defence and Space GmbH 2014–2018, fornecido no âmbito do programa Copernicus pela ESA.
- INSTITUTO NACIONAL DE PESQUISAS ESPACIAIS (INPE). Programa Queimadas. **Banco de Dados de Queimadas: focos de calor do satélite de referência (AQUA_M-T)**, arquivos anuais 2020–2025 e mensais 2026. São José dos Campos: INPE, 2026. Disponível em: https://dataserver-coids.inpe.br/queimadas/queimadas/focos/csv/. Acesso em: 6 dez. 2026 (extração do projeto: `atlas-sp/ambiente/bruto/inpe_focos_sp_satref_2020_2026.csv`).
- INPE. **PRODES Cerrado** e **PRODES Mata Atlântica**: incremento anual de desmatamento. TerraBrasilis/Programa BiomasBR. Disponível em: https://terrabrasilis.dpi.inpe.br/geoserver/ows. Acesso em: 6 dez. 2026 (extração do projeto: `atlas-sp/ambiente/bruto/prodes_*_sp_2016plus.geojson`).
- EUROPEAN SPACE AGENCY. **Copernicus Sentinel-2 MSI Nível 2A** (B04, B08, SCL), via Earth Search / sentinel-cogs (AWS Open Data); NDVI processado por município pelo Atlas SP (Agente 2, 06/12/2026).
- CREPANI, E. et al. **Sensoriamento remoto e geoprocessamento aplicados ao zoneamento ecológico-econômico e ao ordenamento territorial**. São José dos Campos: INPE, 2001 (INPE-8454-RPQ/722).
- RENNÓ, C. D. et al. HAND, a new terrain descriptor using SRTM-DEM: mapping terra-firme rainforest environments in Amazonia. **Remote Sensing of Environment**, v. 112, n. 9, p. 3469–3481, 2008.
- EMBRAPA. **Sistema Brasileiro de Classificação de Solos**. 5. ed. Brasília: Embrapa, 2018 (classes de relevo por declividade: 0–3, 3–8, 8–20, 20–45, 45–75 e > 75 %).
- COMISSÃO INTERNACIONAL DE ESTRATIGRAFIA (ICS). **International Chronostratigraphic Chart** (cores padrão dos períodos geológicos).

## Camadas produzidas

| id | Camada | Fonte | Tratamento | Arquivo (tamanho) |
|---|---|---|---|---|
| bDiv | Divisa municipal | IBGE, malha municipal 2022 | simplificação topológica de cobertura (80 m), atributos código/nome/RGI/RGInt | camadas/bDiv.json (0,95 MB) |
| bPer | Perímetro urbano (Censo) | malha de setores 2022, setores de situação urbana | união por município, simplificação 25 m, partes < 1 ha descartadas; **pode diferir da lei municipal** | camadas/bPer.json (2,5 MB) |
| bRgi / bRgint | Regiões imediatas (53) e intermediárias (11) | IBGE 2017, atributos da malha de setores 2022 | união da malha municipal simplificada; índice de cor para vizinhas | 0,30 MB / 0,15 MB |
| bFav | Favelas e comunidades urbanas (3.123) | malha de setores 2022, setores tipo 1 (CD_FCU) | união por FCU, simplificação 10 m | camadas/bFav.json (1,5 MB) |
| bBai | Bairros (2.170, em 58 municípios) | malha de setores 2022 (CD_BAIRRO) | união por bairro, simplificação 20 m | camadas/bBai.json (1,9 MB) |
| bUc | Unidades de Conservação (256) | IBGE, quadro do Censo 2022 (código CNUC) | recorte por SP, simplificação 30 m, PI/US | camadas/bUc.json (1,4 MB) |
| bTi | Terras Indígenas (20) | IBGE, quadro do Censo 2022 (base Funai) | recorte, simplificação 20 m | 0,05 MB |
| bQui | Territórios quilombolas (41) | IBGE, quadro do Censo 2022 (INCRA/ITESP) | recorte, simplificação 20 m | 0,12 MB |
| bRod | Rodovias | BC250 2025 | recorte, junção por sigla/jurisdição/pavimento/pistas, simplificação 40 m, 4 classes de desenho | camadas/bRod.json (3,3 MB) |
| bFer | Ferrovias | BC250 2025 | recorte, simplificação 30 m | 0,18 MB |
| bHdv | Hidrovias e portos | BC250 2025 | recorte | 0,03 MB |
| bAer | Aeroportos e pistas de pouso | BC250 2025 (helipontos excluídos) | só pontos dentro de SP | 0,03 MB |
| bGas | Dutos | BC250 2025 | recorte, simplificação 30 m | 0,03 MB |
| bEne | Usinas (49) | BC250 2025 | pontos | 0,01 MB |
| bCem | Cemitérios (855) | BC250 2025 | pontos | 0,09 MB |
| bMin | Extração mineral (adicional) | BC250 2025 | pontos | 0,02 MB |
| bLug | Sedes municipais (rótulos) | BC250 2025 | pontos de SP | 0,08 MB |
| bHidro | Rede hídrica oficial | BC250 2025 | **reuso** de atlas-sp/hidro_sp.json (não duplicado) | 7,7 MB (existente) |
| bBac / bSub / bMic | Bacias nível 4 / 5 / 6 | BHB250 | recorte por SP; lacunas da BHB250 preenchidas com o nível imediatamente superior (propriedade `niv`); simplificação topológica 100/80/60 m | 0,54 / 1,2 / 3,6 MB |
| bBio | Biomas | IBGE 2019, 1:250.000 | recorte, simplificação 80 m | 0,66 MB |
| bIbg | Zonas climáticas | IBGE 2002, 1:5.000.000 | recorte, simplificação 300 m | 0,07 MB |
| bSol | Solos (24 subordens) | BDiA pedologia | dissolvido por subordem (legenda_2), simplificação topológica 150 m, partes < 2 ha descartadas; cores iguais às dos PNGs municipais | camadas/bSol.json (6,0 MB) |
| bGeo | Geologia (187 unidades) | BDiA geologia | dissolvido por unidade; cor pelo período (ICS); 150 m | camadas/bGeo.json (7,1 MB) |
| bGeom | Geomorfologia (57 unidades) | BDiA geomorfologia | dissolvido por unidade; cor pela região geomorfológica; 150 m | camadas/bGeom.json (4,6 MB) |
| bVeg | Vegetação mapeada | BDiA vegetação | 14 classes (formações naturais e usos antrópicos) a partir de legenda_2; 150 m | camadas/bVeg.json (7,3 MB) |
| bFoc | Focos de calor 2020–2026 | INPE, satélite de referência | grade de 0,1° recortada por SP; contagem por ano (a2020…a2026), total e média 2020–2025 | camadas/bFoc.json (0,5 MB) |
| bDesm | Desmatamento PRODES 2016–2026 (adicional) | INPE PRODES Cerrado e Mata Atlântica | polígonos de desmatamento (sem reservatórios), simplificação 15 m | camadas/bDesm.json (3,8 MB) |
| bRel | Relevo sombreado | Copernicus DEM GLO-30 | média para 5″ (≈ 150 m), sol 315°/45°, exagero vertical ×2, 32 níveis de cinza | tiles/bRel (37 ladrilhos, 8,3 MB) |
| bDec | Declividade (classes Embrapa) | Copernicus DEM GLO-30 | gradiente na grade de 5″ com correção do cosseno da latitude | tiles/bDec (37, 2,0 MB) |
| bCur | Altitude para curvas de nível | Copernicus DEM GLO-30 | grade de 15″ (≈ 450 m) em codificação Terrarium; curvas calculadas no navegador | tiles/bCur (37, 4,5 MB) |
| bNdvi | NDVI, estiagem 2026 | Sentinel-2 L2A (PNGs municipais) | mosaico das classes fixas para 5″, pixel mais próximo | tiles/bNdvi (37, 3,5 MB) |
| bEro | Vulnerabilidade à erosão (estimativa) | Crepani et al. (PNGs municipais) | idem | tiles/bEro (37, 0,4 MB) |
| bHand | Suscetibilidade a inundação (estimativa) | HAND sobre MDS (PNGs municipais) | idem | tiles/bHand (37, 1,6 MB) |
| cBr / cUf / cMun | Brasil, UFs (nomes), 95 municípios vizinhos de MG, RJ, PR e MS | IBGE 2022 (malhas simplificadas do Atlas do Brasil) | só limites e nomes | 0,37 / 0,23 / 0,05 MB |
| bGrade | Grade de coordenadas | — | calculada no navegador | — |

Camadas que só existem na vista municipal (pacotes `atlas-sp/mun/`): malha de setores, distritos, FCU detalhada, temperatura de superfície (LST), APP estimada, microbacias do MDS, solos raster, grade UTM — listadas no `index.json` com `tipo: "pacote municipal"`.

## Método e observações

1. **Downloads WFS** (IBGE geoservicos): consultas por retângulo envolvente de SP (com paginação ordenada) e, no BDiA, por ladrilhos de 1°; feições repetidas entre ladrilhos foram eliminadas pelo identificador `id1` antes da união.
2. **Simplificação**: em projeção Policônica SIRGAS 2000 (EPSG:5880), em metros. Nas coberturas (municípios, regiões, bacias, BDiA) usou-se simplificação de cobertura (GEOS `coverage_simplify`), que mantém as divisas comuns sem lacunas nem sobreposições. Tolerâncias por camada na tabela acima; a vista estadual não substitui o detalhe municipal.
3. **Perímetro urbano**: união dos setores com SITUACAO = "Urbana" (códigos 1, 2 e 3 do Censo 2022). É a área urbana do Censo, que pode diferir do perímetro urbano legal.
4. **Bacias BHB250**: o nível 4 cobre 82,1 % do estado, o nível 5 43,2 % e o nível 6 48,5 % (interbacias sem polígono próprio e parte do litoral). As lacunas foram preenchidas pelo nível superior disponível (atributo `niv`); restam ≈ 3 % sem polígono na faixa litorânea.
5. **Relevo**: Copernicus DEM lido diretamente dos COGs (visões reduzidas), média para 5″ por ladrilho de 1°. É modelo de **superfície** (inclui copas e edificações). A declividade em grade de 150 m subestima encostas curtas e íngremes. Altitudes no estado: −106 a 2.762 m (valores negativos isolados em cavas e no litoral).
6. **Rasters dos pacotes municipais**: os PNGs de NDVI, erosão e HAND usam classes fixas no estado e foram mosaicados por cor da paleta (índice global) na grade de 5″, por amostragem do pixel mais próximo. Cobertura: NDVI 99,9 % da área; erosão 97,8 % (água excluída); HAND 24,1 % da área em alguma classe de suscetibilidade. **A temperatura de superfície (LST) não foi mosaicada**, porque cada PNG municipal tem escala de cor própria.
7. **Focos de calor**: célula de 0,1° (≈ 11 km), contagem por ano do satélite de referência; 2026 parcial (até 30/11/2026). Foco não é área queimada.
8. **Estimativas próprias** (erosão, inundação, APP, microbacias) estão marcadas como estimativa no índice e não substituem levantamentos oficiais (SGB/CPRM, Instituto Geológico, Defesa Civil).

## Limitações e fontes não acessíveis
- **UGRHI (22 unidades)**: não construída. sigrh.sp.gov.br, datageo.ambiente.sp.gov.br e CETESB não respondem a este ambiente (testado em 08/12/2026). Pendência: obter o shapefile oficial no DataGEO/SIGRH.
- **CNUC/MMA, Funai, INCRA, ANEEL/SIGEL, Infra S.A., ANA, IPHAN, CECAV, WorldClim, CHIRPS, Geofabrik e Overpass (OSM)**: inacessíveis (sem resposta em 08/12/2026). UCs, TIs e quilombos vêm do quadro geográfico do IBGE para o Censo 2022 (mesmas bases oficiais, data de referência 2022); usinas, ferrovias, hidrovias, aeroportos e dutos vêm da BC250 2025 (cobertura menor que a dos cadastros setoriais: p. ex., só 9 complexos aeroportuários e 49 usinas em SP).
- Não construídas por isso: cobertura e uso (MapBiomas), espécies ameaçadas, temperatura do ar/chuva/estação seca/chuva recente/MODIS, ilha de calor estadual, mapa-base e ruas OSM, rede hídrica detalhada, aterros, faces de logradouros (estadual), microbacias urbanas ANA, nascentes, sítios arqueológicos, cavernas, outorgas, assentamentos. Lista com motivos em `index.json → nao_construidas`.
- Escalas 1:250.000 (BC250, BHB250, BDiA): limites aproximados (dezenas a centenas de metros); não usar para decisão em lote.
- A vegetação do BDiA reflete as imagens de cada folha de mapeamento (datas variadas) e não o uso atual.

---

# Camadas de meio ambiente adicionadas (Agente G, 08/12/2026)

Objetivo: reproduzir para o Estado de São Paulo o painel de meio ambiente do atlas de Mato Grosso. Definições prontas para a interface em `data/camadas/ambiente.json` (uma entrada por camada nova, com grupo "Mapa temático – …", legenda/rampa, opacidade e `exclusivo`); as mesmas camadas foram acrescentadas a `data/camadas/index.json`. Camadas do modelo de MT que **já existiam** e não foram refeitas: NDVI (bNdvi), vegetação mapeada (bVeg), biomas (bBio), solos (bSol), geologia (bGeo), geomorfologia (bGeom), zonas climáticas (bIbg), focos de calor (bFoc, inclui 2025), erosão (bEro), declividade (bDec), relevo sombreado (bRel), curvas de nível (bCur), UCs (bUc), TIs (bTi), rede hídrica BC250 (bHidro), bacias/sub-bacias/microbacias (bBac/bSub/bMic), cemitérios (bCem), perímetro urbano (bPer), bairros (bBai).

## Referências (ABNT)

- IBGE – INSTITUTO BRASILEIRO DE GEOGRAFIA E ESTATÍSTICA. **Monitoramento da Cobertura e Uso da Terra do Brasil**: série revisada 2000–2020 – São Paulo, 2020 (grade estatística de 1 km²). Serviço WFS CREN:Cobertura_uso_terra_2020_SP_serie_revisada. Rio de Janeiro: IBGE. Disponível em: https://geoservicos.ibge.gov.br/geoserver/ows. Acesso em: 08/12/2026.
- ZANAGA, D. et al. **ESA WorldCover 10 m 2021 v200**. [S. l.]: European Space Agency, 2022. DOI: 10.5281/zenodo.7254221. Distribuição: AWS Open Data, s3://esa-worldcover (https://esa-worldcover.s3.eu-central-1.amazonaws.com/v200/2021/map/). Acesso em: 08/12/2026.
- IBGE. **Contas de Ecossistemas: Espécies Ameaçadas de Extinção no Brasil** – grades de fauna e flora ameaçadas, referência 2014 (Portarias MMA n.º 443, 444 e 445/2014). Rio de Janeiro: IBGE, 2020. Serviço WFS CREN:CEA_CE_especies_ameacadas_fauna_2014 e CREN:CEA_CE_especies_ameacadas_flora_2014. Disponível em: https://geoservicos.ibge.gov.br/geoserver/ows. Acesso em: 08/12/2026.
- HERSBACH, H. et al. The ERA5 global reanalysis. **Quarterly Journal of the Royal Meteorological Society**, v. 146, n. 730, p. 1999–2049, 2020. Dados: COPERNICUS CLIMATE CHANGE SERVICE (C3S). ERA5, temperatura do ar a 2 m, 6-horária, 0,25°, via **ARCO-ERA5** (Google Cloud Public Datasets, gs://gcp-public-data-arco-era5/ar/1959-2022-6h-1440x721.zarr). Disponível em: https://storage.googleapis.com/gcp-public-data-arco-era5/. Acesso em: 08/12/2026.
- XIE, P. et al. **NOAA Climate Data Record (CDR) of CPC Morphing Technique (CMORPH) High Resolution Global Precipitation Estimates**, versão 1.0 (diária, 0,25°, ajustada a pluviômetros). NOAA National Centers for Environmental Information, 2019. DOI: 10.25921/w9va-q159. Distribuição: AWS Open Data, s3://noaa-cdr-precip-cmorph-pds. Acesso em: 08/12/2026.
- U.S. GEOLOGICAL SURVEY. **Landsat 8–9 OLI/TIRS Collection 2 Level-2 Science Products** (temperatura de superfície ST_B10 e QA_PIXEL), cenas de 01/08/2026 a 31/10/2026. Distribuição: Microsoft Planetary Computer (coleção landsat-c2-l2), https://planetarycomputer.microsoft.com. Acesso em: 08/12/2026.
- EUROPEAN SPACE AGENCY. **Copernicus DEM GLO-30** (já citado acima), usado aqui para o ajuste da temperatura do ar pela altitude (ladrilhos de altitude bCur, 15″).

## Camadas produzidas

| id | Camada | Fonte | Tratamento | Arquivo (tamanho) |
|---|---|---|---|---|
| bCobIbge | Cobertura e uso da terra – IBGE (2020) | IBGE, Monitoramento da Cobertura e Uso da Terra, SP 2020 | 248.211 células de 1 km² rasterizadas a 15″ (≈ 450 m), 11 classes oficiais | tiles/bCobIbge (37, 0,14 MB) |
| bCob | Cobertura e uso da terra – ESA WorldCover (2021) | ESA WorldCover 10 m v200 | COGs lidos pelas visões reduzidas e reamostrados pela moda a 5″ (≈ 150 m), 9 classes | tiles/bCob (37, 1,6 MB) |
| bAme | Espécies ameaçadas (fauna + flora) | IBGE, Contas de Ecossistemas, lista MMA 2014 | 136 células de ≈ 0,5° recortadas por SP; soma fauna + flora, com VU/EN/CR | camadas/bAme.json (0,08 MB) |
| bTar | Temperatura média anual do ar, normal 1991–2020 | ERA5 (ARCO-ERA5) + Copernicus DEM | média de 5.760 campos (00/06/12/18 UTC, dias 4/11/18/25 de cada mês, 1991–2020); interpolação bilinear e correção pela altitude (6,0 °C/1.000 m) a 15″; classes de 1 °C | tiles/bTar (37, 0,15 MB) |
| bTarIso | Isotermas (1 °C) | idem | campo de bTar suavizado (gaussiano, ≈ 3 km), curvas de 1 °C, simplificação ≈ 200 m | camadas/bTarIso.json (0,12 MB) |
| bTsf | Temperatura da superfície – mediana da estiagem 2026 | Landsat 8/9 C2 L2 | 227 cenas (ago.–out./2026), máscara de nuvem/sombra (QA_PIXEL), visão de 240 m, reprojeção a 15″ e mediana por pixel (mediana de 7 observações); classes fixas de 3 °C | tiles/bTsf (37, 0,32 MB) |
| bChu | Chuva média anual 1998–2025 | NOAA CMORPH CDR | 10.408 arquivos diários; média mensal por ano e climatologia 1998–2025; interpolação cúbica de 0,25° para 1′ só para exibição | tiles/bChu (37, 0,04 MB) — **substituída pelo CHIRPS v3.0 em 08/12/2026 (ver abaixo)** |
| bSec | Estação seca (meses < 60 mm) | NOAA CMORPH CDR | número de meses da climatologia 1998–2025 abaixo de 60 mm | tiles/bSec (37, 0,04 MB) — **substituída pelo CHIRPS v3.0 em 08/12/2026 (ver abaixo)** |
| bChr | Chuva recente (jul./2025–jun./2026) | NOAA CMORPH CDR | total dos 12 meses mais recentes publicados | tiles/bChr (37, 0,04 MB) — **substituída pelo CHIRPS v3.0 em 08/12/2026 (ver abaixo)** |

Total novo: ≈ 2,5 MB. Scripts: `atlas-sp/interativo_scripts/ambiente/` (projeto).

## Observações e conferências

1. **Temperatura do ar**: valores conferidos com normais climatológicas do INMET 1991–2020 (São Paulo-Mirante 20,0 °C estimado; Campinas 21,6 °C; Presidente Prudente 23,4 °C; Franca 20,8 °C). No litoral pode ficar ≈ 1 °C acima (Santos 23,3 °C). É estimativa por reanálise, não interpolação de estações como o WorldClim (inacessível).
2. **Chuva (CMORPH, 0,25°)**: suaviza a chuva orográfica (Serra do Mar e Mantiqueira, que passam de 3.000 mm/ano em postos) e fica ≈ 10–15 % abaixo dos postos no interior (ex.: Campinas ≈ 1.200 mm contra ≈ 1.400 mm). Os padrões regionais (litoral sul mais chuvoso, interior com 4–6 meses secos) são coerentes. A chuva recente mostra o período jul./2025–jun./2026 em média ≈ 25 % abaixo de 1998–2025.
3. **Temperatura de superfície**: mediana de datas diferentes conforme a faixa de órbita; pode haver leves emendas. Diferente dos PNGs municipais (escala de cor por município), aqui a escala é única para o estado.
4. **Espécies ameaçadas**: contagem de espécies cuja área de distribuição cobre a célula (não são registros de ocorrência). Lista oficial de 2014; a lista de 2022 (Portaria MMA 148/2022) ainda não tem grade do IBGE.
5. **Cobertura e uso**: o IBGE (oficial, 1 km², 2020) e o WorldCover (global, 10 m, 2021) usam legendas diferentes e não devem ser comparados classe a classe. MapBiomas, preferível, nega acesso anônimo.

## Ainda não construídas (testado em 08/12/2026)

MapBiomas (403), MODIS LST "variação no ano" (NASA e armazenamento MODIS do Planetary Computer inacessíveis), WorldClim/CHIRPS originais e registros GBIF (construídos depois pelo agente H, abaixo), geologia por tipo de rocha (campos de litologia vazios no BDiA), aterros e lixões e sítios arqueológicos (construídos depois pelo agente H, abaixo), cavernas (ICMBio/CECAV sem arquivo acessível), nascentes e APP em versão estadual (só pacotes municipais). Detalhes em `index.json → nao_construidas`.

---

# Camadas adicionadas com os dados originais (Agente H, 08/12/2026)

Dados brutos baixados no computador do usuário em 08/12/2026 (servidores bloqueados para o ambiente de processamento) e convertidos aqui. As camadas de chuva **bChu, bSec e bChr mantêm o id**, mas o conteúdo passou do NOAA CMORPH (0,25°) para o CHIRPS v3.0 (0,05°). Scripts: `atlas-sp/interativo_scripts/ambiente2/` (projeto).

## Referências (ABNT)

- FUNK, C. et al. The climate hazards infrared precipitation with stations – a new environmental record for monitoring extremes. **Scientific Data**, v. 2, 150066, 2015. DOI: 10.1038/sdata.2015.66. Dados: CLIMATE HAZARDS CENTER (UCSB). **CHIRPS – Climate Hazards Center InfraRed Precipitation with Station data**, versão 3.0, mensal, 0,05° (arquivos chirps-v3.0.AAAA.MM.tif, 1991.01 a 2026.10). Santa Barbara: University of California. Disponível em: https://data.chc.ucsb.edu/products/CHIRPS/v3.0/monthly/global/tifs/. Acesso em: 08/12/2026. (A versão 2.0 foi retirada do servidor; usada a 3.0.)
- FICK, S. E.; HIJMANS, R. J. WorldClim 2: new 1-km spatial resolution climate surfaces for global land areas. **International Journal of Climatology**, v. 37, n. 12, p. 4302–4315, 2017. DOI: 10.1002/joc.5086. Dados: **WorldClim 2.1**, clima histórico 1970–2000, temperatura média mensal, 2,5′ (wc2.1_2.5m_tavg.zip). Disponível em: https://geodata.ucdavis.edu/climate/worldclim/2_1/base/wc2.1_2.5m_tavg.zip. Acesso em: 08/12/2026 (cópia baixada em 30/10/2026, recortada em 08/12/2026).
- GBIF.ORG. **GBIF Occurrence Search** (API v1, busca de ocorrências; não é um download com DOI). Consulta: https://api.gbif.org/v1/occurrence/search?gadmGid=BRA.25_1&hasCoordinate=true&hasGeospatialIssue=false&iucnRedListCategory=CR&iucnRedListCategory=EN&iucnRedListCategory=VU&year=<faixa>. Acesso em: 08/12/2026. Citar como “GBIF.org (08/12/2026) GBIF Occurrence Search”. Categorias: IUCN. **The IUCN Red List of Threatened Species** (categorias globais atribuídas pela GBIF a cada espécie). Para publicação científica, a GBIF recomenda gerar um download oficial com DOI (conta gratuita) com o mesmo filtro.
- INSTITUTO DO PATRIMÔNIO HISTÓRICO E ARTÍSTICO NACIONAL (IPHAN). **Sistema Integrado de Conhecimento e Gestão (SICG)** – bens arqueológicos georreferenciados, camadas SICG:sitios (pontos) e SICG:sitios_pol (polígonos), filtro co_iphan LIKE 'SP%'. GeoServer WFS 1.0.0. Brasília: IPHAN. Disponível em: https://geoserver.iphan.gov.br/geoserver/ows. Acesso em: 08/12/2026.
- OPENSTREETMAP CONTRIBUTORS. **OpenStreetMap**. Extrato regional Geofabrik “sudeste-261207.osm.pbf” (dados de 07/12/2026), recortado pelo limite estadual do IBGE; etiquetas landuse=landfill, waterway=river e waterway=stream. Licença Open Database License (ODbL) 1.0. Disponível em: https://download.geofabrik.de/south-america/brazil/sudeste-261207.osm.pbf. Acesso em: 08/12/2026. Atribuição no mapa: “© colaboradores do OpenStreetMap”.
- IBGE. **API de Malhas Territoriais v3** – limite do Estado de São Paulo, qualidade máxima (recorte do OSM). Disponível em: https://servicodados.ibge.gov.br/api/v3/malhas/estados/35. Acesso em: 08/12/2026.

## Camadas produzidas

| id | Camada | Fonte | Tratamento | Arquivo (tamanho) |
|---|---|---|---|---|
| bChu | Chuva média anual (1991–2020) – **substitui o CMORPH** | CHIRPS v3.0 | soma das 12 médias mensais 1991–2020 (0,05°); oceano preenchido pelo vizinho mais próximo; interpolação **bilinear** para 30″ (≈ 0,9 km) **só para exibição**; 10 classes de 1.200 a 3.000 mm | tiles/bChu (37, 0,06 MB) |
| bSec | Estação seca – meses < 60 mm – **substitui o CMORPH** | CHIRPS v3.0 | contagem dos meses da climatologia abaixo de 60 mm no dado original (sem interpolação; degraus de 0,05°) | tiles/bSec (37, 0,04 MB) |
| bChr | Chuva recente nov./2025–out./2026 – **substitui o CMORPH (jul./2025–jun./2026)** | CHIRPS v3.0 | soma das bandas 2025.11 a 2026.10 (últimos 12 meses completos; o arquivo vai de 2025.07 a 2026.10); mesmas classes de bChu | tiles/bChr (37, 0,06 MB) |
| bChrA | Anomalia da chuva recente (%) – **nova** | CHIRPS v3.0 | (total 12 meses ÷ média anual 1991–2020 − 1) × 100, na grade original, depois bilinear; 9 classes de −30 % a +30 % | tiles/bChrA (37, 0,05 MB) |
| bTarW | Temperatura média do ar (WorldClim 2.1, 1970–2000) – **nova, primeira da lista** | WorldClim 2.1, 2,5′ | média das 12 bandas mensais; bilinear para 30″ só para exibição; sem correção adicional pela altitude; mesmas classes de 1 °C de bTar | tiles/bTarW (37, 0,05 MB) |
| bTarWIso | Isotermas WorldClim (1 °C) – **nova** | idem | campo de 30″ suavizado (gaussiano σ = 2 px), curvas de 1 °C, simplificação ≈ 200 m, recorte estadual | camadas/bTarWIso.json (0,10 MB) |
| bAmeG | Espécies ameaçadas registradas (GBIF, IUCN) – **nova** (bAme do IBGE mantida) | GBIF, busca pela API | 25.398 registros lidos; 1.160 com incerteza > 20 km excluídos; 24.167 agregados em 1.039 células de 0,1° (recortadas pelo limite): espécies distintas (tot), registros (reg), CR/EN/VU, animais/plantas/fungos, anos | camadas/bAmeG.json (0,26 MB) |
| bArqG | Sítios arqueológicos (IPHAN/SICG) – contagem em células de 10 km – **nova** (grupo Patrimônio) | IPHAN, SICG | 1.731 sítios únicos por código IPHAN (os 1.124 polígonos são todos de sítios também presentes como ponto; usado o ponto); grade de 10 km na projeção equivalente de Albers (SIRGAS 2000), recortada pelo limite; 7 sítios no mar/fora do estado sem célula | camadas/bArqG.json (0,14 MB) |
| bAte | Aterros e lixões mapeados (OSM) – **nova** | OSM (Geofabrik) | 103 feições landuse=landfill (102 polígonos, ≈ 1.946 ha, + 1 ponto; a única relação em linhas foi poligonizada); cada polígono também recebe um ponto central para a vista estadual; tipo pelo nome | camadas/bAte.json (0,07 MB) |
| bHosm | Rede hídrica detalhada (OSM) – **nova, versão leve** | OSM (Geofabrik) | todos os rios (6.932 trechos) + córregos com nome (14.709 de 75.318); trechos de mesmo nome unidos; simplificação ≈ 20 m (rios) e ≈ 30 m (córregos); 4 casas decimais | camadas/bHosm.json (5,12 MB) |

Total novo no site: ≈ 5,8 MB (bChu/bSec/bChr apenas trocaram de conteúdo, ≈ 0,15 MB).

**Não publicada (decisão pendente):** camada com a localização exata dos 1.731 sítios arqueológicos (pontos; para os que só tivessem polígono seria usado o centroide) preparada fora do site, sem registro no index.json, por causa do risco de saque. A recomendação do próprio README dos dados é generalizar (município ou grade), como em bArqG.

## Observações e conferências

1. **Temperatura – WorldClim × ERA5 (bTar) por cidade** (°C; altitude do Copernicus DEM; chuva CHIRPS em mm):

| Cidade | Alt. (m) | WorldClim 1970–2000 | ERA5 ajustado 1991–2020 | Diferença | Chuva 1991–2020 | Chuva nov./25–out./26 |
|---|---|---|---|---|---|---|
| São Paulo (Mirante de Santana) | 765 | 19,1 | 20,2 | -1,1 | 1.624 | 1.565 |
| Campinas | 681 | 20,2 | 21,5 | -1,2 | 1.507 | 1.754 |
| Presidente Prudente | 460 | 23,0 | 23,2 | -0,2 | 1.404 | 1.572 |
| Franca | 995 | 20,0 | 21,0 | -1,0 | 1.712 | 1.791 |
| Tupã | 525 | 21,3 | 22,9 | -1,6 | 1.462 | 1.622 |
| Campos do Jordão | 1618 | 13,4 | 15,7 | -2,3 | 1.794 | 1.927 |
| Santos | 6 | 22,6 | 23,3 | -0,7 | 2.120 | 2.212 |
| Ribeirão Preto | 546 | 22,4 | 23,5 | -1,1 | 1.570 | 1.639 |
| Sorocaba | 559 | 19,4 | 21,6 | -2,2 | 1.371 | 1.700 |
| Registro | 20 | 22,5 | 22,4 | 0,1 | 1.804 | 1.701 |

   O WorldClim fica em geral 1–1,5 °C abaixo do ERA5 ajustado. Parte é o período (1970–2000 × 1991–2020; o aquecimento no Sudeste entre esses períodos é de ≈ 0,5–0,8 °C) e parte é método: o ERA5 foi corrigido pela altitude com gradiente fixo de 6 °C/km e tende a ficar quente nas serras (Campos do Jordão 15,7 °C contra ≈ 14 °C na estação do INMET, valor aproximado); o WorldClim acompanha melhor as serras, mas a diferença passa de 1,5 °C em alguns pontos do interior (Sorocaba 19,4 × 21,6 °C; Tupã 21,3 × 22,9 °C), o que sugere WorldClim frio ali (poucas estações na interpolação) e não só efeito do período. Referências aproximadas das normais INMET 1991–2020 (conferir no portal do INMET antes de citar): São Paulo-Mirante ≈ 20,0 °C; Campinas ≈ 21,6 °C; Presidente Prudente ≈ 23,4 °C; Franca ≈ 20,8 °C. Nessas estações o ERA5 ajustado fica a ±0,3 °C e o WorldClim 0,4–1,4 °C abaixo, coerente com o período mais antigo. Por isso as duas cartas ficam disponíveis, com o WorldClim primeiro (é a fonte do atlas de MT).
2. **Chuva CHIRPS × CMORPH**: o CHIRPS (5,5 km) mostra bem a chuva orográfica da Serra do Mar (2.000–3.900 mm) e do Vale do Ribeira, que o CMORPH (28 km) suavizava, e fica mais perto dos postos do interior (Campinas ≈ 1.500 mm; o CMORPH dava ≈ 1.200). Mediana no estado ≈ 1.450 mm.
3. **Chuva recente**: nov./2025–out./2026 foi em média **+14 %** em relação a 1991–2020 (≈ 78 % da área acima de +5 %; só ≈ 2 % abaixo de −5 %, no norte do estado, Vale do Paraíba e litoral sul). O período anterior do CMORPH (jul./2025–jun./2026) era ≈ 25 % abaixo de 1998–2025: períodos, fontes e normais diferentes; os meses recentes de ambas as bases podem ser revistos.
4. **Estação seca (CHIRPS)**: 3 meses secos em ≈ 49 % da área; 4–6 meses no norte/noroeste; nenhum no litoral e na Serra do Mar.
5. **GBIF**: a contagem reflete o esforço de amostragem (Grande São Paulo, Serra do Mar, Vale do Ribeira e Campinas concentram registros; o oeste aparece vazio em boa parte) e não a distribuição real das espécies. 399 das 1039 células têm uma só espécie. Categorias globais da IUCN, não a lista nacional (Portaria MMA 148/2022) nem a estadual de SP. Ficaram fora ≈ 914 registros sem ano (a busca foi feita por faixas de ano por causa do bloqueio HTTP 429) e 71 registros que caem em células fora do limite estadual.
6. **IPHAN**: o cadastro georreferenciado do SICG não inclui todos os sítios do antigo CNSA; a concentração de células reflete também onde houve licenciamento ambiental (hidrelétricas do Paranapanema e do Paraná, obras viárias, mineração). Nove registros caem fora do território (naufrágios no mar e um ponto em MG, provável erro do cadastro).
7. **Aterros e lixões (OSM)**: lista incompleta, sem validação oficial; muitos municípios não têm o aterro mapeado. Os tipos vêm só do nome no OSM. Não inclui amenity=waste_disposal (caçambas/contêineres).
8. **Rede hídrica OSM**: o motor do atlas (atlas.js) carrega cada camada vetorial estadual de uma vez e desenha todas as feições em qualquer zoom (não há ladrilhos vetoriais nem visibilidade por zoom). Por isso só entram rios e córregos com nome (≈ 5,12 MB). Para o detalhe completo foram gerados, fora do site, 37 ladrilhos GeoJSON de 1°×1° com todos os córregos (simplificação ≈ 15 m, 5 casas; total ≈ 21,0 MB, maior 2,7 MB); falta no atlas.js um tipo de camada “ladrilhos vetoriais” que carregue só os ladrilhos visíveis a partir de um certo zoom.

## Ainda não construídas (08/12/2026)

MapBiomas (bucket público nega acesso anônimo; exige conta GEE ou a Plataforma, com login), cavernas CANIE/CECAV (acesso com login ou pedido por e-mail), WorldClim precipitação e versão de 30″ (servidor fora do ar), localização exata dos sítios arqueológicos (decisão pendente) e todos os córregos do OSM (falta suporte a ladrilhos vetoriais). Detalhes em `index.json → nao_construidas`.

## Qualidade da água dos rios (09/12/2026)

| id | Camada | Fonte | Processamento | Arquivo |
|---|---|---|---|---|
| bIqa | Qualidade da água dos rios (IQA, CETESB) – **nova** | CETESB, Rede Básica de Monitoramento das Águas Interiores: PONTOS_REDE_BASICA_QASUPER.xlsx (dado de 2023) e BASE_DADOS_REDE_BASICA_QASUPER (resultados analíticos 1978–2024, aba 2017_2024); Relatório de Qualidade das Águas Interiores 2023, Apêndice M (médias anuais oficiais do IQA 2018–2023); Relatório 2024 (distribuição oficial das classes, usada na conferência). Baixados no computador da pessoa em 09/12/2026 (o site da CETESB bloqueia o servidor). | 554 pontos com IQA. IQA 2024 = média das campanhas com as 9 variáveis completas (mín. 3 campanhas), pesos e curvas do IQA-CETESB; OD em % de saturação com altitude do Copernicus DEM GLO-90; temperatura com ΔT = 0; N total = Kjeldahl + nitrato + nitrito; DBO estimada pelo COT (medido no lugar da DBO desde 2020) com ln(DBO) = −0,1568 + 0,9086 ln(COT), ajustada em 10.940 amostras com as duas medidas (r = 0,74). Conferência: em 2023, 98 % dos pontos ficam a ≤ 3 da média oficial e 97 % na mesma classe; em 2024 a distribuição (Ótima 8 %, Ótima+Boa+Regular 75 %, Ruim+Péssima 25 %, Péssima 7 %) coincide com a do Relatório 2024 (7 %, 74 %, 26 %, 8 %). 37 pontos sem média de 2024 (menos de 3 campanhas completas) aparecem em cinza. Clique no ponto abre a ficha com a série 2018–2024. | camadas/bIqa.json (0,23 MB) |

## Áreas contaminadas e reabilitadas (09/12/2026)

| id | Camada | Fonte | Processamento | Arquivo |
|---|---|---|---|---|
| bAc | Áreas contaminadas e reabilitadas (CETESB) – **nova** | CETESB / Semil, Cadastro de Áreas Contaminadas e Reabilitadas do Estado de São Paulo, serviço SIGAM (mapas.semil.sp.gov.br), baixado no computador da pessoa em 09/12/2026. | 7.374 áreas com coordenada corrigida (LatCorrigida/LonCorrigida). Classes pela situação no cadastro: contaminada com risco confirmado (840), sob investigação (841), em remediação (1.053), em reutilização (443), em monitoramento para encerramento (1.503), reabilitada para o uso declarado (2.694). Ficha com atividade, endereço, contaminantes, meios impactados, fonte da contaminação, medidas de remediação e UGRHI. | camadas/bAc.json (3,5 MB) |

## Qualidade do ar (09/12/2026)

| id | Camada | Fonte | Processamento | Arquivo |
|---|---|---|---|---|
| bAr | Qualidade do ar: estações da CETESB – **nova** | CETESB, Qualidade do Ar no Estado de São Paulo 2025 (Série Relatórios, 2026), Apêndice 4 (Tabelas A, B, C, D, G e I: médias anuais, máximas e ultrapassagens de 2024 e 2025 por estação) e Apêndice 1 (localização); planilha e camada KMZ das estações de qualidade do ar da CETESB (2023, UTM SIRGAS 2000 convertida para graus). Baixados no computador da pessoa em 09/12/2026 (o site da CETESB bloqueia o servidor). | 66 estações (redes automática e manual) com dados em 2024 ou 2025; nomes do relatório casados com a planilha; Perus e Santa Gertrudes-Jd. Luciana com coordenadas do Apêndice 1. Cor = pior situação entre as médias anuais de 2025 de MP10, MP2,5 e NO₂ que têm representatividade anual, frente ao Decreto Estadual nº 59.113/2013 (MP10 20/30/35; MP2,5 10/15/17; NO₂ 40/45/50 µg/m³ = PF/MI3/MI2). Conferência com o texto do relatório: na RMSP, 13 estações de MP10 com representatividade, 11 atendem à MI3, nenhuma acima da MI2 e nenhuma no PF; na Baixada, Guarujá-Vicente de Carvalho e Cubatão-Vila Parisi acima da MI2. Resultado: 8 PF, 34 MI3, 9 MI2, 10 acima da MI2, 5 sem média representativa. Ozônio na ficha: dias acima do padrão de 8 h (130 µg/m³) e máxima de 8 h. | camadas/bAr.json |

## Riscos (09/12/2026)

| id | Camada | Fonte | Processamento | Arquivo |
|---|---|---|---|---|
| bRisco | Áreas de risco geológico (SGB): setores – **nova** | Serviço Geológico do Brasil, Setorização de Áreas de Risco Geológico, WFS público geoservicos.sgb.gov.br (camada gestao-territorial:risco_geologico, filtro uf = SP), baixado no computador da pessoa em 09/12/2026. | 907 setores (730 risco alto, 177 muito alto) em 102 municípios, mapeados de 2012 a 2026. Ponto = centroide do polígono; cor = tipologia principal (tipolo_g1). Ficha com tipologias, local, edificações/domicílios/pessoas, vulnerabilidade, descrição (até 600 caracteres) e intervenções sugeridas (até 420). Municípios casados pelo nome. | camadas/bRisco.json |
| bRiscoA | Áreas de risco geológico (SGB): polígonos – **nova** | idem | Contornos dos 907 setores, cor pelo grau de risco. | camadas/bRiscoA.json |
