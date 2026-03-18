import { FavoritesList } from "@/components/FavoritesList";
import { PageTitle } from "@/components";
import ReorderFavorites from "@/graphql/mutations/favorites/reorderFavorites";
import GetFavorites from "@/graphql/queries/favorites/getFavorites";
import ToggleFavorite from "@/graphql/mutations/favorites/toggleFavorite";
import {
  ActivityFragment,
  GetFavoritesQuery,
  ReorderFavoritesMutation,
  ReorderFavoritesMutationVariables,
  ToggleFavoriteMutation,
  ToggleFavoriteMutationVariables,
} from "@/graphql/generated/types";
import { withAuth } from "@/hocs";
import { useMutation, useQuery } from "@apollo/client";
import { Box, Loader, Text } from "@mantine/core";
import Head from "next/head";
import { useEffect, useState } from "react";

const FavoritesPage = () => {
  const { data, loading } = useQuery<GetFavoritesQuery>(GetFavorites);
  const [reorderFavorites] = useMutation<
    ReorderFavoritesMutation,
    ReorderFavoritesMutationVariables
  >(ReorderFavorites);
  const [toggleFavorite] = useMutation<
    ToggleFavoriteMutation,
    ToggleFavoriteMutationVariables
  >(ToggleFavorite);

  const [items, setItems] = useState<ActivityFragment[]>([]);

  useEffect(() => {
    if (data?.getFavorites) {
      setItems(data.getFavorites);
    }
  }, [data]);

  const handleRemove = async (activityId: string) => {
    const optimisticList = items.filter((a) => a.id !== activityId);
    setItems(optimisticList);
    await toggleFavorite({
      variables: { activityId },
      optimisticResponse: { toggleFavorite: optimisticList },
      update(cache, { data: mutationData }) {
        cache.writeQuery({
          query: GetFavorites,
          data: { getFavorites: mutationData?.toggleFavorite ?? [] },
        });
      },
    });
  };

  const handleReorder = async (newOrder: ActivityFragment[]) => {
    setItems(newOrder);
    await reorderFavorites({
      variables: { activityIds: newOrder.map((a) => a.id) },
    });
  };

  return (
    <>
      <Head>
        <title>Mes favoris | CDTR</title>
      </Head>
      <PageTitle title="Mes favoris" />
      {loading ? (
        <Box sx={{ textAlign: "center" }}>
          <Loader sx={{ marginTop: "4rem" }} />
        </Box>
      ) : items.length === 0 ? (
        <Text color="dimmed" data-testid="favorites-empty">
          Vous n&apos;avez pas encore de favoris.
        </Text>
      ) : (
        <FavoritesList
          activities={items}
          onReorder={handleReorder}
          onRemove={handleRemove}
        />
      )}
    </>
  );
};

export default withAuth(FavoritesPage);
