import { z } from "zod";

const phoneRegex = /^[0-9()#&+*=.\-\s]{7,20}$/;

export const restaurantDemoSchema = z.object({
  name: z.string().trim().min(1, "Enter your name.").max(120, "Name is too long."),
  restaurant: z
    .string()
    .trim()
    .min(1, "Enter your restaurant name.")
    .max(160, "Restaurant name is too long."),
  email: z
    .string()
    .trim()
    .min(1, "Enter your email address.")
    .email("Enter a valid email address."),
  phone: z
    .string()
    .trim()
    .min(1, "Enter your phone number.")
    .regex(phoneRegex, "Only numbers and phone characters are accepted."),
  plan: z.enum(["Website", "Web & App", "POS", "Not sure yet"]).optional(),
  callTime: z.enum(["Morning", "Afternoon", "Evening"]).optional(),
  message: z.string().trim().max(2000, "Message is too long.").optional().or(z.literal("")),
});

export type RestaurantDemoValues = z.infer<typeof restaurantDemoSchema>;
