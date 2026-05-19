import { Controller, Post, Get, Body, UseGuards, Req } from '@nestjs/common';
import { AiService } from '../services/ai.service';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard';
import { ChatRequestDto, GenerateLearningPathDto, GenerateQuizDto, SummarizeLessonDto } from '../dto/ai.dto';

@Controller('ai')
@UseGuards(JwtAuthGuard)
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @Post('chat')
  async chatWithTutor(@Req() req: any, @Body() body: ChatRequestDto) {
    return this.aiService.chatWithTutor(req.user.userId, body.message, body.courseId, body.history);
  }

  @Post('learning-path')
  async generateLearningPath(@Req() req: any, @Body() body: GenerateLearningPathDto) {
    return this.aiService.generateLearningPath(req.user.userId, body.targetCareer, body.currentSkillLevel);
  }

  @Post('generate-quiz')
  async generatePracticeQuiz(@Req() req: any, @Body() body: GenerateQuizDto) {
    return this.aiService.generatePracticeQuiz(req.user.userId, body.topic, body.level, body.numQuestions);
  }

  @Post('summarize-lesson')
  async summarizeLesson(@Req() req: any, @Body() body: SummarizeLessonDto) {
    return this.aiService.summarizeLesson(req.user.userId, body.lessonId);
  }

  @Get('recommendations')
  async getRecommendations(@Req() req: any) {
    return this.aiService.getPersonalizedRecommendations(req.user.userId);
  }
}
