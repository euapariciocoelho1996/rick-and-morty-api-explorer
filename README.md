## The Rick and Morty API – Explorer de Personagens

Front-end que consome a **REST API** [The Rick and Morty API](https://rickandmortyapi.com/) para listagem e filtragem de personagens, com detalhamento sob demanda (episódios) e interface em cards expansíveis.

### Consumo de API

- **Character endpoint** (`GET /api/character`) — listagem com query params: `name`, `status`, `gender`, `species`. Resposta paginada; uso de `results` para exibição.
- **Episode endpoint** (`GET /api/episode/{ids}`) — múltiplos IDs em uma requisição (ex.: `/api/episode/1,2,3`) para carregar nomes e datas dos episódios ao expandir o card. Resposta em array ou objeto único; normalização no cliente.
- **Fetch nativo** para as requisições; tratamento de 404 (nenhum resultado) e erros de rede; cache em memória dos episódios por personagem para evitar requisições repetidas.

### Stack técnico

| Área        | Tecnologia |
|------------|------------|
| UI         | **React 19** (React DOM) |
| Linguagem  | **TypeScript** (tipagem estática, interfaces para Character/Episode) |
| Build/Dev  | **Vite** (Rolldown) — ESM, HMR, bundling |
| Animações  | **Motion** — `AnimatePresence`, `motion.div`, transições no modal |
| Ícones     | **lucide-react** |
| Lint       | **ESLint** (TypeScript ESLint, React Hooks, React Refresh) |

### Funcionalidades

- **Listagem de personagens** com layout em cards.
- **Filtros de busca**:
  - Nome
  - Status (Alive, Dead, Unknown)
  - Gênero (Male, Female, Genderless, Unknown)
  - Espécie (ex.: Human, Alien)
- Exibição de:
  - **Status** com indicador colorido (vivo, morto, desconhecido)
  - **Última localização**
  - **Primeira aparição** (episódio extraído da URL retornada pela API)

### Como rodar o projeto

1. Instale as dependências:

```bash
npm install
```

2. Inicie o ambiente de desenvolvimento:

```bash
npm run dev
```

3. Acesse no navegador o endereço indicado pelo Vite (geralmente `http://localhost:5173`).

### Scripts disponíveis

- **`npm run dev`**: sobe o servidor de desenvolvimento Vite.
- **`npm run build`**: gera o build de produção.
- **`npm run preview`**: pré-visualiza o build de produção.
- **`npm run lint`**: roda o ESLint no projeto.
