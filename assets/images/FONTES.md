# Fontes das imagens

Fotos obtidas do perfil oficial [@cidadedacultura_](https://www.instagram.com/cidadedacultura_/) e do Google Maps ([Cidade da Cultura — Ponto de Memória da Caatinga](https://www.google.com/maps/place/Cidade+da+Cultura+-+Ponto+de+Mem%C3%B3ria+da+Caatinga./@-12.2164912,-38.9486042,17z/data=!3m1!4b1!4m6!3m5!1s0x7143852575077d7:0x90ea3e47ae56b6a!8m2!3d-12.2164912!4d-38.9486042!16s%2Fg%2F11b78pvww6)).

| Arquivo | Origem |
|---------|--------|
| `historia.jpg` | Foto do estabelecimento no Google Maps |

## Galeria “No palco” (linha do tempo)

Álbum por ano no site anterior Wix ([Agenda memória](https://cidadedacultura.wixsite.com/cidadedacultura/no-palco-da-cidade-da-cultura-2007-1)), espelhado em `assets/galeria-palco/{ano}/`.

Atualizar acervo e JSON:

```bash
node scripts/sync-palco-timeline.mjs
```

Após o download, `data/palco-timeline.json` aponta para os arquivos locais.