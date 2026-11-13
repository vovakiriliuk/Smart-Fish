import { Controller, Get, Query } from '@nestjs/common';
import { TagsService } from './tags.service';
import { SearchTagsDto } from './dto/search-tags.dto';

@Controller('tags')
export class TagsController {
  constructor(private readonly tagsService: TagsService) {}

  @Get('popular')
  async getPopularTags() {
    return this.tagsService.getPopularTags();
  }

  @Get('search')
  async searchTags(@Query() query: SearchTagsDto) {
    return this.tagsService.searchTags(query.q);
  }
}
