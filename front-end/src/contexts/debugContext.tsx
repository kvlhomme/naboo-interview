import { createContext, useEffect, useState } from "react";
import { useAuth } from "@/hooks";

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
  const { user } = useAuth();
  const [isDebugMode, setIsDebugMode] = useState(false);

  useEffect(() => {
    if (user?.role !== "admin") {
      setIsDebugMode(false);
    }
  }, [user]);

  const toggleDebugMode = () => setIsDebugMode((prev) => !prev);

  return (
    <DebugContext.Provider value={{ isDebugMode, toggleDebugMode }}>
      {children}
    </DebugContext.Provider>
  );
};
