import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Tag, TagDocument } from './schemas/tags.schema';
import { Model } from 'mongoose';
import {
  normalizeTags,
  normalizeTagName,
  escapeRegex,
} from 'src/posts/utils/posts.utils';
import { DEFAULT_PAGINATION_LIMIT } from 'src/common/const/common.const';

@Injectable()
export class TagsService {
  constructor(
    @InjectModel(Tag.name) private readonly tagModel: Model<TagDocument>,
  ) {}

  async incrementTags(tags: string[]): Promise<void> {
    const uniqueTags = normalizeTags({ value: tags }) as string[];

    if (uniqueTags.length === 0) {
      return;
    }

    await this.tagModel.bulkWrite(
      uniqueTags.map((name) => ({
        updateOne: {
          filter: { name },
          update: { $inc: { postsCount: 1 } },
          upsert: true,
        },
      })),
    );
  }

  async decrementTags(tags: string[]): Promise<void> {
    const uniqueTags = normalizeTags({ value: tags }) as string[];

    if (uniqueTags.length === 0) {
      return;
    }

    await this.tagModel
      .updateMany(
        { name: { $in: uniqueTags }, postsCount: { $gt: 0 } },
        { $inc: { postsCount: -1 } },
      )
      .exec();
  }

  async syncTagsOnUpdate(oldTags: string[], newTags: string[]): Promise<void> {
    const oldSet = new Set(normalizeTags({ value: oldTags }) as string[]);
    const newSet = new Set(normalizeTags({ value: newTags }) as string[]);

    const added = [...newSet].filter((t) => !oldSet.has(t));
    const removed = [...oldSet].filter((t) => !newSet.has(t));

    await Promise.all([this.incrementTags(added), this.decrementTags(removed)]);
  }

  async getPopularTags(limit = DEFAULT_PAGINATION_LIMIT) {
    const tags = await this.tagModel
      .find({ postsCount: { $gt: 0 } })
      .select('name postsCount createdAt')
      .sort({ postsCount: -1, name: 1 })
      .limit(limit)
      .lean()
      .exec();

    return { data: tags };
  }

  async searchTags(q?: string, limit = DEFAULT_PAGINATION_LIMIT) {
    const normalized = normalizeTagName(q ?? '');
    if (!normalized) {
      return { data: [] };
    }

    const prefixRegex = new RegExp(`^${escapeRegex(normalized)}`);

    const tags = await this.tagModel
      .find({ name: { $regex: prefixRegex }, postsCount: { $gt: 0 } })
      .select('name postsCount createdAt')
      .sort({ postsCount: -1, name: 1 })
      .limit(limit)
      .lean()
      .exec();

    return { data: tags };
  }
}
