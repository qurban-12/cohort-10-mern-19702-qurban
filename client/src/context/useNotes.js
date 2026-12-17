import { useContext } from 'react';
import { NotesContext } from './NotesContextValue';

export function useNotes() {
  const context = useContext(NotesContext);

  if (!context) {
    throw new Error('useNotes must be used within a NotesProvider.');
  }

  return context;
}