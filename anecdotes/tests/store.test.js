import { createElement } from 'react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, waitFor } from '@testing-library/react';

vi.mock('../src/services/anecdotes', () => ({
  default: {
    getAll: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    remove: vi.fn(),
  },
}));

import anecdoteService from '../src/services/anecdotes';
import useAnecdoteStore from '../src/store';
import App from '../src/App';

// 1. Write a test that verifies the state is initialized with the anecdotes returned by the backend.
// 2. Write a test that verifies the component displaying anecdotes receives the anecdotes from the store sorted by votes.
// 3. Write a test that verifies the correct React component receives a properly filtered list of anecdotes.
// 4. Write a test that verifies that voting increases the number of votes for an anecdote.

beforeEach(() => {
  useAnecdoteStore.setState({ anecdotes: [], filter: '', notification: null });
  vi.clearAllMocks();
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
});
