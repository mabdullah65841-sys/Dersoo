"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const prisma_module_1 = require("./prisma/prisma.module");
const auth_module_1 = require("./modules/auth/auth.module");
const users_module_1 = require("./modules/users/users.module");
const tutors_module_1 = require("./modules/tutors/tutors.module");
const courses_module_1 = require("./modules/courses/courses.module");
const bookings_module_1 = require("./modules/bookings/bookings.module");
const chat_module_1 = require("./modules/chat/chat.module");
const module_1 = require("./modules/payments/module");
const module_2 = require("./modules/analytics/module");
const admin_module_1 = require("./modules/admin/admin.module");
const ai_module_1 = require("./modules/ai/ai.module");
const media_module_1 = require("./modules/media/media.module");
const env_validator_1 = require("./config/env.validator");
const request_logging_middleware_1 = require("./common/middleware/request-logging.middleware");
let AppModule = class AppModule {
    configure(consumer) {
        consumer
            .apply(request_logging_middleware_1.RequestLoggingMiddleware)
            .forRoutes('*');
    }
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            config_1.ConfigModule.forRoot({
                isGlobal: true,
                validate: env_validator_1.validate,
            }),
            prisma_module_1.PrismaModule,
            auth_module_1.AuthModule,
            users_module_1.UsersModule,
            tutors_module_1.TutorsModule,
            courses_module_1.CoursesModule,
            bookings_module_1.BookingsModule,
            chat_module_1.ChatModule,
            module_1.PaymentsModule,
            module_2.AnalyticsModule,
            admin_module_1.AdminModule,
            ai_module_1.AiModule,
            media_module_1.MediaModule,
        ],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map