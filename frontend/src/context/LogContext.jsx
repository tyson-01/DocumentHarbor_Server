import React, { createContext, useState, useRef } from 'react';

const LogContext = createContext();

export const LogProvider = ({ children }) => {
  const capacity = 10;
  const logsRef = useRef([]);
  const sizeRef = useRef(0);
  const indexRef = useRef(0);
  const [newLogsFlag, setNewLogsFlag] = useState(false);

  const addLog = (log) => {
    logsRef.current.push(log);
    sizeRef.current++;
    if (sizeRef.current > capacity) {
      logsRef.current.shift();
      indexRef.current--;
      sizeRef.current--;
    }
    setNewLogsFlag(true);
  };

  const hasLog = () => {
    return indexRef.current < sizeRef.current;
  };

  const getLog = () => {
    if (indexRef.current < sizeRef.current) {
      const log = logsRef.current[indexRef.current];
      indexRef.current++;
      if (indexRef.current === sizeRef.current) {
        setNewLogsFlag(false);
      }
      return log;
    }
    return null;
  };

  return (
    <LogContext.Provider value={{ newLogsFlag, addLog, hasLog, getLog }}>
      {children}
    </LogContext.Provider>
  );
};

export default LogContext;
