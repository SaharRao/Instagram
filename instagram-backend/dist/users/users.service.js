"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UsersService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const user_entity_1 = require("./entities/user.entity");
let UsersService = class UsersService {
    userRepository;
    constructor(userRepository) {
        this.userRepository = userRepository;
    }
    async create(createUserDto) {
        const user = this.userRepository.create(createUserDto);
        return await this.userRepository.save(user);
    }
    async findByEmail(email) {
        return await this.userRepository.findOne({
            where: { email },
        });
    }
    async followUser(currentUserId, targetUserId) {
        if (currentUserId === targetUserId) {
            throw new common_1.BadRequestException("You cannot follow yourself.");
        }
        const currentUser = await this.userRepository.findOne({
            where: { id: currentUserId },
            relations: { following: true },
        });
        const targetUser = await this.userRepository.findOne({
            where: { id: targetUserId },
        });
        if (!currentUser || !targetUser) {
            throw new common_1.NotFoundException('User not found.');
        }
        const isAlreadyFollowing = currentUser.following.some((user) => user.id === targetUserId);
        if (isAlreadyFollowing) {
            throw new common_1.BadRequestException('You are already following this user.');
        }
        currentUser.following.push(targetUser);
        await this.userRepository.save(currentUser);
        return `Successfully followed ${targetUser.username}`;
    }
    async unfollowUser(currentUserId, targetUserId) {
        const currentUser = await this.userRepository.findOne({
            where: { id: currentUserId },
            relations: { following: true },
        });
        if (!currentUser) {
            throw new common_1.NotFoundException('User not found.');
        }
        const isFollowing = currentUser.following.some((user) => user.id === targetUserId);
        if (!isFollowing) {
            throw new common_1.BadRequestException('You are not following this user.');
        }
        currentUser.following = currentUser.following.filter((user) => user.id !== targetUserId);
        await this.userRepository.save(currentUser);
        return `Successfully unfollowed user.`;
    }
};
exports.UsersService = UsersService;
exports.UsersService = UsersService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], UsersService);
//# sourceMappingURL=users.service.js.map