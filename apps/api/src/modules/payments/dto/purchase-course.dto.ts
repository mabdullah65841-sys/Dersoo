import { IsNotEmpty, IsString } from 'class-validator';

export class PurchaseCourseDto {
  @IsNotEmpty()
  @IsString()
  courseId: string;
}
