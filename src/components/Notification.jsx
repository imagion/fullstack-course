import { useEffect } from 'react';
import { useAnecdoteActions, useNotification } from '../store';

const Notification = () => {
  const notification = useNotification();
  const { setNotification } = useAnecdoteActions();

  const style = {
    border: 'solid',
    padding: 10,
    borderWidth: 1,
    marginBottom: 10,
  };

  useEffect(() => {
    if (!notification) return;

    const timeoutId = setTimeout(() => {
      setNotification(null);
    }, 5000);

    return () => {
      clearTimeout(timeoutId);
    };
  }, [notification, setNotification]);

  if (notification === null) return null;

  return (
    <div style={style} data-testid='notification'>
      {notification}
    </div>
  );
};

export default Notification;
