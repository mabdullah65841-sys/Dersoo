import { IsNotEmpty, IsString } from 'class-validator';

export class PayBookingDto {
  @IsNotEmpty()
  @IsString()
  bookingId: string;
}
