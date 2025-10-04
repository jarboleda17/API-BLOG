import { Column, CreateDateColumn, Entity, JoinColumn, JoinTable, ManyToMany, ManyToOne, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { Category } from './category.entity';
import { ApiProperty } from '@nestjs/swagger';

@Entity({ name: 'posts' })
export class Post {
  @ApiProperty({ example: 1, description: 'The unique identifier of the post' })
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty({ example: 'Post Title', description: 'The title of the post' })
  @Column({ type: 'varchar', length: 255 })
  title: string;

  @ApiProperty({ example: 'Post content', description: 'The content of the post' })
  @Column({ type: 'text', nullable: true })
  content: string;

  @ApiProperty({ example: 'https://example.com/cover.jpg', description: 'The cover image URL of the post' })
  @Column({ type: 'varchar', length: 800, name: 'cover_image', nullable: true })
  coverImage: string;

  @ApiProperty({ example: 'This is a summary of the post.', description: 'The summary of the post' })
  @Column({ type: 'varchar', length: 255, name: 'summary', nullable: true })
  summary: string;

  @ApiProperty({ example: true, description: 'Indicates if the post is a draft' })
  @Column({ type: 'boolean', default: true, name: 'is_draft' })
  isDraft: boolean;

  @ApiProperty({ example: '2023-10-01T12:00:00Z', description: 'The creation date of the post' })
  @CreateDateColumn({
    name: 'created_at',
    default: () => 'CURRENT_TIMESTAMP',
    type: 'timestamptz',
  })
  createdAt: Date;

  @ApiProperty({ example: '2023-10-02T12:00:00Z', description: 'The last update date of the post' })
  @UpdateDateColumn({
    name: 'updated_at',
    default: () => 'CURRENT_TIMESTAMP',
    type: 'timestamptz',
  })
  updatedAt: Date;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'user_id' })
  user: User;

  @ManyToMany(() => Category, (category) => category.posts, { eager: true })
  @JoinTable({
    name: 'posts_categories',
    joinColumn: { name: 'post_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'category_id', referencedColumnName: 'id' },
  })
  categories: Category[];
}
