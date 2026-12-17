import { createContext } from 'react';
export const SeguimientoTeamContext = createContext({
  teams: [], selectedTeams: [], teamsLoading: true, teamsError: null,
  setSelectedTeams: () => {}, retryTeams: () => {},
});
