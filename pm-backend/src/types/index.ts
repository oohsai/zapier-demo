import { z } from "zod";

export const SignUpSchema = z.object({
    username: z.email(),
    password: z.string().min(8).max(128),
    name: z.string().trim().min(1).max(100)
})

export const SigninSchema = z.object({
    username: z.string().min(5),
    password: z.string().min(5).max(128),
})

export const ZapCreateSchema = z.object({
    availableTriggerId: z.string().min(1),
    actions: z.array(z.object({
        availableActionId: z.string().min(1),
        actionMetadata: z.record(z.string(), z.string().max(5000)).optional()
    })).min(1).max(20)
});
