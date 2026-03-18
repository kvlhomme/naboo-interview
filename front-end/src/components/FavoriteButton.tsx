import ToggleFavorite from "@/graphql/mutations/favorites/toggleFavorite";
import GetFavorites from "@/graphql/queries/favorites/getFavorites";
import {
  ActivityFragment,
  GetFavoritesQuery,
  ToggleFavoriteMutation,
  ToggleFavoriteMutationVariables,
} from "@/graphql/generated/types";
import { useAuth } from "@/hooks";
import { useMutation, useQuery } from "@apollo/client";
import { ActionIcon } from "@mantine/core";
import { IconStar, IconStarFilled } from "@tabler/icons-react";

interface FavoriteButtonProps {
  activity: ActivityFragment;
}

export function FavoriteButton({ activity }: FavoriteButtonProps) {
  const { user } = useAuth();

  const { data } = useQuery<GetFavoritesQuery>(GetFavorites, {
    skip: !user,
  });

  const [toggleFavorite] = useMutation<
    ToggleFavoriteMutation,
    ToggleFavoriteMutationVariables
  >(ToggleFavorite);

  if (!user) return null;

  const favorites = data?.getFavorites ?? [];
  const isFavorited = favorites.some((fav) => fav.id === activity.id);

  const handleToggle = async () => {
    const optimisticList = isFavorited
      ? favorites.filter((a) => a.id !== activity.id)
      : [...favorites, activity];

    await toggleFavorite({
      variables: { activityId: activity.id },
      optimisticResponse: {
        toggleFavorite: optimisticList,
      },
      update(cache, { data: mutationData }) {
        cache.writeQuery({
          query: GetFavorites,
          data: { getFavorites: mutationData?.toggleFavorite ?? [] },
        });
      },
    });
  };

  return (
    <ActionIcon
      data-testid={`favorite-button-${activity.id}`}
      onClick={handleToggle}
      color={isFavorited ? "yellow" : "gray"}
      variant="subtle"
    >
      {isFavorited ? (
        <IconStarFilled data-testid="star-filled" size={18} />
      ) : (
        <IconStar data-testid="star-outline" size={18} />
      )}
    </ActionIcon>
  );
}
