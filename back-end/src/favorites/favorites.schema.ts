import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Field, ID, ObjectType } from '@nestjs/graphql';
import mongoose, { Document } from 'mongoose';
import { Activity } from '../activity/activity.schema';
import { User } from '../user/user.schema';

@ObjectType()
@Schema({ timestamps: true })
export class UserFavorites extends Document {
  @Field(() => ID)
  id!: string;

  @Prop({
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true,
  })
  user!: User;

  @Prop({
    type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Activity' }],
    default: [],
  })
  activities!: Activity[];

  @Field(() => Date, { nullable: true })
  updatedAt!: Date;
}

export const UserFavoritesSchema = SchemaFactory.createForClass(UserFavorites);
