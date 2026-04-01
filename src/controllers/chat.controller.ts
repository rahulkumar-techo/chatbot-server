/**
 * chatController handles chat-related logic
 */
import chatService from "@/services/chat.service";
import { FastifyRequest, FastifyReply } from "fastify";

class chatController {
    async postChat(req: FastifyRequest, res: FastifyReply) {
        const body = req.body as { message: string };

        if (!body?.message) {
            return res.status(400).send({
                error: "Message is required",
            });
        }

        const chatRes = await chatService.generateChats({ message: body.message });
        return res.send(chatRes);
    }
}

export default new chatController();
