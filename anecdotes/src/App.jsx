import { useEffect } from 'react';
import anecdoteService from './services/anecdotes';
import { useAnecdoteActions } from './store';
import AnecdodeForm from './components/AnecdodeForm';
import AnecdoteList from './components/AnecdoteList';
import Filter from './components/Filter';
import Notification from './components/Notification';

const App = () => {
  const { initialize } = useAnecdoteActions();

  useEffect(() => {
    anecdoteService.getAll().then((anecdotes) => initialize(anecdotes));
  }, [initialize]);

  return (
    <div>
      <h2>Anecdotes</h2>
      <Notification />
      <Filter />
      <AnecdoteList />
      <AnecdodeForm />
    </div>
  );
};

export default App;
