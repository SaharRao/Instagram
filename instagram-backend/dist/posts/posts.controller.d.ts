import { PostsService } from './posts.service';
export declare class PostsController {
    private readonly postsService;
    constructor(postsService: PostsService);
    create(file: any, body: {
        caption: string;
        userId: number;
    }): Promise<import("./post.entity").Post>;
    findAll(): Promise<import("./post.entity").Post[]>;
    toggleLike(id: number, body: {
        username: string;
    }): Promise<import("./post.entity").Post>;
    addComment(id: number, body: {
        username: string;
        text: string;
    }): Promise<import("./post.entity").Post>;
    findUserPosts(userId: string): Promise<import("./post.entity").Post[]>;
}
