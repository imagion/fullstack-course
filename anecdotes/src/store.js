import { create } from 'zustand';
import { useShallow } from 'zustand/react/shallow';

const useAnecdoteStore = create((set) => ({
  anecdotes: [],
  filter: '',
  notification: null,

  actions: {
    initialize: (anecdotes) => set({ anecdotes }),

    vote: (id) =>
      set((state) => ({
        anecdotes: state.anecdotes.map((anecdote) =>
          anecdote.id === id
            ? { ...anecdote, votes: anecdote.votes + 1 }
            : anecdote,
        ),
      })),

    add: (anecdote) =>
      set((state) => ({ anecdotes: [...state.anecdotes, anecdote] })),

    remove: (id) =>
      set((state) => ({
        anecdotes: state.anecdotes.filter((anecdote) => anecdote.id !== id),
      })),

    setFilter: (value) => set(() => ({ filter: value })),
    setNotification: (value) => set(() => ({ notification: value })),
  },
}));

export default useAnecdoteStore;

export const useVisibleAnecdotes = () => {
  const { anecdotes, filter } = useAnecdoteStore(
    useShallow((state) => ({
      anecdotes: state.anecdotes,
      filter: state.filter,
    })),
  );

  return anecdotes.filter((anecdote) =>
    anecdote.content.toLowerCase().includes(filter.toLowerCase()),
  );
};

export const useAnecdoteActions = () =>
  useAnecdoteStore((state) => state.actions);

export const useFilter = () => useAnecdoteStore((state) => state.filter);

export const useNotification = () =>
  useAnecdoteStore((state) => state.notification);
