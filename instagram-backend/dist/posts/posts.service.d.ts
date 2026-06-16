import { Repository } from 'typeorm';
import { Post } from './post.entity';
import { Story } from './story.entity';
export declare class PostsService {
    private readonly postRepo;
    private readonly storyRepo;
    constructor(postRepo: Repository<Post>, storyRepo: Repository<Story>);
    create(userId: number, imagePath: string, caption: string): Promise<Post>;
    findAll(): Promise<Post[]>;
    toggleLike(id: number, username: string): Promise<Post>;
    addComment(id: number, username: string, text: string): Promise<Post>;
    createStory(userId: number, username: string, userImage: string, storyImage: string): Promise<Story>;
    findAllStories(): Promise<Story[]>;
    findUserPosts(userId: number): Promise<Post[]>;
}
