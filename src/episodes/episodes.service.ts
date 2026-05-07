import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateEpisodeDto } from './dto/create-episode.dto';
import { UpdateEpisodeDto } from './dto/update-episode.dto';

@Injectable()
export class EpisodesService {
  constructor(private readonly prisma: PrismaService) {};

  /* - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -
      create new episode
     - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - */
  async create(createEpisodeDto: CreateEpisodeDto) {
    if (!createEpisodeDto) {
      throw new BadRequestException('Dados inválidos');
    }

    const newEpisode = await this.prisma.episode.create({ data: {...createEpisodeDto} });

    return newEpisode 
  };

  /* - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -
      get all episodes
     - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - */
  async getAll(order: 'asc' | 'desc'){
    if (!order) {
      throw new BadRequestException('Ordenação inválida');
    }

    const allEpisodes = await this.prisma.episode.findMany({
      orderBy: {
        episodeViews: {
          _count: order
        }
      }
    });

    return allEpisodes
  };

  /* - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -
      get all episodes from specific topic
     - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - */
  async getAllByTopic(topicId: number){
    if (!topicId) {
      throw new BadRequestException('Topic inválido');
    }

    const episodesByTopic = await this.prisma.episode.findMany({ where: { topic_id: topicId } });
    
    return episodesByTopic
  };

  /* - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -
      get featured on day, month, year or all the time
     - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - */
  async getFeatured(time: 'all-time' |'day' | 'week' | 'month' | 'year'){

    if (!time) {
      throw new BadRequestException('Parâmetro time é obrigatório');
    }

    // response for 'all-time'
    if ( time === 'all-time' ) {
      const allTimeFeatured = await this.prisma.episode.findMany({
        orderBy: {
          episodeViews: {
            _count: 'desc'
          }
        },
        take: 10
      });

      return allTimeFeatured
    };
    
    // set hours based on 'time' query param
    let hours:number;
    switch(time){
      case 'day':
        hours = 24;
        break
      case 'week':
        hours = 168;
        break
      case 'month':
        hours = 730;
        break
      case 'year':
        hours = 8766;
        break
      default:
        throw new BadRequestException('Time inválido');
    };

    // get limit date based on given hours from specified time range
    const limitDate = new Date( new Date().getTime() - hours * 60 * 60 * 1000 );
    
    // get views that matches with the limit date
    const viewsMatchesLimit = await this.prisma.episodeView.groupBy({
      by: ['episode_id'],
      where: {
        created_at: {
          gte: limitDate
        }
      },
      _count: {
        episode_id: true
      },
      orderBy: {
        _count: {
          episode_id: 'desc'
        }
      },
      take: 10
    });

    const featuredEpisodeIds = viewsMatchesLimit
      .map(ep => ep.episode_id)
      .filter((id): id is number => id != null);

    if (featuredEpisodeIds.length === 0) {
      throw new NotFoundException('Nenhum episódio encontrado');
    }

    const featuredEpisodes = await this.prisma.episode.findMany({
      where: {
        id: {
          in: featuredEpisodeIds
        }
      }
    });

    const orderMap = new Map<number, number>(
      featuredEpisodeIds.map((id, index) => [id, index])
    );

    const orderedEpisodes = featuredEpisodes.sort((a, b) => {
      const aIndex = orderMap.get(a.id) ?? Infinity;
      const bIndex = orderMap.get(b.id) ?? Infinity;

      return aIndex - bIndex;
    });
    
    return orderedEpisodes;
  }

  /* - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -
      get specific episode by id
     - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - */
  async getOne(id: number){
    if (!id) {
      throw new BadRequestException('ID inválido');
    }

    const episode = await this.prisma.episode.findUnique({ where: { id } });

    if (!episode) {
      throw new NotFoundException('Episódio não encontrado');
    }

    return episode
  };

  /* - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -
      update an specific episode by id
     - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - */
  async update(id: number, updateFileDto: UpdateEpisodeDto){
    if (!id) {
      throw new BadRequestException('ID inválido');
    }

    const updatedEpisode = await this.prisma.episode.update({
      where: { id },
      data: { ...updateFileDto }
    });

    return updatedEpisode
  };

  /* - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -
      delete an specific episode by id
     - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - */
  async delete(id: number){
    if (!id) {
      throw new BadRequestException('ID inválido');
    }

    const deletedEpisode = await this.prisma.episode.delete({ where: { id } });

    return deletedEpisode
  }
}