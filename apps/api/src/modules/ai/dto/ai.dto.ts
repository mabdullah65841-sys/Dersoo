import { IsString, IsOptional, IsArray, IsInt, Min, Max } from 'class-validator';

export class ChatRequestDto {
  @IsString()
  message: string;

  @IsString()
  @IsOptional()
  courseId?: string;

  @IsArray()
  @IsOptional()
  history?: Array<{ role: 'user' | 'assistant'; content: string }>;
}

export class GenerateLearningPathDto {
  @IsString()
  targetCareer: string;

  @IsString()
  @IsOptional()
  currentSkillLevel?: string; // 'BEGINNER', 'INTERMEDIATE', 'ADVANCED'
}

export class GenerateQuizDto {
  @IsString()
  topic: string;

  @IsString()
  @IsOptional()
  level?: string; // 'EASY', 'MEDIUM', 'HARD'

  @IsInt()
  @IsOptional()
  @Min(1)
  @Max(10)
  numQuestions?: number;
}

export class SummarizeLessonDto {
  @IsString()
  lessonId: string;
}
