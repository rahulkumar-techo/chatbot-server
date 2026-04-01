/**
 * ChatService handles chat-related logic
 */
import { getGroqChatCompletion } from "@/lib/groqChat";

class ChatService {
    async generateChats({ message }: { message: string }) {
        const reply = await getGroqChatCompletion(message);
        return { reply };
    }
}

export default new ChatService();
