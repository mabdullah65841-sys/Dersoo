import { UsersService } from '../users/users.service';
import { JwtService } from '@nestjs/jwt';
import { UserRole } from '@dersoo/types';
export declare class AuthService {
    private usersService;
    private jwtService;
    constructor(usersService: UsersService, jwtService: JwtService);
    validateUser(email: string, pass: string): Promise<any>;
    login(email: string, pass: string): Promise<{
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
    register(email: string, pass: string, name: string, role: UserRole): Promise<{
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
}
