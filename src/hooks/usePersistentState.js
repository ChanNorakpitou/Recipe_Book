import { useState, useEffect } from "react";

function usePersistentState(key, initialValue) {
  const [value, setValue] = useState(() => {
    const savedData = localStorage.getItem(key);

    if (savedData !== null) {
      return JSON.parse(savedData);
    }

    return initialValue;
  });

  // Save data whenever it changes.
  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value));
  }, [key, value]);

  return [value, setValue];
}

export default usePersistentState;
