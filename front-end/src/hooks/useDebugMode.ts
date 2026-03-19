import { DebugContext } from "@/contexts/debugContext";
import { useContext } from "react";

export function useDebugMode() {
  return useContext(DebugContext);
}
