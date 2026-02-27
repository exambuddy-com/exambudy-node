interface UserRegistrationFormState {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
}

interface UserRegistrationFieldErrors {
  [key: string]: string | undefined;
}

const initialUserRegistrationState: UserRegistrationFormState = {
  firstName: "",
  lastName: "",
  email: "",
  password: "",
};

export type { UserRegistrationFieldErrors, UserRegistrationFormState };
export { initialUserRegistrationState };
