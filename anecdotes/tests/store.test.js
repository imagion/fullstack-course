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

// Подменяем реальный модуль работы с API.
// Вместо настоящих HTTP-запросов тесты будут использовать mock-функции Vitest.
// Это позволяет самостоятельно задавать ответы сервера и проверять,
// какие запросы и с какими аргументами отправляет приложение.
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

// Сбрасываем состояние перед каждым тестом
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

    // Настраиваем mock: при вызове getAll возвращается промис,
    // который успешно разрешается массивом mockAnecdotes.
    anecdoteService.getAll.mockResolvedValue(mockAnecdotes);

    // В App находится useEffect,
    // который вызывает getAll и передаёт полученные данные в initialize.
    render(createElement(App));

    // Запрос к серверу асинхронный.
    // waitFor повторяет проверку, пока условие не выполнится
    // или не истечёт установленное время ожидания.
    await waitFor(() => {
      expect(useAnecdoteStore.getState().anecdotes).toEqual(mockAnecdotes);
    });

    // Дополнительно проверяем, что запрос к серверу был выполнен ровно один раз.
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

    // В AnecdoteList выполняется сортировка
    render(createElement(AnecdoteList));

    // Получаем DOM элементы с data-testid="anecdote", соответствующие анекдотам
    // и складываем в массив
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

    // renderHook предназначен для тестирования React-хуков
    // без необходимости создавать отдельный компонент.
    // result.current содержит актуальное возвращаемое значение хука.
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

    // Настраиваем успешный ответ сервера на PUT-запрос.
    // Это имитирует ситуацию, когда сервер успешно обновил анекдот.
    anecdoteService.update.mockResolvedValue({
      id: '1',
      content: 'Test',
      votes: 1,
    });

    // Рендерим список, чтобы получить доступ к кнопкам голосования.
    render(createElement(AnecdoteList));

    const voteButtons = screen.getAllByText('vote');

    fireEvent.click(voteButtons[2]);

    // Обработчик голосования асинхронный.
    // Поэтому ждём, пока количество голосов действительно изменится.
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
