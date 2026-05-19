import { IsEnum, IsNotEmpty } from 'class-validator';

export class CreateSubscriptionDto {
  @IsNotEmpty()
  @IsEnum(['FREE', 'PRO_TUTOR', 'ENTERPRISE'], {
    message: 'planType must be either FREE, PRO_TUTOR, or ENTERPRISE',
  })
  planType: string;
}
