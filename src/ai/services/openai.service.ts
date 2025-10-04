import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
// Import OpenAI from the appropriate package
import { OpenAI } from 'openai'; // Adjust the import path if necessary
import { Env } from 'src/env.model';

@Injectable()
export class OpenaiService {
  private openai: OpenAI;
  constructor(private configService: ConfigService<Env>) {
    const apiKey = configService.get('OPENAI_API_KEY', { infer: true });
    if (!apiKey) {
      throw new Error('OPENAI_API_KEY is not defined in environment variables');
    }
    this.openai = new OpenAI({ apiKey });
  }

  async generateSummary(content: string) {
    const response = await this.openai.responses.create({
      model: 'gpt-4o-mini',
      instructions: 'You are a helpful assistant that generates concise summaries for blog posts.',
      input: content,
    });
    return response.output_text;
  }
  async generateImage(text: string) {
    const prompt = `A high-quality, professional illustration for a blog post about: ${text}`;
    const response = await this.openai.images.generate({
      model: 'dall-e-3',
      prompt,
      response_format: 'url',
    });
    if (!response.data?.[0]?.url) {
      throw new Error('Failed to generate image');
    }
    return response.data[0].url;
  }
}
