import anecdoteService from '../services/anecdotes';
import { useAnecdoteActions } from '../store';

const AnecdodeForm = () => {
  const { add, setNotification } = useAnecdoteActions();

  const addAnecdote = async (e) => {
    e.preventDefault();

    const content = e.target.querySelector('[name="anecdote"]').value;

    const newAnecdote = {
      content,
      votes: 0,
    };

    try {
      const createdAnecdote = await anecdoteService.create(newAnecdote);

      add(createdAnecdote);
      setNotification(`You created '${createdAnecdote.content}'`);

      e.target.reset();
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <>
      <h2>create new</h2>
      <form onSubmit={addAnecdote}>
        <div>
          <input name='anecdote' />
        </div>
        <button>create</button>
      </form>
    </>
  );
};

export default AnecdodeForm;
