import { IsBoolean, IsNotEmpty } from 'class-validator';

export class UpdateUserVerificationDto {
  @IsNotEmpty()
  @IsBoolean()
  isVerified: boolean;
}
