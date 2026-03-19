import { createContext, useState } from "react";

interface DebugContextType {
  isDebugMode: boolean;
  toggleDebugMode: () => void;
}

export const DebugContext = createContext<DebugContextType>({
  isDebugMode: false,
  toggleDebugMode: () => {},
});

interface DebugProviderProps {
  children: React.ReactNode;
}

export const DebugProvider = ({ children }: DebugProviderProps) => {
  const [isDebugMode, setIsDebugMode] = useState(false);

  const toggleDebugMode = () => setIsDebugMode((prev) => !prev);

  return (
    <DebugContext.Provider value={{ isDebugMode, toggleDebugMode }}>
      {children}
    </DebugContext.Provider>
  );
};
