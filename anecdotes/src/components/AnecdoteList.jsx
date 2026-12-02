import anecdoteService from '../services/anecdotes';
import { useAnecdoteActions, useVisibleAnecdotes } from '../store';

const AnecdoteList = () => {
  const anecdotes = useVisibleAnecdotes();
  const { vote, remove } = useAnecdoteActions();
  const { setNotification } = useAnecdoteActions();

  const styleDelete = {
    backgroundColor: 'red',
    color: 'white',
    marginLeft: 10,
  };

  const addVote = async (anecdote) => {
    const updatedAnecdote = {
      ...anecdote,
      votes: anecdote.votes + 1,
    };

    try {
      await anecdoteService.update(anecdote.id, updatedAnecdote);

      vote(anecdote.id);
      setNotification(`you voted '${anecdote.content}'`);
    } catch (error) {
      console.error(error);
    }
  };

  const deleteAnectote = async (anecdote) => {
    try {
      await anecdoteService.remove(anecdote.id);
      remove(anecdote.id);
      setNotification(`You deleted '${anecdote.content}'`);
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <>
      {anecdotes
        .toSorted((a, b) => b.votes - a.votes)
        .map((anecdote) => (
          <div key={anecdote.id} data-testid='anecdote'>
            <div>{anecdote.content}</div>
            <div>
              has {anecdote.votes}
              <button onClick={() => addVote(anecdote)}>vote</button>
              {!anecdote.votes && (
                <button
                  style={styleDelete}
                  onClick={() => deleteAnectote(anecdote)}>
                  delete
                </button>
              )}
            </div>
          </div>
        ))}
    </>
  );
};

export default AnecdoteList;
