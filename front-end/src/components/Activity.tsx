import { ActivityFragment } from "@/graphql/generated/types";
import { useDebugMode } from "@/hooks";
import { useGlobalStyles } from "@/utils";
import { Badge, Box, Card, Divider, Grid, Group, Image, Text } from "@mantine/core";
import { IconMapPin } from "@tabler/icons-react";
import Link from "next/link";
import { FavoriteButton } from "./FavoriteButton";

interface ActivityProps {
  activity: ActivityFragment;
}

export function Activity({ activity }: ActivityProps) {
  const { classes } = useGlobalStyles();
  const { isDebugMode } = useDebugMode();

  return (
    <Grid.Col span={4}>
      <Card shadow="sm" padding="lg" radius="md">
        <Card.Section>
          <Box sx={{ position: "relative" }}>
            <Image
              src="https://dummyimage.com/480x4:3"
              height={160}
              alt="random image of city"
            />
            <Badge
              color="pink"
              radius="xl"
              size="lg"
              sx={{ position: "absolute", top: 12, left: 12 }}
            >
              {activity.price}€/J
            </Badge>
            <Box sx={{ position: "absolute", top: 12, right: 12 }}>
              <FavoriteButton activity={activity} />
            </Box>
          </Box>
        </Card.Section>

        <Group spacing={6} mt="md" mb="xs">
          <IconMapPin size={14} color="gray" />
          <Text size="sm" color="dimmed">
            {activity.city}
            {isDebugMode && activity.createdAt && (
              <> • {new Date(activity.createdAt).toLocaleDateString("fr-FR")}</>
            )}
          </Text>
        </Group>

        <Text weight={700} size="lg" color="dark" className={classes.ellipsis}>
          {activity.name}
        </Text>

        <Text size="sm" color="dimmed" className={classes.ellipsis}>
          {activity.description}
        </Text>

        <Divider my="sm" />

        <Group position="right">
          <Link href={`/activities/${activity.id}`} className={classes.link}>
            <Text color="blue" weight={600} size="sm">Voir plus →</Text>
          </Link>
        </Group>
      </Card>
    </Grid.Col>
  );
}
