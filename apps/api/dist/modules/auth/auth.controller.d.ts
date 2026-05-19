import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { UsersService } from '../users/users.service';
export declare class AuthController {
    private authService;
    private usersService;
    constructor(authService: AuthService, usersService: UsersService);
    login(loginDto: LoginDto): Promise<{
        accessToken: string;
        user: {
            id: any;
            email: any;
            name: any;
            role: any;
            isVerified: any;
            createdAt: any;
            updatedAt: any;
            tutorProfile: any;
        };
    }>;
    register(registerDto: RegisterDto): Promise<{
        accessToken: string;
        user: {
            id: string;
            email: string;
            name: string;
            role: string;
            isVerified: boolean;
            createdAt: Date;
            updatedAt: Date;
        };
    }>;
    getProfile(req: any): Promise<{
        tutorProfile: {
            id: string;
            bio: string | null;
            createdAt: Date;
            updatedAt: Date;
            headline: string | null;
            hourlyRate: import("@prisma/client/runtime/library").Decimal | null;
            skills: string;
            languages: string;
            experience: string;
            certifications: string;
            videoUrl: string | null;
            rating: number;
            reviewCount: number;
            isApproved: boolean;
            userId: string;
        };
        id: string;
        email: string;
        name: string;
        role: string;
        avatar: string | null;
        bio: string | null;
        phone: string | null;
        isVerified: boolean;
        createdAt: Date;
        updatedAt: Date;
    }>;
}
