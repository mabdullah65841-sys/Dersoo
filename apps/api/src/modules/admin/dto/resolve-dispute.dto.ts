import { IsNotEmpty, IsString } from 'class-validator';

export class ResolveDisputeDto {
  @IsNotEmpty()
  @IsString()
  status: string; // "RESOLVED" or "REJECTED"

  @IsNotEmpty()
  @IsString()
  resolution: string;
}
