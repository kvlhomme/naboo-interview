import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ActivityModule } from '../activity/activity.module';
import { AuthModule } from '../auth/auth.module';
import { UserFavorites, UserFavoritesSchema } from './favorites.schema';
import { FavoritesResolver } from './favorites.resolver';
import { FavoritesService } from './favorites.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: UserFavorites.name, schema: UserFavoritesSchema },
    ]),
    AuthModule,
    ActivityModule,
  ],
  providers: [FavoritesService, FavoritesResolver],
})
export class FavoritesModule {}
