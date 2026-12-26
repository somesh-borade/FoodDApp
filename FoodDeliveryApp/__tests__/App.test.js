import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import App from '../App';

test('renders the food delivery app', async () => {
  await ReactTestRenderer.act(() => {
    ReactTestRenderer.create(<App />);
  });
});
