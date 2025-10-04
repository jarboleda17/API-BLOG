import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { CreatePostDto } from '../dto/create-post.dto';
import { UpdatePostDto } from '../dto/update-post.dto';
import { Post } from '../entities/post.entity';
import { Category } from '../entities/category.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { OpenaiService } from 'src/ai/services/openai.service';

@Injectable()
export class PostsService {
  constructor(
    @InjectRepository(Post)
    private postsRepository: Repository<Post>,
    private openaiService: OpenaiService,
  ) {}

  async findAll() {
    const posts = await this.postsRepository.find({
      relations: { user: { profile: true } },
    });
    return posts;
  }

  async findOne(id: number) {
    const post = await this.postsRepository.findOne({
      where: { id },
      relations: ['user.profile'],
    });
    if (!post) {
      throw new NotFoundException(`Post with id ${id} not found`);
    }
    return post;
  }

  async create(body: CreatePostDto, userId: number) {
    try {
      const newPost = await this.postsRepository.save({
        ...body,
        user: { id: userId },
        categories: body.categories ? body.categories.map((id) => ({ id })) : [],
      });
      return this.findOne(newPost.id);
    } catch {
      throw new BadRequestException('Error creating post');
    }
  }

  async update(id: number, updatePostDto: UpdatePostDto) {
    try {
      const post = await this.findOne(id);

      // Separar las categorías del resto de los datos
      const { categories, ...postData } = updatePostDto;

      // Hacer merge con los datos básicos del post
      const updatedPost = this.postsRepository.merge(post, postData);

      // Si se proporcionan categorías, manejarlas por separado
      if (categories) {
        updatedPost.categories = categories.map((categoryId) => ({ id: categoryId }) as Category);
      }

      await this.postsRepository.save(updatedPost);
      return this.findOne(id);
    } catch {
      throw new BadRequestException('Error updating post');
    }
  }

  async remove(id: number) {
    try {
      await this.postsRepository.delete(id);
      return { message: 'Post deleted' };
    } catch {
      throw new BadRequestException('Error deleting post');
    }
  }

  async getPostsByCategory(categoryId: number) {
    const posts = await this.postsRepository.find({
      where: { categories: { id: categoryId } },
      relations: ['user.profile'],
    });
    return posts;
  }

  async publish(id: number, userId: number) {
    const post = await this.findOne(id);
    if (post.user.id !== userId) {
      throw new BadRequestException('You are not the owner of this post');
    }
    if (!post.content || !post.title || post.categories.length === 0) {
      throw new BadRequestException('Post is missing required fields to be published');
    }
    const summary = await this.openaiService.generateSummary(post.content);
    const coverImage = await this.openaiService.generateImage(summary);
    const updatedPost = this.postsRepository.merge(post, {
      isDraft: false,
      summary,
      coverImage,
    });
    await this.postsRepository.save(updatedPost);
    const publishedPost = await this.findOne(id);
    return publishedPost;
  }
}
