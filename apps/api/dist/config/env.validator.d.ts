export declare enum Environment {
    Development = "development",
    Production = "production",
    Test = "test"
}
declare class EnvironmentVariables {
    NODE_ENV: Environment;
    PORT: number;
    DATABASE_URL: string;
    JWT_SECRET: string;
    REDIS_URL?: string;
    STRIPE_SECRET_KEY?: string;
    CLOUDINARY_URL?: string;
}
export declare function validate(config: Record<string, any>): EnvironmentVariables;
export {};
