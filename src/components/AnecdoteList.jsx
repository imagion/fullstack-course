import anecdoteService from '../services/anecdotes';
import { useAnecdoteActions, useVisibleAnecdotes } from '../store';

const AnecdoteList = () => {
  const anecdotes = useVisibleAnecdotes();
  const { vote } = useAnecdoteActions();
  const { setNotification } = useAnecdoteActions();

  const addVote = async (anecdote) => {
    const updatedAnecdote = {
      ...anecdote,
      votes: anecdote.votes + 1,
    };

    try {
      await anecdoteService.update(anecdote.id, updatedAnecdote);

      vote(anecdote.id);
      setNotification(`You voted '${anecdote.content}'`);
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <>
      {anecdotes
        .toSorted((a, b) => b.votes - a.votes)
        .map((anecdote) => (
          <div key={anecdote.id}>
            <div>{anecdote.content}</div>
            <div>
              has {anecdote.votes}
              <button onClick={() => addVote(anecdote)}>vote</button>
            </div>
          </div>
        ))}
    </>
  );
};

export default AnecdoteList;
