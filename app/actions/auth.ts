"use server";

import { AuthError } from "next-auth";
import { signIn } from "@/auth";
import {
  formText,
  initialActionState,
  loginSchema,
  zodFieldErrors,
  type ActionState,
} from "@/lib/validations";

export async function loginAction(
  _previousState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = loginSchema.safeParse({
    identifier: formText(formData, "identifier"),
    password: formText(formData, "password"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Please correct the highlighted fields.",
      fieldErrors: zodFieldErrors(parsed.error),
    };
  }

  try {
    await signIn("credentials", {
      username: parsed.data.identifier,
      password: parsed.data.password,
      redirectTo: "/dashboard",
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return {
        status: "error",
        message: "Invalid username/email or password.",
      };
    }
    throw error;
  }

  return initialActionState;
}
