import { IsNumber, IsString, IsArray, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

export class AvailabilityDayDto {
  @IsNumber()
  dayOfWeek: number;

  @IsString()
  slots: string; // e.g., "09:00-12:00;14:00-17:00"
}

export class SetAvailabilityDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => AvailabilityDayDto)
  availabilities: AvailabilityDayDto[];
}
