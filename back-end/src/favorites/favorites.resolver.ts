import { Args, Context, ID, Mutation, Query, Resolver } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { Activity } from '../activity/activity.schema';
import { AuthGuard } from '../auth/auth.guard';
import { ContextWithJWTPayload } from '../auth/types/context';
import { FavoritesService } from './favorites.service';

@Resolver()
export class FavoritesResolver {
  constructor(private readonly favoritesService: FavoritesService) {}

  @Query(() => [Activity])
  @UseGuards(AuthGuard)
  async getFavorites(
    @Context() ctx: ContextWithJWTPayload,
  ): Promise<Activity[]> {
    return this.favoritesService.getFavorites(ctx.jwtPayload.id);
  }

  @Mutation(() => [Activity])
  @UseGuards(AuthGuard)
  async toggleFavorite(
    @Args('activityId', { type: () => ID }) activityId: string,
    @Context() ctx: ContextWithJWTPayload,
  ): Promise<Activity[]> {
    return this.favoritesService.toggleFavorite(
      ctx.jwtPayload.id,
      activityId,
    );
  }

  @Mutation(() => [Activity])
  @UseGuards(AuthGuard)
  async reorderFavorites(
    @Args('activityIds', { type: () => [String] }) activityIds: string[],
    @Context() ctx: ContextWithJWTPayload,
  ): Promise<Activity[]> {
    return this.favoritesService.reorderFavorites(
      ctx.jwtPayload.id,
      activityIds,
    );
  }
}
