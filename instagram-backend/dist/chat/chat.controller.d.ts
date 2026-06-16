import { Repository } from 'typeorm';
import { Chat } from './chat.entity';
export declare class ChatController {
    private readonly chatRepo;
    constructor(chatRepo: Repository<Chat>);
    getChatHistory(sender: string, receiver: string): Promise<Chat[]>;
}
