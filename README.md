# TechFin (versão oficial do grupo)

Abra o `index.html`. Ele manda para o **Login** ou, se já tiver alguém logado, para o **Dashboard**.

## Quem fez o quê

| Pasta | Quem | O que faz |
|---|---|---|
| `login/`, `cadastro/`, `sobre/` | Duda | Cadastro salva o usuário, Login confere e grava `usuarioLogado`, Sobre mostra o projeto e a equipe |
| `dashboard/`, `relatorios/` | Gaby | Resumo do mês, rosca por categoria, últimos lançamentos; Relatórios com filtro de período e gráfico de linha (Chart.js) |
| `lancamentos/`, `categorias/`, `metas/` | Erick | Cadastrar, editar e excluir lançamentos, categorias e metas |
| `js/storage.js` | Erick + Gaby (compartilhado) | Funções do LocalStorage usadas por todas as páginas internas |
| `css/style.css` | Gaby (compartilhado) | Menu lateral, cartões, painéis: o visual das páginas internas |
| `img/logo.png` | todos | Um único logo para o projeto inteiro |

## Como os dados passam de uma página para outra (LocalStorage)

| Chave | Quem grava | Quem lê |
|---|---|---|
| `usuarios` | Cadastro | Login |
| `usuarioLogado` | Login | Dashboard (nome "Olá, Maria"), Sobre, `storage.js` (proteção das páginas) |
| `categorias` | Categorias (e as categorias padrão do `storage.js`) | Lançamentos (lista do select) |
| `lancamentos` | Lançamentos | Dashboard, Relatórios, Categorias (para não excluir categoria em uso) |
| `metas` | Metas | Metas |

## O que foi ajustado na integração

- Todos os links do menu apontam para as pastas certas, e o menu agora é igual em todas as páginas internas (com o link **Sobre**).
- A pasta `dashbord` virou `dashboard` (ortografia), e o Login abre ela.
- As páginas internas têm `<body class="area-logada">`: o `storage.js` confere se alguém fez login e, se não, volta para o Login. O botão **Sair** apaga só o `usuarioLogado`.
- Dashboard: o HTML chamava `dashboard.js`, mas o arquivo se chamava `dashbord.js`; e os cartões usavam `cartao-receitas` em vez de `cartao receitas` (por isso ficavam sem cor).
- Relatórios: o arquivo `relatorios.js` no GitHub tinha só as funções do storage. Foi escrito o código da página: filtro por período, indicadores, gráfico de evolução do saldo e rosca de despesas.
- Font Awesome na mesma versão (6.7.2) em todas as páginas.
