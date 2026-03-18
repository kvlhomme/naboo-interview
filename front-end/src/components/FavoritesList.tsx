import { ActivityFragment } from "@/graphql/generated/types";
import {
  DndContext,
  DragEndEvent,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { ActionIcon, Paper, Stack } from "@mantine/core";
import { IconGripVertical, IconStarFilled } from "@tabler/icons-react";
import { ActivityListItem } from "./ActivityListItem";

interface SortableItemProps {
  activity: ActivityFragment;
  onRemove: (activityId: string) => void;
}

function SortableItem({ activity, onRemove }: SortableItemProps) {
  const { attributes, listeners, setNodeRef, transform, transition } =
    useSortable({ id: activity.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <Paper
      ref={setNodeRef}
      withBorder
      radius="md"
      p="xs"
      style={{ ...style, display: "flex", alignItems: "center", gap: 8 }}
      {...attributes}
      data-testid={`favorite-item-${activity.id}`}
    >
      <ActionIcon
        {...listeners}
        variant="subtle"
        color="dimmed"
        sx={{ cursor: "grab", flexShrink: 0 }}
        data-testid={`drag-handle-${activity.id}`}
      >
        <IconGripVertical size={18} />
      </ActionIcon>

      <div style={{ flex: 1, minWidth: 0 }}>
        <ActivityListItem activity={activity} />
      </div>

      <ActionIcon
        variant="subtle"
        color="yellow"
        onClick={() => onRemove(activity.id)}
        data-testid={`remove-favorite-${activity.id}`}
        sx={{ flexShrink: 0 }}
      >
        <IconStarFilled size={18} />
      </ActionIcon>
    </Paper>
  );
}

interface FavoritesListProps {
  activities: ActivityFragment[];
  onReorder: (newOrder: ActivityFragment[]) => void;
  onRemove: (activityId: string) => void;
}

export function FavoritesList({
  activities,
  onReorder,
  onRemove,
}: FavoritesListProps) {
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = activities.findIndex((a) => a.id === active.id);
    const newIndex = activities.findIndex((a) => a.id === over.id);
    onReorder(arrayMove(activities, oldIndex, newIndex));
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
    >
      <SortableContext
        items={activities.map((a) => a.id)}
        strategy={verticalListSortingStrategy}
      >
        <Stack>
          {activities.map((activity) => (
            <SortableItem
              key={activity.id}
              activity={activity}
              onRemove={onRemove}
            />
          ))}
        </Stack>
      </SortableContext>
    </DndContext>
  );
}
