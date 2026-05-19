import { UsersService } from './users.service';
declare class UpdateProfileDto {
    name?: string;
    avatar?: string;
    bio?: string;
    email?: string;
    phone?: string;
    password?: string;
}
export declare class UsersController {
    private readonly usersService;
    constructor(usersService: UsersService);
    updateProfile(req: any, dto: UpdateProfileDto): Promise<{
        id: string;
        email: string;
        name: string;
        role: string;
        avatar: string;
        bio: string;
        phone: string;
        isVerified: boolean;
    }>;
}
export {};
