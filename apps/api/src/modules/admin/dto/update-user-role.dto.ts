import { IsEnum, IsNotEmpty } from 'class-validator';
import { UserRole } from '@dersoo/types';

export class UpdateUserRoleDto {
  @IsNotEmpty()
  @IsEnum(UserRole)
  role: UserRole;
}
