import {
  BadRequestException,
  ConflictException,
  Injectable,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

import { Activity } from '../activity/activity.schema';
import { ActivityService } from '../activity/activity.service';
import { UserFavorites } from './favorites.schema';

@Injectable()
export class FavoritesService {
  constructor(
    @InjectModel(UserFavorites.name)
    private userFavoritesModel: Model<UserFavorites>,
    private readonly activityService: ActivityService,
  ) {}

  async getFavorites(userId: string): Promise<Activity[]> {
    const doc = await this.userFavoritesModel
      .findOne({ user: userId })
      .populate<{ activities: Activity[] }>('activities');
    if (!doc) {
      return [];
    }

    return doc.activities;
  }

  async toggleFavorite(
    userId: string,
    activityId: string,
  ): Promise<Activity[]> {
    // Validate activity exists — throws NotFoundException if not
    await this.activityService.findOne(activityId);

    const doc = await this.userFavoritesModel.findOne({ user: userId });

    const isFavorited = doc?.activities.some(
      (id) => id.toString() === activityId,
    );

    if (isFavorited) {
      await this.userFavoritesModel.findOneAndUpdate(
        { user: userId },
        { $pull: { activities: activityId } },
      );
    } else {
      await this.userFavoritesModel.findOneAndUpdate(
        { user: userId },
        { $push: { activities: activityId } },
        { upsert: true },
      );
    }

    return this.getFavorites(userId);
  }

  async reorderFavorites(
    userId: string,
    activityIds: string[],
  ): Promise<Activity[]> {
    const doc = await this.userFavoritesModel.findOne({ user: userId });
    const currentIds = (doc?.activities ?? []).map((id) => id.toString());

    if (activityIds.length !== currentIds.length) {
      throw new BadRequestException('activityIds length does not match');
    }

    const hasDuplicates = new Set(activityIds).size !== activityIds.length;
    if (hasDuplicates) {
      throw new ConflictException('activityIds contains duplicates');
    }

    const sortedInput = [...activityIds].sort();
    const sortedCurrent = [...currentIds].sort();
    const mismatch = sortedInput.some((id, i) => id !== sortedCurrent[i]);
    if (mismatch) {
      throw new ConflictException('activityIds do not match current favorites');
    }

    if (activityIds.length > 0) {
      await this.userFavoritesModel.findOneAndUpdate(
        { user: userId },
        { activities: activityIds },
      );
    }

    return this.getFavorites(userId);
  }
}
