# MRI - Mapa de Riscos Interativo

Sistema web desenvolvido para consulta de Mapas de Risco, Equipamentos de Proteção Individual (EPIs), Procedimentos Operacionais e Reporte de Riscos em embarcações offshore.

O projeto foi desenvolvido com foco em organização das informações, facilidade de navegação e escalabilidade, permitindo que cada embarcação possua sua própria estrutura de dados independente.

---

## Funcionalidades

- Consulta do Mapa de Riscos por embarcação
- Visualização dos setores da embarcação
- Identificação dos riscos presentes em cada área
- Consulta dos EPIs obrigatórios e condicionais
- Consulta detalhada de cada EPI
- Pesquisa de EPIs por área ou equipamento
- Consulta de procedimentos operacionais
- Formulário para reporte de riscos
- Sistema de autenticação por embarcação utilizando senha
- Estrutura preparada para múltiplas embarcações

---

## Tecnologias utilizadas

- HTML5
- CSS3
- JavaScript (Vanilla)
- JSON como banco de dados local

---

## Estrutura do Projeto

```text
PROJETO MRI 1.2/

CSS/
data/
img/
fonts/
js/

index.html
mapaRisco.html
epi.html
procedimento.html
reportarRisco.html
```

---

## Estrutura dos dados

Cada embarcação possui seu próprio diretório de dados.

Exemplo:

```text
data/
│
├── barcos.json
├── epiData.json
├── procedimentosData.json
│
└── barcos/
    ├── barco01/
    │   ├── decksData.json
    │   └── maps/
    │
    ├── barco02/
    │   ├── decksData.json
    │   └── maps/
    │
    └── ...
```

Essa organização permite que cada embarcação possua:

- setores próprios;
- mapa próprio;
- riscos específicos;
- expansão independente dos demais barcos.

---

## Organização dos bancos de dados

### barcos.json

Responsável por armazenar:

- lista de embarcações;
- identificação de cada barco.

---

### decksData.json

Cada embarcação possui seu próprio arquivo contendo:

- setores;
- hotspots;
- riscos;
- EPIs recomendados;
- informações específicas da embarcação.

---

### epiData.json

Banco de dados global contendo:

- equipamentos;
- descrição;
- instruções de uso;
- manutenção;
- demais informações técnicas.

Os locais onde cada equipamento é utilizado são determinados automaticamente através da leitura dos arquivos `decksData.json` da embarcação selecionada.

---

### procedimentosData.json

Banco de dados responsável pelos procedimentos operacionais, organizados por categoria.

---

## Fluxo do sistema

1. O usuário realiza a autenticação da embarcação.
2. A embarcação é armazenada durante a sessão.
3. Todos os módulos passam a utilizar os dados dessa embarcação.
4. O Mapa de Riscos, EPIs e Reporte de Riscos utilizam os mesmos bancos de dados.
5. O usuário pode trocar de embarcação retornando à tela inicial.

---

## Objetivos do projeto

- Centralizar informações de segurança operacional.
- Facilitar consultas rápidas durante as operações.
- Padronizar o acesso aos procedimentos.
- Melhorar a organização dos Mapas de Risco.
- Servir como protótipo para futuras integrações com banco de dados.

---

## Escalabilidade

A arquitetura foi projetada para facilitar a inclusão de novas embarcações.

Para adicionar um novo barco é necessário apenas:

1. Criar uma nova pasta em `data/barcos/`;
2. Inserir o arquivo `decksData.json`;
3. Adicionar o registro correspondente em `barcos.json`.

Nenhuma alteração estrutural no código é necessária.

---

## Situação do projeto

Atualmente o sistema utiliza arquivos JSON locais como fonte de dados.

Futuramente poderá ser integrado a:

- banco de dados;
- autenticação de usuários;
- API REST;
- armazenamento em nuvem;
- sistema de reporte real.

---

## Licença

Projeto desenvolvido como proposta de melhoria para os processos de consulta de informações de segurança operacional em embarcações offshore.

Este sistema foi idealizado e desenvolvido por aprendizes como parte de um projeto apresentado à empresa, com o objetivo de demonstrar uma solução para centralização de informações relacionadas ao Mapa de Riscos, Equipamentos de Proteção Individual (EPIs), Procedimentos Operacionais e Reporte de Riscos.

O projeto possui caráter demonstrativo e não representa um sistema oficial da empresa.

---

## Demonstração

Acesse a versão online do projeto:

🔗 **MRI - Mapa de Riscos Interativo**

> https://mrisolsatd.netlify.app

---

## Autor

Desenvolvido por **Nicolas de Paula e Raniely da Silva**.

Projeto desenvolvido como protótipo de um sistema web para consulta de Mapas de Risco, Equipamentos de Proteção Individual (EPIs), Procedimentos Operacionais e Reporte de Riscos em embarcações offshore.
