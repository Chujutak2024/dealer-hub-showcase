import { createContext, useContext } from 'react';
export const PersonDisplayContext = createContext(null);
export function usePersonDisplay() {
  const value = useContext(PersonDisplayContext);
  return value ?? { display: 'avatar', setDisplay: () => {} };
}
