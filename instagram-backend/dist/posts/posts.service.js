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
exports.PostsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const post_entity_1 = require("./post.entity");
const story_entity_1 = require("./story.entity");
let PostsService = class PostsService {
    postRepo;
    storyRepo;
    constructor(postRepo, storyRepo) {
        this.postRepo = postRepo;
        this.storyRepo = storyRepo;
    }
    async create(userId, imagePath, caption) {
        const post = this.postRepo.create({
            image: imagePath,
            caption: caption,
            likedBy: [],
            comments: [],
            user: { id: userId }
        });
        return await this.postRepo.save(post);
    }
    async findAll() {
        return await this.postRepo.find({
            relations: {
                user: true,
            },
            order: { id: 'DESC' },
        });
    }
    async toggleLike(id, username) {
        const post = await this.postRepo.findOne({ where: { id } });
        if (!post)
            throw new common_1.NotFoundException('Post not found');
        if (!post.likedBy) {
            post.likedBy = [];
        }
        const index = post.likedBy.indexOf(username);
        if (index > -1) {
            post.likedBy.splice(index, 1);
        }
        else {
            post.likedBy.push(username);
        }
        return await this.postRepo.save(post);
    }
    async addComment(id, username, text) {
        const post = await this.postRepo.findOne({ where: { id } });
        if (!post)
            throw new common_1.NotFoundException('Post not found');
        if (!post.comments) {
            post.comments = [];
        }
        post.comments.push({
            username,
            text,
            createdAt: new Date().toISOString(),
        });
        return await this.postRepo.save(post);
    }
    async createStory(userId, username, userImage, storyImage) {
        const story = this.storyRepo.create({
            userId,
            username,
            userImage,
            storyImage,
        });
        return await this.storyRepo.save(story);
    }
    async findAllStories() {
        return await this.storyRepo.find({
            order: { id: 'DESC' },
        });
    }
    async findUserPosts(userId) {
        return await this.postRepo.find({
            where: {
                user: { id: userId }
            },
            order: { id: 'DESC' },
        });
    }
};
exports.PostsService = PostsService;
exports.PostsService = PostsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(post_entity_1.Post)),
    __param(1, (0, typeorm_1.InjectRepository)(story_entity_1.Story)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository])
], PostsService);
//# sourceMappingURL=posts.service.js.map