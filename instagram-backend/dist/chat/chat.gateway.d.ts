import { OnGatewayConnection, OnGatewayDisconnect } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Repository } from 'typeorm';
import { Chat } from './chat.entity';
export declare class ChatGateway implements OnGatewayConnection, OnGatewayDisconnect {
    private readonly chatRepo;
    server: Server;
    constructor(chatRepo: Repository<Chat>);
    handleConnection(client: Socket): void;
    handleDisconnect(client: Socket): void;
    handleMessage(data: {
        sender: string;
        receiver: string;
        message: string;
    }): Promise<void>;
    handleTyping(data: {
        sender: string;
        receiver: string;
    }): void;
    handleStopTyping(data: {
        sender: string;
        receiver: string;
    }): void;
}
