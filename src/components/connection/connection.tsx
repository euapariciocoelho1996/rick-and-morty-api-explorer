import { useEffect, useState } from "react";
import { MapPin, Tv, List, X, Loader2, ChevronLeft, ChevronRight } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

import "./connection.css";
import Status from "../status/status";

interface Character {
  location: { name: string };
  origin: { name: string };
  episode: string[];
  species: string;
  gender: string;
  id: number;
  name: string;
  image: string;
  status: string;
}

interface Episode {
  id: number;
  name: string;
  episode: string;
  air_date: string;
}

const API_BASE_URL = "https://rickandmortyapi.com/api/character";
const API_EPISODES_URL = "https://rickandmortyapi.com/api/episode";

function Connection() {
  // Lista de personagens retornada pela API
  const [characters, setCharacters] = useState<Character[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filtros para pesquisa
  const [filters, setFilters] = useState({
    name: "",
    status: "",
    gender: "",
    species: "",
  });

  // Monta a URL com query params com base nos filtros
  const buildUrl = () => {
    const params = new URLSearchParams();

    if (filters.name.trim()) params.append("name", filters.name.trim());
    if (filters.status) params.append("status", filters.status);
    if (filters.gender) params.append("gender", filters.gender);
    if (filters.species.trim())
      params.append("species", filters.species.trim());

    const query = params.toString();
    return query ? `${API_BASE_URL}/?${query}` : API_BASE_URL;
  };

  // Faz a requisição à API aplicando os filtros atuais
  const fetchCharacters = async () => {
    setLoading(true);
    setError(null);

    const url = buildUrl();

    try {
      const response = await fetch(url);
      if (response.ok) {
        const data = await response.json();
        setCharacters((data.results ?? []) as Character[]);
      } else if (response.status === 404) {
        // 404 = nenhum resultado encontrado
        setCharacters([]);
      } else {
        setError("Erro ao buscar personagens");
        console.error("Erro na resposta da API:", response.statusText);
      }
    } catch (err) {
      setError("Erro de rede ao buscar personagens");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Carrega lista inicial
  useEffect(() => {
    fetchCharacters();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    fetchCharacters();
  };

  const handleReset = () => {
    setFilters({ name: "", status: "", gender: "", species: "" });
    fetchCharacters();
  };

  // Controla quando um select está "aberto" (para rotacionar a seta)
  const [openSelects, setOpenSelects] = useState<Record<string, boolean>>({});

  // Card expandido e cache de episódios por personagem
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [episodesByCharacterId, setEpisodesByCharacterId] = useState<
    Record<number, Episode[]>
  >({});
  const [loadingEpisodes, setLoadingEpisodes] = useState<number | null>(null);

  const getEpisodeIdsFromUrls = (urls: string[]): number[] => {
    return urls
      .map((url) => {
        const parts = url.split("/");
        const id = parts[parts.length - 1];
        return id ? parseInt(id, 10) : NaN;
      })
      .filter((n) => !Number.isNaN(n));
  };

  const fetchEpisodesForCharacter = async (character: Character) => {
    const ids = getEpisodeIdsFromUrls(character.episode);
    if (ids.length === 0) {
      setEpisodesByCharacterId((prev) => ({ ...prev, [character.id]: [] }));
      return;
    }
    setLoadingEpisodes(character.id);
    try {
      const url = `${API_EPISODES_URL}/${ids.join(",")}`;
      const response = await fetch(url);
      if (response.ok) {
        const data = await response.json();
        const list = Array.isArray(data) ? data : [data];
        setEpisodesByCharacterId((prev) => ({
          ...prev,
          [character.id]: list as Episode[],
        }));
      } else {
        setEpisodesByCharacterId((prev) => ({ ...prev, [character.id]: [] }));
      }
    } catch {
      setEpisodesByCharacterId((prev) => ({ ...prev, [character.id]: [] }));
    } finally {
      setLoadingEpisodes(null);
    }
  };

  const handleCardClick = (character: Character) => {
    if (expandedId === character.id) {
      setExpandedId(null);
      return;
    }
    goToCharacter(character);
  };

  const goToCharacter = (character: Character) => {
    setExpandedId(character.id);
    if (!episodesByCharacterId[character.id]) {
      fetchEpisodesForCharacter(character);
    }
  };

  const currentIndex = characters.findIndex((c) => c.id === expandedId);
  const prevCharacter = currentIndex > 0 ? characters[currentIndex - 1] : null;
  const nextCharacter =
    currentIndex >= 0 && currentIndex < characters.length - 1
      ? characters[currentIndex + 1]
      : null;

  const handleOpen = (name: string) =>
    setOpenSelects((prev) => ({ ...prev, [name]: true }));
  const handleClose = (name: string) =>
    setOpenSelects((prev) => ({ ...prev, [name]: false }));

  const getFirstEpisodeNumber = (episodeUrl: string | undefined) => {
    if (!episodeUrl) return "Desconhecido";
    const parts = episodeUrl.split("/");
    const lastPart = parts[parts.length - 1];
    return lastPart || "Desconhecido";
  };

  if (loading) return <p>Carregando personagens...</p>;

  return (
    <div className="container-principal">
      <h1>Rick and Morty</h1>

      <form className="filters" onSubmit={handleSubmit}>
        <input
          name="name"
          placeholder="Pesquisar por nome"
          value={filters.name}
          onChange={handleChange}
        />

        <div
          className={`select-wrapper ${openSelects["status"] ? "open" : ""}`}
        >
          <select
            name="status"
            value={filters.status}
            onChange={handleChange}
            onFocus={() => handleOpen("status")}
            onBlur={() => handleClose("status")}
            aria-label="Filtrar por status"
          >
            <option value="">Status</option>
            <option value="alive">Alive</option>
            <option value="dead">Dead</option>
            <option value="unknown">Unknown</option>
          </select>
          <span className="select-arrow" aria-hidden="true" />
        </div>

        <div
          className={`select-wrapper ${openSelects["gender"] ? "open" : ""}`}
        >
          <select
            name="gender"
            value={filters.gender}
            onChange={handleChange}
            onFocus={() => handleOpen("gender")}
            onBlur={() => handleClose("gender")}
            aria-label="Filtrar por gênero"
          >
            <option value="">Gênero</option>
            <option value="male">Male</option>
            <option value="female">Female</option>
            <option value="genderless">Genderless</option>
            <option value="unknown">Unknown</option>
          </select>
          <span className="select-arrow" aria-hidden="true" />
        </div>

        <input
          name="species"
          placeholder="Espécie (ex: Human, Alien)"
          value={filters.species}
          onChange={handleChange}
        />

        <button type="submit">Pesquisar</button>
        <button type="button" onClick={handleReset}>
          Limpar
        </button>
      </form>

      {error && <p style={{ color: "red" }}>{error}</p>}
      {!error && (
        <p>
          {characters.length} personagem
          {characters.length !== 1 && "s"} encontrado
          {characters.length !== 1 && "s"}
        </p>
      )}

      <div className="container-secundario">
          {characters.map((character) => (
            <motion.div
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.98 }}
              className="card"
              key={character.id}
              onClick={() => handleCardClick(character)}
            >
              <div className="container-terciario">
                <h3>{character.name}</h3>
                <p>{character.species}</p>
              </div>

              <img
                className="card-image"
                src={character.image}
                alt={character.name}
              />

              <div className="container-quartenario">
                <Status status={character.status} />

                <div className="container-quinario">
                  <p className="label">
                    <MapPin size={16} className="icon-location" /> Última
                    localização:
                  </p>
                  <p>{character.location.name}</p>
                </div>

                <div>
                  <p className="label">
                    <Tv size={16} className="icon-episode" /> Primeira aparição:
                  </p>
                  <p>Episódio {getFirstEpisodeNumber(character.episode[0])}</p>
                </div>
              </div>
            </motion.div>
          ))}
      </div>

      {/* Modal centralizado com o card expandido */}
      <AnimatePresence>
        {expandedId !== null && (() => {
          const character = characters.find((c) => c.id === expandedId);
          if (!character) return null;
          const episodes = episodesByCharacterId[character.id];
          const isLoadingEps = loadingEpisodes === character.id;
          return (
            <motion.div
              key="card-modal"
              className="card-modal-overlay"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setExpandedId(null)}
              role="dialog"
              aria-modal="true"
              aria-label="Detalhes do personagem"
            >
              <motion.div
                className="card-modal-content"
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                transition={{ type: "spring", stiffness: 350, damping: 28 }}
                onClick={(e) => e.stopPropagation()}
              >
                {prevCharacter ? (
                  <button
                    type="button"
                    className="card-nav-btn card-nav-prev"
                    onClick={(e) => {
                      e.stopPropagation();
                      goToCharacter(prevCharacter);
                    }}
                    aria-label="Personagem anterior"
                  >
                    <ChevronLeft size={28} />
                  </button>
                ) : (
                  <span className="card-nav-placeholder" aria-hidden />
                )}

                <div className="card card-expanded">
                <div className="container-terciario">
                  <h3>{character.name}</h3>
                  <p>{character.species}</p>
                </div>

                <img
                  className="card-image"
                  src={character.image}
                  alt={character.name}
                />

                <div className="container-quartenario">
                  <Status status={character.status} />

                  <div className="container-quinario">
                    <p className="label">
                      <MapPin size={16} className="icon-location" /> Última
                      localização:
                    </p>
                    <p>{character.location.name}</p>
                  </div>

                  <div>
                    <p className="label">
                      <Tv size={16} className="icon-episode" /> Primeira
                      aparição:
                    </p>
                    <p>
                      Episódio {getFirstEpisodeNumber(character.episode[0])}
                    </p>
                  </div>
                </div>

                <div className="card-expanded-content">
                  <div className="card-extra-info">
                    <p className="label">Origem:</p>
                    <p>{character.origin?.name ?? "—"}</p>
                    <p className="label">Gênero:</p>
                    <p>{character.gender ?? "—"}</p>
                  </div>
                  <div className="card-episodes-section">
                    <p className="label">
                      <List size={16} className="icon-episode" /> Episódios em
                      que aparece:
                    </p>
                    {isLoadingEps ? (
                      <p className="episodes-loading">
                        <Loader2 size={18} className="spin" /> Carregando…
                      </p>
                    ) : episodes && episodes.length > 0 ? (
                      <ul className="card-episodes-list">
                        {episodes.map((ep) => (
                          <li key={ep.id}>
                            <span className="ep-code">{ep.episode}</span>{" "}
                            {ep.name}
                            <span className="ep-date"> ({ep.air_date})</span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="episodes-empty">Nenhum episódio</p>
                    )}
                  </div>
                  <button
                    type="button"
                    className="card-close-btn"
                    onClick={() => setExpandedId(null)}
                    aria-label="Fechar"
                  >
                    <X size={20} />
                  </button>
                </div>
              </div>

                {nextCharacter ? (
                  <button
                    type="button"
                    className="card-nav-btn card-nav-next"
                    onClick={(e) => {
                      e.stopPropagation();
                      goToCharacter(nextCharacter);
                    }}
                    aria-label="Próximo personagem"
                  >
                    <ChevronRight size={28} />
                  </button>
                ) : (
                  <span className="card-nav-placeholder" aria-hidden />
                )}
              </motion.div>
            </motion.div>
          );
        })()}
      </AnimatePresence>
    </div>
  );
}

export default Connection;
