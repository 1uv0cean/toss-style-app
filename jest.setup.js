// Jest setup file for React Native Testing Library

// Mock native modules that might not be available in test environment
jest.mock('react-native/Libraries/EventEmitter/NativeEventEmitter');

// Setup any global test configurations
global.beforeEach(() => {
  jest.clearAllMocks();
});