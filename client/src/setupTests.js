import '@testing-library/jest-dom';
import { TextEncoder } from 'node:util';

// React Router expects the browser encoding API, which CRA's jsdom lacks.
global.TextEncoder = TextEncoder;
