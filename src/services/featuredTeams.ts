/**
 * Configuração oficial de seleções destacadas para o Bolão Copa do Mundo 2026.
 * Contém os nomes das seleções tanto em inglês (padrão da API Football-Data.org)
 * quanto em português (para máxima resiliência e suporte à localização).
 */
export const FEATURED_TEAMS = [
  // Lista oficial fornecida na especificação:
  "Argentina",
  "Brazil",
  "Colombia",
  "Mexico",
  "Germany",
  "Uruguay",
  "Belgium",
  "Croatia",
  "Spain",
  "France",
  "Netherlands",
  "England",
  "Portugal",
  "Norway",
  "Morocco",
  "Japan",

  // Variações em Português para garantir correspondência robusta:
  "Brasil",
  "Colômbia",
  "México",
  "Alemanha",
  "Uruguai",
  "Bélgica",
  "Croácia",
  "Espanha",
  "França",
  "Holanda",
  "Inglaterra",
  "Noruega",
  "Marrocos",
  "Japão"
];

/**
 * Função utilitária robusta para verificar se um time pertence ao Bolão.
 * Remove acentos, espaços extras e ignora diferenças de caixa.
 */
export function isTeamFeatured(teamName: string | null | undefined): boolean {
  if (!teamName) return false;

  const normalizeStr = (str: string) =>
    str
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "") // Remove acentos
      .trim();

  const normalizedInput = normalizeStr(teamName);

  return FEATURED_TEAMS.some(
    (team) => normalizeStr(team) === normalizedInput
  );
}

/**
 * Verifica se uma partida da Copa é válida para o Bolão.
 * Uma partida é válida se o Mandante OU o Visitante pertencerem à lista de times destacados (FEATURED_TEAMS).
 */
export function isMatchValidForBolao(homeTeam: string, awayTeam: string): boolean {
  return isTeamFeatured(homeTeam) || isTeamFeatured(awayTeam);
}
