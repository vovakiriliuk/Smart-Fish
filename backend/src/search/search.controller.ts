import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { SearchService } from './search.service';
import { GlobalSearchQueryDto } from './dto/search-query.dto';
import { OptionalJwtAuthGuard } from 'src/auth/guards/optional-jwt-auth.guard';
import { CurrentUser } from 'src/auth/decorators/current-user.decorator';

@Controller('search')
export class SearchController {
  constructor(private readonly searchService: SearchService) {}

  @UseGuards(OptionalJwtAuthGuard)
  @Get()
  async search(
    @Query() query: GlobalSearchQueryDto,
    @CurrentUser('sub') currentUserId?: string,
  ) {
    return this.searchService.search(query, currentUserId);
  }
}
