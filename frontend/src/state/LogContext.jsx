import React, { createContext, useCallback, useContext, useMemo, useReducer } from 'react';

const MAX_LINES = 10;

const LogContext = createContext(null);

// `queue` holds logs waiting to be typed out, `lines` the ones already shown
function reducer(state, action) {
  switch (action.type) {
    case 'add':
      return {
        ...state,
        queue: [...state.queue, { id: state.nextId, text: action.text }],
        nextId: state.nextId + 1,
      };
    case 'commit': {
      const [line, ...queue] = state.queue;
      return { ...state, queue, lines: [...state.lines, line].slice(-MAX_LINES) };
    }
    default:
      throw new Error(`Unknown log action: ${action.type}`);
  }
}

export function LogProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, { queue: [], lines: [], nextId: 0 });

  const addLog = useCallback((text) => dispatch({ type: 'add', text }), []);
  const commitLog = useCallback(() => dispatch({ type: 'commit' }), []);

  const value = useMemo(
    () => ({ lines: state.lines, queue: state.queue, addLog, commitLog }),
    [state.lines, state.queue, addLog, commitLog]
  );

  return <LogContext.Provider value={value}>{children}</LogContext.Provider>;
}

export function useLogState() {
  return useContext(LogContext);
}

export function useLog() {
  return useContext(LogContext).addLog;
}
