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
| bChu | Chuva média anual 1998–2025 | NOAA CMORPH CDR | 10.408 arquivos diários; média mensal por ano e climatologia 1998–2025; interpolação cúbica de 0,25° para 1′ só para exibição | tiles/bChu (37, 0,04 MB) |
| bSec | Estação seca (meses < 60 mm) | NOAA CMORPH CDR | número de meses da climatologia 1998–2025 abaixo de 60 mm | tiles/bSec (37, 0,04 MB) |
| bChr | Chuva recente (jul./2025–jun./2026) | NOAA CMORPH CDR | total dos 12 meses mais recentes publicados | tiles/bChr (37, 0,04 MB) |

Total novo: ≈ 2,5 MB. Scripts: `atlas-sp/interativo_scripts/ambiente/` (projeto).

## Observações e conferências

1. **Temperatura do ar**: valores conferidos com normais climatológicas do INMET 1991–2020 (São Paulo-Mirante 20,0 °C estimado; Campinas 21,6 °C; Presidente Prudente 23,4 °C; Franca 20,8 °C). No litoral pode ficar ≈ 1 °C acima (Santos 23,3 °C). É estimativa por reanálise, não interpolação de estações como o WorldClim (inacessível).
2. **Chuva (CMORPH, 0,25°)**: suaviza a chuva orográfica (Serra do Mar e Mantiqueira, que passam de 3.000 mm/ano em postos) e fica ≈ 10–15 % abaixo dos postos no interior (ex.: Campinas ≈ 1.200 mm contra ≈ 1.400 mm). Os padrões regionais (litoral sul mais chuvoso, interior com 4–6 meses secos) são coerentes. A chuva recente mostra o período jul./2025–jun./2026 em média ≈ 25 % abaixo de 1998–2025.
3. **Temperatura de superfície**: mediana de datas diferentes conforme a faixa de órbita; pode haver leves emendas. Diferente dos PNGs municipais (escala de cor por município), aqui a escala é única para o estado.
4. **Espécies ameaçadas**: contagem de espécies cuja área de distribuição cobre a célula (não são registros de ocorrência). Lista oficial de 2014; a lista de 2022 (Portaria MMA 148/2022) ainda não tem grade do IBGE.
5. **Cobertura e uso**: o IBGE (oficial, 1 km², 2020) e o WorldCover (global, 10 m, 2021) usam legendas diferentes e não devem ser comparados classe a classe. MapBiomas, preferível, nega acesso anônimo.

## Ainda não construídas (testado em 08/12/2026)

MapBiomas (403), MODIS LST "variação no ano" (NASA e armazenamento MODIS do Planetary Computer inacessíveis), WorldClim/CHIRPS originais (servidores inacessíveis; substituídos), registros GBIF (api.gbif.org inacessível; substituído pela grade do IBGE), geologia por tipo de rocha (campos de litologia vazios no BDiA), aterros e lixões (OSM/CETESB inacessíveis; BC250 sem depósitos em SP), sítios arqueológicos (IPHAN inacessível), cavernas (ICMBio/CECAV sem arquivo acessível), nascentes e APP em versão estadual (só pacotes municipais). Detalhes em `index.json → nao_construidas`.
