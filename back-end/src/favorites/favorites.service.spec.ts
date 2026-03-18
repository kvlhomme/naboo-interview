import { Test, TestingModule } from '@nestjs/testing';
import { randomUUID } from 'crypto';
import { TestModule, closeInMongodConnection } from 'src/test/test.module';
import { ActivityService } from '../activity/activity.service';
import { UserService } from '../user/user.service';
import { UserModule } from '../user/user.module';
import { FavoritesModule } from './favorites.module';
import { FavoritesService } from './favorites.service';

describe('FavoritesService', () => {
  let service: FavoritesService;
  let activityService: ActivityService;
  let userService: UserService;
  let userId: string;
  let activity1Id: string;
  let activity2Id: string;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [TestModule, FavoritesModule, UserModule],
    }).compile();

    service = module.get<FavoritesService>(FavoritesService);
    activityService = module.get<ActivityService>(ActivityService);
    userService = module.get<UserService>(UserService);

    const user = await userService.createUser({
      email: randomUUID() + '@test.com',
      password: 'password',
      firstName: 'Test',
      lastName: 'User',
    });
    userId = user.id;

    const a1 = await activityService.create(userId, {
      name: 'Activity 1',
      city: 'Paris',
      description: 'Test desc',
      price: 100,
    });
    const a2 = await activityService.create(userId, {
      name: 'Activity 2',
      city: 'Lyon',
      description: 'Test desc 2',
      price: 200,
    });
    activity1Id = a1.id;
    activity2Id = a2.id;
  });

  afterAll(async () => {
    await closeInMongodConnection();
  });

  describe('getFavorites', () => {
    it('returns [] for a new user with no favorites doc', async () => {
      const result = await service.getFavorites(userId);
      expect(result).toEqual([]);
    });

    it('returns activities in stored order after adding favorites', async () => {
      await service.toggleFavorite(userId, activity1Id);
      await service.toggleFavorite(userId, activity2Id);
      const result = await service.getFavorites(userId);
      expect(result).toHaveLength(2);
      expect(result[0].id).toBe(activity1Id);
      expect(result[1].id).toBe(activity2Id);
    });
  });

  describe('toggleFavorite', () => {
    it('adds an activity when not yet favorited', async () => {
      const result = await service.toggleFavorite(userId, activity1Id);
      expect(result).toHaveLength(1);
      expect(result[0].id).toBe(activity1Id);
    });

    it('removes an activity when already favorited (toggle)', async () => {
      await service.toggleFavorite(userId, activity1Id);
      const result = await service.toggleFavorite(userId, activity1Id);
      expect(result).toHaveLength(0);
    });

    it('throws NotFoundException for a non-existent activityId', async () => {
      const fakeId = '000000000000000000000000';
      await expect(
        service.toggleFavorite(userId, fakeId),
      ).rejects.toThrow('Not Found');
    });
  });

  describe('reorderFavorites', () => {
    beforeEach(async () => {
      await service.toggleFavorite(userId, activity1Id);
      await service.toggleFavorite(userId, activity2Id);
    });

    it('replaces order with a valid permutation', async () => {
      const result = await service.reorderFavorites(userId, [
        activity2Id,
        activity1Id,
      ]);
      expect(result[0].id).toBe(activity2Id);
      expect(result[1].id).toBe(activity1Id);
    });

    it('throws BadRequestException for wrong length', async () => {
      await expect(
        service.reorderFavorites(userId, [activity1Id]),
      ).rejects.toThrow('activityIds length does not match');
    });

    it('throws BadRequestException for duplicate IDs', async () => {
      await expect(
        service.reorderFavorites(userId, [activity1Id, activity1Id]),
      ).rejects.toThrow('activityIds contains duplicates');
    });

    it('throws BadRequestException for unknown ID in input', async () => {
      const fakeId = '000000000000000000000001';
      await expect(
        service.reorderFavorites(userId, [activity1Id, fakeId]),
      ).rejects.toThrow('activityIds do not match current favorites');
    });
  });
});
