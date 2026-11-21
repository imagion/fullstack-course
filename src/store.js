import { create } from 'zustand';
import { useShallow } from 'zustand/react/shallow';

const useAnecdoteStore = create((set) => ({
  anecdotes: [],
  filter: '',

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

    setFilter: (value) => set(() => ({ filter: value })),
  },
}));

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

export const useFilter = () => useAnecdoteStore((state) => state.filter);

export const useAnecdoteActions = () =>
  useAnecdoteStore((state) => state.actions);
