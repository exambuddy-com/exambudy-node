import { produce } from "immer";

import { userRegistrationSchema } from "@/lib/schemas/user";
import type { UserRegistrationFormState } from "@/types/user-registration";

const updateUserField = <K extends keyof UserRegistrationFormState>(
  form: UserRegistrationFormState,
  field: K,
  value: UserRegistrationFormState[K]
) =>
  produce(form, (draft) => {
    draft[field] = value;
  });

const validateUserRegistration = (form: UserRegistrationFormState) =>
  userRegistrationSchema.safeParse(form);

export { updateUserField, validateUserRegistration };
