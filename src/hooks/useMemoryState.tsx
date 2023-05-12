import { useState } from "react";

const memoryState: {
  [key: string]: any;
} = {};

function useMemoryState<T>(key: string, initialState: T) {
  const [state, setState] = useState(() => {
    const hasMemoryValue = Object.prototype.hasOwnProperty.call(memoryState, key);
    if (hasMemoryValue) {
      return memoryState[key];
    } else {
      return typeof initialState === "function" ? initialState() : initialState;
    }
  });

  function onChange(nextState: T) {
    memoryState[key] = nextState;
    setState(nextState);
  }

  return [state, onChange];
}

export default useMemoryState;
