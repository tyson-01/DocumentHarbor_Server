import React, { useContext, useEffect, useState, useRef, useCallback } from 'react';
import LogContext from '../context/LogContext';
import '../styles/Console.css';

const Console = () => {
  const { newLogsFlag, hasLog, getLog } = useContext(LogContext);
  const [displayLogs, setDisplayLogs] = useState([]);
  const typingInProgressRef = useRef(false);

  const typeOutLog = useCallback((log) => {
    // Reset typing state
    typingInProgressRef.current = true;

    return new Promise((resolve) => {
      let currentText = '> ';
      let charIndex = 0;

      const typeChar = () => {
        if (charIndex < log.length) {
          currentText += log[charIndex];
          charIndex++;

          setDisplayLogs(prevLogs => {
            // Create a new array that ensures we always have the most recent logs
            const updatedLogs = [...prevLogs];
            
            // If this is the first log or we've already typed some logs
            if (updatedLogs.length === 0) {
              updatedLogs.push(currentText);
            } else {
              // Replace the last log with the current typing progress
              updatedLogs[updatedLogs.length - 1] = currentText;
            }

            // Ensure we only keep the last 10 logs
            return updatedLogs.slice(-10);
          });

          // Schedule next character
          setTimeout(typeChar, 20);
        } else {
          // Typing complete
          typingInProgressRef.current = false;
          resolve();
        }
      };

      // Start typing
      typeChar();
    });
  }, []);

  useEffect(() => {
    const processLogs = async () => {
      if (!typingInProgressRef.current && newLogsFlag) { // Ensures no double writing logs at same time
        // Ensures if multiple logs are in queue, they get flushed
        while (hasLog()) {
          const nextLog = getLog()

          // Add an empty string to prepare for the new log
          setDisplayLogs(prev => [...prev, '']);

          // Type out the log
          await typeOutLog(nextLog);
        }
      }
    };

    processLogs();
  }, [newLogsFlag]);

  return (
    <div className="log-console">
      {displayLogs.map((log, index) => (
        <div 
          key={index} 
          className="console-line"
        >
          {log}
        </div>
      ))}
    </div>
  );
};

export default Console;