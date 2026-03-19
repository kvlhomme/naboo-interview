import { useAuth, useDebugMode } from "@/hooks";
import { ActionIcon } from "@mantine/core";

export function DebugToggle() {
  const { user } = useAuth();
  const { isDebugMode, toggleDebugMode } = useDebugMode();

  if (user?.role !== "admin") {
    return null;
  }

  return (
    <ActionIcon
      onClick={toggleDebugMode}
      variant={isDebugMode ? "filled" : "outline"}
      color="orange"
      size="xl"
      style={{ position: "fixed", bottom: 24, right: 24, zIndex: 100 }}
      title={isDebugMode ? "Debug mode ON" : "Debug mode OFF"}
    >
      D
    </ActionIcon>
  );
}
