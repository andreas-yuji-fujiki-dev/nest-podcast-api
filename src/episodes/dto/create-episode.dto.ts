export class CreateEpisodeDto {
  title!: string;
  description!: string;
  featured?: boolean;
  topic_id?: number;
}