import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { CreateEpisodeDto } from './dto/create-episode.dto';
import { EpisodesService } from './episodes.service';
import { UpdateEpisodeDto } from './dto/update-episode.dto';

@Controller('episodes')
export class EpisodesController {
  constructor(private readonly episodesService: EpisodesService) {};

  // create new episode
  @Post()
  create(@Body() createEpisodeDto: CreateEpisodeDto ){
    return this.episodesService.create(createEpisodeDto)
  };

  // get all episodes
  @Get()
  getAll(@Query('order') order: 'asc' | 'desc' = 'asc'){
    return this.episodesService.getAll(order)
  };

  // get all episodes from specific topic
  @Get()
  getAllByTopic(@Query() topicId: number){
    return this.episodesService.getAllByTopic(topicId)
  };

  // get featured on day, month, year or all the time
  @Get('featured')
  getFeatured(@Query() time: 'all-time' | 'day' | 'week' | 'month' | 'year'){
    return this.episodesService.getFeatured(time)
  };

  // get one specific episode by id
  @Get(':id')
  getOne(@Param() id: number){
    return this.episodesService.getOne(id)
  };

  // update an specific episode by id
  @Patch(':id')
  update(@Param() id: number, @Body() updateEpisodeDto: UpdateEpisodeDto){
    return this.episodesService.update(id, updateEpisodeDto)
  };

  // delete an specific episode by id
  @Delete(':id')
  delete(@Param() id: number){
    return this.episodesService.delete(id)
  };
}
