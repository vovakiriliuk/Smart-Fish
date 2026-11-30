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
import {
  DEFAULT_SEARCH_PAGE,
  MIN_SEARCH_QUERY_LENGTH,
} from 'src/search/constants/search.constants';
import { PaginatedSearchResult } from 'src/search/interfaces/search-result.interface';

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

  async searchTagsPaginated(
    q: string,
    page = DEFAULT_SEARCH_PAGE,
    limit = DEFAULT_PAGINATION_LIMIT,
  ): Promise<PaginatedSearchResult<Record<string, unknown>>> {
    const normalized = normalizeTagName(q);
    if (normalized.length < MIN_SEARCH_QUERY_LENGTH) {
      return {
        data: [],
        meta: { total: 0, page, limit, totalPages: 0, hasMore: false },
      };
    }

    const skip = (page - 1) * limit;
    const textFilter = {
      postsCount: { $gt: 0 },
      $text: { $search: normalized },
    };

    let [tags, total] = await Promise.all([
      this.tagModel
        .find(textFilter, { score: { $meta: 'textScore' } })
        .select('name postsCount createdAt')
        .sort({ score: { $meta: 'textScore' }, postsCount: -1, name: 1 })
        .skip(skip)
        .limit(limit)
        .lean()
        .exec(),
      this.tagModel.countDocuments(textFilter).exec(),
    ]);

    if (total === 0) {
      const regex = new RegExp(escapeRegex(normalized), 'i');
      const regexFilter = {
        name: { $regex: regex },
        postsCount: { $gt: 0 },
      };

      [tags, total] = await Promise.all([
        this.tagModel
          .find(regexFilter)
          .select('name postsCount createdAt')
          .sort({ postsCount: -1, name: 1 })
          .skip(skip)
          .limit(limit)
          .lean()
          .exec(),
        this.tagModel.countDocuments(regexFilter).exec(),
      ]);
    }

    const cleanedTags = tags.map((tag) => {
      const tagObj = { ...(tag as unknown as Record<string, unknown>) };
      delete tagObj.score;
      return tagObj;
    });

    const totalPages = total > 0 ? Math.ceil(total / limit) : 0;

    return {
      data: cleanedTags,
      meta: {
        total,
        page,
        limit,
        totalPages,
        hasMore: page < totalPages,
      },
    };
  }
}
