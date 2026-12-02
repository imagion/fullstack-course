import { createElement } from 'react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  cleanup,
  fireEvent,
  render,
  renderHook,
  screen,
  waitFor,
} from '@testing-library/react';

vi.mock('../src/services/anecdotes', () => ({
  default: {
    getAll: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    remove: vi.fn(),
  },
}));

import anecdoteService from '../src/services/anecdotes';
import useAnecdoteStore, { useVisibleAnecdotes } from '../src/store';
import App from '../src/App';
import AnecdoteList from '../src/components/AnecdoteList';

beforeEach(() => {
  useAnecdoteStore.setState({ anecdotes: [], filter: '', notification: null });
  vi.clearAllMocks();
  cleanup();
});

describe('Anectode initialization', () => {
  it('initialize anecdote state returned from backend', async () => {
    const mockAnecdotes = [
      { id: '1', content: 'Test', votes: 0 },
      { id: '2', content: 'Foo', votes: 3 },
    ];
    anecdoteService.getAll.mockResolvedValue(mockAnecdotes);
    render(createElement(App));
    await waitFor(() => {
      expect(useAnecdoteStore.getState().anecdotes).toEqual(mockAnecdotes);
    });

    expect(anecdoteService.getAll).toHaveBeenCalledTimes(1);
  });

  it('returned anecdotes from the store sorted by votes', async () => {
    const mockAnecdotes = [
      { id: '1', content: 'Test', votes: 0 },
      { id: '2', content: 'Foo', votes: 3 },
      { id: '3', content: 'Bar', votes: 1 },
    ];

    const expectedArray = ['Foo', 'Bar', 'Test'];

    useAnecdoteStore.setState({
      anecdotes: mockAnecdotes,
      filter: '',
      notification: null,
    });

    render(createElement(AnecdoteList));

    const elements = screen.getAllByTestId('anecdote');

    const actualArray = elements.map(
      (element) => element.firstChild.textContent,
    );

    expect(actualArray).toEqual(expectedArray);
  });

  it('return empty filter anecdotes', () => {
    const mockAnecdotes = [
      { id: '1', content: 'Test', votes: 0 },
      { id: '2', content: 'Foo', votes: 3 },
      { id: '3', content: 'Bar', votes: 1 },
    ];

    useAnecdoteStore.setState({
      anecdotes: mockAnecdotes,
      filter: '',
      notification: null,
    });

    const { result } = renderHook(() => useVisibleAnecdotes());
    expect(result.current).toEqual(mockAnecdotes);
  });

  it('return filtered anecdotes', () => {
    const mockAnecdotes = [
      { id: '1', content: 'Test', votes: 0 },
      { id: '2', content: 'Foo', votes: 3 },
      { id: '3', content: 'Bar', votes: 1 },
    ];

    useAnecdoteStore.setState({
      anecdotes: mockAnecdotes,
      filter: 'Foo',
      notification: null,
    });

    const { result } = renderHook(() => useVisibleAnecdotes());
    expect(result.current).toEqual([mockAnecdotes[1]]);
  });

  it('return filtered anecdotes empty list', () => {
    const mockAnecdotes = [
      { id: '1', content: 'Test', votes: 0 },
      { id: '2', content: 'Foo', votes: 3 },
      { id: '3', content: 'Bar', votes: 1 },
    ];

    useAnecdoteStore.setState({
      anecdotes: mockAnecdotes,
      filter: 'one',
      notification: null,
    });

    const { result } = renderHook(() => useVisibleAnecdotes());
    expect(result.current).toHaveLength(0);
  });

  it('successfully increases vote', async () => {
    const mockAnecdotes = [
      { id: '1', content: 'Test', votes: 0 },
      { id: '2', content: 'Foo', votes: 3 },
      { id: '3', content: 'Bar', votes: 1 },
    ];

    useAnecdoteStore.setState({
      anecdotes: mockAnecdotes,
      filter: '',
      notification: null,
    });

    anecdoteService.update.mockResolvedValue({
      id: '1',
      content: 'Test',
      votes: 1,
    });

    render(createElement(AnecdoteList));

    const voteButtons = screen.getAllByText('vote');

    fireEvent.click(voteButtons[2]);

    await waitFor(() => {
      const updatedAnecdote = useAnecdoteStore
        .getState()
        .anecdotes.find((anecdote) => anecdote.id === '1');

      expect(updatedAnecdote.votes).toBe(1);
    });

    expect(anecdoteService.update).toHaveBeenCalledWith('1', {
      id: '1',
      content: 'Test',
      votes: 1,
    });
  });
});
